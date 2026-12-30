/* GURU SMART AI — E-Learning / LMS (modul APLIKASI terpisah, bukan bagian website sekolah)
   Guru mengelola modul materi + kuis pilihan ganda langsung di aplikasi (menu E-Learning).
   Siswa belajar mandiri lewat portal E-Learning: cukup memasukkan NISN, tanggal lahir
   dibaca otomatis dari data sekolah (server), baca materi, kerjakan kuis, dan bila lulus
   sertifikat terbit otomatis (unduh PNG / cetak) dengan nomor yang dapat diverifikasi di
   /api/lms/cert?code=...
   Data tersimpan di Worker (D1) milik akun sekolah; kunci jawaban tidak pernah dikirim
   ke perangkat siswa — penilaian dilakukan server (/api/lms/grade).
   Guru dapat membuat modul, kuis, dan soal secara MANUAL atau OTOMATIS dengan AI (Puter AI).
   Mode masuk siswa (NISN otomatis / NISN + tanggal lahir) diatur guru di tab Pengaturan. */
(function(){
  'use strict';
  if (window.__GS_ELEARNING__) return;
  window.__GS_ELEARNING__ = true;

  /* Basis API E-Learning: coba domain utama, lalu origin aplikasi (bila berbeda)
     sebagai cadangan agar simpan tidak gagal hanya karena CORS/origin. */
  var LMS_BASES=['https://guru-smart-ai.web.id/api/lms'];
  try{
    var locOrigin=String(location.origin||'');
    if(/^https?:/.test(locOrigin)&&locOrigin!=='https://guru-smart-ai.web.id'&&LMS_BASES.indexOf(locOrigin+'/api/lms')<0)LMS_BASES.push(locOrigin+'/api/lms');
  }catch(e){}
  var LMS_API=LMS_BASES[0];
  var LS_DRAFT='gs_el_draft_v1';        /* draft guru (lokal, PER AKUN login aplikasi) */
  var LS_SESI='gs_el_siswa_sesi_v1';    /* sesi siswa terakhir */
  var LS_CERT='gs_el_siswa_certs_v1';   /* sertifikat siswa per kode sekolah + NISN */
  var LS_SLUG='gs_el_siswa_sekolah_v1'; /* kode sekolah terakhir yang dipakai siswa di perangkat ini */
  var LS_PUB='gs_el_pub_cache_v1';     /* v-kilat1: cache config portal per sekolah — home siswa tampil SEKETIKA */
  var EL_SCHOOL_CODE='';               /* OPSIONAL: kode sekolah bawaan (contoh: 'smp-nusantara'). Kosongkan bila sekolah lebih dari satu. */
  var CERT_FALLBACK_LOGO='assets/logo-guru-smart-ai.png'; /* logo cadangan bila sekolah belum memasang logo */
  var VER='gs20261229dob1';

  /* ============ util ============ */
  function $(id){return document.getElementById(id);}
  function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function trim(v){return String(v==null?'':v).trim();}
  /* Identitas akun yang sedang login ke aplikasi (id + email) dari sesi Supabase;
     cadangan window.currentUser. Dipakai agar data E-Learning (draft lokal,
     config server, sertifikat siswa) mengikuti akun masing-masing yang login. */
  function authFrom(s){
    var cu=window.currentUser||{};
    var um=cu.user_metadata||{};
    var uid=String((s&&s.user&&s.user.id)||(cu.id)||'');
    var email=String((s&&s.user&&s.user.email)||(cu.email)||um.email||'');
    return {uid:uid,email:email};
  }
  function getAuth(){
    var fb=authFrom(null);fb.token='';
    if(!(window.sb&&sb.auth&&sb.auth.getSession))return Promise.resolve(fb);
    return sb.auth.getSession().then(function(r){
      var s=r&&r.data&&r.data.session;
      if(!s||!s.access_token)return fb;
      var a=authFrom(s);a.token=s.access_token;
      var msLeft=(s.expires_at||0)*1000-Date.now();
      if(msLeft>60000)return a;
      return sb.auth.refreshSession().then(function(rr){
        var ns=rr&&rr.data&&rr.data.session;
        if(!(ns&&ns.access_token))return a;
        var a2=authFrom(ns);a2.token=ns.access_token;return a2;
      }).catch(function(){return a;});
    }).catch(function(){return fb;});
  }
  function getValidToken(){return getAuth().then(function(a){return a.token||'';});}
  function netErr(e){return e&&((e.name==='TypeError')||(e.name==='GelTimeout')||/Failed to fetch|NetworkError|network|waktu habis/i.test(String(e.message||'')));}
  /* v-kilat1: jangan biarkan fetch menggantung selamanya — maksimal 12 detik */
  function gelTimeout(ms,p){
    return Promise.race([p,new Promise(function(_,rej){setTimeout(function(){var e=new Error('Tidak dapat menghubungi server E-Learning (waktu tunggu habis). Periksa koneksi internet Anda.');e.name='GelTimeout';rej(e);},ms);})]);
  }
  function apiReq(path,opts){
    var i=0;
    function attempt(){
      LMS_API=LMS_BASES[i];
      return gelTimeout(12000,fetch(LMS_API+path,opts)).then(function(r){
        return r.text().then(function(t){
          var j=null;try{j=JSON.parse(t);}catch(_){j=null;}
          if(j==null){
            if(r.status===404||r.status===405)throw new Error('Worker belum memiliki endpoint E-Learning (HTTP '+r.status+'). Deploy ulang berkas worker terbaru (src/index.js), lalu coba lagi.');
            throw new Error('Server merespons tidak valid (HTTP '+r.status+'). Bila berlanjut, deploy ulang Cloudflare Worker terbaru.');
          }
          j.__status=r.status;return j;
        });
      }).catch(function(e){
        if(netErr(e)&&i+1<LMS_BASES.length){i++;return attempt();}
        if(netErr(e))throw new Error('Tidak dapat menghubungi server E-Learning. Periksa koneksi internet; jika tetap gagal, deploy ulang Cloudflare Worker terbaru.');
        throw e;
      });
    }
    return attempt();
  }
  function apiGet(path,token){
    return apiReq(path,{method:'GET',mode:'cors',cache:'no-store',headers:token?{'Authorization':'Bearer '+token}:{}},true);
  }
  function apiPost(path,body,token){
    return apiReq(path,{method:'POST',mode:'cors',cache:'no-store',headers:Object.assign({'Content-Type':'application/json'},token?{'Authorization':'Bearer '+token}:{}),body:JSON.stringify(body||{})});
  }
  function fail(j){throw new Error((j&&j.error)||('Permintaan gagal (HTTP '+((j&&j.__status)||0)+').'));}
  var BULAN=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
  var HARI=['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
  function dateID(v){
    var d=v?new Date(v):new Date();
    if(isNaN(d.getTime()))d=new Date();
    return HARI[d.getDay()]+', '+d.getDate()+' '+BULAN[d.getMonth()]+' '+d.getFullYear();
  }
  function slugify(name){
    var s=String(name||'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,60);
    while(s.length&&/-$/.test(s))s=s.slice(0,-1);
    if(s.length<3)s=s||'sekolah';
    return s;
  }
  function copyText(t,okMsg){
    function legacy(){try{var ta=document.createElement('textarea');ta.value=t;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();document.execCommand('copy');ta.remove();if(okMsg)alert(okMsg);}catch(e){prompt('Salin tautan berikut:',t);}}
    if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(function(){if(okMsg)alert(okMsg);},legacy);}else legacy();
  }

  /* ============ gaya (CSS mandiri, prefiks gel-) ============ */
  (function injectStyle(){
    var css=''
    +'.gel-ov{position:fixed;inset:0;z-index:99990;background:linear-gradient(160deg,#eef4ff,#e4ecfa 55%,#f6f8ff);overflow:auto;font-family:system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif;color:#17233c}'
    +'.gel-ov,.gel-ov *{box-sizing:border-box}'
    /* v-akses2: MODE EMBED — portal siswa di dalam panel konten aplikasi (sidebar terlihat) */
    +'.gel-ov.gel-embed{position:relative!important;inset:auto!important;z-index:1!important;min-height:100%;border-radius:22px;border:1px solid #cfdeef;overflow:visible}'
    +'.gel-ov.gel-embed:before{display:none!important}'
    +'.gel-ov.gel-embed .gel-close{position:absolute!important;top:10px!important;right:12px!important;z-index:5}'
    +'.gel-wrap{max-width:980px;margin:0 auto;padding:18px 14px 60px}'
    +'.gel-top{display:flex;align-items:center;gap:12px;padding:12px 4px 18px}'
    +'.gel-back{border:1px solid #c8d8ef;background:#fff;border-radius:12px;padding:9px 14px;font-weight:800;font-size:13px;color:#14417b;cursor:pointer}'
    +'.gel-back:hover{background:#f0f6ff}'
    +'.gel-title{font-size:20px;font-weight:900;color:#123a6d;margin:0}'
    +'.gel-sub{font-size:12px;color:#5f7396;margin-top:2px}'
    +'.gel-card{background:linear-gradient(180deg,#f3f7fd,#f9fbfe);border:1px solid #cfdeef;border-radius:18px;padding:18px;margin:0 0 16px;box-shadow:0 10px 26px -18px rgba(23,58,110,.35)}'
    +'.gel-h{font-size:15px;font-weight:900;color:#143a67;margin:0 0 4px}'
    +'.gel-note{font-size:12px;color:#647795;line-height:1.55;margin:2px 0 10px}'
    +'.gel-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}'
    +'.gel-field{display:block;margin:10px 0}'
    +'.gel-field>span{display:block;font-size:11.5px;font-weight:800;color:#3c5680;margin-bottom:5px}'
    +'.gel-field input,.gel-field select,.gel-field textarea{width:100%;padding:10px 12px;border:1px solid #c9d7ec;border-radius:11px;background:#f7fafd;font:inherit;font-size:13.5px;color:#17233c;outline:none}'
    +'.gel-field textarea{min-height:88px;resize:vertical;line-height:1.5}'
    +'.gel-field input:focus,.gel-field select:focus,.gel-field textarea:focus{border-color:#2f7cd6;background:#fff;box-shadow:0 0 0 3px rgba(47,124,214,.12)}'
    +'.gel-wide{grid-column:1/-1}'
    +'.gel-btn{display:inline-flex;align-items:center;gap:7px;border:1px solid #c3d4ec;background:#fff;color:#1c4a86;border-radius:12px;padding:10px 16px;font-weight:800;font-size:13px;cursor:pointer}'
    +'.gel-btn:hover{background:#f2f7ff}'
    +'.gel-btn.pri{background:linear-gradient(135deg,#2f7cd6,#1c56ad);border-color:transparent;color:#fff;box-shadow:0 8px 18px -8px rgba(28,86,173,.55)}'
    +'.gel-btn.pri:hover{filter:brightness(1.05)}'
    +'.gel-btn.grn{background:linear-gradient(135deg,#23b57f,#0f8a5f);border-color:transparent;color:#fff}'
    +'.gel-btn.dgr{background:#fff;color:#b3373a;border-color:#eec3c5}'
    +'.gel-btn.sm{padding:7px 11px;font-size:12px;border-radius:10px}'
    +'.gel-row{display:flex;flex-wrap:wrap;gap:9px;align-items:center}'
    +'.gel-chip{display:inline-block;padding:4px 11px;border-radius:999px;font-size:11px;font-weight:800;border:1px solid #cbd9ee;background:#f2f7ff;color:#255a9e}'
    +'.gel-chip.on{background:#e7f8ef;border-color:#9fdcbd;color:#0c7a4d}'
    +'.gel-chip.off{background:#fdf1f1;border-color:#efb9bb;color:#a6393c}'
    +'.gel-chip.gold{background:#fff7e3;border-color:#ecd394;color:#8a6100}'
    +'.gel-mod{border:1px solid #dbe6f4;border-radius:14px;padding:14px;margin:12px 0;background:#fbfdff}'
    +'.gel-mod-h{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px}'
    +'.gel-mod-h b{font-size:13.5px;color:#143a67}'
    +'.gel-q{border:1px dashed #c5d5ec;border-radius:12px;padding:12px;margin:10px 0;background:#fff}'
    +'.gel-opt{display:flex;gap:8px;align-items:center;margin:5px 0}'
    +'.gel-opt input[type=text]{flex:1;padding:8px 10px;border:1px solid #c9d7ec;border-radius:9px;font:inherit;font-size:13px;background:#f7fafd}'
    +'.gel-opt input[type=radio]{transform:scale(1.15)}'
    +'.gel-lbl{font-size:12.5px;font-weight:800;color:#3c5680}'
    +'.gel-tbl{width:100%;border-collapse:collapse;font-size:12.5px;margin-top:8px}'
    +'.gel-tbl th{background:#eef4fb;color:#1c4a86;text-align:left;padding:8px 9px;border:1px solid #dbe6f4;font-size:11px;letter-spacing:.3px}'
    +'.gel-tbl td{padding:8px 9px;border:1px solid #e2eaf5;color:#22334f}'
    +'.gel-stat{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:6px 0 12px}'
    +'.gel-stat>div{background:#f4f8fd;border:1px solid #dbe6f4;border-radius:13px;padding:12px;text-align:center}'
    +'.gel-stat b{display:block;font-size:21px;color:#143a67}'
    +'.gel-stat span{font-size:10.5px;color:#647795;font-weight:700}'
    +'.gel-msg{font-size:12.5px;font-weight:700;margin-top:10px;min-height:18px}'
    +'.gel-msg.err{color:#b3373a}.gel-msg.ok{color:#0c7a4d}'
    +'.gel-login{max-width:430px;margin:6vh auto 0}'
    +'.gel-logo{width:84px;height:84px;border-radius:22px;object-fit:contain;background:#fff;padding:8px;box-shadow:0 10px 24px -12px rgba(23,58,110,.4);display:block;margin:0 auto 12px}'
    +'.gel-center{text-align:center}'
    +'.gel-materi{background:#f6f9fe;border:1px solid #dbe6f4;border-radius:13px;padding:14px 16px;font-size:14px;line-height:1.7;color:#21324f;white-space:pre-wrap;word-break:break-word;max-height:420px;overflow:auto}'
    +'.gel-mod-card{background:#fff;border:1px solid #dbe6f4;border-radius:16px;padding:16px;margin:10px 0;box-shadow:0 10px 24px -18px rgba(23,58,110,.4)}'
    +'.gel-mod-card h3{margin:0 0 4px;font-size:15.5px;color:#143a67}'
    +'.gel-dots{display:flex;gap:6px;flex-wrap:wrap;margin:10px 0}'
    +'.gel-dot{width:26px;height:6px;border-radius:4px;background:#c9d7ec}'
    +'.gel-dot.on{background:#2f7cd6}'
    +'.gel-soal{border:1px solid #dbe6f4;border-radius:14px;padding:14px;margin:12px 0;background:#fbfdff}'
    +'.gel-soal b{display:block;margin-bottom:8px;font-size:13.5px;color:#1d3355}'
    +'.gel-optlabel{display:flex;gap:9px;align-items:flex-start;padding:9px 11px;border:1px solid #dbe6f4;border-radius:11px;margin:6px 0;background:#fff;cursor:pointer;font-size:13.5px}'
    +'.gel-optlabel:hover{border-color:#2f7cd6;background:#f4f9ff}'
    +'.gel-certbox{border:1px solid #dbe6f4;border-radius:16px;padding:16px;text-align:center;background:#fff}'
    +'.gel-certmodal{max-width:min(980px,96vw);width:100%;overflow:auto}'
    +'.gel-certmodal .gel-statmodal-h{position:sticky;top:0;background:#fff;z-index:2}'
    +'.gel-certbox img{max-width:100%;height:auto;border:1px solid #e2eaf5;border-radius:12px;box-shadow:0 12px 30px -18px rgba(23,58,110,.45)}'
    +'.gel-status{position:fixed;left:50%;bottom:18px;transform:translateX(-50%);background:#123a6d;color:#fff;font-size:12.5px;font-weight:700;padding:10px 18px;border-radius:999px;box-shadow:0 14px 30px -12px rgba(18,58,109,.7);z-index:99999;display:none;max-width:90vw;text-align:center}'
    +'.gel-kbd{font-family:ui-monospace,Consolas,monospace;background:#eef4fb;border:1px solid #c9d7ec;border-radius:7px;padding:2px 7px;font-size:12px;color:#1c4a86}'
    +'.gel-close{position:fixed;top:12px;right:14px;z-index:99995;width:42px;height:42px;border-radius:50%;border:1px solid #c8d8ef;background:#fff;color:#14417b;font-size:16px;font-weight:900;cursor:pointer;box-shadow:0 10px 24px -12px rgba(18,58,109,.55)}'
    +'.gel-close:hover{background:#f0f6ff;transform:rotate(90deg)}'
    +'.gel-inner{min-height:100%}'
    +'.gel-link{color:#1c56ad;font-weight:800;text-decoration:none}'
    +'.gel-link:hover{text-decoration:underline}'
    +'.gel-btn.ai{background:linear-gradient(115deg,#6d28d9,#a855f7);color:#fff;border-color:#a855f7}'
    +'.gel-btn.ai:disabled{opacity:.65;cursor:progress}'
    +'@keyframes gelFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}}'
    +'.gel-ghead{position:relative;overflow:hidden;background:linear-gradient(120deg,#0b2a5b 0%,#1d4ed8 38%,#7c3aed 72%,#db2777 100%);border-color:rgba(255,255,255,.22);box-shadow:0 22px 48px -28px rgba(11,42,91,.6)}'
    +'.gel-ghead:before{content:"";position:absolute;width:240px;height:240px;border-radius:50%;background:rgba(255,255,255,.12);top:-120px;right:80px;animation:gelFloat 10s ease-in-out infinite}'
    +'.gel-ghead:after{content:"";position:absolute;width:160px;height:160px;border-radius:50%;background:rgba(255,255,255,.1);bottom:-80px;right:-30px;animation:gelFloat 13s ease-in-out infinite reverse}'
    +'.gel-ghead>*{position:relative;z-index:1}'
    +'.gel-ghead h1{color:#fff;text-shadow:0 2px 14px rgba(0,0,0,.18)}'
    +'.gel-ghead p{color:#e4edff}'
    +'.gel-ghead .gel-note{color:#dbeafe}'
    +'.gel-ghead .gel-kbd{background:rgba(255,255,255,.16);border-color:rgba(255,255,255,.3);color:#fff}'
    +'.gel-ghead .gel-btn{background:rgba(255,255,255,.94);border-color:rgba(255,255,255,.45);color:#143a67}'
    +'.gel-ghead .gel-chip{background:rgba(255,255,255,.18);border-color:rgba(255,255,255,.35);color:#fff}'
    +'.gel-ghead .gel-chip.on{background:rgba(16,185,129,.38);border-color:rgba(110,231,183,.75);color:#ecfdf5}'
    +'.gel-ghead .gel-chip.off{background:rgba(252,165,165,.22);border-color:rgba(252,165,165,.45);color:#fee2e2}'
    +'.gel-hero:before{animation:gelFloat 9s ease-in-out infinite}'
    +'.gel-hero:after{animation:gelFloat 12s ease-in-out infinite reverse}'
    +'.gel-auth-brand:before{animation:gelFloat 10s ease-in-out infinite}'
    +'.gel-dashhead{position:relative;overflow:hidden;border-radius:22px;padding:22px 24px;background:linear-gradient(120deg,#0b2a5b 0%,#1d4ed8 42%,#7c3aed 75%,#db2777 100%);color:#fff;margin-bottom:14px;box-shadow:0 20px 44px -28px rgba(11,42,91,.6)}'
    +'.gel-dashhead:before{content:"";position:absolute;width:220px;height:220px;border-radius:50%;background:rgba(255,255,255,.12);top:-110px;right:60px;animation:gelFloat 10s ease-in-out infinite}'
    +'.gel-dashhead:after{content:"";position:absolute;width:150px;height:150px;border-radius:50%;background:rgba(255,255,255,.09);bottom:-70px;left:38%;animation:gelFloat 13s ease-in-out infinite reverse}'
    +'.gel-dashhead>*{position:relative;z-index:1}'
    +'.gel-dashhead h2{margin:5px 0 4px;font-size:22px;font-weight:900;color:#fff;letter-spacing:-.3px}'
    +'.gel-dashhead p{margin:0;font-size:11.5px;line-height:1.55;color:#dbeafe;max-width:620px}'
    +'.gel-dashhead .gel-eyebrow{color:#bfdbfe}'
    +'.gel-dashhead .gel-btn{background:rgba(255,255,255,.94);border-color:rgba(255,255,255,.45);color:#143a67}'
    +'.gel-sharetop{position:relative;overflow:hidden;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:12px 16px;border-radius:18px;background:linear-gradient(100deg,#eff6ff,#f5f3ff,#fff1f2);border:1px solid #dfe8f7;margin-bottom:12px;box-shadow:0 14px 30px -26px rgba(11,42,91,.45)}'
    +'.gel-sharetop:before{content:"";position:absolute;width:140px;height:140px;border-radius:50%;background:rgba(124,58,237,.08);right:60px;top:-70px;animation:gelFloat 10s ease-in-out infinite}'
    +'.gel-sharetop>*{position:relative;z-index:1}'
    +'.gel-sharetop-main{display:flex;align-items:center;gap:10px;flex:1;min-width:0}'
    +'.gel-sharetop-ico{width:38px;height:38px;border-radius:12px;background:linear-gradient(135deg,#2563eb,#7c3aed);color:#fff;display:grid;place-items:center;flex:0 0 auto;box-shadow:0 8px 18px -8px rgba(124,58,237,.6)}'
    +'.gel-sharetop-ico svg{width:20px;height:20px}'
    +'.gel-sharetop-txt{min-width:0}'
    +'.gel-sharetop-txt b{display:block;font-size:12.5px;color:#0b2a5b}'
    +'.gel-sharetop-txt span{display:block;font-size:10px;color:#63779a;font-family:ui-monospace,Consolas,monospace;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    +'.gel-sharetop .gel-row{flex-wrap:nowrap}'
    +'.gel-sethead{position:relative;overflow:hidden;border-radius:22px;padding:20px 22px;background:linear-gradient(120deg,#0b2a5b 0%,#1d4ed8 42%,#7c3aed 75%,#db2777 100%);color:#fff;margin-bottom:12px;box-shadow:0 20px 44px -28px rgba(11,42,91,.6)}'
    +'.gel-sethead:before{content:"";position:absolute;width:220px;height:220px;border-radius:50%;background:rgba(255,255,255,.12);top:-110px;right:60px;animation:gelFloat 10s ease-in-out infinite}'
    +'.gel-sethead:after{content:"";position:absolute;width:150px;height:150px;border-radius:50%;background:rgba(255,255,255,.09);bottom:-70px;left:38%;animation:gelFloat 13s ease-in-out infinite reverse}'
    +'.gel-sethead>*{position:relative;z-index:1}'
    +'.gel-sethead h2{margin:5px 0 4px;font-size:22px;font-weight:900;color:#fff;letter-spacing:-.3px}'
    +'.gel-sethead p{margin:0;font-size:11.5px;line-height:1.55;color:#dbeafe;max-width:620px}'
    +'.gel-sethead .gel-eyebrow{color:#bfdbfe}'
    +'.gel-sethead .gel-btn{background:rgba(255,255,255,.94);border-color:rgba(255,255,255,.45);color:#143a67}'
    +'.gel-sethead .gel-chip{background:rgba(255,255,255,.18);border-color:rgba(255,255,255,.35);color:#fff}'
    +'.gel-sethead .gel-chip.on{background:rgba(16,185,129,.38);border-color:rgba(110,231,183,.75);color:#ecfdf5}'
    +'.gel-sethead .gel-chip.off{background:rgba(252,165,165,.25);border-color:rgba(252,165,165,.5);color:#fee2e2}'
    +'.gel-setgrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}'
    +'.gel-setcard{position:relative;overflow:hidden;background:#f3f7fd;border:1px solid #cfdeef;border-radius:18px;box-shadow:0 14px 30px -20px rgba(11,42,91,.35)}'
    +'.gel-setcard:before{content:"";position:absolute;left:0;right:0;top:0;height:4px;background:#dbe6f4}'
    +'.gel-setcard.c1{background:linear-gradient(180deg,#eaf1ff,#f5f8ff);border-color:#b9cff5}'
    +'.gel-setcard.c2{background:linear-gradient(180deg,#e6f8f1,#f3fbf8);border-color:#b3e3d3}'
    +'.gel-setcard.c3{background:linear-gradient(180deg,#f1ebff,#f8f5ff);border-color:#d3c3f5}'
    +'.gel-setcard.c4{background:linear-gradient(180deg,#fff3df,#fff9ef);border-color:#f3d5a3}'
    +'.gel-setcard.c5{background:linear-gradient(180deg,#ffeaf1,#fff5f8);border-color:#f5bdd0}'
    +'.gel-setcard.c1:before{background:linear-gradient(90deg,#2563eb,#60a5fa)}'
    +'.gel-setcard.c2:before{background:linear-gradient(90deg,#059669,#34d399)}'
    +'.gel-setcard.c3:before{background:linear-gradient(90deg,#7c3aed,#a78bfa)}'
    +'.gel-setcard.c4:before{background:linear-gradient(90deg,#d97706,#fbbf24)}'
    +'.gel-setcard.c5:before{background:linear-gradient(90deg,#db2777,#fb7185)}'
    +'.gel-setcard-h{display:flex;align-items:center;gap:12px;padding:13px 14px;background:linear-gradient(90deg,#e3edfb,#eef4fc);border-bottom:1px solid #d5e2f2}'
    +'.gel-setcard.c2 .gel-setcard-h{background:linear-gradient(90deg,#d3f2e6,#e9f8f1);border-bottom-color:#c4e8da}'
    +'.gel-setcard.c3 .gel-setcard-h{background:linear-gradient(90deg,#e7ddfb,#f2ecfd);border-bottom-color:#dbccf6}'
    +'.gel-setcard.c4 .gel-setcard-h{background:linear-gradient(90deg,#ffe6c2,#fff1dd);border-bottom-color:#f6ddb8}'
    +'.gel-setcard.c5 .gel-setcard-h{background:linear-gradient(90deg,#ffdbe7,#ffeaf2);border-bottom-color:#f8cdda}'
    +'.gel-setcard .gel-setcard-h span.gel-seticon{margin:0;width:44px;height:44px;border-radius:13px;display:grid;place-items:center;font-size:20px;line-height:1;font-weight:900;color:#fff;flex:0 0 auto;letter-spacing:-.5px;text-shadow:0 1px 3px rgba(0,0,0,.3);box-shadow:0 8px 16px -8px rgba(11,42,91,.5)}'
    +'.gel-setcard.c1 .gel-seticon{background:linear-gradient(135deg,#2563eb,#60a5fa)}'
    +'.gel-setcard.c2 .gel-seticon{background:linear-gradient(135deg,#059669,#34d399)}'
    +'.gel-setcard.c3 .gel-seticon{background:linear-gradient(135deg,#7c3aed,#a78bfa)}'
    +'.gel-setcard.c4 .gel-seticon{background:linear-gradient(135deg,#d97706,#fbbf24)}'
    +'.gel-setcard.c5 .gel-seticon{background:linear-gradient(135deg,#db2777,#fb7185)}'
    +'.gel-setcard-h b{display:block;font-size:13px;color:#0b2a5b}'
    +'.gel-setcard-h span{display:block;margin-top:2px;font-size:10px;color:#63779a;font-weight:700}'
    +'.gel-setbody{padding:14px}'
    +'.gel-setcard .gel-grid{grid-template-columns:1fr}'
    +'.gel-setnote{background:#f8fbff;border:1px dashed #dbe6f4;border-radius:12px;padding:10px 12px;font-size:10.5px;color:#5d7397;line-height:1.55;margin-top:10px}'
    +'.gel-sharebox{background:#f8fbff;border:1px dashed #cfe0f5;border-radius:13px;padding:10px 12px}'
    +'.gel-sharebox .gel-kbd{display:block;margin-bottom:8px;white-space:normal;overflow-wrap:anywhere;word-break:break-all;line-height:1.5}'
    +'.gel-setactions{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:12px}'
    +'.gel-dashcard{display:block}'
    +'.gel-statgrid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px;margin-bottom:12px}'
    +'.gel-statcard{position:relative;overflow:hidden;display:flex;flex-direction:column;align-items:flex-start;text-align:left;gap:2px;min-height:138px;padding:14px;border:0;border-radius:18px;color:#fff;cursor:pointer;box-shadow:0 16px 30px -20px rgba(11,42,91,.55);transition:transform .2s,box-shadow .2s}'
    +'.gel-statcard:before{content:"";position:absolute;width:110px;height:110px;border-radius:50%;background:rgba(255,255,255,.14);right:-38px;bottom:-38px}'
    +'.gel-statcard:hover{transform:translateY(-3px);box-shadow:0 22px 40px -22px rgba(11,42,91,.6)}'
    +'.gel-statcard.c1{background:linear-gradient(135deg,#1d4ed8,#60a5fa)}'
    +'.gel-statcard.c2{background:linear-gradient(135deg,#047857,#34d399)}'
    +'.gel-statcard.c3{background:linear-gradient(135deg,#6d28d9,#a78bfa)}'
    +'.gel-statcard.c4{background:linear-gradient(135deg,#0e7490,#22d3ee)}'
    +'.gel-statcard.c5{background:linear-gradient(135deg,#be123c,#fb7185)}'
    +'.gel-staticon{width:34px;height:34px;border-radius:10px;background:rgba(255,255,255,.2);border:1px solid rgba(255,255,255,.28);display:grid;place-items:center;flex:0 0 auto}'
    +'.gel-staticon svg{width:19px;height:19px}'
    +'.gel-statnum{font-size:30px;line-height:1;font-weight:900;margin-top:8px;letter-spacing:-.6px}'
    +'.gel-statlabel{font-size:11.5px;font-weight:900;margin-top:4px;line-height:1.2}'
    +'.gel-statsub{font-size:9.5px;font-weight:700;color:rgba(255,255,255,.8);line-height:1.25}'
    +'.gel-statarw{position:absolute;right:12px;top:12px;font-size:14px;font-weight:900;color:rgba(255,255,255,.75)}'
    +'.gel-dashgrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}'
    +'.gel-chartcard,.gel-tablecard{background:linear-gradient(180deg,#f3f7fd,#f9fbfe);border:1px solid #cfdeef;border-radius:18px;padding:16px;box-shadow:0 14px 30px -26px rgba(11,42,91,.45)}'
    +'.gel-cardhead{display:flex;align-items:flex-start;justify-content:space-between;gap:8px;margin-bottom:8px}'
    +'.gel-cardhead h3{margin:2px 0 0;font-size:14px;font-weight:900;color:var(--gel-navy)}'
    +'.gel-cardhead .gel-eyebrow{color:#2563eb}'
    +'.gel-modbar{padding:8px 0;border-bottom:1px dashed #dbe6f4}'
    +'.gel-modbar:last-child{border-bottom:0;padding-bottom:0}'
    +'.gel-modbar b{font-size:12px;color:#1d3355}'
    +'.gel-modbar .gel-row span{font-size:10px;color:#63779a;font-weight:800}'
    +'.gel-modbar .gel-mbar{margin:5px 0 3px}'
    +'.gel-recentrow{display:flex;align-items:center;gap:9px;padding:7px 0;border-bottom:1px dashed #dbe6f4}'
    +'.gel-recentrow:last-child{border-bottom:0}'
    +'.gel-recentmeta{flex:1;min-width:0}'
    +'.gel-recentmeta b{display:block;font-size:12px;color:#1d3355;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    +'.gel-recentmeta span{display:block;font-size:9.5px;color:#63779a;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    +'.gel-scorechip{width:30px;height:30px;border-radius:9px;display:grid;place-items:center;font-size:11px;font-weight:900;flex:0 0 auto}'
    +'.gel-scorechip.ok{background:#e7f8ef;color:#0c7a4d;border:1px solid #9fdcbd}'
    +'.gel-scorechip.no{background:#fdf1f1;color:#a6393c;border:1px solid #efb9bb}'
    +'.gel-tablecard{margin-top:12px;overflow-x:auto}'
    +'.gel-datatable{font-size:11.5px;min-width:520px}'
    +'.gel-datatable th{background:#f4f8fd}'
    +'.gel-datatable td,.gel-datatable th{padding:7px 8px}'
    +'.gel-statmodal{max-width:780px!important}'
    +'.gel-statmodal-h{display:flex;align-items:flex-start;justify-content:space-between;gap:10px}'
    +'.gel-statmodal-h h3{margin:2px 0 4px;font-size:20px;color:var(--gel-navy)}'
    +'.gel-statmodal-h p{margin:0;font-size:11.5px;line-height:1.5;color:#63779a}'
    +'.gel-iconbtn{width:36px;height:36px;border-radius:10px;border:1px solid #dbe6f4;background:#fff;color:#52698f;font-size:18px;font-weight:900;cursor:pointer;flex:0 0 auto}'
    +'.gel-iconbtn:hover{background:#f4f9ff;color:#1d4ed8}'
    +'.gel-statmodal-tools{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:12px 0 8px}'
    +'.gel-statmodal-tools input{flex:1;min-width:180px;border:1px solid #cfdcec;border-radius:10px;padding:9px 11px;font:inherit;font-size:12px;background:#f8fbff}'
    +'.gel-statmodal-tools span{font-size:10.5px;font-weight:800;color:#63779a}'
    +'.gel-tablewrap{max-height:55vh;overflow:auto;border:1px solid #e0eaf7;border-radius:12px;padding:8px;background:#fff}'
    +'.gel-tablewrap .gel-tbl{margin:0}'
    +'.gel-tablewrap .gel-tbl th{position:sticky;top:0;z-index:2}'
    +'.gel-pal-1 .gel-mcard-top{background:linear-gradient(120deg,#1d4ed8,#60a5fa)}'
    +'.gel-pal-2 .gel-mcard-top{background:linear-gradient(120deg,#0f766e,#2dd4bf)}'
    +'.gel-pal-3 .gel-mcard-top{background:linear-gradient(120deg,#6d28d9,#a78bfa)}'
    +'.gel-pal-4 .gel-mcard-top{background:linear-gradient(120deg,#be123c,#fb7185)}'
    +'.gel-pal-5 .gel-mcard-top{background:linear-gradient(120deg,#b45309,#fbbf24)}'
    +'.gel-pal-1 .gel-mbar span{background:linear-gradient(90deg,#2563eb,#60a5fa)}'
    +'.gel-pal-2 .gel-mbar span{background:linear-gradient(90deg,#0f766e,#2dd4bf)}'
    +'.gel-pal-3 .gel-mbar span{background:linear-gradient(90deg,#6d28d9,#a78bfa)}'
    +'.gel-pal-4 .gel-mbar span{background:linear-gradient(90deg,#be123c,#fb7185)}'
    +'.gel-pal-5 .gel-mbar span{background:linear-gradient(90deg,#b45309,#fbbf24)}'
    +'.gel-modcard{border-left:4px solid transparent}'
    +'.gel-pal-1 .gel-modcard{border-left-color:#2563eb}'
    +'.gel-pal-2 .gel-modcard{border-left-color:#0f766e}'
    +'.gel-pal-3 .gel-modcard{border-left-color:#7c3aed}'
    +'.gel-pal-4 .gel-modcard{border-left-color:#db2777}'
    +'.gel-pal-5 .gel-modcard{border-left-color:#f59e0b}'
    +'.gel-pal-1 .gel-mnum2{background:#dbeafe;color:#1d4ed8}'
    +'.gel-pal-2 .gel-mnum2{background:#ccfbf1;color:#0f766e}'
    +'.gel-pal-3 .gel-mnum2{background:#ede9fe;color:#6d28d9}'
    +'.gel-pal-4 .gel-mnum2{background:#ffe4e6;color:#be123c}'
    +'.gel-pal-5 .gel-mnum2{background:#fef3c7;color:#b45309}'
    +'.gel-gtabs{background:linear-gradient(90deg,#eaf3ff,#f3efff,#fff1f7);border-color:#dfe8f7}'
    /* Tab panel guru: besar, berwarna, jelas terlihat */
    +'.gel-gtabs{gap:10px;padding:8px;border-radius:18px;background:linear-gradient(120deg,#0b2a5b,#1e3a8a);border-color:rgba(255,255,255,.25);box-shadow:0 16px 34px -22px rgba(11,42,91,.7)}'
    +'.gel-gtabs .gel-tabbtn{position:relative;border:2px solid transparent;border-radius:13px;padding:13px 22px;font-size:14.5px;letter-spacing:.2px;color:#fff;transition:transform .15s,box-shadow .15s,filter .15s;white-space:nowrap}'
    +'.gel-gtabs .gel-tabbtn:before{margin-right:8px;font-size:16px;vertical-align:-2px;filter:grayscale(.35);opacity:.9}'
    +'.gel-gtabs .gel-tabbtn:nth-of-type(1){background:linear-gradient(135deg,#2563eb,#3b82f6)}'
    +'.gel-gtabs .gel-tabbtn:nth-of-type(2){background:linear-gradient(135deg,#059669,#10b981)}'
    +'.gel-gtabs .gel-tabbtn:nth-of-type(3){background:linear-gradient(135deg,#7c3aed,#8b5cf6)}'
    +'.gel-gtabs .gel-tabbtn:nth-of-type(1):before{content:"\\1F4DA "}'
    +'.gel-gtabs .gel-tabbtn:nth-of-type(2):before{content:"\\1F4CA "}'
    +'.gel-gtabs .gel-tabbtn:nth-of-type(3):before{content:"\\2699 "}'
    +'.gel-gtabs .gel-tabbtn:hover{color:#fff;filter:brightness(1.12);transform:translateY(-1px)}'
    +'.gel-gtabs .gel-tabbtn.on{color:#fff;border-color:#fff;box-shadow:0 10px 22px -8px rgba(0,0,0,.55),inset 0 -4px 0 rgba(0,0,0,.18);transform:translateY(-3px) scale(1.04);filter:none}'
    +'.gel-gtabs .gel-tabbtn.on:before{filter:none;opacity:1}'
    +'.gel-gtabs .gel-tabbtn.on:hover{color:#fff;filter:none}'
    +'@media(max-width:640px){.gel-gtabs{gap:6px;padding:6px}.gel-gtabs .gel-tabbtn{padding:10px 10px;font-size:12px;border-radius:11px}.gel-gtabs .gel-tabbtn:before{display:none}}'
    +'.gel-chartcard .gel-empty,.gel-tablecard .gel-empty{padding:14px}'
    +'@keyframes gelFade{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:none}}'
    +'@keyframes gelSpin{to{transform:rotate(360deg)}}'
    +':root{--gel-ink:#102a4c;--gel-navy:#0b2a5b;--gel-blue:#2563eb;--gel-gold:#f59e0b;--gel-line:#dbe6f4;--gel-muted:#63779a;--gel-green:#0f9f6e;--gel-red:#dc2626}'
    +'.gel-ov{background:radial-gradient(circle at 12% 4%,rgba(191,219,254,.55) 0,transparent 34%),radial-gradient(circle at 88% 2%,rgba(254,243,199,.55) 0,transparent 26%),linear-gradient(160deg,#f8fbff,#eef5ff 52%,#fbfdff)}'
    +'.gel-ov:before{content:"";position:fixed;inset:0;pointer-events:none;background-image:linear-gradient(rgba(37,99,235,.045) 1px,transparent 1px),linear-gradient(90deg,rgba(37,99,235,.045) 1px,transparent 1px);background-size:38px 38px;mask-image:linear-gradient(180deg,#000,transparent 75%)}'
    +'.gel-shell{position:relative;z-index:1;max-width:1120px;margin:0 auto;padding:16px 18px 90px}'
    +'.gel-appbar{position:sticky;top:10px;z-index:30;display:flex;align-items:center;gap:14px;padding:11px 14px;background:rgba(255,255,255,.86);backdrop-filter:blur(18px) saturate(1.4);border:1px solid #e2ebf7;border-radius:18px;box-shadow:0 14px 34px -22px rgba(11,42,91,.45);margin-bottom:18px}'
    +'.gel-brand{display:flex;align-items:center;gap:10px;flex:1;min-width:0}'
    +'.gel-brand img{width:44px;height:44px;border-radius:13px;object-fit:contain;background:#fff;padding:4px;border:1px solid #e2ebf7;box-shadow:0 8px 18px -10px rgba(11,42,91,.35)}'
    +'.gel-brand-txt{min-width:0}'
    +'.gel-brand-name{display:block;font-size:14.5px;font-weight:900;color:var(--gel-navy);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;letter-spacing:-.2px}'
    +'.gel-brand-sub{display:block;font-size:10.5px;color:var(--gel-muted);font-weight:700;margin-top:1px}'
    +'.gel-user{display:flex;align-items:center;gap:9px}'
    +'.gel-avatar{width:40px;height:40px;border-radius:50%;display:grid;place-items:center;background:linear-gradient(135deg,#dbeafe,#bfdbfe);color:#1d4ed8;font-weight:900;font-size:14px;border:2px solid #fff;box-shadow:0 6px 14px -8px rgba(29,78,216,.55);flex:0 0 auto}'
    +'.gel-avatar.sm{width:34px;height:34px;font-size:12px}'
    +'.gel-user-txt b{display:block;font-size:12.5px;color:var(--gel-ink);line-height:1.2}'
    +'.gel-user-txt span{display:block;font-size:10.5px;color:var(--gel-muted);font-weight:700}'
    +'.gel-logout{border:1px solid #dbe6f4;background:#fff;color:#9a3b3e;border-radius:11px;padding:8px 12px;font-size:11.5px;font-weight:900;cursor:pointer;white-space:nowrap}'
    +'.gel-logout:hover{background:#fdf1f1;border-color:#efc1c3}'
    +'.gel-hero{position:relative;overflow:hidden;border-radius:24px;padding:26px 28px;background:linear-gradient(120deg,#0b2a5b,#1d4ed8 62%,#2563eb);color:#fff;box-shadow:0 26px 54px -30px rgba(13,50,120,.7);margin-bottom:22px}'
    +'.gel-hero:before{content:"";position:absolute;width:260px;height:260px;border-radius:50%;background:rgba(255,255,255,.12);top:-120px;right:-40px}'
    +'.gel-hero:after{content:"";position:absolute;width:180px;height:180px;border-radius:50%;background:rgba(255,255,255,.08);bottom:-90px;left:32%}'
    +'.gel-hero-grid{position:relative;z-index:1;display:grid;grid-template-columns:minmax(0,1.5fr) minmax(150px,.6fr);gap:20px;align-items:center}'
    +'.gel-eyebrow{font-size:9.5px;letter-spacing:2.2px;font-weight:900;text-transform:uppercase;color:#93c5fd}'
    +'.gel-hero h1{margin:7px 0 6px;font-size:27px;line-height:1.16;letter-spacing:-.5px;font-weight:900}'
    +'.gel-hero p{margin:0;font-size:12.5px;line-height:1.6;color:#dbeafe;max-width:540px}'
    +'.gel-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-top:16px;max-width:560px}'
    +'.gel-stat-mini{background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.3);border-radius:15px;padding:14px 12px;backdrop-filter:blur(8px);display:block;text-decoration:none;cursor:pointer;transition:transform .15s,background .15s}'
    +'.gel-stat-mini:hover{background:rgba(255,255,255,.26);transform:translateY(-2px)}'
    +'.gel-stat-mini:focus-visible{outline:3px solid #fbbf24;outline-offset:2px}'
    +'.gel-stat-mini b{display:block;font-size:36px;line-height:1;font-weight:900;color:#fff;text-shadow:0 2px 8px rgba(0,0,0,.25)}'
    +'.gel-stat-mini span{display:block;margin-top:6px;font-size:11px;font-weight:900;color:#fff;text-transform:uppercase;letter-spacing:.5px}'
    +'.gel-ring{--p:0;width:112px;height:112px;border-radius:50%;background:conic-gradient(#fbbf24 calc(var(--p)*1%),rgba(255,255,255,.18) 0);display:grid;place-items:center;justify-self:center;box-shadow:0 0 0 10px rgba(255,255,255,.08)}'
    +'.gel-ring-in{width:80px;height:80px;border-radius:50%;background:#123a7d;display:grid;place-items:center;text-align:center}'
    +'.gel-ring-in b{display:block;font-size:23px;line-height:1;font-weight:900;color:#fff}'
    +'.gel-ring-in span{display:block;font-size:9.5px;font-weight:900;color:#fff;letter-spacing:.6px;margin-top:3px}'
    +'.gel-section-head{display:flex;align-items:flex-end;justify-content:space-between;gap:14px;flex-wrap:wrap;margin:4px 0 12px}'
    +'.gel-section-head h2{margin:0;font-size:19px;font-weight:900;color:var(--gel-navy);letter-spacing:-.3px}'
    +'.gel-section-head p{margin:3px 0 0;font-size:11.5px;color:var(--gel-muted);font-weight:600}'
    +'.gel-filters{display:flex;gap:5px;flex-wrap:wrap}'
    +'.gel-filter{border:1px solid #d7e3f3;background:#fff;color:#52698f;border-radius:999px;padding:6px 12px;font-size:11px;font-weight:900;cursor:pointer}'
    +'.gel-filter:hover{border-color:#93c5fd;background:#f4f9ff;color:#1d4ed8}'
    +'.gel-filter.on{background:#1d4ed8;border-color:#1d4ed8;color:#fff;box-shadow:0 7px 14px -8px rgba(29,78,216,.6)}'
    +'.gel-modgrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}'
    +'.gel-mcard{background:#fff;border:1px solid #e0eaf7;border-radius:20px;overflow:hidden;box-shadow:0 16px 34px -26px rgba(11,42,91,.5);transition:transform .2s,box-shadow .2s,border-color .2s;display:flex;flex-direction:column}'
    +'.gel-mcard:hover{transform:translateY(-3px);box-shadow:0 24px 44px -24px rgba(11,42,91,.55);border-color:#bfd7f5}'
    +'.gel-mcard-top{position:relative;height:74px;background:linear-gradient(120deg,#0b2a5b,#1d4ed8 62%,#3b82f6);overflow:hidden}'
    +'.gel-mcard-top:before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(135deg,transparent 0 18px,rgba(255,255,255,.08) 19px 20px,transparent 21px 38px)}'
    +'.gel-mcard-top:after{content:"";position:absolute;width:120px;height:120px;border-radius:50%;background:rgba(255,255,255,.12);right:-30px;bottom:-50px}'
    +'.gel-mnum{position:absolute;left:16px;bottom:9px;font-size:26px;font-weight:900;color:rgba(255,255,255,.92);letter-spacing:-1px;line-height:1}'
    +'.gel-mnum small{font-size:10px;font-weight:800;letter-spacing:1.5px;color:#bfdbfe;vertical-align:middle;margin-right:4px}'
    +'.gel-mcard-top .gel-badge{position:absolute;right:12px;top:12px;z-index:1;background:rgba(255,255,255,.16);border-color:rgba(255,255,255,.3);color:#fff;backdrop-filter:blur(6px)}'
    +'.gel-mcard-top .gel-badge.done{background:rgba(15,159,110,.35);border-color:rgba(255,255,255,.45);color:#fff}'
    +'.gel-mbody{display:flex;flex-direction:column;flex:1;padding:14px 16px 15px}'
    +'.gel-mbody h3{margin:0 0 5px;font-size:16px;line-height:1.3;font-weight:900;color:var(--gel-navy);letter-spacing:-.2px}'
    +'.gel-mmeta{display:flex;flex-wrap:wrap;gap:5px;align-items:center;font-size:10.5px;font-weight:800;color:#5d7397}'
    +'.gel-mmeta span{white-space:nowrap}'
    +'.gel-mdesc{margin:8px 0 10px;font-size:12px;line-height:1.55;color:#647795;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;min-height:36px}'
    +'.gel-mbar{height:6px;border-radius:999px;background:#e8eff9;overflow:hidden;margin:2px 0 10px}'
    +'.gel-mbar span{display:block;height:100%;border-radius:999px;background:linear-gradient(90deg,#2563eb,#60a5fa)}'
    +'.gel-mfoot{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:auto;flex-wrap:wrap}'
    +'.gel-badge{display:inline-flex;align-items:center;gap:4px;padding:4px 9px;border-radius:999px;font-size:9.5px;font-weight:900;letter-spacing:.3px;border:1px solid #dbe6f4;background:#f4f8fd;color:#5d7397;white-space:nowrap}'
    +'.gel-badge.done{background:#e7f8ef;border-color:#9fdcbd;color:#0c7a4d}'
    +'.gel-badge.gold{background:#fff7e3;border-color:#ecd394;color:#8a6100}'
    +'.gel-empty{background:#fff;border:1px dashed #c9d9ef;border-radius:20px;padding:38px 24px;text-align:center;color:#647795}'
    +'.gel-empty b{display:block;color:var(--gel-navy);font-size:15px;margin-bottom:5px}'
    +'.gel-empty p{margin:0;font-size:12px;line-height:1.6}'
    +'.gel-auth-card{max-width:980px;margin:4vh auto 0;display:grid;grid-template-columns:1.02fr .98fr;min-height:570px;background:#fff;border:1px solid #e0eaf7;border-radius:28px;overflow:hidden;box-shadow:0 30px 70px -34px rgba(11,42,91,.55)}'
    +'.gel-auth-brand{position:relative;overflow:hidden;padding:36px 34px;background:linear-gradient(150deg,#0b2a5b,#1d4ed8 62%,#2563eb);color:#fff;display:flex;flex-direction:column;justify-content:space-between}'
    +'.gel-auth-brand:before{content:"";position:absolute;width:300px;height:300px;border-radius:50%;background:rgba(255,255,255,.1);top:-120px;right:-90px}'
    +'.gel-auth-brand:after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(135deg,transparent 0 22px,rgba(255,255,255,.05) 23px 24px,transparent 25px 48px);mask-image:linear-gradient(180deg,#000,transparent 80%)}'
    +'.gel-auth-brand>*{position:relative;z-index:1}'
    +'.gel-auth-logo{width:58px;height:58px;border-radius:16px;background:#fff;padding:6px;display:grid;place-items:center;box-shadow:0 12px 26px -12px rgba(0,0,0,.45)}'
    +'.gel-auth-logo img{width:100%;height:100%;object-fit:contain}'
    +'.gel-auth-brand h1{margin:18px 0 8px;font-size:29px;line-height:1.15;letter-spacing:-.6px;font-weight:900}'
    +'.gel-auth-brand p{margin:0;font-size:12.5px;line-height:1.65;color:#dbeafe}'
    +'.gel-auth-steps{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:26px}'
    +'.gel-auth-steps div{background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.16);border-radius:12px;padding:9px 8px;text-align:center}'
    +'.gel-auth-steps b{display:block;font-size:17px;font-weight:900;color:#fbbf24;line-height:1}'
    +'.gel-auth-steps span{display:block;margin-top:4px;font-size:9px;font-weight:800;color:#dbeafe;line-height:1.3}'
    +'.gel-auth-feats{display:grid;gap:9px;margin-top:26px}'
    +'.gel-filebtn{display:inline-flex;align-items:center;justify-content:center;border:1px solid #c3d4ec;background:#fff;color:#1c4a86;border-radius:11px;padding:9px 14px;font-weight:800;font-size:12px;cursor:pointer;overflow:hidden;position:relative}'
    +'.gel-filebtn:hover{background:#f2f7ff;border-color:#93c5fd}'
    +'.gel-filebtn input{position:absolute;inset:0;opacity:0;cursor:pointer}'
    +'.gel-auth-feats div{display:flex;gap:10px;align-items:center;font-size:12px;font-weight:700;color:#eaf2ff}'
    +'.gel-auth-feats b{width:28px;height:28px;border-radius:9px;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.22);display:grid;place-items:center;font-size:10px;color:#fbbf24;flex:0 0 auto}'
    +'.gel-auth-form{padding:34px;display:flex;flex-direction:column;justify-content:center}'
    +'.gel-auth-head h2{margin:6px 0 4px;font-size:22px;letter-spacing:-.3px;color:var(--gel-navy);font-weight:900}'
    +'.gel-auth-head p{margin:0 0 14px;font-size:12px;line-height:1.6;color:var(--gel-muted)}'
    +'.gel-input-wrap{position:relative}'
    +'.gel-input-wrap input{padding-left:40px;height:46px}'
    +'.gel-input-ico{position:absolute;left:13px;top:50%;transform:translateY(-50%);width:16px;height:16px;color:#7b90ad;pointer-events:none;display:grid;place-items:center;font-weight:900;font-size:13px}'
    +'.gel-auth-form .gel-field>span{font-size:11px;letter-spacing:.2px}'
    +'.gel-auth-form .gel-field input{font-size:14px}'
    +'.gel-lookup-box{min-height:2px;margin:8px 0 2px}'
    +'.gel-lookup-card{display:flex;gap:10px;align-items:center;padding:10px 12px;border:1px solid #b7e4cd;border-radius:13px;background:#f2fcf6;animation:gelFade .25s ease-out}'
    +'.gel-lookup-card.load{border-color:#cfe0f5;background:#f5f9ff}'
    +'.gel-lookup-card.err{border-color:#efc1c3;background:#fdf3f3}'
    +'.gel-lookup-meta{min-width:0;flex:1}'
    +'.gel-lookup-meta b{display:block;font-size:13px;color:var(--gel-navy);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    +'.gel-lookup-meta>span{display:block;font-size:10.5px;color:var(--gel-muted);font-weight:700}'
    +'.gel-autotag{display:flex;gap:5px;align-items:center;margin-top:4px;font-size:10px;font-weight:800;color:#0c7a4d}'
    +'.gel-autotag .gel-check{width:15px;height:15px;border-radius:50%;background:#0f9f6e;color:#fff;display:grid;place-items:center;font-size:9px;flex:0 0 auto}'
    +'.gel-lookup-note{font-size:11px;color:#8a6100;font-weight:700}'
    +'.gel-auth-form .gel-btn.pri{width:100%;justify-content:center;height:46px;margin-top:4px}'
    +'.gel-linkbtn{border:0;background:none;color:#1d4ed8;font-size:11.5px;font-weight:800;text-decoration:none;cursor:pointer;padding:6px 0;text-align:center}'
    +'.gel-linkbtn:hover{text-decoration:underline}'
    +'.gel-auth-foot{font-size:10px;color:#93a6c0;text-align:center;line-height:1.5}'
    +'.gel-modhero{position:relative;overflow:hidden;border-radius:22px;padding:24px 26px;background:linear-gradient(120deg,#eaf3ff,#f8fbff 60%,#eef7ff);border:1px solid #d9e6f7;box-shadow:0 20px 40px -32px rgba(11,42,91,.4);margin-bottom:16px}'
    +'.gel-modhero .gel-eyebrow{color:#2563eb}'
    +'.gel-modhero h1{margin:7px 0 6px;font-size:25px;line-height:1.2;color:var(--gel-navy);font-weight:900;letter-spacing:-.4px}'
    +'.gel-modhero p{margin:0;font-size:12.5px;line-height:1.6;color:#5d7397}'
    +'.gel-modmeta{display:flex;flex-wrap:wrap;gap:6px;margin-top:12px}'
    +'.gel-tabs-bar{display:flex;gap:4px;background:#eaf1fa;border:1px solid #dbe6f4;border-radius:13px;padding:4px;width:fit-content;margin:0 0 14px}'
    +'.gel-tabbtn{border:0;background:transparent;color:#52698f;border-radius:9px;padding:8px 15px;font-size:11.5px;font-weight:900;cursor:pointer}'
    +'.gel-tabbtn:hover{color:#1d4ed8;background:#fff}'
    +'.gel-tabbtn.on{background:#fff;color:#1d4ed8;box-shadow:0 4px 12px -6px rgba(11,42,91,.35)}'
    +'.gel-materi-card{background:#fff;border:1px solid #e0eaf7;border-radius:20px;padding:22px 24px;box-shadow:0 18px 38px -30px rgba(11,42,91,.45)}'
    +'.gel-materi-card .gel-h{font-size:16px;margin-bottom:10px}'
    +'.gel-materi-text{font-size:13.5px;line-height:1.85;color:#263b5a}'
    +'.gel-materi-text p{margin:0 0 11px}'
    +'.gel-materi-text p:last-child{margin-bottom:0}'
    +'.gel-materi-cta{display:flex;gap:9px;flex-wrap:wrap;margin-top:18px;padding-top:16px;border-top:1px solid #eef3fa}'
    +'.gel-quiz-card{background:#fff;border:1px solid #e0eaf7;border-radius:20px;padding:22px 24px;box-shadow:0 18px 38px -30px rgba(11,42,91,.45)}'
    +'.gel-quiz-top{display:flex;justify-content:space-between;gap:12px;align-items:flex-start}'
    +'.gel-quiz-count{font-size:15px;font-weight:900;color:#3c5680;margin-top:2px}'
    +'.gel-quiz-score-chip{font-size:10.5px;font-weight:900;padding:5px 10px;border-radius:999px;background:#eff6ff;color:#1d4ed8;white-space:nowrap}'
    +'.gel-quiz-progress{height:7px;border-radius:999px;background:#e8eff9;overflow:hidden;margin:14px 0 18px}'
    +'.gel-quiz-progress span{display:block;height:100%;border-radius:999px;background:linear-gradient(90deg,#2563eb,#60a5fa);transition:width .25s}'
    +'.gel-question{margin:0 0 14px;font-size:17px;line-height:1.5;font-weight:900;color:#12315c;letter-spacing:-.2px}'
    +'.gel-options{display:grid;gap:8px}'
    +'.gel-optbtn{display:flex;align-items:center;gap:11px;width:100%;text-align:left;padding:12px 14px;border:1.5px solid #dbe6f4;border-radius:13px;background:#fff;font:inherit;font-size:12.5px;color:#263b5a;cursor:pointer;transition:border-color .15s,background .15s,transform .15s}'
    +'.gel-optbtn:hover{border-color:#93c5fd;background:#f7fbff;transform:translateX(1px)}'
    +'.gel-optbtn.on{border-color:#2563eb;background:#eff6ff;box-shadow:0 0 0 3px rgba(37,99,235,.12)}'
    +'.gel-letter{width:36px;height:36px;border-radius:11px;background:#f1f5fb;border:1.5px solid #c6d6ee;display:grid;place-items:center;font-weight:900;font-size:19px;line-height:1;color:#52698f;flex:0 0 auto}'
    +'.gel-optbtn.on .gel-letter{background:#2563eb;border-color:#2563eb;color:#fff}'
    +'.gel-optcheck{margin-left:auto;color:#2563eb;font-weight:900;font-size:12px}'
    +'.gel-quiz-nav{display:flex;justify-content:space-between;gap:8px;align-items:center;margin-top:16px;flex-wrap:wrap}'
    +'.gel-dots{display:flex;gap:5px;flex-wrap:wrap;justify-content:center}'
    +'.gel-dotbtn{width:9px;height:9px;border-radius:50%;border:1px solid #c9d7ec;background:#fff;cursor:pointer;padding:0}'
    +'.gel-dotbtn.on{background:#2563eb;border-color:#2563eb;transform:scale(1.15)}'
    +'.gel-dotbtn.done{background:#93c5fd;border-color:#93c5fd}'
    +'.gel-result-card{max-width:640px;margin:0 auto;background:#fff;border:1px solid #e0eaf7;border-radius:24px;padding:30px 28px;text-align:center;box-shadow:0 24px 50px -34px rgba(11,42,91,.5)}'
    +'.gel-score-ring{width:150px;height:150px;border-radius:50%;margin:0 auto 18px;display:grid;place-items:center;position:relative}'
    +'.gel-score-ring:before{content:"";position:absolute;inset:12px;border-radius:50%;background:#fff;box-shadow:inset 0 0 0 1px #eef3fa}'
    +'.gel-score-in{position:relative;z-index:1}'
    +'.gel-score-in b{display:block;font-size:42px;line-height:1;font-weight:900;color:var(--gel-navy)}'
    +'.gel-score-in span{display:block;font-size:9.5px;font-weight:800;color:#63779a;letter-spacing:.5px;margin-top:4px}'
    +'.gel-result-card h1{margin:6px 0 4px;font-size:24px;color:var(--gel-navy);font-weight:900;letter-spacing:-.4px}'
    +'.gel-result-card .gel-note{font-size:12px}'
    +'.gel-result-chips{display:flex;justify-content:center;gap:6px;flex-wrap:wrap;margin:12px 0 16px}'
    +'.gel-result-actions{display:flex;justify-content:center;gap:8px;flex-wrap:wrap}'
    +'.gel-guru{max-width:1080px;margin:0 auto;padding:6px 0 80px}'
    +'.gel-ghead{position:relative;overflow:hidden;display:flex;align-items:flex-start;justify-content:space-between;gap:14px;flex-wrap:wrap;padding:18px 20px;background:linear-gradient(120deg,#0b2a5b 0%,#1d4ed8 38%,#7c3aed 72%,#db2777 100%);border:1px solid rgba(255,255,255,.22);border-radius:20px;margin-bottom:14px;box-shadow:0 22px 48px -28px rgba(11,42,91,.6)}'
    +'.gel-ghead h1{margin:0 0 4px;font-size:21px;color:#fff;font-weight:900;letter-spacing:-.3px;text-shadow:0 2px 14px rgba(0,0,0,.18)}'
    +'.gel-ghead p{margin:0;font-size:11.5px;line-height:1.55;color:#e4edff;max-width:640px}'
    +'.gel-gtabs{display:flex;gap:4px;background:#eaf1fa;border:1px solid #dbe6f4;border-radius:13px;padding:4px;margin-bottom:14px;width:fit-content;max-width:100%;overflow:auto}'
    +'.gel-pane{display:block}'
    +'.gel-pane[hidden]{display:none}'
    +'.gel-buildhead{position:relative;overflow:hidden;border-radius:22px;padding:20px 22px;background:linear-gradient(120deg,#0b2a5b 0%,#1d4ed8 42%,#7c3aed 75%,#db2777 100%);color:#fff;margin-bottom:12px;box-shadow:0 20px 44px -28px rgba(11,42,91,.6)}'
    +'.gel-buildhead:before{content:"";position:absolute;width:220px;height:220px;border-radius:50%;background:rgba(255,255,255,.12);top:-110px;right:60px;animation:gelFloat 10s ease-in-out infinite}'
    +'.gel-buildhead:after{content:"";position:absolute;width:150px;height:150px;border-radius:50%;background:rgba(255,255,255,.09);bottom:-70px;left:38%;animation:gelFloat 13s ease-in-out infinite reverse}'
    +'.gel-buildhead>*{position:relative;z-index:1}'
    +'.gel-buildhead-top{display:flex;justify-content:space-between;gap:14px;align-items:flex-start;flex-wrap:wrap}'
    +'.gel-buildhead h2{margin:5px 0 4px;font-size:22px;font-weight:900;color:#fff;letter-spacing:-.3px}'
    +'.gel-buildhead p{margin:0;font-size:11.5px;line-height:1.55;color:#dbeafe;max-width:620px}'
    +'.gel-buildhead .gel-eyebrow{color:#bfdbfe}'
    +'.gel-buildstats{display:flex;gap:8px;flex-wrap:wrap}'
    +'.gel-buildstats>div{background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.22);border-radius:14px;padding:8px 12px;backdrop-filter:blur(8px);text-align:center;min-width:64px}'
    +'.gel-buildstats b{display:block;font-size:20px;font-weight:900;color:#fff;line-height:1}'
    +'.gel-buildstats span{display:block;margin-top:4px;font-size:8.5px;font-weight:800;color:#bfdbfe;letter-spacing:.4px}'
    +'.gel-builder{margin-top:14px;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.18);border-radius:16px;padding:12px;backdrop-filter:blur(10px)}'
    +'.gel-builder-label{display:flex;align-items:center;gap:6px;font-size:9.5px;font-weight:900;letter-spacing:.8px;text-transform:uppercase;color:#fde68a;margin-bottom:8px}'
    +'.gel-ai-dot{width:8px;height:8px;border-radius:50%;background:linear-gradient(135deg,#fbbf24,#fb7185);box-shadow:0 0 0 4px rgba(251,191,36,.2)}'
    +'.gel-builder-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}'
    +'.gel-builder-row input[type=text]{flex:1;min-width:200px;border:1px solid rgba(255,255,255,.35);border-radius:10px;padding:10px 12px;font:inherit;font-size:12.5px;background:rgba(255,255,255,.95);color:#17233c}'
    +'.gel-builder-row select{border:1px solid rgba(255,255,255,.35);border-radius:10px;padding:9px 10px;font:inherit;font-size:11.5px;font-weight:800;color:#42597e;background:#fff}'
    +'.gel-builder-ico{width:36px;height:36px;border-radius:10px;background:linear-gradient(135deg,#fbbf24,#fb7185);color:#fff;font-size:10px;font-weight:900;display:grid;place-items:center;flex:0 0 auto;box-shadow:0 6px 14px -6px rgba(251,113,133,.6)}'
    +'.gel-builder .gel-btn.pri{background:#fff;border-color:#fff;color:#143a67}'
    +'.gel-builder .gel-btn.ai{background:linear-gradient(115deg,#7c3aed,#a855f7);border-color:#a855f7;color:#fff}'
    +'.gel-builder .gel-btn.ai:hover{filter:brightness(1.06)}'
    +'.gel-builder .gel-note{color:#dbeafe}'
    +'.gel-modcard{background:#fff;border:1px solid #e0eaf7;border-left:4px solid transparent;border-radius:20px;margin:12px 0;box-shadow:0 16px 34px -26px rgba(11,42,91,.45);overflow:hidden}'
    +'.gel-modcard-h{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:11px 14px;background:linear-gradient(90deg,#f8fbff,#fff);border-bottom:1px solid #eef3fa}'
    +'.gel-modcard-h .gel-mnum2{width:34px;height:34px;border-radius:10px;background:#eff6ff;color:#1d4ed8;display:grid;place-items:center;font-weight:900;font-size:11px;flex:0 0 auto}'
    +'.gel-modtitle{flex:1;min-width:0}'
    +'.gel-modtitle b{display:block;font-size:13.5px;color:var(--gel-navy);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    +'.gel-modtitle span{display:block;margin-top:2px;font-size:10px;color:#63779a;font-weight:700}'
    +'.gel-modcard-h .gel-btn.dgr{flex:0 0 auto}'
    +'.gel-modcard-body{padding:14px}'
    +'.gel-sec-title{display:flex;align-items:center;gap:8px;margin:14px 0 8px;font-size:11px;font-weight:900;color:#0b2a5b;letter-spacing:.5px;text-transform:uppercase}'
    +'.gel-sec-title span{width:22px;height:22px;border-radius:7px;background:#eff6ff;color:#2563eb;display:grid;place-items:center;font-size:9px;font-weight:900;flex:0 0 auto}'
    +'.gel-sec-title:after{content:"";flex:1;height:1px;background:linear-gradient(90deg,#dbe6f4,transparent)}'
    +'.gel-quizhead{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px}'
    +'.gel-qcard{border:1px solid #e0eaf7;border-left:3px solid #dbe6f4;border-radius:14px;padding:12px;margin:10px 0;background:#fbfdff;box-shadow:0 8px 18px -14px rgba(11,42,91,.35)}'
    +'.gel-qcard-h{display:flex;align-items:center;gap:8px;margin-bottom:6px}'
    +'.gel-qnum{min-width:38px;height:38px;padding:0 8px;border-radius:11px;background:linear-gradient(135deg,#2563eb,#60a5fa);color:#fff;display:grid;place-items:center;font-size:19px;line-height:1;font-weight:900;flex:0 0 auto;box-shadow:0 2px 6px -2px rgba(37,99,235,.6)}'
    +'.gel-qcard-h .gel-lbl{flex:1;font-size:13.5px;letter-spacing:.4px;color:#52698f;font-weight:900}'
    +'.gel-qcard-h .gel-btn.dgr{margin-left:auto;flex:0 0 auto}'
    +'.gel-qopts{display:grid;gap:5px}'
    +'.gel-qopt{display:flex;align-items:center;gap:7px;background:#fff;border:1px solid #eef3fa;border-radius:9px;padding:3px 6px}'
    +'.gel-qopt input[type=radio]{transform:scale(1.1);accent-color:#2563eb}'
    +'.gel-qopt input[type=text]{flex:1;min-width:0;padding:6px 8px;border:1px solid transparent;border-radius:7px;font:inherit;font-size:12px;background:transparent}'
    +'.gel-qopt input[type=text]:focus{background:#fff;border-color:#93c5fd}'
    +'.gel-qopt .gel-lbl{width:20px;flex:0 0 auto;color:#1d4ed8;font-weight:900}'
    +'.gel-modactions{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;padding-top:12px;border-top:1px dashed #dbe6f4}'
    +'.gel-pal-1 .gel-modcard-h{background:linear-gradient(90deg,#eff6ff,#fff)}'
    +'.gel-pal-2 .gel-modcard-h{background:linear-gradient(90deg,#f0fdfa,#fff)}'
    +'.gel-pal-3 .gel-modcard-h{background:linear-gradient(90deg,#f5f3ff,#fff)}'
    +'.gel-pal-4 .gel-modcard-h{background:linear-gradient(90deg,#fff1f2,#fff)}'
    +'.gel-pal-5 .gel-modcard-h{background:linear-gradient(90deg,#fffbeb,#fff)}'
    +'.gel-pal-1 .gel-modtitle b{color:#1d4ed8}'
    +'.gel-pal-2 .gel-modtitle b{color:#0f766e}'
    +'.gel-pal-3 .gel-modtitle b{color:#6d28d9}'
    +'.gel-pal-4 .gel-modtitle b{color:#be123c}'
    +'.gel-pal-5 .gel-modtitle b{color:#b45309}'
    +'.gel-pal-1 .gel-qcard{border-left-color:#2563eb}'
    +'.gel-pal-2 .gel-qcard{border-left-color:#0f766e}'
    +'.gel-pal-3 .gel-qcard{border-left-color:#7c3aed}'
    +'.gel-pal-4 .gel-qcard{border-left-color:#db2777}'
    +'.gel-pal-5 .gel-qcard{border-left-color:#f59e0b}'
    +'.gel-savebar{position:sticky;bottom:8px;z-index:25;display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:12px 14px;background:rgba(255,255,255,.92);backdrop-filter:blur(16px);border:1px solid #d9e6f7;border-radius:16px;box-shadow:0 18px 36px -22px rgba(11,42,91,.5);margin-top:14px}'
    +'.gel-modal-backdrop{position:fixed;inset:0;z-index:100000;background:rgba(8,25,50,.55);backdrop-filter:blur(5px);display:flex;align-items:center;justify-content:center;padding:18px}'
    +'.gel-modal{width:100%;max-width:520px;max-height:90vh;overflow:auto;background:#fff;border:1px solid #dfe9f6;border-radius:20px;padding:22px;box-shadow:0 30px 70px -30px rgba(11,42,91,.6)}'
    +'.gel-modal h3{margin:0 0 4px;font-size:18px;color:var(--gel-navy);font-weight:900;letter-spacing:-.3px}'
    +'.gel-modal .gel-note{margin-bottom:10px}'
    +'.gel-modal-actions{display:flex;gap:8px;justify-content:flex-end;margin-top:14px}'
    +'.gel-modal .gel-field input,.gel-modal .gel-field select,.gel-modal .gel-field textarea{font-size:13px}'
    +'.gel-modal .gel-field{margin:8px 0}'
    +'.gel-ai-state{display:flex;gap:9px;align-items:center;font-size:12px;font-weight:800;color:#6d28d9;background:#f7f2ff;border:1px solid #e4d5fb;border-radius:11px;padding:9px 11px;margin-top:8px}'
    +'.gel-ai-state:before{content:"";width:13px;height:13px;border:2px solid #c4b5fd;border-top-color:#7c3aed;border-radius:50%;animation:gelSpin .8s linear infinite;flex:0 0 auto}'
    +'@media(max-width:1100px){.gel-statgrid{grid-template-columns:repeat(3,minmax(0,1fr))}}'
    +'@media(max-width:900px){.gel-auth-card{grid-template-columns:1fr;max-width:520px;min-height:0}.gel-auth-brand{padding:24px 26px}.gel-auth-brand h1{font-size:23px;margin:12px 0 6px}.gel-auth-feats{display:none}.gel-auth-form{padding:24px 26px}.gel-hero-grid{grid-template-columns:1fr}.gel-ring{justify-self:start}.gel-modgrid{grid-template-columns:1fr}.gel-gtabs{width:100%}.gel-tabbtn{flex:1;text-align:center}.gel-dashgrid{grid-template-columns:1fr}.gel-statgrid{grid-template-columns:repeat(2,minmax(0,1fr))}}'
    +'@media(max-width:640px){.gel-grid{grid-template-columns:1fr}.gel-stat{grid-template-columns:repeat(2,minmax(0,1fr))}.gel-wrap{padding:12px 10px 50px}.gel-title{font-size:17px}.gel-shell{padding:10px 10px 70px}.gel-appbar{padding:9px 52px 9px 10px;gap:8px;top:6px;border-radius:15px}.gel-brand img{width:38px;height:38px}.gel-brand-name{font-size:12.5px}.gel-brand-sub{font-size:9.5px}.gel-user-txt{display:none}.gel-logout{padding:7px 9px;font-size:10px}.gel-hero{padding:20px 18px;border-radius:18px}.gel-hero h1{font-size:21px}.gel-hero p{font-size:11px}.gel-stats{grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}.gel-stat-mini{padding:9px 6px;text-align:center}.gel-stat-mini b{font-size:24px}.gel-stat-mini span{font-size:9px}.gel-ring{width:96px;height:96px}.gel-ring-in{width:68px;height:68px}.gel-ring-in b{font-size:20px}.gel-section-head h2{font-size:16px}.gel-mcard-top{height:64px}.gel-mbody{padding:12px 13px}.gel-mbody h3{font-size:14.5px}.gel-mdesc{font-size:11.5px;min-height:32px}.gel-modhero{padding:18px}.gel-modhero h1{font-size:20px}.gel-materi-card,.gel-quiz-card{padding:16px;border-radius:16px}.gel-question{font-size:15px}.gel-optbtn{padding:10px 11px;font-size:12px}.gel-auth-card{margin:10px auto 0;border-radius:20px}.gel-auth-form{padding:20px 18px}.gel-auth-brand{padding:20px 18px}.gel-auth-brand h1{font-size:21px}.gel-auth-head h2{font-size:19px}.gel-result-card{padding:20px 16px}.gel-score-ring{width:130px;height:130px}.gel-guru{padding:2px 0 90px}.gel-ghead{padding:14px}.gel-ghead h1{font-size:18px}.gel-savebar{bottom:4px;padding:10px}.gel-savebar .gel-btn.pri{flex:1;justify-content:center}.gel-modal{padding:16px}.gel-toolbar input[type=text]{min-width:120px}.gel-tabs-bar{width:100%}.gel-tabbtn{flex:1;text-align:center}.gel-appbar>.gel-badge{display:none}.gel-dashhead{padding:16px;border-radius:18px}.gel-dashhead h2{font-size:18px}.gel-dashhead .gel-row{width:100%;margin-top:8px}.gel-dashhead .gel-btn{flex:1;justify-content:center}.gel-statgrid{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.gel-statcard{min-height:118px;padding:11px}.gel-statnum{font-size:24px}.gel-statlabel{font-size:10.5px}.gel-statsub{font-size:8.5px}.gel-statmodal{padding:14px}.gel-statmodal-tools input{min-width:120px}.gel-tablewrap{max-height:60vh;padding:4px}.gel-tablewrap .gel-datatable{min-width:0;font-size:10.5px}.gel-tablewrap .gel-datatable th,.gel-tablewrap .gel-datatable td{padding:6px 5px}.gel-sharetop{flex-direction:column;align-items:stretch;padding:12px}.gel-sharetop .gel-row{width:100%}.gel-sharetop .gel-btn{flex:1;justify-content:center}.gel-sethead{padding:16px;border-radius:18px}.gel-sethead .gel-row{width:100%;margin-top:8px}.gel-setgrid{grid-template-columns:1fr}.gel-setcard-h{flex-wrap:wrap}.gel-setactions{flex-direction:column;align-items:stretch}.gel-setactions .gel-btn{width:100%;justify-content:center}.gel-buildhead{padding:16px;border-radius:18px}.gel-buildhead-top{flex-direction:column}.gel-buildstats{align-self:flex-start}.gel-builder-row input[type=text]{min-width:100%}.gel-builder-row select{flex:1}.gel-builder-row .gel-btn{flex:1;justify-content:center}.gel-modcard-h{align-items:flex-start}.gel-modcard-h .gel-badge{order:5;margin-left:auto}.gel-modcard-body{padding:11px}.gel-sec-title{margin:12px 0 7px}}'
    +'.gel-ov{background:radial-gradient(circle at 10% 0%,rgba(96,165,250,.5) 0,transparent 38%),radial-gradient(circle at 92% 2%,rgba(251,207,232,.6) 0,transparent 30%),radial-gradient(circle at 50% 100%,rgba(167,243,208,.5) 0,transparent 34%),linear-gradient(160deg,#eef4ff,#f1f0ff 50%,#fff7fb)}'
    +'.gel-appbar{padding:14px 18px;border-radius:20px;border-color:#d3e2f7;background:rgba(255,255,255,.9)}'
    +'.gel-appbar .gel-brand img{width:56px;height:56px;border-radius:16px}'
    +'.gel-appbar .gel-brand-name{font-size:19px}'
    +'.gel-appbar .gel-brand-sub{font-size:13px}'
    +'.gel-appbar .gel-user-txt b{font-size:15.5px}'
    +'.gel-appbar .gel-user-txt span{font-size:12.5px}'
    +'.gel-appbar .gel-avatar{width:48px;height:48px;font-size:17px;background:linear-gradient(135deg,#fde68a,#fb923c);color:#7c2d12}'
    +'.gel-appbar .gel-logout{font-size:13.5px;padding:10px 16px;border-radius:12px}'
    +'.gel-eyebrow{font-size:12.5px;letter-spacing:2.4px}'
    +'.gel-chip{font-size:13.5px;padding:5px 13px}'
    +'.gel-badge{font-size:12px;padding:5px 11px}'
    +'.gel-note{font-size:14.5px}'
    +'.gel-hero{padding:34px 36px;border-radius:28px;background:linear-gradient(120deg,#312e81 0%,#1d4ed8 32%,#7c3aed 62%,#db2777 88%,#f97316 100%);box-shadow:0 28px 60px -28px rgba(91,33,182,.6)}'
    +'.gel-hero .gel-eyebrow{font-size:13px;color:#fde68a}'
    +'.gel-hero h1{font-size:40px;line-height:1.14}'
    +'.gel-hero p{font-size:17px;line-height:1.65;color:#e0e7ff;max-width:620px}'
    +'.gel-stats{gap:14px}'
    +'.gel-stat-mini{padding:18px 16px;border-radius:18px}'
    +'.gel-stat-mini:nth-child(1){background:rgba(56,189,248,.32);border-color:rgba(125,211,252,.65)}'
    +'.gel-stat-mini:nth-child(2){background:rgba(52,211,153,.32);border-color:rgba(110,231,183,.65)}'
    +'.gel-stat-mini:nth-child(3){background:rgba(251,191,36,.32);border-color:rgba(253,224,71,.7)}'
    +'.gel-stat-mini b{font-size:48px}'
    +'.gel-stat-mini span{font-size:13.5px;margin-top:6px}'
    +'.gel-ring{width:144px;height:144px;background:conic-gradient(#fde68a calc(var(--p)*1%),rgba(255,255,255,.2) 0)}'
    +'.gel-ring-in{width:104px;height:104px;background:#312e81}'
    +'.gel-ring-in b{font-size:32px}'
    +'.gel-ring-in span{font-size:11.5px}'
    +'.gel-section-head{margin:10px 0 18px}'
    +'.gel-section-head h2{font-size:28px}'
    +'.gel-section-head p{font-size:15.5px}'
    +'.gel-filter{font-size:14.5px;padding:9px 18px}'
    +'.gel-modgrid{gap:20px}'
    +'.gel-mcard{border-radius:22px}'
    +'.gel-mcard-top{height:98px}'
    +'.gel-mcard-top:before{opacity:.7}'
    +'.gel-mnum{font-size:38px;left:18px;bottom:12px}'
    +'.gel-mnum small{font-size:12px;color:#fff}'
    +'.gel-mcard-top .gel-badge{font-size:12.5px;padding:6px 12px;right:14px;top:14px}'
    +'.gel-mbody{padding:18px 20px 20px}'
    +'.gel-mbody h3{font-size:21.5px;line-height:1.32}'
    +'.gel-mmeta{font-size:13.5px;gap:7px;margin-top:4px}'
    +'.gel-mdesc{font-size:15px;line-height:1.6;-webkit-line-clamp:3;min-height:0;margin:10px 0 12px}'
    +'.gel-mbar{height:8px;margin:2px 0 14px}'
    +'.gel-mfoot .gel-note{font-size:14px}'
    +'.gel-mfoot .gel-btn.sm{font-size:15px;padding:11px 18px;border-radius:12px}'
    +'.gel-modhero{padding:28px 32px;border-radius:26px;background:linear-gradient(120deg,#dbeafe,#ede9fe 50%,#fce7f3);border-color:#c7d7f5}'
    +'.gel-modhero .gel-eyebrow{font-size:13px;color:#4338ca}'
    +'.gel-modhero h1{font-size:36px;line-height:1.2;margin:10px 0 8px}'
    +'.gel-modhero p{font-size:16.5px;line-height:1.65;color:#475569}'
    +'.gel-modmeta{gap:8px;margin-top:16px}'
    +'.gel-modmeta .gel-chip{font-size:14.5px;padding:7px 15px}'
    +'.gel-tabs-bar{width:100%;padding:5px;border-radius:16px;margin:0 0 18px}'
    +'.gel-tabbtn{flex:1;font-size:16px;padding:13px 18px;border-radius:12px}'
    +'.gel-tabbtn.on{background:linear-gradient(135deg,#2563eb,#7c3aed);color:#fff}'
    +'.gel-materi-card{padding:28px 32px;border-radius:24px}'
    +'.gel-materi-card .gel-h{font-size:21px;margin-bottom:14px}'
    +'.gel-materi-text{font-size:17.5px;line-height:1.9;color:#1e293b}'
    +'.gel-materi-cta{margin-top:22px;padding-top:18px}'
    +'.gel-materi-cta .gel-btn,.gel-quiz-nav .gel-btn,.gel-result-actions .gel-btn{font-size:16px;padding:13px 22px;border-radius:14px}'
    +'.gel-quiz-card{padding:28px 32px 26px;border-radius:26px;border-color:#cfdcf5;background:linear-gradient(180deg,#ffffff,#f5f8ff 100%)}'
    +'.gel-quiz-eyebrow{color:#4338ca;font-size:12.5px}'
    +'.gel-quiz-count{display:flex;align-items:baseline;gap:10px;margin-top:6px}'
    +'.gel-qbadge{display:inline-block;background:linear-gradient(135deg,#2563eb,#7c3aed);color:#fff;font-size:22px;font-weight:900;padding:6px 16px;border-radius:14px;box-shadow:0 8px 18px -8px rgba(124,58,237,.6)}'
    +'.gel-qof{font-size:20px;font-weight:900;color:#3c5680}'
    +'.gel-quiz-score-chip{font-size:14px;font-weight:900;padding:8px 14px}'
    +'.gel-quiz-score-chip.full{background:#e7f8ef;color:#0c7a4d;border:1px solid #9fdcbd}'
    +'.gel-quiz-progress{height:10px;margin:16px 0 18px}'
    +'.gel-quiz-progress span{background:linear-gradient(90deg,#2563eb,#7c3aed,#db2777)}'
    +'.gel-qcard{background:#fff;border:1px solid #e0eaf7;border-left:6px solid #7c3aed;border-radius:20px;padding:22px 24px 24px;box-shadow:0 14px 30px -24px rgba(11,42,91,.5)}'
    +'.gel-question{font-size:26px;line-height:1.45;margin:0 0 20px}'
    +'.gel-options{gap:12px}'
    +'.gel-optbtn{font-size:19px;line-height:1.5;padding:16px 18px;border-width:2px;border-radius:16px;gap:16px;color:#0f172a}'
    +'.gel-optbtn:not(.on):hover{transform:translateY(-2px)}'
    +'.gel-letter{width:48px;height:48px;border-radius:14px;font-size:23px;color:#fff;border:0;box-shadow:inset 0 -5px 0 rgba(0,0,0,.18)}'
    +'.gel-oc0 .gel-letter{background:linear-gradient(135deg,#f43f5e,#e11d48)}'
    +'.gel-oc1 .gel-letter{background:linear-gradient(135deg,#0ea5e9,#2563eb)}'
    +'.gel-oc2 .gel-letter{background:linear-gradient(135deg,#f59e0b,#ea580c)}'
    +'.gel-oc3 .gel-letter{background:linear-gradient(135deg,#10b981,#059669)}'
    +'.gel-optbtn.gel-oc0:not(.on){border-color:#fecdd3}'
    +'.gel-optbtn.gel-oc1:not(.on){border-color:#bae6fd}'
    +'.gel-optbtn.gel-oc2:not(.on){border-color:#fde68a}'
    +'.gel-optbtn.gel-oc3:not(.on){border-color:#a7f3d0}'
    +'.gel-optbtn.gel-oc0:hover{background:#fff1f2}'
    +'.gel-optbtn.gel-oc1:hover{background:#f0f9ff}'
    +'.gel-optbtn.gel-oc2:hover{background:#fffbeb}'
    +'.gel-optbtn.gel-oc3:hover{background:#ecfdf5}'
    +'.gel-optbtn.gel-oc0.on,.gel-optbtn.gel-oc1.on,.gel-optbtn.gel-oc2.on,.gel-optbtn.gel-oc3.on{border-color:#7c3aed;background:#f5f3ff;box-shadow:0 0 0 4px rgba(124,58,237,.14),0 10px 24px -16px rgba(124,58,237,.6)}'
    +'.gel-optbtn.gel-oc0.on .gel-letter,.gel-optbtn.gel-oc1.on .gel-letter,.gel-optbtn.gel-oc2.on .gel-letter,.gel-optbtn.gel-oc3.on .gel-letter{background:linear-gradient(135deg,#7c3aed,#4f46e5)!important;border:0}'
    +'.gel-optcheck{font-size:20px;color:#7c3aed}'
    +'.gel-optbtn.on .gel-optcheck{animation:gelPop .25s ease-out}'
    +'@keyframes gelPop{0%{transform:scale(.4)}60%{transform:scale(1.3)}100%{transform:scale(1)}}'
    +'.gel-dots{gap:8px;margin:0;flex-wrap:wrap;justify-content:center}'
    +'.gel-dotbtn{width:36px;height:36px;border-radius:12px;font-size:14px;font-weight:900;font-family:inherit;color:#52698f;line-height:1;display:inline-grid;place-items:center;transition:transform .12s}'
    +'.gel-dotbtn:hover{transform:scale(1.08);border-color:#7c3aed}'
    +'.gel-dotbtn.on{background:linear-gradient(135deg,#2563eb,#7c3aed);border:0;color:#fff;transform:scale(1.12);box-shadow:0 8px 16px -8px rgba(124,58,237,.7)}'
    +'.gel-dotbtn.done{background:#86efac;border-color:#4ade80;color:#14532d}'
    +'.gel-legend{display:flex;flex-wrap:wrap;gap:8px 20px;margin-top:18px;padding:12px 16px;background:#f6f9ff;border:1px solid #e0eaf7;border-radius:14px}'
    +'.gel-legend span{display:inline-flex;align-items:center;gap:8px;font-size:14px;font-weight:800;color:#475569}'
    +'.gel-legend .gel-dotbtn{width:18px;height:18px;border-radius:6px}'
    +'.gel-legend .gel-dotbtn.on{transform:none;box-shadow:none}'
    +'.gel-quiz-nav{margin-top:18px;align-items:center}'
    +'.gel-submit{background:linear-gradient(135deg,#059669,#0d9488);box-shadow:0 10px 24px -10px rgba(5,150,105,.7)}'
    +'.gel-msg{font-size:15px}'
    +'.gel-result-card{padding:36px 32px;border-radius:28px;background:linear-gradient(180deg,#fff,#f5f8ff);border-color:#cfdcf5}'
    +'.gel-score-ring{width:190px;height:190px}'
    +'.gel-result-card .gel-eyebrow{font-size:14px}'
    +'.gel-score-in b{font-size:58px}'
    +'.gel-score-in span{font-size:11px}'
    +'.gel-result-card h1{font-size:34px;margin:10px 0 8px}'
    +'.gel-result-card .gel-note{font-size:16px}'
    +'.gel-result-chips .gel-chip{font-size:14.5px;padding:7px 15px}'
    +'.gel-auth-card .gel-auth-form h2{font-size:26px}'
    +'.gel-auth-card .gel-auth-head p{font-size:15px}'
    +'.gel-auth-card .gel-field>span{font-size:14.5px}'
    +'.gel-auth-card .gel-field input{font-size:16px;padding:13px 14px}'
    +'.gel-auth-card .gel-btn.pri{font-size:16px;padding:14px 22px}'
    +'.gel-empty b{font-size:18px}'
    +'.gel-empty p{font-size:14.5px}'
    +'@media(max-width:720px){.gel-hero{padding:24px 20px}.gel-hero h1{font-size:29px}.gel-hero p{font-size:15.5px}.gel-stat-mini b{font-size:38px}.gel-stat-mini span{font-size:12px}.gel-ring{width:120px;height:120px}.gel-ring-in{width:86px;height:86px}.gel-ring-in b{font-size:26px}.gel-section-head h2{font-size:23px}.gel-mbody h3{font-size:20px}.gel-modhero h1{font-size:27px}.gel-question{font-size:22px}.gel-optbtn{font-size:17px;padding:14px 14px;gap:12px}.gel-letter{width:42px;height:42px;border-radius:12px}.gel-qcard{padding:18px 16px 20px}.gel-quiz-card{padding:20px 16px}.gel-quiz-count{flex-wrap:wrap}.gel-qbadge{font-size:19px}.gel-qof{font-size:17px}.gel-dotbtn{width:32px;height:32px}.gel-quiz-nav{flex-wrap:wrap}.gel-quiz-nav .gel-btn{font-size:15px;padding:12px 14px;flex:1 1 auto;justify-content:center}.gel-dots{order:2;flex:1 0 100%}.gel-quiz-nav #gelQuizNext,.gel-quiz-nav #gelQuizSubmit{order:3;flex:1 1 100%}.gel-appbar .gel-brand-name{font-size:16px}.gel-materi-text{font-size:16px}.gel-result-card h1{font-size:27px}.gel-score-in b{font-size:48px}.gel-score-ring{width:160px;height:160px}}'
    /* ==== Portal masuk siswa v3: kode sekolah otomatis, cukup NIS, tampilan premium ==== */
    +'.gel-login2{min-height:100vh;display:flex;align-items:center;padding-top:26px;padding-bottom:40px}'
    +'.gel-login2 .gel-ac2{width:100%;max-width:1040px;margin:0 auto;min-height:600px;border-radius:32px;border:1px solid rgba(255,255,255,.8);box-shadow:0 40px 90px -40px rgba(76,29,149,.55),0 18px 40px -30px rgba(219,39,119,.35)}'
    +'.gel-ab2{background:linear-gradient(135deg,#3730a3 0%,#6d28d9 32%,#c026d3 64%,#f97316 118%)}'
    +'.gel-ab2:before{width:440px;height:440px;top:-170px;right:-150px;background:radial-gradient(circle,rgba(255,255,255,.34),rgba(255,255,255,0) 70%);animation:gelFloat 12s ease-in-out infinite}'
    +'.gel-ab2:after{background:repeating-linear-gradient(135deg,transparent 0 26px,rgba(255,255,255,.07) 26px 27px)}'
    +'.gel-ab2 .gel-blob{position:absolute;z-index:0;border-radius:50%;animation:gelFloat 9s ease-in-out infinite;filter:blur(1px)}'
    +'.gel-ab2 .gel-blob.b1{width:170px;height:170px;left:-80px;bottom:-50px;background:radial-gradient(circle at 30% 30%,#fde68a,#f97316);opacity:.6}'
    +'.gel-ab2 .gel-blob.b2{width:110px;height:110px;right:-30px;bottom:110px;background:radial-gradient(circle at 30% 30%,#a5f3fc,#0ea5e9);opacity:.6;animation-delay:-4s}'
    +'.gel-ab2 .gel-blob.b3{width:46px;height:46px;right:22%;top:40%;background:radial-gradient(circle at 30% 30%,#fbcfe8,#ec4899);opacity:.7;animation-delay:-7s}'
    +'.gel-ab2 .gel-auth-logo{width:64px;height:64px;border-radius:20px;box-shadow:0 16px 34px -14px rgba(0,0,0,.6)}'
    +'.gel-ab2 h1{font-size:31px}'
    +'.gel-ab2 .gel-auth-steps div{background:rgba(255,255,255,.16);border-color:rgba(255,255,255,.3);backdrop-filter:blur(6px);border-radius:14px;padding:10px 8px}'
    +'.gel-ab2 .gel-auth-steps div:nth-child(1) b{color:#fde047}.gel-ab2 .gel-auth-steps div:nth-child(2) b{color:#67e8f9}.gel-ab2 .gel-auth-steps div:nth-child(3) b{color:#f9a8d4}'
    +'.gel-ab2 .gel-auth-feats{gap:8px}'
    +'.gel-ab2 .gel-auth-feats div{background:rgba(255,255,255,.13);border:1px solid rgba(255,255,255,.2);border-radius:14px;padding:7px 10px;font-size:12.5px}'
    +'.gel-ab2 .gel-auth-feats b{border:0;color:#fff;width:30px;height:30px;border-radius:10px}'
    +'.gel-ab2 .gel-auth-feats div:nth-child(1) b{background:linear-gradient(135deg,#f59e0b,#ef4444)}'
    +'.gel-ab2 .gel-auth-feats div:nth-child(2) b{background:linear-gradient(135deg,#06b6d4,#3b82f6)}'
    +'.gel-ab2 .gel-auth-feats div:nth-child(3) b{background:linear-gradient(135deg,#ec4899,#a855f7)}'
    +'.gel-af2{position:relative;background:linear-gradient(180deg,#ffffff 0%,#fef3ff 100%);padding:36px 38px}'
    +'.gel-af2:before{content:"";position:absolute;left:0;top:0;bottom:0;width:6px;background:linear-gradient(180deg,#6366f1,#c026d3,#fb923c)}'
    +'.gel-eb2{display:inline-block;padding:4px 11px;border-radius:999px;background:linear-gradient(90deg,#7c3aed,#db2777);color:#fff;letter-spacing:2px;font-size:10px;box-shadow:0 6px 14px -8px rgba(124,58,237,.8)}'
    +'.gel-af2 .gel-auth-head h2{font-size:26px;color:#1e1b4b;margin-top:10px}'
    +'.gel-af2 .gel-auth-head p{font-size:14px;color:#5b5f7a}'
    +'.gel-spill{display:flex;align-items:center;gap:11px;padding:9px 10px 9px 9px;border-radius:18px;background:linear-gradient(135deg,#eef2ff,#fdf2f8 70%,#fff7ed);border:1px solid #e0e7ff;margin:2px 0 16px;box-shadow:0 10px 24px -18px rgba(99,102,241,.6)}'
    +'.gel-spill-logo{width:44px;height:44px;border-radius:14px;background:#fff;display:grid;place-items:center;overflow:hidden;flex:0 0 auto;font-weight:900;font-size:18px;color:#6d28d9;box-shadow:0 8px 16px -10px rgba(76,29,149,.6)}'
    +'.gel-spill-logo img{width:100%;height:100%;object-fit:contain}'
    +'.gel-spill-meta{flex:1;min-width:0}'
    +'.gel-spill-meta small{display:block;font-size:9.5px;font-weight:900;letter-spacing:1px;color:#7c3aed}'
    +'.gel-spill-meta b{display:block;font-size:14.5px;color:#1e1b4b;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    +'.gel-spill-code{display:inline-block;margin-top:3px;font-family:ui-monospace,Consolas,monospace;font-size:10px;color:#6b7280;background:#fff;border:1px solid #e5e7eb;border-radius:6px;padding:1px 6px}'
    +'.gel-spill-chg{border:1px solid #ddd6fe;background:#fff;color:#6d28d9;font-size:11px;font-weight:800;border-radius:999px;padding:6px 12px;cursor:pointer;white-space:nowrap}'
    +'.gel-spill-chg:hover{background:#f5f3ff}'
    +'.gel-spill.bad{background:#fff1f2;border-color:#fecdd3}'
    +'.gel-spill.bad .gel-spill-meta b{color:#be123c}'
    +'.gel-af2 .gel-field>span{font-size:12.5px;letter-spacing:.5px;color:#4c1d95;margin-bottom:6px}'
    +'.gel-af2 .gel-input-wrap input{height:54px;border-radius:16px;border:1.5px solid #e0e7ff;background:#fff;font-size:17px;font-weight:700;letter-spacing:1.2px;padding-left:46px;transition:border-color .2s,box-shadow .2s}'
    +'.gel-af2 .gel-input-wrap input::placeholder{font-weight:600;letter-spacing:0;color:#9ca3af;font-size:15px}'
    +'.gel-af2 .gel-input-wrap input:focus{border-color:#8b5cf6;background:#fff;box-shadow:0 0 0 4px rgba(139,92,246,.18),0 12px 26px -16px rgba(139,92,246,.7)}'
    +'.gel-af2 .gel-input-ico{width:20px;height:20px;left:15px;color:#8b5cf6;font-size:15px;font-weight:900}'
    +'.gel-af2 .gel-lookup-card{border-radius:16px;padding:11px 13px;animation:gelPop .3s ease-out}'
    +'.gel-af2 .gel-lookup-card:not(.load):not(.err){background:linear-gradient(135deg,#ecfdf5,#eff6ff);border-color:#a7f3d0}'
    +'.gel-af2 .gel-lookup-card .gel-avatar.sm{background:linear-gradient(135deg,#10b981,#3b82f6);color:#fff;font-size:15px}'
    +'.gel-af2 .gel-lookup-card.err .gel-lookup-meta b{color:#be123c}'
    +'.gel-af2 .gel-btn.pri{height:54px;border:0;border-radius:16px;background:linear-gradient(95deg,#4f46e5,#7c3aed 40%,#db2777 78%,#fb923c);background-size:220% 100%;color:#fff;font-size:16px;font-weight:900;letter-spacing:.2px;box-shadow:0 16px 30px -14px rgba(124,58,237,.75);animation:gelBtnFlow 6s linear infinite;transition:transform .15s,box-shadow .2s}'
    +'.gel-af2 .gel-btn.pri:hover{transform:translateY(-1px);box-shadow:0 20px 34px -14px rgba(124,58,237,.85)}'
    +'.gel-af2 .gel-btn.pri:disabled{opacity:.75;animation:none;transform:none}'
    +'.gel-af2 .gel-linkbtn{color:#7c3aed}'
    +'.gel-af2 .gel-auth-foot{color:#8b8fa8}'
    +'.gel-splash{width:100%;display:grid;place-items:center;text-align:center;min-height:70vh}'
    +'.gel-splash-logo{width:76px;height:76px;border-radius:22px;background:#fff;display:grid;place-items:center;margin:0 auto 16px;box-shadow:0 20px 40px -18px rgba(124,58,237,.7);animation:gelFloat 2.4s ease-in-out infinite}'
    +'.gel-splash-logo img{width:100%;height:100%;object-fit:contain}'
    +'.gel-splash b{display:block;color:#1e1b4b;font-size:16px}'
    +'.gel-splash span{display:block;margin-top:5px;font-size:13px;color:#6b7280}'
    +'@keyframes gelBtnFlow{0%{background-position:0% 50%}50%{background-position:100% 50%}100%{background-position:0% 50%}}'
    +'@keyframes gelPop{from{opacity:0;transform:translateY(6px) scale(.98)}to{opacity:1;transform:none}}'
    +'@media(max-width:900px){.gel-login2{display:block;padding-top:12px}.gel-ac2{max-width:520px;min-height:0}.gel-af2{padding:26px 24px 28px 30px}.gel-ab2 h1{font-size:25px}}'
    var st=document.createElement('style');st.setAttribute('data-gel','1');st.textContent=css;document.head.appendChild(st);
  })();

  var toastEl=null,toastT=null;
  function toast(msg,kind){
    if(!toastEl){toastEl=document.createElement('div');toastEl.className='gel-status';document.body.appendChild(toastEl);}
    toastEl.textContent=msg;toastEl.style.display='block';
    toastEl.style.background=kind==='err'?'#8f2f32':(kind==='ok'?'#0f7a4f':'#123a6d');
    if(toastT)clearTimeout(toastT);
    toastT=setTimeout(function(){toastEl.style.display='none';},3600);
  }

  /* ============ state ============ */
  var guruCfg={enabled:false,school:'',slug:'',intro:'',logo:'',autoDob:true,modules:[]};
  var guruDirty=false;   /* true bila guru sudah mengubah data & belum tersimpan */
  var guruLogoSaved=false; /* true bila logo di panel sudah benar-benar tersimpan di server */
  var cfgLoaded=false;   /* config server sudah dimuat sekali */
  var guruAcct='';       /* id akun guru pemilik guruCfg (data per akun login) */
  var guruAcctEmail='';  /* email akun yang sedang login (tampil di panel) */
  var siswaSesi=null;   /* {slug,nisn,dob,name,className,school} */
  var pubInfo=null;     /* {school,intro,modules[]} */
  var siswaCerts={};    /* module_id -> cert */
  var curMod=null,curCert=null,certWho=null,certCp=null,guruCertProfile={};
  var siswaAuto=null;      /* hasil pencarian NISN: {mode:loading|found|manual|off,found,name,className,hasDob} */
  var siswaManualDob=false; /* siswa memilih masuk manual dengan tanggal lahir */
  var siswaFilter='all';   /* filter kartu modul: all | todo | done */
  var siswaTab='materi';   /* tab halaman modul: materi | kuis */
  var quizIdx=0;           /* indeks soal aktif pada pemutar kuis */
  var quizAnswers=[];      /* jawaban siswa per indeks soal */
  var quizBusy=false;      /* mencegah klik ganda saat menilai */
  var quizAutoT=null;      /* timer auto-lanjut kuis: pilih jawaban -> soal berikutnya otomatis */
  var PORTAL_ONLY=false;   /* true bila dibuka lewat tautan ?elearning= : portal siswa murni, aplikasi disembunyikan */
  var PORTAL_SLUG='';      /* kode sekolah dari tautan, dipakai ulang saat siswa keluar ke layar masuk */
  var PORTAL_EMBED=false;  /* v-akses2: true bila portal siswa dibuka dari MENU APLIKASI (akun siswa login) — portal EMBED di panel konten, sidebar aplikasi tetap terlihat; bukan overlay layar penuh */
  var lookupTimer=null,lookupSeq=0;

  /* Draft lokal PER AKUN (kunci memakai id akun login): guru lain yang login di
     perangkat yang sama tidak melihat/menimpa draft ini. Bila belum ada akun,
     draft tidak dibaca — server adalah sumber data akun. */
  function acctSuffix(){return (String(guruAcct||'').replace(/[^A-Za-z0-9_-]/g,''))||'anon';}
  function readDraft(){
    if(!guruAcct)return;
    var raw=null;
    try{raw=JSON.parse(localStorage.getItem(LS_DRAFT+'_'+acctSuffix())||'null');}catch(e){raw=null;}
    if(raw&&typeof raw==='object'){
      guruCfg={enabled:raw.enabled==='1',school:trim(raw.school),slug:trim(raw.slug),intro:trim(raw.intro),logo:trim(raw.logo),autoDob:raw.autoDob!==false,modules:Array.isArray(raw.modules)?raw.modules:[]};
    }
    if(!guruCfg.school&&window.currentUser&&window.currentUser.school_name)guruCfg.school=trim(window.currentUser.school_name);
    if(!guruCfg.slug&&guruCfg.school)guruCfg.slug=slugify(guruCfg.school);
  }
  function writeDraft(){
    if(!guruAcct)return;
    try{localStorage.setItem(LS_DRAFT+'_'+acctSuffix(),JSON.stringify({enabled:guruCfg.enabled?'1':'',school:guruCfg.school,slug:guruCfg.slug,intro:guruCfg.intro,logo:guruCfg.logo,autoDob:guruCfg.autoDob?'1':'0',modules:guruCfg.modules}));}catch(e){}
  }
  /* Sertifikat siswa disimpan PER SISWA (kode sekolah + NISN): dua siswa yang
     memakai perangkat yang sama tidak saling melihat sertifikat satu sama lain. */
  function readCerts(slug,nisn){try{return JSON.parse(localStorage.getItem(LS_CERT+'_'+slug+'_'+nisn)||'{}')||{};}catch(e){return {};}}
  function writeCerts(slug,nisn){try{localStorage.setItem(LS_CERT+'_'+slug+'_'+nisn,JSON.stringify(siswaCerts));}catch(e){}}
  /* Ganti kepemilikan data saat akun aplikasi berganti: reset draft/hasil agar
     panel selalu menampilkan data akun yang sedang login, bukan akun sebelumnya. */
  function applyAccount(uid,email){
    uid=String(uid||'');
    if(uid===guruAcct)return false;
    guruAcct=uid;guruAcctEmail=String(email||'');
    guruCfg={enabled:false,school:'',slug:'',intro:'',logo:'',autoDob:true,modules:[]};
    guruDirty=false;cfgLoaded=false;stuList=[];lastCerts=[];lastAttempts=[];resultsLoaded=false;guruTab='modul';
    return true;
  }

  /* ============ overlay ============ */
  function ensureOverlay(){
    var ov=$('gelOverlay');
    if(!ov){
      ov=document.createElement('div');ov.id='gelOverlay';ov.className='gel-ov'+(PORTAL_EMBED?' gel-embed':'');
      var xb=document.createElement('button');xb.type='button';xb.className='gel-close';xb.setAttribute('aria-label','Tutup E-Learning');xb.title='Tutup E-Learning';xb.innerHTML='&#10005;';
      xb.onclick=function(){
        if(PORTAL_EMBED){closeOverlay();try{if(typeof navigate==='function')navigate('dashboard');}catch(eNav){}return;}
        closeOverlay();
      };
      if(PORTAL_ONLY)xb.style.display='none'; /* tautan siswa: portal layar penuh — tanpa tombol tutup, dashboard aplikasi tidak bisa muncul */
      var inner=document.createElement('div');inner.id='gelInner';
      ov.appendChild(xb);ov.appendChild(inner);
      if(PORTAL_EMBED){
        /* v-akses2: portal EMBED di panel konten aplikasi — sidebar & header tetap terlihat seperti panel lain */
        var c=document.getElementById('content');
        if(c){c.innerHTML='';c.appendChild(ov);}
        else document.body.appendChild(ov);
      }else document.body.appendChild(ov);
    }
    return ov;
  }
  function ovInner(){ensureOverlay();return $('gelInner');}
  function gelPortalSplashDone(){var sp=document.getElementById('gelSplash');if(sp)sp.remove();}
  function closeOverlay(){
    /* Mode portal murni (tautan WA siswa): menutup overlay TIDAK boleh
       memunculkan dashboard aplikasi — kembali ke layar masuk portal siswa. */
    if(PORTAL_ONLY){siswaLogout();return;}
    var ov=$('gelOverlay');if(ov)ov.remove();
    PORTAL_EMBED=false;
    curMod=null;curCert=null;certWho=null;certCp=null;
  }
  function ovHead(title,sub,withBack,onBack){
    return '<div class="gel-top">'+(withBack?'<button type="button" class="gel-back" id="gelBackBtn">&#8592; Kembali</button>':'')
      +'<div style="flex:1;min-width:0"><h1 class="gel-title">'+esc(title)+'</h1>'+(sub?'<div class="gel-sub">'+esc(sub)+'</div>':'')+'</div></div>';
  }

  /* ================================================================
     PORTAL SISWA (overlay): login NISN (tanggal lahir otomatis) -> modul -> kuis -> sertifikat
     ================================================================ */
  function gelScrollTop(){
    var ov=$('gelOverlay');if(ov)ov.scrollTop=0;
    /* v-akses2: mode embed — panel konten (#content) adalah wadah scroll portal */
    try{var ce=document.getElementById('content');if(ce)ce.scrollTop=0;}catch(e){}
    try{window.scrollTo(0,0);var se=document.scrollingElement||document.documentElement;if(se)se.scrollTop=0;if(document.body)document.body.scrollTop=0;}catch(e){}
  }
  function rememberSlug(slug){
    try{if(slug)localStorage.setItem(LS_SLUG,slug);else localStorage.removeItem(LS_SLUG);}catch(e){}
  }
  /* Kode sekolah otomatis. Urutan: tautan dari guru (?elearning=...) -> sesi terakhir ->
     riwayat sekolah di perangkat ini -> kode bawaan EL_SCHOOL_CODE -> server
     (/school-default: sekolah pemilik NIS, atau sekolah tunggal). Bila tidak ada satupun,
     siswa mengisi kode sendiri. */
  function resolveSchool(preset,nisn,forceAsk){
    if(forceAsk)return Promise.resolve('');
    var cands=[];
    function add(v){v=trim(v).toLowerCase();if(/^[a-z0-9-]{3,60}$/.test(v)&&cands.indexOf(v)<0)cands.push(v);}
    add(preset);
    try{var s=JSON.parse(localStorage.getItem(LS_SESI)||'null');if(s&&s.slug)add(s.slug);}catch(e){}
    try{add(localStorage.getItem(LS_SLUG)||'');}catch(e){}
    add(EL_SCHOOL_CODE);
    if(cands.length)return Promise.resolve(cands[0]);
    return apiGet('/school-default'+(nisn?('?nisn='+encodeURIComponent(nisn)):'')).then(function(j){return (j&&j.ok&&j.slug)?String(j.slug).toLowerCase():'';}).catch(function(){return '';});
  }
  function siswaRenderLogin(presetSlug,err,forceAsk){
    /* v-restore1: KEMBALI SEPERTI SEBELUMNYA — form NIS tampil SEKETIKA.
       Tidak ada lagi splash "Menyiapkan portal sekolah" & tidak menunggu API
       /school-default (sumber lag). Kode sekolah diambil dari sumber lokal:
       tautan guru (presetSlug), sesi terakhir, atau riwayat perangkat; bila
       tidak ada, kolom kode sekolah dimunculkan agar siswa mengisi sendiri. */
    var slug='';
    function okSlug(v){v=trim(v||'').toLowerCase();return /^[a-z0-9-]{3,60}$/.test(v)?v:'';}
    if(!forceAsk){
      slug=okSlug(presetSlug);
      if(!slug){try{var s=JSON.parse(localStorage.getItem(LS_SESI)||'null');if(s&&s.slug)slug=okSlug(s.slug);}catch(e){}}
      if(!slug){try{slug=okSlug(localStorage.getItem(LS_SLUG)||'');}catch(e){}}
      if(!slug)slug=okSlug(EL_SCHOOL_CODE);
    }
    siswaLoginPaint(slug||'',err);
    /* v-restore1b: siswa baru tanpa kode lokal — /school-default dicari di
       latar belakang (non-blocking) hanya untuk MENGISI kolom kode sekolah. */
    try{
      if(!slug&&!forceAsk){
        apiGet('/school-default').then(function(j){
          if(!j||!j.ok||!j.slug)return;
          var inp=$('gelSlug');
          if(inp&&!trim(inp.value||'')&&!trim(($('gelNisn')&&$('gelNisn').value)||'')){
            inp.value=String(j.slug).toLowerCase();
            try{inp.dispatchEvent(new Event('input',{bubbles:true}));}catch(e){}
          }
        }).catch(function(){});
      }
    }catch(e){}
  }
  function siswaLoginPaint(slugVal,err){
    var ov=ovInner();
    gelPortalSplashDone(); /* asuransi: singkirkan splash pemuatan bila masih ada (idempoten) */
    siswaAuto=null;siswaManualDob=false;lookupSeq++;
    var canSlug=/^[a-z0-9-]{3,60}$/i.test(slugVal||'');
    var first=String(slugVal||'S').charAt(0).toUpperCase();
    if(canSlug)rememberSlug(slugVal.toLowerCase());
    var codeInput='<label class="gel-field" id="gelCodeWrap"'+(canSlug?' style="display:none"':'')+'><span>Kode Sekolah</span><div class="gel-input-wrap"><span class="gel-input-ico">#</span><input id="gelSlug" placeholder="contoh: smp-nusantara" value="'+(canSlug?'':esc(slugVal))+'" autocapitalize="off"/></div></label>';
    ov.innerHTML='<div class="gel-shell gel-login2">'
      +'<div class="gel-auth-card gel-ac2">'
      +'<div class="gel-auth-brand gel-ab2">'
      +'<span class="gel-blob b1"></span><span class="gel-blob b2"></span><span class="gel-blob b3"></span>'
      +'<div><div class="gel-auth-logo"><img alt="Logo" src="assets/logo-mark.png" onerror="this.style.display=\'none\'"/></div>'
      +'<div class="gel-eyebrow" style="margin-top:14px;color:#fde68a">GURU SMART AI · PORTAL SISWA</div>'
      +'<h1>Belajar lebih mudah,<br/>raih sertifikatmu.</h1>'
      +'<p>Satu portal untuk membaca materi, mengerjakan kuis, dan mendapatkan sertifikat resmi sekolah.</p></div>'
      +'<div class="gel-auth-steps"><div><b>1</b><span>Baca materi</span></div><div><b>2</b><span>Kerjakan kuis</span></div><div><b>3</b><span>Raih sertifikat</span></div></div>'
      +'<div class="gel-auth-feats">'
      +'<div><b>01</b><span>Masuk cukup dengan NIS</span></div>'
      +'<div><b>02</b><span>Sekolah terisi otomatis</span></div>'
      +'<div><b>03</b><span>Sertifikat siap diunduh</span></div></div>'
      +'</div>'
      +'<div class="gel-auth-form gel-af2">'
      +'<div class="gel-auth-head"><span class="gel-eyebrow gel-eb2">MASUK PORTAL</span><h2>Selamat datang, siswa!</h2><p>Ketik NIS kamu saja. Sekolah dan tanggal lahir terbaca otomatis dari data sekolah.</p></div>'
      +(canSlug
        ?'<div class="gel-spill" id="gelSpill"><div class="gel-spill-logo" id="gelSpillLogo">'+esc(first)+'</div><div class="gel-spill-meta"><small>SEKOLAH · TERISI OTOMATIS</small><b id="gelSpillName">Memuat nama sekolah...</b><span class="gel-spill-code">'+esc(slugVal.toLowerCase())+'</span></div><button type="button" class="gel-spill-chg" id="gelChangeSlug">Ganti</button></div>'+codeInput
        :codeInput)
      +'<label class="gel-field"><span>NIS / NISN</span><div class="gel-input-wrap"><span class="gel-input-ico">#</span><input id="gelNisn" inputmode="numeric" autocomplete="off" placeholder="Ketik NIS kamu (angka)"/></div></label>'
      +'<div id="gelLookupBox" class="gel-lookup-box"></div>'
      +'<label class="gel-field" id="gelDobWrap" style="display:none"><span>Tanggal Lahir</span><input id="gelDob" type="text" inputmode="numeric" autocomplete="bday" placeholder="DD/MM/YYYY" maxlength="10"/><small class="gel-note" style="margin-top:4px">Ketik angka saja \u2014 tanda / terisi otomatis. Contoh: 01 01 2012.</small></label>'
      +'<div class="gel-msg err" id="gelErr">'+esc(err||'')+'</div>'
      +'<button type="button" class="gel-btn pri" id="gelLoginBtn">Masuk ke Portal →</button>'
      +'<div class="gel-note" style="text-align:center;margin:9px 0 0">NIS adalah nomor induk siswa. Tanggal lahir tidak perlu diketik lagi.</div>'
      +'<div style="text-align:center"><button type="button" class="gel-linkbtn" id="gelManualToggle">Masuk manual dengan tanggal lahir</button></div>'
      +'<div class="gel-auth-foot" style="margin-top:12px">Dengan masuk, kamu menyetujui penggunaan data belajar oleh sekolah.</div>'
      +'</div></div></div>';
    /* Nama & logo sekolah untuk kartu "sekolah terisi otomatis"; bila kode tidak valid,
       kolom kode sekolah dimunculkan agar siswa dapat memperbaikinya. */
    if(canSlug){
      var pill=$('gelSpill'),nm=$('gelSpillName'),lg=$('gelSpillLogo');
      apiGet('/public?slug='+encodeURIComponent(slugVal.toLowerCase())).then(function(j){
        if(!pill||!pill.isConnected)return;
        if(j.__status>=400){
          pill.className='gel-spill bad';
          if(nm)nm.textContent=j.__status===404?'Kode sekolah tidak ditemukan':'E-Learning sekolah belum aktif';
          var w=$('gelCodeWrap');if(w)w.style.display='';
          return;
        }
        if(nm&&j.school){nm.textContent=j.school;if(lg)lg.title=j.school;}
        if(lg&&j.logo){var im=document.createElement('img');im.alt='Logo sekolah';im.src=fixStorageUrl(j.logo)||j.logo;im.onerror=function(){im.remove();};lg.innerHTML='';lg.appendChild(im);}
      }).catch(function(){});
    }
    function currentSlug(){
      var el=$('gelSlug');
      var typed=el?trim(el.value):'';
      return typed||slugVal;
    }
    function setDobVisible(on){
      var w=$('gelDobWrap');if(w)w.style.display=on?'':'none';
      if(!on){var d=$('gelDob');if(d)d.value='';}
    }
    function renderLookup(){
      var box=$('gelLookupBox');if(!box)return;
      if(!siswaAuto){box.innerHTML='';return;}
      if(siswaAuto.mode==='loading'){
        box.innerHTML='<div class="gel-lookup-card load"><div class="gel-avatar sm" style="background:#eff6ff;color:#2563eb">...</div><div class="gel-lookup-meta"><b>Membaca data siswa...</b><span>tanggal lahir dicek otomatis dari data sekolah</span></div></div>';
        return;
      }
      if(siswaAuto.mode==='manual'){
        box.innerHTML='<div class="gel-lookup-card err"><div class="gel-lookup-meta"><b>Mode otomatis belum tersedia</b><span>Masuk manual dengan NISN dan tanggal lahir.</span></div></div>';
        setDobVisible(true);
        return;
      }
      if(siswaAuto.mode==='off'){
        box.innerHTML='<div class="gel-lookup-card err"><div class="gel-lookup-meta"><b>Mode otomatis nonaktif</b><span>Sekolah mengatur masuk dengan NISN + tanggal lahir.</span></div></div>';
        setDobVisible(true);
        return;
      }
      if(siswaAuto.mode==='found'){
        if(siswaAuto.found){
          var initial=String(siswaAuto.name||'S').trim().charAt(0).toUpperCase()||'S';
          box.innerHTML='<div class="gel-lookup-card"><div class="gel-avatar sm">'+esc(initial)+'</div><div class="gel-lookup-meta"><b>'+esc(siswaAuto.name||'Siswa')+'</b><span>'+esc(siswaAuto.className||'Siswa')+'</span><div class="gel-autotag"><span class="gel-check">&#10003;</span>'+(siswaAuto.hasDob?'Tanggal lahir otomatis terbaca dari data sekolah':'NISN ditemukan — tanggal lahir belum diisi, masuk tetap diizinkan')+'</div></div></div>';
        }else{
          box.innerHTML='<div class="gel-lookup-card err"><div class="gel-lookup-meta"><b>NISN belum terdaftar</b><span>Periksa NISN kamu, atau minta guru menyinkronkan data siswa.</span></div></div>';
        }
        return;
      }
      box.innerHTML='';
    }
    function lookupStudent(after){
      var slug=currentSlug();
      var nisn=trim(($('gelNisn')&&$('gelNisn').value)||'').replace(/\D/g,'');
      if(!/^[a-z0-9-]{3,60}$/i.test(slug)||nisn.length<4){siswaAuto=null;renderLookup();return;}
      var seq=++lookupSeq;
      siswaAuto={mode:'loading'};renderLookup();
      apiGet('/lookup?slug='+encodeURIComponent(slug.toLowerCase())+'&nisn='+encodeURIComponent(nisn)).then(function(j){
        if(seq!==lookupSeq)return;
        if(j.__status>=400){siswaAuto={mode:'manual'};renderLookup();return;}
        if(j.autoDob===false){siswaAuto={mode:'off'};renderLookup();return;}
        siswaAuto={mode:'found',found:!!j.found,name:j.name||'',className:j.className||'',hasDob:!!j.hasDob};
        renderLookup();
        if(after&&siswaAuto.found)doLogin(true);
      }).catch(function(){
        if(seq!==lookupSeq)return;
        siswaAuto={mode:'manual'};renderLookup();
      });
    }
    function normalizeDob(raw){
      var m=String(raw||'').trim().match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
      if(!m)return '';
      var iso=m[3]+'-'+m[2]+'-'+m[1];
      var dt=new Date(iso+'T12:00:00Z');
      if(isNaN(dt.getTime())||dt.toISOString().slice(0,10)!==iso)return '';
      return iso;
    }
    function doLogin(skipLookup){
      var e=$('gelErr');if(e)e.textContent='';
      var slug=currentSlug();
      var nisn=trim(($('gelNisn')&&$('gelNisn').value)||'').replace(/\D/g,'');
      if(!/^[a-z0-9-]{3,60}$/i.test(slug)){if(e)e.textContent='Isi kode sekolah dengan benar (contoh: smp-nusantara).';return;}
      if(nisn.length<4){if(e)e.textContent='NISN minimal 4 angka. Periksa kembali NISN kamu.';return;}
      var manual=siswaManualDob||(siswaAuto&&siswaAuto.mode==='manual')||(siswaAuto&&siswaAuto.mode==='off');
      var dob='';
      if(manual){
        dob=normalizeDob(($('gelDob')&&$('gelDob').value)||'');
        if(!dob){if(e)e.textContent='Tanggal lahir belum lengkap. Ketik 8 angka saja (contoh: 01 01 2012) \u2014 tanda / terisi otomatis.';return;}
      }else if(!siswaAuto||siswaAuto.mode!=='found'){
        if(!skipLookup){lookupStudent(true);return;}
        if(e)e.textContent='NISN belum terverifikasi. Tunggu sebentar lalu coba lagi.';return;
      }
      var btn=$('gelLoginBtn');if(btn){btn.disabled=true;btn.textContent='Memeriksa...';}
      var body={slug:slug,nisn:nisn};
      if(manual)body.dob=dob;else body.auto='1';
      apiPost('/login',body).then(function(j){
        if(j.__status>=400)fail(j);
        siswaSesi={slug:slug.toLowerCase(),nisn:nisn,dob:manual?dob:'',auto:!manual,name:(j.student&&j.student.name)||'Siswa',className:(j.student&&j.student.className)||'',photo:fixStorageUrl(j.student&&(j.student.photo||j.student.photo_url||j.student.foto_siswa||j.student.foto||j.student.avatar_url||j.student.image_url||j.student.student_photo||j.student.photo_path))||'',school:(j.school||''),logo:j.logo||'',certProfile:j.certProfile||{}};
        try{localStorage.setItem(LS_SESI,JSON.stringify(siswaSesi));}catch(e){}
        rememberSlug(siswaSesi.slug);
        siswaCerts=readCerts(siswaSesi.slug,siswaSesi.nisn);
        toast('Selamat datang, '+siswaSesi.name+'!','ok');
        siswaLoadHome();
      }).catch(function(err){
        if(e)e.textContent=err.message;
        if(btn){btn.disabled=false;btn.textContent='Masuk ke Portal →';}
        if(!manual&&/HTTP 400|otomatis|tanggal lahir/i.test(String(err.message||''))){
          siswaManualDob=true;setDobVisible(true);
          var t=$('gelManualToggle');if(t)t.textContent='Kembali ke mode otomatis (NISN)';
        }
      });
    }
    if($('gelLoginBtn'))$('gelLoginBtn').addEventListener('click',function(){doLogin(false);});
    /* Tanggal lahir: papan angka HP (inputmode numeric) tidak memiliki tombol
       "/", sehingga format DD/MM/YYYY tidak bisa diketik. Tanda pemisah kini
       disisipkan OTOMATIS saat siswa mengetik angka (tempel juga didukung);
       menekan hapus tetap wajar (sisa "/" ikut terhapus). */
    var dobIn=$('gelDob');
    if(dobIn)dobIn.addEventListener('input',function(){
      var d=this.value.replace(/\D/g,'').slice(0,8),out=d;
      if(d.length>4)out=d.slice(0,2)+'/'+d.slice(2,4)+'/'+d.slice(4);
      else if(d.length>2)out=d.slice(0,2)+'/'+d.slice(2);
      if(out!==this.value)this.value=out;
    });
    if($('gelManualToggle'))$('gelManualToggle').addEventListener('click',function(){
      siswaManualDob=!siswaManualDob;setDobVisible(siswaManualDob);
      this.textContent=siswaManualDob?'Kembali ke mode otomatis (NISN)':'Masuk manual dengan tanggal lahir';
      if(siswaManualDob){var d=$('gelDob');if(d)d.focus();}
    });
    if($('gelSlug'))$('gelSlug').addEventListener('input',function(){
      siswaAuto=null;renderLookup();
      if($('gelNisn')&&$('gelNisn').value.replace(/\D/g,'').length>=4){if(lookupTimer)clearTimeout(lookupTimer);lookupTimer=setTimeout(lookupStudent,600);}
    });
    if($('gelNisn'))$('gelNisn').addEventListener('input',function(){
      if(lookupTimer)clearTimeout(lookupTimer);
      siswaAuto=null;renderLookup();
      var v=this.value.replace(/\D/g,'');
      if(v.length>=4)lookupTimer=setTimeout(lookupStudent,550);
    });
    ov.querySelectorAll('#gelNisn').forEach(function(el){el.addEventListener('keydown',function(ev){if(ev.key==='Enter'){ev.preventDefault();doLogin(false);}});});
    if($('gelChangeSlug'))$('gelChangeSlug').addEventListener('click',function(){siswaRenderLogin('',undefined,true);});
    gelScrollTop();
  }

  /* v-kilat1: cache config portal per sekolah (localStorage) — home siswa KILAT */
  function readPubCache(slug){
    try{var j=JSON.parse(localStorage.getItem(LS_PUB)||'null');return (j&&j[slug])?j[slug]:null;}catch(e){return null;}
  }
  function writePubCache(slug,d){
    try{
      var j={};try{j=JSON.parse(localStorage.getItem(LS_PUB)||'{}');}catch(e){j={};}
      j[slug]={school:String(d.school||''),intro:String(d.intro||''),logo:String(d.logo||''),modules:Array.isArray(d.modules)?d.modules:[],ts:Date.now()};
      try{var s=JSON.stringify(j);if(s.length<=1200000)localStorage.setItem(LS_PUB,s);}catch(e2){}
    }catch(e){}
  }
  function siswaLoadHome(){
    var ov=ovInner();
    /* v-kilat1: pernah dibuka? -> home TAMPIL SEKETIKA dari cache, data segar menyusul senyap */
    var cached=readPubCache(siswaSesi.slug);
    if(cached&&cached.modules){
      pubInfo={school:cached.school||siswaSesi.school||'Sekolah',intro:cached.intro||'',logo:cached.logo||siswaSesi.logo||'',modules:cached.modules};
      siswaRenderHome();
      apiGet('/public?slug='+encodeURIComponent(siswaSesi.slug)).then(function(j){
        if(j.__status>=400)return;
        var fresh={school:String(j.school||''),intro:String(j.intro||''),logo:String(j.logo||''),modules:Array.isArray(j.modules)?j.modules:[]};
        var same=false;
        try{same=JSON.stringify(fresh)===JSON.stringify({school:pubInfo.school,intro:pubInfo.intro,logo:pubInfo.logo,modules:pubInfo.modules});}catch(e){same=false;}
        if(!same){
          writePubCache(siswaSesi.slug,fresh);
          pubInfo={school:fresh.school||siswaSesi.school||'Sekolah',intro:fresh.intro||'',logo:fresh.logo||siswaSesi.logo||'',modules:fresh.modules};
          siswaRenderHome(); /* data baru tiba — gambar ulang halaman yang sama */
        }else{writePubCache(siswaSesi.slug,fresh);}
      }).catch(function(){});
      return;
    }
    ov.innerHTML='<div class="gel-shell"><div class="gel-card gel-center" style="padding:44px 20px"><div class="gel-note">Mengambil modul E-Learning...</div></div></div>';
    apiGet('/public?slug='+encodeURIComponent(siswaSesi.slug)).then(function(j){
      if(j.__status>=400)fail(j);
      pubInfo={school:j.school||siswaSesi.school||'Sekolah',intro:j.intro||'',logo:j.logo||siswaSesi.logo||'',modules:Array.isArray(j.modules)?j.modules:[]};
      writePubCache(siswaSesi.slug,{school:pubInfo.school,intro:pubInfo.intro,logo:pubInfo.logo,modules:pubInfo.modules});
      siswaRenderHome();
    }).catch(function(err){
      var ov2=ovInner();
      ov2.innerHTML='<div class="gel-shell"><div class="gel-card"><div class="gel-msg err">'+esc(err.message)+'</div><div class="gel-row" style="margin-top:12px"><button type="button" class="gel-btn" id="gelRetry">Coba Lagi</button><button type="button" class="gel-btn dgr" id="gelOut">Keluar</button></div></div></div>';
      $('gelRetry').onclick=function(){siswaLoadHome();};
      $('gelOut').onclick=siswaLogout;
    });
  }
  function siswaLogout(){
    siswaSesi=null;pubInfo=null;curMod=null;curCert=null;certWho=null;certCp=null;siswaAuto=null;siswaManualDob=false;
    try{localStorage.removeItem(LS_SESI);}catch(e){}
    siswaRenderLogin(PORTAL_ONLY?PORTAL_SLUG:''); /* portal murni: layar masuk tetap mengingat sekolah dari tautan */
  }
  function pad2(n){return (Number(n)<10?'0':'')+Number(n);}
  function siswaInitials(name){
    var parts=String(name||'').trim().split(/\s+/).filter(Boolean);
    var a=parts.length?parts[0].charAt(0):'S';
    var b=parts.length>1?parts[parts.length-1].charAt(0):'';
    return (a+b).toUpperCase()||'S';
  }
  function siswaRenderHome(){
    var ov=ovInner();
    var mods=pubInfo.modules||[];
    var done=mods.filter(function(m){return !!siswaCerts[m.id];}).length;
    var certCount=Object.keys(siswaCerts||{}).filter(function(k){var c=siswaCerts[k];return c&&typeof c==='object';}).length;
    if(certCount<done)certCount=done; /* jumlah sertifikat tidak boleh kurang dari modul selesai */
    var pct=mods.length?Math.round(done*100/mods.length):0;
    var filtered=mods.filter(function(m){
      var c=!!siswaCerts[m.id];
      return siswaFilter==='all'||(siswaFilter==='done'?c:!c);
    });
    var logo=(pubInfo.logo||'assets/logo-guru-smart-ai.png');
    var firstName=String(siswaSesi.name||'Siswa').trim().split(/\s+/)[0]||'Siswa';
    var cards=filtered.map(function(m){
      var idx=mods.indexOf(m)+1;
      var c=!!siswaCerts[m.id];
      var total=(m.questions||[]).length;
      return '<article class="gel-mcard gel-pal-'+(((idx-1)%5)+1)+'">'
        +'<div class="gel-mcard-top"><span class="gel-mnum"><small>MODUL</small>'+pad2(idx)+'</span><span class="gel-badge '+(c?'done':'')+'">'+(c?'Selesai':'Belum selesai')+'</span></div>'
        +'<div class="gel-mbody"><h3>'+esc(m.title)+'</h3>'
        +'<div class="gel-mmeta">'+(m.kelas?'<span class="gel-chip gold" style="padding:2px 7px">Kelas '+esc(m.kelas)+'</span>':'')+'<span>'+total+' soal</span><span>lulus ≥ '+Number(m.pass||70)+'</span></div>'
        +(m.desc?'<p class="gel-mdesc">'+esc(m.desc)+'</p>':'')
        +'<div class="gel-mbar"><span style="width:'+(c?100:0)+'%"></span></div>'
        +'<div class="gel-mfoot"><span class="gel-note" style="margin:0">'+(c?'Sertifikat tersedia':'Belum dikerjakan')+'</span>'
        +(c?'<button type="button" class="gel-btn sm" data-gel-open="'+esc(m.id)+'">Buka Modul</button><button type="button" class="gel-btn sm pri" data-gel-cert="'+esc(m.id)+'">Sertifikat</button>':'<button type="button" class="gel-btn sm pri" data-gel-open="'+esc(m.id)+'">Mulai Belajar</button>')
        +'</div></div></article>';
    }).join('');
    var empty=filtered.length?'':'<div class="gel-empty"><b>Belum ada modul di kategori ini</b><p>'+(mods.length?'Coba pilih filter "Semua" untuk melihat seluruh modul.':'Belum ada modul yang dipublikasikan guru. Silakan cek lagi nanti.')+'</p></div>';
    ov.innerHTML='<div class="gel-shell">'
      +'<header class="gel-appbar">'
      +'<div class="gel-brand"><img src="'+esc(logo)+'" alt="Logo sekolah" onerror="this.src=\'assets/logo-guru-smart-ai.png\'"/><div class="gel-brand-txt"><span class="gel-brand-name">'+esc(pubInfo.school||'E-Learning')+'</span><span class="gel-brand-sub">Portal E-Learning Siswa</span></div></div>'
      +'<div class="gel-user"><div class="gel-avatar">'+esc(siswaInitials(siswaSesi.name))+'</div><div class="gel-user-txt"><b>'+esc(siswaSesi.name||'Siswa')+'</b><span>'+esc(siswaSesi.className||'Siswa')+'</span></div><button type="button" class="gel-logout" id="gelOut2">Keluar</button></div>'
      +'</header>'
      +'<section class="gel-hero"><div class="gel-hero-grid"><div>'
      +'<div class="gel-eyebrow">'+esc(dateID())+'</div><h1>Halo, '+esc(firstName)+'!</h1>'
      +'<p>'+(mods.length?'Kamu punya '+mods.length+' modul belajar. Baca materi, kerjakan kuis, dan raih sertifikat dengan nilai minimal batas lulus tiap modul.':'Guru belum menambahkan modul. Cek lagi nanti ya.')+'</p>'
      +'<div class="gel-stats"><a href="#gelModList" class="gel-stat-mini" data-gel-stat="all" title="Lihat semua modul"><b>'+mods.length+'</b><span>Modul</span></a><a href="#gelModList" class="gel-stat-mini" data-gel-stat="done" title="Lihat modul yang selesai"><b>'+done+'</b><span>Selesai</span></a><a href="#gelModList" class="gel-stat-mini" data-gel-stat="done" title="Buka sertifikat"><b>'+certCount+'</b><span>Sertifikat</span></a></div>'
      +'</div><div class="gel-ring" style="--p:'+pct+'"><div class="gel-ring-in"><b>'+pct+'%</b><span>PROGRES</span></div></div></div></section>'
      +'<div class="gel-section-head" id="gelModList"><div><h2>Modul Belajar</h2><p>Pilih modul, baca materi, lalu kerjakan kuisnya.</p></div><div class="gel-filters">'
      +'<button type="button" class="gel-filter '+(siswaFilter==='all'?'on':'')+'" data-gel-filter="all">Semua</button>'
      +'<button type="button" class="gel-filter '+(siswaFilter==='todo'?'on':'')+'" data-gel-filter="todo">Belum selesai</button>'
      +'<button type="button" class="gel-filter '+(siswaFilter==='done'?'on':'')+'" data-gel-filter="done">Selesai</button>'
      +'</div></div>'
      +(filtered.length?'<div class="gel-modgrid">'+cards+'</div>':empty)
      +'</div>';
    $('gelOut2').onclick=siswaLogout;
    ov.querySelectorAll('[data-gel-filter]').forEach(function(b){b.addEventListener('click',function(){siswaFilter=b.getAttribute('data-gel-filter');siswaRenderHome();});});
      /* Panel angka (Modul / Selesai / Sertifikat) = tautan ke daftar modul sesuai filter */
      ov.querySelectorAll('[data-gel-stat]').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();siswaFilter=a.getAttribute('data-gel-stat')||'all';siswaRenderHome();var h=document.getElementById('gelModList');if(h)h.scrollIntoView({behavior:'smooth',block:'start'});});});
    ov.querySelectorAll('[data-gel-open]').forEach(function(b){b.addEventListener('click',function(){siswaOpenModule(b.getAttribute('data-gel-open'));});});
    ov.querySelectorAll('[data-gel-cert]').forEach(function(b){b.addEventListener('click',function(){var c=siswaCerts[b.getAttribute('data-gel-cert')];if(c)siswaShowCert(c);});});
    gelScrollTop();
  }
  function siswaOpenModule(id){
    curMod=(pubInfo.modules||[]).find(function(m){return String(m.id)===String(id);})||null;
    if(!curMod){siswaLoadHome();return;}
    siswaTab='materi';quizIdx=0;quizAnswers=[];quizBusy=false;
    for(var i=0;i<(curMod.questions||[]).length;i++)quizAnswers.push(null);
    siswaRenderModule();
  }
  function siswaFormatText(t){
    var s=String(t||'').trim();
    if(!s)return '<div class="gel-empty" style="padding:18px;margin:0"><b>Belum ada materi</b><p>Guru belum menulis materi untuk modul ini. Kerjakan kuisnya atau hubungi guru.</p></div>';
    return s.split(/\n{2,}/).map(function(p){
      p=p.trim();if(!p)return '';
      return '<p>'+esc(p).replace(/\n/g,'<br/>')+'</p>';
    }).join('');
  }
  function siswaMateriHtml(){
    var m=curMod||{};
    return '<div class="gel-materi-card"><div class="gel-h">Materi Pembelajaran</div><div class="gel-materi-text">'+siswaFormatText(m.content)+'</div>'
      +(m.link?'<div class="gel-row" style="margin-top:14px"><a class="gel-btn" href="'+esc(m.link)+'" target="_blank" rel="noopener">Buka Materi Tambahan →</a></div>':'')
      +'<div class="gel-materi-cta"><button type="button" class="gel-btn pri" data-gel-tab="kuis">Lanjut ke Kuis ('+((m.questions||[]).length)+')</button><button type="button" class="gel-btn" id="gelBackHome2">Kembali ke Daftar Modul</button></div></div>';
  }
  /* Kartu kuis siswa — bergaya ujian online profesional (tema portal v2).
     ID/t atribut data tetap sama (gelQuizPrev/Next/Submit, data-gel-opt, data-gel-qnav, gelQuizErr)
     sehingga logika menjawab, navigasi, dan pengumpulan tidak berubah. */
  function siswaQuizHtml(){
    var m=curMod||{};
    var qs=m.questions||[];
    if(!qs.length)return '<div class="gel-empty"><b>Belum ada soal</b><p>Guru belum menambahkan soal untuk modul ini.</p></div>';
    if(quizIdx>=qs.length)quizIdx=qs.length-1;
    if(quizIdx<0)quizIdx=0;
    while(quizAnswers.length<qs.length)quizAnswers.push(null);
    var idx=quizIdx;
    var q=qs[idx]||{q:'',opts:[]};
    var opts=Array.isArray(q.opts)?q.opts:[];
    var answeredCount=quizAnswers.filter(function(a){return a!=null&&a>=0;}).length;
    var pct=Math.round(answeredCount*100/Math.max(1,qs.length));
    var kosong=qs.length-answeredCount;
    var optsHtml=opts.map(function(o,oi){
      var sel=quizAnswers[idx]===oi;
      return '<button type="button" class="gel-optbtn gel-oc'+(oi%4)+(sel?' on':'')+'" data-gel-opt="'+idx+'_'+oi+'" aria-pressed="'+(sel?'true':'false')+'"><span class="gel-letter">'+String.fromCharCode(65+oi)+'</span><span class="gel-otext">'+esc(o)+'</span>'+(sel?'<span class="gel-optcheck">✓</span>':'')+'</button>';
    }).join('');
    var navBtns=qs.map(function(_,qi){
      var cls=qi===idx?'on':(quizAnswers[qi]!=null?'done':'');
      return '<button type="button" class="gel-dotbtn '+cls+'" data-gel-qnav="'+qi+'" aria-label="Ke soal '+(qi+1)+'" title="Soal '+(qi+1)+(cls==='done'?' (terjawab)':cls==='on'?' (soal ini)':' (belum dijawab)')+'">'+(qi+1)+'</button>';
    }).join('');
    return '<div class="gel-quiz-card">'
      +'<div class="gel-quiz-top"><div><div class="gel-eyebrow gel-quiz-eyebrow">KUIS · '+esc(m.title||'Modul')+'</div>'
      +'<div class="gel-quiz-count"><span class="gel-qbadge">SOAL '+(idx+1)+'</span><span class="gel-qof">dari '+qs.length+' soal</span></div></div>'
      +'<span class="gel-quiz-score-chip'+(answeredCount===qs.length?' full':'')+'">'+answeredCount+' / '+qs.length+' terjawab</span></div>'
      +'<div class="gel-quiz-progress"><span style="width:'+pct+'%"></span></div>'
      +'<div class="gel-qcard"><h2 class="gel-question">'+esc(q.q)+'</h2>'
      +'<div class="gel-options">'+optsHtml+'</div></div>'
      +'<div class="gel-legend"><span><i class="gel-dotbtn on"></i>Soal ini</span><span><i class="gel-dotbtn done"></i>Terjawab</span><span><i class="gel-dotbtn"></i>Belum dijawab ('+kosong+')</span></div>'
      +'<div class="gel-note" style="text-align:center;margin:10px 0 0">Pilih jawaban \u2014 soal berikutnya terbuka otomatis.</div>'
      +'<div class="gel-quiz-nav"><button type="button" class="gel-btn" id="gelQuizPrev" '+(idx===0?'disabled style="opacity:.45"':'')+'>← Sebelumnya</button><div class="gel-dots">'+navBtns+'</div>'
      +(idx<qs.length-1?'<button type="button" class="gel-btn pri" id="gelQuizNext">Selanjutnya →</button>':'<button type="button" class="gel-btn pri gel-submit" id="gelQuizSubmit">'+(quizBusy?'Menilai...':'Kumpulkan Jawaban ✓')+'</button>')
      +'</div><div class="gel-msg err" id="gelQuizErr"></div></div>';
  }
  function siswaRenderModule(){
    if(quizAutoT){clearTimeout(quizAutoT);quizAutoT=null;} /* navigasi manual / ganti tab membatalkan auto-lanjut yang tertunda */
    var ov=ovInner();
    var m=curMod;
    if(!m){siswaLoadHome();return;}
    var total=(m.questions||[]).length;
    var modIdx=((pubInfo&&pubInfo.modules)||[]).indexOf(m)+1;
    var tab=siswaTab==='kuis'?'kuis':'materi';
    var isDone=!!siswaCerts[m.id];
    ov.innerHTML='<div class="gel-shell">'
      +'<header class="gel-appbar"><button type="button" class="gel-back" id="gelBackBtn">← Kembali</button><div class="gel-brand" style="flex:1"><div class="gel-brand-txt"><span class="gel-brand-name">'+esc(m.title)+'</span><span class="gel-brand-sub">'+(m.kelas?'Kelas '+esc(m.kelas)+' · ':'')+total+' soal · lulus ≥ '+Number(m.pass||70)+'</span></div></div><span class="gel-badge '+(isDone?'done':'')+'">'+(isDone?'Selesai':'Belum selesai')+'</span></header>'
      +'<section class="gel-modhero"><div class="gel-eyebrow">MODUL '+pad2(modIdx||1)+'</div><h1>'+esc(m.title)+'</h1>'+(m.desc?'<p>'+esc(m.desc)+'</p>':'')+'<div class="gel-modmeta">'+(m.kelas?'<span class="gel-chip gold">Kelas '+esc(m.kelas)+'</span>':'')+'<span class="gel-chip">'+total+' soal</span><span class="gel-chip">Nilai minimal '+Number(m.pass||70)+'</span></div></section>'
      +'<div class="gel-tabs-bar"><button type="button" class="gel-tabbtn '+(tab==='materi'?'on':'')+'" data-gel-tab="materi">Materi</button><button type="button" class="gel-tabbtn '+(tab==='kuis'?'on':'')+'" data-gel-tab="kuis">Kuis ('+total+')</button></div>'
      +(tab==='kuis'?siswaQuizHtml():siswaMateriHtml())
      +'</div>';
    $('gelBackBtn').onclick=function(){curMod=null;siswaRenderHome();};
    var bh2=$('gelBackHome2');if(bh2)bh2.onclick=function(){curMod=null;siswaRenderHome();};
    ov.querySelectorAll('[data-gel-tab]').forEach(function(b){b.addEventListener('click',function(){siswaTab=b.getAttribute('data-gel-tab');quizIdx=0;siswaRenderModule();});});
    ov.querySelectorAll('[data-gel-opt]').forEach(function(b){b.addEventListener('click',function(){
      if(quizBusy)return;
      var p=b.getAttribute('data-gel-opt').split('_');
      var qIdx=Number(p[0]);
      quizAnswers[qIdx]=Number(p[1]);
      siswaRenderModule(); /* render ulang juga membatalkan timer auto-lanjut yang lama */
      setTimeout(function(){var card=document.querySelector('.gel-quiz-card');if(card)card.scrollIntoView({behavior:'smooth',block:'center'});},20);
      /* AUTO-LANJUT: begitu jawaban dipilih, soal berikutnya terbuka OTOMATIS
         tanpa menekan "Selanjutnya". Pada soal terakhir, bila SEMUA soal sudah
         terjawab, jawaban dikumpulkan otomatis. Mengganti pilihan pada soal yang
         sama membatalkan dan menjadwalkan ulang timer (salah klik masih bisa
         diperbaiki sebelum berpindah). Tombol Selanjutnya/Sebelumnya tetap ada
         untuk berpindah manual kapan saja. */
      var tot=((curMod&&curMod.questions)||[]).length;
      if(qIdx<tot-1){
        quizAutoT=setTimeout(function(){
          quizAutoT=null;
          if(quizBusy||!curMod)return;
          if(qIdx!==quizIdx||quizIdx>=tot-1)return;
          quizIdx++;siswaRenderModule();
          setTimeout(function(){var card=document.querySelector('.gel-quiz-card');if(card)card.scrollIntoView({behavior:'smooth',block:'center'});},20);
        },450);
      }else if(qIdx===tot-1){
        var answered=0;for(var ai=0;ai<tot;ai++)if(quizAnswers[ai]!=null&&quizAnswers[ai]>=0)answered++;
        if(answered===tot){
          var sb=$('gelQuizSubmit');if(sb){sb.disabled=true;sb.textContent='Mengumpulkan otomatis...';}
          quizAutoT=setTimeout(function(){quizAutoT=null;if(!quizBusy&&curMod)siswaSubmitQuiz();},900);
        }
      }
    });});
    var prev=$('gelQuizPrev');if(prev)prev.onclick=function(){if(quizIdx>0){quizIdx--;siswaRenderModule();setTimeout(function(){var card=document.querySelector('.gel-quiz-card');if(card)card.scrollIntoView({behavior:'smooth',block:'center'});},20);}};
    var next=$('gelQuizNext');if(next)next.onclick=function(){if(quizIdx<total-1){quizIdx++;siswaRenderModule();setTimeout(function(){var card=document.querySelector('.gel-quiz-card');if(card)card.scrollIntoView({behavior:'smooth',block:'center'});},20);}};
    ov.querySelectorAll('[data-gel-qnav]').forEach(function(b){b.addEventListener('click',function(){quizIdx=Number(b.getAttribute('data-gel-qnav'));siswaRenderModule();setTimeout(function(){var card=document.querySelector('.gel-quiz-card');if(card)card.scrollIntoView({behavior:'smooth',block:'center'});},20);});});
    var submit=$('gelQuizSubmit');if(submit)submit.onclick=siswaSubmitQuiz;
    gelScrollTop();
  }
  function siswaSubmitQuiz(){
    if(quizBusy||!curMod)return;
    var total=(curMod.questions||[]).length;
    var kosong=quizAnswers.filter(function(a){return a==null||a<0;}).length;
    if(kosong&&!window.confirm('Masih ada '+kosong+' soal belum dijawab. Kumpulkan sekarang?'))return;
    quizBusy=true;
    var btn=$('gelQuizSubmit');if(btn){btn.disabled=true;btn.textContent='Menilai...';}
    var answers=quizAnswers.map(function(a){return a==null?-1:a;});
    var body={slug:siswaSesi.slug,nisn:siswaSesi.nisn,moduleId:curMod.id,answers:answers};
    if(siswaSesi.auto)body.auto='1';else body.dob=siswaSesi.dob||'';
    apiPost('/grade',body).then(function(j){
      if(j.__status>=400)fail(j);
      if(j.logo){siswaSesi.logo=j.logo;if(pubInfo)pubInfo.logo=j.logo;try{localStorage.setItem(LS_SESI,JSON.stringify(siswaSesi));}catch(e){}}
      if(j.certProfile&&siswaSesi)siswaSesi.certProfile=j.certProfile||{};
      if(j.cert){siswaCerts[curMod.id]=j.cert;writeCerts(siswaSesi.slug, siswaSesi.nisn);}
      quizBusy=false;
      siswaRenderResult(j);
    }).catch(function(err){
      quizBusy=false;
      var e=$('gelQuizErr');if(e)e.textContent=err.message;
      if(btn){btn.disabled=false;btn.textContent='Kumpulkan Jawaban';}
    });
  }
  function siswaRenderResult(res){
    var ov=ovInner();
    var m=curMod||{};
    var score=Number(res.score||0);
    var passed=!!res.passed;
    var color=passed?'#0f9f6e':'#dc2626';
    var ring='conic-gradient('+color+' '+Math.max(0,Math.min(100,score))+'%,#e8eff9 0)';
    var total=(res.cert&&res.cert.total!=null)?res.cert.total:((m.questions||[]).length);
    var benar=Math.round(score*total/100);
    ov.innerHTML='<div class="gel-shell">'
      +'<header class="gel-appbar"><button type="button" class="gel-back" id="gelBackBtn">← Kembali</button><div class="gel-brand" style="flex:1"><div class="gel-brand-txt"><span class="gel-brand-name">Hasil Kuis</span><span class="gel-brand-sub">'+esc(m.title||'')+'</span></div></div><span class="gel-badge '+(passed?'done':'')+'">'+(passed?'Lulus':'Belum lulus')+'</span></header>'
      +'<div class="gel-result-card">'
      +'<div class="gel-score-ring" style="background:'+ring+'"><div class="gel-score-in"><b>'+score+'</b><span>DARI 100</span></div></div>'
      +'<div class="gel-eyebrow" style="color:'+(passed?'#0f9f6e':'#dc2626')+'">'+(passed?'SELAMAT, KAMU LULUS':'BELUM LULUS')+'</div>'
      +'<h1>'+(passed?'Sertifikat sudah terbit!':'Terus semangat, coba lagi!')+'</h1>'
      +'<div class="gel-note">'+esc(m.title||'Modul')+' · '+benar+' dari '+total+' soal benar · batas lulus '+Number(res.passScore||m.pass||70)+'</div>'
      +'<div class="gel-result-chips">'+(res.cert?'<span class="gel-chip on">Sertifikat '+esc(res.cert.code||'')+'</span>':'<span class="gel-chip off">Sertifikat belum terbit</span>')+'</div>'
      +'<div class="gel-result-actions">'
      +(passed?'<button type="button" class="gel-btn pri" id="gelSeeCert">Lihat Sertifikat</button>':'')
      +'<button type="button" class="gel-btn" id="gelRetryQuiz">Ulangi Kuis</button>'
      +'<button type="button" class="gel-btn" id="gelBackHome">Kembali ke Daftar Modul</button>'
      +'</div></div></div>';
    $('gelBackBtn').onclick=function(){curMod=null;siswaRenderHome();};
    $('gelBackHome').onclick=function(){curMod=null;siswaRenderHome();};
    $('gelRetryQuiz').onclick=function(){quizIdx=0;quizAnswers=[];for(var i=0;i<(m.questions||[]).length;i++)quizAnswers.push(null);quizBusy=false;siswaTab='kuis';siswaRenderModule();};
    if(res.passed&&res.cert)$('gelSeeCert').onclick=function(){siswaShowCert(res.cert);};
    gelScrollTop();
  }
  function siswaShowCert(cert){
    curCert=cert;certWho=null;certCp=null;
    var ov=ovInner();
    ov.innerHTML='<div class="gel-wrap">'
      +ovHead('Sertifikat Penyelesaian',(cert.school||pubInfo&&pubInfo.school||''),true,function(){curCert=null;siswaRenderHome();})
      +'<div class="gel-certbox"><div id="gelCertImg"><div class="gel-note">Menyiapkan sertifikat...</div></div>'
      +'<div class="gel-note" style="margin-top:10px">No. Sertifikat: <span class="gel-kbd">'+esc(cert.code||'-')+'</span></div>'
      +'<div class="gel-note">Tanggal penerbitan: <span class="gel-kbd">'+esc(dateShort(cert.issuedAt))+'</span></div>'
      +'<div class="gel-note">Scan <b>QR code</b> pada sertifikat &#8212; data lengkap (nama, sekolah, modul, nilai, tanggal) langsung tampil di halaman verifikasi.</div>'
      +'<div class="gel-row" style="justify-content:center;margin-top:8px">'
      +'<button type="button" class="gel-btn pri" id="gelCertPng">Unduh PNG</button>'
      +'<button type="button" class="gel-btn" id="gelCertPrint">Cetak</button>'
      +'</div></div></div>';
    $('gelBackBtn').onclick=function(){curCert=null;siswaRenderHome();};
    gelScrollTop();
    var logoSrc=(pubInfo&&pubInfo.logo)||(siswaSesi&&siswaSesi.logo)||'';
    function certLogoNote(){
      var el=$('gelCertImg');
      if(el){var msg=document.createElement('div');msg.className='gel-note';msg.textContent='Logo sekolah gagal dimuat \u2014 sertifikat memakai logo GURU SMART AI. Admin perlu menyimpan ulang logo E-Learning.';el.appendChild(msg);}
    }
    /* Lingkaran medali sertifikat SELALU bergambar logo:
       1) logo sekolah dari server; 2) bila gagal dimuat -> logo GURU SMART AI bawaan;
       3) bila sesi lama tidak membawa logo, ambil dulu logo terkini dari server. */
    function tryCertLogo(srcs,schoolFailed){
      if(!srcs.length){paintCert(null);if(schoolFailed)certLogoNote();return;}
      var logo=new Image();
      logo.crossOrigin='anonymous'; /* cegah kanvas tertaint bila logo berupa URL */
      logo.onload=function(){paintCert(logo);if(schoolFailed)certLogoNote();};
      logo.onerror=function(){tryCertLogo(srcs.slice(1),schoolFailed||srcs[0]!==CERT_FALLBACK_LOGO);};
      logo.src=srcs[0];
    }
    if(logoSrc){tryCertLogo([logoSrc,CERT_FALLBACK_LOGO],false);}
    else{
      apiGet('/public?slug='+encodeURIComponent((siswaSesi&&siswaSesi.slug)||'')).then(function(j){
        var lv=(j&&j.__status<400&&j.logo)?String(j.logo):'';
        if(lv){if(siswaSesi)siswaSesi.logo=lv;if(pubInfo)pubInfo.logo=lv;}
        tryCertLogo(lv?[lv,CERT_FALLBACK_LOGO]:[CERT_FALLBACK_LOGO],false);
      }).catch(function(){tryCertLogo([CERT_FALLBACK_LOGO],false);});
    }
  }
  function dateShort(v){
    var d=v?new Date(v):new Date();
    if(isNaN(d.getTime()))d=new Date();
    return d.getDate()+' '+BULAN[d.getMonth()]+' '+d.getFullYear();
  }
  /* ===== QR CODE GENERATOR (byte mode, koreksi kesalahan level M, versi otomatis 1-10).
     Implementasi algoritme QR standar ISO/IEC 18004, diadaptasi dari qrcode-generator
     (c) Kazuhiko Arase — lisensi MIT. Disematkan agar sertifikat dapat menggambar QR
     tanpa dependensi daring; QR berisi tautan verifikasi yang saat discan menampilkan
     data sertifikat (nama, sekolah, modul, nilai, tanggal penerbitan, kode). ===== */
  function certQR(text){
    var EXP=new Array(256),LOG=new Array(256);
    (function(){var i;for(i=0;i<8;i++)EXP[i]=1<<i;for(i=8;i<256;i++)EXP[i]=EXP[i-4]^EXP[i-5]^EXP[i-6]^EXP[i-8];for(i=0;i<255;i++)LOG[EXP[i]]=i;})();
    function gexp(n){while(n>=255)n-=255;while(n<0)n+=255;return EXP[n];}
    function glog(n){if(n<1)throw new Error('glog');return LOG[n];}
    function gmul(a,b){if(a===0||b===0)return 0;return EXP[(LOG[a]+LOG[b])%255];}
    /* Polinomial GF(256) (koefisien pangkat tertinggi dulu) */
    function Poly(num){var o=0;while(o<num.length&&num[o]===0)o++;this.num=num.slice(o);if(!this.num.length)this.num=[0];}
    Poly.prototype.mul=function(e){var r=new Array(this.num.length+e.num.length-1);for(var i=0;i<r.length;i++)r[i]=0;
      for(var i=0;i<this.num.length;i++){var a=this.num[i];if(!a)continue;for(var j=0;j<e.num.length;j++){var b=e.num[j];if(!b)continue;r[i+j]^=gmul(a,b);}}
      return new Poly(r);};
    Poly.prototype.mod=function(e){
      var num=this.num.slice(),ec=e.num.length;
      for(var j=0;j+ec<=num.length;j++){
        if(num[j]===0)continue;
        var ratio=gexp(glog(num[j])-glog(e.num[0]));
        for(var i=0;i<ec;i++)num[j+i]^=gmul(e.num[i],ratio);
      }
      return new Poly(num.slice(num.length-ec+1));};
    /* bit buffer */
    function BitBuf(){this.buf=[];this.len=0;}
    BitBuf.prototype.put=function(num,length){for(var i=0;i<length;i++)this.putBit(((num>>>(length-i-1))&1)===1);};
    BitBuf.prototype.putBit=function(bit){if(this.buf.length<<3<=this.len)this.buf.push(0);if(bit)this.buf[Math.floor(this.len/8)]|=(0x80>>>(this.len%8));this.len++;};
    /* tabel RS block (level M, versi 1..10): [jumlahBlok,total,data,...] */
    var RS_M=[[1,26,16],[1,44,28],[1,70,44],[2,50,32],[2,67,43],[4,43,27],[4,49,31],[2,60,38,2,61,39],[3,58,36,2,59,37],[4,69,43,1,70,44]];
    /* posisi alignment pattern versi 1..10 */
    var ALIGN=[[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50]];
    var G15=(1<<10)|(1<<8)|(1<<5)|(1<<4)|(1<<2)|(1<<1)|1;
    var G15_MASK=(1<<14)|(1<<12)|(1<<10)|(1<<4)|(1<<1);
    var G18=(1<<12)|(1<<11)|(1<<10)|(1<<9)|(1<<8)|(1<<5)|(1<<2)|1;
    function bchDigit(d){var n=0;while(d!==0){n++;d>>>=1;}return n;}
    function bchInfo(data){var d=data<<10;while(bchDigit(d)-bchDigit(G15)>=0)d^=G15<<(bchDigit(d)-bchDigit(G15));return ((data<<10)|d)^G15_MASK;}
    function bchVersion(data){var d=data<<12;while(bchDigit(d)-bchDigit(G18)>=0)d^=G18<<(bchDigit(d)-bchDigit(G18));return (data<<12)|d;}
    function maskFn(p,i,j){switch(p){
      case 0:return (i+j)%2===0;case 1:return i%2===0;case 2:return j%3===0;case 3:return (i+j)%3===0;
      case 4:return (Math.floor(i/2)+Math.floor(j/3))%2===0;case 5:return (i*j)%2+(i*j)%3===0;
      case 6:return ((i*j)%2+(i*j)%3)%2===0;case 7:return ((i*j)%3+(i+j)%2)%2===0;}return false;}
    function lostPoint(m,mc){
      var lost=0,dark=0,r,c,run;
      for(r=0;r<mc;r++)for(c=0;c<mc;c++)if(m[r][c])dark++;
      /* N1: barisan >=5 searah */
      for(r=0;r<mc;r++){
        c=0;
        while(c<mc){run=1;while(c+run<mc&&m[r][c+run]===m[r][c])run++;if(run>=5)lost+=3+(run-5);c+=run;}
        run=0;
        for(var rr=0;rr<mc;rr++){if(m[rr][r]===((rr>0)?m[rr-1][r]:null))run++;else{if(run>=5)lost+=3+(run-5);run=1;}}
        if(run>=5)lost+=3+(run-5);
      }
      /* N2: blok 2x2 senada */
      for(r=0;r<mc-1;r++)for(c=0;c<mc-1;c++){var v=m[r][c];if(v===m[r][c+1]&&v===m[r+1][c]&&v===m[r+1][c+1])lost+=3;}
      /* N3: pola 1011101 + 4 kosong */
      for(r=0;r<mc;r++)for(c=0;c<mc-10;c++){
        var s='';for(var k=0;k<11;k++)s+=m[r][c+k]?'1':'0';
        if(s==='10111010000'||s==='00001011101')lost+=40;
      }
      for(c=0;c<mc;c++)for(r=0;r<mc-10;r++){
        var s2='';for(var k2=0;k2<11;k2++)s2+=m[r+k2][c]?'1':'0';
        if(s2==='10111010000'||s2==='00001011101')lost+=40;
      }
      /* N4: rasio gelap */
      var pct=dark*100/(mc*mc);lost+=Math.floor(Math.abs(pct-50)/5)*10;
      return lost;
    }
    function build(version,mask,modules){
      var mc=version*4+17,i,r,c;
      for(i=0;i<mc;i++){modules[i]=[];for(var j=0;j<mc;j++)modules[i][j]=null;}
      /* finder + separator */
      function probe(px,py){for(r=-1;r<=7;r++)for(c=-1;c<=7;c++){var rr=py+r,cc=px+c;if(rr<0||mc<=rr||cc<0||mc<=cc)continue;
        var dark=(0<=r&&r<=6&&(c===0||c===6))||(0<=c&&c<=6&&(r===0||r===6))||(2<=r&&r<=4&&2<=c&&c<=4);
        modules[rr][cc]=dark;}}
      probe(0,0);probe(mc-7,0);probe(0,mc-7);
      /* alignment — digambar SEBELUM timing agar posisi yang menumpang timing tetap tergambar */
      var pos=ALIGN[version-1];
      for(r=0;r<pos.length;r++)for(c=0;c<pos.length;c++){
        var ar=pos[r],ac=pos[c];
        if(modules[ar][ac]!==null)continue;
        for(var dr=-2;dr<=2;dr++)for(var dc=-2;dc<=2;dc++){
          modules[ar+dr][ac+dc]=(Math.abs(dr)===2||Math.abs(dc)===2||(dr===0&&dc===0));
        }
      }
      /* timing */
      for(i=8;i<mc-8;i++){if(modules[6][i]===null)modules[6][i]=(i%2===0);if(modules[i][6]===null)modules[i][6]=(i%2===0);}
      /* format info (level M = bits 00) */
      var bits=bchInfo(0<<3|mask);
      for(i=0;i<15;i++){var mod=((bits>>i)&1)===1;
        if(i<6)modules[i][8]=mod;else if(i<8)modules[i+1][8]=mod;else modules[mc-15+i][8]=mod;}
      for(i=0;i<15;i++){var mod2=((bits>>i)&1)===1;
        if(i<8)modules[8][mc-i-1]=mod2;else if(i<9)modules[8][15-i-1+1]=mod2;else modules[8][15-i-1]=mod2;}
      modules[mc-8][8]=true;
      /* version info (v>=7) */
      if(version>=7){var vb=bchVersion(version);
        for(i=0;i<18;i++){var vm=((vb>>i)&1)===1;
          modules[Math.floor(i/3)][i%3+mc-8-3]=vm;
          modules[i%3+mc-8-3][Math.floor(i/3)]=vm;}}
      return mc;
    }
    function mapData(modules,mc,bytes,mask){
      var inc=-1,row=mc-1,bitIndex=7,byteIndex=0;
      for(var col=mc-1;col>0;col-=2){
        if(col===6)col--;
        while(true){
          for(var c=0;c<2;c++){
            if(modules[row][col-c]!==null)continue;
            var v=byteIndex<bytes.length?bytes[byteIndex]:0;
            var dark=((v>>>bitIndex)&1)===1;
            if(maskFn(mask,row,col-c))dark=!dark;
            modules[row][col-c]=dark;
            bitIndex--;
            if(bitIndex===-1){byteIndex++;bitIndex=7;}
          }
          row+=inc;
          if(row<0||mc<=row){row-=inc;inc=-inc;break;}
        }
      }
    }
    /* encode data (mode byte, UTF-8) */
    function encodeBytes(version,text){
      var bb=new BitBuf(),i,n,g;
      bb.put(4,4);
      var bytes=[];
      var t=unescape(encodeURIComponent(text));
      for(i=0;i<t.length;i++)bytes.push(t.charCodeAt(i)&0xff);
      bb.put(bytes.length,(version>=10)?16:8);
      for(i=0;i<bytes.length;i++)bb.put(bytes[i],8);
      var blocks=RS_M[version-1],totalData=0;
      var sizes=[];
      for(g=0;g<blocks.length;g+=3){for(n=0;n<blocks[g];n++){sizes.push(blocks[g+2]);totalData+=blocks[g+2];}}
      if(bb.len+4<=totalData*8)bb.put(0,4);
      while(bb.len%8!==0)bb.putBit(false);
      var pad=0;
      while(bb.len<totalData*8){bb.put((pad++%2===0)?0xEC:0x11,8);}
      var raw=[];
      for(i=0;i<bb.buf.length;i++)raw.push(bb.buf[i]&0xff);
      /* potong blok + Reed-Solomon (ecc = sisa dari data*x^ec mod g(x)) */
      var dcData=[],ecData=[],maxDc=0,maxEc=0,idx=0;
      for(g=0;g<blocks.length;g+=3){
        var cnt=blocks[g],tot=blocks[g+1],dc=blocks[g+2],ec=tot-dc;
        var rsPoly=new Poly([1]);
        for(i=0;i<ec;i++)rsPoly=rsPoly.mul(new Poly([1,gexp(i)]));
        for(n=0;n<cnt;n++){
          var d=raw.slice(idx,idx+dc);idx+=dc;dcData.push(d);
          var modp=new Poly(d.concat(new Array(ec).fill(0))).mod(rsPoly);
          var ecc=modp.num.slice();while(ecc.length<ec)ecc.unshift(0);
          ecData.push(ecc);
          if(dc>maxDc)maxDc=dc;if(ec>maxEc)maxEc=ec;
        }
      }
      /* interleave data lalu ecc */
      var out=[];
      for(i=0;i<maxDc;i++)for(var r2=0;r2<dcData.length;r2++)if(i<dcData[r2].length)out.push(dcData[r2][i]);
      for(i=0;i<maxEc;i++)for(var r3=0;r3<ecData.length;r3++)if(i<ecData[r3].length)out.push(ecData[r3][i]);
      return out;
    }
    /* pilih versi terkecil yang muat (kapasitas byte level M v1..v10) */
    function pickVersion(text){
      var t=unescape(encodeURIComponent(text));
      var cap=[14,26,42,62,84,106,122,152,180,210];
      for(var v=1;v<=10;v++){var need=t.length+((v>=10)?2:1);if(need<=cap[v-1])return v;}
      return 10;
    }
    var text=String(text||'');
    var version=pickVersion(text);
    if(!text||unescape(encodeURIComponent(text)).length>210)throw new Error('Teks QR terlalu panjang (maks 210 karakter).');
    var bytes=encodeBytes(version,text);
    var best=null,bestLost=Infinity,bestMask=0;
    for(var p=0;p<8;p++){
      var modules=[];var mc=build(version,p,modules);
      mapData(modules,mc,bytes,p);
      var lp=lostPoint(modules,mc);
      if(lp<bestLost){bestLost=lp;bestMask=p;best=modules;}
    }
    var mc=version*4+17;
    return {
      size:mc,
      isDark:function(r,c){return !!best[r][c];},
      version:version,mask:bestMask
    };
  }
  /* ===== ornamen & gambar sertifikat gaya PIAGAM PENGHARGAAN CETAKAN SEKOLAH:
     latar krem bertekstur batik, bingkai emas, segitiga sudut, logo sekolah di
     tengah atas, stempel, QR verifikasi kiri bawah, segel emas kanan bawah ===== */
  function certDiamond(x,cx,cy,r){x.beginPath();x.moveTo(cx,cy-r);x.lineTo(cx+r,cy);x.lineTo(cx,cy+r);x.lineTo(cx-r,cy);x.closePath();}
  function certStar(x,cx,cy,ro,ri){x.beginPath();for(var i=0;i<10;i++){var a=-Math.PI/2+i*Math.PI/5,r=(i%2)?ri:ro;if(i===0)x.moveTo(cx+r*Math.cos(a),cy+r*Math.sin(a));else x.lineTo(cx+r*Math.cos(a),cy+r*Math.sin(a));}x.closePath();}
  /* segel emas berpita (kanan bawah, menyeimbangkan QR di kiri) */
  function certSeal(x,cx,cy,r){
    x.save();
    x.fillStyle='#1d4e89';
    x.beginPath();x.moveTo(cx-r*0.34,cy+r*0.5);x.lineTo(cx-r*0.98,cy+r*1.62);x.lineTo(cx-r*0.42,cy+r*1.34);x.lineTo(cx-r*0.02,cy+r*1.66);x.closePath();x.fill();
    x.beginPath();x.moveTo(cx+r*0.34,cy+r*0.5);x.lineTo(cx+r*0.98,cy+r*1.62);x.lineTo(cx+r*0.42,cy+r*1.34);x.lineTo(cx-r*0.02,cy+r*1.66);x.closePath();x.fill();
    x.fillStyle='#12315c';
    x.beginPath();x.moveTo(cx-r*0.34,cy+r*0.5);x.lineTo(cx-r*0.62,cy+r*1.08);x.lineTo(cx-r*0.2,cy+r*0.92);x.closePath();x.fill();
    x.beginPath();x.moveTo(cx+r*0.34,cy+r*0.5);x.lineTo(cx+r*0.62,cy+r*1.08);x.lineTo(cx+r*0.2,cy+r*0.92);x.closePath();x.fill();
    x.fillStyle='#c89212';
    for(var i=0;i<36;i++){var a=i*Math.PI/18;x.beginPath();x.arc(cx+r*Math.cos(a),cy+r*Math.sin(a),r*0.14,0,Math.PI*2);x.fill();}
    var g=x.createRadialGradient(cx-r*0.3,cy-r*0.3,r*0.2,cx,cy,r);
    g.addColorStop(0,'#f2dc9b');g.addColorStop(0.55,'#d9a520');g.addColorStop(1,'#b8860b');
    x.fillStyle=g;x.beginPath();x.arc(cx,cy,r,0,Math.PI*2);x.fill();
    x.strokeStyle='#fff8e1';x.lineWidth=2.5;x.beginPath();x.arc(cx,cy,r*0.78,0,Math.PI*2);x.stroke();
    x.strokeStyle='rgba(255,248,225,0.75)';x.lineWidth=1.2;x.beginPath();x.arc(cx,cy,r*0.68,0,Math.PI*2);x.stroke();
    certStar(x,cx,cy,r*0.44,r*0.18);x.fillStyle='#fff8e1';x.fill();x.strokeStyle='#a87808';x.lineWidth=1.4;x.stroke();
    x.restore();
  }
  function certSpaced(x,txt,cx,y,spacing){
    var ws=[],total=0,i;
    for(i=0;i<txt.length;i++){ws[i]=x.measureText(txt[i]).width;total+=ws[i]+spacing;}
    total-=spacing;
    var px=cx-total/2;
    for(i=0;i<txt.length;i++){x.fillText(txt[i],px+ws[i]/2,y);px+=ws[i]+spacing;}
  }
  function certFitFont(x,txt,yy,size,maxW,fontTpl,color){
    x.font=fontTpl.replace('{S}',size);
    var w=x.measureText(txt).width;
    if(w>maxW){size=Math.max(20,Math.floor(size*maxW/w));x.font=fontTpl.replace('{S}',size);}
    x.fillStyle=color;x.fillText(txt,700,yy);
    return size;
  }
  function certFit(x,txt,yy,size,weight,style,color,maxW){
    x.font=(style?style+' ':'')+(weight||'700')+' '+size+'px Georgia, "Times New Roman", serif';
    var w=x.measureText(txt).width;
    if(w>maxW){size=Math.max(11,Math.floor(size*maxW/w));x.font=(style?style+' ':'')+(weight||'700')+' '+size+'px Georgia, "Times New Roman", serif';}
    x.fillStyle=color;x.fillText(txt,700,yy);
    return size;
  }
  /* segitiga sudut emas-coklat (kiri atas / kanan bawah) */
  function certTri(x,sx,sy,dx,dy){
    x.save();x.translate(sx,sy);x.scale(dx,dy);
    x.fillStyle='#7a4520';
    x.beginPath();x.moveTo(0,0);x.lineTo(146,0);x.lineTo(0,146);x.closePath();x.fill();
    x.fillStyle='#d9a520';
    x.beginPath();x.moveTo(0,0);x.lineTo(104,0);x.lineTo(0,104);x.closePath();x.fill();
    x.fillStyle='#fdf5e0';
    x.beginPath();x.moveTo(0,0);x.lineTo(52,0);x.lineTo(0,52);x.closePath();x.fill();
    x.restore();
  }
  /* stempel ungu transparan dengan teks melingkar (di area tanda tangan) */
  function certStamp(x,cx,cy,r,txt){
    x.save();x.translate(cx,cy);x.rotate(-0.09);
    var ink='rgba(96,78,152,0.62)';
    x.strokeStyle=ink;x.lineWidth=3;
    x.beginPath();x.arc(0,0,r,0,Math.PI*2);x.stroke();
    x.lineWidth=1.3;x.beginPath();x.arc(0,0,r-6,0,Math.PI*2);x.stroke();
    x.fillStyle=ink;x.font='800 11px Georgia, "Times New Roman", serif';
    x.textAlign='center';x.textBaseline='middle';
    var chars=(txt||'GURU SMART AI').toUpperCase().replace(/[^A-Z0-9 .\-]/g,'').split('');
    if(chars.length>26)chars=chars.slice(0,26);
    var n=chars.length;
    for(var i=0;i<n;i++){
      var a=(-Math.PI/2-1.18)+i*(2.36/Math.max(1,n-1));
      x.save();x.translate((r-15)*Math.cos(a),(r-15)*Math.sin(a));
      x.rotate(a+Math.PI/2);
      x.fillText(chars[i],0,0);
      x.restore();
    }
    certStar(x,0,0,r*0.44,r*0.18);
    x.lineWidth=1.7;x.stroke();
    x.restore();
  }
  /* coretan tanda tangan (pengganti gambar tanda tangan asli) */
  function certSign(x,cx,y){
    x.strokeStyle='rgba(28,38,66,0.8)';x.lineWidth=2.2;x.lineCap='round';
    x.beginPath();
    x.moveTo(cx-70,y-6);
    x.bezierCurveTo(cx-40,y-30,cx-14,y-26,cx+4,y-12);
    x.bezierCurveTo(cx+22,y+2,cx+42,y-24,cx+66,y-10);
    x.stroke();
    x.beginPath();
    x.moveTo(cx-58,y-14);
    x.quadraticCurveTo(cx-10,y-32,cx+34,y-16);
    x.stroke();
    x.lineCap='butt';
  }
  /* gambar QR pada canvas (dengan zona tenang putih + bingkai emas) */
  function certQRDraw(x,qr,X,Y,size){
    var q=8;
    x.fillStyle='#ffffff';
    x.fillRect(X-q,Y-q,size+q*2,size+q*2);
    x.strokeStyle='#d9a520';x.lineWidth=2;
    x.strokeRect(X-q,Y-q,size+q*2,size+q*2);
    x.fillStyle='#151522';
    var n=qr.size,s=size/n;
    for(var r=0;r<n;r++)for(var c=0;c<n;c++)if(qr.isDark(r,c))x.fillRect(X+c*s,Y+r*s,s+0.35,s+0.35);
  }
  function paintCert(logo,signImg,stampImg,studentImg,ready){
    var who=certWho||(siswaSesi||{});
    var cp=certCp||(siswaSesi&&siswaSesi.certProfile)||{};
    if(!ready){
      function loadAsset(src){return new Promise(function(resolve){
        if(!src){resolve(null);return;}var im=new Image();im.crossOrigin='anonymous';
        im.onload=function(){resolve(im);};im.onerror=function(){resolve(null);};im.src=src;
      });}
      /* Ambil ulang profil melalui NISN saat sertifikat dibuka. Ini memperbarui
         sesi lama yang dibuat sebelum foto siswa disinkronkan ke E-Learning. */
      var refresh=Promise.resolve();
      if(!certWho&&siswaSesi&&siswaSesi.slug&&siswaSesi.nisn){
        var loginBody={slug:siswaSesi.slug,nisn:siswaSesi.nisn};
        if(siswaSesi.auto)loginBody.auto='1';else if(siswaSesi.dob)loginBody.dob=siswaSesi.dob;
        refresh=apiPost('/login',loginBody).then(function(j){
          if(j&&j.__status<400&&j.student){
            siswaSesi.name=j.student.name||j.student.nama||siswaSesi.name;
            siswaSesi.className=j.student.className||j.student.class_name||j.student.kelas||siswaSesi.className;
            /* Terima semua nama kolom foto yang umum dipakai tabel Data Siswa.
               Jangan timpa foto sesi lama dengan nilai kosong dari respons API. */
            var refreshedPhoto=j.student.photo||j.student.photo_url||j.student.foto_siswa||j.student.foto||j.student.avatar_url||j.student.image_url||j.student.student_photo||j.student.photo_path;
            siswaSesi.photo=fixStorageUrl(refreshedPhoto)||siswaSesi.photo||'';
            try{localStorage.setItem(LS_SESI,JSON.stringify(siswaSesi));}catch(e){}
          }
        }).catch(function(){});
      }
      refresh.then(function(){
        return Promise.all([loadAsset(cp.sign),loadAsset(cp.stamp),loadAsset(who.photo)]);
      }).then(function(imgs){paintCert(logo,imgs[0],imgs[1],imgs[2],true);});
      return;
    }
    var W=1400,H=990;
    var c=document.createElement('canvas');c.width=W*2;c.height=H*2; /* render 2x agar hasil cetakan tajam */
    var x=c.getContext('2d');x.scale(2,2);
    var cert=curCert||{};
    var school=trim(cert.school||(pubInfo&&pubInfo.school)||'SEKOLAH');
    /* ---- latar krem + motif batik daun (meniru kertas piagam) ---- */
    var bg=x.createLinearGradient(0,0,0,H);
    bg.addColorStop(0,'#fefcf4');bg.addColorStop(0.5,'#f8f1dd');bg.addColorStop(1,'#fefcf4');
    x.fillStyle=bg;x.fillRect(0,0,W,H);
    x.strokeStyle='rgba(168,132,58,0.15)';x.lineWidth=1;
    for(var py=26;py<H-10;py+=46){
      for(var px=((Math.round(py/46)%2)?23:46);px<W-8;px+=46){
        x.save();x.translate(px,py);x.rotate(0.7854);
        x.beginPath();x.ellipse(0,0,10,3.6,0,0,Math.PI*2);x.stroke();
        x.beginPath();x.moveTo(-5,0);x.lineTo(5,0);x.stroke();
        x.restore();
      }
    }
    /* ---- bingkai emas ganda ---- */
    x.strokeStyle='#d9a520';x.lineWidth=3;x.strokeRect(22,22,W-44,H-44);
    x.lineWidth=1.3;x.strokeRect(32,32,W-64,H-64);
    /* ---- segitiga sudut kiri atas & kanan bawah ---- */
    certTri(x,0,0,1,1);certTri(x,W,H,-1,-1);
    /* ---- ornamen diamond kiri atas & kanan atas (logo sekolah kini di tengah atas) ---- */
    x.fillStyle='#d9a520';certDiamond(x,126,122,12);x.fill();
    x.fillStyle='#b8860b';certDiamond(x,126,122,5);x.fill();
    x.fillStyle='#d9a520';certDiamond(x,W-126,122,12);x.fill();
    x.fillStyle='#b8860b';certDiamond(x,W-126,122,5);x.fill();
    /* ---- isi sertifikat ---- */
    x.textAlign='center';x.textBaseline='middle';
    /* ---- logo sertifikat tengah atas (menggantikan topi wisuda): medali putih berlingkar emas ---- */
    var ccx=700,ccy=162;
    if(logo&&logo.width){
      try{
        x.fillStyle='#ffffff';x.beginPath();x.arc(ccx,ccy,68,0,Math.PI*2);x.fill();
        x.strokeStyle='#d9a520';x.lineWidth=2.5;x.beginPath();x.arc(ccx,ccy,68,0,Math.PI*2);x.stroke();
        var lw2=logo.width,lh2=logo.height,sc=Math.min(94/lw2,94/lh2);
        x.save();x.beginPath();x.arc(ccx,ccy,64,0,Math.PI*2);x.clip();
        x.drawImage(logo,ccx-lw2*sc/2,ccy-lh2*sc/2,lw2*sc,lh2*sc);x.restore();
      }catch(e){}
    }else{
      x.fillStyle='#d9a520';certDiamond(x,ccx,ccy,12);x.fill();
      x.fillStyle='#b8860b';certDiamond(x,ccx,ccy,5);x.fill();
    }
    x.fillStyle='#d9a520';certDiamond(x,700,246,11);x.fill();
    x.fillStyle='#b8860b';certDiamond(x,700,246,4.5);x.fill();
    x.fillStyle='#5d3413';x.font='800 60px Georgia, "Times New Roman", serif';
    certSpaced(x,'SERTIFIKAT',700,280,16);
    x.fillStyle='#9d3527';x.font='700 25px Georgia, "Times New Roman", serif';
    certSpaced(x,'PENYELESAIAN E-LEARNING',700,322,7);
    x.fillStyle='#3a4c64';x.font='600 18px Georgia, "Times New Roman", serif';
    certSpaced(x,'NOMOR INDUK SISWA : '+(who.nisn?who.nisn:'-'),700,356,1.2);
    x.fillStyle='#6a7c95';x.font='italic 500 17px Georgia, "Times New Roman", serif';
    x.fillText('Dengan bangga dan penuh penghargaan,',700,388);
    x.fillStyle='#1e3a66';x.font='italic 700 26px Georgia, "Times New Roman", serif';
    x.fillText('Diberikan Kepada :',700,420);
    /* nama siswa (huruf tulis besar) */
    certFitFont(x,who.name||'Siswa',476,64,1160,
      '800 {S}px Arial, sans-serif','#10284a');
    x.fillStyle='#6a7c95';x.font='italic 500 17px Georgia, "Times New Roman", serif';
    x.fillText('Sebagai :',700,530);
    certFit(x,cert.moduleTitle||'Modul E-Learning',566,30,'800','','#14335e',980);
    x.fillStyle='#31445e';x.font='500 16.5px Georgia, "Times New Roman", serif';
    x.fillText('Kegiatan Belajar Mandiri melalui Portal E-Learning',700,602);
    var kls=who.className?(' \u2014 Kelas '+who.className):'';
    certFit(x,(school+kls).toUpperCase(),630,19,'800','','#22355a',1040);
    x.fillStyle='#0c7a4d';x.font='700 16.5px Georgia, "Times New Roman", serif';
    x.fillText('Nilai akhir: '+(cert.score!=null?cert.score:'-')+(cert.total?(' dari '+cert.total+' soal benar'):'')+' \u2014 dinyatakan LULUS',700,658);
    x.fillStyle='#6a7c95';x.font='italic 500 15px Georgia, "Times New Roman", serif';
    x.fillText('Demikian sertifikat ini diberikan untuk dapat dipergunakan sebagaimana mestinya.',700,692);
    x.fillStyle='#22355a';x.font='600 18px Georgia, "Times New Roman", serif';
    x.fillText('Mengetahui Kepala Sekolah:',700,722);
    function drawFit(im,cx,cy,w,h){if(!im||!im.width)return;var k=Math.min(w/im.width,h/im.height);x.drawImage(im,cx-im.width*k/2,cy-im.height*k/2,im.width*k,im.height*k);}
    drawFit(signImg,700,782,210,82);
    drawFit(stampImg,650,784,110,100);
    x.strokeStyle='#33475e';x.lineWidth=1.5;
    x.beginPath();x.moveTo(510,837);x.lineTo(890,837);x.stroke();
    x.font='bold 26px Arial, sans-serif';var pn=String(cp.name||'Kepala Sekolah');var pw=x.measureText(pn).width;if(pw>700)x.font='bold '+Math.max(14,Math.floor(26*700/pw))+'px Arial, sans-serif';x.fillStyle='#10284a';x.fillText(pn,700,859);
    x.fillStyle='#22355a';x.font='700 18px Arial, sans-serif';
    if(cp.nik)x.fillText('NIK: '+cp.nik,700,892);
    /* ---- QR verifikasi kiri bawah: saat discan, data sertifikat tampil ---- */
    try{
      var qr=certQR('https://guru-smart-ai.web.id/api/lms/cert?code='+(cert.code||''));
      certQRDraw(x,qr,110,700,148);
    }catch(e){
      x.fillStyle='#ffffff';x.fillRect(102,692,164,164);
      x.strokeStyle='#d9a520';x.lineWidth=2;x.strokeRect(102,692,164,164);
      x.fillStyle='#5a6f8b';x.font='500 12px Georgia, "Times New Roman", serif';
      x.fillText('QR tidak tersedia',184,774);
    }
    x.fillStyle='#22355a';x.font='700 14px Georgia, "Times New Roman", serif';
    x.fillText('Nomor Sertifikat:',184,880);
    x.fillStyle='#12315c';x.font='900 17px Georgia, "Times New Roman", serif';
    x.fillText(cert.code||'-',184,904);
    x.fillStyle='#5a6f8b';x.font='500 12.5px Georgia, "Times New Roman", serif';
    x.fillText('Diterbitkan: '+dateShort(cert.issuedAt),184,924);
    /* ---- foto siswa kanan bawah: diambil dari Data Siswa aplikasi ---- */
    var photoX=1152,photoY=710,photoW=128,photoH=160;
    x.save();
    x.fillStyle='#ffffff';x.fillRect(photoX-7,photoY-7,photoW+14,photoH+14);
    x.strokeStyle='#d9a520';x.lineWidth=3;x.strokeRect(photoX-7,photoY-7,photoW+14,photoH+14);
    if(studentImg&&studentImg.width){
      var pk=Math.max(photoW/studentImg.width,photoH/studentImg.height);
      var pw=studentImg.width*pk,ph=studentImg.height*pk;
      x.beginPath();x.rect(photoX,photoY,photoW,photoH);x.clip();
      x.drawImage(studentImg,photoX+(photoW-pw)/2,photoY+(photoH-ph)/2,pw,ph);
    }else{
      x.fillStyle='#f1f5f9';x.fillRect(photoX,photoY,photoW,photoH);
      x.fillStyle='#64748b';x.font='700 13px Arial, sans-serif';x.textAlign='center';
      x.fillText('FOTO SISWA',photoX+photoW/2,photoY+photoH/2);
    }
    x.restore();
    /* Nama lengkap siswa ditampilkan tepat di bawah foto asli. */
    var studentFullName=String(who.name||cert.name||'Siswa').trim();
    x.save();
    x.textAlign='center';x.fillStyle='#10284a';
    x.font='800 15px Arial, sans-serif';
    var nameWidth=x.measureText(studentFullName).width;
    if(nameWidth>190)x.font='800 '+Math.max(10,Math.floor(15*190/nameWidth))+'px Arial, sans-serif';
    x.fillText(studentFullName,photoX+photoW/2,photoY+photoH+25,190);
    x.restore();
    /* footer */
    x.fillStyle='#8fa2b8';x.font='500 12.5px Georgia, "Times New Roman", serif';
    x.fillText('Diterbitkan otomatis melalui E-Learning GURU SMART AI \u2014 guru-smart-ai.web.id',700,948);
    var url=c.toDataURL('image/png');
    var box=$('gelCertImg');
    if(box)box.innerHTML='<img alt="Sertifikat" src="'+url+'"/>';
    var png=$('gelCertPng'),pr=$('gelCertPrint');
    if(png)png.onclick=function(){
      var a=document.createElement('a');a.href=url;a.download='sertifikat-elearning-'+((cert.code||'el').replace(/[^A-Za-z0-9-]/g,''))+'.png';document.body.appendChild(a);a.click();a.remove();
    };
    if(pr)pr.onclick=function(){
      var w=window.open('','_blank');
      if(!w){alert('Izinkan pop-up untuk mencetak sertifikat.');return;}
      w.document.write('<!doctype html><html><head><title>Sertifikat E-Learning</title><style>@page{size:landscape;margin:0}body{margin:0;text-align:center}img{width:100%;max-height:100vh}</style></head><body><img src="'+url+'" onload="window.print()"/></body></html>');
      w.document.close();
    };
  }

  /* ================================================================
     PANEL GURU (di dalam aplikasi, kontainer #content)
     ================================================================ */
  function guruShell(){
    var c=$('content');
    if(!c)return null;
    return c;
  }
  var guruTab='modul';
  var lastCerts=[],lastAttempts=[],resultsLoaded=false;
  function aiCountOptions(sel){
    var out='';
    for(var n=5;n<=50;n+=5)out+='<option value="'+n+'"'+(Number(sel)===n?' selected':'')+'>'+n+' soal</option>';
    return out;
  }
  function guruRender(){
    var c=guruShell();
    if(!c){openOverlay('siswa');return;}
    readDraft();
    var mods=guruCfg.modules||[];
    var totalQuestions=mods.reduce(function(sum,m){return sum+((m&&m.questions&&m.questions.length)||0);},0);
    var modHtml=mods.map(function(m,i){return guruModHtml(m,i);}).join('')||'<div class="gel-empty"><b>Belum ada modul</b><p>Klik <b>+ Modul Manual</b> atau buat modul otomatis dengan AI di atas. Modul baru akan tampil di portal siswa setelah disimpan ke server.</p></div>';
    var autoDob=guruCfg.autoDob!==false;
    c.innerHTML='<div class="gel-guru" id="gelGuru">'
      +'<div class="gel-ghead"><div><h1>E-Learning / LMS</h1><p>Buat modul materi, kuis, dan soal secara manual atau dengan Guru Smart AI. Siswa masuk cukup dengan NISN — tanggal lahir dibaca otomatis dari data sekolah.</p>'
      +'<div class="gel-note" style="margin-top:5px">Akun: <span class="gel-kbd">'+esc(guruAcctEmail||('akun '+acctSuffix()))+'</span> — data tersimpan terpisah untuk tiap akun guru.</div></div>'
      +'<div class="gel-row"><span class="gel-chip '+(guruCfg.enabled?'on':'off')+'" id="gelChip">'+(guruCfg.enabled?'AKTIF':'NONAKTIF')+'</span><button type="button" class="gel-btn sm" id="gelPreview">Lihat sebagai Siswa</button></div></div>'

      +'<div class="gel-sharetop"><div class="gel-sharetop-main"><span class="gel-sharetop-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7"/><path d="M16 6l-4-4-4 4"/><path d="M12 2v13"/></svg></span><div class="gel-sharetop-txt"><b>Bagikan E-Learning ke Siswa</b><span id="gelShareTopLink">'+esc(shareUrl())+'</span></div></div><div class="gel-row"><button type="button" class="gel-btn sm" id="gelCopyTop">Salin Tautan</button><button type="button" class="gel-btn sm grn" id="gelWaTop">Bagikan WhatsApp</button></div></div>'

      +'<div class="gel-gtabs" id="gelGuruTabs"><button type="button" class="gel-tabbtn '+(guruTab==='modul'?'on':'')+'" data-gel-gtab="modul">Modul & Kuis</button><button type="button" class="gel-tabbtn '+(guruTab==='siswa'?'on':'')+'" data-gel-gtab="siswa">Siswa & Hasil</button><button type="button" class="gel-tabbtn '+(guruTab==='atur'?'on':'')+'" data-gel-gtab="atur">Pengaturan</button></div>'

      +'<div class="gel-pane" data-gel-pane="modul"'+(guruTab==='modul'?'':' hidden')+'>'
      +'<div class="gel-buildhead"><div class="gel-buildhead-top"><div><div class="gel-eyebrow" style="color:#bfdbfe">STUDIO E-LEARNING</div><h2>Modul &amp; Kuis</h2><p>Buat modul belajar yang menarik: materi, kuis, dan soal secara manual atau otomatis dengan Guru Smart AI.</p></div><div class="gel-buildstats"><div><b>'+mods.length+'</b><span>Modul</span></div><div><b>'+totalQuestions+'</b><span>Soal</span></div></div></div>'
      +'<div class="gel-builder"><div class="gel-builder-label"><span class="gel-ai-dot"></span>Buat Cepat dengan AI Puter</div><div class="gel-builder-row"><span class="gel-builder-ico">AI</span><input id="gelAiTopic" type="text" placeholder="Topik modul otomatis, contoh: Sistem Tata Surya"/><select id="gelAiCount">'+aiCountOptions(5)+'</select><select id="gelAiLevel"><option value="">Tingkat umum</option><option value="SD">SD</option><option value="SMP">SMP</option><option value="SMA">SMA</option></select><button type="button" class="gel-btn ai" id="gelModAi">&#10024; Modul + Kuis Otomatis</button><button type="button" class="gel-btn pri" id="gelAddMod">+ Modul Manual</button></div><div class="gel-note" style="margin:8px 0 0;color:#dbeafe">AI memakai Guru Smart AI (gratis). Saat pertama kali dipakai bisa muncul pop-up Puter — pilih <b>Continue as Guest</b>. Semua soal AI tetap bisa diubah manual.</div></div></div>'
      +'<div id="gelMods">'+modHtml+'</div>'
      +'</div>'

      +'<div class="gel-pane" data-gel-pane="siswa"'+(guruTab==='siswa'?'':' hidden')+'>'
      +'<div class="gel-dashhead"><div><div class="gel-eyebrow" style="color:#bfdbfe">DASHBOARD E-LEARNING</div><h2>Siswa &amp; Hasil Belajar</h2><p>Pantau siswa, sertifikat, dan progres belajar. Klik kartu angka untuk membuka data yang rapi.</p><div class="gel-note" id="gelStuCount" style="margin:6px 0 0;color:#dbeafe"></div></div>'
      +'<div class="gel-row"><button type="button" class="gel-btn" id="gelSyncStu">Sinkron Data Siswa</button><button type="button" class="gel-btn" id="gelLoadRes">Muat Ulang Hasil</button></div></div>'
      +'<div id="gelResultBox"><div class="gel-empty"><b>Memuat hasil belajar...</b><p>Klik <b>Muat Ulang Hasil</b> bila data belum muncul.</p></div></div>'
      +'<div id="gelStuBox"></div>'
      +'</div>'

      +'<div class="gel-pane" data-gel-pane="atur"'+(guruTab==='atur'?'':' hidden')+'>'
      +'<div class="gel-sethead"><div><div class="gel-eyebrow" style="color:#bfdbfe">PENGATURAN E-LEARNING</div><h2>Pengaturan E-Learning</h2><p>Atur identitas portal, mode masuk siswa, logo sertifikat, dan tautan berbagi.</p></div><div class="gel-row"><span class="gel-chip '+(guruCfg.enabled?'on':'off')+'" id="gelSetStatus">'+(guruCfg.enabled?'AKTIF':'NONAKTIF')+'</span><button type="button" class="gel-btn sm" id="gelPreviewSettings">Lihat sebagai Siswa</button></div></div>'
      +'<div class="gel-setgrid">'
      +'<div class="gel-setcard c1"><div class="gel-setcard-h"><span class="gel-seticon">01</span><div><b>Profil Sekolah &amp; Portal</b><span>Nama, kode sekolah, dan sambutan siswa</span></div></div><div class="gel-setbody"><div class="gel-grid">'
      +'<label class="gel-field"><span>Nama sekolah (tampil di portal &amp; sertifikat)</span><input id="gelSchool" value="'+esc(guruCfg.school)+'" placeholder="contoh: SMP Nusantara"/></label>'
      +'<label class="gel-field"><span>Kode sekolah untuk siswa masuk</span><input id="gelSlug" value="'+esc(guruCfg.slug)+'" placeholder="contoh: smp-nusantara" autocapitalize="off"/></label>'
      +'<label class="gel-field gel-wide"><span>Sambutan untuk siswa (opsional)</span><textarea id="gelIntro" placeholder="Selamat belajar! Kerjakan modul dan kuis, lalu raih sertifikatmu.">'+esc(guruCfg.intro)+'</textarea></label>'
      +'</div></div></div>'
      +'<div class="gel-setcard c2"><div class="gel-setcard-h"><span class="gel-seticon">02</span><div><b>Mode Masuk Siswa</b><span>NISN otomatis atau manual</span></div></div><div class="gel-setbody"><div class="gel-grid">'
      +'<div class="gel-field"><span>Status E-Learning</span><select id="gelEnabled"><option value="1"'+(guruCfg.enabled?' selected':'')+'>AKTIF — portal terbuka</option><option value="0"'+(!guruCfg.enabled?' selected':'')+'>NONAKTIF — portal ditutup</option></select></div>'
      +'<div class="gel-field"><span>Mode masuk siswa</span><select id="gelAutoDob"><option value="1"'+(autoDob?' selected':'')+'>NISN otomatis — tanggal lahir dibaca server</option><option value="0"'+(!autoDob?' selected':'')+'>NISN + tanggal lahir manual</option></select><div class="gel-note" style="margin-top:5px">'+(autoDob?'Siswa cukup mengetik NISN; tanggal lahir tidak ditampilkan di browser.':'Siswa wajib memasukkan NISN dan tanggal lahir.')+'</div></div>'
      +'</div><div class="gel-setnote">Mode otomatis membuat NISN menjadi kunci masuk. Bagikan NISN hanya kepada siswa yang berhak.</div></div></div>'
      +'<div class="gel-setcard c3"><div class="gel-setcard-h"><span class="gel-seticon">03</span><div><b>Logo Sertifikat</b><span>Logo sekolah pada sertifikat siswa</span></div></div><div class="gel-setbody"><div class="gel-row">'+(guruCfg.logo?'<img src="'+esc(guruCfg.logo)+'" alt="logo" style="width:46px;height:46px;object-fit:contain;border:1px solid #dbe6f4;border-radius:10px;background:#fff"/>':'')+'<label class="gel-filebtn">Pilih Logo<input type="file" id="gelLogoFile" accept="image/*"/></label><button type="button" class="gel-btn sm" id="gelLogoKop">Ambil dari Kop Surat</button>'+(guruCfg.logo?'<button type="button" class="gel-btn sm dgr" id="gelLogoDel">Hapus</button>':'')+'</div><div class="gel-note" id="gelLogoState" style="margin-top:6px"></div></div></div>'
      +'<div class="gel-setcard c4"><div class="gel-setcard-h"><span class="gel-seticon">04</span><div><b>Tautan &amp; Bagikan</b><span>Pratinjau WhatsApp profesional</span></div></div><div class="gel-setbody"><div class="gel-sharebox"><span class="gel-kbd" id="gelShareLink">'+esc(shareUrl())+'</span><div class="gel-row"><button type="button" class="gel-btn sm" id="gelCopyLink">Salin Tautan</button><button type="button" class="gel-btn sm grn" id="gelWaLink">Bagikan WhatsApp</button></div></div><div class="gel-note" style="margin-top:8px">Tautan WhatsApp langsung membuka portal siswa di aplikasi \u2014 tanpa halaman perantara.</div></div></div>'
      +'<div class="gel-setcard c5"><div class="gel-setcard-h"><span class="gel-seticon">05</span><div><b>Keamanan</b><span>Privasi dan akses siswa</span></div></div><div class="gel-setbody"><div class="gel-setnote">Mode otomatis membuat NISN menjadi kunci masuk. Bagikan NISN hanya kepada siswa yang berhak, dan jangan menempel daftar NISN di tempat publik. Tanggal lahir lengkap tidak dikirim ke browser siswa.</div></div></div>'
      +'</div>'
      +'<div class="gel-setactions"><button type="button" class="gel-btn pri" id="gelSaveSettings">Simpan Pengaturan</button><span class="gel-note">Pengaturan juga ikut tersimpan saat klik <b>Simpan E-Learning ke Server</b>.</span></div>'
      +'</div>'

      +'<div class="gel-savebar"><button type="button" class="gel-btn pri" id="gelSave" style="min-width:240px;justify-content:center">Simpan E-Learning ke Server</button><span class="gel-note" id="gelSaveMsg" style="margin:0"></span></div>'
      +'</div>';
    bindGuruTabs();
    bindGuruSettings();
    $('gelPreview').onclick=function(){openOverlay('siswa',guruCfg.slug);};
    $('gelAddMod').onclick=function(){
      guruCfg.modules.push({id:'mod'+(guruCfg.modules.length+1)+'-'+Date.now().toString(36),title:'',kelas:'',desc:'',content:'',link:'',passScore:70,questions:[{q:'',opts:['','','',''],a:0}]});
      guruDirty=true;guruTab='modul';writeDraft();guruRender();
      setTimeout(function(){var el=document.getElementById('gelMod'+(guruCfg.modules.length-1));if(el)el.scrollIntoView({behavior:'smooth',block:'start'});},80);
    };
    if($('gelModAi'))$('gelModAi').onclick=function(){openAiModal('module');};
    bindModEvents();
    $('gelSyncStu').onclick=syncStudents;
    $('gelLoadRes').onclick=loadResults;
    $('gelSave').onclick=saveLms;
    refreshChips();
    logoStateRender();
    updateStuCount();
    if(!cfgLoaded){cfgLoaded=true;loadConfig({rerender:true});}
    if(resultsLoaded)renderResults(lastCerts,lastAttempts);
  }
  function bindGuruTabs(){
    var tabs=$('gelGuruTabs');if(!tabs)return;
    tabs.querySelectorAll('[data-gel-gtab]').forEach(function(b){
      b.addEventListener('click',function(){
        guruTab=b.getAttribute('data-gel-gtab');
        tabs.querySelectorAll('[data-gel-gtab]').forEach(function(x){x.className='gel-tabbtn'+(x===b?' on':'');});
        var root=$('gelGuru');if(root)root.querySelectorAll('[data-gel-pane]').forEach(function(p){p.hidden=p.getAttribute('data-gel-pane')!==guruTab;});
        var top=$('gelGuru');if(top)top.scrollIntoView({behavior:'smooth',block:'start'});
        if(guruTab==='siswa'&&!resultsLoaded)loadResults();
      });
    });
  }
  function bindGuruSettings(){
    function onInput(el,fn){if(el)el.addEventListener('input',function(){fn(this);guruDirty=true;writeDraft();});}
    onInput($('gelSchool'),function(el){guruCfg.school=trim(el.value);});
    onInput($('gelSlug'),function(el){guruCfg.slug=slugify(el.value);var s=shareUrl();var sl=$('gelShareLink');if(sl)sl.textContent=s;var st=$('gelShareTopLink');if(st)st.textContent=s;});
    onInput($('gelIntro'),function(el){guruCfg.intro=el.value;});
    var en=$('gelEnabled');if(en)en.addEventListener('change',function(){guruCfg.enabled=this.value==='1';guruDirty=true;writeDraft();refreshChips();toast(guruCfg.enabled?'E-Learning akan AKTIF setelah disimpan ke server.':'E-Learning akan ditutup setelah disimpan.');});
    var ad=$('gelAutoDob');if(ad)ad.addEventListener('change',function(){guruCfg.autoDob=this.value==='1';guruDirty=true;writeDraft();});
    var lf=$('gelLogoFile');if(lf)lf.addEventListener('change',function(e){
      var f=e.target.files&&e.target.files[0];if(!f)return;
      imageToLogo(f,function(dataUrl){
        if(!dataUrl){toast('Gagal membaca gambar logo. Gunakan file PNG/JPG lain (maks 600 KB setelah dimampatkan).','err');return;}
        guruCfg.logo=dataUrl;guruDirty=true;guruLogoSaved=false;writeDraft();guruRender();logoStateRender();
        toast('Logo sertifikat siap. Menyimpan ke server...','ok');
        saveLogoNow();
      });
    });
    var kop=$('gelLogoKop');if(kop)kop.onclick=function(){fetchKopLogo(function(dataUrl){
      if(dataUrl){guruCfg.logo=dataUrl;guruDirty=true;guruLogoSaved=false;writeDraft();guruRender();logoStateRender();toast('Logo diambil dari Kop Surat aplikasi. Menyimpan ke server...','ok');saveLogoNow();}
      else toast('Kop surat aplikasi belum memiliki logo. Unggah manual atau isi Kop Surat di Pengaturan.','err');
    });};
    var del=$('gelLogoDel');if(del)del.onclick=function(){guruCfg.logo='';guruDirty=true;guruLogoSaved=false;writeDraft();guruRender();logoStateRender();saveLogoNow();};
    var copy=$('gelCopyLink');if(copy)copy.onclick=function(){copyText(shareUrl(),'Tautan siswa sudah disalin. Bagikan ke siswa lewat WhatsApp/grup kelas.');};
    var wa=$('gelWaLink');if(wa)wa.onclick=function(){
      var t='E-Learning '+((guruCfg.school||'Sekolah'))+' — belajar mandiri, kuis, dan sertifikat. Masuk cukup dengan NISN.\n'+waShareUrl();
      window.open('https://wa.me/?text='+encodeURIComponent(t),'_blank');
    };
    var copyTop=$('gelCopyTop');if(copyTop)copyTop.onclick=function(){copyText(shareUrl(),'Tautan siswa sudah disalin. Bagikan ke siswa lewat WhatsApp/grup kelas.');};
    var waTop=$('gelWaTop');if(waTop)waTop.onclick=function(){
      var t='E-Learning '+((guruCfg.school||'Sekolah'))+' — belajar mandiri, kuis, dan sertifikat. Masuk cukup dengan NISN.\n'+waShareUrl();
      window.open('https://wa.me/?text='+encodeURIComponent(t),'_blank');
    };
    var ps=$('gelPreviewSettings');if(ps)ps.onclick=function(){openOverlay('siswa',guruCfg.slug);};
    var ss=$('gelSaveSettings');if(ss)ss.onclick=saveLms;
  }
  function collectSettings(){
    if($('gelSchool'))guruCfg.school=trim($('gelSchool').value);
    if($('gelSlug'))guruCfg.slug=slugify($('gelSlug').value||guruCfg.slug);
    if($('gelIntro'))guruCfg.intro=trim($('gelIntro').value);
    if($('gelEnabled'))guruCfg.enabled=$('gelEnabled').value==='1';
    if($('gelAutoDob'))guruCfg.autoDob=$('gelAutoDob').value==='1';
  }
  function refreshChips(){
    var chip=$('gelChip');if(chip){chip.textContent=guruCfg.enabled?'AKTIF':'NONAKTIF';chip.className='gel-chip '+(guruCfg.enabled?'on':'off');}
    var ss=$('gelSetStatus');if(ss){ss.textContent=guruCfg.enabled?'AKTIF':'NONAKTIF';ss.className='gel-chip '+(guruCfg.enabled?'on':'off');}
  }
  /* Status logo sertifikat: penyebab paling sering "logo tidak tampil di sertifikat"
     adalah logo baru ada di draft lokal, belum dikirim ke server. Panel kini
     menampilkan apakah logo sudah benar-benar tersimpan di server. */
  function logoStateRender(){
    var el=$('gelLogoState');if(!el)return;
    /* penanda versi: guru bisa memastikan berkas modul baru sudah tayang di hosting
       (kalau tulisan ini tidak muncul / versi lama, berarti index.html+e-learning.js
       belum diganti atau browser masih memakai cache) */
    var ver='<span style="display:inline-block;background:#eef3fb;border:1px solid #b9c8de;border-radius:20px;padding:2px 10px;margin:0 8px 6px 0;font-weight:bold;color:#1e3a66">Modul sertifikat: '+VER.replace(/^gs[0-9]+/,'')+'</span>';
    if(!guruCfg.logo){el.innerHTML=ver+'Belum ada logo sekolah &#8212; sertifikat otomatis memakai logo GURU SMART AI.';el.style.color='#5a6f8b';return;}
    if(guruLogoSaved){el.innerHTML=ver+'&#9989; Logo tersimpan di server &amp; tampil di sertifikat siswa.';el.style.color='#0c7a4d';}
    else{el.innerHTML=ver+'&#9888;&#65039; Logo belum tersimpan di server. Penyimpanan otomatis sedang berjalan; bila gagal, klik <b>Simpan E-Learning ke Server</b>.';el.style.color='#9a6b00';}
  }
  /* Simpan HANYA logo sertifikat ke server (endpoint khusus /save-logo):
     modul & siswa tidak disentuh, jadi aman dipanggil segera setelah guru
     mengunggah/menghapus logo &#8212; tanpa menunggu tombol Simpan. */
  function saveLogoNow(){
    getValidToken().then(function(token){
      if(!token)throw new Error('Sesi login tidak ditemukan. Masuk kembali ke aplikasi lalu ulangi.');
      return apiPost('/save-logo',{logo:guruCfg.logo||''},token);
    }).then(function(j){
      if(j.__status>=400)fail(j);
      guruLogoSaved=true;logoStateRender();
      toast(guruCfg.logo?'Logo tersimpan di server \u2014 sekarang tampil di sertifikat siswa.':'Logo dihapus dari server.','ok');
    }).catch(function(e){
      logoStateRender();
      toast(e.message+' Logo tetap ikut tersimpan bila klik "Simpan E-Learning ke Server".','err');
    });
  }
  function shareUrl(){
    var base=location.origin+location.pathname;
    return base+'?elearning='+encodeURIComponent(guruCfg.slug||'');
  }
  function waShareUrl(){
    /* Tautan WhatsApp kini LANGSUNG membuka portal siswa di aplikasi - tanpa
       halaman perantara: klik tautan -> aplikasi terbuka -> portal siswa (layar
       masuk NIS) tampil otomatis lewat parameter ?elearning=. Kartu pratinjau
       obrolan WA diambil dari meta og: pada index.html aplikasi. Tautan lama ke
       halaman pratinjau Worker tetap berfungsi dan kini juga mengalihkan
       seketika (redirect di <head>, tanpa jeda 900ms). */
    var slug=slugify(guruCfg.slug||'');
    var base=location.origin+location.pathname;
    return base+'?elearning='+encodeURIComponent(slug);
  }
  function guruModHtml(m,i){
    var qs=(m.questions||[]).map(function(q,qi){
      var opts=(q.opts&&q.opts.length?q.opts:['','','','']).slice(0,6);while(opts.length<2)opts.push('');
      return '<div class="gel-qcard"><div class="gel-qcard-h"><span class="gel-qnum">'+(qi+1)+'</span><span class="gel-lbl">Soal '+(qi+1)+'</span><button type="button" class="gel-btn sm dgr" data-gel-qdel="'+i+'_'+qi+'">Hapus soal</button></div>'
        +'<label class="gel-field" style="margin-top:6px"><span>Pertanyaan</span><textarea data-gel-q="'+i+'_'+qi+'" rows="2" style="min-height:56px">'+esc(q.q)+'</textarea></label>'
        +'<div class="gel-qopts">'+opts.map(function(o,oi){return '<div class="gel-qopt"><input type="radio" name="gelans'+i+'_'+qi+'" data-gel-ans="'+i+'_'+qi+'" value="'+oi+'"'+(Number(q.a)===oi?' checked':'')+'/><span class="gel-lbl">'+String.fromCharCode(65+oi)+'</span><input type="text" data-gel-opt="'+i+'_'+qi+'_'+oi+'" value="'+esc(o)+'" placeholder="Opsi '+String.fromCharCode(65+oi)+'"/></div>';}).join('')+'</div>'
        +'<div class="gel-row" style="margin-top:6px"><button type="button" class="gel-btn sm" data-gel-oadd="'+i+'_'+qi+'">+ Opsi</button><span class="gel-note" style="margin:0">Tandai jawaban BENAR dengan tombol radio di sebelah opsi.</span></div></div>';
    }).join('');
    var qn=(m.questions||[]).length;
    var pass=String(m.passScore!=null?m.passScore:(m.pass!=null?m.pass:70));
    return '<div class="gel-modcard gel-pal-'+((i%5)+1)+'" id="gelMod'+i+'">'
      +'<div class="gel-modcard-h"><span class="gel-mnum2">'+pad2(i+1)+'</span><div class="gel-modtitle"><b>Modul '+(i+1)+(m.title?' — '+esc(m.title):'')+'</b><span>'+qn+' soal · lulus '+esc(pass)+' · '+(m.kelas?'Kelas '+esc(m.kelas):'Semua kelas')+'</span></div><span class="gel-badge '+(qn?'done':'')+'">'+(qn?'Siap dipakai':'Belum ada soal')+'</span><button type="button" class="gel-btn sm dgr" data-gel-del="'+i+'">Hapus modul</button></div>'
      +'<div class="gel-modcard-body">'
      +'<div class="gel-sec-title"><span>01</span>Identitas Modul</div>'
      +'<div class="gel-grid">'
      +'<label class="gel-field"><span>Judul modul</span><input data-gel-title="'+i+'" value="'+esc(m.title)+'" placeholder="contoh: Sistem Tata Surya"/></label>'
      +'<label class="gel-field"><span>Untuk kelas (opsional)</span><input data-gel-kelas="'+i+'" value="'+esc(m.kelas||'')+'" placeholder="contoh: VII"/></label>'
      +'<label class="gel-field gel-wide"><span>Deskripsi singkat (tampil di kartu modul)</span><input data-gel-desc="'+i+'" value="'+esc(m.desc||'')+'" placeholder="contoh: Mengenal planet, bintang, dan orbit."/></label>'
      +'<label class="gel-field"><span>Nilai minimal lulus</span><input data-gel-pass="'+i+'" inputmode="numeric" value="'+esc(pass)+'"/></label>'
      +'</div>'
      +'<div class="gel-sec-title"><span>02</span>Materi Pembelajaran</div>'
      +'<div class="gel-grid">'
      +'<label class="gel-field gel-wide"><span>Materi (tampil di portal siswa — boleh beberapa paragraf)</span><textarea data-gel-content="'+i+'" rows="6" placeholder="Tulis materi pelajaran di sini...">'+esc(m.content||'')+'</textarea></label>'
      +'<label class="gel-field gel-wide"><span>Link materi tambahan (Google Drive/Docs, opsional)</span><input data-gel-link="'+i+'" value="'+esc(m.link||'')+'" placeholder="https://..."/></label>'
      +'</div>'
      +'<div class="gel-sec-title"><span>03</span>Kuis &amp; Soal</div>'
      +'<div class="gel-quizhead"><span class="gel-chip">'+qn+' soal</span><span class="gel-note" style="margin:0">Soal AI bisa diubah manual; jawaban benar bisa digeser.</span></div>'
      +qs
      +'<div class="gel-modactions"><button type="button" class="gel-btn sm pri" data-gel-qadd="'+i+'">+ Tambah Soal Manual</button><button type="button" class="gel-btn sm" data-gel-qadd5="'+i+'">+5 Soal Manual</button><button type="button" class="gel-btn sm ai" data-gel-qai="'+i+'">&#10024; Buat Soal AI</button></div>'
      +'</div></div>';
  }
  function rerenderMods(focusIdx){
    guruTab='modul';guruDirty=true;writeDraft();guruRender();
    if(focusIdx!=null)setTimeout(function(){var el=document.getElementById('gelMod'+focusIdx);if(el)el.scrollIntoView({behavior:'smooth',block:'start'});},80);
  }
  function bindModEvents(){
    var c=$('gelGuru');if(!c)return;
    var sel='[data-gel-title],[data-gel-kelas],[data-gel-desc],[data-gel-content],[data-gel-link],[data-gel-pass],[data-gel-q],[data-gel-opt]';
    c.querySelectorAll(sel).forEach(function(el){el.addEventListener('input',function(){guruDirty=true;collectMods();});});
    c.querySelectorAll('[data-gel-ans]').forEach(function(el){el.addEventListener('change',function(){guruDirty=true;collectMods();});});
    c.querySelectorAll('[data-gel-qadd],[data-gel-qadd5],[data-gel-qdel],[data-gel-oadd],[data-gel-del],[data-gel-qai]').forEach(function(el){
      el.addEventListener('click',function(){
        collectMods();
        if(el.hasAttribute('data-gel-del')){var ix=Number(el.getAttribute('data-gel-del'));if(window.confirm('Hapus modul ini beserta seluruh kuisnya?')){guruCfg.modules.splice(ix,1);rerenderMods();}}
        else if(el.hasAttribute('data-gel-qadd')){var mi=Number(el.getAttribute('data-gel-qadd'));if((guruCfg.modules[mi].questions||[]).length>=50){toast('Maksimal 50 soal per modul.','err');return;}guruCfg.modules[mi].questions.push({q:'',opts:['','','',''],a:0});rerenderMods(mi);}
        else if(el.hasAttribute('data-gel-qadd5')){var mi5=Number(el.getAttribute('data-gel-qadd5'));var mm=guruCfg.modules[mi5];if(!mm)return;var room=Math.max(0,50-(mm.questions||[]).length);if(!room){toast('Maksimal 50 soal per modul.','err');return;}var add=Math.min(5,room);for(var n5=0;n5<add;n5++)mm.questions.push({q:'',opts:['','','',''],a:0});rerenderMods(mi5);}
        else if(el.hasAttribute('data-gel-qdel')){var p=el.getAttribute('data-gel-qdel').split('_');guruCfg.modules[Number(p[0])].questions.splice(Number(p[1]),1);rerenderMods(Number(p[0]));}
        else if(el.hasAttribute('data-gel-oadd')){var p2=el.getAttribute('data-gel-oadd').split('_');var q=guruCfg.modules[Number(p2[0])].questions[Number(p2[1])];if(!Array.isArray(q.opts))q.opts=['','','',''];if(q.opts.length<6)q.opts.push('');rerenderMods(Number(p2[0]));}
        else if(el.hasAttribute('data-gel-qai')){openAiModal('questions',Number(el.getAttribute('data-gel-qai')));return;}
      });
    });
  }
  function collectMods(){
    var c=$('gelGuru');if(!c)return;
    function gv(sel){var el=c.querySelector(sel);return el?el.value:'';}
    guruCfg.modules.forEach(function(m,i){
      m.title=gv('[data-gel-title="'+i+'"]');m.kelas=gv('[data-gel-kelas="'+i+'"]');m.desc=gv('[data-gel-desc="'+i+'"]');m.content=gv('[data-gel-content="'+i+'"]');m.link=gv('[data-gel-link="'+i+'"]');
      var p=parseInt(gv('[data-gel-pass="'+i+'"]').replace(/[^0-9]/g,''),10);m.passScore=(p>0&&p<=100)?p:70;
      (m.questions||[]).forEach(function(q,qi){
        q.q=gv('[data-gel-q="'+i+'_'+qi+'"]');
        var optEls=Array.prototype.slice.call(c.querySelectorAll('[data-gel-opt^="'+i+'_'+qi+'_"]'));
        optEls.sort(function(a,b){return Number(a.getAttribute('data-gel-opt').split('_')[2])-Number(b.getAttribute('data-gel-opt').split('_')[2]);});
        q.opts=optEls.map(function(el){return el.value;});
        var ansEl=c.querySelector('[data-gel-ans="'+i+'_'+qi+'"]:checked');q.a=ansEl?Number(ansEl.value):0;
      });
    });
    writeDraft();
  }

  /* ---- data siswa dari aplikasi (sumber sama dengan panel Data Siswa) ---- */
  function waitForAppData(){
    if(window.sb||(window.DB&&typeof window.DB.get==='function'))return Promise.resolve();
    return new Promise(function(res){
      var tries=0,t=setInterval(function(){
        tries++;
        if(window.sb||(window.DB&&typeof window.DB.get==='function')){clearInterval(t);res();}
        else if(tries>=20){clearInterval(t);res();}
      },300);
    });
  }
  function appStudents(){
    return waitForAppData().then(function(){
      var uid=window.currentUser&&window.currentUser.id,db=window.sb,reqs;
      if(uid&&db&&typeof db.from==='function'){
        reqs=['students','classes'].map(function(t){return db.from(t).select('*').then(function(r){if(r&&r.error)throw r.error;return r&&Array.isArray(r.data)?r.data:[];});});
      }else if(window.DB&&typeof window.DB.get==='function'){
        reqs=['students','classes'].map(function(t){return Promise.resolve(window.DB.get(t));});
      }else return Promise.reject(new Error('Sumber data siswa aplikasi belum siap. Masuk ke aplikasi lalu coba lagi.'));
      return Promise.all(reqs).then(function(rows){
        var students=Array.isArray(rows[0])?rows[0]:[],classes=Array.isArray(rows[1])?rows[1]:[];
        var cmap={};classes.forEach(function(cl){cmap[String(cl.id)]=cl.name||cl.class_name||cl.nama_kelas||'';});
        return students.filter(function(x){return x&&trim(x.name||x.nama);}).map(function(x){
          function sv(v){return trim(v);}
          return {name:sv(x.name||x.nama),className:sv(cmap[String(x.class_id)]||x.class_name||x.kelas),nisn:sv(x.nisn||x.nis),dob:sv(x.birthdate||x.tanggal_lahir||x.tgl_lahir||x.dob),photo:fixStorageUrl(x.photo_url||x.foto_siswa||x.photo||x.photoUrl||x.photo_path||x.image_url||x.foto||x.foto_url||x.avatar_url||x.avatar||x.image||x.picture||x.profile_photo||x.student_photo)};
        });
      });
    });
  }
  var stuList=[];
  function updateStuCount(){
    var el=$('gelStuCount');if(!el)return;
    var autoDob=guruCfg.autoDob!==false;
    el.textContent=stuList.length?(stuList.length+' siswa siap masuk E-Learning — mode '+(autoDob?'NISN otomatis':'NISN + tanggal lahir')+'.'):'Belum ada data siswa tersinkron.';
  }
  function syncStudents(){
    guruDirty=true;
    toast('Mengambil data siswa dari aplikasi...');
    appStudents().then(function(rows){
      stuList=rows;updateStuCount();
      var box=$('gelStuBox');
      if(box){
        var autoDob=guruCfg.autoDob!==false;
        var noData=rows.filter(function(r){return !(r.nisn&&r.nisn.length>=4)||(!autoDob&&!r.dob);});
        box.innerHTML=(rows.length?'<table class="gel-tbl"><thead><tr><th>Nama</th><th>Kelas</th><th>NISN</th><th>Tanggal Lahir</th><th>Status</th></tr></thead><tbody>'
          +rows.map(function(r){
            var okNisn=!!(r.nisn&&r.nisn.length>=4);
            var ok=okNisn&&(autoDob||!!r.dob);
            return '<tr><td>'+esc(r.name)+'</td><td>'+esc(r.className||'-')+'</td><td>'+esc(r.nisn||'-')+'</td><td>'+esc(r.dob||'-')+'</td><td>'+(ok?'<span class="gel-chip on">Bisa masuk'+(autoDob?' (NISN)':'')+'</span>':'<span class="gel-chip off">'+(okNisn?'Tanggal lahir kosong':'NISN kosong')+'</span>')+'</td></tr>';
          }).join('')+'</tbody></table>'
          +(noData.length?'<div class="gel-msg err" style="margin-top:8px">'+noData.length+' siswa belum '+(autoDob?'memiliki NISN':'memiliki NISN/tanggal lahir lengkap')+' &#8212; lengkapi di menu Data Siswa agar bisa masuk E-Learning.</div>':'')
          :'<div class="gel-note">Belum ada siswa pada Data Siswa aplikasi.</div>');
      }
      toast(rows.length+' siswa dimuat. Klik "Simpan E-Learning ke Server" agar siswa bisa masuk.','ok');
    }).catch(function(e){toast(e.message,'err');});
  }
  /* ---- logo dari kop surat aplikasi ---- */
  function fixStorageUrl(v){
    v=trim(v);if(!v)return '';
    if(/^https?:\/\//i.test(v)||/^data:image\//i.test(v))return v;
    if(/["<>\s]/.test(v))return '';
    var base=trim(window.SUPABASE_URL||(window.sb&&window.sb.supabaseUrl)||'').replace(/\/+$/,'');
    return base?base+'/storage/v1/object/public/'+v.replace(/^\/+/,''):'';
  }
  function fetchKopLogo(cb){
    waitForAppData().then(function(){
      var db=window.sb,uid=window.currentUser&&window.currentUser.id;
      if(!db||typeof db.from!=='function')return cb(null);
      var q=db.from('school_profile').select('logo_left,logo_right,user_id,owner_id,account_id');
      q=uid?q.or('user_id.eq.'+uid+',owner_id.eq.'+uid+',account_id.eq.'+uid):q;
      q.then(function(r){
        var rows=(r&&r.data)||[];
        var pick=rows.find(function(x){return x&&(x.logo_left||x.logo_right);})||rows[0];
        if(!pick)return cb(null);
        var url=fixStorageUrl(pick.logo_left||pick.logo_right);
        if(!url)return cb(null);
        imageToLogoUrl(url,cb);
      }).catch(function(){cb(null);});
    });
  }
  function imageToLogo(file,cb){
    try{
      if(typeof file==='string')return imageToLogoUrl(file,cb);
      var rd=new FileReader();
      rd.onload=function(){imageToLogoUrl(String(rd.result||''),cb);};
      rd.onerror=function(){cb(null);};
      rd.readAsDataURL(file);
    }catch(e){cb(null);}
  }
  function imageToLogoUrl(src,cb){
    var img=new Image();
    img.crossOrigin='anonymous';
    img.onload=function(){
      try{
        var max=320,sc=Math.min(1,max/Math.max(img.width||1,img.height||1));
        var c=document.createElement('canvas');c.width=Math.max(1,Math.round((img.width||max)*sc));c.height=Math.max(1,Math.round((img.height||max)*sc));
        var x=c.getContext('2d');x.drawImage(img,0,0,c.width,c.height);
        cb(c.toDataURL('image/png'));
      }catch(e){cb(null);}
    };
    img.onerror=function(){cb(null);};
    img.src=src;
  }
  /* ===== PUTER AI — pembuat soal/kuis otomatis (opsional; soal manual tetap ada) ===== */
  function ensurePuter(cb){
    if(window.puter&&window.puter.ai&&window.puter.ai.chat)return cb(null,window.puter);
    var s=document.createElement('script');
    s.src='https://js.puter.com/v2/';
    s.onload=function(){
      if(window.puter&&window.puter.ai&&window.puter.ai.chat)cb(null,window.puter);
      else cb(new Error('Puter AI tidak tersedia di perangkat ini.'));
    };
    s.onerror=function(){cb(new Error('Gagal memuat Puter AI. Periksa koneksi internet lalu coba lagi.'));};
    document.head.appendChild(s);
  }
  function puterChat(prompt){
    return new Promise(function(resolve,reject){
      ensurePuter(function(err){
        if(err)return reject(err);
        try{
          Promise.resolve(window.puter.ai.chat(prompt)).then(function(r){
            var txt='';
            if(typeof r==='string')txt=r;
            else if(r&&r.message&&typeof r.message.content==='string')txt=r.message.content;
            else if(r&&r.message&&Array.isArray(r.message.content))txt=r.message.content.map(function(c){return (typeof c==='string')?c:((c&&c.text)||'');}).join('');
            else if(r&&typeof r.text==='string')txt=r.text;
            else if(r&&r.text&&Array.isArray(r.text))txt=r.text.map(function(c){return (typeof c==='string')?c:((c&&c.text)||'');}).join('');
            else txt=String(r||'');
            if(trim(txt))resolve(txt);else reject(new Error('AI mengembalikan jawaban kosong. Coba lagi.'));
          }).catch(function(e){reject(new Error('AI gagal merespons: '+String((e&&(e.message||e.error&&e.error.message))||e).slice(0,140)));});
        }catch(e){reject(new Error('Puter AI tidak dapat dipanggil: '+String(e.message||e).slice(0,140)));}
      });
    });
  }
  function extractJson(t,openCh,closeCh){
    var s=String(t||'').replace(/```[a-zA-Z]*```/g,'').replace(/```/g,'');
    var a=s.indexOf(openCh),b=s.lastIndexOf(closeCh);
    if(a<0||b<=a)throw new Error('AI tidak mengembalikan data terstruktur. Klik lagi untuk mencoba, atau tulis soal manual.');
    return JSON.parse(s.slice(a,b+1));
  }
  function aiCleanQuestions(arr){
    if(!Array.isArray(arr)||!arr.length)throw new Error('Daftar soal dari AI kosong. Coba lagi atau tulis manual.');
    return arr.map(function(it,i){
      var raw=it||{};
      var q=trim(raw.q!=null?raw.q:(raw.question!=null?raw.question:(raw.pertanyaan||'')));
      var opts=Array.isArray(raw.opts)?raw.opts:(Array.isArray(raw.options)?raw.options:(Array.isArray(raw.pilihan)?raw.pilihan:[]));
      opts=opts.map(function(o){return trim(typeof o==='string'?o:((o&&o.text)||''));}).filter(function(o){return o;}).slice(0,6);
      var aN=raw.a!=null?Number(raw.a):(raw.answer!=null?Number(raw.answer):(raw.jawaban!=null?Number(raw.jawaban):NaN));
      if(!isFinite(aN))aN=0;
      aN=Math.max(0,Math.min(Math.max(opts.length-1,0),Math.floor(aN)));
      if(!q||opts.length<2)throw new Error('Soal ke-'+(i+1)+' dari AI tidak lengkap. Klik lagi untuk mencoba, atau tulis manual.');
      return {q:q,opts:opts,a:aN};
    });
  }
  function closeAiModal(){
    var b=$('gelAiBackdrop');if(b)b.remove();
  }
  function openAiModal(mode,mi){
    collectMods();
    var m=null,topic='',title='';
    if(mode==='questions'){
      m=guruCfg.modules[mi];if(!m)return;
      topic=trim(m.content)||trim(m.desc)||trim(m.title);
      title='Buat Soal AI untuk Modul '+(mi+1);
    }else{
      topic=trim(($('gelAiTopic')&&$('gelAiTopic').value)||'');
      title='Buat Modul + Kuis Otomatis';
    }
    closeAiModal();
    var bd=document.createElement('div');bd.id='gelAiBackdrop';bd.className='gel-modal-backdrop';
    bd.innerHTML='<div class="gel-modal" role="dialog" aria-modal="true"><h3>'+esc(title)+'</h3><div class="gel-note">AI memakai Puter AI (gratis). Saat pertama kali dipakai bisa muncul pop-up Puter — pilih <b>Continue as Guest</b>. Hasil AI bisa diubah manual setelah dibuat.</div>'
      +'<label class="gel-field"><span>Topik / materi (panduan AI)</span><textarea id="gelAiModalTopic" rows="3" placeholder="contoh: Sistem Tata Surya — planet, bintang, dan orbit">'+esc(topic)+'</textarea></label>'
      +'<div class="gel-grid"><label class="gel-field"><span>Jumlah soal</span><select id="gelAiModalCount">'+aiCountOptions(5)+'</select></label><label class="gel-field"><span>Tingkat</span><select id="gelAiModalLevel"><option value="">Tingkat umum</option><option value="SD">SD</option><option value="SMP">SMP</option><option value="SMA">SMA</option></select></label></div>'
      +'<div id="gelAiModalState"></div><div class="gel-modal-actions"><button type="button" class="gel-btn" id="gelAiModalCancel">Batal</button><button type="button" class="gel-btn ai" id="gelAiModalRun">&#10024; Buat Sekarang</button></div></div>';
    document.body.appendChild(bd);
    $('gelAiModalCancel').onclick=closeAiModal;
    bd.addEventListener('click',function(e){if(e.target===bd)closeAiModal();});
    $('gelAiModalRun').onclick=function(){
      var t=trim(($('gelAiModalTopic')&&$('gelAiModalTopic').value)||'');
      if(!t){$('gelAiModalState').innerHTML='<div class="gel-msg err">Isi topik atau materi terlebih dahulu.</div>';return;}
      var count=parseInt(($('gelAiModalCount')&&$('gelAiModalCount').value)||'5',10)||5;
      count=Math.max(5,Math.min(50,count));
      var level=trim(($('gelAiModalLevel')&&$('gelAiModalLevel').value)||'');
      runAiGeneration(mode,mi,t,count,level,this);
    };
    setTimeout(function(){var t=$('gelAiModalTopic');if(t)t.focus();},60);
  }
  function runAiGeneration(mode,mi,topic,count,level,btn){
    var state=$('gelAiModalState');if(state)state.innerHTML='<div class="gel-ai-state">AI sedang menyusun '+(mode==='module'?'modul, materi, dan ':'')+'soal... biarkan jendela ini terbuka.</div>';
    if(btn){btn.disabled=true;btn.textContent='Membuat...';}
    var lvl=level?' Tingkat '+level+'.':'';
    if(mode==='module'){
      var prompt='Kamu guru profesional Indonesia.'+lvl+' Buat SATU modul belajar mandiri untuk pelajar dengan topik: "'+topic.slice(0,160)+'".\n'
        +'Balas HANYA JSON valid TANPA teks lain, format persis:\n{"title":"judul singkat","desc":"deskripsi satu kalimat","content":"materi 3-5 paragraf pendek, pisahkan paragraf dengan \\n\\n","questions":[{"q":"pertanyaan","opts":["opsi A","opsi B","opsi C","opsi D"],"a":0}]}\n'
        +'Isi "questions" dengan '+count+' soal pilihan ganda berbahasa Indonesia yang sesuai materi; "a" = indeks jawaban benar (0-3).';
      puterChat(prompt).then(function(txt){
        var obj=extractJson(txt,'{','}');
        var qs=aiCleanQuestions(Array.isArray(obj.questions)?obj.questions:(Array.isArray(obj.soal)?obj.soal:[])).slice(0,50);
        guruCfg.modules.push({id:'mod'+(guruCfg.modules.length+1)+'-'+Date.now().toString(36),title:trim(obj.title)||topic,kelas:level||'',desc:trim(obj.desc||''),content:trim(obj.content||obj.materi||''),link:'',passScore:70,questions:qs});
        if($('gelAiTopic'))$('gelAiTopic').value='';
        guruTab='modul';guruDirty=true;writeDraft();closeAiModal();guruRender();
        toast('Modul "'+(trim(obj.title)||topic)+'" dibuat AI: materi + '+qs.length+' soal. Periksa lalu klik Simpan E-Learning ke Server.','ok');
      }).catch(function(e){
        if(state)state.innerHTML='<div class="gel-msg err">'+esc(e.message)+'</div>';
        if(btn){btn.disabled=false;btn.textContent='✨ Buat Sekarang';}
      });
    }else{
      var m=guruCfg.modules[mi];if(!m){closeAiModal();return;}
      var src=trim(m.content)||trim(m.desc)||trim(m.title);
      if(!src){if(state)state.innerHTML='<div class="gel-msg err">Isi materi modul dulu, atau tulis topik pada kotak di atas.</div>';if(btn){btn.disabled=false;btn.textContent='✨ Buat Sekarang';}return;}
      var qPrompt='Kamu guru profesional Indonesia.'+lvl+' Buat '+count+' soal kuis pilihan ganda BERBAHASA INDONESIA untuk pelajar dari MATERI berikut.\n'
        +'Aturan: tiap soal punya 4 opsi berbeda (A-D), TEPAT SATU jawaban benar, distraktor masuk akal, tingkat kesulitan sedang, sesuai materi.\n'
        +'Balas HANYA array JSON valid TANPA teks lain, format persis:\n[{"q":"pertanyaan","opts":["opsi A","opsi B","opsi C","opsi D"],"a":0}]\n"a" = indeks opsi jawaban benar (0-3).\n\nMATERI:\n'+(topic||src).slice(0,6000);
      puterChat(qPrompt).then(function(txt){
        var qs=aiCleanQuestions(extractJson(txt,'[',']'));
        var room=Math.max(0,50-((m.questions||[]).length));
        if(!room){if(state)state.innerHTML='<div class="gel-msg err">Modul ini sudah mencapai 50 soal.</div>';if(btn){btn.disabled=false;btn.textContent='✨ Buat Sekarang';}return;}
        qs=qs.slice(0,room);
        m.questions=(Array.isArray(m.questions)?m.questions:[]).concat(qs);
        guruTab='modul';guruDirty=true;writeDraft();closeAiModal();guruRender();
        toast(qs.length+' soal AI ditambahkan ke modul. Periksa dan ubah bila perlu.','ok');
      }).catch(function(e){
        if(state)state.innerHTML='<div class="gel-msg err">'+esc(e.message)+'</div>';
        if(btn){btn.disabled=false;btn.textContent='✨ Buat Sekarang';}
      });
    }
  }
  function saveLms(){
    collectMods();
    collectSettings();
    var slug=slugify($('gelSlug')&&$('gelSlug').value||guruCfg.slug);
    var school=trim(($('gelSchool')&&$('gelSchool').value)||guruCfg.school);
    if(!slug){$('gelSaveMsg').textContent='';$('gelSaveMsg').className='gel-note';toast('Isi kode sekolah dulu (kolom Pengaturan).','err');return;}
    if(!school){toast('Isi nama sekolah dulu (kolom Pengaturan).','err');return;}
    guruCfg.slug=slug;guruCfg.school=school;writeDraft();
    var btn=$('gelSave');btn.disabled=true;btn.textContent='Menyimpan...';
    getValidToken().then(function(token){
      if(!token)throw new Error('Sesi login tidak ditemukan. Masuk kembali ke aplikasi lalu ulangi.');
      return Promise.resolve().then(function(){
        if(!window.DB||!DB.get)throw new Error('Profil sekolah belum tersedia. Buka profil sekolah lalu coba lagi.');
        return DB.get('school_profile');
      }).then(function(rows){
        var p=(rows&&rows[0])||{}; if(!p.principal && window.__certProfile) p=window.__certProfile;
        function asset(v){
          if(!v)return Promise.resolve('');
          var src=fixStorageUrl(String(v));
          if(!src)return Promise.reject(new Error('Format gambar profil tidak dikenali.'));
          return new Promise(function(resolve,reject){imageToLogoUrl(src,function(data){if(data)resolve(data);else reject(new Error('Gagal membaca gambar profil. Periksa akses gambar lalu simpan ulang.'));});});
        }
        return Promise.all([asset(p.principal_sign),asset(p.principal_stamp)]).then(function(img){
          return apiPost('/save',{certProfile:{name:p.principal||'',nik:p.principal_nip||'',sign:img[0],stamp:img[1]},slug:slug,enabled:guruCfg.enabled?'1':'0',school:school,intro:guruCfg.intro,logo:guruCfg.logo,autoDob:guruCfg.autoDob?'1':'0',modules:guruCfg.modules,students:stuList},token);
        });
      });
    }).then(function(j){
      if(j.__status>=400)fail(j);
      guruDirty=false;
      guruLogoSaved=true;logoStateRender();
      btn.disabled=false;btn.textContent='Simpan E-Learning ke Server';
      toast('E-Learning tersimpan: '+j.modules+' modul, '+j.students+' siswa — mode '+(guruCfg.autoDob?'NISN otomatis':'NISN + tanggal lahir')+'. '+(guruCfg.enabled?'Siswa sudah bisa masuk lewat tautan.':'Status masih NONAKTIF.'),'ok');
      loadConfig();
    }).catch(function(e){
      btn.disabled=false;btn.textContent='Simpan E-Learning ke Server';
      toast(e.message,'err');
      var msg=$('gelSaveMsg');if(msg){msg.textContent='Gagal: '+e.message;msg.className='gel-msg err';}
    });
  }
  function loadConfig(opts){
    opts=opts||{};
    return waitForAppData().then(getAuth).then(function(a){
      var myUid=a.uid;
      applyAccount(a.uid,a.email);   /* jaga-jaga bila akun berganti */
      if(!a.token)return null;
      return apiGet('/config',a.token).then(function(j){
        if(j.__status>=400)return null;
        if(guruAcct!==myUid)return null;   /* akun berganti saat fetch -> buang jawaban usang */
        if(!guruDirty){
          /* belum ada editan lokal -> terima data server akun ini apa adanya,
             lalu jadikan draft lokal agar render ulang tidak menimpa balik */
          guruCfg={enabled:!!j.enabled,school:j.school||guruCfg.school,slug:j.slug||guruCfg.slug,intro:j.intro||'',logo:(trim(j.logo)||guruCfg.logo||''),autoDob:j.autoDob!==false,modules:Array.isArray(j.modules)?j.modules:[]};
          stuList=Array.isArray(j.students)?j.students:stuList;
          writeDraft();
        }else{
          /* ada editan lokal yang belum tersimpan -> JANGAN ditimpa server;
             ambil siswa server hanya bila lokal masih kosong */
          if(!stuList.length&&Array.isArray(j.students))stuList=j.students;
          if((!guruCfg.modules||!guruCfg.modules.length)&&Array.isArray(j.modules)&&j.modules.length)guruCfg.modules=j.modules;
        }
        if(guruCfg.slug){var s=shareUrl();var el=$('gelShareLink');if(el)el.textContent=s;var st=$('gelShareTopLink');if(st)st.textContent=s;}
        guruLogoSaved=(guruCfg.logo===trim(j.logo)); /* logo panel == logo server -> sudah tersimpan */
        updateStuCount();
        renderResults(j.certs||[],j.attempts||[]);
        if(opts.rerender&&!guruDirty)guruRender();
      });
    }).catch(function(){});
  }
  function plainRows(rows){return (rows||[]).map(function(r){return r.filter(function(c){return !(c&&c.__html);});});}
  function gelStatTable(headers,rows){
    if(!rows||!rows.length)return '<div class="gel-empty" style="padding:22px"><b>Belum ada data</b><p>Belum ada catatan untuk bagian ini.</p></div>';
    return '<table class="gel-tbl gel-datatable"><thead><tr>'+headers.map(function(h){return '<th>'+esc(h)+'</th>';}).join('')+'</tr></thead><tbody>'
      +rows.map(function(r){return '<tr>'+r.map(function(c){return '<td>'+(c&&c.__html?c.__html:esc(c))+'</td>';}).join('')+'</tr>';}).join('')+'</tbody></table>';
  }
  function gelDownloadCsv(filename,headers,rows){
    if(!rows||!rows.length){toast('Belum ada data untuk diunduh.','err');return;}
    function cell(v){return '"'+String(v==null?'':v).replace(/"/g,'""')+'"';}
    var csv=headers.map(cell).join(',')+'\n'+rows.map(function(r){return r.map(cell).join(',');}).join('\n');
    var blob=new Blob([csv],{type:'text/csv;charset=utf-8'});
    var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=filename;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},100);
    toast('CSV '+filename+' diunduh.','ok');
  }
  function closeStatModal(){
    var b=$('gelStatBackdrop');if(b)b.remove();
  }
  function openStatModal(kind,presetSearch){
    var title='',desc='',headers=[],rows=[],csvName='data-elearning.csv',certIdx=[];
    if(kind==='students'){
      title='Data Siswa Terdaftar';desc='Siswa yang siap masuk E-Learning. Lengkapi NISN/tanggal lahir bila statusnya belum lengkap.';csvName='data-siswa-elearning.csv';
      headers=['Nama','Kelas','NISN','Tanggal Lahir','Status'];
      var autoDob=guruCfg.autoDob!==false;
      rows=(stuList||[]).map(function(r){
        var dob=trim(r.dob||'')||(Array.isArray(r.dobForms)&&r.dobForms.length?'Terisi':'-');
        var okNisn=!!(r.nisn&&String(r.nisn).length>=4);
        var ok=okNisn&&(autoDob||!!r.dob);
        return [r.name||'-',r.className||'-',r.nisn||'-',dob||'-',ok?'Bisa masuk':'Belum lengkap'];
      });
    }else if(kind==='certs'){
      title='Sertifikat yang Terbit';desc='Daftar sertifikat E-Learning yang sudah diterbitkan.';csvName='sertifikat-elearning.csv';
      headers=['No. Sertifikat','Nama','Kelas','Modul','Nilai','Tanggal'];
      desc='Daftar sertifikat E-Learning yang sudah diterbitkan. Klik Lihat untuk membuka sertifikat siswa.';
      certIdx=(lastCerts||[]).map(function(c,i){return i;});
      rows=(lastCerts||[]).map(function(c,i){return [c.code||'-',c.name||'-',c.class_name||'-',c.module_title||'-',String(Number(c.score||0)),String(c.issued_at||'').slice(0,10),{__html:'<button type="button" class="gel-btn sm pri" data-gel-viewcert="'+i+'">Lihat Sertifikat</button>'}];});
      headers=headers.concat(['Sertifikat']);
    }else if(kind==='attempts'){
      title='Riwayat Percobaan Kuis';desc='Seluruh percobaan kuis, terbaru lebih dulu.';csvName='percobaan-kuis.csv';
      headers=['Nama','Kelas','Modul','Nilai','Status','Tanggal'];
      rows=(lastAttempts||[]).map(function(a){return [a.name||'-',a.class_name||'-',a.module_title||'-',String(Number(a.score||0)),Number(a.passed)?'Lulus':'Belum lulus',String(a.created_at||'').slice(0,10)];});
    }else if(kind==='doers'||kind==='avg'){
      title=kind==='avg'?'Rekap Nilai per Siswa':'Siswa yang Pernah Mengerjakan';desc='Rekap otomatis dari seluruh percobaan kuis.';csvName='rekap-nilai-siswa.csv';
      var map={};(lastAttempts||[]).forEach(function(a){var k=String(a.nisn||a.name||'?');if(!map[k])map[k]={name:a.name||'-',nisn:a.nisn||'-',count:0,best:0,sum:0,passed:false,modules:{}};var o=map[k];o.count++;o.best=Math.max(o.best,Number(a.score||0));o.sum+=Number(a.score||0);if(Number(a.passed))o.passed=true;o.modules[String(a.module_title||'')]=1;});
      rows=Object.keys(map).map(function(k){var o=map[k];var avg=o.count?Math.round(o.sum/o.count):0;return [o.name,o.nisn,String(o.count),String(avg),String(o.best),o.passed?'Pernah lulus':'Belum lulus'];});
      headers=kind==='avg'?['Nama','NISN','Jumlah Percobaan','Rata-rata','Terbaik','Status']:['Nama','NISN','Jumlah Percobaan','Rata-rata','Terbaik','Status'];
    }
    closeStatModal();
    if(presetSearch)rows=rows.filter(function(r){return plainRows([r])[0].join(' ').toLowerCase().indexOf(String(presetSearch).toLowerCase())>=0;});
    var bd=document.createElement('div');bd.id='gelStatBackdrop';bd.className='gel-modal-backdrop';
    bd.innerHTML='<div class="gel-modal gel-statmodal"><div class="gel-statmodal-h"><div><div class="gel-eyebrow">DATA RAPI</div><h3>'+esc(title)+'</h3><p>'+esc(desc)+'</p></div><button type="button" class="gel-iconbtn" id="gelStatClose" aria-label="Tutup">×</button></div>'
      +'<div class="gel-statmodal-tools"><input id="gelStatSearch" placeholder="Cari nama, NISN, modul..."/><span id="gelStatCount">'+rows.length+' data</span><button type="button" class="gel-btn sm" id="gelStatCsv">Unduh CSV</button></div>'
      +'<div class="gel-tablewrap" id="gelStatBody">'+gelStatTable(headers,rows)+'</div></div>';
    bd.querySelectorAll('[data-gel-viewcert]').forEach(function(b){b.addEventListener('click',function(){var c=(lastCerts||[])[Number(b.getAttribute('data-gel-viewcert'))];if(c){closeStatModal();guruShowCert(c);}});});
    document.body.appendChild(bd);
    $('gelStatClose').onclick=closeStatModal;
    bd.addEventListener('click',function(e){if(e.target===bd)closeStatModal();});
    var si=$('gelStatSearch');
    if(si)si.addEventListener('input',function(){
      var q=trim(this.value).toLowerCase();
      var filtered=rows.filter(function(r){return plainRows([r])[0].join(' ').toLowerCase().indexOf(q)>=0;});
      $('gelStatBody').innerHTML=gelStatTable(headers,filtered);
      $('gelStatBody').querySelectorAll('[data-gel-viewcert]').forEach(function(b){b.addEventListener('click',function(){var c=(lastCerts||[])[Number(b.getAttribute('data-gel-viewcert'))];if(c){closeStatModal();guruShowCert(c);}});});
      $('gelStatCount').textContent=filtered.length+' data';
    });
    var csv=$('gelStatCsv');if(csv)csv.onclick=function(){gelDownloadCsv(csvName,plainRows([headers])[0],plainRows(rows));};
    setTimeout(function(){if(si)si.focus();},60);
  }
  function guruShowCert(c){
    if(!c)return;
    closeCertModal();
    curCert={code:c.code||'',name:c.name||'',moduleTitle:c.module_title||c.moduleTitle||'Modul E-Learning',score:c.score,total:c.total,issuedAt:c.issued_at||c.issuedAt||'',school:c.school||''};
    var stu=null;(stuList||[]).forEach(function(r){if(String(r.nisn||'')===String(c.nisn||''))stu=r;});
    certWho={name:c.name||'Siswa',nisn:c.nisn||'',className:c.class_name||'',photo:fixStorageUrl(stu&&stu.photo)||''};
    certCp=guruCertProfile||{};
    var bd=document.createElement('div');bd.id='gelCertBackdrop';bd.className='gel-modal-backdrop';
    bd.innerHTML='<div class="gel-modal gel-certmodal"><div class="gel-statmodal-h"><div><div class="gel-eyebrow">SERTIFIKAT SISWA</div><h3>'+esc(c.name||'Siswa')+(c.class_name?' \u2014 Kelas '+esc(c.class_name):'')+'</h3><p>'+esc(c.module_title||'Modul')+' \u00b7 Nilai '+Number(c.score||0)+' \u00b7 Lulus</p></div><button type="button" class="gel-iconbtn" id="gelCertClose" aria-label="Tutup">\u00d7</button></div>'
      +'<div class="gel-certbox"><div id="gelCertImg"><div class="gel-note">Menyiapkan sertifikat...</div></div>'
      +'<div class="gel-note" style="margin-top:10px">No. Sertifikat: <span class="gel-kbd">'+esc(c.code||'-')+'</span></div>'
      +'<div class="gel-note">NISN: <span class="gel-kbd">'+esc(c.nisn||'-')+'</span> \u00b7 Tanggal terbit: <span class="gel-kbd">'+esc(String(c.issued_at||c.issuedAt||'').slice(0,10))+'</span></div>'
      +'<div class="gel-row" style="justify-content:center;margin-top:8px"><button type="button" class="gel-btn pri" id="gelCertPng">Unduh PNG</button><button type="button" class="gel-btn" id="gelCertPrint">Cetak</button><a class="gel-btn" href="https://guru-smart-ai.web.id/api/lms/cert?code='+encodeURIComponent(c.code||'')+'" target="_blank" rel="noopener">Verifikasi</a></div></div></div>';
    document.body.appendChild(bd);
    $('gelCertClose').onclick=closeCertModal;
    bd.addEventListener('click',function(e){if(e.target===bd)closeCertModal();});
    var logoSrc=(guruCfg&&guruCfg.logo)||'';
    var srcs=logoSrc?[logoSrc,CERT_FALLBACK_LOGO]:[CERT_FALLBACK_LOGO];
    function tryLogo(list){
      if(!list.length){paintCert(null);return;}
      var logo=new Image();logo.crossOrigin='anonymous';
      logo.onload=function(){paintCert(logo);};
      logo.onerror=function(){tryLogo(list.slice(1));};
      logo.src=list[0];
    }
    tryLogo(srcs);
    /* Tanda tangan & stempel kepala sekolah: bila server belum menyimpannya, ambil
       langsung dari Kop Surat aplikasi (sumber yang sama dengan tombol Simpan E-Learning). */
    if(window.DB&&DB.get&&(!guruCertProfile.sign||!guruCertProfile.stamp)){
      Promise.resolve().then(function(){return DB.get('school_profile');}).then(function(rows){
        var p=(rows&&rows[0])||{};
        function asset(v){
          if(!v)return Promise.resolve('');
          var src=fixStorageUrl(String(v));
          if(!src)return Promise.resolve('');
          return new Promise(function(resolve){imageToLogoUrl(src,function(data){resolve(data||'');});});
        }
        return Promise.all([asset(p.principal_sign),asset(p.principal_stamp)]).then(function(img){
          if(img[0]||img[1]){
            guruCertProfile={name:p.principal||guruCertProfile.name||'',nik:p.principal_nip||guruCertProfile.nik||'',sign:img[0]||guruCertProfile.sign||'',stamp:img[1]||guruCertProfile.stamp||''};
            if(certWho&&curCert){certCp=guruCertProfile;tryLogo(srcs);}
          }
        });
      }).catch(function(){});
    }
  }
  function closeCertModal(){curCert=null;certWho=null;certCp=null;var b=$('gelCertBackdrop');if(b)b.remove();}
  function renderResults(certs,attempts){
    var box=$('gelResultBox');if(!box)return;
    certs=Array.isArray(certs)?certs:[];attempts=Array.isArray(attempts)?attempts:[];
    lastCerts=certs;lastAttempts=attempts;resultsLoaded=true;
    var lulus=certs.length;
    var coba=attempts.length;
    var siswaUnik={};attempts.forEach(function(a){if(a.nisn)siswaUnik[a.nisn]=1;});
    var doers=Object.keys(siswaUnik).length;
    var totalScore=attempts.reduce(function(s,a){return s+Number(a.score||0);},0);
    var avg=attempts.length?Math.round(totalScore/attempts.length):0;
    var passCount=attempts.filter(function(a){return Number(a.passed);}).length;
    var passRate=attempts.length?Math.round(passCount*100/attempts.length):0;
    var ico='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">';
    var stats=[
      {k:'students',n:stuList.length,label:'Siswa Terdaftar',sub:'siap masuk E-Learning',cls:'c1',ico:ico+'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>'},
      {k:'certs',n:lulus,label:'Sertifikat Terbit',sub:'siswa lulus kuis',cls:'c2',ico:ico+'<circle cx="12" cy="8" r="6"/><path d="M8.21 13.89 7 23l5-3 5 3-1.21-9.12"/></svg>'},
      {k:'attempts',n:coba,label:'Percobaan Kuis',sub:'seluruh riwayat',cls:'c3',ico:ico+'<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M9 12h6M9 16h6"/></svg>'},
      {k:'doers',n:doers,label:'Siswa Mengerjakan',sub:'pernah mengerjakan',cls:'c4',ico:ico+'<path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>'},
      {k:'avg',n:avg,label:'Rata-rata Nilai',sub:'tingkat kelulusan '+passRate+'%',cls:'c5',ico:ico+'<path d="M19 5 5 19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/></svg>'}
    ];
    var statsHtml=stats.map(function(s){
      return '<button type="button" class="gel-statcard '+s.cls+'" data-gel-stat="'+s.k+'"><span class="gel-staticon">'+s.ico+'</span><span class="gel-statnum">'+s.n+'</span><span class="gel-statlabel">'+esc(s.label)+'</span><span class="gel-statsub">'+esc(s.sub)+'</span><span class="gel-statarw">→</span></button>';
    }).join('');
    var moduleBars=(guruCfg.modules||[]).map(function(m,mi){
      var mCerts=certs.filter(function(c){return String(c.module_id)===String(m.id);});
      var passers={};mCerts.forEach(function(c){passers[c.nisn]=1;});
      var done=Object.keys(passers).length;
      var pct=stuList.length?Math.round(done*100/stuList.length):0;
      var mAtt=attempts.filter(function(a){return String(a.module_id)===String(m.id);}).length;
      return '<div class="gel-modbar"><div class="gel-row" style="justify-content:space-between;gap:8px"><b>'+esc(m.title||('Modul '+(mi+1)))+'</b><span>'+done+' / '+(stuList.length||0)+' siswa</span></div><div class="gel-mbar"><span style="width:'+pct+'%"></span></div><div class="gel-note" style="margin:0;display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:center"><span>'+mAtt+' percobaan · lulus ≥ '+Number(m.pass||70)+'</span>'+(done?'<button type="button" class="gel-btn sm pri" data-gel-modcert="'+mi+'">Lihat '+done+' Sertifikat</button>':'')+'</div></div>';
    }).join('');
    var recent=attempts.slice(0,8).map(function(a){
      var passed=Number(a.passed);
      return '<div class="gel-recentrow"><span class="gel-avatar sm">'+esc(siswaInitials(a.name||'S'))+'</span><div class="gel-recentmeta"><b>'+esc(a.name||'-')+'</b><span>'+esc(a.module_title||'-')+' · '+esc(String(a.created_at||'').slice(0,10))+'</span></div><span class="gel-scorechip '+(passed?'ok':'no')+'">'+Number(a.score)+'</span></div>';
    }).join('');
    var certTable=certs.length?'<table class="gel-tbl gel-datatable"><thead><tr><th>No. Sertifikat</th><th>Nama</th><th>Kelas</th><th>Modul</th><th>Nilai</th><th>Tanggal</th><th></th></tr></thead><tbody>'
      +certs.slice(0,6).map(function(c,i){return '<tr><td>'+esc(c.code)+'</td><td>'+esc(c.name)+'</td><td>'+esc(c.class_name||'-')+'</td><td>'+esc(c.module_title)+'</td><td><b>'+Number(c.score)+'</b></td><td>'+esc(String(c.issued_at||'').slice(0,10))+'</td><td><button type="button" class="gel-btn sm pri" data-gel-viewcert="'+i+'">Lihat</button></td></tr>';}).join('')+'</tbody></table>'
      :'<div class="gel-empty" style="padding:16px"><b>Belum ada sertifikat</b><p>Sertifikat akan muncul setelah siswa lulus kuis.</p></div>';
    box.innerHTML='<div class="gel-dashcard">'
      +'<div class="gel-statgrid">'+statsHtml+'</div>'
      +'<div class="gel-dashgrid">'
        +'<div class="gel-chartcard"><div class="gel-cardhead"><div><div class="gel-eyebrow">PROGRES</div><h3>Progres per Modul</h3></div><span class="gel-chip">'+(guruCfg.modules||[]).length+' modul</span></div>'+(moduleBars||'<div class="gel-empty" style="padding:16px"><b>Belum ada modul</b><p>Buat modul di tab Modul &amp; Kuis.</p></div>')+'</div>'
        +'<div class="gel-chartcard"><div class="gel-cardhead"><div><div class="gel-eyebrow">AKTIVITAS</div><h3>Aktivitas Terbaru</h3></div><span class="gel-chip">'+coba+' percobaan</span></div>'+(recent||'<div class="gel-empty" style="padding:16px"><b>Belum ada aktivitas</b><p>Belum ada siswa yang mengerjakan kuis.</p></div>')+'</div>'
      +'</div>'
      +'<div class="gel-tablecard"><div class="gel-cardhead"><div><div class="gel-eyebrow">SERTIFIKAT</div><h3>Sertifikat Terbaru</h3></div><div class="gel-row"><span class="gel-chip on">'+lulus+' terbit</span>'+(certs.length?'<button type="button" class="gel-btn sm" data-gel-allcert="1">Lihat Semua</button>':'')+'</div></div>'+certTable+'</div>'
      +'</div>';
    box.querySelectorAll('[data-gel-stat]').forEach(function(b){b.addEventListener('click',function(){openStatModal(b.getAttribute('data-gel-stat'));});});
    box.querySelectorAll('[data-gel-viewcert]').forEach(function(b){b.addEventListener('click',function(){var c=certs[Number(b.getAttribute('data-gel-viewcert'))];if(c)guruShowCert(c);});});
    var all=box.querySelector('[data-gel-allcert]');if(all)all.onclick=function(){openStatModal('certs');};
    box.querySelectorAll('[data-gel-modcert]').forEach(function(b){b.addEventListener('click',function(){var m=(guruCfg.modules||[])[Number(b.getAttribute('data-gel-modcert'))];openStatModal('certs',m?(m.title||('Modul '+(Number(b.getAttribute('data-gel-modcert'))+1))):'');});});
  }
  function loadResults(){
    getValidToken().then(function(token){
      if(!token)throw new Error('Masuk ke aplikasi dulu.');
      return apiGet('/config',token);
    }).then(function(j){
      if(j.__status>=400)fail(j);
      stuList=Array.isArray(j.students)?j.students:stuList;
      updateStuCount();
      lastCerts=Array.isArray(j.certs)?j.certs:[];
      guruCertProfile=(j&&j.certProfile&&typeof j.certProfile==='object')?j.certProfile:(guruCertProfile||{});
      lastAttempts=Array.isArray(j.attempts)?j.attempts:[];
      resultsLoaded=true;
      renderResults(lastCerts,lastAttempts);
      toast('Data hasil belajar diperbarui.','ok');
    }).catch(function(e){toast(e.message,'err');});
  }

  /* ================================================================
     ENTRY POINTS
     ================================================================ */
  function openOverlay(mode,presetSlug){
    if(mode==='siswa'||!mode){
      try{
        var s=JSON.parse(localStorage.getItem(LS_SESI)||'null');
        if(s&&s.slug&&s.nisn&&(!presetSlug||String(s.slug)===String(presetSlug).toLowerCase())){siswaSesi=s;siswaCerts=readCerts(s.slug,s.nisn);siswaLoadHome();gelPortalSplashDone();return;}
      }catch(e){}
      siswaRenderLogin(presetSlug||'');
    }
    gelPortalSplashDone(); /* portal siap — singkirkan splash pemuatan */
  }

  /* v-restore2: SISWA DARI MENU APLIKASI — form NIS tampil LANGSUNG
     seperti sebelumnya (tanpa spinner "Menyiapkan E-Learning", tanpa layar
     error tanpa form). Deteksi NIS otomatis (sesi lama / NIS Rapor Digital /
     RPC akun) tetap berjalan DI LATAR dan hanya MENGISI kolom NIS bila
     ketemu — siswa tetap melihat & menekan tombol Masuk sendiri. */
  function siswaAppEntry(){
    try{
      var s=JSON.parse(localStorage.getItem(LS_SESI)||'null');
      if(s&&s.slug&&s.nisn){siswaSesi=s;siswaCerts=readCerts(s.slug,s.nisn);siswaLoadHome();gelPortalSplashDone();return;}
    }catch(e){}
    /* v-restore2: form NIS tampil LANGSUNG seperti sebelumnya. */
    siswaRenderLogin('','');
    /* deteksi NIS otomatis tetap jalan DI LATAR — bila ketemu, kolom NIS
       terisi & kartu siswa muncul (tanpa memblokir form, tanpa jalan buntu) */
    try{
      siswaAppNis().then(function(nis){
        if(!nis||nis.length<4)return;
        var inp=$('gelNisn');
        if(inp&&!trim(inp.value||'').replace(/\D/g,'')){
          inp.value=nis;
          try{inp.dispatchEvent(new Event('input',{bubbles:true}));}catch(e2){}
        }
      });
    }catch(e){}
  }
  function siswaAppNis(){
    return new Promise(function(res){
      var v='';
      try{var s=JSON.parse(localStorage.getItem(LS_SESI)||'null');if(s&&s.nisn)v=String(s.nisn);}catch(e){}
      if(!v){try{v=String(localStorage.getItem('gs_siswa_nis_v1')||'');}catch(e){}}
      v=String(v||'').replace(/\D/g,'');
      if(v.length>=4)return res(v);
      try{
        var cu=window.currentUser||{};
        if(!window.sb||!cu||!cu.id)return res('');
        window.sb.rpc('get_siswa_rapor_digital',{p_nis:'',p_name:String(cu.name||'').trim(),p_email:String(cu.email||'').trim()}).then(function(r){
          var out='';
          try{
            var p=r&&r.data;
            if(p&&p.found&&p.student)out=String(p.student.nis||p.student.nisn||'').replace(/\D/g,'');
          }catch(e2){}
          res(out);
        }).catch(function(){res('');});
      }catch(e){res('');}
    });
  }
  function siswaAutoLogin(){
    /* v-restore2: jalur spinner+layar error dipensiunkan — menuju form NIS. */
    siswaAppEntry();
  }
  function siswaAppGuide(kind,err){
    /* v-restore2: BUKAN jalan buntu — form NIS tetap ditampilkan dengan
       info singkat di atasnya, sehingga siswa tetap bisa masuk sendiri. */
    var msg=(kind==='nis')
      ?'E-Learning belum terhubung otomatis dengan akunmu. <b>Masukkan NIS kamu pada kolom di bawah</b> — bila NIS belum terdata guru, minta guru mendatakannya di menu <b>Data Siswa</b>.'
      :'Belum ditemukan E-Learning sekolah yang aktif secara otomatis. <b>Isi kode sekolah & NIS kamu pada kolom di bawah</b>; bila sekolah belum aktif, minta guru mengaktifkan E-Learning (menu E-Learning \u2192 Pengaturan \u2192 AKTIF).';
    if(err&&err.message)msg+='<br/><small style="opacity:.75">'+esc(String(err.message))+'</small>';
    siswaRenderLogin('','');
    try{
      var ov=$('gelInner');
      if(ov){
        var tip=document.createElement('div');
        tip.className='gel-lookup-card err';
        tip.style.cssText='max-width:560px;margin:0 auto 12px';
        tip.innerHTML='<div class="gel-lookup-meta"><b>Info akun</b><span>'+msg+'</span></div>';
        var shell=ov.querySelector('.gel-shell');
        if(shell)ov.insertBefore(tip,shell);else ov.insertBefore(tip,ov.firstChild);
      }
    }catch(e){}
  }

  /* Dari menu aplikasi: admin/guru -> panel kelola; siswa -> portal */
  window.renderELearning=function(){
    var role=(window.currentUser&&(window.currentUser.role||window.currentUser.user_metadata&&window.currentUser.user_metadata.role))||'guru';
    closeOverlay();
    if(String(role)==='siswa'){
      /* v-akses2: siswa membuka portal dari MENU APLIKASI -> portal ditampilkan EMBED
         di panel konten (sidebar & header aplikasi tetap terlihat, seperti panel lain),
         BUKAN overlay layar penuh. Portal murni dari tautan guru (PORTAL_ONLY) tetap layar penuh. */
      PORTAL_EMBED=!PORTAL_ONLY;
      siswaAppEntry();return;
    }
    /* Tentukan akun yang login dulu, lalu render panel dengan data akun itu */
    waitForAppData().then(getAuth).then(function(a){
      applyAccount(a.uid,a.email);
      guruRender();
    });
  };
  /* Dari layar login / tautan dibagikan guru */
  window.gsOpenELearning=function(mode,slug){openOverlay(mode||'siswa',slug||'');};
  window.gsCloseELearning=function(){closeOverlay();};

  /* Tautan ?elearning=KODESEKOLAH (dibagikan guru) -> langsung buka portal siswa */
  (function autoOpen(){
    function go(){
      var slug='';
      try{
        var q=new URLSearchParams((location.search||'')+(location.hash||''));
        slug=trim(q.get('elearning')||'');
        if(!slug&&location.hash.indexOf('#elearning=')===0)slug=trim(location.hash.slice(11));
      }catch(e){}
      if(slug&&/^[a-z0-9-]{3,60}$/i.test(slug)){
        /* PORTAL MURNI: siswa datang dari tautan (WhatsApp) — aplikasi utama sudah
           disembunyikan sejak <head> (skrip awal index.html). Portal siswa tampil
           sendiri sebagai halaman penuh, dibuka LANGSUNG tanpa jeda. */
        PORTAL_ONLY=true;PORTAL_SLUG=slug.toLowerCase();
        try{localStorage.setItem(LS_SESI,JSON.stringify({slug:PORTAL_SLUG}));}catch(e){}
        openOverlay('siswa',PORTAL_SLUG);
      }
    }
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
  })();
})();
