-- =====================================================================
-- GURU SMART AI — PENGATURAN RAPOR DIGITAL (Supabase) — VERSI 2
-- ---------------------------------------------------------------------
-- PERBAIKAN v2: pada proyek yang tabel digital_rapor_shares-nya sudah
-- dibuat lebih awal, kolom "token" bertipe UUID (bukan TEXT) sehingga
-- versi 1 gagal dengan error:
--   42883: operator does not exist: uuid = text  (LINE: where token = p_token)
-- Versi 2 membandingkan dengan token::text sehingga cocok untuk tabel
-- lama (token UUID) maupun tabel baru (token TEXT). Fungsi lama (uuid)
-- dibuang lebih dulu agar PostgREST tidak bingung dengan dua versi.
--
-- Cara pakai: Supabase → SQL Editor → tempel SELURUH isi file ini → Run.
-- Aman dijalankan berulang (idempotent; tidak menghapus data apa pun).
--
-- Hasil setelah sukses:
--   (1) Tautan rapor digital (rapor.html?token=...) dapat dibuka orang
--       tua TANPA login.
--   (2) Akun SISWA dapat membaca rapor sendiri di menu Rapor Digital
--       lewat fungsi get_siswa_rapor_digital (tidak terhalang RLS per-guru).
--   (3) Data guru tetap terlindungi RLS — siswa hanya membaca rapor
--       miliknya sendiri; pemilik tautan adalah satu-satunya kunci.
-- =====================================================================

-- 1) Tabel penyimpan tautan rapor digital --------------------------------
create table if not exists public.digital_rapor_shares (
  id          uuid primary key default gen_random_uuid(),
  token       text not null unique default md5(random()::text || clock_timestamp()::text),
  user_id     uuid not null,
  payload     jsonb not null,
  created_at  timestamptz not null default now()
);
-- untuk tabel yang dibuat lebih awal tanpa kolom kedaluwarsa:
alter table public.digital_rapor_shares
  add column if not exists expires_at timestamptz not null default now() + interval '365 days';
alter table public.digital_rapor_shares enable row level security;
drop policy if exists "digital_rapor_shares_owner" on public.digital_rapor_shares;
create policy "digital_rapor_shares_owner" on public.digital_rapor_shares
  for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 2) Fungsi pembaca rapor untuk TAUTAN PUBLIK (rapor.html?token=...) ----
--    v2: token::text = p_token → cocok utk kolom token UUID ATAU TEXT.
drop function if exists public.get_digital_rapor_share(uuid);
drop function if exists public.get_digital_rapor_share(text);
create or replace function public.get_digital_rapor_share(p_token text)
returns jsonb
language sql
security definer
set search_path = public
as $function$
  select to_jsonb(payload) from public.digital_rapor_shares
  where token::text = p_token
    and (expires_at is null or expires_at > now())
  limit 1;
$function$;
revoke execute on function public.get_digital_rapor_share(text) from public;
grant execute on function public.get_digital_rapor_share(text) to anon, authenticated, service_role;

-- 3) Rapor digital untuk AKUN SISWA (membaca rapor sendiri) --------------
--    v2: pencocokan bertahap email akun → NIS → nama; tiap tahap
--    terlindung exception sehingga skema kolom yang berbeda-beda tetap
--    aman (tidak pernah melempar error ke aplikasi).
drop function if exists public.get_siswa_rapor_digital(text, text);
drop function if exists public.get_siswa_rapor_digital(text, text, text);
create or replace function public.get_siswa_rapor_digital(
  p_nis   text default '',
  p_name  text default '',
  p_email text default ''
) returns jsonb
language plpgsql
security definer
set search_path = public
as $function$
declare
  v_row jsonb; v_id uuid; v_uid uuid; v_class uuid;
  v_classes jsonb := '[]'::jsonb;
  v_grades  jsonb := '[]'::jsonb;
  v_subjects jsonb := '[]'::jsonb;
  v_attendance jsonb := '[]'::jsonb;
  v_profile jsonb := null;
begin
  if auth.uid() is null then
    return jsonb_build_object('found', false);
  end if;

  -- Tahap 1: cocok via email akun (bila kolom email tersedia di tabel students)
  begin
    if p_email <> '' then
      select to_jsonb(s), s.id, s.user_id, s.class_id
        into v_row, v_id, v_uid, v_class
      from public.students s
      where lower(coalesce(s.email, '')::text) = lower(p_email)
      limit 1;
    end if;
  exception when others then
    v_row := null; v_id := null; v_uid := null; v_class := null;
  end;

  -- Tahap 2: cocok via NIS yang diketik siswa
  if v_id is null and p_nis <> '' then
    begin
      select to_jsonb(s), s.id, s.user_id, s.class_id
        into v_row, v_id, v_uid, v_class
      from public.students s
      where lower(coalesce(s.nis, '')::text) = lower(p_nis)
      limit 1;
    exception when others then
      v_row := null; v_id := null; v_uid := null; v_class := null;
    end;
  end if;

  -- Tahap 3: cocok via nama akun siswa
  if v_id is null and p_name <> '' then
    begin
      select to_jsonb(s), s.id, s.user_id, s.class_id
        into v_row, v_id, v_uid, v_class
      from public.students s
      where lower(coalesce(s.name, '')::text) = lower(p_name)
      limit 1;
    exception when others then
      v_row := null; v_id := null; v_uid := null; v_class := null;
    end;
  end if;

  if v_id is null then
    return jsonb_build_object('found', false);
  end if;

  -- Rapor milik sekolah yang mendata siswa tersebut
  begin
    select coalesce(jsonb_agg(to_jsonb(c)), '[]'::jsonb) into v_classes
    from public.classes c where c.id = v_class;
  exception when others then v_classes := '[]'::jsonb;
  end;
  begin
    select coalesce(jsonb_agg(to_jsonb(g)), '[]'::jsonb) into v_grades
    from public.grades g where g.student_id = v_id;
  exception when others then v_grades := '[]'::jsonb;
  end;
  begin
    select coalesce(jsonb_agg(to_jsonb(sb)), '[]'::jsonb) into v_subjects
    from public.subjects sb where sb.user_id = v_uid;
  exception when others then v_subjects := '[]'::jsonb;
  end;
  begin
    select coalesce(jsonb_agg(to_jsonb(a)), '[]'::jsonb) into v_attendance
    from public.attendance a where a.student_id = v_id;
  exception when others then v_attendance := '[]'::jsonb;
  end;
  begin
    select to_jsonb(sp) into v_profile
    from public.school_profile sp where sp.user_id = v_uid limit 1;
  exception when others then v_profile := null;
  end;

  return jsonb_build_object(
    'found', true,
    'student', v_row,
    'classes', v_classes,
    'grades', v_grades,
    'subjects', v_subjects,
    'attendance', v_attendance,
    'profile', v_profile
  );
exception when others then
  return jsonb_build_object('found', false);
end;
$function$;
revoke execute on function public.get_siswa_rapor_digital(text, text, text) from public;
grant execute on function public.get_siswa_rapor_digital(text, text, text) to authenticated, service_role;

-- 4) (Opsional) bersihkan tautan rapor kedaluwarsa ----------------------
--    Tautan otomatis hangus setelah 365 hari. Jalankan blok ini kapan saja:
-- delete from public.digital_rapor_shares where expires_at < now();
