const VERSION = "3.7.0-school-admin-same-template";
const LEGACY_TABLES = new Set(["users", "avatars", "kuis_buzzer"]);
const TABLE_RE = /^[a-zA-Z][a-zA-Z0-9_]{0,63}$/;

const PRIVACY_HTML = `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="index,follow">
<meta name="description" content="Kebijakan Privasi GURU SMART AI PRO.">
<title>Kebijakan Privasi — GURU SMART AI PRO</title>
<style>
:root{color-scheme:light;--ink:#172033;--muted:#586579;--line:#e3e8f0;--brand:#2457d6;--bg:#f5f7fb}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.7 system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif}
header{background:linear-gradient(125deg,#101c3b,#2457d6);color:#fff;padding:42px 20px}
header .inner,main{max-width:900px;margin:auto}header p{margin:8px 0 0;color:#dce6ff}
main{padding:28px 18px 56px}.card{background:#fff;border:1px solid var(--line);border-radius:18px;padding:clamp(20px,4vw,36px);box-shadow:0 10px 30px #18294a0b}
h1{font-size:clamp(27px,4vw,38px);line-height:1.2;margin:0}h2{font-size:21px;margin:30px 0 8px}p,li{color:#354258}ul{padding-left:24px}a{color:var(--brand);overflow-wrap:anywhere}.updated{font-size:14px;color:#e0e9ff}
.notice{background:#f0f5ff;border-left:4px solid var(--brand);padding:14px 16px;border-radius:8px;margin:18px 0}
footer{color:var(--muted);font-size:13px;text-align:center;padding:22px}
</style>
</head>
<body>
<header><div class="inner"><h1>Kebijakan Privasi</h1><p><strong>GURU SMART AI PRO</strong></p><p class="updated">Terakhir diperbarui: 8 November 2026</p></div></header>
<main><article class="card">
<p>Kebijakan Privasi ini menjelaskan bagaimana GURU SMART AI PRO (“Aplikasi”) mengumpulkan, menggunakan, menyimpan, dan melindungi informasi ketika guru, tenaga kependidikan, siswa, atau administrator menggunakan Aplikasi.</p>
<div class="notice"><strong>Ringkasan:</strong> Aplikasi digunakan untuk mendukung kegiatan pendidikan dan administrasi sekolah. Data digunakan untuk menyediakan fitur aplikasi, tidak dijual kepada pihak lain, dan akses Google Drive hanya dilakukan setelah pengguna menghubungkan akun Google miliknya.</div>

<h2>1. Informasi yang dapat diproses</h2>
<p>Bergantung pada fitur yang digunakan dan data yang dimasukkan oleh sekolah/pengguna, Aplikasi dapat memproses:</p>
<ul>
<li>Informasi akun dan autentikasi, seperti ID pengguna, alamat email, serta informasi sesi login.</li>
<li>Data pendidikan dan administrasi yang dimasukkan ke Aplikasi, seperti profil sekolah, data guru, data siswa, kelas, mata pelajaran, kehadiran, nilai, rapor, sertifikat, dan dokumen terkait.</li>
<li>Foto, tanda tangan, logo, stempel, berkas, serta konten lain yang diunggah pengguna.</li>
<li>Informasi teknis minimum untuk menjalankan, mengamankan, memelihara, dan mendiagnosis layanan, seperti waktu permintaan, status layanan, serta catatan kesalahan.</li>
<li>Data yang diperlukan untuk fitur AI apabila pengguna secara aktif mengirimkan pertanyaan, instruksi, atau materi ke fitur tersebut.</li>
</ul>

<h2>2. Cara informasi digunakan</h2>
<p>Informasi digunakan untuk menyediakan dan mengoperasikan fitur pendidikan dan administrasi, mengelola akun dan hak akses, menampilkan atau menghasilkan dokumen, menjalankan pencadangan dan pemulihan data, menjaga keamanan, memperbaiki gangguan, serta menanggapi permintaan dukungan.</p>

<h2>3. Penyimpanan dan penyedia layanan</h2>
<p>Aplikasi dapat menggunakan layanan pihak ketiga berikut untuk menjalankan fungsinya:</p>
<ul>
<li><strong>Supabase:</strong> autentikasi, database, dan penyimpanan berkas sesuai konfigurasi proyek.</li>
<li><strong>Cloudflare:</strong> menjalankan layanan backend/Worker dan, jika dikonfigurasi, database D1 sebagai penyimpanan tambahan.</li>
<li><strong>Google OAuth dan Google Drive:</strong> menghubungkan akun Google milik pengguna dan menyimpan atau memulihkan berkas backup yang diminta pengguna.</li>
<li><strong>Penyedia layanan AI:</strong> jika fitur AI digunakan, teks atau materi yang dipilih/dikirim pengguna dapat diproses oleh penyedia AI yang dikonfigurasi untuk menghasilkan jawaban.</li>
</ul>
<p>Penyedia tersebut memproses data sesuai fungsi layanan dan ketentuan privasi masing-masing. Aplikasi tidak mengklaim bahwa seluruh data selalu disimpan hanya pada satu layanan atau satu negara.</p>

<h2>4. Penggunaan Google Drive</h2>
<p>Pengguna dapat memilih untuk menghubungkan akun Google pribadi atau akun Google Workspace miliknya. Setelah pengguna memberikan izin melalui halaman persetujuan Google:</p>
<ul>
<li>Aplikasi menggunakan izin Google Drive yang diminta pada layar persetujuan, termasuk cakupan <code>drive.file</code> jika cakupan tersebut yang dikonfigurasi.</li>
<li>Aplikasi menggunakan akses tersebut untuk membuat, mengelola, menampilkan, mengunduh, atau memulihkan file backup yang dibuat atau dibuka melalui Aplikasi.</li>
<li>File backup disimpan pada Google Drive akun yang dihubungkan oleh pengguna. Kuota penyimpanan Google Drive tetap mengikuti kapasitas akun Google pengguna.</li>
<li>Token penyegaran Google yang diperlukan untuk menjaga koneksi disimpan oleh backend dalam bentuk terenkripsi. Token tidak dimaksudkan untuk ditampilkan kepada pengguna lain.</li>
<li>Pengguna dapat memutuskan koneksi Google melalui pengaturan integrasi di Aplikasi atau mencabut izin Aplikasi melalui pengaturan keamanan akun Google.</li>
</ul>
<p>Aplikasi tidak menggunakan data Google untuk iklan, tidak menjual data Google, dan tidak mengizinkan manusia membaca data Google kecuali diperlukan untuk dukungan yang diminta pengguna, keamanan, pemenuhan kewajiban hukum, atau penanganan penyalahgunaan.</p>

<h2>5. Pembagian informasi</h2>
<p>Aplikasi tidak menjual atau menyewakan informasi pribadi. Informasi dapat diproses oleh penyedia infrastruktur yang disebutkan di atas, dibagikan sesuai tindakan pengguna (misalnya membuat tautan rapor atau dokumen yang dapat diakses penerima), atau diungkapkan jika diwajibkan oleh hukum maupun diperlukan untuk melindungi keamanan dan hak pengguna.</p>

<h2>6. Keamanan</h2>
<p>Langkah perlindungan yang diterapkan dapat mencakup autentikasi pengguna, pembatasan akses berdasarkan akun, komunikasi terenkripsi melalui HTTPS, dan enkripsi token integrasi di sisi server. Tidak ada metode transmisi atau penyimpanan elektronik yang dapat dijamin 100% aman. Pengguna harus menjaga kerahasiaan kata sandi dan perangkatnya.</p>

<h2>7. Masa penyimpanan dan penghapusan</h2>
<p>Data disimpan selama diperlukan untuk menyediakan layanan, memenuhi kebutuhan operasional sekolah, atau memenuhi kewajiban hukum. Pengguna atau administrator sekolah dapat meminta koreksi atau penghapusan data melalui pengelola Aplikasi/sekolah. Menghapus data dari Aplikasi tidak selalu otomatis menghapus salinan backup yang sudah tersimpan di Google Drive; file backup tersebut perlu dihapus secara terpisah oleh pemilik Drive. Salinan pada sistem penyedia layanan dapat mengikuti kebijakan retensi dan backup penyedia tersebut.</p>

<h2>8. Data siswa dan tanggung jawab sekolah</h2>
<p>Aplikasi dapat memproses data siswa yang dimasukkan oleh sekolah atau guru yang berwenang. Sekolah dan pengguna bertanggung jawab memastikan bahwa pengumpulan dan penggunaan data siswa memiliki dasar yang sah, memperoleh persetujuan atau pemberitahuan yang diwajibkan, membatasi data yang dimasukkan, serta memberikan akses hanya kepada pihak yang berwenang. Jangan memasukkan informasi yang tidak diperlukan untuk tujuan pendidikan.</p>

<h2>9. Privasi anak</h2>
<p>Aplikasi merupakan alat pendukung pendidikan yang dapat memuat data siswa. Aplikasi tidak ditujukan agar anak membuat akun Google Drive sendiri untuk keperluan backup sekolah. Pengelolaan akun, izin, dan data siswa dilakukan oleh sekolah atau orang dewasa yang berwenang sesuai hukum yang berlaku.</p>

<h2>10. Pilihan dan hak pengguna</h2>
<p>Pengguna dapat memeriksa dan memperbarui data melalui fitur yang tersedia sesuai hak aksesnya, memilih apakah akan menghubungkan Google Drive, memutuskan koneksi Google, serta mengajukan permintaan akses, koreksi, atau penghapusan kepada administrator sekolah/pengelola Aplikasi.</p>

<h2>11. Perubahan kebijakan</h2>
<p>Kebijakan ini dapat diperbarui apabila fitur, penyedia layanan, atau ketentuan hukum berubah. Versi terbaru akan dipublikasikan pada halaman ini beserta tanggal pembaruannya.</p>

<h2>12. Kontak</h2>
<p>Untuk pertanyaan, permintaan, atau keluhan terkait privasi, hubungi administrator sekolah atau pengelola GURU SMART AI PRO melalui kanal dukungan resmi yang diberikan kepada pengguna Aplikasi.</p>

<hr style="border:0;border-top:1px solid var(--line);margin:28px 0">
<h2>English summary</h2>
<p>GURU SMART AI PRO processes account details and education/administrative content submitted by authorized users to provide its school-management features. Depending on enabled features, data may be handled by Supabase, Cloudflare, Google OAuth/Drive, and the configured AI service. Google Drive is connected only after the user grants consent; Drive files are stored in that user's Google account and are subject to that account's storage quota. Google refresh tokens are encrypted by the backend. The Application does not sell personal data or Google user data. Users may disconnect Google access and request data corrections or deletion through their school administrator or the Application operator. Existing Drive backup copies may need to be deleted separately by the Drive owner.</p>
</article></main>
<footer>© 2026 GURU SMART AI PRO · Kebijakan Privasi</footer>
</body></html>`;

