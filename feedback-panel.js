/* ============================================================
   GURU SMART — PANEL SARAN & MASUKAN (ke pemilik aplikasi)
   ------------------------------------------------------------
   Tampilan rapi berbagian (form terstruktur, kartu riwayat
   dengan avatar, statistik admin), tetap dengan logika:
   - Semua pengguna dapat mengirim saran/bug/pujian
   - Admin melihat Kotak Masuk + statistik + aksi
   - Endpoint Worker /api/feedback + draf lokal saat offline
   ============================================================ */
(function () {
  "use strict";
  if (window.__GS_FEEDBACK_LOADED__) return;
  window.__GS_FEEDBACK_LOADED__ = true;

  var API_BASE = (function () {
    try {
      return String(window.GURU_SMART_D1_API_URL ||
        "https://bayuprojectone.guru-smart-ai-pro.workers.dev").replace(/\/+$/, "");
    } catch (e) { return "https://bayuprojectone.guru-smart-ai-pro.workers.dev"; }
  })();

  var CATEGORIES = [
    { id: "saran", label: "Saran Fitur", icon: "💡" },
    { id: "bug", label: "Laporan Bug", icon: "🐞" },
    { id: "tampilan", label: "Tampilan", icon: "🎨" },
    { id: "pujian", label: "Pujian", icon: "🌟" },
    { id: "lainnya", label: "Lainnya", icon: "✉️" }
  ];

  var PANEL_OPTIONS = [
    ["", "— Tidak spesifik (aplikasi umum) —"],
    ["dashboard", "Dashboard"], ["ai", "Asisten AI Guru"], ["elearning", "E-Learning"],
    ["website_sekolah", "Website Sekolah"], ["sibi", "Buku Pelajaran (SIBI)"],
    ["teachers", "Data Guru"], ["students", "Data Siswa"], ["classes", "Kelas"],
    ["certificates", "Cetak Sertifikat"], ["rapor", "Cetak Rapor"], ["grades", "Penilaian"],
    ["attendance", "Absensi Bulanan"], ["activity_attendance", "Absensi Kegiatan"],
    ["piket", "Jadwal Piket"], ["schedules", "Jadwal"], ["subjects", "Mata Pelajaran"],
    ["kuis_kelas", "Kuis Kelas & Buzzer"], ["perangkat", "Perangkat Ajar"],
    ["materi", "Materi Ajar"], ["assignments", "Tugas"], ["keuangan", "Keuangan SPP"],
    ["backup_security", "Backup, Riwayat & Keamanan"], ["identitas", "Logo, Stempel & TTD"],
    ["settings", "Pengaturan"]
  ];

  var STAR_LABELS = ["", "Sangat kurang 😞", "Kurang 😕", "Cukup 🙂", "Baik 👍", "Luar biasa! 🌟"];

  var overlay = null, activeTab = "form", myItems = [], pendingDraft = null, sending = false;
  var adminFilter = { status: "", category: "" };
  var formState = { category: "saran", rating: 5, page: "", anon: false, includeMeta: true };

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* ---------- CSS ---------- */
  var CSS = [
    "#gsfOverlay{position:fixed;inset:0;z-index:99989;display:flex;align-items:flex-end;justify-content:center;background:rgba(8,17,45,.55);backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);opacity:0;transition:opacity .24s ease;font-family:Inter,system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif}",
    "#gsfOverlay.gsf-in{opacity:1}",
    "#gsfOverlay.gsf-hide{display:none}",
    "#gsfBox{background:#f4f7fa;width:100%;max-width:640px;max-height:94dvh;height:94dvh;border-radius:24px 24px 0 0;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 -18px 60px rgba(3,10,35,.5);transform:translateY(26px);transition:transform .28s cubic-bezier(.2,.8,.25,1)}",
    "#gsfOverlay.gsf-in #gsfBox{transform:translateY(0)}",
    "@media(min-width:700px){#gsfOverlay{align-items:center}#gsfBox{border-radius:24px;height:min(90dvh,800px)}}",
    /* ---- kepala ---- */
    "#gsfHead{flex:none;padding:18px 20px 0;background:linear-gradient(135deg,#065f46 0%,#0d9488 55%,#0891b2 100%);color:#fff;position:relative;overflow:hidden}",
    "#gsfHead:before{content:'';position:absolute;right:-70px;top:-70px;width:210px;height:210px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.16),transparent 68%)}",
    "#gsfHead:after{content:'';position:absolute;left:-50px;bottom:-90px;width:180px;height:180px;border-radius:50%;background:radial-gradient(circle,rgba(224,253,245,.14),transparent 66%)}",
    "#gsfHead .gsf-hrow{display:flex;align-items:center;gap:12px;padding-bottom:14px;position:relative;z-index:1}",
    "#gsfHead .gsf-hicon{width:46px;height:46px;flex:none;border-radius:15px;background:rgba(255,255,255,.16);display:flex;align-items:center;justify-content:center;font-size:22px;box-shadow:inset 0 1px 0 rgba(255,255,255,.35)}",
    "#gsfHead b{font-size:17px;font-weight:800;display:block;letter-spacing:.01em}",
    "#gsfHead small{display:block;font-size:11.5px;color:rgba(224,253,245,.92);margin-top:3px}",
    "#gsfClose{margin-left:auto;border:0;background:rgba(255,255,255,.15);color:#fff;width:37px;height:37px;border-radius:12px;font-size:15px;cursor:pointer;flex:none;transition:background .15s}",
    "#gsfClose:hover{background:rgba(255,255,255,.3)}",
    "#gsfTabs{display:flex;gap:6px;padding:0 14px;position:relative;z-index:1}",
    "#gsfTabs button{flex:1;border:0;background:rgba(255,255,255,.12);color:rgba(255,255,255,.88);border-radius:14px 14px 0 0;padding:10px 6px;font:inherit;font-size:11.5px;font-weight:800;cursor:pointer;transition:background .15s;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    "#gsfTabs button.on{background:#f4f7fa;color:#0f2a5b}",
    "#gsfTabs button:not(.on):hover{background:rgba(255,255,255,.24)}",
    "#gsfBody{flex:1;overflow-y:auto;padding:18px 18px calc(20px + env(safe-area-inset-bottom,0px));-webkit-overflow-scrolling:touch}",
    /* ---- bagian form ---- */
    ".gsf-sec{background:#fff;border:1px solid #e2e9f2;border-radius:18px;padding:16px;margin-bottom:14px;box-shadow:0 1px 4px rgba(15,35,90,.05)}",
    ".gsf-sec-h{display:flex;align-items:center;gap:8px;font-size:11px;font-weight:900;letter-spacing:.1em;text-transform:uppercase;color:#0f766e;margin-bottom:13px}",
    ".gsf-sec-h:after{content:'';flex:1;height:1px;background:linear-gradient(90deg,#cdeee6,transparent)}",
    ".gsf-cats{display:flex;flex-wrap:wrap;gap:8px}",
    ".gsf-cat{border:1.5px solid #dbe4f0;background:#f8fafc;border-radius:999px;padding:9px 14px;font:inherit;font-size:12px;font-weight:700;color:#334155;cursor:pointer;transition:all .15s}",
    ".gsf-cat:hover{border-color:#5eead4}",
    ".gsf-cat.on{border-color:#0d9488;background:linear-gradient(120deg,#ecfdf5,#f0fdfa);color:#0f766e;box-shadow:0 4px 12px -4px rgba(13,148,136,.45)}",
    ".gsf-stars{display:flex;gap:8px;justify-content:center;padding:4px 0 2px}",
    ".gsf-star{border:0;background:none;font-size:34px;line-height:1;cursor:pointer;color:#cbd5e1;padding:3px;transition:transform .14s,color .14s}",
    ".gsf-star.on{color:#f59e0b;text-shadow:0 4px 16px rgba(245,158,11,.45)}",
    ".gsf-star:hover{transform:scale(1.2)}",
    "#gsfStarLabel{text-align:center;font-size:12.5px;font-weight:800;color:#b45309;margin-top:8px;min-height:18px}",
    ".gsf-field{margin-bottom:13px}.gsf-field:last-child{margin-bottom:0}",
    ".gsf-field>label{display:block;font-size:11px;font-weight:800;letter-spacing:.05em;color:#64748b;margin-bottom:6px}",
    ".gsf-field select,.gsf-field input[type=text],.gsf-field input[type=email]{width:100%;box-sizing:border-box;border:1.5px solid #dbe4f0;border-radius:13px;background:#f8fafc;padding:11px 13px;font:inherit;font-size:13.5px;color:#172b4d;outline:none;transition:border-color .15s,box-shadow .15s}",
    ".gsf-field select:focus,.gsf-field input:focus{border-color:#14b8a6;box-shadow:0 0 0 3px rgba(20,184,166,.15)}",
    ".gsf-ta-wrap{position:relative}",
    ".gsf-ta-wrap textarea{width:100%;box-sizing:border-box;border:1.5px solid #dbe4f0;border-radius:13px;background:#f8fafc;padding:12px 13px 26px;font:inherit;font-size:13.5px;line-height:1.65;color:#172b4d;outline:none;min-height:118px;resize:vertical;transition:border-color .15s,box-shadow .15s}",
    ".gsf-ta-wrap textarea:focus{border-color:#14b8a6;box-shadow:0 0 0 3px rgba(20,184,166,.15)}",
    "#gsfCount{position:absolute;right:11px;bottom:9px;font-size:10.5px;font-weight:700;color:#94a3b8;background:#f8fafc;border-radius:7px;padding:1px 7px;pointer-events:none}",
    ".gsf-two{display:grid;grid-template-columns:1fr 1fr;gap:11px}",
    "@media(max-width:480px){.gsf-two{grid-template-columns:1fr}}",
    ".gsf-check{display:flex;align-items:flex-start;gap:10px;font-size:12.5px;color:#475569;cursor:pointer;line-height:1.5}",
    ".gsf-check input{margin-top:2px;accent-color:#0d9488;width:16px;height:16px;flex:none}",
    ".gsf-hint{font-size:10.5px;color:#94a3b8;margin-top:6px;line-height:1.5}",
    "#gsfSend{width:100%;border:0;border-radius:15px;padding:14px;font:inherit;font-size:14.5px;font-weight:900;color:#fff;background:linear-gradient(120deg,#0d9488,#0891b2 65%,#2563eb);cursor:pointer;box-shadow:0 10px 24px -8px rgba(13,148,136,.6);transition:transform .15s,filter .15s;margin-top:2px;letter-spacing:.01em}",
    "#gsfSend:hover:not(:disabled){filter:brightness(1.07);transform:translateY(-1px)}",
    "#gsfSend:disabled{opacity:.6;cursor:not-allowed;transform:none}",
    ".gsf-note{margin-top:12px;font-size:11px;color:#64748b;text-align:center;line-height:1.65}",
    ".gsf-note b{color:#0f766e}",
    ".gsf-msg{border-radius:14px;padding:12px 14px;font-size:12.5px;line-height:1.6;margin-bottom:14px;display:none}",
    ".gsf-msg.ok{display:block;background:#ecfdf5;border:1px solid #a7f3d0;color:#065f46}",
    ".gsf-msg.err{display:block;background:#fef2f2;border:1px solid #fecaca;color:#991b1b}",
    /* ---- kartu sukses ---- */
    ".gsf-success{text-align:center;padding:26px 18px 18px}",
    ".gsf-ok-ico{width:76px;height:76px;margin:0 auto 18px;border-radius:50%;background:linear-gradient(140deg,#ecfdf5,#d1fae5);border:2px solid #a7f3d0;display:flex;align-items:center;justify-content:center;font-size:36px;color:#059669;box-shadow:0 14px 30px -10px rgba(5,150,105,.45);animation:gsfpop .45s cubic-bezier(.2,.8,.25,1)}",
    "@keyframes gsfpop{from{transform:scale(.4);opacity:0}to{transform:scale(1);opacity:1}}",
    ".gsf-success h3{margin:0;font-size:19px;color:#065f46;font-weight:900}",
    ".gsf-success p{margin:10px 0 0;font-size:13px;line-height:1.7;color:#475569}",
    ".gsf-ticket{display:inline-block;margin-top:14px;font-size:11px;font-weight:800;color:#0f766e;background:#ecfdf5;border:1px dashed #6ee7b7;border-radius:10px;padding:6px 13px;letter-spacing:.04em}",
    ".gsf-success .gsf-sacts{display:flex;gap:9px;justify-content:center;margin-top:20px;flex-wrap:wrap}",
    ".gsf-success button{border:0;border-radius:12px;padding:11px 17px;font:inherit;font-size:12.5px;font-weight:800;cursor:pointer;transition:transform .15s,filter .15s}",
    ".gsf-success button:hover{transform:translateY(-1px);filter:brightness(1.05)}",
    ".gsf-sagain{background:linear-gradient(120deg,#0d9488,#0891b2);color:#fff}",
    ".gsf-sclose{background:#eef2f7;color:#334155}",
    /* ---- kartu item (riwayat & admin) ---- */
    ".gsf-item{background:#fff;border:1px solid #e2e9f2;border-radius:17px;padding:15px;margin-bottom:12px;box-shadow:0 1px 4px rgba(15,35,90,.05)}",
    ".gsf-ihead{display:flex;align-items:center;gap:11px}",
    ".gsf-ava{flex:none;width:40px;height:40px;border-radius:14px;display:flex;align-items:center;justify-content:center;font-size:16px;font-weight:900;color:#fff}",
    ".gsf-ava.a-saran{background:linear-gradient(135deg,#3b82f6,#6366f1)}",
    ".gsf-ava.a-bug{background:linear-gradient(135deg,#ef4444,#f97316)}",
    ".gsf-ava.a-tampilan{background:linear-gradient(135deg,#a855f7,#ec4899)}",
    ".gsf-ava.a-pujian{background:linear-gradient(135deg,#f59e0b,#fbbf24)}",
    ".gsf-ava.a-lainnya{background:linear-gradient(135deg,#64748b,#94a3b8)}",
    ".gsf-iwho{flex:1;min-width:0}",
    ".gsf-iwho b{display:block;font-size:13px;color:#172b4d;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    ".gsf-iwho small{display:block;font-size:10.5px;color:#94a3b8;margin-top:2px}",
    ".gsf-badges{display:flex;gap:6px;flex-wrap:wrap;margin-top:11px}",
    ".gsf-badge{font-size:9.5px;font-weight:800;border-radius:999px;padding:3px 10px;letter-spacing:.02em}",
    ".gsf-badge.b-saran{background:#eff6ff;color:#1d4ed8;border:1px solid #bfdbfe}",
    ".gsf-badge.b-bug{background:#fef2f2;color:#b91c1c;border:1px solid #fecaca}",
    ".gsf-badge.b-tampilan{background:#faf5ff;color:#7e22ce;border:1px solid #e9d5ff}",
    ".gsf-badge.b-pujian{background:#fffbeb;color:#b45309;border:1px solid #fde68a}",
    ".gsf-badge.b-lainnya{background:#f1f5f9;color:#475569;border:1px solid #e2e8f0}",
    ".gsf-badge.b-new{background:#ecfdf5;color:#047857;border:1px solid #a7f3d0}",
    ".gsf-badge.b-done{background:#f1f5f9;color:#64748b;border:1px solid #e2e8f0}",
    ".gsf-istars{color:#f59e0b;font-size:12px;letter-spacing:1.5px;margin-top:9px}",
    ".gsf-imsg{font-size:13px;line-height:1.7;color:#334155;margin-top:10px;white-space:pre-wrap;word-break:break-word;background:#f8fafc;border:1px solid #eef2f7;border-radius:12px;padding:11px 13px}",
    ".gsf-chips{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px}",
    ".gsf-chip{font-size:10px;font-weight:700;color:#1d4ed8;background:#eff6ff;border:1px solid #dbeafe;border-radius:8px;padding:3px 9px}",
    ".gsf-iacts{display:flex;gap:8px;margin-top:12px;flex-wrap:wrap}",
    ".gsf-iacts button{border:1px solid #dbe4f0;background:#fff;color:#334155;border-radius:11px;padding:8px 13px;font:inherit;font-size:11.5px;font-weight:700;cursor:pointer;transition:all .15s}",
    ".gsf-iacts button:hover{border-color:#94a3b8;background:#f8fafc}",
    ".gsf-iacts button.danger:hover{border-color:#f87171;color:#b91c1c;background:#fef2f2}",
    /* ---- admin ---- */
    ".gsf-filters{display:flex;gap:8px;margin-bottom:14px;flex-wrap:wrap}",
    ".gsf-filters select{border:1.5px solid #dbe4f0;border-radius:12px;background:#fff;padding:9px 12px;font:inherit;font-size:12px;color:#334155;outline:none;flex:1;min-width:110px}",
    ".gsf-filters button{border:1.5px solid #dbe4f0;background:#fff;color:#334155;border-radius:12px;padding:9px 13px;font:inherit;font-size:12px;font-weight:700;cursor:pointer;flex:none}",
    ".gsf-filters select:focus,.gsf-filters button:hover{border-color:#14b8a6}",
    ".gsf-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:15px}",
    ".gsf-stat{background:#fff;border:1px solid #e2e9f2;border-radius:15px;padding:13px 8px;text-align:center;box-shadow:0 1px 4px rgba(15,35,90,.05)}",
    ".gsf-stat b{display:block;font-size:21px;font-weight:900;background:linear-gradient(120deg,#0f766e,#0891b2);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}",
    ".gsf-stat small{display:block;font-size:9.5px;color:#94a3b8;font-weight:800;letter-spacing:.07em;text-transform:uppercase;margin-top:4px}",
    ".gsf-empty{text-align:center;color:#94a3b8;font-size:12.5px;padding:34px 14px;line-height:1.8}",
    ".gsf-load{text-align:center;font-size:12px;color:#94a3b8;padding:22px}",
    /* tombol ikon header */
    "#gsfHeadBtn{position:relative;border:0;flex:none;width:40px;height:40px;border-radius:13px;background:linear-gradient(125deg,#0d9488 0%,#0891b2 60%,#2563eb 120%);color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center;box-shadow:0 7px 18px rgba(13,148,136,.35),inset 0 1px 0 rgba(255,255,255,.35);transition:transform .16s,filter .16s}",
    "#gsfHeadBtn:hover{transform:translateY(-1px);filter:brightness(1.08)}",
    "#gsfHeadBtn svg{width:20px;height:20px;filter:drop-shadow(0 1px 2px rgba(6,78,59,.35))}",
    "#gsfHeadBtn .gsf-new{position:absolute;right:-4px;top:-4px;background:#f43f5e;color:#fff;font-size:8px;font-weight:800;border-radius:999px;min-width:16px;height:16px;display:flex;align-items:center;justify-content:center;box-shadow:0 3px 8px rgba(244,63,94,.5)}",
    "@media (max-width:640px){#gsfHeadBtn{width:29px;height:29px;border-radius:10px;order:0;margin-left:4px!important}#gsfHeadBtn svg{width:16px;height:16px}#gsfHeadBtn .gsf-new{right:-3px;top:-3px;min-width:12px;height:12px;font-size:7px}}",
    "@media (prefers-reduced-motion:reduce){#gsfOverlay,#gsfBox,.gsf-ok-ico{transition:none;animation:none}}"
  ].join("\n");

  function ensureStyles() {
    if (document.getElementById("gsfStyles")) return;
    var s = document.createElement("style");
    s.id = "gsfStyles"; s.textContent = CSS;
    document.head.appendChild(s);
  }

  /* ---------- util sesi ---------- */
  function getToken() {
    return new Promise(function (res) {
      try {
        if (window.sb && window.sb.auth && window.sb.auth.getSession) {
          window.sb.auth.getSession().then(function (r) {
            var s = r && r.data && r.data.session;
            res((s && s.access_token) || "");
          }).catch(function () { res(""); });
          return;
        }
      } catch (e) {}
      res("");
    });
  }
  function me() {
    var u = window.currentUser || {};
    return { id: u.id || "", name: u.name || "", email: u.email || "", role: u.role || "guru" };
  }
  /* v-2027: Kotak Masuk tampil bagi admin DAN pemilik aplikasi (bayuprojectone@gmail.com) —
     saran yang dikirim pengguna langsung terbaca di aplikasi pemilik. */
  var OWNER_EMAIL = "bayuprojectone@gmail.com";
  function isAdmin() { return me().role === "admin" || String(me().email || "").trim().toLowerCase() === OWNER_EMAIL; }

  function api(path, body, method) {
    return getToken().then(function (token) {
      if (!token) return Promise.reject(new Error("Sesi login tidak ditemukan. Silakan keluar lalu masuk kembali."));
      return fetch(API_BASE + path, {
        method: method || (body ? "POST" : "GET"),
        mode: "cors",
        cache: "no-store",
        headers: { "Content-Type": "application/json", "Authorization": "Bearer " + token },
        body: body ? JSON.stringify(body) : undefined
      }).then(function (r) {
        return r.text().then(function (raw) {
          var j = {};
          try { j = raw ? JSON.parse(raw) : {}; } catch (e) {}
          j.__status = r.status;
          if (!r.ok) throw new Error(j.error || ("Server menjawab HTTP " + r.status));
          return j;
        });
      });
    });
  }

  /* ---------- draf lokal ---------- */
  function saveDraft(d) { try { localStorage.setItem("gs_feedback_draft", JSON.stringify(d)); } catch (e) {} }
  function loadDraft() { try { return JSON.parse(localStorage.getItem("gs_feedback_draft") || "null"); } catch (e) { return null; } }
  function clearDraft() { try { localStorage.removeItem("gs_feedback_draft"); } catch (e) {} }

  /* ---------- kerangka ---------- */
  function ensureOverlay() {
    ensureStyles();
    if (overlay) return;
    overlay = document.createElement("div");
    overlay.id = "gsfOverlay";
    overlay.className = "gsf-hide";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", "Saran dan Masukan");
    overlay.innerHTML =
      '<div id="gsfBox">' +
        '<div id="gsfHead"><div class="gsf-hrow">' +
          '<span class="gsf-hicon">💬</span>' +
          '<div><b>Saran &amp; Masukan</b><small>Suara Anda membantu aplikasi ini berkembang</small></div>' +
          '<button id="gsfClose" type="button" title="Tutup (Esc)">✕</button>' +
        '</div><div id="gsfTabs"></div></div>' +
        '<div id="gsfBody"></div>' +
      '</div>';
    document.body.appendChild(overlay);
    overlay.addEventListener("click", function (e) { if (e.target === overlay) close(); });
    overlay.querySelector("#gsfClose").addEventListener("click", close);
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && overlay && !overlay.classList.contains("gsf-hide")) close();
    });
  }

  function renderTabs() {
    var tabs = overlay.querySelector("#gsfTabs");
    var list = [{ id: "form", label: "✍️ Kirim Saran" }, { id: "mine", label: "📋 Riwayat Saya" }];
    if (isAdmin()) list.push({ id: "admin", label: "📥 Kotak Masuk" });
    tabs.innerHTML = "";
    list.forEach(function (t) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = activeTab === t.id ? "on" : "";
      b.textContent = t.label;
      b.addEventListener("click", function () { activeTab = t.id; renderTabs(); renderBody(); });
      tabs.appendChild(b);
    });
  }

  /* ---------- TAB: FORM ---------- */
  function renderForm(extraMsg, msgType) {
    var body = overlay.querySelector("#gsfBody");
    var u = me();
    var draft = loadDraft();
    var name = (draft && draft.name) || u.name || "";
    var email = (draft && draft.email) || u.email || "";
    var message = (draft && draft.message) || "";
    if (draft && draft.category) formState.category = draft.category;
    if (draft && draft.rating) formState.rating = draft.rating;

    var catOpts = CATEGORIES.map(function (c) {
      return '<button type="button" class="gsf-cat' + (formState.category === c.id ? " on" : "") + '" data-cat="' + c.id + '" title="' + esc(c.label) + '">' + c.icon + " " + c.label + "</button>";
    }).join("");
    var panelOpts = PANEL_OPTIONS.map(function (p) {
      return '<option value="' + p[0] + '"' + (formState.page === p[0] ? " selected" : "") + ">" + p[1] + "</option>";
    }).join("");
    var stars = "";
    for (var i = 1; i <= 5; i++) stars += '<button type="button" class="gsf-star' + (i <= formState.rating ? " on" : "") + '" data-star="' + i + '" title="' + STAR_LABELS[i] + '">★</button>';

    body.innerHTML =
      (extraMsg ? '<div class="gsf-msg ' + (msgType || "ok") + '">' + esc(extraMsg) + "</div>" : "") +
      '<div class="gsf-sec"><div class="gsf-sec-h">📝 Pesan Anda</div>' +
        '<div class="gsf-field"><label>Kategori</label><div class="gsf-cats">' + catOpts + '</div></div>' +
        '<div class="gsf-field"><label>Panel terkait</label><select id="gsfPage">' + panelOpts + "</select>" +
        '<div class="gsf-hint">Otomatis terisi sesuai panel yang sedang Anda buka.</div></div>' +
        '<div class="gsf-field"><label>Isi pesan</label><div class="gsf-ta-wrap">' +
        '<textarea id="gsfMsg" maxlength="2000" placeholder="Tuliskan saran, laporan kendala, atau pendapat Anda…&#10;&#10;Semakin jelas, semakin cepat kami menindaklanjuti.">' + esc(message) + "</textarea>" +
        '<span id="gsfCount">' + message.length + " / 2000</span></div></div>" +
      "</div>" +
      '<div class="gsf-sec"><div class="gsf-sec-h">⭐ Penilaian Aplikasi</div>' +
        '<div class="gsf-stars">' + stars + '</div><div id="gsfStarLabel">' + STAR_LABELS[formState.rating] + "</div>" +
      "</div>" +
      '<div class="gsf-sec"><div class="gsf-sec-h">👤 Identitas</div>' +
        '<div class="gsf-two">' +
          '<div class="gsf-field"><label>Nama</label><input id="gsfName" type="text" placeholder="Nama Anda"' + (formState.anon ? " disabled" : "") + ' value="' + esc(name) + '"/></div>' +
          '<div class="gsf-field"><label>Email</label><input id="gsfEmail" type="email" placeholder="email@contoh.id"' + (formState.anon ? " disabled" : "") + ' value="' + esc(email) + '"/></div>' +
        "</div>" +
        '<div class="gsf-field" style="margin-top:12px"><label class="gsf-check"><input id="gsfAnon" type="checkbox"' + (formState.anon ? " checked" : "") + '/><span>Kirim sebagai <b>anonim</b> — nama &amp; email tidak disertakan</span></label></div>' +
      "</div>" +
      '<div class="gsf-sec"><div class="gsf-sec-h">⚙️ Lampiran Teknis</div>' +
        '<label class="gsf-check"><input id="gsfMeta" type="checkbox"' + (formState.includeMeta ? " checked" : "") + '/><span>Sertakan info teknis ringan (peran akun, panel, jenis perangkat) — <b>tanpa kata sandi</b> — agar laporan lebih mudah ditelusuri</span></label>' +
      "</div>" +
      '<button id="gsfSend" type="button">🚀 Kirim ke Pemilik Aplikasi</button>' +
      '<div class="gsf-note">Saran Anda langsung sampai ke <b>pemilik aplikasi</b>.<br/>Terima kasih sudah membantu membangun GURU SMART yang lebih baik! 💙</div>';

    body.querySelectorAll(".gsf-cat").forEach(function (b) {
      b.addEventListener("click", function () {
        formState.category = b.getAttribute("data-cat");
        body.querySelectorAll(".gsf-cat").forEach(function (x) { x.classList.remove("on"); });
        b.classList.add("on");
      });
    });
    body.querySelectorAll(".gsf-star").forEach(function (b) {
      b.addEventListener("click", function () {
        formState.rating = Number(b.getAttribute("data-star"));
        body.querySelectorAll(".gsf-star").forEach(function (x) {
          x.classList.toggle("on", Number(x.getAttribute("data-star")) <= formState.rating);
        });
        body.querySelector("#gsfStarLabel").textContent = STAR_LABELS[formState.rating];
      });
    });
    var sel = body.querySelector("#gsfPage");
    sel.addEventListener("change", function () { formState.page = sel.value; });
    var msg = body.querySelector("#gsfMsg"), cnt = body.querySelector("#gsfCount");
    msg.addEventListener("input", function () { cnt.textContent = msg.value.length + " / 2000"; });
    var anon = body.querySelector("#gsfAnon");
    anon.addEventListener("change", function () {
      formState.anon = anon.checked;
      body.querySelector("#gsfName").disabled = anon.checked;
      body.querySelector("#gsfEmail").disabled = anon.checked;
    });
    var meta = body.querySelector("#gsfMeta");
    meta.addEventListener("change", function () { formState.includeMeta = meta.checked; });
    body.querySelector("#gsfSend").addEventListener("click", submit);
  }

  /* ---------- kartu sukses ---------- */
  function renderSuccess(ticketId) {
    var body = overlay.querySelector("#gsfBody");
    body.innerHTML =
      '<div class="gsf-success gsf-sec" style="border:none;box-shadow:none;background:none">' +
        '<div class="gsf-ok-ico">✓</div>' +
        '<h3>Terima kasih! 🎉</h3>' +
        '<p>Saran Anda sudah terkirim ke <b>email pemilik aplikasi (bayuprojectone@gmail.com)</b> dan langsung tampil di menu <b>Kotak Masuk</b> aplikasi pemilik. Masukan seperti ini yang membuat GURU SMART terus berkembang.</p>' +
        (ticketId ? '<div class="gsf-ticket">🎫 Nomor tiket: ' + esc(String(ticketId).slice(0, 8)) + "</div>" : "") +
        '<div class="gsf-sacts">' +
          '<button type="button" class="gsf-sagain" id="gsfAgain">✍️ Kirim Saran Lain</button>' +
          '<button type="button" class="gsf-sclose" id="gsfSClose">Tutup</button>' +
        "</div>" +
      "</div>";
    body.querySelector("#gsfAgain").addEventListener("click", function () { renderForm(); });
    body.querySelector("#gsfSClose").addEventListener("click", close);
  }

  function collectForm() {
    var body = overlay.querySelector("#gsfBody");
    return {
      category: formState.category,
      rating: formState.rating,
      page: formState.page,
      message: (body.querySelector("#gsfMsg").value || "").trim(),
      name: formState.anon ? "" : (body.querySelector("#gsfName").value || "").trim(),
      email: formState.anon ? "" : (body.querySelector("#gsfEmail").value || "").trim(),
      includeMeta: formState.includeMeta
    };
  }

  function submit() {
    if (sending) return;
    var body = overlay.querySelector("#gsfBody");
    var d = collectForm();
    if (d.message.length < 5) { renderForm("Pesan terlalu pendek — tulis minimal 5 karakter agar mudah dipahami.", "err"); return; }
    if (d.message.length > 2000) { renderForm("Pesan terlalu panjang (maksimal 2000 karakter).", "err"); return; }
    var u = me();
    var payload = {
      action: "submit",
      category: d.category,
      rating: d.rating,
      page: d.page,
      message: d.message,
      name: d.name || u.name || "",
      email: d.email || u.email || "",
      anonymous: formState.anon
    };
    if (d.includeMeta) {
      payload.meta = {
        role: u.role,
        app: "guru-smart-ai",
        device: /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent) ? "HP" : "Komputer",
        online: navigator.onLine
      };
    }
    var btn = body.querySelector("#gsfSend");
    sending = true;
    if (btn) { btn.disabled = true; btn.textContent = "⏳ Mengirim…"; }
    saveDraft(d);
    api("/api/feedback", payload).then(function (j) {
      sending = false;
      clearDraft();
      renderSuccess(j.id || "");
    }).catch(function (err) {
      sending = false;
      renderForm("Belum terkirim: " + err.message + " — pesan Anda tersimpan aman sebagai draf di perangkat ini dan bisa dikirim ulang kapan saja.", "err");
    });
  }

  /* ---------- TAB: RIWAYAT ---------- */
  function renderMine() {
    var body = overlay.querySelector("#gsfBody");
    body.innerHTML = '<div class="gsf-load">⏳ Memuat riwayat…</div>';
    api("/api/feedback?mine=1").then(function (j) {
      myItems = j.data || [];
      body.innerHTML = "";
      if (!myItems.length) {
        body.innerHTML = '<div class="gsf-empty">📭<br/>Belum ada saran yang pernah Anda kirim.<br/>Kirim saran pertama Anda lewat tab <b>Kirim Saran</b> ✍️</div>';
        return;
      }
      myItems.forEach(function (it) { body.appendChild(itemCard(it, false)); });
    }).catch(function (err) {
      body.innerHTML = '<div class="gsf-empty">Riwayat belum dapat dimuat:<br/>' + esc(err.message) + "</div>";
    });
  }

  /* ---------- TAB: KOTAK MASUK ADMIN ---------- */
  function renderAdmin() {
    var body = overlay.querySelector("#gsfBody");
    var q = "?all=1" + (adminFilter.status ? "&status=" + encodeURIComponent(adminFilter.status) : "") + (adminFilter.category ? "&category=" + encodeURIComponent(adminFilter.category) : "");
    body.innerHTML =
      '<div class="gsf-filters">' +
        '<select id="gsfFStatus"><option value="">Semua status</option><option value="new"' + (adminFilter.status === "new" ? " selected" : "") + '>Belum selesai</option><option value="done"' + (adminFilter.status === "done" ? " selected" : "") + '>Selesai</option></select>' +
        '<select id="gsfFCat"><option value="">Semua kategori</option>' + CATEGORIES.map(function (c) { return '<option value="' + c.id + '"' + (adminFilter.category === c.id ? " selected" : "") + ">" + c.icon + " " + c.label + "</option>"; }).join("") + "</select>" +
        '<button id="gsfReload" type="button">🔄</button>' +
      "</div>" +
      '<div id="gsfAdminList" class="gsf-load">⏳ Memuat kotak masuk…</div>';
    body.querySelector("#gsfFStatus").addEventListener("change", function (e) { adminFilter.status = e.target.value; renderAdmin(); });
    body.querySelector("#gsfFCat").addEventListener("change", function (e) { adminFilter.category = e.target.value; renderAdmin(); });
    body.querySelector("#gsfReload").addEventListener("click", function () { renderAdmin(); });

    var list = body.querySelector("#gsfAdminList");
    api("/api/feedback" + q).then(function (j) {
      var items = j.data || [];
      var stats = j.stats || {};
      var total = Number(stats.total || 0), nw = Number(stats.new || 0), avg = Number(stats.avg_rating || 0);
      var head = document.createElement("div");
      head.className = "gsf-stats";
      head.innerHTML =
        '<div class="gsf-stat"><b>' + total + "</b><small>Total Masukan</small></div>" +
        '<div class="gsf-stat"><b>' + nw + "</b><small>Belum Selesai</small></div>" +
        '<div class="gsf-stat"><b>' + (avg ? avg.toFixed(1) : "–") + "</b><small>Rata-rata Bintang</small></div>";
      list.innerHTML = "";
      list.appendChild(head);
      if (!items.length) {
        list.insertAdjacentHTML("beforeend", '<div class="gsf-empty">📭<br/>Kotak masuk kosong untuk filter ini.<br/>Saran dari guru &amp; siswa akan muncul di sini secara langsung.</div>');
        return;
      }
      items.forEach(function (it) { list.appendChild(itemCard(it, true)); });
    }).catch(function (err) {
      list.innerHTML = '<div class="gsf-empty">Kotak masuk belum dapat dimuat:<br/>' + esc(err.message) + "<br/><br/>Pastikan Worker terbaru (endpoint /api/feedback) sudah dideploy.</div>";
    });
  }

  function catBadge(cat) {
    var c = CATEGORIES.filter(function (x) { return x.id === cat; })[0] || CATEGORIES[4];
    return '<span class="gsf-badge b-' + c.id + '">' + c.icon + " " + c.label + "</span>";
  }
  function starRow(r) {
    r = Number(r || 0);
    if (!r) return "";
    return '<div class="gsf-istars">' + "★".repeat(r) + '<span style="color:#cbd5e1">' + "★".repeat(5 - r) + "</span></div>";
  }
  function panelLabel(pid) {
    var p = PANEL_OPTIONS.filter(function (x) { return x[0] === pid; })[0];
    return p ? p[1] : pid;
  }
  function avaOf(it) {
    var c = it.category || "lainnya";
    var label = it.anonymous ? "❓" : (String(it.user_name || "?").trim().charAt(0) || "?").toUpperCase();
    return '<span class="gsf-ava a-' + c + '">' + esc(label) + "</span>";
  }

  function itemCard(it, admin) {
    var d = document.createElement("div");
    d.className = "gsf-item";
    var when = "";
    try {
      var dt = new Date(String(it.created_at || "").replace(" ", "T") + (String(it.created_at || "").indexOf("Z") > -1 ? "" : "Z"));
      if (!isNaN(dt)) when = dt.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) + " · " + dt.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
      else when = String(it.created_at || "");
    } catch (e) { when = String(it.created_at || ""); }
    var who = it.anonymous ? "Anonim" : (it.user_name || "Tanpa nama");
    if (!it.anonymous && it.user_role) who += " · " + it.user_role;
    var chips = [];
    if (it.app_page) chips.push("📍 " + esc(panelLabel(it.app_page)));
    if (it.meta && it.meta.device) chips.push("📱 " + esc(it.meta.device));
    if (it.meta && it.meta.role) chips.push("👤 " + esc(it.meta.role));
    d.innerHTML =
      '<div class="gsf-ihead">' + avaOf(it) +
        '<div class="gsf-iwho"><b>' + esc(who) + "</b><small>" + esc(when) + (admin && !it.anonymous && it.user_email ? " · " + esc(it.user_email) : "") + "</small></div>" +
        (admin ? (it.status !== "done" ? '<span class="gsf-badge b-new">BARU</span>' : '<span class="gsf-badge b-done">Selesai</span>') : (it.status === "done" ? '<span class="gsf-badge b-done">Sudah ditindak ✔</span>' : "")) +
      "</div>" +
      '<div class="gsf-badges">' + catBadge(it.category) + "</div>" +
      starRow(it.rating) +
      '<div class="gsf-imsg">' + esc(it.message) + "</div>" +
      (chips.length ? '<div class="gsf-chips">' + chips.map(function (c) { return '<span class="gsf-chip">' + c + "</span>"; }).join("") + "</div>" : "") +
      (admin ? '<div class="gsf-iacts">' +
        (it.status !== "done" ? '<button data-act="done" type="button">✔ Tandai Selesai</button>' : '<button data-act="reopen" type="button">↩ Buka Lagi</button>') +
        '<button data-act="del" class="danger" type="button">🗑 Hapus</button></div>' : "");
    if (admin) {
      d.querySelectorAll(".gsf-iacts button").forEach(function (b) {
        b.addEventListener("click", function () {
          var act = b.getAttribute("data-act");
          if (act === "del" && !confirm("Hapus masukan ini secara permanen?")) return;
          b.disabled = true;
          var req = act === "del" ? { action: "delete", id: it.id } : { action: "status", id: it.id, status: act === "done" ? "done" : "new" };
          api("/api/feedback", req).then(function () { renderAdmin(); }).catch(function (err) {
            b.disabled = false;
            alert("Gagal: " + err.message);
          });
        });
      });
    }
    return d;
  }

  /* ---------- render body ---------- */
  function renderBody() {
    if (activeTab === "form") renderForm();
    else if (activeTab === "mine") renderMine();
    else if (activeTab === "admin") renderAdmin();
  }

  /* ---------- buka/tutup ---------- */
  function open(pageId) {
    ensureOverlay();
    if (pageId && PANEL_OPTIONS.some(function (p) { return p[0] === pageId; })) formState.page = pageId;
    else if (window.currentPage && PANEL_OPTIONS.some(function (p) { return p[0] === window.currentPage; })) formState.page = window.currentPage;
    activeTab = "form";
    try { localStorage.setItem("gs_feedback_opened_v1", "1"); } catch (e) {}
    hideNewBadge();
    renderTabs(); renderBody();
    overlay.classList.remove("gsf-hide");
    requestAnimationFrame(function () { overlay.classList.add("gsf-in"); });
  }

  function close() {
    if (!overlay) return;
    overlay.classList.remove("gsf-in");
    setTimeout(function () { overlay.classList.add("gsf-hide"); }, 210);
  }

  function hideNewBadge() {
    var b = document.getElementById("gsfHeadNew");
    if (b) b.remove();
  }

  /* ---------- tombol ikon di header (di samping Pengumuman) ---------- */
  function mountHeaderBtn() {
    ensureStyles();
    var header = document.querySelector('#appScreen main header');
    if (!header || document.getElementById("gsfHeadBtn")) return;
    var themeBtn = header.querySelector('button[onclick*="toggleDarkMode"]') || document.querySelector('button[onclick*="toggleDarkMode"]');
    var tools = themeBtn && themeBtn.parentNode;
    if (!tools) tools = header.lastElementChild;
    if (!tools) return;
    var b = document.createElement("button");
    b.type = "button"; b.id = "gsfHeadBtn";
    b.title = "Saran & Masukan";
    b.setAttribute("aria-label", "Buka panel Saran dan Masukan");
    b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>';
    var opened = false;
    try { opened = !!localStorage.getItem("gs_feedback_opened_v1"); } catch (e) {}
    if (!opened) b.innerHTML += '<span class="gsf-new" id="gsfHeadNew">•</span>';
    b.addEventListener("click", function () { open(window.currentPage); });
    var ann = document.getElementById("gsAnnFab");
    if (ann && ann.parentNode === tools) tools.insertBefore(b, ann);
    else if (themeBtn && themeBtn.parentNode === tools) tools.insertBefore(b, themeBtn);
    else tools.insertBefore(b, tools.firstChild);
  }

  function watchDom() {
    var t = null;
    var mo = new MutationObserver(function () {
      if (t) return;
      t = setTimeout(function () { t = null; mountHeaderBtn(); }, 400);
    });
    var boot = function () {
      mountHeaderBtn();
      var header = document.querySelector('#appScreen main header');
      if (header) mo.observe(header, { childList: true, subtree: true });
      var appScreen = document.getElementById("appScreen");
      if (appScreen) mo.observe(appScreen, { childList: true, subtree: false });
    };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
    else boot();
  }

  watchDom();

  /* API global */
  window.GSSaranBuka = open;
  window.GSSaranTutup = close;
})();
