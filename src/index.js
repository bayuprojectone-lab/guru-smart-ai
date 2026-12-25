const VERSION = "3.6.0-school-site-publish-verified";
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
async function schoolSiteAdminPage(request, env, slug) {
  const supabaseUrl = String(env.SUPABASE_URL || "https://urslwiueyqhoykjhxmqq.supabase.co").replace(/\/+$/, "");
  const anonKey = String(env.SUPABASE_ANON_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVyc2x3aXVleXFob3lramh4bXFxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODk2NTIxMDgsImV4cCI6MjEwNTIyODEwOH0.cRHI2m9lasLJ6yX2vc1ioxJGm7bLRsCIptmiNtpz5go");
  const config = JSON.stringify({supabaseUrl,anonKey,slug});
  const html = `<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#102b4d"><title>Admin Website Sekolah</title><script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2" onerror="var fb=document.createElement('script');fb.src='https://unpkg.com/@supabase/supabase-js@2';document.head.appendChild(fb)"></script><style>
  *{box-sizing:border-box}body{margin:0;background:#f3f6fb;color:#172b45;font:14px Inter,system-ui,Arial,sans-serif}.shell{min-height:100vh}.top{height:68px;background:#102b4d;color:#fff;display:flex;align-items:center;justify-content:space-between;padding:0 clamp(16px,4vw,54px);box-shadow:0 8px 24px #102b4d24}.brand{display:flex;align-items:center;gap:12px;font-weight:850;letter-spacing:.2px}.mark{width:38px;height:38px;border-radius:12px;background:linear-gradient(135deg,#22c5e8,#3977d8);display:grid;place-items:center;font-size:20px}.muted{color:#8192a8}.top small{display:block;color:#b9d3ed;font-weight:500;margin-top:2px}.btn{border:0;border-radius:11px;padding:11px 15px;font-weight:750;cursor:pointer}.btn.primary{background:linear-gradient(110deg,#1266a8,#168dc6);color:#fff;box-shadow:0 7px 18px #1478b333}.btn.light{background:#edf4fb;color:#1b4a76}.btn.dark{background:#153454;color:white}.btn:disabled{opacity:.5;cursor:not-allowed}.wrap{max-width:1400px;margin:auto;padding:30px clamp(14px,3vw,36px)}.welcome{background:linear-gradient(115deg,#102b4d 0%,#174c78 58%,#087eaa 100%);color:white;padding:27px 30px;border-radius:22px;position:relative;overflow:hidden;box-shadow:0 16px 38px #153e6520}.welcome:after{content:"";position:absolute;width:330px;height:330px;border:1px solid #ffffff25;border-radius:50%;right:-70px;top:-190px;box-shadow:0 0 0 35px #ffffff08,0 0 0 75px #ffffff08}.eyebrow{font-size:11px;letter-spacing:2px;font-weight:850;color:#a9e8fa}.welcome h1{font-size:clamp(24px,3vw,34px);margin:9px 0}.welcome p{color:#d6e9f8;max-width:760px;margin:0;line-height:1.7}.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:13px;margin:18px 0}.stat,.panel{background:#fff;border:1px solid #e2eaf3;border-radius:17px;box-shadow:0 7px 24px #183c6109}.stat{padding:17px 20px}.stat b{display:block;font-size:21px;color:#155b91}.stat span{font-size:11px;color:#71839a;font-weight:800;letter-spacing:1px;text-transform:uppercase}.layout{display:grid;grid-template-columns:minmax(0,1fr) minmax(320px,.8fr);gap:18px}.panel{padding:21px;min-width:0}.panel h2{font-size:17px;margin:0 0 5px}.sub{color:#78899e;font-size:12px;margin:0 0 17px}.fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:13px}.field{display:flex;flex-direction:column;gap:6px;font-weight:750;color:#40556e;font-size:12px}.field input,.field textarea{border:1px solid #dbe5ef;border-radius:10px;padding:11px 12px;font:inherit;font-weight:450;color:#18324f;background:#fbfdff;outline:none;width:100%}.field input:focus,.field textarea:focus{border-color:#3295ca;box-shadow:0 0 0 3px #3295ca1b}.field textarea{min-height:82px;resize:vertical}.wide{grid-column:1/-1}.actions{display:flex;flex-wrap:wrap;gap:9px;margin-top:17px}.preview{width:100%;height:650px;border:1px solid #dce6f0;border-radius:13px;background:#fff}.notice{margin-top:13px;color:#647c94;font-size:12px;line-height:1.6}.status{margin-top:12px;color:#087b56;font-weight:700;min-height:20px}.status.err{color:#c62828}.login{max-width:440px;margin:8vh auto;padding:30px;background:#fff;border:1px solid #e0e8f2;border-radius:22px;box-shadow:0 22px 70px #153e6518}.login h1{margin:8px 0}.login .field{margin:15px 0}.login input{padding:13px}.login-logo{width:52px;height:52px;border-radius:16px;background:linear-gradient(135deg,#13b7d8,#2869c8);display:grid;place-items:center;color:white;font-size:25px}.hidden{display:none!important}.tag{display:inline-flex;padding:6px 10px;border:1px solid #ffffff30;border-radius:30px;color:#e3f7ff;font-size:11px;margin-top:16px}@media(max-width:900px){.layout{grid-template-columns:1fr}.preview{height:560px}}@media(max-width:560px){.stats{grid-template-columns:1fr}.fields{grid-template-columns:1fr}.wide{grid-column:auto}.welcome{padding:22px}.panel{padding:15px}.top{height:62px}}
  </style></head><body><div class="shell"><header class="top"><div class="brand"><div class="mark">✦</div><div>GURU SMART AI<small>Pengelolaan Konten & Media Sekolah</small></div></div><button id="logout" class="btn light hidden">Keluar</button></header><main class="wrap"><section id="login" class="login"><div class="login-logo">✦</div><div class="eyebrow" style="color:#1384b5;margin-top:18px">SECURE SCHOOL ADMIN</div><h1>Masuk Panel Admin</h1><p class="muted">Login menggunakan akun admin sekolah yang digunakan pada GURU SMART AI.</p><form id="loginForm"><label class="field">Email admin<input id="email" type="email" autocomplete="username" required placeholder="admin@sekolah.sch.id"></label><label class="field">Kata sandi<input id="password" type="password" autocomplete="current-password" required placeholder="Masukkan kata sandi"></label><button type="submit" class="btn primary" style="width:100%;margin-top:8px">Masuk Panel Pengelolaan</button></form><div id="loginStatus" class="status"></div></section><section id="dashboard" class="hidden"><div class="welcome"><div class="eyebrow">PUSAT PENGELOLAAN WEBSITE SEKOLAH</div><h1>Pengelolaan Website Sekolah</h1><p>Kelola website sekolah yang sudah aktif: unggah foto, perbarui profil dan informasi, kelola berita, agenda, PPDB, galeri, serta data kontak. Semua perubahan tersimpan pada database khusus akun sekolah.</p><span class="tag">🔒 Akses admin terverifikasi · Tenant aman</span></div><div class="stats"><div class="stat"><b id="statName">Website Sekolah</b><span>Identitas & Sambutan</span></div><div class="stat"><b id="statState">Draft</b><span>Status · Berita, Agenda & Informasi</span></div><div class="stat"><b id="statSlug">—</b><span>Slug · Foto, Logo & Galeri</span></div></div><div class="layout"><section class="panel"><h2>✦ Pengelolaan Konten & Informasi Sekolah</h2><p class="sub">Perbarui bagian website sesuai kebutuhan. Simpan perubahan agar tampil pada website sekolah.</p><div class="fields"><label class="field wide">Nama sekolah<input data-key="name"></label><label class="field">Jenjang pendidikan<input data-key="level"></label><label class="field">NPSN<input data-key="npsn"></label><label class="field wide">Tagline sekolah<input data-key="tagline"></label><label class="field wide">Alamat sekolah<input data-key="address"></label><label class="field">Nomor telepon / WhatsApp<input data-key="phone"></label><label class="field">Email sekolah<input data-key="email"></label><label class="field">Kepala sekolah<input data-key="principal"></label><label class="field">Jumlah siswa<input data-key="students"></label><label class="field wide">Profil singkat sekolah<textarea data-key="about"></textarea></label><label class="field wide">Sambutan kepala sekolah<textarea data-key="welcome"></textarea></label><label class="field wide">Visi<textarea data-key="vision"></textarea></label><label class="field wide">Misi (satu poin per baris)<textarea data-key="mission"></textarea></label><label class="field wide">Program unggulan (satu poin per baris)<textarea data-key="programs"></textarea></label><label class="field wide">Berita / informasi terbaru<textarea data-key="news"></textarea></label><label class="field wide">Agenda sekolah<textarea data-key="agenda"></textarea></label><label class="field wide">Informasi PPDB<textarea data-key="ppdb"></textarea></label><label class="field">Tahun pelajaran PPDB<input data-key="ppdbYear" placeholder="2027/2028"></label><label class="field">Tanggal mulai pendaftaran<input data-key="ppdbStartDate" placeholder="Contoh: 1 Mei 2027"></label><label class="field">Tanggal akhir pendaftaran<input data-key="ppdbEndDate" placeholder="Contoh: 30 Juni 2027"></label><label class="field">Tanggal pengumuman<input data-key="ppdbAnnouncementDate"></label><label class="field">Kuota penerimaan<input data-key="ppdbQuota" placeholder="Contoh: 120 siswa"></label><label class="field">Biaya pendaftaran<input data-key="ppdbCost" placeholder="Gratis / sesuai ketentuan"></label><label class="field wide">Cara pendaftaran<input data-key="ppdbMethod" placeholder="Online / datang langsung"></label><label class="field wide">Jalur pendaftaran<input data-key="ppdbPathways" placeholder="Sesuai ketentuan sekolah/dinas"></label><label class="field">Ketentuan usia<input data-key="ppdbAge" placeholder="Sesuai jenjang dan ketentuan"></label><label class="field wide">Catatan / ketentuan PPDB<textarea data-key="ppdbNote"></textarea></label><label class="field wide">Persyaratan (satu dokumen per baris)<textarea data-key="ppdbRequirements" placeholder="Fotokopi KK&#10;Akta kelahiran&#10;Ijazah/SKL&#10;Pas foto"></textarea></label><label class="field wide">Alur pendaftaran (satu langkah per baris)<textarea data-key="ppdbSteps" placeholder="Isi formulir&#10;Serahkan berkas&#10;Verifikasi&#10;Pengumuman&#10;Daftar ulang"></textarea></label><label class="field wide">Kontak panitia PPDB<input data-key="ppdbContact"></label><label class="field wide">Link formulir pendaftaran<input data-key="ppdbLink" placeholder="https://..."></label><label class="field">Facebook<input data-key="facebook"></label><label class="field">Instagram<input data-key="instagram"></label><label class="field">YouTube<input data-key="youtube"></label></div><div class="actions"><button id="save" class="btn light">Simpan Draft</button><button id="publish" class="btn primary">Simpan Perubahan Website</button><a id="live" class="btn dark hidden" target="_blank" rel="noopener">Lihat Website ↗</a></div><div id="status" class="status" role="status"></div><p class="notice">Perubahan hanya dapat dilakukan oleh akun pemilik website. Unggah foto dan media melalui bagian Pengelolaan Foto & Media. Perubahan konten dan media tersimpan pada akun sekolah masing-masing.</p></section><section class="panel"><h2>🖼️ Pengelolaan Foto & Media</h2><p class="sub">Unggah dan ganti media utama website sekolah. Foto akan dikompres otomatis agar ukuran website tetap ringan.</p>
<div class="fields">
<label class="field wide">Logo sekolah<input id="photoLogo" type="file" accept="image/*"><small class="muted">Logo pada header website.</small></label>
<label class="field wide">Foto sampul / banner utama<input id="photoHero" type="file" accept="image/*"><small class="muted">Foto besar pada bagian beranda.</small></label>
<label class="field wide">Foto kepala sekolah<input id="photoPrincipal" type="file" accept="image/*"><small class="muted">Foto profil kepala sekolah.</small></label>
<label class="field wide">Foto galeri kegiatan<input id="photoGallery" type="file" accept="image/*" multiple><small class="muted">Pilih beberapa foto kegiatan sekaligus.</small></label>
</div><div id="mediaPreview" class="notice">Media yang sudah tersimpan akan ditampilkan di sini.</div>
<div class="actions"><button id="saveMedia" class="btn light" type="button">Simpan Media</button><a id="liveMedia" class="btn dark hidden" target="_blank" rel="noopener">Lihat Website ↗</a></div></section></div><section class="panel" style="margin-top:18px"><h2>📋 Daftar Pendaftar PPDB Online</h2><p class="sub">Daftar calon peserta didik yang mendaftar melalui formulir website publik sekolah ini.</p><div class="actions"><button id="refreshPpdb" class="btn light" type="button">Muat / Perbarui Daftar</button><button id="exportPpdb" class="btn dark" type="button">Unduh CSV</button></div><div id="ppdbList" style="overflow:auto;margin-top:14px">Tekan “Muat / Perbarui Daftar” untuk melihat pendaftar.</div></section></section></main></div><script>
  const CFG=${config}; const API=location.origin+'/api/school-site'; let sb=null; let site={fields:{},photos:{}}; const $=id=>document.getElementById(id); const setTxt=(id,t)=>{const el=$(id);if(el)el.textContent=t;}; const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function initSupabase(){if(sb)return sb;if(window.supabase&&typeof window.supabase.createClient==='function'){sb=window.supabase.createClient(CFG.supabaseUrl,CFG.anonKey);return sb;}return null;}
  function waitForSupabase(timeout=10000){return new Promise((resolve,reject)=>{const started=Date.now();(function check(){const client=initSupabase();if(client)return resolve(client);if(Date.now()-started>=timeout)return reject(new Error('Komponen keamanan login belum termuat. Periksa koneksi internet atau izinkan cdn.jsdelivr.net dan unpkg.com, lalu muat ulang halaman.'));setTimeout(check,150);})();});}
  function say(t,where='status'){const el=$(where);if(el){el.textContent=t;el.classList.remove('err');}} function sayErr(t,where='status'){const el=$(where);if(el){el.textContent=t;el.classList.add('err');}} function contentBytes(){try{return JSON.stringify({slug:CFG.slug,payload:site}).length;}catch(_){return 0;}} function formData(){document.querySelectorAll('[data-key]').forEach(el=>site.fields[el.dataset.key]=el.value);return site;}
  function renderForm(){document.querySelectorAll('[data-key]').forEach(el=>el.value=site.fields[el.dataset.key]||'');setTxt('statName',site.fields.name||'Website Sekolah');setTxt('statSlug',CFG.slug);setTxt('statState',site.is_published?'Online':'Draft');preview();}
  function preview(){if(!$('preview'))return;const d=site.fields||{};const points=(d.mission||'').split(/\\n+/).filter(Boolean).map(x=>'<li>'+esc(x)+'</li>').join('');const prog=(d.programs||'').split(/\\n+/).filter(Boolean).map(x=>'<li>'+esc(x)+'</li>').join('');$('preview').srcdoc='<!doctype html><html lang="id"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><style>body{margin:0;font:15px Arial;color:#20344c;background:#f4f7fb;line-height:1.7}.top{background:#123b62;color:white;padding:24px 7%}.hero{padding:55px 7%;background:linear-gradient(120deg,#123b62,#1686ad);color:white}.wrap{max-width:900px;margin:auto;padding:25px}.card{background:white;border:1px solid #e2eaf2;border-radius:15px;padding:22px;margin:15px 0}h1{font-size:36px;margin:6px 0}h2{color:#155e91}</style><div class="top"><b>'+esc(d.name||'Nama Sekolah')+'</b><br>'+esc(d.address||'Alamat sekolah')+'</div><div class="hero"><small>WEBSITE RESMI SEKOLAH</small><h1>'+esc(d.tagline||d.name||'Selamat Datang')+'</h1><p>'+esc(d.welcome||d.about||'Informasi resmi sekolah')+'</p></div><main class="wrap"><section class="card"><h2>Profil Sekolah</h2><p>'+esc(d.about||'')+'</p></section><section class="card"><h2>Visi</h2><p>'+esc(d.vision||'')+'</p><h2>Misi</h2><ul>'+points+'</ul></section><section class="card"><h2>Program Unggulan</h2><ul>'+prog+'</ul></section><section class="card"><h2>Berita & Informasi</h2><p>'+esc(d.news||'')+'</p><h2>Agenda</h2><p>'+esc(d.agenda||'')+'</p><h2>PPDB '+esc(d.ppdbYear||'')+'</h2><p>'+esc(d.ppdb||'')+'</p><p><b>Jadwal:</b> '+esc(d.ppdbStartDate||'Akan diumumkan')+' – '+esc(d.ppdbEndDate||'Akan diumumkan')+' · <b>Pengumuman:</b> '+esc(d.ppdbAnnouncementDate||'Akan diumumkan')+'</p><p><b>Kuota:</b> '+esc(d.ppdbQuota||'Sesuai kapasitas')+' · <b>Biaya:</b> '+esc(d.ppdbCost||'Hubungi sekolah')+'</p><h3>Persyaratan</h3><ul>'+String(d.ppdbRequirements||'Fotokopi Kartu Keluarga\\nAkta kelahiran\\nIjazah/SKL\\nPas foto').split(/\\n+/).filter(Boolean).map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul><h3>Alur Pendaftaran</h3><ol>'+String(d.ppdbSteps||'Isi formulir\\nSerahkan berkas\\nVerifikasi\\nPengumuman\\nDaftar ulang').split(/\\n+/).filter(Boolean).map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol></section><section class="card"><h2>Kontak</h2><p>'+esc(d.phone||'')+' · '+esc(d.email||'')+'</p></section></main></html>';}
  async function token(){const {data,error}=await sb.auth.getSession();if(error)throw error;let s=data.session;if(!s)throw new Error('Sesi login berakhir. Silakan masuk kembali.');/* Access token Supabase hanya berlaku ±1 jam. Jika sudah kedaluwarsa atau hampir kedaluwarsa (panel dibiarkan terbuka lama), segarkan dulu supaya publikasi tidak ditolak Worker dengan 401. */if((s.expires_at||0)*1000-Date.now()<=60000){const rr=await sb.auth.refreshSession().catch(()=>null);const ns=rr&&rr.data&&rr.data.session;if(!ns||!ns.access_token){/* Refresh token juga mati: bersihkan sesi rusak agar halaman login muncul setelah muat ulang. */await sb.auth.signOut().catch(()=>{});try{Object.keys(localStorage).forEach(k=>{if(k.indexOf('sb-')===0&&k.indexOf('-auth-token')>-1)localStorage.removeItem(k);});}catch(_){}throw new Error('Sesi login kedaluwarsa dan tidak dapat diperbarui. Silakan muat ulang halaman, lalu masuk kembali.');}s=ns;}return s.access_token;}
  async function api(method,body,query){const q=query||('slug='+encodeURIComponent(CFG.slug));let t=await token();let refreshed=false;let r=await fetch(API+'?'+q,{method,headers:{Authorization:'Bearer '+t,'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined});let j=await r.json().catch(()=>({}));/* Jika Worker menolak token (401), pulihkan sesi sekali lalu ulangi permintaan otomatis. */if(r.status===401){const rr=await sb.auth.refreshSession().catch(()=>null);const ns=rr&&rr.data&&rr.data.session;if(ns&&ns.access_token){refreshed=true;t=ns.access_token;r=await fetch(API+'?'+q,{method,headers:{Authorization:'Bearer '+t,'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined});j=await r.json().catch(()=>({}));}}if(!r.ok){const hint=(r.status===401&&refreshed)?' Sesi baru pun masih ditolak (401). Kemungkinan SUPABASE_URL atau SUPABASE_ANON_KEY pada Worker tidak cocok dengan proyek Supabase aplikasi — periksa variabel lingkungan Worker, lalu deploy ulang.':'';throw new Error((j.error||'Permintaan gagal')+(j.detail?' — '+j.detail:'')+hint);}return j;}
async function verifyPublished(slug){try{const r=await fetch('/s/'+encodeURIComponent(slug||CFG.slug)+'?gspub='+Date.now(),{cache:'no-store'});const t=await r.text();return !!(r.ok&&window.__lastPubStamp&&t.indexOf(window.__lastPubStamp)>-1);}catch(_){return false;}}
  function buildHtml(){const d=site.fields||{},p=site.photos||{};const pubStamp='GSPUB-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8);window.__lastPubStamp=pubStamp;const li=(d.mission||'').split(/\\n+/).filter(Boolean).map(x=>'<li>'+esc(x)+'</li>').join('');const pr=(d.programs||'').split(/\\n+/).filter(Boolean).map(x=>'<li>'+esc(x)+'</li>').join('');const gallery=(p.gallery||[]).map(x=>'<img src="'+x+'" alt="Kegiatan sekolah">').join('');return '<!doctype html><html lang="id"><!--'+pubStamp+'--><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="Website resmi '+esc(d.name)+'"><title>'+esc(d.name)+' — Website Resmi</title><style>*{box-sizing:border-box}body{margin:0;font:16px/1.75 Inter,Arial;color:#20344c;background:#f4f7fb}.top{padding:16px 7%;background:#fff;display:flex;align-items:center;gap:15px;box-shadow:0 5px 22px #17324c12}.top img{width:58px;height:58px;object-fit:contain}.brand{font-size:20px;font-weight:850;color:#123b62}.brand small{display:block;font-size:12px;color:#71849a}.hero{padding:78px 8%;color:white;background:linear-gradient(100deg,#092542e8,#145d89b8),url("'+(p.hero||'')+'") center/cover,#174e7b}.hero h1{font-size:clamp(34px,5vw,58px);line-height:1.15;max-width:850px;margin:12px 0}.hero p{max-width:760px;font-size:18px}.wrap{max-width:1120px;margin:auto;padding:42px 22px}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:17px}.card{background:#fff;border:1px solid #e2eaf2;border-radius:17px;padding:24px;box-shadow:0 10px 28px #183d5c0a}.card h2{color:#155e91;margin-top:0}.gallery{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px}.gallery img{width:100%;height:200px;object-fit:cover;border-radius:13px}.cta{display:inline-block;padding:12px 19px;border-radius:10px;background:#12a0c7;color:#fff;text-decoration:none;font-weight:800}.footer{background:#102b4d;color:#d9e8f6;text-align:center;padding:30px}.eyebrow{font-size:12px;letter-spacing:2px;font-weight:800;color:#b8efff}@media(max-width:600px){.hero{padding:48px 22px}.wrap{padding:28px 16px}}</style></head><body><header class="top">'+(p.logo?'<img src="'+p.logo+'">':'')+'<div class="brand">'+esc(d.name||'Nama Sekolah')+'<small>'+esc(d.level||'Satuan Pendidikan')+' · NPSN '+esc(d.npsn||'—')+'</small></div></header><section class="hero"><div class="eyebrow">WEBSITE RESMI SEKOLAH</div><h1>'+esc(d.tagline||d.name||'Selamat Datang')+'</h1><p>'+esc(d.welcome||d.about||'')+'</p><a class="cta" href="#profil">Jelajahi Sekolah</a></section><main class="wrap"><section id="profil" class="card"><h2>Profil Sekolah</h2><p>'+esc(d.about||'')+'</p><p><b>Kepala Sekolah:</b> '+esc(d.principal||'')+' · <b>Didirikan:</b> '+esc(d.established||'')+'</p>'+(p.principal?'<div style="display:flex;gap:18px;align-items:center;margin-top:18px"><img src="'+p.principal+'" alt="Foto kepala sekolah" style="width:150px;height:190px;object-fit:cover;border-radius:14px"><div><b>Kepala Sekolah</b><p>'+esc(d.principal||'')+'</p></div></div>':'')+'</section><div class="grid"><section class="card"><h2>Visi</h2><p>'+esc(d.vision||'')+'</p></section><section class="card"><h2>Misi</h2><ul>'+li+'</ul></section><section class="card"><h2>Program Unggulan</h2><ul>'+pr+'</ul></section><section class="card"><h2>Berita & Informasi</h2><p>'+esc(d.news||'')+'</p></section><section class="card"><h2>Agenda Sekolah</h2><p>'+esc(d.agenda||'')+'</p></section><section class="card"><h2>PPDB '+esc(d.ppdbYear||'')+'</h2><p>'+esc(d.ppdb||'')+'</p><p><b>Jadwal:</b> '+esc(d.ppdbStartDate||'Akan diumumkan')+' – '+esc(d.ppdbEndDate||'Akan diumumkan')+' · <b>Pengumuman:</b> '+esc(d.ppdbAnnouncementDate||'Akan diumumkan')+'</p><p><b>Kuota:</b> '+esc(d.ppdbQuota||'Sesuai kapasitas')+' · <b>Biaya:</b> '+esc(d.ppdbCost||'Hubungi sekolah')+'</p><h3>Persyaratan Pendaftaran</h3><ul>'+String(d.ppdbRequirements||'Fotokopi Kartu Keluarga\\nAkta kelahiran\\nIjazah/SKL\\nPas foto').split(/\\n+/).filter(Boolean).map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul><h3>Alur Pendaftaran</h3><ol>'+String(d.ppdbSteps||'Isi formulir\\nSerahkan berkas\\nVerifikasi\\nPengumuman\\nDaftar ulang').split(/\\n+/).filter(Boolean).map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol><p><b>Metode:</b> '+esc(d.ppdbMethod||'Hubungi sekolah')+'<br><b>Kontak:</b> '+esc(d.ppdbContact||d.phone||'')+'</p>'+(d.ppdbLink&&/^https?:\\/\\//i.test(d.ppdbLink)?'<a class="cta" href="'+esc(d.ppdbLink)+'" target="_blank" rel="noopener">Buka Formulir Pendaftaran</a>':'')+'</section></div>'+(gallery?'<section class="card"><h2>Galeri Kegiatan</h2><div class="gallery">'+gallery+'</div></section>':'')+'<section class="card"><h2>Hubungi Kami</h2><p>'+esc(d.address||'')+'<br>'+esc(d.phone||'')+' · '+esc(d.email||'')+'</p></section></main><footer class="footer">© '+new Date().getFullYear()+' '+esc(d.name||'Sekolah')+' · Website resmi sekolah · <a href="/s/'+encodeURIComponent(CFG.slug)+'/admin" style="color:#d9e8f6">Admin Sekolah</a></footer></body></html>';}
  async function load(){const r=await api('GET');site=r.data||{slug:CFG.slug,fields:{},photos:{},is_published:false};site.fields=site.fields||{};site.photos=site.photos||{};renderForm();refreshMediaPreview();$('login').classList.add('hidden');$('dashboard').classList.remove('hidden');$('logout').classList.remove('hidden');$('live').classList.toggle('hidden',!site.is_published);if(site.is_published){$('live').href='/s/'+encodeURIComponent(CFG.slug);$('live').textContent=CFG.slug;}say(site.is_published?'Website berhasil dimuat. Slug: '+CFG.slug:'Login berhasil. Panel pengelolaan website siap digunakan.');}
  let ppdbApplications=[];
  async function loadPpdbList(){try{say('Memuat daftar pendaftar PPDB...');const j=await api('GET',null,'resource=ppdb&slug='+encodeURIComponent(CFG.slug));ppdbApplications=j.applications||[];const box=$('ppdbList');if(!ppdbApplications.length){box.innerHTML='<p class="sub">Belum ada pendaftar online.</p>';say('Belum ada pendaftar PPDB.');return;}box.innerHTML='<table style="width:100%;border-collapse:collapse;min-width:760px;font-size:12px"><thead><tr><th>No. Pendaftaran</th><th>Nama Calon Siswa</th><th>Jalur</th><th>WhatsApp</th><th>Status</th><th>Detail</th><th>Aksi</th></tr></thead><tbody>'+ppdbApplications.map(x=>{const a=x.applicant||{};return '<tr style="border-top:1px solid #dbe5ef"><td>'+esc(x.registration_no)+'</td><td>'+esc(a.fullName)+'</td><td>'+esc(a.pathway)+'</td><td>'+esc(a.parentPhone)+'</td><td><select data-ppdb-status="'+esc(x.id)+'">'+['Menunggu Verifikasi','Berkas Tidak Lengkap','Terverifikasi','Diterima','Tidak Diterima','Daftar Ulang'].map(st=>'<option '+(x.status===st?'selected':'')+'>'+st+'</option>').join('')+'</select></td><td><details><summary>Lihat data</summary><div style="padding:10px;min-width:300px">NIK: '+esc(a.nik)+' · NISN: '+esc(a.nisn)+'<br>Lahir: '+esc(a.birthPlace)+' '+esc(a.birthDate)+' · '+esc(a.gender)+'<br>Alamat: '+esc(a.address)+'<br>Sekolah asal: '+esc(a.originSchool)+'<br>Agama: '+esc(a.religion||'-')+' · Tahun lulus/SKL: '+esc(a.graduationYear||'-')+'<br>Kompetensi dipilih: '+esc(a.major||'-')+(a.parentJob?' · Pekerjaan ortu: '+esc(a.parentJob):'')+(a.studentPhone?'<br>HP siswa: '+esc(a.studentPhone):'')+'<br>Ayah/Ibu/Wali: '+esc(a.fatherName)+' / '+esc(a.motherName)+' / '+esc(a.guardianName)+'<br>Kontak: '+esc(a.parentPhone)+' · '+esc(a.parentEmail)+'<br>Catatan: '+esc(a.notes)+'<br>Dokumen: '+Object.keys(a.documents||{}).map(k=>{const d=a.documents[k]||{};return d.data&&/^data:(application\\/pdf|image\\/(jpeg|png));base64,/.test(d.data)?'<a href="'+d.data+'" download="'+esc(d.name||k)+'">Unduh '+esc(k)+'</a>':esc(k)}).join(' · ')+'</div></details></td><td><button class="btn primary" data-ppdb-save="'+esc(x.id)+'">Simpan</button></td></tr>';}).join('')+'</tbody></table>';box.querySelectorAll('[data-ppdb-save]').forEach(btn=>btn.onclick=async()=>{try{const id=btn.dataset.ppdbSave,sel=box.querySelector('[data-ppdb-status="'+id+'"]');await api('POST',{action:'ppdb_status',id,status:sel.value});say('Status pendaftar berhasil diperbarui.');}catch(e){say('Gagal memperbarui status: '+e.message);}});say(ppdbApplications.length+' pendaftar berhasil dimuat.');}catch(e){say('Daftar PPDB gagal dimuat: '+e.message);}}
  function exportPpdbCsv(){const rows=[['Nomor Pendaftaran','Nama','NIK','NISN','Tanggal Lahir','Jenis Kelamin','Alamat','Sekolah Asal','Jalur','Ayah','Ibu','Wali','Email Orang Tua','Kompetensi Keahlian','Agama','Tahun Lulus','HP Siswa','Pekerjaan Orang Tua','WhatsApp','Status'],...ppdbApplications.map(x=>{const a=x.applicant||{};return [x.registration_no,a.fullName,a.nik,a.nisn,a.birthDate,a.gender,a.address,a.originSchool,a.pathway,a.fatherName,a.motherName,a.guardianName,a.parentEmail,a.major,a.religion,a.graduationYear,a.studentPhone,a.parentJob,a.parentPhone,x.status];})];const csv='\\ufeff'+rows.map(r=>r.map(v=>'"'+String(v||'').replace(/"/g,'""')+'"').join(',')).join('\\r\\n');const u=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=u;a.download='daftar-ppdb-'+CFG.slug+'.csv';a.click();URL.revokeObjectURL(u);}
  $('refreshPpdb').onclick=loadPpdbList;$('exportPpdb').onclick=exportPpdbCsv;
  function compressImage(file){return new Promise((resolve,reject)=>{if(!file||!file.type.startsWith('image/'))return reject(new Error('Pilih berkas gambar yang valid.'));if(file.size>12*1024*1024)return reject(new Error('Ukuran foto maksimal 12 MB sebelum kompresi.'));const reader=new FileReader();reader.onerror=()=>reject(new Error('Foto gagal dibaca.'));reader.onload=()=>{const img=new Image();img.onerror=()=>reject(new Error('Format foto tidak dapat dibuka.'));img.onload=()=>{const scale=Math.min(1,1400/Math.max(img.width,img.height));const c=document.createElement('canvas');c.width=Math.max(1,Math.round(img.width*scale));c.height=Math.max(1,Math.round(img.height*scale));c.getContext('2d').drawImage(img,0,0,c.width,c.height);resolve(c.toDataURL('image/webp',.68));};img.src=String(reader.result);};reader.readAsDataURL(file);});}
  function refreshMediaPreview(){const p=site.photos||{};const rows=[['Logo',p.logo],['Sampul',p.hero],['Kepala sekolah',p.principal]];const gallery=Array.isArray(p.gallery)?p.gallery:[];const mp=$('mediaPreview');if(mp)mp.innerHTML=rows.map(([n,v])=>'<div style="display:inline-flex;align-items:center;gap:8px;margin:5px 12px 5px 0"><b>'+n+':</b>'+(v?'<img src="'+v+'" style="width:72px;height:48px;object-fit:cover;border-radius:8px">':'<span class="muted">Belum diunggah</span>')+'</div>').join('')+'<p class="sub">Foto galeri tersimpan: '+gallery.length+' · Perkiraan total konten: '+Math.max(1,Math.round(contentBytes()/1024))+' KB dari batas ±1,8 MB</p>';}
  async function processPhotoInput(id,key,multiple){const input=$(id);if(!input||!input.files||!input.files.length)return;try{say('Mengompres foto...');const files=Array.from(input.files);const converted=await Promise.all(files.map(compressImage));site.photos=site.photos||{};if(multiple){site.photos.gallery=(site.photos.gallery||[]).concat(converted).slice(-30);}else site.photos[key]=converted[0];refreshMediaPreview();say('Foto siap disimpan. Tekan Simpan Media untuk menerapkan perubahan.');}catch(e){say('Unggah foto gagal: '+e.message);}}
  $('photoLogo').addEventListener('change',()=>processPhotoInput('photoLogo','logo',false));
  $('photoHero').addEventListener('change',()=>processPhotoInput('photoHero','hero',false));
  $('photoPrincipal').addEventListener('change',()=>processPhotoInput('photoPrincipal','principal',false));
  $('photoGallery').addEventListener('change',()=>processPhotoInput('photoGallery','gallery',true));
  $('saveMedia').onclick=async()=>{try{formData();if(contentBytes()>1900000){sayErr('Total konten & foto ('+Math.round(contentBytes()/1024)+' KB) melebihi batas penyimpanan database ±1,8 MB. Hapus beberapa foto galeri atau gunakan foto lebih kecil, lalu simpan lagi.');return;}await api('POST',{slug:CFG.slug,payload:site,publish:false});if(site.is_published){say('Media tersimpan. Sedang menerbitkan ulang website...');try{const htmlOut=buildHtml();if(contentBytes()+htmlOut.length>4900000){sayErr('Total permintaan publikasi ('+Math.round((contentBytes()+htmlOut.length)/1048576*10)/10+' MB) melebihi batas 5 MB. Hapus beberapa foto galeri atau gunakan foto lebih kecil, lalu terbitkan lagi.');return;}await api('POST',{slug:CFG.slug,payload:site,html:htmlOut,publish:true});say('Memeriksa website publik '+CFG.slug+'...');const verified=await verifyPublished(CFG.slug);if(verified){say('Berhasil dipublikasikan & terverifikasi: media terbaru sudah tampil di /s/'+CFG.slug+'.');}else{say('Media tersimpan, tetapi pemeriksaan otomatis belum melihat versi terbaru di website (biasanya cache browser). Tunggu ±10 detik, muat ulang halaman website sekolah, lalu periksa lagi.');}}catch(pe){sayErr('Media tersimpan, tetapi publikasi ulang gagal: '+pe.message+' — website online masih menampilkan versi terakhir yang berhasil diterbitkan. Tekan Simpan Media lagi untuk mencoba ulang.');}}else{say('Media berhasil disimpan sebagai draft. Tekan Simpan Perubahan Website untuk menerbitkan.');}}catch(e){sayErr('Media gagal disimpan: '+e.message);}};
  $('loginForm').addEventListener('submit',async e=>{e.preventDefault();const submit=$('loginForm').querySelector('button[type=submit],button:not([type])');if(submit){submit.disabled=true;submit.textContent='Memeriksa...';}say('Menghubungkan layanan login...','loginStatus');try{const client=await waitForSupabase();const email=$('email').value.trim();const password=$('password').value;if(!email||!password)throw new Error('Email dan kata sandi wajib diisi.');say('Memverifikasi akun Guru Smart AI...','loginStatus');const {data,error}=await client.auth.signInWithPassword({email,password});if(error)throw error;if(!data||!data.session)throw new Error('Autentikasi belum menghasilkan sesi. Silakan coba kembali.');say('Login berhasil. Memuat dashboard website...','loginStatus');try{await load();if(!$('dashboard').classList.contains('hidden'))await loadPpdbList();}catch(apiError){say('Akun berhasil diverifikasi, tetapi dashboard belum dapat dimuat: '+(apiError.message||'Periksa koneksi Worker dan database.'),'loginStatus');}}catch(err){say('Login gagal: '+(err.message||'Periksa email, kata sandi, dan koneksi internet.'),'loginStatus');}finally{if(submit){submit.disabled=false;submit.textContent='Masuk Panel Pengelolaan';}}});
  $('logout').onclick=async()=>{await sb.auth.signOut();location.reload();};
  $('save').onclick=async()=>{try{formData();if(contentBytes()>1900000){sayErr('Total konten & foto ('+Math.round(contentBytes()/1024)+' KB) melebihi batas penyimpanan database ±1,8 MB. Hapus beberapa foto galeri atau gunakan foto lebih kecil, lalu simpan lagi.');return;}await api('POST',{slug:CFG.slug,payload:site,publish:false});say('Draft berhasil disimpan dengan aman.');}catch(e){sayErr('Gagal menyimpan: '+e.message);}};
  $('publish').onclick=async()=>{try{formData();if(contentBytes()>1900000){sayErr('Total konten & foto ('+Math.round(contentBytes()/1024)+' KB) melebihi batas penyimpanan database ±1,8 MB. Hapus beberapa foto galeri atau gunakan foto lebih kecil, lalu terbitkan lagi.');return;}say('Sedang menyimpan dan menerbitkan...');const htmlOut=buildHtml();if(contentBytes()+htmlOut.length>4900000){sayErr('Total permintaan publikasi ('+Math.round((contentBytes()+htmlOut.length)/1048576*10)/10+' MB) melebihi batas 5 MB. Hapus beberapa foto galeri atau gunakan foto lebih kecil, lalu terbitkan lagi.');return;}const r=await api('POST',{slug:CFG.slug,payload:site,html:htmlOut,publish:true});site.is_published=true;setTxt('statState','Online');$('live').href='/s/'+encodeURIComponent(CFG.slug);$('live').textContent=CFG.slug;$('live').classList.remove('hidden');say('Berhasil dipublikasikan. Memeriksa website publik '+CFG.slug+'...');const verified=await verifyPublished(CFG.slug);if(verified){say('Berhasil dipublikasikan & terverifikasi: /s/'+CFG.slug+' kini sudah menampilkan versi terbaru. Buka tombol Lihat Website untuk melihat hasilnya.');}else{say('Publikasi tersimpan di server, tetapi pemeriksaan otomatis belum melihat versi terbaru di website (biasanya cache browser). Tunggu ±10 detik, muat ulang halaman website sekolah, atau tekan Simpan Perubahan Website sekali lagi.');}}catch(e){sayErr('Publikasi gagal: '+e.message+' — website online masih menampilkan versi terakhir yang berhasil diterbitkan. Perubahan di panel tidak hilang; coba terbitkan lagi.');}};
  document.querySelectorAll('[data-key]').forEach(el=>el.addEventListener('input',()=>{formData();setTxt('statName',site.fields.name||'Website Sekolah');preview();}));
  waitForSupabase(5000).then(client=>client.auth.getSession()).then(({data,error})=>{if(error){say('Sesi login tidak dapat diperiksa: '+error.message,'loginStatus');return;}if(data.session)load().then(loadPpdbList).catch(e=>say('Sesi ditemukan, tetapi dashboard belum dapat dimuat: '+(e.message||'Periksa Worker.'),'loginStatus'));}).catch(e=>say(e.message,'loginStatus'));
  </script></body></html>`;
  return new Response(html,{status:200,headers:{"content-type":"text/html; charset=utf-8","cache-control":"no-store","x-content-type-options":"nosniff","referrer-policy":"strict-origin-when-cross-origin","content-security-policy":"default-src 'self' https: data:; script-src 'unsafe-inline' https://cdn.jsdelivr.net https://unpkg.com; style-src 'unsafe-inline'; img-src 'self' data: https:; connect-src 'self' https://*.supabase.co; frame-src 'self'"}});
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
    if (request.method === "GET" && (url.pathname === "/" || url.pathname === "/api")) return response({ ok:true, service:"GURU SMART SIBI D1 API", version:VERSION, endpoints:["/api/health","/api/readiness","/api/d1-health","/api/announcements","/api/db/query","/api/school-site","/api/school-site/health","/s/:slug","/s/:slug/admin","/api/drive/oauth/start","/api/drive/oauth/callback","/api/drive/status","/api/drive/backup","/api/drive/restore","/api/drive/file-backup","/api/drive/storage-list","/api/drive/storage-file"] }, 200, origin);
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