function response(data, status = 200, origin = "*") {
  return new Response(JSON.stringify(data), { status, headers: {
    "content-type": "application/json; charset=utf-8", "cache-control": "no-store",
    "x-content-type-options": "nosniff", "x-frame-options": "DENY",
    "referrer-policy": "strict-origin-when-cross-origin",
    "permissions-policy": "camera=(), microphone=(), geolocation=()",
    "access-control-allow-origin": origin,
    "access-control-allow-methods": "GET, POST, OPTIONS",
    "access-control-allow-headers": "Content-Type, Authorization, apikey",
    "vary": "Origin"
  }});
}
function safeOrigin(request, env) {
  const origin = request.headers.get("Origin") || "";
  // Permintaan non-browser (tanpa Origin) tetap dapat menggunakan API.
  if (!origin) return "*";
  const configured = String(env && env.ALLOWED_ORIGINS || "").split(",").map(x => x.trim()).filter(Boolean);
  // Mode kompatibilitas untuk deployment lama. Untuk produksi, isi ALLOWED_ORIGINS.
  const allowed = configured.length ? configured : [
    "https://bayuprojectone.guru-smart-ai-pro.workers.dev",
    "https://bayuprojectone-lab.github.io",
    "https://guru-smart-ai.pages.dev",
    "https://guru-smart-ai.web.id",
    "https://www.guru-smart-ai.web.id",
  ];
  return allowed.includes(origin) ? origin : "null";
}
async function verifySupabaseJwt(token, env) {
  const secret = String(env.SUPABASE_JWT_SECRET || ""); if (!secret) return null;
  const parts = String(token).split("."); if (parts.length !== 3) return null;
  const decode = s => JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g,"+").replace(/_/g,"/")), c => c.charCodeAt(0))));
  const header = decode(parts[0]), payload = decode(parts[1]); if (header.alg !== "HS256" || !payload.sub || Number(payload.exp || 0) <= Date.now()/1000) return null;
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), {name:"HMAC",hash:"SHA-256"}, false, ["verify"]);
  const sig = Uint8Array.from(atob(parts[2].replace(/-/g,"+").replace(/_/g,"/")), c => c.charCodeAt(0));
  const ok = await crypto.subtle.verify("HMAC", key, sig, new TextEncoder().encode(parts[0]+"."+parts[1]));
  return ok ? {id:payload.sub,email:payload.email||"",role:payload.role||"authenticated"} : null;
}
async function verifyUser(request, env) {
  const auth = request.headers.get("Authorization") || "";
  const token = auth.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!token) return { error: "Sesi login tidak ditemukan. Silakan login ulang.", status: 401 };
  const base = String(env.SUPABASE_URL || "https://urslwiueyqhoykjhxmqq.supabase.co").trim().replace(/\/+$/, "");
  const key = String(env.SUPABASE_ANON_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJ1cnNsd2l1ZXlxaG95a2poeG1xcSIsInJvbGUiOiJhbm9uIiwiaWF0IjoxNzg5NjUyMTA4LCJleHAiOjIxMDUyMjgxMDh9.cRHI2m9lasLJ6yX2vc1ioxJGm7bLRsCIptmiNtpz5go").trim();
  if (!base || !key) return { error: "Worker belum dikonfigurasi: SUPABASE_URL dan SUPABASE_ANON_KEY diperlukan untuk memverifikasi sesi login.", status: 503 };
  try {
    const r = await fetch(base + "/auth/v1/user", { headers: { Authorization: "Bearer " + token, apikey: key }, signal: AbortSignal.timeout(5000) });
    if (r.ok) { const u = await r.json(); if (u && u.id) return { user: u }; }
    if (r.status === 401 || r.status === 403) return { error: "Sesi login tidak valid atau kedaluwarsa. Silakan login ulang.", status: 401 };
    // Ketika Supabase Auth sedang down, verifikasi JWT lokal agar Drive tetap bisa dipakai.
    const local = await verifySupabaseJwt(token, env);
    if (local) return { user: local };
    return { error: "Sesi login tidak dapat diverifikasi. Pastikan SUPABASE_JWT_SECRET sudah dipasang di Worker.", status: 503 };
  } catch (_) { const local = await verifySupabaseJwt(token, env).catch(() => null); return local ? { user: local } : { error: "Layanan autentikasi tidak dapat dihubungi dan verifikasi lokal belum tersedia. Pasang SUPABASE_JWT_SECRET di Worker.", status: 503 }; }
}
function parseFilterValue(v) { return v; }
function matches(row, filters) {
  return filters.every(f => {
    const a = row?.[f.column], b = f.value;
    switch (f.op) {
      case "eq": return String(a ?? "") === String(b ?? "");
      case "neq": return String(a ?? "") !== String(b ?? "");
      case "gt": return a > b; case "gte": return a >= b; case "lt": return a < b; case "lte": return a <= b;
      case "is": return b === null ? a == null : a === b;
      case "in": return Array.isArray(b) && b.some(x => String(x) === String(a));
      case "contains":
        if (Array.isArray(a)) return Array.isArray(b) ? b.every(x => a.includes(x)) : a.includes(b);
        if (a && b && typeof a === "object" && typeof b === "object") return Object.keys(b).every(k => JSON.stringify(a[k]) === JSON.stringify(b[k]));
        return String(a ?? "").includes(String(b ?? ""));
      case "match": return b && typeof b === "object" && Object.keys(b).every(k => String(row?.[k] ?? "") === String(b[k] ?? ""));
      case "like": case "ilike": {
        const esc = String(b ?? "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/%/g, ".*").replace(/_/g, ".");
        try { return new RegExp("^" + esc + "$", f.op === "ilike" ? "i" : "").test(String(a ?? "")); } catch (_) { return false; }
      }
      default: return true;
    }
  });
}
function project(row, columns) {
  if (!columns || columns === "*" || columns.includes("(")) return row;
  const keys = columns.split(",").map(x => x.trim()).filter(x => /^[a-zA-Z0-9_]+$/.test(x));
  if (!keys.length) return row;
  const out = {}; for (const k of keys) if (Object.prototype.hasOwnProperty.call(row, k)) out[k] = row[k];
  return out;
}
async function queryD1(request, env, user) {
  if (!env.DB) return response({ error: "Binding D1 belum aktif. Buat database D1, isi database_id di wrangler.toml, lalu deploy ulang." }, 503, safeOrigin(request,env));
  const declaredLength = Number(request.headers.get("content-length") || 0);
  if (declaredLength > 2_000_000) return response({ error: "Permintaan terlalu besar (maksimal 2 MB)." }, 413, safeOrigin(request,env));
  let body;
  try {
    const rawBody = await request.text();
    if (new TextEncoder().encode(rawBody).byteLength > 2_000_000) return response({ error: "Permintaan terlalu besar (maksimal 2 MB)." }, 413, safeOrigin(request,env));
    body = JSON.parse(rawBody);
  } catch (_) { return response({ error: "Body JSON tidak valid." }, 400, safeOrigin(request,env)); }
  const table = String(body.table || "");
  if (!TABLE_RE.test(table) || LEGACY_TABLES.has(table)) return response({ error: "Nama tabel tidak diizinkan untuk D1." }, 400, safeOrigin(request,env));
  const op = String(body.op || "select");
  const uid = user.id;
  const origin = safeOrigin(request,env);
  try {
    const all = await env.DB.prepare("SELECT record_id, data_json, created_at, updated_at FROM app_records WHERE table_name = ? AND user_id = ?").bind(table, uid).all();
    let rows = (all.results || []).map(r => { try { return JSON.parse(r.data_json); } catch (_) { return {}; } });
    const filters = Array.isArray(body.filters) ? body.filters : [];
    if (op === "select") {
      rows = rows.filter(r => matches(r, filters));
      for (const o of (body.order || []).slice().reverse()) rows.sort((a,b) => { const av=a?.[o.column], bv=b?.[o.column]; const cmp=av==null?(bv==null?0:-1):bv==null?1:(typeof av === "number" && typeof bv === "number" ? av-bv : String(av).localeCompare(String(bv), "id")); return o.ascending === false ? -cmp : cmp; });
      if (Number.isInteger(body.limit) && body.limit >= 0) rows = rows.slice(0, body.limit);
      rows = rows.map(r => project(r, String(body.columns || "*")));
      if (body.single === "maybeSingle") return response({ data: rows[0] || null, error: null }, 200, origin);
      if (body.single === "single") return rows.length === 1 ? response({ data: rows[0], error: null }, 200, origin) : response({ data: null, error: { message: "Expected exactly one row", code: "PGRST116" } }, 200, origin);
      return response({ data: rows, error: null }, 200, origin);
    }
    if (op === "insert" || op === "upsert") {
      const incoming = Array.isArray(body.values) ? body.values : [body.values || {}];
      if (incoming.length > 200) return response({ error: "Maksimal 200 record per permintaan. Pecah data menjadi beberapa batch." }, 413, origin);
      const returned = [];
      for (const raw of incoming) {
        const value = { ...(raw || {}) };
        value.user_id = uid;
        if (!value.id) value.id = crypto.randomUUID();
        const id = String(value.id);
        let existing = await env.DB.prepare("SELECT record_id FROM app_records WHERE table_name = ? AND user_id = ? AND record_id = ?").bind(table, uid, id).first();
        if (op === "upsert" && !existing && body.onConflict) {
          const keys = String(body.onConflict).split(",").map(x => x.trim()).filter(Boolean);
          if (keys.length) {
            const found = rows.find(r => keys.every(k => String(r[k] ?? "") === String(value[k] ?? "")));
            if (found) existing = { record_id: String(found.id) };
          }
        }
        const targetId = existing ? String(existing.record_id) : id;
        await env.DB.prepare("INSERT INTO app_records (table_name,user_id,record_id,data_json,created_at,updated_at) VALUES (?,?,?,?,datetime('now'),datetime('now')) ON CONFLICT(table_name,user_id,record_id) DO UPDATE SET data_json=excluded.data_json, updated_at=datetime('now')").bind(table, uid, targetId, JSON.stringify({ ...value, id: targetId })).run();
        returned.push({ ...value, id: targetId });
      }
      return response({ data: body.returning === false ? null : returned, error: null }, 200, origin);
    }
    if (op === "update") {
      const values = body.values && typeof body.values === "object" ? body.values : {};
      const matched = rows.filter(r => matches(r, filters)); const returned = [];
      for (const row of matched) {
        const next = { ...row, ...values, id: row.id, user_id: uid };
        await env.DB.prepare("UPDATE app_records SET data_json=?, updated_at=datetime('now') WHERE table_name=? AND user_id=? AND record_id=?").bind(JSON.stringify(next), table, uid, String(row.id)).run();
        returned.push(next);
      }
      return response({ data: body.returning === false ? null : returned, error: null }, 200, origin);
    }
    if (op === "delete") {
      const matched = rows.filter(r => matches(r, filters));
      for (const row of matched) await env.DB.prepare("DELETE FROM app_records WHERE table_name=? AND user_id=? AND record_id=?").bind(table, uid, String(row.id)).run();
      return response({ data: null, error: null }, 200, origin);
    }
    return response({ error: "Operasi database tidak didukung." }, 400, origin);
  } catch (e) {
    console.error("D1 query error", e);
    return response({ error: "Operasi D1 gagal. Pastikan migrasi database sudah dijalankan.", detail: String(e?.message || e) }, 500, origin);
  }
}


// ---- Website Sekolah multi-tenant: setiap record dimiliki satu akun Supabase ----
/* Pecah html publik menjadi bagian berukuran aman untuk D1. Batas resmi D1:
   SQL statement 100 KB dan string/row 2 MB per baris, berlaku juga untuk setiap
   statement di dalam db.batch(). Kita jaga 90 KB per bagian (diukur dalam BYTE
   UTF-8, bukan karakter) supaya jauh dari semua batas tersebut. Surrogate pair
   (emoji) tidak boleh terpotong di tengah. */
function chunkHtmlByBytes(html, maxBytes) {
  const one = c => c < 0x80 ? 1 : (c >= 0xD800 && c <= 0xDFFF) ? 3 : c < 0x800 ? 2 : 3;
  const parts = []; let start = 0, bytes = 0, i = 0;
  while (i < html.length) {
    const c = html.charCodeAt(i);
    const pair = c >= 0xD800 && c < 0xDC00 && i + 1 < html.length;
    const cl = pair ? 4 : one(c);
    if (bytes > 0 && bytes + cl > maxBytes) { parts.push(html.slice(start, i)); start = i; bytes = 0; continue; }
    bytes += cl; i += pair ? 2 : 1;
  }
  if (start < html.length) parts.push(html.slice(start));
  return parts;
}
async function schoolSiteApi(request, env, user) {
  if (!env.DB) return response({error:"Database D1 belum terhubung."},503,safeOrigin(request,env));
  const origin=safeOrigin(request,env);
  // Self-healing schema: pastikan tabel website sekolah tersedia walaupun
  // migrasi 0004 belum sempat dijalankan pada database D1 produksi.
  try {
    await env.DB.prepare("CREATE TABLE IF NOT EXISTS school_sites (owner_user_id TEXT PRIMARY KEY, slug TEXT NOT NULL UNIQUE, site_json TEXT NOT NULL, site_html TEXT, is_published INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now')), published_at TEXT)").run();
    await env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_school_sites_slug ON school_sites(slug)").run();
    await env.DB.prepare("CREATE TABLE IF NOT EXISTS school_ppdb_applications (id TEXT PRIMARY KEY, owner_user_id TEXT NOT NULL, slug TEXT NOT NULL, registration_no TEXT NOT NULL, applicant_json TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'Menunggu Verifikasi', admin_note TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now'))) ").run();
    await env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_school_ppdb_owner ON school_ppdb_applications(owner_user_id, created_at)").run();
    // HTML publik disimpan terpotong (chunk) di tabel terpisah agar gabungan
    // payload + html tidak menabrak batas 2 MB per baris Cloudflare D1.
    await env.DB.prepare("CREATE TABLE IF NOT EXISTS school_site_html_parts (owner_user_id TEXT NOT NULL, part_index INTEGER NOT NULL, content TEXT NOT NULL, updated_at TEXT NOT NULL DEFAULT (datetime('now')), PRIMARY KEY(owner_user_id, part_index))").run();
  } catch (e) {
    console.error("school_sites schema ensure failed", e);
    return response({error:"Struktur database website sekolah belum siap.",detail:String(e.message||e)},500,origin);
  }
  if (request.method === "GET" && new URL(request.url).searchParams.get("resource") === "ppdb") {
    const requestedSlug=new URL(request.url).searchParams.get("slug")||"";
    const site=await env.DB.prepare("SELECT slug FROM school_sites WHERE owner_user_id=?").bind(user.id).first();
    if(!site || site.slug!==requestedSlug) return response({error:"Akses daftar PPDB ditolak untuk website ini."},403,origin);
    const rows=await env.DB.prepare("SELECT id,registration_no,applicant_json,status,admin_note,created_at,updated_at FROM school_ppdb_applications WHERE owner_user_id=? AND slug=? ORDER BY created_at DESC LIMIT 500").bind(user.id,requestedSlug).all();
    return response({ok:true,applications:(rows.results||[]).map(x=>({...x,applicant:(()=>{try{return JSON.parse(x.applicant_json)}catch(_){return {}}})()}))},200,origin);
  }
  if (request.method === "GET") {
    const row=await env.DB.prepare("SELECT slug,site_json,is_published,published_at,updated_at FROM school_sites WHERE owner_user_id=?").bind(user.id).first();
    const requestedSlug=new URL(request.url).searchParams.get("slug");
    if (requestedSlug && row && row.slug !== requestedSlug) {
      return response({error:"Akun ini sudah memiliki website dengan alamat "+row.slug+". Buka panel admin dari alamat website tersebut agar data tetap aman."},409,origin);
    }
    if (!row) {
      // Login admin yang sah tetap dapat membuka dashboard awal. Draft baru
      // hanya akan tersimpan setelah admin menekan Simpan Draft; slug yang
      // sudah dimiliki akun lain tidak boleh diambil alih.
      if (requestedSlug) {
        const claimed=await env.DB.prepare("SELECT owner_user_id FROM school_sites WHERE slug=?").bind(requestedSlug).first();
        if (claimed && claimed.owner_user_id !== user.id) return response({error:"Alamat website ini sudah terhubung dengan akun admin lain. Masuk menggunakan akun pemilik website."},403,origin);
      }
      return response({data:{slug:requestedSlug||"",fields:{},photos:{},is_published:false}},200,origin);
    }
    let site={}; try{site=JSON.parse(row.site_json||"{}")}catch(_){}
    return response({data:{...site,slug:row.slug,is_published:!!row.is_published,published_at:row.published_at,updated_at:row.updated_at}},200,origin);
  }
  if (request.method !== "POST") return response({error:"Metode tidak didukung."},405,origin);
  const raw=await request.text();
  // payload ≤1,9 MB (batas baris D1) + html ≤2,6 MB bisa mencapai ±4,6 MB dalam satu
  // permintaan publikasi, karena html memuat foto yang sama dengan payload. Batas
  // kirim 3 MB lama membuat publikasi berfoto selalu gagal 413: draft tersimpan,
  // website online diam-diam tetap versi lama. Naikkan menjadi 5 MB.
  if (new TextEncoder().encode(raw).byteLength>5000000) return response({error:"Konten website terlalu besar untuk dikirim (lebih dari 5 MB). Hapus beberapa foto galeri atau gunakan foto lebih kecil, lalu terbitkan lagi."},413,origin);
  let body; try{body=JSON.parse(raw)}catch(_){return response({error:"Data website tidak valid."},400,origin)}
  if(body.action==="ppdb_status") {
    const appId=String(body.id||"").trim(), status=String(body.status||"").trim(), note=String(body.admin_note||"").slice(0,1000);
    const allowed=["Menunggu Verifikasi","Berkas Tidak Lengkap","Terverifikasi","Diterima","Tidak Diterima","Daftar Ulang"];
    if(!appId||!allowed.includes(status)) return response({error:"Status atau ID pendaftar tidak valid."},400,origin);
    const owned=await env.DB.prepare("SELECT id FROM school_ppdb_applications WHERE id=? AND owner_user_id=?").bind(appId,user.id).first();
    if(!owned) return response({error:"Data pendaftar tidak ditemukan."},404,origin);
    await env.DB.prepare("UPDATE school_ppdb_applications SET status=?,admin_note=?,updated_at=datetime('now') WHERE id=? AND owner_user_id=?").bind(status,note,appId,user.id).run();
    return response({ok:true},200,origin);
  }
  const slug=String(body.slug||"").toLowerCase().replace(/[^a-z0-9-]/g,"-").replace(/-+/g,"-").replace(/^-|-$/g,"").slice(0,60);
  if(slug.length<3) return response({error:"Alamat website minimal 3 karakter (huruf, angka, tanda hubung)."},400,origin);
  const payload=body.payload&&typeof body.payload==="object"?body.payload:{};
  const siteJson=JSON.stringify(payload);
  // Batas nyata Cloudflare D1: maksimal 2.000.000 byte per baris/string. Jaga
  // batas aman 1,9 MB agar kegagalan muncul sebagai pesan yang jelas, bukan
  // error D1 siluman yang membuat website kembali ke versi lama.
  if(siteJson.length>1900000) return response({error:"Konten website terlalu besar untuk disimpan ("+(Math.round(siteJson.length/1048576*10)/10)+" MB > 1,8 MB). Hapus beberapa foto galeri atau gunakan foto lebih kecil, lalu terbitkan lagi."},413,origin);
  const html=String(body.html||"");
  if(body.publish && (!html.startsWith("<!doctype html>") || html.length>2600000)) return response({error:"Halaman website tidak valid atau terlalu besar."},400,origin);
  try {
    const conflict=await env.DB.prepare("SELECT owner_user_id FROM school_sites WHERE slug=? AND owner_user_id<>?").bind(slug,user.id).first();
    if(conflict) return response({error:"Alamat website sudah digunakan sekolah lain. Pilih nama alamat yang berbeda."},409,origin);
    // site_html tidak lagi disimpan pada baris school_sites (payload+html memuat
    // foto yang sama dua kali sehingga menabrak batas 2 MB per baris D1 dan
    // membuat publikasi gagal diam-diam). HTML publik disimpan terpotong pada
    // tabel school_site_html_parts; draft tidak menyentuh tabel tersebut agar
    // website online tetap menampilkan versi yang sudah diterbitkan.
    //
    // ATOMIK: penyimpanan data dan penggantian HTML publik harus berada dalam SATU
    // transaksi db.batch(). Versi lama menyimpan site_json lebih dulu lalu mengganti
    // chunk HTML pada langkah terpisah — jika langkah kedua gagal, admin menampilkan
    // versi baru sedangkan website online diam-diam tetap versi lama (persis bug
    // "simpan perubahan, refresh, kembali ke tampilan lama" yang dilaporkan).
    // db.batch() pada D1 berjalan sebagai transaksi: satu statement gagal, semua dibatalkan.
    const upsert=env.DB.prepare("INSERT INTO school_sites(owner_user_id,slug,site_json,site_html,is_published,created_at,updated_at,published_at) VALUES(?,?,?,?,?,datetime('now'),datetime('now'),CASE WHEN ?=1 THEN datetime('now') ELSE NULL END) ON CONFLICT(owner_user_id) DO UPDATE SET slug=excluded.slug,site_json=excluded.site_json,site_html=NULL,is_published=CASE WHEN ?=1 THEN 1 ELSE school_sites.is_published END,updated_at=datetime('now'),published_at=CASE WHEN ?=1 THEN datetime('now') ELSE school_sites.published_at END")
      .bind(user.id,slug,siteJson,null,body.publish?1:0,body.publish?1:0,body.publish?1:0,body.publish?1:0);
    if(!body.publish){ await upsert.run(); return response({ok:true,slug,published:false,html_parts:0},200,origin); }
    const parts=chunkHtmlByBytes(html,90000);
    await env.DB.batch([
      upsert,
      env.DB.prepare("DELETE FROM school_site_html_parts WHERE owner_user_id=?").bind(user.id),
      ...parts.map((c,idx)=>env.DB.prepare("INSERT INTO school_site_html_parts(owner_user_id,part_index,content) VALUES(?,?,?) ON CONFLICT(owner_user_id,part_index) DO UPDATE SET content=excluded.content,updated_at=datetime('now')").bind(user.id,idx,c))
    ]);
    // VERIFIKASI TULIS-BALIK: publikasi hanya boleh melapor "berhasil" bila HTML yang
    // tersimpan 100% sama dengan yang dikirim. Ini mencegah respons sukses palsu yang
    // membuat admin mengira sudah selesai padahal website online masih versi lama.
    let back=""; try{ const rr=await env.DB.prepare("SELECT content FROM school_site_html_parts WHERE owner_user_id=? ORDER BY part_index").bind(user.id).all(); back=(rr.results||[]).map(x=>String(x.content||"")).join(""); }catch(_){}
    if(back!==html) return response({error:"Publikasi gagal diverifikasi: HTML tersimpan ("+back.length+" karakter) tidak sama dengan yang dikirim ("+html.length+" karakter). Website online masih menampilkan versi sebelumnya. Coba terbitkan lagi; jika tetap gagal, kurangi jumlah/ukuran foto."},500,origin);
    return response({ok:true,slug,published:true,html_parts:parts.length},200,origin);
  } catch(e){ console.error("school site save",e); return response({error:"Gagal menyimpan website sekolah.",detail:String(e.message||e)},500,origin); }
}
/* SINGLE SOURCE OF TRUTH untuk tampilan website sekolah: isi school-site-template.js.
   File statis dengan isi yang sama persis di-deploy bersama aplikasi (public/school-site-template.js),
   dan endpoint /api/school-site/template.js menyajikan salinan ini sebagai fallback.
   Panel admin + aplikasi memakai generator yang sama => tampilan website tidak berbeda. */
const SCHOOL_SITE_TEMPLATE_JS = `/* GURU SMART AI — Template Website Sekolah (sumber tampilan tunggal)
   File ini adalah SATU-SATUNYA generator tampilan website sekolah. Modul aplikasi
   (website-sekolah.js) dan Panel Admin Website (/s/{slug}/admin pada Worker) sama-sama
   memakai file ini, sehingga perubahan yang disimpan dari mana pun selalu menghasilkan
   tampilan website sekolah yang sama persis. */
(function(){
  'use strict';
  if (window.GSSchoolTemplate) return;
  var GS_THEME_PRESETS=[['Biru','#2563eb','#38bdf8','#f0f7ff'],['Navy','#1e40af','#60a5fa','#eef4ff'],['Hijau','#16a34a','#4ade80','#f0faf2'],['Teal','#0d9488','#2dd4bf','#effafb'],['Merah','#dc2626','#f87171','#fdf1f1'],['Oranye','#ea580c','#fdba74','#fff4ec'],['Ungu','#7c3aed','#a78bfa','#f5f1fe'],['Pink','#db2777','#f472b6','#fdf0f7']];
  var defaults={name:'Nama Sekolah',tagline:'Mewujudkan Generasi Cerdas, Berkarakter, dan Berprestasi',npsn:'',level:'Satuan Pendidikan',address:'Alamat lengkap sekolah',phone:'',email:'',principal:'',about:'Tuliskan profil singkat sekolah, sejarah, dan keunggulan sekolah.',vision:'Menjadi sekolah unggul, berkarakter, dan berprestasi.',mission:'Menyelenggarakan pembelajaran berkualitas.\\nMengembangkan potensi dan kreativitas peserta didik.\\nMembangun karakter serta budaya positif.',programs:'Kurikulum Merdeka\\nLiterasi dan numerasi\\nEkstrakurikuler dan pengembangan bakat',news:'Selamat datang di website resmi sekolah kami.',facebook:'',instagram:'',youtube:'',welcome:'Selamat datang di website resmi sekolah kami. Kami berkomitmen memberikan layanan pendidikan yang berkualitas dan membentuk peserta didik yang berkarakter.',facilities:'Ruang kelas nyaman\\nPerpustakaan\\nLaboratorium komputer\\nLapangan olahraga\\nTempat ibadah',extracurricular:'Pramuka\\nPaskibra\\nPMR\\nSeni dan budaya\\nOlahraga',achievements:'Prestasi akademik dan nonakademik peserta didik\\nKeikutsertaan dalam kompetisi tingkat daerah',agenda:'Awal tahun pelajaran\\nKegiatan tengah semester\\nPeringatan hari besar nasional',academicCalendar:'Semester ganjil dan genap\\nUjian dan asesmen sekolah\\nPembagian rapor\\nLibur semester',schoolRules:'Datang tepat waktu\\nBerpakaian sesuai ketentuan sekolah\\nMenjaga kebersihan dan fasilitas\\nMenghormati warga sekolah',libraryInfo:'Layanan peminjaman dan pengembalian buku\\nKoleksi buku pelajaran dan bacaan\\nJam layanan perpustakaan menyesuaikan jadwal sekolah',studentServices:'Layanan bimbingan konseling\\nLayanan kesehatan sekolah / UKS\\nInformasi beasiswa dan bantuan pendidikan\\nLayanan pengaduan dan aspirasi siswa',parentServices:'Informasi komunikasi orang tua dan wali kelas\\nPertemuan orang tua/wali\\nInformasi perkembangan belajar peserta didik',digitalServices:'Unduh formulir dan dokumen sekolah\\nAkses informasi akademik\\nLayanan administrasi sekolah',ppdb:'Pendaftaran peserta didik baru dilaksanakan sesuai jadwal resmi sekolah.',ppdbYear:'2027/2028',ppdbStartDate:'',ppdbEndDate:'',ppdbAnnouncementDate:'',ppdbQuota:'',ppdbCost:'Gratis',ppdbMethod:'Online dan/atau datang langsung ke sekolah',ppdbPathways:'Jalur pendaftaran mengikuti ketentuan sekolah dan dinas pendidikan.',ppdbAge:'',ppdbNote:'Persyaratan usia, jalur seleksi, zonasi, dan dokumen disesuaikan dengan jenjang serta ketentuan dinas pendidikan yang berlaku.',ppdbRequirements:'Fotokopi akta kelahiran\\nFotokopi kartu keluarga\\nFotokopi ijazah/SKL atau surat keterangan dari sekolah asal\\nPas foto terbaru\\nDokumen pendukung sesuai ketentuan sekolah',ppdbSteps:'Mengisi formulir pendaftaran\\nMenyerahkan atau mengunggah dokumen persyaratan\\nVerifikasi berkas oleh panitia\\nPengumuman hasil seleksi\\nDaftar ulang bagi calon peserta didik yang diterima',ppdbContact:'Hubungi panitia PPDB melalui kantor atau WhatsApp sekolah.',ppdbLink:'',students:'',teachers:'',classrooms:'',established:'',map:'',navLabels:'Beranda\\nProfil\\nProgram Sekolah\\nProgram Keahlian\\nGTK & Siswa\\nSarana Prasarana\\nKegiatan Sekolah\\nBerita\\nGaleri\\nKontak',topTags:'Berita Sekolah\\nPrestasi Siswa\\nPPDB\\nKerjasama\\nInovasi Sekolah\\nGuru',tickerTitle:'Berita Terbaru',featureCategory:'BERITA SEKOLAH · PRESTASI SISWA',sidebarTabs:'Terbaru\\nPopuler\\nTrending',sidebarCategory:'BERITA SEKOLAH · KEGIATAN',footerText:'Website resmi sekolah — informasi, berita, dan layanan pendidikan.',theme:'#2563eb',themeAccent:'#f59e0b',themeBackground:'#f4f8ff',heroCaptions:''};
  function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function lines(v){return String(v||'').split(/\\n+/).map(function(x){return x.trim();}).filter(Boolean);}
  function safeUrl(v){var s=String(v||'').trim();return /^https?:\\/\\//i.test(s)?esc(s):'';}
  function cleanPublicSchoolData(data){
    data=data&&typeof data==='object'?data:{};
    function cleanRows(rows,teacher){
      return (Array.isArray(rows)?rows:[]).map(function(x){
        x=x&&typeof x==='object'?x:{};
        var photo=safePublicPhoto(x);
        var item=teacher?{name:String(x.name||x.nama||'').trim()}:{name:String(x.name||x.nama||'').trim(),className:String(x.className||x.class_name||x.kelas||'').trim()};
        if(photo)item.photo=photo;
        return item;
      }).filter(function(x){return x.name;});
    }
    return {students:cleanRows(data.students,false),teachers:cleanRows(data.teachers,true),classes:(Array.isArray(data.classes)?data.classes:[]).map(function(x){return {name:String(x&& (x.name||x.class_name||x.nama_kelas)||'').trim()};}).filter(function(x){return x.name;})};
  }
  function safePublicPhoto(row){
    var keys=['photo_url','avatar_url','image_url','foto_siswa','foto','photo','image'];
    for(var i=0;i<keys.length;i++){
      var v=row&&row[keys[i]];
      // Foto tetap berada di Supabase Storage/CDN; Base64 tidak disalin ke website.
      if(typeof v==='string'&&/^https:\\/\\//i.test(v.trim()))return v.trim();
    }
    return '';
  }
  function websiteHtml(d, p, slug, publicData){
    /* GURU SMART AI — generator tampilan website sekolah (desain baru, gaya portal berita sekolah).
       Semua warna, menu, dan isi diambil dari data panel; kode tampilan ditulis mandiri. */
    publicData=cleanPublicSchoolData(publicData||{students:[],teachers:[],classes:[]});
    var adminHref=slug?'https://guru-smart-ai.web.id/s/'+encodeURIComponent(slug)+'/admin':'https://guru-smart-ai.web.id/';
    var demoMode=slug==='__demo__';
    if(demoMode)adminHref='https://guru-smart-ai.web.id/';

    /* ---------- nilai turunan & data bersih ---------- */
    var primary=esc(d.theme||'#174ea6'), accent=esc(d.themeAccent||'#22a6d5'), pagebg=esc(d.themeBackground||'#f3f7fc');
    var name=esc(d.name||'Nama Sekolah');
    var tagline=esc(d.tagline||'Mewujudkan Generasi Cerdas, Berkarakter, dan Berprestasi');
    /* Teks profil premium: kalimat pertama ditata sebagai lead editorial (serif italic
       dengan aksen gradien dan garis vertikal), kalimat berikutnya sebagai body rapi. */
    function widPremiumTagline(t){
      var s=String(t||'').trim();if(!s)return '';
      var m=s.match(/^([\\s\\S]*?[.!?])(?:\\s+([\\s\\S]+))?$/);
      var lead=m?m[1]:s,rest=(m&&m[2])?m[2].trim():'';
      return '<div class="about-premium"><span class="ap-lead">'+lead+'</span>'+(rest?'<span class="ap-orn" aria-hidden="true"></span><span class="ap-body">'+rest+'</span>':'')+'</div>';
    }
    var level=esc(d.level||'Satuan Pendidikan');
    var logo=(p&&p.logo)?p.logo:'';
    var heroCaptions=lines(d.heroCaptions);
    var heroSlides=(p&&Array.isArray(p.heroSlides)?p.heroSlides:[]).map(function(x,i){
      if(!x)return null;
      if(typeof x==='string')return {src:x,caption:heroCaptions[i]||'',description:heroCaptions[i]||''};
      return {src:x.src||'',caption:x.description||heroCaptions[i]||'',description:x.description||heroCaptions[i]||''};
    }).filter(function(x){return x&&x.src;});
    var gallery=(p&&Array.isArray(p.gallery)?p.gallery:[]).filter(function(g){return g&&g.src;});
    var principalPhoto=(p&&p.principal)?p.principal:'';
    var newsLines=lines(d.news);
    var agendaLines=lines(d.agenda);
    var programLines=lines(d.programs);
    var missionLines=lines(d.mission);
    var facilityLines=lines(d.facilities);
    var extraLines=lines(d.extracurricular);
    var achieveLines=lines(d.achievements);
    var ruleLines=lines(d.schoolRules);
    var libraryLines=lines(d.libraryInfo);
    var stuSvcLines=lines(d.studentServices);
    var parSvcLines=lines(d.parentServices);
    var digSvcLines=lines(d.digitalServices);
    var calLines=lines(d.academicCalendar);
    var navItems=lines(d.navLabels);
    var tagItems=lines(d.topTags);
    var catItems=lines(d.sidebarCategory);
    var tabItems=lines(d.sidebarTabs);
    var badgeText=esc(lines(d.featureCategory).join(' · ')||'Berita Sekolah');
    var slideBadge=esc(String(lines(d.featureCategory)[0]||'Berita Sekolah').split('·')[0].trim()||'Berita Sekolah');
    var social=[['Facebook',safeUrl(d.facebook)],['Instagram',safeUrl(d.instagram)],['YouTube',safeUrl(d.youtube)]].filter(function(x){return x[1];});
    var year=new Date().getFullYear();

    /* Handler inline untuk semua tautan Daftar Online: membuka formulir tanpa navigasi fragment.
       return false mencegah lompatan anchor — penting di pratinjau srcdoc (about:srcdoc tidak bisa navigasi fragment,
       klik anchor membuat iframe pratinjau memuat ulang halaman induk dan pratinjau hilang). */
    var pfOpenInline=' onclick="(function(w,f){if(window.__pfOpen){window.__pfOpen()}else{if(w)w.style.display=\\'\\';if(f)f.scrollIntoView({behavior:\\'smooth\\',block:\\'start\\'})}})(document.getElementById(\\'pfFormWrap\\'),document.getElementById(\\'ppdb-form\\'));return false"';

    /* peta label menu -> anchor bagian (pencocokan kata kunci) */
    function navTarget(label){
      var L=String(label).toLowerCase();
      if(/beranda|home/.test(L))return '#beranda';
      if(/pendaftaran online|daftar online|formulir pendaftaran/.test(L))return '#ppdb-form';
      if(/ppdb|spmb|pendaftaran peserta/.test(L))return '#ppdb';
      if(/prestasi/.test(L))return '#prestasi';
      if(/ekstrakurikuler|ekstra/.test(L))return '#ekstra';
      if(/galeri|photo|video/.test(L))return '#galeri';
      if(/kontak|alamat|hubungi/.test(L))return '#kontak';
      if(/guru|gtk|tenaga kependidikan|tendik/.test(L))return '#gtk';
      if(/siswa|kesiswaan|osis|beasiswa|peserta didik|lulusan/.test(L))return '#kesiswaan';
      if(/sarana|prasarana|infrastruktur|pembelajaran|site plan|peta/.test(L))return '#sarana';
      if(/agenda|kegiatan|kalender|upacara/.test(L))return '#agenda';
      if(/berita|informasi|pengumuman/.test(L))return '#berita';
      if(/layanan|perpustakaan|buku|download|produk hukum|bursa kerja|industri|career|karier/.test(L))return '#layanan';
      if(/program|kurikulum|keahlian|jurusan|konsentrasi|inovasi|teaching|unit produksi|business/.test(L))return '#program';
      if(/profil|sejarah|visi|misi|kepala|komite|struktur|hymne|logo|dapo/.test(L))return '#profil';
      return '#berita';
    }
    var seenNav={};
    var menuHtml=navItems.map(function(raw){
      var label=esc(raw); var t=navTarget(raw);
      if(seenNav[t+'|'+label])return ''; seenNav[t+'|'+label]=1;
      return '<li><a href="'+t+'"'+(t==='#ppdb-form'?pfOpenInline:'')+'>'+label+'</a></li>';
    }).join('');
    var menuMore='<li class="has-drop"><a href="#" class="drop-toggle">Halaman Lainnya <svg class="ic" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></a>'+
      '<ul class="drop">'+
      [['#ppdb','PPDB / SPMB'],['#ppdb-form','Pendaftaran Online'],['#profil','Profil Sekolah'],['#agenda','Agenda Kegiatan'],['#berita','Berita Sekolah'],['#galeri','Galeri Foto'],['#sarana','Fasilitas Sekolah'],['#ekstra','Ekstrakurikuler'],['#prestasi','Prestasi'],['#gtk','Guru &amp; Tendik'],['#kesiswaan','Peserta Didik'],['#layanan','Layanan Sekolah'],['#kontak','Kontak']]
      .map(function(x){return '<li><a href="'+x[0]+'"'+(x[0]==='#ppdb-form'?pfOpenInline:'')+'>'+x[1]+'</a></li>';}).join('')+'</ul></li>';

    /* ticker: judul berita dipakai berulang agar pita berjalan penuh */
    var tickerItems=(newsLines.length?newsLines:['Selamat datang di '+name]).slice(0,12)
      .map(function(t){return '<a href="#berita">'+esc(t)+'</a><span class="tick-sep">•</span>';}).join('');
    var tickerTrack=tickerItems+tickerItems;

    /* slider utama */
    var slides=heroSlides.length?heroSlides:gallery.slice(0,4).map(function(g){return {src:g.src,caption:g.description||'',description:g.description||''};});
    var slideTitles=[d.welcome,d.tagline,d.vision].map(function(x){return String(x||'').trim();}).filter(Boolean);
    if(!slideTitles.length)slideTitles=['Selamat datang di '+name];
    var slideEls='';
    if(slides.length){
      slides.forEach(function(sl,i){
        var cap=String(sl.caption||'').trim()||slideTitles[i%slideTitles.length];
        var desc=String(sl.description||'').trim()||cap;
        slideEls+='<div class="slide'+(i===0?' on':'')+'" style="background-image:url(\\''+esc(sl.src)+'\\')" data-full="'+esc(sl.src)+'" data-caption="'+esc(desc)+'" title="Klik untuk memperbesar foto">'+
          '<div class="slide-veil"></div><div class="slide-text"><span class="badge">'+slideBadge+'</span>'+
          '<h3><span class="run-text">'+esc(cap)+'&nbsp;&nbsp;•&nbsp;&nbsp;'+esc(cap)+'&nbsp;&nbsp;•&nbsp;&nbsp;</span></h3></div></div>';
      });
    }else{
      slideEls='<div class="slide on grad"><div class="slide-veil"></div><div class="slide-text"><span class="badge">'+slideBadge+'</span><h3><span class="run-text">'+esc(slideTitles[0])+'&nbsp;&nbsp;•&nbsp;&nbsp;'+esc(slideTitles[0])+'&nbsp;&nbsp;•&nbsp;&nbsp;</span></h3></div></div>'+
        '<div class="slide grad2"><div class="slide-veil"></div><div class="slide-text"><span class="badge">'+slideBadge+'</span><h3><span class="run-text">'+esc(tagline)+'&nbsp;&nbsp;•&nbsp;&nbsp;'+esc(tagline)+'&nbsp;&nbsp;•&nbsp;&nbsp;</span></h3></div></div>';
    }

    /* kolom kecil di samping slider */
    var sideNews=(newsLines.length?newsLines.slice(0,5):['Selamat datang di website resmi sekolah']).map(function(t,i){
      var img=gallery[i%Math.max(gallery.length,1)];
      return '<article class="minipost"><span class="minithumb" style="background-image:url(\\''+esc(img?img.src:'')+'\\')" '+(img?'data-full="'+esc(img.src)+'" data-caption="'+esc(t)+'" title="Klik untuk memperbesar foto"':'')+'>'+(img?'':'<svg class="ic" viewBox="0 0 24 24"><path d="M4 5h16v14H4z" fill="none" stroke="currentColor" stroke-width="2"/></svg>')+'</span>'+
        '<div class="minibody"><span class="badge sm">'+slideBadge+'</span><h4><a href="#berita">'+esc(t)+'</a></h4></div></article>';
    }).join('');

    /* kartu berita utama */
    var newsCards=newsLines.map(function(t,i){
      var img=gallery[i%Math.max(gallery.length,1)];
      return '<article class="newscard" data-search="'+esc(String(t).toLowerCase())+'">'+
        '<span class="card-thumb" style="background-image:url(\\''+esc(img?img.src:'')+'\\')" '+(img?'data-full="'+esc(img.src)+'" data-caption="'+esc(t)+'" title="Klik untuk memperbesar foto"':'')+'><span class="badge">'+slideBadge+'</span></span>'+
        '<div class="card-body"><h3 class="card-title"><a href="javascript:void(0)" data-open="news" data-text="'+esc(t)+'">'+esc(t)+'</a></h3>'+
        '<p class="card-meta"><svg class="ic" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 7v5l3 3" fill="none" stroke="currentColor" stroke-width="2"/></svg> '+name+' &nbsp;·&nbsp; Berita Sekolah</p></div></article>';
    }).join('');

    /* statistik singkat */
    var statCards=[
      {label:'Peserta Didik',val:(publicData.students||[]).length,href:'#kesiswaan',icon:'M12 3L2 8l10 5 10-5-10-5zM6 11v5c0 1 3 3 6 3s6-2 6-3v-5'},
      {label:'Guru &amp; Tendik',val:(publicData.teachers||[]).length,href:'#gtk',icon:'M12 3v18M5 7l7-4 7 4'},
      {label:'Ruang Kelas',val:(publicData.classes||[]).length,href:'#kesiswaan',icon:'M4 21V9l8-6 8 6v12M9 21v-6h6v6'},
      {label:'Tahun Berdiri',val:esc(d.established||''),href:'#profil',icon:'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 5v5l4 2'}
    ].filter(function(x){return String(x.val).length;});
    var statHtml=statCards.map(function(x){
      return '<a class="stat" href="'+x.href+'"><svg class="ic" viewBox="0 0 24 24"><path d="'+x.icon+'" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg><b>'+(x.val===''?'—':x.val)+'</b><span>'+x.label+'</span></a>';
    }).join('');

    /* galeri */
    var galHtml=gallery.map(function(g,i){
      return '<figure class="gal-item" data-full="'+esc(g.src)+'" data-caption="'+esc(g.description||'Dokumentasi kegiatan sekolah')+'"><img src="'+esc(g.src)+'" alt="'+esc(g.description||'Dokumentasi kegiatan sekolah')+'" loading="lazy"><figcaption>'+esc(g.description||'Dokumentasi kegiatan sekolah')+'</figcaption></figure>';
    }).join('');

    /* direktori guru & siswa */
    function people(list,emptyLabel){
      if(!list.length)return '<p class="muted small">'+emptyLabel+'</p>';
      return '<div class="people">'+list.map(function(x){
        return '<div class="person"><span class="avatar">'+(x.photo?'<img src="'+esc(x.photo)+'" alt="'+esc(x.name)+'" loading="lazy">':esc(x.name.charAt(0).toUpperCase()))+'</span><b>'+esc(x.name)+'</b></div>';
      }).join('')+'</div>';
    }
    var classChips=(publicData.classes||[]).map(function(c){return '<span class="chip">'+esc(c.name)+'</span>';}).join('');
    var teacherHtml=people(publicData.teachers||[],'Belum ada data guru yang diterbitkan.');
    var studentHtml=people(publicData.students||[],'Belum ada data peserta didik yang diterbitkan.');
    var classHtml=classChips||'<p class="muted small">Belum ada data ruang kelas.</p>';

    /* daftar berlabel umum */
    function listOf(arr){return arr.length?'<ul class="plainlist">'+arr.map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ul>':'';}
    function cardsOf(arr,cls){
      if(!arr.length)return '';
      return '<div class="'+cls+'">'+arr.map(function(x,i){return '<div class="minicard"><b>'+(i+1)+'</b><span>'+esc(x)+'</span></div>';}).join('')+'</div>';
    }
    function tabPanel(title,linesArr,icon){
      if(!linesArr.length)return '';
      return '<div class="svc"><div class="svc-head"><svg class="ic" viewBox="0 0 24 24"><path d="'+icon+'" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg><h3>'+esc(title)+'</h3></div>'+listOf(linesArr)+'</div>';
    }


    /* ---------- CSS utama v2 — premium glassmorphism (orisinal; warna dari panel) ---------- */
    var CSS=\`<style>
  :root{--primary:\${primary};--accent:\${accent};--bg:\${pagebg};--ink:#17233b;--ink2:#5c6b82;--line:#ffffff8c;--glass:rgba(255,255,255,.72);--glass2:rgba(255,255,255,.5);--glassline:rgba(255,255,255,.85);--glassdark:rgba(10,16,32,.55);--shadow:0 18px 44px -18px rgba(37,80,180,.25);--shadow-lg:0 34px 84px -34px rgba(23,42,90,.38);--grad:linear-gradient(120deg,var(--primary),var(--accent));--radius:22px;--white:#fff}
  *{box-sizing:border-box}html{scroll-behavior:smooth}
  body{margin:0;font-family:Montserrat,'Segoe UI',Roboto,Arial,sans-serif;color:var(--ink);background:var(--bg);line-height:1.7;overflow-x:hidden}
  a{color:var(--primary);text-decoration:none}a:hover{color:var(--accent)}
  img{max-width:100%}.ic{width:1em;height:1em;display:inline-block;vertical-align:-.12em}
  .muted{color:var(--ink2)}.small{font-size:.86rem}
  .wrap{max-width:1280px;margin:0 auto;padding:0 20px;position:relative;z-index:2}

  /* latar blob cahaya (glassmorphism) */
  .bg-blobs{position:fixed;inset:0;z-index:0;pointer-events:none;overflow:hidden}
  .bg-blobs i{position:absolute;border-radius:50%;filter:blur(90px);opacity:.20}
  .bg-blobs i:nth-child(1){width:44vw;height:44vw;left:-10vw;top:-12vw;background:var(--primary)}
  .bg-blobs i:nth-child(2){width:36vw;height:36vw;right:-8vw;top:22vh;background:var(--accent)}
  .bg-blobs i:nth-child(3){width:40vw;height:40vw;left:24vw;bottom:-18vw;background:var(--primary);opacity:.14}

  /* top bar gradien cerah */
  .topbar{background:linear-gradient(110deg,var(--primary) 0%,var(--primary) 45%,var(--accent) 130%);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);color:#fff;font-size:.82rem;border-bottom:1px solid rgba(255,255,255,.25);position:relative;z-index:40}
  .topbar .wrap{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:40px;flex-wrap:nowrap}
  .topbar .left{display:flex;align-items:center;gap:8px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;flex:1;min-width:0}
  .topbar .dot{color:rgba(255,255,255,.75)}
  .soc{display:flex;gap:5px;align-items:center;flex-shrink:0}
  @media(max-width:520px){.topbar .soc>a{display:none}}
  .soc a{width:27px;height:27px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;background:rgba(255,255,255,.22);color:#fff;transition:.2s;border:1px solid rgba(255,255,255,.35)}
  .soc a:hover{background:#fff;border-color:#fff;color:var(--primary);transform:translateY(-1px)}
  .soc .ic{width:13px;height:13px}

  /* header branding putih kaca */
  .site-header{background:rgba(255,255,255,.8);-webkit-backdrop-filter:blur(18px) saturate(1.5);backdrop-filter:blur(18px) saturate(1.5);border-bottom:1px solid var(--glassline);position:relative;z-index:30}
  .site-header .wrap{display:flex;align-items:center;gap:16px;padding-top:16px;padding-bottom:16px}
  .brandlogo{width:76px;height:76px;flex:0 0 auto;display:flex;align-items:center;justify-content:center;background:#fff;border:1px solid var(--glassline);border-radius:20px;box-shadow:0 10px 26px -14px rgba(37,80,180,.35)}
  .brandlogo img{max-height:64px;max-width:64px;object-fit:contain}
  /* judul sekolah premium */
  .brandtxt .site-eyebrow{display:inline-flex;align-items:center;gap:7px;font-size:.68rem;font-weight:700;letter-spacing:3px;text-transform:uppercase;color:var(--accent);margin:0 0 5px}
  .brandtxt .site-eyebrow::before,.brandtxt .site-eyebrow::after{content:"";width:20px;height:2px;border-radius:2px;background:var(--accent);opacity:.55}
  .brandtxt .site-title{margin:0;font-size:clamp(1.35rem,3.6vw,2.1rem);font-weight:900;letter-spacing:.5px;text-transform:uppercase;line-height:1.12;background:linear-gradient(96deg,var(--primary) 0%,var(--primary) 42%,var(--accent) 118%);-webkit-background-clip:text;background-clip:text;color:var(--primary);-webkit-text-fill-color:transparent;filter:drop-shadow(0 2px 6px rgba(23,78,166,.25))}
  .brandtxt .site-desc{margin:4px 0 0;color:var(--ink2);font-size:clamp(.8rem,1.7vw,.98rem);font-style:italic}
  .head-cta{margin-left:auto;flex:0 0 auto}
  .btn-ppdb{display:inline-flex;align-items:center;gap:8px;background:linear-gradient(120deg,var(--primary),var(--accent));color:#fff;padding:12px 22px;border-radius:14px;font-weight:800;font-size:.86rem;box-shadow:0 16px 32px -12px var(--accent),inset 0 1px 0 rgba(255,255,255,.4);border:1px solid rgba(255,255,255,.4);transition:.22s}
  .btn-ppdb:hover{filter:brightness(1.08);color:#fff;transform:translateY(-2px);box-shadow:0 20px 40px -12px var(--accent),inset 0 1px 0 rgba(255,255,255,.4)}

  /* navbar putih kaca profesional */
  .mainnav{background:rgba(255,255,255,.82);-webkit-backdrop-filter:blur(18px) saturate(1.5);backdrop-filter:blur(18px) saturate(1.5);position:sticky;top:0;z-index:60;box-shadow:0 10px 28px -16px rgba(37,80,180,.35);border-bottom:1px solid var(--glassline)}
  .mainnav::before{content:"";display:block;height:3px;background:linear-gradient(90deg,var(--primary),var(--accent),transparent 70%)}
  .mainnav .wrap{display:flex;align-items:center;gap:6px}
  .nav-toggle{display:none;background:var(--primary);border:1px solid var(--primary);color:#fff;font-size:1.3rem;padding:6px 12px;border-radius:10px;cursor:pointer}
  .mainnav ul{list-style:none;display:flex;margin:0;padding:0;flex-wrap:wrap}
  .mainnav li{position:relative}
  .mainnav li a{display:block;color:var(--ink);padding:13px 15px;font-size:.86rem;font-weight:700;letter-spacing:.3px}
  .mainnav li a:hover{background:rgba(37,80,180,.08);color:var(--primary)}
  .mainnav li.on>a{background:rgba(37,80,180,.1);color:var(--primary)}
  .has-drop .drop{position:absolute;top:100%;left:0;min-width:235px;background:rgba(255,255,255,.94);-webkit-backdrop-filter:blur(20px) saturate(1.6);backdrop-filter:blur(20px) saturate(1.6);border-radius:0 0 14px 14px;box-shadow:var(--shadow);padding:6px 0;display:none;z-index:70;max-height:min(55vh,440px);overflow-y:auto;overscroll-behavior:contain;scrollbar-width:thin;border:1px solid var(--glassline);border-top:0}
  .has-drop:hover .drop,.has-drop.open .drop{display:block}
  .has-drop .drop a{color:var(--ink);padding:9px 18px;font-weight:500;border-radius:8px;margin:2px 8px}
  .has-drop .drop a:hover{background:rgba(37,80,180,.08);color:var(--primary)}
  .drop-toggle .ic{width:11px;height:11px}
  .has-drop .drop::-webkit-scrollbar{width:8px}
  .has-drop .drop::-webkit-scrollbar-track{background:transparent}
  .has-drop .drop::-webkit-scrollbar-thumb{background:rgba(37,80,180,.28);border-radius:8px}
  .nav-search{margin-left:auto;display:flex}
  .nav-search button{background:var(--primary);border:1px solid var(--primary);border-radius:10px;margin:6px;color:#fff;padding:7px 14px;cursor:pointer;font-size:.95rem}
  .nav-search button:hover{background:var(--accent);border-color:var(--accent)}

  /* trending tags */
  .trendstrip{background:var(--glass2);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);border-bottom:1px solid var(--glassline);position:relative;z-index:20}
  .trendstrip .wrap{display:flex;align-items:center;gap:10px;min-height:46px;overflow:hidden}
  .trendstrip .lbl{font-weight:800;font-size:.8rem;text-transform:uppercase;color:var(--accent);white-space:nowrap;display:flex;align-items:center;gap:6px}
  .trendstrip .lbl .ic{width:14px;height:14px}
  .trends{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;padding:6px 0}
  .trends::-webkit-scrollbar{display:none}
  .trends a{flex:0 0 auto;border:1px solid var(--glassline);border-radius:20px;padding:3px 14px;font-size:.76rem;color:var(--ink2);background:rgba(255,255,255,.55);transition:.2s}
  .trends a:hover{border-color:var(--accent);color:var(--accent);background:#fff;transform:translateY(-1px)}

  /* ticker berita */
  .ticker{background:var(--glass2);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);border-bottom:1px solid var(--glassline);display:flex;align-items:stretch;position:relative;z-index:20}
  .ticker .lbl{flex:0 0 auto;background:var(--primary);color:#fff;font-weight:800;font-size:.86rem;display:flex;align-items:center;gap:8px;padding:10px 20px;text-transform:uppercase;letter-spacing:.4px}
  .ticker .lbl .ic{width:15px;height:15px}
  .ticker .box{overflow:hidden;flex:1;display:flex;align-items:center}
  .tick-track{display:flex;align-items:center;white-space:nowrap;animation:tickmove 40s linear infinite;padding-left:16px}
  .ticker .box:hover .tick-track{animation-play-state:paused}
  .tick-track a{color:var(--ink);font-size:.88rem;font-weight:600}
  .tick-track a:hover{color:var(--accent)}
  .tick-sep{color:var(--accent);margin:0 14px;font-weight:900}
  @keyframes tickmove{from{transform:translateX(0)}to{transform:translateX(-50%)}}

  /* featured: slider + daftar kecil */
  .featgrid{display:grid;grid-template-columns:1fr 340px;gap:16px;align-items:stretch}
  .feat-slider{position:relative;height:430px;border-radius:18px;overflow:hidden;background:var(--primary);box-shadow:var(--shadow);border:1px solid var(--glassline)}
  .slide{position:absolute;inset:0;background-size:cover;background-position:center;opacity:0;transition:opacity .8s ease;pointer-events:none;cursor:zoom-in}
  .slide.on{opacity:1;pointer-events:auto}
  .slide.grad{background-image:linear-gradient(135deg,var(--primary),#0a1f4d 70%)}
  .slide.grad2{background-image:linear-gradient(135deg,#0a1f4d,var(--accent))}
  .slide-veil{position:absolute;inset:0;background:linear-gradient(to top,rgba(4,10,24,.92) 0%,rgba(4,10,24,.45) 55%,rgba(4,10,24,.05) 100%)}
  .slide-text{position:absolute;left:0;right:0;bottom:0;padding:26px 30px;color:#fff}
  .slide-text .badge{margin-bottom:10px}
  .slide-text h3{margin:0;font-size:clamp(1.05rem,2.4vw,1.5rem);font-weight:700;text-shadow:0 2px 10px rgba(0,0,0,.6);display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}/* teks berjalan: topbar & judul slide selamat datang */
  .slide-text h3{display:block;-webkit-line-clamp:unset;-webkit-box-orient:horizontal;white-space:nowrap;overflow:hidden}
  .slide-text .run-text{display:inline-block;animation:tickmove 26s linear infinite;will-change:transform}
  .slide:hover .slide-text .run-text{animation-play-state:paused}
  .slider-ui{position:absolute;right:14px;bottom:14px;display:flex;gap:6px;z-index:5}
  .slider-ui button{width:36px;height:36px;border:1px solid rgba(255,255,255,.3);border-radius:50%;background:rgba(255,255,255,.16);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);color:#fff;cursor:pointer;font-size:1rem;display:flex;align-items:center;justify-content:center;transition:.2s}
  .slider-ui button:hover{background:var(--accent);border-color:var(--accent)}
  .slider-dots{position:absolute;left:26px;bottom:20px;display:flex;gap:6px;z-index:5}
  .slider-dots b{width:8px;height:8px;border-radius:50%;background:rgba(255,255,255,.4);transition:.2s;cursor:pointer}
  .slider-dots b.on{background:#fff;transform:scale(1.3)}
  .badge{display:inline-block;background:linear-gradient(120deg,var(--primary),var(--accent));color:#fff;font-size:.68rem;font-weight:800;text-transform:uppercase;letter-spacing:.6px;padding:4px 12px;border-radius:9px;border:1px solid rgba(255,255,255,.35);box-shadow:0 8px 18px -8px var(--accent),inset 0 1px 0 rgba(255,255,255,.4)}
  .badge.sm{font-size:.6rem;padding:2px 8px}
  .feat-side{display:flex;flex-direction:column;gap:12px}
  .minipost{display:flex;gap:12px;background:var(--glass);-webkit-backdrop-filter:blur(16px) saturate(1.5);backdrop-filter:blur(16px) saturate(1.5);border:1px solid var(--glassline);border-radius:14px;padding:10px;flex:1;min-height:76px;transition:.22s}
  .minipost:hover{box-shadow:var(--shadow);transform:translateY(-2px)}
  .minithumb{flex:0 0 84px;height:84px;border-radius:10px;background-size:cover;background-position:center;background-color:#dfe6ef;display:flex;align-items:center;justify-content:center;color:#8a97a8;border:1px solid var(--glassline);cursor:zoom-in;overflow:hidden}
  .minibody{min-width:0;display:flex;flex-direction:column;gap:5px;justify-content:center}
  .minibody .badge{align-self:flex-start}
  .minibody h4{margin:0;font-size:.84rem;line-height:1.45;font-weight:700;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
  .minibody a{color:var(--ink)}.minibody a:hover{color:var(--accent)}

  /* statistik kaca */
  .statband{background:var(--glass);-webkit-backdrop-filter:blur(18px) saturate(1.5);backdrop-filter:blur(18px) saturate(1.5);border:1px solid var(--glassline);border-radius:var(--radius);margin-top:16px;display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));overflow:hidden;box-shadow:var(--shadow),inset 0 1px 0 #fff}
  .stat{display:flex;align-items:center;gap:14px;padding:22px 24px;border-right:1px solid rgba(255,255,255,.4);color:var(--ink);transition:.2s}
  .stat:last-child{border-right:0}
  .stat:hover{background:rgba(255,255,255,.5)}
  .stat .ic{width:46px;height:46px;padding:11px;border-radius:14px;color:#fff;flex:0 0 auto;background:linear-gradient(135deg,var(--primary),var(--accent));box-shadow:0 12px 24px -10px var(--accent),inset 0 1px 0 rgba(255,255,255,.4)}
  .stat b{font-size:1.55rem;color:var(--primary);line-height:1.1}
  .stat span{font-size:.76rem;color:var(--ink2);font-weight:700;letter-spacing:.4px;text-transform:uppercase}

  /* kerangka konten */
  .layout{display:grid;grid-template-columns:1fr 340px;gap:28px;margin-top:34px;align-items:start}
  .sechead{margin:0 0 20px}
  .sechead h2{margin:0;font-size:clamp(1.35rem,2.4vw,1.7rem);font-weight:900;letter-spacing:-.3px;color:var(--ink);display:flex;align-items:center;gap:12px}
  .sechead h2::before{content:"";width:5px;height:28px;border-radius:4px;background:linear-gradient(180deg,var(--accent),var(--primary));display:inline-block;box-shadow:0 6px 14px -6px var(--accent)}
  .sechead h2::after{content:"";flex:0 0 46px;height:3px;border-radius:3px;background:linear-gradient(90deg,var(--accent),transparent);opacity:.65}
  .sechead p{margin:6px 0 0;color:var(--ink2);font-size:.9rem}
  section.block{scroll-margin-top:80px}
  .pf-wrap,.ppdb{scroll-margin-top:92px}

  /* kartu berita kaca */
  .newsgrid{display:grid;grid-template-columns:1fr 1fr;gap:20px}
  .newscard{background:var(--glass);-webkit-backdrop-filter:blur(18px) saturate(1.5);backdrop-filter:blur(18px) saturate(1.5);border:1px solid var(--glassline);border-radius:18px;overflow:hidden;transition:.25s;display:flex;flex-direction:column;box-shadow:0 14px 36px -20px rgba(16,32,64,.4),inset 0 1px 0 #fff}
  .newscard:hover{box-shadow:var(--shadow),var(--shadow-lg);transform:translateY(-4px)}
  .card-thumb{display:block;height:180px;background-size:cover;background-position:center;background-color:#e2e9f2;position:relative;cursor:zoom-in}
  .card-thumb .badge{position:absolute;left:12px;top:12px}
  .card-thumb::after{content:"";position:absolute;inset:0;background:linear-gradient(to top,rgba(4,10,24,.35),transparent 45%);opacity:0;transition:.25s}
  .newscard:hover .card-thumb::after{opacity:1}
  .card-body{padding:16px 18px 18px}
  .card-title{margin:0;font-size:.98rem;line-height:1.5;font-weight:700}
  .card-title a{color:var(--ink)}.card-title a:hover{color:var(--accent)}
  .card-meta{margin:10px 0 0;font-size:.76rem;color:var(--ink2);display:flex;align-items:center;gap:6px}

  /* widget sidebar kaca */
  .sidebar{display:flex;flex-direction:column;gap:20px;position:sticky;top:78px}
  .widget{position:relative;background:var(--glass);-webkit-backdrop-filter:blur(18px) saturate(1.5);backdrop-filter:blur(18px) saturate(1.5);border:1px solid var(--glassline);border-radius:18px;padding:20px;box-shadow:0 14px 36px -20px rgba(16,32,64,.35),inset 0 1px 0 #fff;transition:.22s}
  .widget:hover{transform:translateY(-2px);box-shadow:var(--shadow),inset 0 1px 0 #fff}
  .widget h3{display:flex;align-items:center;gap:8px;width:fit-content;margin:0 0 14px;font-size:.92rem;font-weight:900;text-transform:uppercase;color:var(--primary);letter-spacing:.6px;padding:7px 14px;background:linear-gradient(120deg,rgba(37,80,180,.09),rgba(255,255,255,.42));border:1px solid rgba(37,80,180,.15);border-radius:11px;box-shadow:inset 2px 0 0 var(--accent)}
  .widget ul{list-style:none;margin:0;padding:0}
  .widget li{padding:7px 0;border-bottom:1px dashed rgba(90,110,150,.25);font-size:.86rem}
  .widget li:last-child{border-bottom:0}
  .widget li a{color:var(--ink)}.widget li a:hover{color:var(--accent)}
  .wid-recent li{display:flex;gap:6px;align-items:flex-start}
  .wid-recent .n{flex:0 0 22px;height:22px;border-radius:6px;background:var(--primary);color:#fff;font-weight:800;font-size:.72rem;display:inline-flex;align-items:center;justify-content:center;margin-top:2px}
  .wid-profile b{color:var(--primary);font-size:.95rem}
  .wid-profile p{margin:6px 0 0;font-size:.82rem;color:var(--ink2);line-height:1.8}
  /* Teks profil premium di bawah nama sekolah */
  .wid-profile .about-premium{display:flex;flex-direction:column;gap:10px;margin:12px 0 4px}
  .wid-profile .about-premium .ap-lead{display:block;position:relative;padding-left:14px;font-family:Georgia,'Times New Roman',serif;font-style:italic;font-size:1.04rem;line-height:1.6;font-weight:600;color:var(--primary);letter-spacing:.2px}
  .wid-profile .about-premium .ap-lead::before{content:"";position:absolute;left:0;top:5px;bottom:5px;width:3px;border-radius:3px;background:linear-gradient(180deg,var(--primary),var(--accent))}
  @supports ((-webkit-background-clip:text) or (background-clip:text)){.wid-profile .about-premium .ap-lead{background:linear-gradient(115deg,var(--primary) 15%,var(--accent) 95%);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}}
  .wid-profile .about-premium .ap-orn{display:block;position:relative;width:64px;height:2px;border-radius:2px;background:linear-gradient(90deg,var(--primary),rgba(37,80,180,0))}
  .wid-profile .about-premium .ap-orn::after{content:"";position:absolute;right:-9px;top:-3px;width:8px;height:8px;border-radius:50%;background:var(--accent);opacity:.8;box-shadow:0 0 0 3px rgba(37,80,180,.14)}
  .wid-profile .about-premium .ap-body{display:block;font-size:.85rem;color:var(--ink2);line-height:1.85}
  .wid-profile .kv{display:flex;gap:7px;align-items:flex-start;margin-top:6px}
  .wid-profile .kv .ic{width:14px;height:14px;color:var(--accent);flex:0 0 auto;margin-top:4px}
  .searchbox{display:flex;border:1px solid var(--glassline);border-radius:12px;overflow:hidden;background:rgba(255,255,255,.5)}
  .searchbox input{flex:1;border:0;padding:10px 12px;font:inherit;font-size:.86rem;outline:none;background:transparent;min-width:0;color:var(--ink)}
  .searchbox button{border:0;background:var(--primary);color:#fff;padding:0 16px;cursor:pointer}
  .cal{width:100%;border-collapse:collapse;font-size:.78rem}
  .cal caption{font-weight:800;color:var(--primary);padding-bottom:8px}
  .cal th{color:var(--ink2);font-weight:700;padding:6px 0}
  .cal td{text-align:center;padding:5px 0;border-top:1px solid rgba(90,110,150,.15)}
  .cal td.today b{background:var(--primary);color:#fff;border-radius:50%;width:24px;height:24px;display:inline-flex;align-items:center;justify-content:center}
  .cal-nav{display:flex;justify-content:space-between;margin-top:8px}
  .cal-nav button{border:1px solid var(--glassline);background:rgba(255,255,255,.5);border-radius:8px;padding:3px 10px;font-size:.72rem;cursor:pointer;color:var(--ink2)}
  .cal-nav button:hover{background:#fff;color:var(--primary)}

  /* band bagian kaca */
  .band{position:relative;background:var(--glass);-webkit-backdrop-filter:blur(18px) saturate(1.5);backdrop-filter:blur(18px) saturate(1.5);border:1px solid var(--glassline);border-radius:var(--radius);padding:30px 30px 28px;margin-top:30px;box-shadow:var(--shadow),var(--shadow-lg),inset 0 1px 0 #fff}
  .band::before{content:"";position:absolute;left:28px;top:0;width:64px;height:4px;border-radius:0 0 6px 6px;background:linear-gradient(90deg,var(--primary),var(--accent));box-shadow:0 4px 14px -4px var(--accent)}
  .band.soft{background:var(--glass2)}
  .chip{display:inline-block;background:rgba(255,255,255,.55);border:1px solid var(--glassline);color:var(--primary);border-radius:20px;padding:5px 14px;font-size:.8rem;font-weight:700;margin:0 8px 8px 0;transition:.2s;cursor:default}
  .chip:hover{border-color:var(--accent);color:var(--accent);background:#fff;transform:translateY(-1px)}
  .plainlist{list-style:none;margin:0;padding:0}
  .plainlist li{padding:9px 0 9px 26px;border-bottom:1px dashed rgba(90,110,150,.25);position:relative;font-size:.92rem}
  .plainlist li:last-child{border-bottom:0}
  .plainlist li::before{content:"";position:absolute;left:4px;top:16px;width:8px;height:8px;border-radius:2px;background:var(--accent);transform:rotate(45deg)}
  .cols2{display:grid;grid-template-columns:1fr 1fr;gap:18px 24px}
  .visionbox{position:relative;border-left:4px solid var(--accent);background:linear-gradient(120deg,rgba(255,255,255,.62),rgba(255,255,255,.4));border-radius:0 16px 16px 0;padding:18px 22px;margin-top:14px;box-shadow:0 10px 24px -16px rgba(16,32,64,.35),inset 0 1px 0 #fff}
  .visionbox h4{margin:0 0 6px;font-size:.9rem;text-transform:uppercase;color:var(--primary);letter-spacing:.5px}
  .visionbox p{margin:0;font-size:.95rem}
  .principal{display:grid;grid-template-columns:130px 1fr;gap:20px;align-items:center;background:linear-gradient(120deg,rgba(255,255,255,.62),rgba(255,255,255,.42));border-radius:18px;padding:22px;margin-top:18px;border:1px solid var(--glassline);box-shadow:0 12px 30px -18px rgba(16,32,64,.4),inset 0 1px 0 #fff}
  .principal-photo{width:130px;height:130px;border-radius:50%;overflow:hidden;background:#dfe6ef;border:4px solid rgba(255,255,255,.95);box-shadow:0 16px 34px -12px rgba(16,32,64,.5),0 0 0 3px rgba(255,255,255,.55);display:flex;align-items:center;justify-content:center;font-size:2.6rem;font-weight:800;color:#9aa7b8;cursor:zoom-in}
  .principal-photo img{width:100%;height:100%;object-fit:cover}
  .principal h4{margin:0 0 4px;color:var(--primary);font-size:1.05rem}
  .principal p{margin:0;font-size:.9rem;color:var(--ink2)}
  .aboutcols{display:grid;grid-template-columns:1.2fr .8fr;gap:24px;align-items:start}

  /* program & fasilitas */
  .gridcards{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:16px}
  .minicard{display:flex;gap:14px;align-items:flex-start;background:rgba(255,255,255,.5);border:1px solid var(--glassline);border-radius:16px;padding:18px;transition:.22s;box-shadow:0 8px 22px -16px rgba(16,32,64,.35),inset 0 1px 0 #fff}
  .minicard:hover{background:rgba(255,255,255,.7);transform:translateY(-3px);box-shadow:0 16px 32px -16px rgba(37,80,180,.45)}
  .minicard b{flex:0 0 34px;height:34px;border-radius:10px;background:var(--primary);color:#fff;display:inline-flex;align-items:center;justify-content:center;font-size:.9rem}
  .minicard span{font-size:.9rem;font-weight:600;line-height:1.6}
  .gridcards .minicard{flex-direction:column;gap:10px}
  .gridcards .minicard .fico{width:46px;height:46px;border-radius:12px;background:var(--primary);color:#fff;display:inline-flex;align-items:center;justify-content:center;box-shadow:0 10px 20px -10px var(--accent)}
  .gridcards .minicard .fico .ic{width:22px;height:22px}

  /* agenda timeline */
  .timeline{list-style:none;margin:0;padding:0 0 0 24px;border-left:3px solid;border-image:linear-gradient(180deg,var(--accent),var(--primary)) 1}
  .timeline li{position:relative;padding:11px 0 11px 20px;font-size:.94rem}
  .timeline li::before{content:"";position:absolute;left:-33px;top:18px;width:12px;height:12px;border-radius:50%;background:linear-gradient(135deg,var(--primary),var(--accent));border:3px solid #fff;box-shadow:0 0 0 4px rgba(255,255,255,.6),0 4px 12px -4px var(--accent)}

  /* ppdb kaca */
  .ppdb{border-radius:var(--radius);overflow:hidden;border:1px solid var(--glassline);margin-top:30px;box-shadow:var(--shadow),var(--shadow-lg)}
  .ppdb-top{background:linear-gradient(110deg,var(--primary) 0%,var(--primary) 48%,var(--accent) 135%);color:#fff;padding:26px 30px;display:flex;align-items:center;gap:16px;flex-wrap:wrap;position:relative;box-shadow:inset 0 1px 0 rgba(255,255,255,.35)}
  .ppdb-top::after{content:"";position:absolute;right:-40px;top:-60px;width:240px;height:240px;border-radius:50%;background:rgba(255,255,255,.16);filter:blur(8px);pointer-events:none}
  .ppdb-top h2{margin:0;font-size:1.35rem;font-weight:800}
  .ppdb-top .ppdb-badge{background:rgba(255,255,255,.16);border:1px solid rgba(255,255,255,.35);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);border-radius:10px;padding:6px 14px;font-weight:800;font-size:.8rem;letter-spacing:.5px}
  .ppdb-top .btn-ppdb{margin-left:auto}
  .ppdb-body{background:var(--glass);-webkit-backdrop-filter:blur(16px) saturate(1.5);backdrop-filter:blur(16px) saturate(1.5);padding:24px 28px;display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:16px}
  .ppdb-item{background:rgba(255,255,255,.55);border-radius:15px;padding:16px 18px;border:1px solid var(--glassline);box-shadow:0 8px 20px -14px rgba(16,32,64,.3),inset 0 1px 0 #fff;transition:.2s}
  .ppdb-item:hover{transform:translateY(-2px);box-shadow:0 14px 28px -14px rgba(37,80,180,.4)}
  .ppdb-item small{display:block;color:var(--ink2);text-transform:uppercase;font-size:.68rem;font-weight:800;letter-spacing:.5px;margin-bottom:4px}
  .ppdb-item b{font-size:.95rem;color:var(--ink)}
  .ppdb-wide{grid-column:1/-1}
  .ppdb-wide h4{margin:0 0 8px;font-size:.92rem;color:var(--primary);text-transform:uppercase;letter-spacing:.4px}
  .btn-line{background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.55)}
  .btn-line:hover{background:#fff;color:var(--primary);filter:none}

  /* formulir pendaftaran online */
  .pf-wrap{margin-top:26px;border-radius:var(--radius);overflow:hidden;border:1px solid var(--glassline);box-shadow:var(--shadow),var(--shadow-lg)}
  .pf-head{background:linear-gradient(110deg,var(--primary) 0%,var(--primary) 48%,var(--accent) 135%);color:#fff;padding:24px 30px;display:flex;align-items:center;gap:14px;flex-wrap:wrap;box-shadow:inset 0 1px 0 rgba(255,255,255,.35);cursor:pointer;transition:filter .2s}
  .pf-head:hover{filter:brightness(1.05)}
  .pf-head h2{margin:0;font-size:1.3rem;font-weight:800}
  .pf-head .pf-sub{margin:2px 0 0;font-size:.84rem;color:rgba(255,255,255,.85)}
  .pf-badge{background:rgba(255,255,255,.16);border:1px solid rgba(255,255,255,.35);border-radius:10px;padding:6px 14px;font-weight:800;font-size:.8rem;letter-spacing:.5px}
  .pf-body{background:var(--glass);-webkit-backdrop-filter:blur(16px) saturate(1.5);backdrop-filter:blur(16px) saturate(1.5);padding:24px 28px}
  .pf-sec{font-size:.82rem;font-weight:800;color:var(--primary);text-transform:uppercase;letter-spacing:.6px;margin:20px 0 12px;padding:9px 14px;background:rgba(37,80,180,.07);border-left:4px solid var(--accent);border-radius:8px}
  .pf-sec:first-child{margin-top:0}
  .pf-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
  .pf-field{display:flex;flex-direction:column;gap:5px;min-width:0}
  .pf-field.wide{grid-column:1/-1}
  .pf-field>label{font-size:.74rem;font-weight:800;color:var(--ink2);text-transform:uppercase;letter-spacing:.4px}
  .pf-field>label b{color:#d64545}
  .pf-field input,.pf-field select,.pf-field textarea{border:1px solid #d5e2f0;border-radius:11px;padding:10px 13px;font:inherit;font-size:.9rem;color:var(--ink);background:rgba(255,255,255,.85);outline:none;width:100%;box-sizing:border-box}
  .pf-field input:focus,.pf-field select:focus,.pf-field textarea:focus{border-color:var(--primary);box-shadow:0 0 0 3px rgba(37,99,235,.15)}
  .pf-field textarea{min-height:86px;resize:vertical}
  .pf-err{color:#c0392b;font-size:.74rem;font-weight:700;display:none}
  .pf-field.bad input,.pf-field.bad select,.pf-field.bad textarea{border-color:#e74c3c;box-shadow:0 0 0 3px rgba(231,76,60,.12)}
  .pf-field.bad .pf-err{display:block}
  .pf-checkline{display:flex;gap:10px;align-items:flex-start;font-size:.85rem;line-height:1.6}
  .pf-checkline input{width:18px;height:18px;flex:0 0 auto;margin-top:2px;accent-color:var(--primary)}
  .pf-doc{display:flex;align-items:center;gap:12px;border:1.5px dashed #9db4d0;border-radius:13px;padding:12px 14px;background:rgba(255,255,255,.6);flex-wrap:wrap}
  .pf-doc.bad{border-color:#e74c3c}
  .pf-doc.bad .pf-err{display:block}
  .pf-doc input[type=file]{font-size:.78rem;max-width:100%;flex:1;min-width:180px}
  .pf-doc .pf-file{font-size:.76rem;font-weight:700;color:#1e7e44;flex-basis:100%}
  .pf-actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:20px;align-items:center}
  .pf-submit{display:inline-flex;align-items:center;gap:9px;background:var(--primary);color:#fff;border:1px solid rgba(255,255,255,.35);border-radius:13px;padding:13px 26px;font:inherit;font-weight:800;font-size:.95rem;cursor:pointer;box-shadow:0 14px 30px -12px var(--accent);transition:.2s}
  .pf-submit:hover{background:var(--accent);transform:translateY(-1px)}
  .pf-submit[disabled]{opacity:.6;cursor:wait}
  .pf-btn-ghost{background:rgba(37,80,180,.08);color:var(--primary);border:1px solid rgba(37,80,180,.2);border-radius:13px;padding:13px 20px;font:inherit;font-weight:700;cursor:pointer}
  .pf-btn-ghost:hover{background:rgba(37,80,180,.14)}
  .pf-cta{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:6px}
  .pf-note{font-size:.78rem;color:var(--ink2);margin:12px 0 0;line-height:1.7}
  .pf-banner{border-radius:12px;padding:12px 16px;font-size:.86rem;font-weight:600;display:none;margin-bottom:16px;line-height:1.6}
  .pf-banner.err{display:block;background:#fdecea;border:1px solid #f5c6c2;color:#a93226}
  .pf-banner.ok{display:block;background:#eaf7ef;border:1px solid #bfe6cd;color:#1e7e44}
  .pf-success{display:none;text-align:center;padding:30px 18px 24px}
  .pf-success.show{display:block}
  .pf-check{width:74px;height:74px;border-radius:50%;background:var(--primary);color:#fff;display:inline-flex;align-items:center;justify-content:center;box-shadow:0 16px 34px -14px var(--accent);margin-bottom:14px}
  .pf-check svg{width:34px;height:34px}
  .pf-success h3{margin:0 0 6px;color:var(--ink);font-size:1.3rem}
  .pf-regno{display:inline-block;font-family:ui-monospace,Consolas,monospace;font-size:1.3rem;font-weight:800;letter-spacing:1.5px;color:var(--primary);background:rgba(37,99,235,.08);border:1.5px dashed var(--primary);border-radius:12px;padding:12px 22px;margin:10px 0 4px}
  .pf-sum{max-width:540px;margin:16px auto 0;text-align:left;background:rgba(255,255,255,.65);border:1px solid var(--glassline);border-radius:13px;padding:14px 20px;font-size:.85rem}
  .pf-sum div{display:flex;justify-content:space-between;gap:14px;padding:4px 0;border-bottom:1px dashed #dbe7f3}
  .pf-sum div:last-child{border-bottom:0}
  .pf-sum span{color:var(--ink2)}
  .pf-sum b{text-align:right}

  /* panel akses admin */
  .adm-overlay{position:fixed;inset:0;background:rgba(23,42,80,.5);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);display:none;align-items:center;justify-content:center;z-index:95;padding:20px}
  .adm-overlay.show{display:flex}
  .adm-panel{background:rgba(255,255,255,.94);-webkit-backdrop-filter:blur(22px) saturate(1.5);backdrop-filter:blur(22px) saturate(1.5);border:1px solid var(--glassline);border-radius:24px;max-width:460px;width:100%;padding:34px 30px;text-align:center;box-shadow:0 40px 90px rgba(30,58,110,.45),inset 0 1px 0 #fff;position:relative;overflow:hidden}
  .adm-panel::before{content:"";position:absolute;left:0;right:0;top:0;height:4px;background:linear-gradient(90deg,var(--primary),var(--accent));box-shadow:0 6px 18px -6px var(--accent)}
  .adm-lock{width:66px;height:66px;border-radius:18px;background:var(--primary);color:#fff;display:inline-flex;align-items:center;justify-content:center;box-shadow:0 16px 32px -14px var(--accent);margin-bottom:14px}
  .adm-lock svg{width:30px;height:30px}
  .adm-panel h3{margin:0 0 6px;font-size:1.22rem;color:var(--ink)}
  .adm-panel p{font-size:.85rem;color:var(--ink2);line-height:1.7;margin:6px 0 16px}
  .adm-open{display:inline-flex;align-items:center;gap:9px;background:var(--primary);color:#fff;border:0;border-radius:13px;padding:13px 24px;font:inherit;font-weight:800;font-size:.95rem;cursor:pointer;box-shadow:0 14px 30px -12px var(--accent);text-decoration:none;transition:.2s}
  .adm-open:hover{background:var(--accent);color:#fff;transform:translateY(-1px)}
  .adm-close{position:absolute;top:12px;right:14px;background:rgba(37,80,180,.08);border:0;width:36px;height:36px;border-radius:50%;font-size:1.2rem;cursor:pointer;color:var(--ink2)}
  .adm-close:hover{background:rgba(37,80,180,.15);color:var(--primary)}
  .adm-meta{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:16px}
  .adm-meta span{font-size:.68rem;font-weight:800;text-transform:uppercase;letter-spacing:.5px;background:linear-gradient(120deg,rgba(37,99,235,.1),rgba(255,255,255,.6));color:var(--primary);border:1px solid rgba(37,99,235,.16);border-radius:9px;padding:6px 11px}
  /* Panel Admin: tombol kecil rapi di ujung kanan topbar — tidak mengambang */
  .tb-admin{display:inline-flex;align-items:center;gap:5px;background:rgba(255,255,255,.22);border:1px solid rgba(255,255,255,.45);color:#fff;font:inherit;font-size:.7rem;font-weight:800;letter-spacing:.4px;padding:5px 11px;border-radius:999px;cursor:pointer;margin-left:4px;transition:.2s;white-space:nowrap}
  .tb-admin:hover{background:#fff;color:var(--primary)}
  .tb-admin svg{width:11px;height:11px}
  @media(max-width:680px){
    .pf-body{padding:18px}
    .pf-grid{grid-template-columns:1fr}
    .pf-head{padding:18px}
    .pf-sum{padding:12px 14px}
  }

  /* galeri + lightbox kaca */
  .gallery{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:14px}
  .gal-item{margin:0;border-radius:14px;overflow:hidden;position:relative;background:#dfe6ef;cursor:zoom-in;border:1px solid var(--glassline);padding:0;box-shadow:0 10px 24px -16px rgba(16,32,64,.4);transition:.22s}
  .gal-item:hover{transform:translateY(-3px);box-shadow:var(--shadow)}
  .gal-item img{display:block;width:100%;height:170px;object-fit:cover;transition:.25s}
  .gal-item:hover img{transform:scale(1.05)}
  .gal-item figcaption{position:absolute;left:0;right:0;bottom:0;background:linear-gradient(to top,rgba(4,10,24,.85),transparent);color:#fff;font-size:.76rem;padding:24px 12px 10px}
  .lightbox{position:fixed;inset:0;background:rgba(23,42,80,.55);-webkit-backdrop-filter:blur(16px) saturate(1.25);backdrop-filter:blur(16px) saturate(1.25);display:none;align-items:center;justify-content:center;z-index:100;padding:24px;flex-direction:column;gap:14px}
  .lightbox.show{display:flex}
  .lb-frame{background:rgba(255,255,255,.10);border:1px solid rgba(255,255,255,.22);border-radius:18px;padding:14px;max-width:min(94vw,1040px);box-shadow:0 30px 80px rgba(0,0,0,.5);display:flex;flex-direction:column;gap:12px;align-items:center}
  .lightbox img{max-width:min(90vw,980px);max-height:68vh;border-radius:12px;box-shadow:0 20px 60px rgba(0,0,0,.45)}
  .lightbox .cap{color:#eef3fa;font-size:.92rem;max-width:640px;text-align:center;line-height:1.6}
  .lightbox .close{position:absolute;top:18px;right:22px;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.25);color:#fff;font-size:1.4rem;cursor:pointer;width:42px;height:42px;border-radius:50%}
  .lb-nav{display:flex;gap:10px}
  .lb-nav button{width:42px;height:42px;border-radius:50%;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.12);color:#fff;font-size:1.1rem;cursor:pointer}
  .lb-nav button:hover{background:var(--accent);border-color:var(--accent)}
  .lb-count{color:#c9d6e8;font-size:.78rem;letter-spacing:.4px}

  /* layanan */
  .svcgrid{display:grid;grid-template-columns:1fr 1fr;gap:18px}
  .svc{background:rgba(255,255,255,.52);border:1px solid var(--glassline);border-radius:16px;padding:20px;box-shadow:0 10px 26px -18px rgba(16,32,64,.35),inset 0 1px 0 #fff;transition:.22s}
  .svc:hover{transform:translateY(-2px);box-shadow:var(--shadow),inset 0 1px 0 #fff}
  .svc-head{display:flex;align-items:center;gap:10px;margin-bottom:10px}
  .svc-head .ic{width:22px;height:22px;color:var(--accent)}
  .svc-head h3{margin:0;font-size:1rem;color:var(--primary)}

  /* orang */
  .people{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:12px}
  .person{display:flex;align-items:center;gap:12px;background:rgba(255,255,255,.45);border:1px solid var(--glassline);border-radius:14px;padding:10px 14px;transition:.2s}
  .person:hover{background:rgba(255,255,255,.65)}
  .avatar{flex:0 0 44px;width:44px;height:44px;border-radius:50%;overflow:hidden;background:var(--primary);color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800;box-shadow:0 8px 18px -8px var(--primary)}
  .avatar img{width:100%;height:100%;object-fit:cover}
  .person b{font-size:.84rem;line-height:1.4}

  /* overlay pencarian kaca */
  .searchoverlay{position:fixed;inset:0;background:rgba(30,58,110,.38);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);display:none;align-items:flex-start;justify-content:center;z-index:90;padding:8vh 20px}
  .searchoverlay.show{display:flex}
  .searchpanel{background:rgba(255,255,255,.95);-webkit-backdrop-filter:blur(24px) saturate(1.6);backdrop-filter:blur(24px) saturate(1.6);border:1px solid var(--glassline);border-radius:22px;width:min(680px,100%);padding:26px;box-shadow:0 36px 90px rgba(30,58,110,.4),inset 0 1px 0 #fff;position:relative;overflow:hidden}
  .searchpanel::before{content:"";position:absolute;left:0;right:0;top:0;height:4px;background:linear-gradient(90deg,var(--primary),var(--accent))}
  .searchpanel h3{margin:2px 0 14px;color:var(--primary);font-size:1.15rem;letter-spacing:-.2px}
  .searchpanel .searchbox{margin-bottom:14px}
  .search-results{max-height:46vh;overflow:auto}
  .search-results a{display:block;padding:9px 6px;border-bottom:1px dashed rgba(90,110,150,.25);font-size:.88rem;color:var(--ink);border-radius:8px}
  .search-results a:hover{background:rgba(255,255,255,.9)}
  .search-none{color:var(--ink2);font-size:.86rem;padding:8px 0}

  /* footer gradien cerah */
  .footer{background:var(--primary);color:rgba(255,255,255,.92);margin-top:44px;border-top:1px solid rgba(255,255,255,.4);position:relative;z-index:10;box-shadow:inset 0 1px 0 rgba(255,255,255,.3)}
  .footer::before{content:"";position:absolute;left:0;right:0;top:0;height:3px;background:linear-gradient(90deg,var(--accent),rgba(255,255,255,.35) 50%,var(--accent));opacity:.85}
  .footer .cols{display:grid;grid-template-columns:1.4fr 1fr 1fr 1fr;gap:30px;padding:38px 0 30px}
  .footer h4{color:#fff;font-size:.95rem;text-transform:uppercase;letter-spacing:.5px;margin:0 0 14px;padding-bottom:9px;border-bottom:2px solid rgba(255,255,255,.6);display:inline-block}
  .footer ul{list-style:none;margin:0;padding:0}
  .footer li{padding:5px 0;font-size:.86rem}
  .footer a{color:rgba(255,255,255,.92)}.footer a:hover{color:#fff;text-decoration:underline}
  .footer .fbrand{display:flex;gap:14px;align-items:flex-start}
  .footer .fbrand img{max-height:56px;max-width:56px;object-fit:contain;background:#fff;border-radius:14px;padding:5px}
  .footer .fbrand b{color:#fff;font-size:1.05rem;display:block}
  .footer .fbrand p{margin:6px 0 0;font-size:.84rem;line-height:1.7}
  .footer .kv{display:flex;gap:9px;align-items:flex-start;font-size:.86rem;margin-bottom:8px}
  .footer .kv .ic{width:14px;height:14px;color:#fff;flex:0 0 auto;margin-top:5px}
  .copyright{border-top:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.12);padding:16px 0;font-size:.8rem;text-align:center;color:rgba(255,255,255,.9)}
  .copyright a{color:#fff;font-weight:700}

  /* tombol atas + kelola */
  .toTop{position:fixed;right:18px;bottom:18px;width:44px;height:44px;border-radius:50%;border:1px solid rgba(255,255,255,.35);background:var(--primary);color:#fff;font-size:1.1rem;cursor:pointer;box-shadow:0 14px 30px -10px var(--accent);opacity:0;pointer-events:none;transition:.25s;z-index:80}
  .toTop.show{opacity:1;pointer-events:auto}
  .toTop:hover{transform:translateY(-2px)}
  .manage-link{color:rgba(255,255,255,.92)}

  /* fallback tanpa backdrop-filter */
  @supports not ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))){
    .topbar{background:linear-gradient(120deg,var(--primary),var(--accent))}
    .mainnav,.trendstrip,.ticker{background:#f8fafd}
    .site-header,.widget,.band,.minipost,.newscard,.statband,.ppdb-body,.searchpanel{background:#f6f9fd}
  }

  /* responsif */
  @media(max-width:1024px){
    .featgrid,.layout{grid-template-columns:1fr}
    .feat-slider{height:340px}
    .sidebar{position:static}
    .aboutcols,.cols2,.svcgrid{grid-template-columns:1fr}
    .footer .cols{grid-template-columns:1fr 1fr}
    .head-cta{display:none}
  }
  @media(max-width:680px){
    .topbar .left span.datehide{display:none}
    .site-header .wrap{gap:12px}
    .brandlogo{width:58px;height:58px;border-radius:16px}.brandlogo img{max-height:48px;max-width:48px}
    .nav-toggle{display:block}
    .mainnav ul{display:none;width:100%;flex-direction:column;background:rgba(255,255,255,.96);padding-bottom:8px}
    .mainnav.open ul{display:flex}
    .mainnav li a{border-top:1px solid rgba(37,80,180,.1)}
    .has-drop .drop{position:static;box-shadow:none;border-radius:0;background:rgba(37,80,180,.05)}
    .has-drop .drop a{color:var(--ink)}
    .feat-slider{height:240px}
    .slide-text{padding:16px 18px}
    .newsgrid{grid-template-columns:1fr}
    .minipost{min-height:0}
    .minithumb{flex-basis:70px;height:70px}
    .stat{border-right:0;border-bottom:1px solid rgba(37,80,180,.12)}
    .band,.widget{padding:18px}
    .ppdb-top,.ppdb-body{padding:18px}
    .principal{grid-template-columns:1fr;text-align:center;justify-items:center}
    .footer .cols{grid-template-columns:1fr}
    .ticker .lbl{padding:8px 14px;font-size:.76rem}
    .bg-blobs i{filter:blur(60px)}
  }
  /* ===== LAPISAN KENYAMANAN & KELEWATAN ===== */
  html{scroll-behavior:smooth}
  body{-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;text-rendering:optimizeLegibility;font-size:1.02rem;line-height:1.78}
  ::selection{background:var(--accent);color:#fff}
  :focus-visible{outline:2px solid var(--accent);outline-offset:2px}
  html{scrollbar-width:thin;scrollbar-color:var(--primary) transparent}
  ::-webkit-scrollbar{width:10px;height:10px}
  ::-webkit-scrollbar-track{background:transparent}
  ::-webkit-scrollbar-thumb{background:linear-gradient(180deg,var(--primary),var(--accent));border-radius:8px;border:2px solid transparent;background-clip:padding-box}
  /* Tipografi display serif yang anggun */
  .sechead h2,.slide-text h3,.pf-head h2,.footer .fbrand b{font-family:Georgia,'Times New Roman',serif;letter-spacing:.2px}
  .statband .stat b{font-family:Georgia,'Times New Roman',serif;font-size:1.9rem}
  @supports ((-webkit-background-clip:text) or (background-clip:text)){.statband .stat b{background:linear-gradient(120deg,var(--primary) 20%,var(--accent) 95%);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}}
  /* Header dengan garis rambut emas */
  .site-header{box-shadow:0 14px 38px -22px rgba(23,42,90,.3)}
  .site-header::after{content:"";position:absolute;left:0;right:0;bottom:-1px;height:2px;background:linear-gradient(90deg,transparent,var(--accent),var(--primary),transparent);opacity:.55;pointer-events:none}
  /* Hero lebih megah */
  .feat-slider{height:470px;border-radius:24px;box-shadow:0 48px 100px -44px rgba(23,42,90,.55)}
  .slide-text{padding:32px 36px;background:linear-gradient(180deg,rgba(9,14,28,0) 0%,rgba(9,14,28,.52) 46%,rgba(9,14,28,.85) 100%)}
  .slide-text h3{font-size:clamp(1.15rem,2.6vw,1.7rem);text-shadow:0 3px 18px rgba(0,0,0,.55)}
  .slider-dots b{border-radius:4px}
  .slider-dots b.on{background:var(--accent);box-shadow:0 0 0 4px rgba(255,255,255,.28)}
  /* Pita statistik berkelas — label sederhana & formal, tanpa kapitalisasi mewah */
  .statband .stat span{font-size:.86rem;font-weight:600;letter-spacing:.2px;text-transform:none;line-height:1.45;min-width:0}
  .statband{border-radius:22px;box-shadow:0 32px 74px -38px rgba(23,42,90,.36),inset 0 1px 0 #fff}
  .stat{transition:.25s}
  .stat:hover{background:rgba(255,255,255,.62)}
  /* Kartu & widget berlapis kedalaman */
  .widget,.newscard,.statband,.band,.svc,.minicard,.person,.principal{border-radius:20px}
  .widget{padding:22px;box-shadow:0 26px 62px -30px rgba(23,42,90,.3),inset 0 1px 0 #fff}
  .newscard{box-shadow:0 24px 58px -32px rgba(23,42,90,.34),inset 0 1px 0 #fff}
  .newscard{transition:transform .28s,box-shadow .28s}
  .newscard:hover{transform:translateY(-4px);box-shadow:0 36px 74px -34px rgba(23,42,90,.44),inset 0 1px 0 #fff}
  .card-thumb{transition:filter .35s}
  .newscard:hover .card-thumb{filter:saturate(1.08) brightness(1.04)}
  .layout{margin-top:42px;gap:32px}
  .sechead{margin:0 0 24px}
  /* Tombol dengan kilau lembut */
  .btn-ppdb{transition:transform .22s,box-shadow .22s,filter .22s;border-radius:15px}
  .btn-ppdb:hover{transform:translateY(-2px);filter:brightness(1.06)}
  /* Formulir PPDB yang tenang & presisi */
  .pf-wrap{background:rgba(10,16,32,.52);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}
  .pf-field input,.pf-field select,.pf-field textarea{min-height:46px;border-radius:12px;border-color:#d9e4f2;background:rgba(255,255,255,.92);transition:border-color .2s,box-shadow .2s}
  .pf-field input:focus,.pf-field select:focus,.pf-field textarea:focus{border-color:var(--accent);box-shadow:0 0 0 4px rgba(20,60,140,.12);box-shadow:0 0 0 4px color-mix(in srgb,var(--accent) 16%,transparent)}
  .pf-submit{background:linear-gradient(120deg,var(--primary),var(--accent));border-radius:14px;box-shadow:0 22px 48px -18px var(--accent);transition:transform .22s,box-shadow .22s}
  .pf-submit:hover{transform:translateY(-2px)}
  /* Sambutan & profil bernuansa editorial */
  .visionbox p{font-family:Georgia,'Times New Roman',serif;font-style:italic}
  .principal{box-shadow:0 26px 60px -32px rgba(23,42,90,.34),inset 0 1px 0 #fff}
  .principal-photo{box-shadow:0 20px 44px -20px rgba(23,42,90,.42)}
  /* Layanan, galeri, orang */
  .svc{position:relative;overflow:hidden}
  .svc::before{content:"";position:absolute;left:0;right:0;top:0;height:3px;background:linear-gradient(90deg,var(--accent),var(--primary));opacity:0;transition:.25s}
  .svc:hover{transform:translateY(-4px);box-shadow:0 32px 64px -32px rgba(23,42,90,.42)}
  .svc:hover::before{opacity:1}
  .gal-item{border-radius:16px;box-shadow:0 18px 44px -26px rgba(23,42,90,.36);transition:box-shadow .3s}
  .gal-item:hover{box-shadow:0 28px 58px -28px rgba(23,42,90,.46)}
  .gal-item img{height:180px}
  /* Footer gedung sekolah yang tenang & mewah */
  .footer{background:linear-gradient(180deg,rgba(10,18,38,.4),rgba(10,18,38,.74)),var(--primary);margin-top:72px}
  .footer .fbrand b{font-size:1.15rem}
  .footer a{transition:color .2s}
  .footer a:hover{color:var(--accent)}
  .copyright{letter-spacing:.6px;font-weight:600}
  .toTop{background:linear-gradient(135deg,var(--primary),var(--accent));transition:transform .2s,box-shadow .2s}
  .toTop:hover{transform:translateY(-3px)}
  /* Teks atas berjalan pelan — tanggal tetap statis */
  .topbar .left{min-width:0;flex:1 1 auto}
  .topbar .left .tb-date,.topbar .left .dot{flex:0 0 auto;font-weight:700}
  .tb-run{display:block;flex:1 1 auto;min-width:0;overflow:hidden;white-space:nowrap}
  .tb-run .run-text{display:inline-block;animation:tickmove 46s linear infinite;will-change:transform;font-weight:600;letter-spacing:.3px}
  .slide-text .run-text{animation-duration:34s}
  /* Teks lebih nyaman & rapi dibaca */
  .card-title{font-size:1rem;line-height:1.6;letter-spacing:.1px}
  .card-meta{line-height:1.55}
  .slide-text .badge{margin-bottom:12px}
  .slide-text h3{line-height:1.4}
  .pf-note,.pf-sub,.small{line-height:1.65}
  .wid-recent{line-height:1.6}
  @media(max-width:640px){
    .feat-slider{height:390px}
    .slide-text{padding:20px 22px}
    .stat{padding:18px 16px}
    .layout{margin-top:28px;gap:24px}
    .widget{padding:18px}
    .btn-ppdb{width:100%;justify-content:center}
  }
  @media (prefers-reduced-motion:reduce){
    *{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important}
    html{scroll-behavior:auto}
  }
  </style>\`;


    /* ---------- ikon svg inline ---------- */
    var I={search:'M11 4a7 7 0 1 1 0 14 7 7 0 0 1 0-14zm10 17l-5-5',clock:'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 5v5l4 2',fb:'M14 8h2V5h-2a4 4 0 0 0-4 4v2H8v3h2v6h3v-6h2.2l.5-3H13V9a1 1 0 0 1 1-1z',ig:'M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4zm5 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm4.8-1.2a1 1 0 1 0 0 2 1 1 0 0 0 0-2z',yt:'M3 7a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V7zm7 1v8l7-4-7-4z',pin:'M12 2a7 7 0 0 1 7 7c0 5-7 13-7 13S5 14 5 9a7 7 0 0 1 7-7zm0 9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',phone:'M6 2h4l2 5-3 2a12 12 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2A18 18 0 0 1 4 4a2 2 0 0 1 2-2z',mail:'M3 5h18v14H3V5zm2 2l7 5 7-5',trend:'M3 17l6-6 4 4 8-8m0 0v5m0-5h-5',bolt:'M13 2L4 14h6l-1 8 9-12h-6l1-8z',palette:'M12 2a10 10 0 0 0 0 20c1.7 0 2-.9 2-1.7 0-.6-.4-1-.8-1.4-.3-.3-.5-.6-.5-1 0-.9.7-1.6 1.6-1.6H17a5 5 0 0 0 5-5c0-4.4-4.5-9.3-10-9.3zM6.5 12a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm3-4a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm5 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3z'};

    /* ---------- kerangka halaman ---------- */
    var favicon=logo?'<link rel="icon" type="image/png" href="'+esc(logo)+'">':'';
    var metaDesc=esc(String(d.about||d.welcome||('Website resmi '+name)).slice(0,150));
    var socHtml=social.map(function(x){return '<a href="'+x[1]+'" target="_blank" rel="noopener" title="'+x[0]+'"><svg class="ic" viewBox="0 0 24 24"><path d="'+(x[0]==='Facebook'?I.fb:(x[0]==='Instagram'?I.ig:I.yt))+'" fill="currentColor"/></svg></a>';}).join('');
    var socFooter=social.length?social.map(function(x){return '<li><a href="'+x[1]+'" target="_blank" rel="noopener">'+esc(x[0])+'</a></li>';}).join(''):'<li class="muted small">Belum ada tautan media sosial.</li>';
    var footerQuick=[['#profil','Profil Sekolah'],['#program','Program &amp; Keahlian'],['#agenda','Agenda Kegiatan'],['#ppdb','PPDB / SPMB'],['#berita','Berita Sekolah'],['#galeri','Galeri'],['#kontak','Kontak']].map(function(x){return '<li><a href="'+x[0]+'">'+x[1]+'</a></li>';}).join('');
    var footerLayanan=[['#sarana','Sarana Prasarana'],['#ekstra','Ekstrakurikuler'],['#prestasi','Prestasi Sekolah'],['#gtk','Guru &amp; Tendik'],['#kesiswaan','Peserta Didik'],['#layanan','Layanan Sekolah'],['#layanan','Peraturan &amp; Unduhan']].map(function(x){return '<li><a href="'+x[0]+'">'+x[1]+'</a></li>';}).join('');
    var contactKv=[];
    if(String(d.address||'').trim())contactKv.push('<div class="kv"><svg class="ic" viewBox="0 0 24 24"><path d="'+I.pin+'" fill="currentColor"/></svg><span>'+esc(d.address)+'</span></div>');
    if(String(d.phone||'').trim())contactKv.push('<div class="kv"><svg class="ic" viewBox="0 0 24 24"><path d="'+I.phone+'" fill="currentColor"/></svg><span>'+esc(d.phone)+'</span></div>');
    if(String(d.email||'').trim())contactKv.push('<div class="kv"><svg class="ic" viewBox="0 0 24 24"><path d="'+I.mail+'" fill="currentColor"/></svg><span>'+esc(d.email)+'</span></div>');
    if(!contactKv.length)contactKv.push('<p class="small muted">Kontak sekolah belum diisi pada panel.</p>');
    var npsnHtml=String(d.npsn||'').trim()?'<span class="chip" style="margin-top:6px">NPSN: '+esc(d.npsn)+'</span>':'';

    var mapBlock='';
    var mapSrc=String(d.map||'').trim();
    if(mapSrc){
      if(/^https?:\\/\\/.+(google\\.com\\/maps|goo\\.gl\\/maps)/i.test(mapSrc)){
        var embed=mapSrc.replace(/https?:\\/\\/(www\\.)?google\\.com\\/maps/i,'https://maps.google.com/maps').replace(/goo\\.gl\\/maps/i,'https://maps.google.com/maps?q=');
        if(!/output=embed/.test(embed))embed+=(embed.indexOf('?')>-1?'&':'?')+'output=embed';
        mapBlock='<div class="band" style="padding:14px"><iframe src="'+esc(embed)+'" style="width:100%;height:320px;border:0;border-radius:12px" loading="lazy" title="Peta lokasi sekolah" referrerpolicy="no-referrer-when-downgrade"></iframe></div>';
      }else{
        mapBlock='<div class="band"><h3 style="margin-top:0">Peta Lokasi</h3><p><a href="'+safeUrl(d.map)+'" target="_blank" rel="noopener">Buka peta lokasi sekolah</a></p></div>';
      }
    }

    var layananPanels=[tabPanel('Perpustakaan',libraryLines,'M4 4h16v16H4V4zm3 4h10M7 12h10M7 16h6'),tabPanel('Layanan Peserta Didik',stuSvcLines,'M12 3v18M5 7l7-4 7 4'),tabPanel('Layanan Orang Tua',parSvcLines,'M8 10h8a3 3 0 0 1 3 3v8H5v-8a3 3 0 0 1 3-3zm4-7a2 2 0 1 1 0 4 2 2 0 0 1 0-4z'),tabPanel('Layanan Digital',digSvcLines,'M4 4h16v12H4V4zm4 16h8m-4-4v4')].filter(Boolean).join('');
    var calPanel=calLines.length?'<div class="svc"><div class="svc-head"><svg class="ic" viewBox="0 0 24 24"><path d="M4 5h16v15H4V5zm4-3v4m8-4v4M4 10h16" fill="none" stroke="currentColor" stroke-width="1.8"/></svg><h3>Kalender Akademik</h3></div>'+listOf(calLines)+'</div>':'';
    var rulesPanel=ruleLines.length?'<div class="svc"><div class="svc-head"><svg class="ic" viewBox="0 0 24 24"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3z" fill="none" stroke="currentColor" stroke-width="1.8"/></svg><h3>Tata Tertib Sekolah</h3></div>'+listOf(ruleLines)+'</div>':'';

    /* formulir pendaftaran online — data tersambung ke panel admin sekolah */
    var pfJurusan=programLines.length
      ?'<div class="pf-field wide"><label for="pf_major">Pilihan Kompetensi Keahlian / Jurusan</label><select id="pf_major"><option value="">— Pilih (opsional) —</option>'+programLines.map(function(x){return '<option>'+esc(x)+'</option>';}).join('')+'</select></div>'
      :'<div class="pf-field"><label for="pf_major">Pilihan Kompetensi Keahlian / Jurusan</label><input id="pf_major" type="text" placeholder="Contoh: Teknik Komputer dan Jaringan"></div>';
    function pfDocRow(key,label,req,hint){return '<div class="pf-field wide"><label>'+(req?'<b>*</b> ':'')+label+(req?'':' (opsional)')+'</label><div class="pf-doc" data-docbox="'+key+'"><input type="file" id="pf_'+key+'" data-doc="'+key+'" accept=".pdf,.jpg,.jpeg,.png"><span class="pf-file" id="pf_st_'+key+'"></span><span class="pf-err" id="pf_er_'+key+'"></span></div>'+(hint?'<span class="small muted" style="margin-top:4px">'+hint+'</span>':'')+'</div>';}
    var ppdbForm='';
    /* Panel Daftar Online selalu dirender agar menu "Daftar Online / Pendaftaran Online"
       selalu bisa diklik dan membuka formulir, apa pun kondisi data PPDB. */
    {
      var pfYear=String(d.ppdbYear||'').trim();
      ppdbForm='<div class="pf-wrap" id="ppdb-form"><div class="pf-head"><span class="pf-badge">FORMULIR ONLINE</span><div><h2>Pendaftaran Online Peserta Didik Baru</h2><p class="pf-sub">'+(pfYear?'Tahun Pelajaran '+esc(pfYear)+' · ':'')+'isi data lengkap, unggah dokumen, lalu kirim — nomor pendaftaran muncul otomatis setelah terkirim.</p></div></div>'+
        '<div class="pf-body"><div class="pf-banner" id="pfBanner"></div>'+
        '<div class="pf-cta"><button type="button" class="pf-submit" id="pfToggle">Isi Formulir Sekarang</button><button type="button" class="pf-btn-ghost" id="pfShare"><svg class="ic" viewBox="0 0 24 24"><circle cx="6" cy="12" r="2.6" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.5" cy="5.5" r="2.6" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.5" cy="18.5" r="2.6" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8.4 10.8l6.8-4.2M8.4 13.2l6.8 4.2" fill="none" stroke="currentColor" stroke-width="2"/></svg> Bagikan Formulir</button><button type="button" class="pf-btn-ghost" id="pfPrint"><svg class="ic" viewBox="0 0 24 24"><path d="M12 3v12m-4-5l4 4 4-4M5 21h14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg> Unduh Formulir (PDF)</button><p class="pf-note" style="flex-basis:100%;margin-top:2px">Lembar isian disembunyikan — klik <b>Isi Formulir Sekarang</b> untuk menampilkan formulir dan mengunggah dokumen. Formulir juga dapat <b>dibagikan</b> sebagai tautan atau <b>diunduh/dicetak</b> sebagai PDF kosong untuk diisi manual.</p></div>'+
        '<div id="pfFormWrap" style="display:none"><form id="pfForm" novalidate><div id="pfFields">'+
        '<div class="pf-sec">A · Data Calon Peserta Didik</div><div class="pf-grid">'+
        '<div class="pf-field"><label for="pf_full"><b>*</b> Nama Lengkap (sesuai akta)</label><input id="pf_full" type="text" placeholder="Nama lengkap calon siswa"><span class="pf-err"></span></div>'+
        '<div class="pf-field"><label for="pf_gender"><b>*</b> Jenis Kelamin</label><select id="pf_gender"><option value="">— Pilih —</option><option>Laki-laki</option><option>Perempuan</option></select><span class="pf-err"></span></div>'+
        '<div class="pf-field"><label for="pf_bp"><b>*</b> Tempat Lahir</label><input id="pf_bp" type="text" placeholder="Kota/kabupaten kelahiran"><span class="pf-err"></span></div>'+
        '<div class="pf-field"><label for="pf_bd"><b>*</b> Tanggal Lahir</label><input id="pf_bd" type="date"><span class="pf-err"></span></div>'+
        '<div class="pf-field"><label for="pf_nisn"><b>*</b> NISN (10 digit)</label><input id="pf_nisn" type="text" inputmode="numeric" maxlength="10" placeholder="Contoh: 0056781234"><span class="pf-err"></span></div>'+
        '<div class="pf-field"><label for="pf_nik"><b>*</b> NIK (16 digit sesuai KK)</label><input id="pf_nik" type="text" inputmode="numeric" maxlength="16" placeholder="Contoh: 3204010101050001"><span class="pf-err"></span></div>'+
        '<div class="pf-field"><label for="pf_religion">Agama</label><select id="pf_religion"><option value="">— Pilih (opsional) —</option><option>Islam</option><option>Kristen Protestan</option><option>Katolik</option><option>Hindu</option><option>Buddha</option><option>Konghucu</option></select><span class="pf-err"></span></div>'+
        '<div class="pf-field"><label for="pf_gradyear">Tahun Lulus / SKL</label><input id="pf_gradyear" type="text" inputmode="numeric" maxlength="4" placeholder="Contoh: 2027"><span class="pf-err"></span></div>'+
        '<div class="pf-field wide"><label for="pf_addr"><b>*</b> Alamat Lengkap Domisili</label><textarea id="pf_addr" placeholder="Jalan, RT/RW, kelurahan/desa, kecamatan, kota/kabupaten, kode pos"></textarea><span class="pf-err"></span></div>'+
        '<div class="pf-field"><label for="pf_origin"><b>*</b> Asal Sekolah (SMP/MTs sederajat)</label><input id="pf_origin" type="text" placeholder="Nama sekolah asal"><span class="pf-err"></span></div>'+
        '<div class="pf-field"><label for="pf_path"><b>*</b> Jalur Pendaftaran</label><select id="pf_path"><option value="">— Pilih —</option><option>Jalur Zonasi</option><option>Jalur Afirmasi</option><option>Jalur Prestasi</option><option>Jalur Mutasi</option><option>Ketentuan Dinas Pendidikan</option></select><span class="pf-err"></span></div>'+
        pfJurusan+
        '<div class="pf-field"><label for="pf_siswa_wa">Nomor HP / WhatsApp Siswa</label><input id="pf_siswa_wa" type="tel" placeholder="08xx (opsional)"><span class="pf-err"></span></div>'+
        '</div>'+
        '<div class="pf-sec">B · Data Orang Tua &amp; Wali</div><div class="pf-grid">'+
        '<div class="pf-field"><label for="pf_ayah"><b>*</b> Nama Ayah / Bapak</label><input id="pf_ayah" type="text" placeholder="Nama lengkap ayah"><span class="pf-err"></span></div>'+
        '<div class="pf-field"><label for="pf_ibu"><b>*</b> Nama Ibu</label><input id="pf_ibu" type="text" placeholder="Nama lengkap ibu"><span class="pf-err"></span></div>'+
        '<div class="pf-field"><label for="pf_job">Pekerjaan Orang Tua</label><input id="pf_job" type="text" placeholder="Contoh: Wiraswasta (opsional)"><span class="pf-err"></span></div>'+
        '<div class="pf-field"><label for="pf_guardian">Nama Wali (jika ada)</label><input id="pf_guardian" type="text" placeholder="Nama lengkap wali"><span class="pf-err"></span></div>'+
        '<div class="pf-field"><label for="pf_wa"><b>*</b> WhatsApp Orang Tua / Wali</label><input id="pf_wa" type="tel" placeholder="08xx — akan dihubungi panitia"><span class="pf-err"></span></div>'+
        '<div class="pf-field"><label for="pf_email">Email Orang Tua / Wali</label><input id="pf_email" type="email" placeholder="nama@email.com (opsional)"><span class="pf-err"></span></div>'+
        '<div class="pf-field wide"><label for="pf_notes">Catatan Tambahan</label><textarea id="pf_notes" placeholder="Prestasi, kebutuhan khusus, atau informasi pendukung lain (opsional)"></textarea><span class="pf-err"></span></div>'+
        '</div>'+
        '<div class="pf-sec">C · Unggah Dokumen — PDF, JPG, atau PNG (maks 2 MB per berkas)</div><div class="pf-grid">'+
        pfDocRow('photo','Pas Foto Terbaru 3x4',true,'Latar polos, wajah terlihat jelas.')+
        pfDocRow('kk','Kartu Keluarga',true,'Pindai atau screenshot seluruh halaman KK.')+
        pfDocRow('akta','Akta Kelahiran',true,'')+
        pfDocRow('certificate','Ijazah / SKL atau Rapor',false,'Dapat menyusul saat verifikasi berkas.')+
        '</div>'+
        '<div class="pf-sec">D · Pernyataan</div>'+
        '<div class="pf-field wide"><label class="pf-checkline" for="pf_agree" style="text-transform:none;letter-spacing:0;font-size:.85rem;color:var(--ink);font-weight:600"><input type="checkbox" id="pf_agree"><span>Saya menyatakan seluruh data dan dokumen yang diisikan benar dan dapat dipertanggungjawabkan. Apabila dijumpai kesalahan/palsu data, saya bersedia menerima konsekuensi sesuai ketentuan sekolah dan dinas pendidikan.</span></label><span class="pf-err"></span></div>'+
        '<div class="pf-actions"><button type="submit" class="pf-submit" id="pfSubmit"><svg class="ic" viewBox="0 0 24 24"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg> Kirim Pendaftaran</button><button type="button" class="pf-btn-ghost" id="pfReset">Bersihkan Formulir</button></div>'+
        '</div>'+
        '<p class="pf-note">Dokumen wajib: pas foto, kartu keluarga, dan akta kelahiran. Data dikirim kepada panitia PPDB '+name+' dan hanya digunakan untuk proses penerimaan peserta didik baru. Panitia memverifikasi berkas melalui WhatsApp orang tua/wali.</p>'+
        '</form></div>'+
        '<div class="pf-success" id="pfSuccess"><span class="pf-check"><svg viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span><h3>Pendaftaran Berhasil Diterima</h3><p class="small muted">Simpan atau foto nomor pendaftaran berikut — digunakan untuk pengecekan status dan daftar ulang.</p><div class="pf-regno" id="pfRegNo">—</div><div class="pf-sum" id="pfSum"></div><p class="pf-note" style="text-align:center">Panitia PPDB akan menghubungi Anda melalui WhatsApp orang tua/wali untuk proses verifikasi berkas.</p></div>'+
        '</div></div>';
    }
    var ppdbBody='';
    var ppdbFacts=[['Tahun Pelajaran',d.ppdbYear],['Pendaftaran',(String(d.ppdbStartDate||'').trim()&&String(d.ppdbEndDate||'').trim()?d.ppdbStartDate+' s.d. '+d.ppdbEndDate:(d.ppdbStartDate||d.ppdbEndDate||''))],['Pengumuman',d.ppdbAnnouncementDate],['Kuota',d.ppdbQuota],['Biaya',d.ppdbCost],['Metode',d.ppdbMethod],['Jalur',d.ppdbPathways],['Usia',d.ppdbAge]].filter(function(x){return String(x[1]||'').trim();}).map(function(x){return '<div class="ppdb-item"><small>'+esc(x[0])+'</small><b>'+esc(x[1])+'</b></div>';}).join('');
    var ppdbSteps=lines(d.ppdbSteps);
    var ppdbReq=lines(d.ppdbRequirements);
    var ppdbBody='<section class="block" id="ppdb">'+
      (ppdbFacts||ppdbSteps.length||ppdbReq.length||String(d.ppdb||'').trim()?'<div class="ppdb"><div class="ppdb-top"><span class="ppdb-badge">SPMB / PPDB</span><h2>Penerimaan Peserta Didik Baru</h2>'+
        '<a class="btn-ppdb'+(safeUrl(d.ppdbLink)?' btn-line':'')+'" href="#ppdb-form"'+pfOpenInline+'>Daftar Online <svg class="ic" viewBox="0 0 24 24"><path d="M5 12h14m-6-6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></a>'+
        (safeUrl(d.ppdbLink)?'<a class="btn-ppdb" href="'+safeUrl(d.ppdbLink)+'" target="_blank" rel="noopener">Formulir Eksternal</a>':'')+'</div>'+
        '<div class="ppdb-body">'+(String(d.ppdb||'').trim()?'<div class="ppdb-item ppdb-wide"><small>Informasi Umum</small><b style="font-weight:500">'+esc(d.ppdb)+'</b></div>':'')+ppdbFacts+
        (ppdbReq.length?'<div class="ppdb-item ppdb-wide"><h4>Persyaratan</h4>'+listOf(ppdbReq)+'</div>':'')+
        (ppdbSteps.length?'<div class="ppdb-item ppdb-wide"><h4>Alur Pendaftaran</h4>'+listOf(ppdbSteps)+'</div>':'')+
        (String(d.ppdbNote||'').trim()?'<div class="ppdb-item ppdb-wide"><h4>Catatan</h4><p class="small" style="margin:0">'+esc(d.ppdbNote)+'</p></div>':'')+
        (String(d.ppdbContact||'').trim()?'<div class="ppdb-item ppdb-wide"><h4>Kontak PPDB</h4><p class="small" style="margin:0">'+esc(d.ppdbContact)+'</p></div>':'')+
        '</div></div>':'')+
      ppdbForm+'</section>';

    /* widget berita samping: tab dari sidebarTabs */
    var tabHtml=(tabItems.length?tabItems:['Terbaru']).map(function(t,i){
      var list=(newsLines.length?newsLines:['Selamat datang di website resmi sekolah']);
      var shown=i===0?list.slice(0,5):list.slice().reverse().slice(0,5);
      return '<div class="tabpane'+(i===0?' on':'')+'" data-pane="'+esc(t)+'"><ul class="wid-recent">'+
        shown.map(function(x,j){return '<li><span class="n">'+(j+1)+'</span><a href="#berita">'+esc(x)+'</a></li>';}).join('')+'</ul></div>';
    }).join('');
    var tabBtns=(tabItems.length?tabItems:['Terbaru']).map(function(t,i){return '<button type="button" class="chip wtab'+(i===0?' on':'')+'" data-tab="'+esc(t)+'" style="cursor:pointer'+(i===0?';background:var(--primary);color:#fff':'')+'">'+esc(t)+'</button>';}).join('');

    /* Aturan warna dikelola penuh di Panel Admin aplikasi pembuat website.
       Website yang dihasilkan tidak lagi membawa pemilih warna mengambang;
       pengunjung selalu melihat warna resmi yang ditetapkan sekolah. */

    var generated='<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+
      '<title>'+name+' — Website Resmi</title><meta name="description" content="'+metaDesc+'">'+favicon+
      '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'+
      '<link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700;800&display=swap" rel="stylesheet">'+
      CSS+
      '</head><body>'+
      '<div class="bg-blobs"><i></i><i></i><i></i></div>'+
      /* top bar */
      '<div class="topbar"><div class="wrap"><div class="left"><span class="tb-date"></span> <span class="dot">•</span> <span class="tb-run datehide"><span class="run-text">'+level+' — '+tagline+'&nbsp;&nbsp;•&nbsp;&nbsp;'+level+' — '+tagline+'&nbsp;&nbsp;•&nbsp;&nbsp;</span></span></div>'+
      '<div class="soc">'+socHtml+'<button type="button" class="tb-admin" id="adminOpen" title="Buka Panel Admin Sekolah"><svg class="ic" viewBox="0 0 24 24"><path d="M12 3l7 3v5.2c0 4.6-3 8.3-7 9.8-4-1.5-7-5.2-7-9.8V6l7-3z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M9.3 12.1l1.9 1.9 3.6-3.8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg> Admin</button></div></div></div>'+
      /* header */
      '<header class="site-header"><div class="wrap"><div class="brandlogo">'+(logo?'<img src="'+esc(logo)+'" alt="Logo '+name+'">':'<svg class="ic" viewBox="0 0 24 24" style="width:44px;height:44px;color:var(--primary)"><path d="M12 3L2 8l10 5 10-5-10-5zM6 11v5c0 1 3 3 6 3s6-2 6-3v-5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>')+'</div>'+
      '<div class="brandtxt"><span class="site-eyebrow">Website Resmi</span><h1 class="site-title">'+name+'</h1><p class="site-desc">'+tagline+'</p></div>'+
      '<div class="head-cta">'+(String(d.ppdbYear||'').trim()?'<a class="btn-ppdb" href="#ppdb"><svg class="ic" viewBox="0 0 24 24"><path d="'+I.bolt+'" fill="currentColor"/></svg> SPMB '+esc(d.ppdbYear)+'</a>':'<a class="btn-ppdb" href="#kontak"><svg class="ic" viewBox="0 0 24 24"><path d="'+I.phone+'" fill="currentColor"/></svg> Hubungi Kami</a>')+'</div></div></header>'+
      /* navbar */
      '<nav class="mainnav" id="mainnav"><div class="wrap"><button class="nav-toggle" id="navToggle" aria-label="Menu">☰</button><ul>'+menuHtml+menuMore+'</ul>'+
      '<div class="nav-search"><button id="searchOpen" aria-label="Cari"><svg class="ic" viewBox="0 0 24 24"><path d="'+I.search+'" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button></div></div></nav>'+
      /* trending */
      '<div class="trendstrip"><div class="wrap"><span class="lbl"><svg class="ic" viewBox="0 0 24 24"><path d="'+I.trend+'" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg> Trending:</span><div class="trends">'+(tagItems.length?tagItems:[badgeText]).map(function(t){return '<a href="#berita" data-trend="'+esc(t)+'">'+esc(t)+'</a>';}).join('')+'</div></div></div>'+
      /* ticker */
      '<div class="ticker"><span class="lbl"><svg class="ic" viewBox="0 0 24 24"><path d="'+I.bolt+'" fill="currentColor"/></svg> '+esc(d.tickerTitle||'Berita Terbaru')+'</span><div class="box"><div class="tick-track">'+tickerTrack+'</div></div></div>'+
      /* featured */
      '<div class="wrap" id="beranda" style="margin-top:16px"><div class="featgrid"><div class="feat-slider" id="slider">'+slideEls+
        '<div class="slider-ui"><button id="sPrev" aria-label="Sebelumnya">‹</button><button id="sNext" aria-label="Berikutnya">›</button></div>'+
        '<div class="slider-dots" id="sDots"></div></div>'+
        '<div class="feat-side">'+sideNews+'</div></div>'+
        (statHtml?'<div class="statband">'+statHtml+'</div>':'')+'</div>'+
      /* konten */
      '<div class="wrap layout"><div class="content">'+
        '<section class="block" id="berita"><div class="sechead"><h2>'+esc(d.tickerTitle||'Berita Terbaru')+'</h2><p>Kabar dan informasi terbaru dari '+name+'.</p></div>'+
        (newsLines.length?'<div class="newsgrid" id="newsgrid">'+newsCards+'</div>':'<div class="band soft"><p class="muted">Berita sekolah akan segera dipublikasikan. Isi kolom Berita pada panel Website Sekolah agar tampil di sini.</p></div>')+'</section>'+
        '<section class="block" id="profil"><div class="band'+(String(d.about||'').trim()?' soft':'')+'"><div class="sechead"><h2>Profil Sekolah</h2><p>'+esc(level)+(String(d.npsn||'').trim()?' · NPSN '+esc(d.npsn):'')+'</p></div>'+
        '<div class="aboutcols"><div>'+(String(d.about||'').trim()?'<p style="margin-top:0">'+esc(d.about).replace(/\\n/g,'<br>')+'</p>':'')+
        (String(d.vision||'').trim()?'<div class="visionbox"><h4>Visi</h4><p>'+esc(d.vision)+'</p></div>':'')+
        (missionLines.length?'<div class="visionbox"><h4>Misi</h4><ul class="plainlist" style="margin:8px 0 0">'+missionLines.map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ul></div>':'')+'</div>'+
        '<div>'+npsnHtml+
        (principalPhoto||String(d.principal||'').trim()?'<div class="principal"><div class="principal-photo"'+(principalPhoto?' data-full="'+esc(principalPhoto)+'" data-caption="Foto Kepala Sekolah — '+esc(d.principal||name)+'" title="Klik untuk memperbesar foto"':'')+'>'+(principalPhoto?'<img src="'+esc(principalPhoto)+'" alt="Kepala Sekolah">':'K')+'</div><div><h4>'+esc(d.principal||'Kepala Sekolah')+'</h4><p>Kepala Sekolah</p></div></div>':'')+
        '</div></div></div></section>'+
        (programLines.length?'<section class="block" id="program"><div class="band"><div class="sechead"><h2>Program Sekolah</h2><p>Program, kurikulum, dan kompetensi yang diselenggarakan.</p></div><div class="gridcards">'+programLines.map(function(x){return '<div class="minicard"><span class="fico"><svg class="ic" viewBox="0 0 24 24"><path d="M12 3L2 8l10 5 10-5-10-5zM6 11v5c0 1 3 3 6 3s6-2 6-3v-5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></span><span>'+esc(x)+'</span></div>';}).join('')+'</div></div></section>':'')+
        (agendaLines.length?'<section class="block" id="agenda"><div class="band"><div class="sechead"><h2>Agenda Kegiatan</h2><p>Jadwal kegiatan sekolah.</p></div><ul class="timeline">'+agendaLines.map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ul></div></section>':'')+
        ppdbBody+
        (facilityLines.length||extraLines.length?'<section class="block" id="sarana"><div class="band"><div class="sechead"><h2>Sarana Prasarana</h2><p>Fasilitas penunjang pembelajaran.</p></div>'+(facilityLines.length?'<div class="gridcards">'+facilityLines.map(function(x){return '<div class="minicard"><span class="fico"><svg class="ic" viewBox="0 0 24 24"><path d="M4 21V9l8-6 8 6v12M9 21v-6h6v6" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></span><span>'+esc(x)+'</span></div>';}).join('')+'</div>':'')+
        (extraLines.length?'<div class="sechead" id="ekstra" style="margin-top:26px"><h2>Ekstrakurikuler</h2><p>Kegiatan pengembangan minat dan bakat.</p></div><div>'+(extraLines.map(function(x){return '<span class="chip">'+esc(x)+'</span>';}).join('')||'')+'</div>':'')+'</div></section>':'')+
        (achieveLines.length?'<section class="block" id="prestasi"><div class="band soft"><div class="sechead"><h2>Prestasi</h2><p>Capaian siswa dan sekolah.</p></div>'+cardsOf(achieveLines,'')+'</div></section>':'')+
        (gallery.length?'<section class="block" id="galeri"><div class="band"><div class="sechead"><h2>Galeri</h2><p>Dokumentasi kegiatan sekolah — klik foto untuk melihat deskripsi.</p></div><div class="gallery">'+galHtml+'</div></div></section>':'')+
        /* Panel Guru & Peserta Didik selalu tampil agar menu navigasi selalu bisa diklik;
           data diambil dari data guru/siswa yang terdata di aplikasi Guru Smart AI. */
        '<section class="block" id="gtk"><div class="band"><div class="sechead"><h2>Guru &amp; Tenaga Kependidikan</h2><p>Direktori pendidik '+name+'.</p></div>'+
        ((publicData.teachers&&publicData.teachers.length)?teacherHtml:'<div class="band soft" style="margin-top:0"><p class="muted" style="margin:0">Belum ada data guru yang diterbitkan. Data guru yang terdata di aplikasi (panel Data Akademik) akan tampil otomatis di sini setelah website diterbitkan atau diperbarui dari Panel Admin — klik <b>Guru &amp; Tendik</b> di menu untuk kembali ke panel ini.</p></div>')+'</div></section>'+
        '<section class="block" id="kesiswaan"><div class="band"><div class="sechead"><h2>Peserta Didik</h2><p>Direktori peserta didik dan ruang kelas.</p></div>'+
        ((publicData.students&&publicData.students.length)||classChips?((classChips?'<div style="margin-bottom:14px"><b class="small" style="color:var(--primary)">Ruang Kelas</b><div>'+classChips+'</div></div>':'')+studentHtml):'<div class="band soft" style="margin-top:0"><p class="muted" style="margin:0">Belum ada data peserta didik yang diterbitkan. Data siswa dan kelas yang terdata di aplikasi (panel Data Akademik) akan tampil otomatis di sini setelah website diterbitkan atau diperbarui dari Panel Admin — klik <b>Peserta Didik</b> di menu untuk kembali ke panel ini.</p></div>')+'</div></section>'+
        (layananPanels||calPanel||rulesPanel?'<section class="block" id="layanan"><div class="band soft"><div class="sechead"><h2>Layanan Sekolah</h2><p>Informasi layanan, ketentuan, dan kalender akademik.</p></div><div class="svcgrid">'+layananPanels+calPanel+rulesPanel+'</div></div></section>':'')+
        '<section class="block" id="kontak"><div class="band"><div class="sechead"><h2>Kontak</h2><p>Hubungi dan kunjungi '+name+'.</p></div><div class="cols2"><div>'+contactKv.join('')+
        (socFooter!==''?'<div style="margin-top:14px"><b class="small" style="color:var(--primary)">Media Sosial</b><div class="soc" style="margin-top:8px">'+socHtml+'</div></div>':'')+'</div>'+
        '<div><b class="small" style="color:var(--primary)">Tautan Cepat</b><ul class="plainlist" style="margin-top:8px">'+footerQuick+'</ul></div></div></div></section>'+
        mapBlock+
      '</div>'+
      /* sidebar */
      '<aside class="sidebar">'+
        '<div class="widget"><h3>Pencarian</h3><div class="searchbox"><input id="inlineSearch" type="search" placeholder="Cari berita atau informasi..."><button id="inlineGo" aria-label="Cari"><svg class="ic" viewBox="0 0 24 24"><path d="'+I.search+'" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button></div></div>'+
        '<div class="widget wid-profile"><h3>Profil Singkat</h3><b>'+name+'</b>'+widPremiumTagline(tagline)+contactKv.join('')+'</div>'+
        (catItems.length?'<div class="widget"><h3>Kategori</h3><ul>'+catItems.map(function(t){return '<li><a href="#berita" data-trend="'+esc(t)+'">'+esc(t)+'</a></li>';}).join('')+'</ul></div>':'')+
        '<div class="widget"><h3>'+(tabItems.length?'Informasi':'Berita Terbaru')+'</h3><div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px">'+tabBtns+'</div>'+tabHtml+'</div>'+
        '<div class="widget"><h3>Kalender</h3><div id="calbox"></div></div>'+
        (String(d.ppdbYear||'').trim()?'<div class="widget" style="background:linear-gradient(150deg,var(--primary) 0%,var(--primary) 55%,var(--accent) 145%);color:#fff;box-shadow:0 18px 40px -18px var(--accent)"><h3 style="color:#fff;background:rgba(255,255,255,.16);border-color:rgba(255,255,255,.4);box-shadow:inset 2px 0 0 rgba(255,255,255,.85)">PPDB '+esc(d.ppdbYear)+'</h3><p class="small" style="margin:0 0 10px;color:#dbe6f5">'+esc(d.ppdbMethod||'Pendaftaran mengikuti jadwal resmi sekolah.')+'</p><a class="btn-ppdb" href="#ppdb-form"'+pfOpenInline+' style="background:rgba(255,255,255,.94);color:var(--primary);box-shadow:0 12px 26px -12px rgba(30,58,110,.55)">Daftar Online Sekarang</a></div>':'')+
        '<div class="widget"><h3>Media Sosial</h3><div class="soc" style="gap:8px">'+(socHtml||'<span class="muted small">Belum ada tautan.</span>')+'</div></div>'+
      '</aside></div>'+
      /* footer */
      '<footer class="footer"><div class="wrap"><div class="cols">'+
        '<div><div class="fbrand">'+(logo?'<img src="'+esc(logo)+'" alt="Logo '+name+'">':'')+'<div><b>'+name+'</b><p>'+esc(d.footerText||'Website resmi sekolah — informasi, berita, dan layanan pendidikan.')+'</p></div></div></div>'+
        '<div><h4>Tautan Cepat</h4><ul>'+footerQuick+'</ul></div>'+
        '<div><h4>Informasi</h4><ul>'+footerLayanan+'</ul></div>'+
        '<div><h4>Kontak</h4>'+contactKv.join('')+'<div style="margin-top:10px"><h4 style="margin-top:6px">Ikuti Kami</h4><div class="soc" style="gap:8px">'+(socHtml||'<span class="small muted">—</span>')+'</div></div></div>'+
        '</div></div>'+
        '<div class="copyright"><div class="wrap">© '+year+' '+name+' · '+esc(d.footerText||'Website resmi sekolah — informasi, berita, dan layanan pendidikan.')+' · <a href="'+adminHref+'" id="footerAdmin">Kelola Website</a></div></div></footer>'+
      /* overlay pencarian */
      '<div class="searchoverlay" id="searchOverlay"><div class="searchpanel"><h3>Pencarian</h3><div class="searchbox"><input id="ovInput" type="search" placeholder="Ketik kata kunci, lalu Enter..."><button id="ovGo"><svg class="ic" viewBox="0 0 24 24"><path d="'+I.search+'" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button></div><div class="search-results" id="ovResults"></div></div></div>'+
      /* lightbox kaca */
      '<div class="lightbox" id="lightbox"><button class="close" id="lbClose" aria-label="Tutup">×</button>'+
        '<div class="lb-frame"><img id="lbImg" src="" alt="Foto"><div class="cap" id="lbCap"></div>'+
        '<div class="lb-nav"><button type="button" id="lbPrev" aria-label="Sebelumnya">‹</button><span class="lb-count" id="lbCount"></span><button type="button" id="lbNext" aria-label="Berikutnya">›</button></div></div></div>'+
      /* panel akses admin */
      '<div class="adm-overlay" id="admOverlay"><div class="adm-panel"><button type="button" class="adm-close" id="admClose" aria-label="Tutup">×</button><span class="adm-lock"><svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="9" rx="2.2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 11V7.5A4 4 0 0 1 16 7.5V11" fill="none" stroke="currentColor" stroke-width="2"/></svg></span><h3>Panel Admin Website Sekolah</h3><p>Panel admin '+name+' menggunakan sesi login akun sekolah Guru Smart AI. Melalui panel admin, pihak sekolah dapat mengelola konten &amp; media, memverifikasi status <b>pendaftar PPDB online</b>, dan menerbitkan perubahan website.</p><a class="adm-open" href="'+adminHref+'" target="_blank" rel="noopener"><svg class="ic" viewBox="0 0 24 24"><path d="M14 3h7v7m0-7L10 14M21 14v6a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 20V4.5A1.5 1.5 0 0 1 4.5 3H10" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg> Masuk Panel Admin</a><div class="adm-meta"><span>Login Aman</span><span>Data Pendaftar PPDB</span><span>Kelola Konten &amp; Media</span></div></div></div>'+
      '<button class="toTop" id="toTop" aria-label="Ke atas">↑</button>'+
      /* script halaman */
      '<script>(function(){var d=document;function $(s){return d.querySelector(s)}function $$(s){return [].slice.call(d.querySelectorAll(s))}'+
      '/* tanggal top bar */var bulan=["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"],hari=["Minggu","Senin","Selasa","Rabu","Kamis","Jumat","Sabtu"];var now=new Date();$$(".tb-date").forEach(function(el){el.textContent=hari[now.getDay()]+", "+now.getDate()+" "+bulan[now.getMonth()]+" "+now.getFullYear()});'+
      '/* menu mobile */var nv=d.getElementById("navToggle"),mn=d.getElementById("mainnav");if(nv)nv.addEventListener("click",function(){mn.classList.toggle("open")});$$(".has-drop>.drop-toggle").forEach(function(a){a.addEventListener("click",function(e){e.preventDefault();a.parentElement.classList.toggle("open")})});'+
      '/* klik tautan menu menutup menu mobile & dropdown agar navigasi terasa responsif */$$(".mainnav ul a").forEach(function(a){a.addEventListener("click",function(){if(mn)mn.classList.remove("open");$$(".has-drop.open").forEach(function(li){li.classList.remove("open")})})});'+
      '/* slider */var sl=$$("#slider .slide"),cur=0,dots=d.getElementById("sDots");if(sl.length){sl.forEach(function(_,i){var b=d.createElement("b");if(i===0)b.className="on";b.addEventListener("click",function(){go(i)});dots.appendChild(b)});function go(i){cur=(i+sl.length)%sl.length;sl.forEach(function(s,j){s.classList.toggle("on",j===cur)});$$("#sDots b").forEach(function(b,j){b.classList.toggle("on",j===cur)})}var prev=d.getElementById("sPrev"),next=d.getElementById("sNext");if(prev)prev.addEventListener("click",function(){go(cur-1)});if(next)next.addEventListener("click",function(){go(cur+1)});var tm=setInterval(function(){go(cur+1)},6000);var slEl=d.getElementById("slider");if(slEl){slEl.addEventListener("mouseenter",function(){clearInterval(tm)});slEl.addEventListener("mouseleave",function(){clearInterval(tm);tm=setInterval(function(){go(cur+1)},6000)})}}'+
      '/* kalender widget */var cb=d.getElementById("calbox");if(cb){var cy=now.getFullYear(),cm=now.getMonth();function draw(){var first=new Date(cy,cm,1),days=new Date(cy,cm+1,0).getDate();var h="<table class=\\\\"cal\\\\"><caption>"+bulan[cm]+" "+cy+"</caption><tr>";["Se","Se","Ra","Ka","Ju","Sa","Mi"].forEach(function(x){h+="<th>"+x+"</th>"});h+="</tr><tr>";var off=(first.getDay()+6)%7;for(var i=0;i<off;i++)h+="<td></td>";for(var dd=1;dd<=days;dd++){var dow=(off+dd-1)%7;var cls=(dd===now.getDate()&&cm===now.getMonth()&&cy===now.getFullYear())?"today":"";h+=(dow===0?"</tr><tr>":"")+"<td class=\\\\""+cls+"\\\\"><b>"+dd+"</b></td>"}h+="</tr></table>";h+="<div class=\\\\"cal-nav\\\\"><button type=\\\\"button\\\\" id=\\\\"calPrev\\\\">‹ Sebelumnya</button><button type=\\\\"button\\\\" id=\\\\"calNext\\\\">Berikutnya ›</button></div>";cb.innerHTML=h;d.getElementById("calPrev").addEventListener("click",function(){cm--;if(cm<0){cm=11;cy--}draw()});d.getElementById("calNext").addEventListener("click",function(){cm++;if(cm>11){cm=0;cy++}draw()})}draw()}'+
      '/* tab sidebar */$$(".wtab").forEach(function(b){b.addEventListener("click",function(){$$(".wtab").forEach(function(x){x.classList.remove("on");x.style.background="";x.style.color=""});b.classList.add("on");b.style.background="var(--primary)";b.style.color="#fff";$$(".tabpane").forEach(function(p){p.classList.toggle("on",p.getAttribute("data-pane")===b.getAttribute("data-tab"))})})});'+
      '/* lightbox kaca: foto + deskripsi; navigasi untuk galeri */var lb=d.getElementById("lightbox"),lbImg=d.getElementById("lbImg"),lbCap=d.getElementById("lbCap"),lbCount=d.getElementById("lbCount"),lbPrev=d.getElementById("lbPrev"),lbNext=d.getElementById("lbNext");var lbList=[],lbIdx=0,lbMode="single";function lbUpdate(){var nav=lbMode==="nav";lbPrev.style.display=nav?"":"none";lbNext.style.display=nav?"":"none";lbCount.style.display=nav?"":"none";if(nav){lbCount.textContent=(lbIdx+1)+" / "+lbList.length;lbImg.style.display="";lbImg.src=lbList[lbIdx].src;lbCap.textContent=lbList[lbIdx].caption||""}}function lbShow(src,cap,list,idx){lb.classList.add("show");lbList=list||[];lbIdx=idx||0;lbMode=(list&&list.length>1)?"nav":"single";if(src){lbImg.style.display="";lbImg.src=src}else{lbImg.style.display="none";lbImg.removeAttribute("src")}lbCap.textContent=cap||"";lbUpdate()}function lbClose(){lb.classList.remove("show");lbImg.src=""}d.getElementById("lbClose").addEventListener("click",lbClose);lb.addEventListener("click",function(e){if(e.target===lb)lbClose()});lbPrev.addEventListener("click",function(){lbIdx=(lbIdx-1+lbList.length)%lbList.length;lbUpdate()});lbNext.addEventListener("click",function(){lbIdx=(lbIdx+1)%lbList.length;lbUpdate()});'+
      'var galItems=$$(".gal-item").map(function(f){return {src:f.getAttribute("data-full"),caption:f.getAttribute("data-caption")||""}});$$(".gal-item").forEach(function(f,i){f.addEventListener("click",function(){lbShow(f.getAttribute("data-full"),f.getAttribute("data-caption")||"",galItems,i)})});'+
      '$$("[data-full]").forEach(function(el){if(el.classList.contains("gal-item"))return;el.addEventListener("click",function(){lbShow(el.getAttribute("data-full"),el.getAttribute("data-caption")||"")})});'+
      '$$("[data-open=news]").forEach(function(a){a.addEventListener("click",function(){lbShow(null,a.getAttribute("data-text")||"")})});'+
      '/* pencarian overlay */var so=d.getElementById("searchOverlay"),ov=d.getElementById("ovInput"),res=d.getElementById("ovResults");function doSearch(q){q=(q||"").toLowerCase().trim();if(!q){res.innerHTML="<div class=\\\\"search-none\\\\">Ketik kata kunci untuk mencari.</div>";return}var pool=[];$$("#newsgrid .newscard").forEach(function(c){var t=c.querySelector(".card-title").textContent.trim();if(t.toLowerCase().indexOf(q)>-1)pool.push(t)});$$(".trends a").forEach(function(a){var t=a.textContent.trim();if(t.toLowerCase().indexOf(q)>-1&&pool.indexOf(t)<0)pool.push(t)});var secs=$$("section.block h2");secs.forEach(function(h){var t=h.textContent.trim();if(t.toLowerCase().indexOf(q)>-1&&pool.indexOf(t)<0)pool.push(t)});res.innerHTML=pool.length?pool.slice(0,10).map(function(t){return "<a href=\\\\"#berita\\\\" data-close>"+escjs(t)+"</a>"}).join(""):"<div class=\\\\"search-none\\\\">Tidak ditemukan hasil untuk \\\\""+escjs(q)+"\\\\".</div>";$$("[data-close]").forEach(function(a){a.addEventListener("click",function(){so.classList.remove("show")})})}function escjs(s){return s.replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;","\\\\"":"&quot;"}[c]})}var soBtn=d.getElementById("searchOpen");if(soBtn)soBtn.addEventListener("click",function(){so.classList.add("show");setTimeout(function(){ov.focus()},50)});d.getElementById("ovGo").addEventListener("click",function(){doSearch(ov.value)});ov.addEventListener("keydown",function(e){if(e.key==="Enter")doSearch(ov.value)});so.addEventListener("click",function(e){if(e.target===so)so.classList.remove("show")});'+
      '/* pencarian inline sidebar */var is=d.getElementById("inlineSearch"),ig=d.getElementById("inlineGo");if(ig)ig.addEventListener("click",function(){so.classList.add("show");ov.value=is.value;doSearch(ov.value)});if(is)is.addEventListener("keydown",function(e){if(e.key==="Enter"){so.classList.add("show");ov.value=is.value;doSearch(ov.value)}});'+
      '/* filter kartu berita via tag trending / kategori */$$("[data-trend]").forEach(function(a){a.addEventListener("click",function(){var q=a.getAttribute("data-trend").toLowerCase();$$("#newsgrid .newscard").forEach(function(c){c.style.display=c.getAttribute("data-search").indexOf(q)>-1||q.indexOf(c.getAttribute("data-search"))>-1?"":"none"})})});'+
      '/* esc menutup lightbox, pencarian, dan panel admin */d.addEventListener("keydown",function(e){if(e.key==="Escape"){lbClose();so.classList.remove("show");var ax=d.getElementById("admOverlay");if(ax)ax.classList.remove("show")}});'+
      '/* back to top */var tt=d.getElementById("toTop");window.addEventListener("scroll",function(){tt.classList.toggle("show",window.scrollY>480)}, {passive:true});tt.addEventListener("click",function(){window.scrollTo({top:0,behavior:"smooth"})});'+
      '/* panel akses admin: tombol topbar + tautan footer */var admO=d.getElementById("admOverlay");function admShow(v){if(admO)admO.classList.toggle("show",v)}var admB=d.getElementById("adminOpen");if(admB)admB.addEventListener("click",function(){admShow(true)});var admF=d.getElementById("footerAdmin");if(admF)admF.addEventListener("click",function(e){e.preventDefault();admShow(true)});var admX=d.getElementById("admClose");if(admX)admX.addEventListener("click",function(){admShow(false)});if(admO)admO.addEventListener("click",function(e){if(e.target===admO)admShow(false)});'+
      '/* formulir pendaftaran online — kirim ke server sekolah (atau simpan lokal pada mode demo) */var PFB_API="https://guru-smart-ai.web.id/api/school-site/ppdb",PFB_SLUG="'+slug.replace(/[^a-z0-9_-]/gi,"")+'",PFB_DEMO='+demoMode+';'+
      'var PFB_NAME='+JSON.stringify(String(d.name||'Nama Sekolah'))+',PFB_YEAR='+JSON.stringify(String(d.ppdbYear||''))+';'+
      'var pff=d.getElementById("pfForm"),pfBan=d.getElementById("pfBanner"),pfOK=d.getElementById("pfSuccess"),pfFld=d.getElementById("pfFields");function pfW(el){return el?el.closest(".pf-field")||el.closest(".pf-doc"):null}function pfMark(el,msg){var w=pfW(el);if(w){w.classList.add("bad");var er=w.querySelector(".pf-err");if(er&&msg)er.textContent=msg}}function pfClearBad(){$$(".pf-field.bad,.pf-doc.bad").forEach(function(x){x.classList.remove("bad")})}'+
      'var pfDocs={};function pfReadDoc(key,inp){var f=inp.files&&inp.files[0],st=d.getElementById("pf_st_"+key);if(!f){delete pfDocs[key];if(st)st.textContent="";return}var okfmt=/^application\\\\/pdf$|^image\\\\/(jpeg|png)$/.test(f.type);if(!okfmt||f.size>2.2*1024*1024){var w=inp.closest(".pf-doc");w.classList.add("bad");var er=w.querySelector(".pf-err");if(er)er.textContent=okfmt?"Ukuran berkas maksimal 2 MB.":"Format harus PDF, JPG, atau PNG.";inp.value="";return}var r=new FileReader();r.onload=function(){var done=function(o,nm){pfDocs[key]={name:nm,data:o};if(st)st.textContent="✓ Terlampir: "+nm+" ("+Math.round(o.length/1365)+" KB)"};if(/^image\\\\/(jpeg|png)$/.test(f.type)){var im=new Image();im.onload=function(){var mx=1300,sc=Math.min(1,mx/Math.max(im.width,im.height)),c=d.createElement("canvas");c.width=Math.max(1,Math.round(im.width*sc));c.height=Math.max(1,Math.round(im.height*sc));c.getContext("2d").drawImage(im,0,0,c.width,c.height);var out=c.toDataURL("image/jpeg",.82);done(out,f.name.replace(/\\\\\\.[^.]+$/,"")+".jpg")};im.onerror=function(){done(String(r.result),f.name)};im.src=String(r.result)}else{done(String(r.result),f.name)}};r.readAsDataURL(f)}$$(".pf-doc input[type=file]").forEach(function(inp){inp.addEventListener("change",function(){var w=inp.closest(".pf-doc");w.classList.remove("bad");pfReadDoc(inp.getAttribute("data-doc"),inp)})});'+
      'if(pff)pff.addEventListener("submit",function(ev){ev.preventDefault();pfClearBad();var bad=[];var v=function(id){var el=d.getElementById(id);return el?(el.value||"").trim():""};var need=function(id,label,rx,ems){var el=d.getElementById(id),val=(el&&el.value||"").trim();if(!val||(rx&&!rx.test(val))){pfMark(el,!val?("Kolom "+label+" wajib diisi."):(ems||"Format "+label+" tidak sesuai."));bad.push(el);return""}return val};'+
      'var a={fullName:need("pf_full","Nama Lengkap"),gender:need("pf_gender","Jenis Kelamin"),birthPlace:need("pf_bp","Tempat Lahir"),birthDate:need("pf_bd","Tanggal Lahir"),nisn:need("pf_nisn","NISN",/^\\\\\\d{10}$/,"NISN harus tepat 10 digit angka."),nik:need("pf_nik","NIK",/^\\\\\\d{16}$/,"NIK harus tepat 16 digit angka."),address:need("pf_addr","Alamat Lengkap"),originSchool:need("pf_origin","Asal Sekolah"),pathway:need("pf_path","Jalur Pendaftaran"),fatherName:need("pf_ayah","Nama Ayah"),motherName:need("pf_ibu","Nama Ibu"),parentPhone:need("pf_wa","WhatsApp Orang Tua/Wali",/^[0-9+\\\\\\-\\\\\\s]{8,20}$/,"Gunakan 8-20 karakter angka (contoh: 081234567890)."),religion:v("pf_religion"),graduationYear:v("pf_gradyear"),major:v("pf_major"),studentPhone:v("pf_siswa_wa"),parentJob:v("pf_job"),guardianName:v("pf_guardian"),parentEmail:v("pf_email"),notes:v("pf_notes")};'+
      'var ag=d.getElementById("pf_agree");if(ag&&!ag.checked){pfMark(ag,"Centang pernyataan kebenaran data untuk melanjutkan.");bad.push(ag)}'+
      '["photo","kk","akta"].forEach(function(k){if(!pfDocs[k]){var box=d.querySelector("[data-docbox="+k+"]");if(box){box.classList.add("bad");var er=box.querySelector(".pf-err");if(er)er.textContent="Dokumen ini wajib diunggah (PDF/JPG/PNG)."}bad.push(box)}});'+
      'function pfFail(msg){pfBan.className="pf-banner err";pfBan.textContent=msg;if(bad.length&&bad[0])bad[0].scrollIntoView({behavior:"smooth",block:"center"})}if(bad.length){pfFail("Periksa kembali kolom bertanda merah — ada data wajib yang belum lengkap atau tidak sesuai format.");return}a.documents={};["photo","kk","akta","certificate"].forEach(function(k){if(pfDocs[k])a.documents[k]=pfDocs[k]});'+
      'var pfBtn=d.getElementById("pfSubmit"),pfBtnHtml=pfBtn.innerHTML;pfBtn.disabled=true;pfBtn.innerHTML="Mengirim pendaftaran...";function pfDone(reg,note){pfFld.style.display="none";pfSetOpen(false);pfBan.className="pf-banner ok";pfBan.textContent="Pendaftaran berhasil dikirim. "+(note||"");d.getElementById("pfRegNo").textContent=reg;var rows=[["Nama Calon Siswa",a.fullName],["NISN / NIK",a.nisn+" / "+a.nik],["Tempat, Tanggal Lahir",a.birthPlace+", "+a.birthDate],["Asal Sekolah",a.originSchool],["Jalur Pendaftaran",a.pathway],["Kompetensi Keahlian",a.major||"—"],["WhatsApp Orang Tua/Wali",a.parentPhone],["Dokumen Terlampir",Object.keys(a.documents).length+" berkas"]];d.getElementById("pfSum").innerHTML=rows.map(function(r){return "<div><span>"+escjs(r[0])+"</span><b>"+escjs(r[1])+"</b></div>"}).join("");pfOK.classList.add("show");pfOK.scrollIntoView({behavior:"smooth",block:"center"})}'+
      'if(PFB_DEMO){var reg="PPDB-DEMO-"+String(Date.now()).slice(-6);try{var arr=JSON.parse(localStorage.getItem("gs_ppdb_demo_v1")||"[]");arr.push({registration_no:reg,applicant:a,status:"Menunggu Verifikasi",created_at:new Date().toISOString()});localStorage.setItem("gs_ppdb_demo_v1",JSON.stringify(arr))}catch(e2){}pfDone(reg,"(Mode pratinjau: data disimpan lokal di browser ini dan belum dikirim ke server sekolah.)")}else{fetch(PFB_API,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({slug:PFB_SLUG,applicant:a})}).then(function(r){return r.json().then(function(j){if(!r.ok)throw new Error(j.error||("Pendaftaran gagal (HTTP "+r.status+")."));return j})}).then(function(j){pfDone(j.registration_no||"-",j.message||"")}).catch(function(err){pfFail("Pendaftaran gagal dikirim: "+err.message+" — Silakan coba lagi atau daftar langsung melalui panitia PPDB.");pfBtn.disabled=false;pfBtn.innerHTML=pfBtnHtml})}});'+
      'var pfR=d.getElementById("pfReset");if(pfR)pfR.addEventListener("click",function(){pff.reset();pfDocs={};$$(".pf-file").forEach(function(x){x.textContent=""});pfClearBad();pfBan.className="pf-banner"});'+

      'var pfWrap=d.getElementById("pfFormWrap"),pfTg=d.getElementById("pfToggle");function pfSetOpen(v){if(pfWrap)pfWrap.style.display=v?"":"none";if(pfTg)pfTg.textContent=v?"\\u25b4 Tutup Formulir":"\\u25be Isi Formulir Sekarang";if(v&&pfWrap)pfWrap.scrollIntoView({behavior:"smooth",block:"start"})}'+
      'if(pfTg)pfTg.addEventListener("click",function(){pfSetOpen(pfWrap.style.display==="none")});'+
      'function pfHashOpen(){if(location.hash==="#ppdb-form")pfSetOpen(true)}window.addEventListener("hashchange",pfHashOpen);pfHashOpen();'+
      '/* panel daftar online: kepala panel ikut bisa diklik untuk membuka formulir */var pfHead=d.querySelector(".pf-wrap .pf-head");if(pfHead){pfHead.setAttribute("title","Klik untuk membuka formulir pendaftaran online");pfHead.addEventListener("click",function(){pfSetOpen(true)})}'+
      'window.__pfOpen=function(){pfSetOpen(true)};'+
      '/* semua tautan #anchor digerakkan manual (scrollIntoView) — navigasi fragment dinonaktifkan agar menu, tombol Guru/Peserta Didik/Daftar Online tetap bekerja di pratinjau srcdoc (about:srcdoc tidak mendukung navigasi fragment; tanpa ini iframe pratinjau memuat halaman induk dan pratinjau hilang) */'+
      'd.addEventListener("click",function(e){var t=e.target;if(!t||!t.closest)return;var a=t.closest("a[href^=\\\\"#\\\\"]");if(!a)return;if(a.hasAttribute&&a.hasAttribute("onclick"))return;var h=a.getAttribute("href");if(!h||h==="#")return;var el=null;try{el=d.querySelector(h)}catch(err){}if(!el)return;e.preventDefault();el.scrollIntoView({behavior:"smooth",block:"start"})},true);'+
      'function pfToast(msg){if(!pfBan)return;pfBan.className="pf-banner ok";pfBan.textContent=msg;try{pfBan.scrollIntoView({behavior:"smooth",block:"center"})}catch(e3){}setTimeout(function(){if(pfBan.className==="pf-banner ok")pfBan.className="pf-banner"},7000)}'+
      'var pfShare=d.getElementById("pfShare");if(pfShare)pfShare.addEventListener("click",function(){var url=location.href.split("#")[0]+"#ppdb-form",txt="Formulir Pendaftaran Online "+PFB_NAME+" — Tahun Pelajaran "+PFB_YEAR;var fall=function(){var ta=d.createElement("textarea");ta.value=url;ta.setAttribute("readonly","");ta.style.position="fixed";ta.style.top="-1000px";d.body.appendChild(ta);ta.select();var okc=false;try{okc=d.execCommand("copy")}catch(e4){}d.body.removeChild(ta);pfToast(okc?"Tautan formulir disalin — bagikan melalui WhatsApp atau media sosial.":"Tautan formulir: "+url)};if(navigator.share){navigator.share({title:txt,text:txt,url:url}).catch(function(){fall()})}else if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(url).then(function(){pfToast("Tautan formulir disalin — bagikan melalui WhatsApp atau media sosial.")}).catch(function(){fall()})}else fall()});'+
      'var pfPrint=d.getElementById("pfPrint");if(pfPrint)pfPrint.addEventListener("click",function(){var wn=null;try{wn=window.open("","_blank")}catch(e5){}if(!wn){pfToast("Izinkan pop-up untuk mengunduh formulir, atau gunakan tombol Bagikan.");return}var onUrl=(location.protocol==="https:"||location.protocol==="http:")?"<div class=foot>Formulir online: <b>"+(location.href.split("#")[0]+"#ppdb-form")+"</b> — isi langsung, unggah dokumen, dan dapatkan nomor pendaftaran otomatis.</div>":"";'+
      'var PH="<!DOCTYPE html><html lang=id><head><meta charset=utf-8><title>Formulir Pendaftaran PPDB "+PFB_NAME+"</title><style>"+'+
      '"@page{size:A4;margin:12mm}body{font-family:Arial,Helvetica,sans-serif;color:#152238;margin:0;padding:8mm 6mm;font-size:12px;line-height:1.5}.hd{text-align:center;border-bottom:3px double #144a8c;padding-bottom:8px;margin-bottom:10px}.hd h1{margin:0;font-size:16px;text-transform:uppercase;letter-spacing:.6px}.hd .sub{margin:2px 0 0;font-size:11px;color:#345}.hd .yr{margin:4px 0 0;font-size:12px;font-weight:bold}h2{font-size:11.5px;background:#eaf1fb;border-left:4px solid #144a8c;padding:5px 10px;margin:14px 0 6px;text-transform:uppercase;letter-spacing:.5px}.row{display:flex;align-items:flex-end;gap:6px;padding:6px 4px}.row .lb{white-space:nowrap;font-weight:bold;font-size:10.5px;text-transform:uppercase;color:#223}.row .fill{flex:1;border-bottom:1px dotted #556;height:14px;min-width:60px}.cb{display:inline-block;width:11px;height:11px;border:1.4px solid #345;margin-right:6px;vertical-align:-1px}.big{border:1px solid #778;border-radius:4px;height:54px;margin:2px 4px 6px}.two{width:100%;border-collapse:collapse}.two td{width:50%;vertical-align:top;padding:0 4px}.pan{border:1.6px solid #144a8c;border-radius:6px;padding:8px 12px;margin-top:16px}.pan h3{margin:0 0 6px;font-size:11px;text-transform:uppercase;letter-spacing:.5px}.sig{width:100%;border-collapse:collapse;margin-top:22px}.sig td{width:50%;text-align:center;vertical-align:bottom;font-size:11px;padding-bottom:4px}.sig .nm{border-top:1px solid #333;margin:44px 26px 3px;padding-top:3px;font-weight:bold}.tgl{text-align:right;font-size:11px;margin:10px 4px 0}.foot{margin-top:14px;border-top:1px solid #99b;padding-top:6px;font-size:10.5px;color:#456}.hint{font-size:10px;color:#789;margin:6px 4px}.noprint{background:#144a8c;color:#fff;padding:8px 12px;font-size:12px;border-radius:6px;margin-bottom:10px}@media print{.noprint{display:none}}"'+
      '+"</style></head><body><div class=noprint>Tekan <b>Ctrl+P</b> (atau menu Cetak) lalu pilih <b>Save as PDF</b> untuk menyimpan dan membagikan formulir ini.</div><div class=hd><h1>"+PFB_NAME+"</h1><p class=sub>FORMULIR PENDAFTARAN PESERTA DIDIK BARU (SPMB/PPDB)</p><p class=yr>"+(PFB_YEAR?"Tahun Pelajaran "+PFB_YEAR:"")+"</p></div>"'+
      '+"<h2>A · Data Calon Peserta Didik</h2><table class=two><tr><td><div class=row><span class=lb>Nama Lengkap</span><span class=fill></span></div><div class=row><span class=lb>Tempat Lahir</span><span class=fill></span></div><div class=row><span class=lb>NISN</span><span class=fill></span></div><div class=row><span class=lb>Agama</span><span class=fill></span></div></td><td><div class=row><span class=lb>Jenis Kelamin</span><span class=cb></span>Laki-laki &nbsp; <span class=cb></span>Perempuan</div><div class=row><span class=lb>Tanggal Lahir</span><span class=fill></span></div><div class=row><span class=lb>NIK</span><span class=fill></span></div><div class=row><span class=lb>Tahun Lulus/SKL</span><span class=fill></span></div></td></tr></table><div class=row><span class=lb>Alamat Lengkap</span><span class=fill></span></div><div class=big></div><table class=two><tr><td><div class=row><span class=lb>Asal Sekolah</span><span class=fill></span></div><div class=row><span class=lb>Jalur Pendaftaran</span><span class=fill></span></div></td><td><div class=row><span class=lb>Kompetensi Keahlian</span><span class=fill></span></div><div class=row><span class=lb>HP / WhatsApp Siswa</span><span class=fill></span></div></td></tr></table>"'+
      '+"<h2>B · Data Orang Tua &amp; Wali</h2><table class=two><tr><td><div class=row><span class=lb>Nama Ayah</span><span class=fill></span></div><div class=row><span class=lb>Nama Ibu</span><span class=fill></span></div><div class=row><span class=lb>Pekerjaan Orang Tua</span><span class=fill></span></div></td><td><div class=row><span class=lb>Nama Wali</span><span class=fill></span></div><div class=row><span class=lb>WhatsApp Orang Tua/Wali</span><span class=fill></span></div><div class=row><span class=lb>Email Orang Tua/Wali</span><span class=fill></span></div></td></tr></table>"'+
      '+"<h2>C · Dokumen Lampiran</h2><div class=hint>Centang dokumen yang dilampirkan; salinan dibawa saat verifikasi / daftar ulang.</div><div class=row><span class=cb></span>Pas Foto 3×4 terbaru</div><div class=row><span class=cb></span>Fotokopi Kartu Keluarga</div><div class=row><span class=cb></span>Fotokopi Akta Kelahiran</div><div class=row><span class=cb></span>Ijazah / SKL / Rapor</div>"'+
      '+"<h2>D · Pernyataan</h2><div class=hint style=color:#223>Saya menyatakan seluruh data dan dokumen yang diisikan benar dan dapat dipertanggungjawabkan; apabila dijumpai kesalahan/palsu data, saya bersedia menerima konsekuensi sesuai ketentuan sekolah dan dinas pendidikan.</div><div class=tgl>………………………………, …………………………… 20……</div><table class=sig><tr><td>Orang Tua/Wali Calon Peserta Didik<div class=nm></div></td><td>Calon Peserta Didik<div class=nm></div></td></tr></table>"'+
      '+"<div class=pan><h3>Diisi Oleh Panitia SPMB/PPDB</h3><div class=row><span class=lb>Nomor Pendaftaran</span><span class=fill></span></div><table class=two><tr><td><div class=row><span class=lb>Tanggal Diterima</span><span class=fill></span></div></td><td><div class=row><span class=lb>Status Verifikasi</span><span class=fill></span></div></td></tr></table><div class=row><span class=lb>Catatan</span><span class=fill></span></div></div>"+onUrl+"</body></html>";'+
      'wn.document.write(PH);wn.document.close();setTimeout(function(){try{wn.focus();wn.print()}catch(e6){}},350)});'+
      '})();<\\/script></body></html>';

    return generated;
  }

  window.GSSchoolTemplate = {
    version: 'gs20261225adminsync1',
    themePresets: GS_THEME_PRESETS,
    defaults: defaults,
    esc: esc,
    lines: lines,
    safeUrl: safeUrl,
    cleanPublicSchoolData: cleanPublicSchoolData,
    websiteHtml: websiteHtml
  };
})();
`;

async function schoolSiteAdminPage(request, env, slug) {
  const supabaseUrl = String(env.SUPABASE_URL || "https://urslwiueyqhoykjhxmqq.supabase.co").replace(/\/+$/, "");
  const anonKey = String(env.SUPABASE_ANON_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVyc2x3aXVleXFob3lramh4bXFxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODk2NTIxMDgsImV4cCI6MjEwNTIyODEwOH0.cRHI2m9lasLJ6yX2vc1ioxJGm7bLRsCIptmiNtpz5go");
  const config = JSON.stringify({supabaseUrl,anonKey,slug,appVersion:"gs20261225adminsync1"});
  // Panel admin kini menjadi HOST untuk modul Website Sekolah yang SAMA dengan di aplikasi
  // (website-sekolah.js + school-site-template.js). Dengan satu generator tampilan tunggal,
  // "Simpan Perubahan"/"Publikasikan" dari admin maupun dari aplikasi menghasilkan tampilan
  // website sekolah yang tidak berbeda.
  const html = `<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><meta name="theme-color" content="#102b4d"><title>Admin Website Sekolah — GURU SMART AI</title><script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2" onerror="var fb=document.createElement('script');fb.src='https://unpkg.com/@supabase/supabase-js@2';document.head.appendChild(fb)"></script><style>
  *{box-sizing:border-box}body{margin:0;background:#f3f6fb;color:#172b45;font:14px Inter,system-ui,Arial,sans-serif}
  .shell{min-height:100vh;display:flex;flex-direction:column}
  .top{position:sticky;top:0;z-index:60;height:64px;background:#102b4d;color:#fff;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:0 clamp(14px,3vw,44px);box-shadow:0 8px 24px #102b4d24}
  .brand{display:flex;align-items:center;gap:12px;font-weight:850;letter-spacing:.2px}
  .mark{width:38px;height:38px;border-radius:12px;background:linear-gradient(135deg,#22c5e8,#3977d8);display:grid;place-items:center;font-size:20px}
  .top small{display:block;color:#b9d3ed;font-weight:500;margin-top:2px;font-size:11px}
  .top-actions{display:flex;gap:8px;align-items:center}
  .btn{border:0;border-radius:11px;padding:10px 15px;font-weight:750;cursor:pointer;font-family:inherit;text-decoration:none;display:inline-flex;align-items:center}
  .btn.light{background:#edf4fb;color:#1b4a76}
  .btn.dark{background:#153454;color:white}
  .btn.primary{background:linear-gradient(110deg,#1266a8,#168dc6);color:#fff;box-shadow:0 7px 18px #1478b333}
  .btn:disabled{opacity:.5;cursor:not-allowed}
  .hidden{display:none!important}
  .wrap{flex:1;width:100%;max-width:1280px;margin:0 auto;padding:22px clamp(12px,3vw,32px) 46px}
  .card{background:#fff;border:1px solid #e3eaf3;border-radius:18px;padding:clamp(20px,4vw,34px);box-shadow:0 10px 30px #18294a0b}
  .eyebrow{font-size:11px;font-weight:800;letter-spacing:2px;color:#5b7ba0}
  h1{font-size:clamp(24px,3.4vw,32px);margin:10px 0 6px}
  .login{max-width:540px;margin:5vh auto 0}
  .field{display:grid;gap:6px;font-weight:700;font-size:13px;color:#31506a;margin:14px 0}
  .field input{padding:12px 13px;border:1.5px solid #d7e1ee;border-radius:12px;font:inherit;background:#fbfdff;width:100%}
  .field input:focus{outline:2px solid #7cc0e8;border-color:#168dc6}
  .status{margin-top:14px;font-weight:600;color:#0b6e8f;min-height:20px}
  .status.err{color:#c0392b}
  .banner{background:#fff7e6;border:1px solid #f2cf8b;color:#8a5a00;border-radius:13px;padding:12px 16px;margin-bottom:14px;font-weight:600;line-height:1.6}
  .note{color:#62748e;font-size:13px;line-height:1.7}
  .loaderr{border:1px solid #fecaca;background:#fef2f2;color:#b91c1c;border-radius:14px;padding:18px;font-weight:700;line-height:1.7}
  #content{margin-top:2px}
  </style></head><body><div class="shell">
  <header class="top"><div class="brand"><div class="mark">✦</div><div>GURU SMART AI<small>Admin Website Sekolah · Panel Aplikasi</small></div></div><div class="top-actions"><a id="viewSite" class="btn light hidden" href="#" target="_blank" rel="noopener">Lihat Website ↗</a><button id="logout" class="btn dark hidden" type="button">Keluar</button></div></header>
  <main class="wrap">
  <section id="login" class="card login"><div class="eyebrow" style="color:#1384b5">SECURE SCHOOL ADMIN</div><h1>Masuk Admin Website Sekolah</h1><p class="note">Gunakan akun admin sekolah yang sama dengan aplikasi GURU SMART AI. Panel ini menjalankan modul <b>Website Sekolah</b> yang sama persis dengan di aplikasi — sama-sama memakai satu generator tampilan — sehingga <b>Simpan Perubahan</b> dan <b>Publikasikan</b> dari mana pun menghasilkan tampilan website sekolah yang sama, tidak berbeda.</p><form id="loginForm"><label class="field">Email admin<input id="email" type="email" autocomplete="username" required placeholder="admin@sekolah.sch.id"></label><label class="field">Kata sandi<input id="password" type="password" autocomplete="current-password" required placeholder="Masukkan kata sandi"></label><button type="submit" class="btn primary" style="width:100%;margin-top:8px">Masuk Panel Pengelolaan</button></form><div id="loginStatus" class="status" role="status"></div></section>
  <section id="app" class="hidden"><div id="banner" class="banner hidden"></div><div id="content"></div></section>
  </main></div>
  <script>
  const CFG=${config}; const V=CFG.appVersion; const API=location.origin+'/api/school-site';
  const $=id=>document.getElementById(id);
  const say=(t,w)=>{const el=$(w||'loginStatus');if(el){el.textContent=t;el.classList.remove('err');}};
  const sayErr=(t,w)=>{const el=$(w||'loginStatus');if(el){el.textContent=t;el.classList.add('err');}};
  let sb=null;
  function initSupabase(){if(sb)return sb;if(window.supabase&&typeof window.supabase.createClient==='function'){sb=window.supabase.createClient(CFG.supabaseUrl,CFG.anonKey);return sb;}return null;}
  function waitForSupabase(timeout){timeout=timeout||10000;return new Promise((resolve,reject)=>{const started=Date.now();(function check(){const client=initSupabase();if(client)return resolve(client);if(Date.now()-started>=timeout)return reject(new Error('Komponen keamanan login belum termuat. Periksa koneksi internet atau izinkan cdn.jsdelivr.net dan unpkg.com, lalu muat ulang halaman.'));setTimeout(check,150);})();});}
  async function token(){const {data,error}=await sb.auth.getSession();if(error)throw error;let s=data.session;if(!s)throw new Error('Sesi login berakhir. Silakan masuk kembali.');/* Access token Supabase berlaku ±1 jam; segarkan bila hampir habis agar pemeriksaan slug tidak ditolak. */if((s.expires_at||0)*1000-Date.now()<=60000){const rr=await sb.auth.refreshSession().catch(()=>null);const ns=rr&&rr.data&&rr.data.session;if(!ns||!ns.access_token)throw new Error('Sesi login kedaluwarsa. Muat ulang halaman lalu masuk kembali.');s=ns;}return s.access_token;}
  function loadScript(cands){return new Promise((resolve,reject)=>{let i=0;(function next(){if(i>=cands.length){reject(new Error('Berkas panel tidak dapat dimuat: '+cands.join(', ')));return;}const s=document.createElement('script');s.src=cands[i++];s.async=false;s.onload=()=>resolve(s.src);s.onerror=next;document.head.appendChild(s);})();});}
  /* Bila alamat website pada URL berbeda dari alamat milik akun ini, beri tahu admin.
     Data tetap aman: semua perubahan tersimpan pada website milik akun yang login. */
  async function checkSlugMatch(){try{const t=await token();const r=await fetch(API+'?slug='+encodeURIComponent(CFG.slug),{headers:{Authorization:'Bearer '+t},cache:'no-store'});if(!r.ok){const j=await r.json().catch(()=>({}));const b=$('banner');if(b){b.textContent=j.error||'Alamat pada URL bukan alamat website milik akun ini. Perubahan akan tersimpan pada website milik akun Anda.';b.classList.remove('hidden');}}}catch(_){}}
  async function enter(){
    /* Modul Website Sekolah (sama dengan aplikasi) membaca koneksi Supabase dari window.sb
       dan data sesi dari window.currentUser — persis seperti saat berjalan di aplikasi. */
    window.sb=sb;
    try{const {data}=await sb.auth.getSession();const u=data&&data.session&&data.session.user;if(u)window.currentUser={id:u.id,email:u.email||''};}catch(_){}
    window.renderContent=function(){}; /* modul menunggu shell aplikasi; di panel admin shell digantikan halaman ini */
    $('login').classList.add('hidden');$('app').classList.remove('hidden');$('logout').classList.remove('hidden');
    say('Memuat panel aplikasi website sekolah...');
    try{
      await loadScript(['/school-site-template.js?v='+V,'/api/school-site/template.js?v='+V]);
      if(!window.GSSchoolTemplate)throw new Error('Generator tampilan website (school-site-template.js) tidak termuat.');
      await loadScript(['/website-sekolah.js?v='+V,'https://guru-smart-ai.web.id/website-sekolah.js?v='+V]);
      if(typeof window.renderWebsiteSekolah!=='function')throw new Error('Modul Website Sekolah (website-sekolah.js) tidak termuat.');
      window.renderWebsiteSekolah();
      $('viewSite').href='/s/'+encodeURIComponent(CFG.slug);$('viewSite').classList.remove('hidden');
      say('Panel siap — ini modul Website Sekolah yang sama dengan di aplikasi. Simpan Perubahan di sini menghasilkan tampilan website yang sama.');
      checkSlugMatch();
    }catch(e){
      const c=$('content');
      if(c)c.innerHTML='<div class="loaderr">Gagal memuat panel: '+String(e&&e.message||e)+'<br><button class="btn primary" style="margin-top:12px" onclick="location.reload()">Muat Ulang Panel</button></div>';
      sayErr('Panel gagal dimuat: '+String(e&&e.message||e));
    }
  }
  $('logout').onclick=async()=>{try{if(sb)await sb.auth.signOut();}catch(_){}location.reload();};
  $('loginForm').addEventListener('submit',async e=>{e.preventDefault();const submit=$('loginForm').querySelector('button[type=submit]');if(submit){submit.disabled=true;submit.textContent='Memeriksa...';}try{say('Menghubungkan layanan login...');const client=await waitForSupabase();sb=client;const email=$('email').value.trim(),password=$('password').value;if(!email||!password)throw new Error('Email dan kata sandi wajib diisi.');say('Memverifikasi akun Guru Smart AI...');const {data,error}=await client.auth.signInWithPassword({email,password});if(error)throw error;if(!data||!data.session)throw new Error('Autentikasi belum menghasilkan sesi. Silakan coba kembali.');say('Login berhasil. Memuat panel aplikasi website...');await enter();}catch(err){sayErr('Login gagal: '+(err&&err.message||'Periksa email, kata sandi, dan koneksi internet.'));}finally{if(submit){submit.disabled=false;submit.textContent='Masuk Panel Pengelolaan';}}});
  waitForSupabase(5000).then(()=>sb.auth.getSession()).then(({data,error})=>{if(error){say('Sesi login tidak dapat diperiksa: '+error.message);return;}/* sb sudah diisi initSupabase() di dalam waitForSupabase */if(data&&data.session)enter();}).catch(e=>say(e.message));
  </script></body></html>`;
  return new Response(html,{status:200,headers:{"content-type":"text/html; charset=utf-8","cache-control":"no-store","x-content-type-options":"nosniff","referrer-policy":"strict-origin-when-cross-origin","content-security-policy":"default-src 'self' https: data:; script-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net https://unpkg.com https://guru-smart-ai.web.id; style-src 'self' 'unsafe-inline' https:; img-src 'self' data: blob: https:; connect-src 'self' https:; frame-src 'self' data: blob: https:; font-src 'self' data: https:"}});
}

async function publicSchoolSite(request, env, slug) {
  if(!env.DB) return new Response("Website belum tersedia.",{status:503});
  const meta=await env.DB.prepare("SELECT owner_user_id,site_html FROM school_sites WHERE slug=? AND is_published=1").bind(slug).first();
  if(!meta) return new Response("Website sekolah belum dipublikasikan.",{status:404,headers:{"content-type":"text/plain; charset=utf-8"}});
  let html="";
  try{ const parts=await env.DB.prepare("SELECT content FROM school_site_html_parts WHERE owner_user_id=? ORDER BY part_index").bind(meta.owner_user_id).all(); if(parts.results&&parts.results.length) html=parts.results.map(x=>String(x.content||"")).join(""); }catch(_){}
  if(!html) html=String(meta.site_html||""); // fallback baris lama (belum terbit ulang sejak pembaruan ini)
  if(!html) return new Response("Konten website sekolah tidak tersedia. Terbitkan ulang dari panel admin.",{status:404,headers:{"content-type":"text/plain; charset=utf-8"}});
  // ETag + revalidasi setiap kali (max-age=0) agar refresh admin SETELAH menyimpan
  // selalu menampilkan versi terbaru (read-your-writes). Permintaan dengan ETag sama
  // tetap murah karena dibalas 304 tanpa body.
  const digest=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(html));
  const etag='"'+Array.from(new Uint8Array(digest)).map(b=>b.toString(16).padStart(2,"0")).join("").slice(0,32)+'"';
  const baseHeaders={"content-type":"text/html; charset=utf-8","cache-control":"public, max-age=0, must-revalidate","etag":etag,"x-content-type-options":"nosniff","referrer-policy":"strict-origin-when-cross-origin","content-security-policy":"default-src 'self' data: https:; img-src 'self' data: https:; style-src 'unsafe-inline' https:; script-src 'unsafe-inline'; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'self'"};
  const inm=request.headers.get("if-none-match");
  if(inm && inm===etag) return new Response(null,{status:304,headers:baseHeaders});
  return new Response(html,{status:200,headers:baseHeaders});
}

// ---- Google Drive OAuth + backup per pengguna (refresh token terenkripsi) ----
function b64u(bytes){return btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');}
function unb64u(value){
  // Decode Base64URL/Base64 secara ketat agar token D1 yang rusak menghasilkan
  // pesan diagnostik, bukan exception atob() yang tidak menjelaskan sumbernya.
  let s=String(value??'').trim().replace(/\s+/g,'').replace(/-/g,'+').replace(/_/g,'/');
  if(!s || !/^[A-Za-z0-9+/]*={0,2}$/.test(s) || /=/.test(s.slice(0,-2)) || s.length%4===1){
    throw new Error('Format Base64URL token Google di D1 tidak valid. Hubungkan ulang Google Drive untuk membuat token baru.');
  }
  s=s.replace(/=+$/,'');
  while(s.length%4)s+='=';
  try{return Uint8Array.from(atob(s),c=>c.charCodeAt(0));}
  catch(_){throw new Error('Token Google di D1 rusak atau bukan Base64URL yang valid. Hubungkan ulang Google Drive untuk memperbarui token.');}
}
/* decodeKeySecret: terima Base64 / Base64URL / Hex (64 char) 32-byte. Spasi, newline,
   dan tanda '=' akhir diabaikan. Melempar pesan yang jelas agar callback OAuth
   tidak lagi menampilkan "atob() called with invalid base64-encoded data". */
function decodeKeySecret(secret){
  const raw=String(secret||'').trim();
  if(!raw) throw new Error('DRIVE_TOKEN_ENCRYPTION_KEY belum diisi. Jalankan `openssl rand -base64 32` dan pasang sebagai Secret di Cloudflare Worker.');
  const hex=raw.replace(/[^0-9a-fA-F]/g,'');
  if(hex.length===64 && /^[0-9a-fA-F]{64}$/.test(raw.replace(/\s+/g,''))){
    const out=new Uint8Array(32);
    for(let i=0;i<32;i++)out[i]=parseInt(hex.substr(i*2,2),16);
    return out;
  }
  let s=raw.replace(/\s+/g,'').replace(/-/g,'+').replace(/_/g,'/').replace(/=+$/,'');
  if(!/^[A-Za-z0-9+/]*$/.test(s)) throw new Error('DRIVE_TOKEN_ENCRYPTION_KEY bukan Base64/Base64URL/Hex yang valid. Buat ulang dengan `openssl rand -base64 32` (32 byte acak).');
  while(s.length%4)s+='=';
  let bytes;
  try { bytes=Uint8Array.from(atob(s),c=>c.charCodeAt(0)); }
  catch(e){ throw new Error('DRIVE_TOKEN_ENCRYPTION_KEY tidak dapat didekode sebagai Base64. Buat ulang dengan `openssl rand -base64 32` (32 byte acak).'); }
  if(bytes.length!==32) throw new Error('DRIVE_TOKEN_ENCRYPTION_KEY harus 32 byte acak (diperoleh '+bytes.length+' byte setelah didekode). Buat dengan `openssl rand -base64 32`.');
  return bytes;
}
async function hmac(value,secret){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);return b64u(await crypto.subtle.sign('HMAC',k,new TextEncoder().encode(value)));}
async function sealToken(token,secret){const raw=decodeKeySecret(secret);const key=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['encrypt']);const iv=crypto.getRandomValues(new Uint8Array(12));const data=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,new TextEncoder().encode(token));return b64u(iv)+'.'+b64u(data);}
async function openToken(value,secret){
  const raw=decodeKeySecret(secret);
  const parts=String(value||'').split('.');
  if(parts.length!==2 || !parts[0] || !parts[1]) throw new Error('Format refresh token terenkripsi di D1 tidak lengkap. Hubungkan ulang Google Drive untuk membuat token baru.');
  const key=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt']);
  const iv=unb64u(parts[0]), cipher=unb64u(parts[1]);
  if(iv.length!==12 || cipher.length<17) throw new Error('Refresh token Google di D1 tidak utuh. Hubungkan ulang Google Drive untuk membuat token baru.');
  try{const data=await crypto.subtle.decrypt({name:'AES-GCM',iv},key,cipher);return new TextDecoder().decode(data);}
  catch(_){throw new Error('Refresh token Google tidak dapat dibuka. DRIVE_TOKEN_ENCRYPTION_KEY mungkin berubah sejak token disimpan. Periksa Secret Cloudflare; jika Secret benar, hubungkan ulang Google Drive.');}
}
function driveRedirect(request,query){const u=new URL(request.url);u.pathname='/';u.search='';u.hash='';for(const k in query)u.searchParams.set(k,query[k]);return Response.redirect(u.toString(),302);}
async function driveToken(userId,env){const row=await env.DB.prepare('SELECT * FROM drive_connections WHERE user_id=?').bind(userId).first();if(!row)return {error:'Google Drive belum terhubung.'};const refresh=await openToken(row.refresh_token_enc,env.DRIVE_TOKEN_ENCRYPTION_KEY);const form=new URLSearchParams({client_id:env.GOOGLE_CLIENT_ID,client_secret:env.GOOGLE_CLIENT_SECRET,refresh_token:refresh,grant_type:'refresh_token'});const r=await fetch('https://oauth2.googleapis.com/token',{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded'},body:form});const j=await r.json();if(!r.ok||!j.access_token)throw new Error('Token Google tidak dapat diperbarui: '+(j.error_description||j.error||r.status));return {access:j.access_token,row};}
async function driveApi(access,path,options){const r=await fetch('https://www.googleapis.com/drive/v3/'+path,{...options,headers:{Authorization:'Bearer '+access,...(options&&options.headers||{})}});const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error('Google Drive API '+r.status+': '+(j.error&&j.error.message||'permintaan gagal'));return j;}
async function ensureDriveFolder(access,name,parent){const q="name='"+name.replace(/'/g,"\\'")+"' and mimeType='application/vnd.google-apps.folder' and trashed=false"+(parent?" and '"+parent+"' in parents":'');const found=await driveApi(access,'files?q='+encodeURIComponent(q)+'&fields=files(id,name)&pageSize=10');if(found.files&&found.files.length)return found.files[0].id;const f=await driveApi(access,'files?fields=id',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({name,mimeType:'application/vnd.google-apps.folder',...(parent?{parents:[parent]}:{})})});return f.id;}
async function backupDriveEvent(request,env,user){if(!env.DB)return response({error:'D1 belum dikonfigurasi.'},503,safeOrigin(request,env));let body;try{body=await request.json();}catch(_){return response({error:'JSON tidak valid.'},400,safeOrigin(request,env));}const table=String(body.table||'').replace(/[^a-zA-Z0-9_-]/g,'_').slice(0,64)||'data';const op=String(body.op||'change');const event={app:'GURU SMART AI PRO',user_id:user.id,table,operation:op,record_data:body.data??null,filters:body.filters||[],occurred_at:body.timestamp||new Date().toISOString(),schema_version:1};try{const auth=await driveToken(user.id,env);let root=auth.row.root_folder_id;if(!root)root=await ensureDriveFolder(auth.access,'GURU SMART AI',null);let folders={};try{folders=JSON.parse(auth.row.folders_json||'{}')}catch(_){}let folder=folders[table];if(!folder){const t=table.toLowerCase();let cat='Backup Database';if(/teacher|guru/.test(t))cat='Data Guru';else if(/student|siswa|attendance|absen/.test(t))cat='Data Siswa';else if(/rapor|report/.test(t))cat='Raport Digital';else if(/grade|nilai/.test(t))cat='Nilai Siswa';else if(/question|soal|quiz|kuis/.test(t))cat='Bank Soal';else if(/sibi|book|buku/.test(t))cat='Buku Pelajaran SIBI';else if(/document|file|material|perangkat/.test(t))cat='Dokumen Pembelajaran';folder=await ensureDriveFolder(auth.access,table,folders['category__'+cat]||root);}folders[table]=folder;await env.DB.prepare('UPDATE drive_connections SET root_folder_id=?,folders_json=?,updated_at=datetime(\'now\') WHERE user_id=?').bind(root,JSON.stringify(folders),user.id).run();const boundary='----gsdrive'+crypto.randomUUID().replace(/-/g,'');const eventJson=JSON.stringify(event);if(eventJson.length>3500000)return response({error:'JSON backup melebihi batas 3,5 MB; pecah data menjadi beberapa bagian.'},413,safeOrigin(request,env));const metadata={name:table+'_'+Date.now()+'_'+crypto.randomUUID().slice(0,8)+'.json',mimeType:'application/json',parents:[folder]};const multipart='--'+boundary+'\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n'+JSON.stringify(metadata)+'\r\n--'+boundary+'\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n'+eventJson+'\r\n--'+boundary+'--';const up=await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,size,md5Checksum',{method:'POST',headers:{Authorization:'Bearer '+auth.access,'Content-Type':'multipart/related; boundary='+boundary},body:multipart});const uj=await up.json();if(!up.ok)throw new Error(uj.error&&uj.error.message||'Upload Drive gagal');await env.DB.prepare('INSERT INTO drive_backup_log(id,user_id,table_name,file_id,status) VALUES(?,?,?,?,?)').bind(crypto.randomUUID(),user.id,table,uj.id,'ok').run();return response({ok:true,file_id:uj.id,folder_id:folder,name:uj.name,size:Number(uj.size||0),rows:Array.isArray(event.record_data)?event.record_data.length:(event.record_data?1:0)},200,safeOrigin(request,env));}catch(e){await env.DB.prepare('INSERT INTO drive_backup_log(id,user_id,table_name,status,detail) VALUES(?,?,?,?,?)').bind(crypto.randomUUID(),user.id,table,'error',String(e.message||e)).run().catch(()=>{});return response({error:String(e.message||e)},502,safeOrigin(request,env));}}
async function driveStart(request,env,user){if(!env.GOOGLE_CLIENT_ID||!env.GOOGLE_REDIRECT_URI||!env.OAUTH_STATE_SECRET)return response({error:'Konfigurasi Google OAuth belum lengkap di Cloudflare.'},503,safeOrigin(request,env));const nonce=crypto.randomUUID();const payload=b64u(new TextEncoder().encode(JSON.stringify({uid:user.id,n:nonce,exp:Date.now()+600000})));const sig=await hmac(payload,env.OAUTH_STATE_SECRET);await env.DB.prepare('INSERT INTO drive_oauth_states(nonce,user_id,expires_at) VALUES(?,?,?)').bind(nonce,user.id,Math.floor(Date.now()/1000)+600).run();const u=new URL('https://accounts.google.com/o/oauth2/v2/auth');u.search=new URLSearchParams({client_id:env.GOOGLE_CLIENT_ID,redirect_uri:env.GOOGLE_REDIRECT_URI,response_type:'code',scope:'https://www.googleapis.com/auth/drive.file https://www.googleapis.com/auth/userinfo.email',access_type:'offline',prompt:'consent',include_granted_scopes:'true',state:payload+'.'+sig}).toString();return response({url:u.toString()},200,safeOrigin(request,env));}
async function driveCallback(request,env){const u=new URL(request.url);const state=u.searchParams.get('state')||'';const [payload,sig]=state.split('.');try{if(!payload||!sig||sig!==await hmac(payload,env.OAUTH_STATE_SECRET))throw new Error('State OAuth tidak valid.');const p=JSON.parse(new TextDecoder().decode(unb64u(payload)));if(p.exp<Date.now())throw new Error('Sesi penghubung Google kedaluwarsa.');const used=await env.DB.prepare('SELECT nonce FROM drive_oauth_states WHERE nonce=? AND user_id=? AND expires_at>?').bind(p.n,p.uid,Math.floor(Date.now()/1000)).first();if(!used)throw new Error('Permintaan OAuth sudah digunakan atau kedaluwarsa.');await env.DB.prepare('DELETE FROM drive_oauth_states WHERE nonce=?').bind(p.n).run();if(u.searchParams.get('error'))throw new Error('Google menolak izin: '+u.searchParams.get('error'));const form=new URLSearchParams({code:u.searchParams.get('code')||'',client_id:env.GOOGLE_CLIENT_ID,client_secret:env.GOOGLE_CLIENT_SECRET,redirect_uri:env.GOOGLE_REDIRECT_URI,grant_type:'authorization_code'});const tr=await fetch('https://oauth2.googleapis.com/token',{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded'},body:form});const tj=await tr.json();if(!tr.ok||!tj.refresh_token)throw new Error('Google tidak mengirim refresh token. Cabut akses aplikasi di akun Google lalu coba hubungkan ulang.');const enc=await sealToken(tj.refresh_token,env.DRIVE_TOKEN_ENCRYPTION_KEY);let email='';try{const me=await fetch('https://www.googleapis.com/oauth2/v2/userinfo',{headers:{Authorization:'Bearer '+tj.access_token}});const mj=await me.json();email=mj.email||'';}catch(_){}const root=await ensureDriveFolder(tj.access_token,'GURU SMART AI',null);const cats=['Data Guru','Data Siswa','Raport Digital','Bank Soal','Buku Pelajaran SIBI','Dokumen Pembelajaran','Nilai Siswa','Backup Database'];const folders={};for(const cat of cats)folders['category__'+cat]=await ensureDriveFolder(tj.access_token,cat,root);await env.DB.prepare('INSERT INTO drive_connections(user_id,refresh_token_enc,connected_email,root_folder_id,folders_json) VALUES(?,?,?,?,?) ON CONFLICT(user_id) DO UPDATE SET refresh_token_enc=excluded.refresh_token_enc,connected_email=excluded.connected_email,root_folder_id=excluded.root_folder_id,folders_json=excluded.folders_json,updated_at=datetime(\'now\')').bind(p.uid,enc,email,root,JSON.stringify(folders)).run();return new Response('<!doctype html><meta charset="utf-8"><title>Google Drive terhubung</title><body style="font:16px Arial;text-align:center;padding:40px"><h2>Google Drive berhasil dihubungkan</h2><p>Anda dapat menutup jendela ini dan kembali ke GURU SMART AI PRO.</p><script>if(window.opener){window.opener.postMessage({type:"GURU_SMART_DRIVE_CONNECTED"},"*");}setTimeout(()=>window.close(),900)</script></body>',{headers:{'content-type':'text/html; charset=utf-8'}});}catch(e){let msg=String(e&&e.message||e);if(/atob|base64|DRIVE_TOKEN_ENCRYPTION_KEY|encryption key|invalid/i.test(msg))msg='Konfigurasi Secret DRIVE_TOKEN_ENCRYPTION_KEY bermasalah: '+msg+' Buat ulang dengan `openssl rand -base64 32` (32 byte acak) dan pasang sebagai Secret di Cloudflare Worker, lalu deploy ulang.';return new Response('<!doctype html><meta charset="utf-8"><title>Google Drive</title><body style="font:16px Arial;text-align:center;padding:40px"><h2>Gagal menghubungkan Google Drive</h2><p>'+String(msg||e).replace(/[<>&]/g,'')+'</p><p>Tutup jendela ini dan periksa konfigurasi.</p></body>',{status:400,headers:{'content-type':'text/html; charset=utf-8'}});}}
async function backupDriveFile(request,env,user){try{const form=await request.formData();const file=form.get('file');const bucket=String(form.get('bucket')||'Dokumen Pembelajaran').replace(/[^a-zA-Z0-9_-]/g,'_').slice(0,64);const original=String(form.get('path')||file&&file.name||'file').slice(0,500);if(!file||typeof file.arrayBuffer!=='function')return response({error:'File tidak ditemukan.'},400,safeOrigin(request,env));if(file.size>15000000)return response({error:'File lebih dari 15 MB; tidak dikirim ke backup otomatis.'},413,safeOrigin(request,env));const auth=await driveToken(user.id,env);let root=auth.row.root_folder_id;if(!root)root=await ensureDriveFolder(auth.access,'GURU SMART AI',null);let fm={};try{fm=JSON.parse(auth.row.folders_json||'{}')}catch(_){}let folder=await ensureDriveFolder(auth.access,bucket,fm['category__Dokumen Pembelajaran']||root);try{fm=JSON.parse(auth.row.folders_json||'{}')}catch(_){}fm['storage__'+bucket]=folder;await env.DB.prepare('UPDATE drive_connections SET root_folder_id=?,folders_json=?,updated_at=datetime(\'now\') WHERE user_id=?').bind(root,JSON.stringify(fm),user.id).run();const boundary='----gsfile'+crypto.randomUUID().replace(/-/g,'');const name=original.split('/').pop().replace(/[^a-zA-Z0-9._-]/g,'_').slice(-160)||'file';const metadata={name,mimeType:file.type||'application/octet-stream',parents:[folder],description:'GURU SMART AI backup | user='+user.id+' | bucket='+bucket+' | path='+original,appProperties:{gsBucket:bucket,gsPath:original,gsOwner:user.id}};const bytes=new Uint8Array(await file.arrayBuffer());const head='--'+boundary+'\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n'+JSON.stringify(metadata)+'\r\n--'+boundary+'\r\nContent-Type: '+(file.type||'application/octet-stream')+'\r\n\r\n';const tail='\r\n--'+boundary+'--';const enc=new TextEncoder();const body=new Uint8Array(enc.encode(head).length+bytes.length+enc.encode(tail).length);let off=0;body.set(enc.encode(head),off);off+=enc.encode(head).length;body.set(bytes,off);off+=bytes.length;body.set(enc.encode(tail),off);const up=await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name',{method:'POST',headers:{Authorization:'Bearer '+auth.access,'Content-Type':'multipart/related; boundary='+boundary},body});const j=await up.json();if(!up.ok)throw new Error(j.error&&j.error.message||'Upload file ke Drive gagal');await env.DB.prepare('INSERT INTO drive_backup_log(id,user_id,table_name,file_id,status) VALUES(?,?,?,?,?)').bind(crypto.randomUUID(),user.id,'storage:'+bucket,j.id,'ok').run();return response({ok:true,file_id:j.id,name:j.name,size:file.size,bucket:bucket,path:original},200,safeOrigin(request,env));}catch(e){return response({error:String(e.message||e)},502,safeOrigin(request,env));}}
/* ---- v4 KILAT-RESTORE ------------------------------------------------------
   Pemulihan Drive dulu mengunduh SETIAP file backup satu per satu (1 subrequest
   per file). Backup dibuat per perubahan data, sehingga jumlah file cepat ratusan
   dan Cloudflare menolak dengan "Too many subrequests by single Worker invocation"
   (batas 50 subrequest per invokasi Worker).
   Solusi:
   1) Unduhan DIBATCH lewat multipart batch Google (maks. 50 file/batch) —
      satu batch hanya dihitung SATU subrequest oleh Cloudflare.
   2) Anggaran subrequest (listing + batch) dijaga di bawah batas; bila terpotong,
      hasil yang sudah terkumpul tetap dikembalikan dengan flag "truncated".
   Semantik pemutaran peristiwa (urutan createdTime, operasi snapshot/insert/
   upsert/update/delete) tidak berubah sama sekali. */
const DRIVE_BATCH_SIZE = 50;   /* file per batch request Google (aman utk Drive API) */
const DRIVE_SR_LIMIT = 30;     /* anggaran batch/unduh per invokasi (total < 50 dgn listing) */
const DRIVE_LIST_PAGES_MAX = 10;
async function driveBatchDownload(access, ids) {
  const B = 'batch_gs_' + crypto.randomUUID().replace(/-/g, '');
  let body = '';
  ids.forEach(function (id, i) {
    body += '--' + B + '\r\nContent-Type: application/http\r\nContent-Transfer-Encoding: binary\r\nContent-ID: <item' + (i + 1) + '>\r\n\r\nGET https://www.googleapis.com/drive/v3/files/' + encodeURIComponent(id) + '?alt=media\r\n\r\n';
  });
  body += '--' + B + '--\r\n';
  const r = await fetch('https://www.googleapis.com/batch/drive/v3', { method: 'POST', headers: { Authorization: 'Bearer ' + access, 'Content-Type': 'multipart/mixed; boundary="' + B + '"' }, body: body });
  const text = await r.text();
  if (!r.ok) { let msg = 'Google Drive API ' + r.status; try { const j = JSON.parse(text); msg += ': ' + (j.error && j.error.message || 'permintaan gagal'); } catch (_) {} throw new Error(msg); }
  const out = [];
  for (const p of text.split('--' + B)) {
    if (!p || p.trim() === '' || p.trim() === '--') continue;
    const s = p.indexOf('{'), e = p.lastIndexOf('}');
    if (s < 0 || e <= s) { out.push(null); continue; }
    try { out.push(JSON.parse(p.slice(s, e + 1))); } catch (_) { out.push(null); }
  }
  return out;
}
async function driveRestore(request,env,user){try{const auth=await driveToken(user.id,env);const folders=JSON.parse(auth.row.folders_json||'{}');const tblParam=new URL(request.url).searchParams.get('table');const out={tables:{},restored_at:new Date().toISOString(),truncated:false};const tableKeys=Object.keys(folders).filter(t=>t.indexOf('storage__')!==0&&t.indexOf('category__')!==0&&(!tblParam||tblParam===t));let sr=0;const perTable=[];for(const table of tableKeys){const folder=folders[table];let pageToken='',files=[];for(let page=0;page<10;page++){if(sr>=DRIVE_LIST_PAGES_MAX){out.truncated=true;break;}sr++;const q="'"+folder+"' in parents and trashed=false";const u='files?q='+encodeURIComponent(q)+'&orderBy=createdTime&pageSize=1000&fields=nextPageToken,files(id,name,createdTime)'+(pageToken?'&pageToken='+encodeURIComponent(pageToken):'');const list=await driveApi(auth.access,u);files=files.concat(list.files||[]);pageToken=list.nextPageToken||'';if(!pageToken)break;}files.sort((a,b)=>String(a.createdTime||'').localeCompare(String(b.createdTime||'')));perTable.push({table:table,files:files});}
const replayEvent=(ev,rows)=>{const op=ev.operation;const d=ev.record_data;const arr=Array.isArray(d)?d:(d?[d]:[]);if(op==='snapshot'){return Array.isArray(d)?d:[];}if(op==='insert'||op==='upsert'){for(const row of arr){const id=String(row&&row.id!=null?row.id:'');const ix=rows.findIndex(x=>String(x&&x.id)!=null&&String(x.id)===id);if(ix>=0)rows[ix]=row;else rows.push(row);}return rows;}if(op==='update'){return rows.map(row=>{const ok=(ev.filters||[]).every(fl=>{const v=row&&row[fl.column];return fl.op==='eq'?String(v??'')===String(fl.value??''):fl.op==='in'&&Array.isArray(fl.value)?fl.value.some(x=>String(x)===String(v)):true;});if(!ok)return row;const merged={...row,...(d||{})};if(Object.prototype.hasOwnProperty.call(row,'updated_at')||Object.prototype.hasOwnProperty.call(d||{},'updated_at'))merged.updated_at=ev.occurred_at||merged.updated_at;return merged;});}if(op==='delete'){return rows.filter(row=>!(ev.filters||[]).every(fl=>fl.op==='eq'?String((row&&row[fl.column])??'')===String(fl.value??''):fl.op==='in'&&Array.isArray(fl.value)?fl.value.some(x=>String(x)===String(row&&row[fl.column])):false));}return rows;};
for(const tf of perTable){const files=tf.files;let rows=[];for(let i=0;i<files.length;i+=DRIVE_BATCH_SIZE){if(sr>=DRIVE_SR_LIMIT){out.truncated=true;break;}const group=files.slice(i,i+DRIVE_BATCH_SIZE);sr++;let events=null;try{events=await driveBatchDownload(auth.access,group.map(f=>f.id));}catch(eB){console.warn('Batch Drive gagal, fallback per file:',eB);events=[];for(const f of group){if(sr>=DRIVE_SR_LIMIT){out.truncated=true;events.push(null);continue;}sr++;try{events.push(await driveApi(auth.access,'files/'+f.id+'?alt=media'));}catch(eF){console.warn('Skip backup file',f.id,eF);events.push(null);}}}for(let g=0;g<group.length;g++){const ev=events&&events[g];if(!ev||ev.error){console.warn('Skip backup file',group[g].id,ev&&ev.error?ev.error.message:'bagian batch kosong');continue;}try{rows=replayEvent(ev,rows)||rows;}catch(e){console.warn('Skip backup file',group[g].id,e);}}}out.tables[tf.table]=rows;}return response(out,200,safeOrigin(request,env));}catch(e){return response({error:String(e.message||e)},502,safeOrigin(request,env));}}
async function driveStorageList(request,env,user){try{const auth=await driveToken(user.id,env);const folders=JSON.parse(auth.row.folders_json||'{}');const items=[];for(const key of Object.keys(folders)){if(key.indexOf('storage__')!==0)continue;const bucket=key.slice(9),folder=folders[key];const q="'"+folder+"' in parents and trashed=false";const list=await driveApi(auth.access,'files?q='+encodeURIComponent(q)+'&pageSize=1000&fields=files(id,name,mimeType,appProperties)');(list.files||[]).forEach(f=>{if(f.appProperties&&f.appProperties.gsOwner===user.id)items.push({id:f.id,name:f.name,mimeType:f.mimeType,bucket:f.appProperties.gsBucket||bucket,path:f.appProperties.gsPath||f.name});});}return response({files:items},200,safeOrigin(request,env));}catch(e){return response({error:String(e.message||e)},502,safeOrigin(request,env));}}
async function driveStorageFile(request,env,user){try{const auth=await driveToken(user.id,env);const id=new URL(request.url).searchParams.get('id');if(!id)return response({error:'ID file diperlukan.'},400,safeOrigin(request,env));const meta=await driveApi(auth.access,'files/'+encodeURIComponent(id)+'?fields=id,parents,mimeType,appProperties');const folders=JSON.parse(auth.row.folders_json||'{}');const allowed=Object.keys(folders).filter(k=>k.indexOf('storage__')===0).map(k=>folders[k]);if(!meta.parents||!meta.parents.some(p=>allowed.includes(p))||!meta.appProperties||meta.appProperties.gsOwner!==user.id)return response({error:'File bukan milik akun ini.'},403,safeOrigin(request,env));const r=await fetch('https://www.googleapis.com/drive/v3/files/'+encodeURIComponent(id)+'?alt=media',{headers:{Authorization:'Bearer '+auth.access}});if(!r.ok)return response({error:'File Drive tidak dapat dibaca.'},502,safeOrigin(request,env));return new Response(r.body,{status:200,headers:{'content-type':meta.mimeType||'application/octet-stream','cache-control':'no-store','access-control-allow-origin':safeOrigin(request,env),'access-control-allow-headers':'Authorization, Content-Type','content-disposition':'attachment'}});}catch(e){return response({error:String(e.message||e)},502,safeOrigin(request,env));}}
async function driveStatus(request,env,user){const r=await env.DB.prepare('SELECT connected_email,root_folder_id,connected_at FROM drive_connections WHERE user_id=?').bind(user.id).first();const logs=await env.DB.prepare('SELECT COUNT(*) AS total, MAX(created_at) AS last_backup FROM drive_backup_log WHERE user_id=? AND status=\'ok\'').bind(user.id).first();return response({connected:!!r,email:r&&r.connected_email||null,folder_id:r&&r.root_folder_id||null,connected_at:r&&r.connected_at||null,backup_count:logs&&logs.total||0,last_backup:logs&&logs.last_backup||null},200,safeOrigin(request,env));}


async function announcementApi(request, env, user) {
  if (!env.DB) return response({error:"Database D1 belum dikonfigurasi."},503,safeOrigin(request,env));
  const ownerEmail = "bayuprojectone@gmail.com";
  const isOwner = String(user.email || "").trim().toLowerCase() === ownerEmail;
  if (request.method === "GET") {
    try {
      const rows = await env.DB.prepare(
        "SELECT id,title,body,created_at,updated_at FROM announcements ORDER BY created_at DESC LIMIT 100"
      ).all();
      return response({ok:true,announcements:rows.results||[],can_manage:isOwner},200,safeOrigin(request,env));
    } catch (e) {
      return response({error:"Tabel pengumuman belum tersedia. Jalankan migrasi 0002_announcements.sql.",detail:String(e.message||e)},503,safeOrigin(request,env));
    }
  }
  if (request.method !== "POST") return response({error:"Metode tidak diizinkan."},405,safeOrigin(request,env));
  if (!isOwner) return response({error:"Hanya pemilik aplikasi yang diizinkan mengelola pengumuman."},403,safeOrigin(request,env));
  try {
    const data = await request.json();
    const action = String(data.action||"").toLowerCase();
    if (action === "create" || action === "update") {
      const title = String(data.title||"").trim().slice(0,160);
      const body = String(data.body||"").trim().slice(0,10000);
      if (!title || !body) return response({error:"Judul dan isi pengumuman wajib diisi."},400,safeOrigin(request,env));
      if (action === "create") {
        const id = crypto.randomUUID();
        await env.DB.prepare("INSERT INTO announcements (id,title,body,created_by) VALUES (?,?,?,?)")
          .bind(id,title,body,user.id).run();
        return response({ok:true,id},201,safeOrigin(request,env));
      }
      const id = String(data.id||"").trim();
      if (!id) return response({error:"ID pengumuman tidak valid."},400,safeOrigin(request,env));
      await env.DB.prepare("UPDATE announcements SET title=?,body=?,updated_at=datetime('now') WHERE id=?")
        .bind(title,body,id).run();
      return response({ok:true},200,safeOrigin(request,env));
    }
    if (action === "delete") {
      const id = String(data.id||"").trim();
      if (!id) return response({error:"ID pengumuman tidak valid."},400,safeOrigin(request,env));
      await env.DB.prepare("DELETE FROM announcements WHERE id=?").bind(id).run();
      return response({ok:true},200,safeOrigin(request,env));
    }
    return response({error:"Aksi tidak dikenal."},400,safeOrigin(request,env));
  } catch (e) {
    return response({error:String(e.message||e)},400,safeOrigin(request,env));
  }
}

export default {
  async fetch(request, env) {
    const origin = safeOrigin(request,env);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: {
      "access-control-allow-origin": origin, "access-control-allow-methods": "GET, POST, OPTIONS",
      "access-control-allow-headers": "Content-Type, Authorization, apikey", "access-control-max-age": "86400", "vary": "Origin"
    }});
    const url = new URL(request.url);
    if (request.method === "GET" && url.pathname.startsWith("/s/")) {
      const rest=decodeURIComponent(url.pathname.slice(3)).toLowerCase();
      const isAdmin=rest.endsWith("/admin");
      const slug=isAdmin?rest.slice(0,-6):rest;
      if(!/^[a-z0-9-]{3,60}$/.test(slug)) return new Response("Alamat website tidak valid.",{status:400});
      if(isAdmin) return schoolSiteAdminPage(request,env,slug);
      return publicSchoolSite(request,env,slug);
    }
    // Endpoint canonicalization: menerima URL dengan/tanpa trailing slash dan
    // alias lama agar deployment frontend tidak berakhir pada HTTP 404.
    const apiPath = url.pathname.replace(/\/+$/, "") || "/";
    if (apiPath === "/api/school-site/health" && request.method === "GET") {
      return response({ ok:true, endpoint:"school-site", version:VERSION, d1_bound:!!env.DB }, 200, origin);
    }
    // Template tampilan website sekolah (sumber tunggal bersama aplikasi) — publik, tanpa auth.
    if (apiPath === "/api/school-site/template.js" && request.method === "GET") {
      return new Response(SCHOOL_SITE_TEMPLATE_JS, { status: 200, headers: {
        "content-type": "text/javascript; charset=utf-8",
        "cache-control": "public, max-age=300",
        "access-control-allow-origin": "*",
        "x-content-type-options": "nosniff"
      }});
    }
    if (apiPath === "/api/school-site/ppdb" && request.method === "POST") {
      if(!env.DB) return response({error:"Database pendaftaran belum tersedia."},503,origin);
      const raw=await request.text(); if(new TextEncoder().encode(raw).byteLength>4500000) return response({error:"Ukuran formulir/dokumen melebihi 4,5 MB."},413,origin);
      let b; try{b=JSON.parse(raw)}catch(_){return response({error:"Data pendaftaran tidak valid."},400,origin)}
      const slug=String(b.slug||"").toLowerCase();
      if(!/^[a-z0-9-]{3,60}$/.test(slug)) return response({error:"Alamat sekolah tidak valid."},400,origin);
      await env.DB.prepare("CREATE TABLE IF NOT EXISTS school_ppdb_applications (id TEXT PRIMARY KEY, owner_user_id TEXT NOT NULL, slug TEXT NOT NULL, registration_no TEXT NOT NULL, applicant_json TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'Menunggu Verifikasi', admin_note TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now'))) ").run();
      await env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_school_ppdb_owner ON school_ppdb_applications(owner_user_id, created_at)").run();
      const site=await env.DB.prepare("SELECT owner_user_id,site_json FROM school_sites WHERE slug=? AND is_published=1").bind(slug).first();
      if(!site) return response({error:"Pendaftaran sekolah belum dibuka atau website belum dipublikasikan."},404,origin);
      let settings={};try{settings=JSON.parse(site.site_json||"{}").fields||{}}catch(_){}
      const now=new Date().toISOString().slice(0,10);
      if(settings.ppdbStartDate && now<settings.ppdbStartDate) return response({error:"Pendaftaran PPDB belum dibuka."},403,origin);
      if(settings.ppdbEndDate && now>settings.ppdbEndDate) return response({error:"Pendaftaran PPDB sudah ditutup."},403,origin);
      const a=b.applicant||{}; const required=["fullName","birthPlace","birthDate","gender","nik","nisn","address","originSchool","pathway","fatherName","motherName","parentPhone"];
      for(const k of required) if(!String(a[k]||"").trim()) return response({error:"Lengkapi seluruh data wajib pendaftar dan orang tua/wali."},400,origin);
      if(!/^.{8,20}$/.test(String(a.parentPhone||""))) return response({error:"Nomor WhatsApp orang tua/wali tidak valid."},400,origin);
      const docs=a.documents||{}; for(const k of ["kk","akta","photo"]) if(!docs[k]||!docs[k].data) return response({error:"Dokumen wajib Kartu Keluarga, Akta Kelahiran, dan Pas Foto harus diunggah."},400,origin);
      for(const k of ["kk","akta","photo","certificate"]) if(docs[k] && (!/^data:(application\/pdf|image\/(jpeg|png));base64,/.test(String(docs[k].data||"")))) return response({error:"Format dokumen tidak didukung. Gunakan PDF, JPG, atau PNG."},400,origin);
      const duplicate=await env.DB.prepare("SELECT id FROM school_ppdb_applications WHERE owner_user_id=? AND json_extract(applicant_json,'$.nik')=? LIMIT 1").bind(site.owner_user_id,String(a.nik).trim()).first();
      if(duplicate) return response({error:"NIK tersebut sudah pernah digunakan untuk pendaftaran PPDB."},409,origin);
      const quota=parseInt(String(settings.ppdbQuota||"").replace(/[^0-9]/g,""),10); if(Number.isFinite(quota)&&quota>0){const count=await env.DB.prepare("SELECT COUNT(*) AS total FROM school_ppdb_applications WHERE owner_user_id=?").bind(site.owner_user_id).first();if(Number(count?.total||0)>=quota)return response({error:"Kuota pendaftaran PPDB telah terpenuhi."},403,origin);}
      const id=crypto.randomUUID(); const serial=Date.now().toString().slice(-8); const reg="PPDB-"+String(settings.ppdbYear||new Date().getFullYear()).replace(/[^0-9]/g,"").slice(0,4)+"-"+serial;
      try{await env.DB.prepare("INSERT INTO school_ppdb_applications(id,owner_user_id,slug,registration_no,applicant_json,status) VALUES(?,?,?,?,?,?)").bind(id,site.owner_user_id,slug,reg,JSON.stringify(a),"Menunggu Verifikasi").run();}
      catch(e){return response({error:"Gagal menyimpan pendaftaran.",detail:String(e.message||e)},500,origin)}
      return response({ok:true,registration_no:reg,message:"Pendaftaran berhasil dikirim. Simpan nomor pendaftaran Anda."},201,origin);
    }
    if (["/api/school-site", "/api/school-sites", "/api/website-sekolah"].includes(apiPath) && (request.method === "GET" || request.method === "POST")) {
      const verified=await verifyUser(request,env);
      if(verified.error) return response({error:verified.error, endpoint:"school-site", version:VERSION},verified.status,origin);
      return schoolSiteApi(request,env,verified.user);
    }
    const privacyPath = url.pathname.replace(/\/+$/, "") || "/";
    if (request.method === "GET" && ["/privacy", "/privacy.html", "/kebijakan-privasi"].includes(privacyPath)) {
      return new Response(PRIVACY_HTML, { status: 200, headers: {
        "content-type": "text/html; charset=utf-8",
        "cache-control": "public, max-age=3600",
        "x-content-type-options": "nosniff",
        "referrer-policy": "strict-origin-when-cross-origin"
      }});
    }
    if (request.method === "GET" && url.pathname === "/api/drive/oauth/callback") return driveCallback(request, env);
    if (request.method === "GET" && (url.pathname === "/" || url.pathname === "/api")) return response({ ok:true, service:"GURU SMART SIBI D1 API", version:VERSION, endpoints:["/api/health","/api/readiness","/api/d1-health","/api/announcements","/api/db/query","/api/school-site","/api/school-site/health","/s/:slug","/s/:slug/admin","/api/school-site/template.js","/api/drive/oauth/start","/api/drive/oauth/callback","/api/drive/status","/api/drive/backup","/api/drive/restore","/api/drive/file-backup","/api/drive/storage-list","/api/drive/storage-file"] }, 200, origin);
    if (request.method === "GET" && url.pathname === "/api/health") return response({ ok:true, worker:"online", version:VERSION, timestamp:new Date().toISOString(), d1_bound:!!env.DB }, 200, origin);
    if (request.method === "GET" && url.pathname === "/api/readiness") {
      const checks = {
        d1: !!env.DB,
        supabase_url: !!env.SUPABASE_URL,
        supabase_anon_key: !!env.SUPABASE_ANON_KEY,
        supabase_jwt_secret: !!env.SUPABASE_JWT_SECRET,
        google_oauth: !!(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET && env.GOOGLE_REDIRECT_URI && env.OAUTH_STATE_SECRET),
        drive_encryption_key: !!env.DRIVE_TOKEN_ENCRYPTION_KEY,
        allowed_origins: !!String(env.ALLOWED_ORIGINS || "").trim()
      };
      const ready = Object.values(checks).every(Boolean);
      return response({ ok: ready, status: ready ? "configured" : "configuration_required", checks, note: "Pemeriksaan konfigurasi, bukan pengujian koneksi eksternal atau audit keamanan." }, ready ? 200 : 503, origin);
    }
    if (request.method === "GET" && url.pathname === "/api/d1-health") {
      if (!env.DB) return response({ ok:false, d1:"not_configured", message:"Binding D1 belum dikonfigurasi." }, 503, origin);
      try { const r=await env.DB.prepare("SELECT COUNT(*) AS count FROM app_records").first(); return response({ ok:true, d1:"connected", records:r?.count||0, version:VERSION }, 200, origin); }
      catch (_) { return response({ ok:false, d1:"migration_required", message:"Database terhubung, tetapi migrasi belum dijalankan." }, 503, origin); }
    }
    if (request.method === "GET" && url.pathname === "/api/drive/oauth/start") { const v=await verifyUser(request,env); if(v.error)return response({error:v.error},v.status,origin); return driveStart(request,env,v.user); }
    if (request.method === "GET" && url.pathname === "/api/drive/storage-list") { const v=await verifyUser(request,env); if(v.error)return response({error:v.error},v.status,origin); return driveStorageList(request,env,v.user); }
    if (request.method === "GET" && url.pathname === "/api/drive/storage-file") { const v=await verifyUser(request,env); if(v.error)return response({error:v.error},v.status,origin); return driveStorageFile(request,env,v.user); }
    if (request.method === "GET" && url.pathname === "/api/drive/restore") { const v=await verifyUser(request,env); if(v.error)return response({error:v.error},v.status,origin); return driveRestore(request,env,v.user); }
    if (request.method === "GET" && url.pathname === "/api/drive/status") { const v=await verifyUser(request,env); if(v.error)return response({error:v.error},v.status,origin); return driveStatus(request,env,v.user); }
    if (request.method === "POST" && url.pathname === "/api/drive/file-backup") { const v=await verifyUser(request,env); if(v.error)return response({error:v.error},v.status,origin); return backupDriveFile(request,env,v.user); }
    if (request.method === "POST" && url.pathname === "/api/drive/backup") { const v=await verifyUser(request,env); if(v.error)return response({error:v.error},v.status,origin); return backupDriveEvent(request,env,v.user); }
    if (url.pathname === "/api/announcements" && (request.method === "GET" || request.method === "POST")) {
      const verified = await verifyUser(request, env);
      if (verified.error) return response({ error:verified.error }, verified.status, origin);
      return announcementApi(request, env, verified.user);
    }
    if (request.method === "POST" && url.pathname === "/api/db/query") {
      const verified = await verifyUser(request, env);
      if (verified.error) return response({ error:verified.error }, verified.status, origin);
      return queryD1(request, env, verified.user);
    }
    if (url.pathname.startsWith("/api/")) return response({ error:"API route tidak ditemukan" }, 404, origin);
    return response({ ok:false, error:"Not found" }, 404, origin);
  }
};
