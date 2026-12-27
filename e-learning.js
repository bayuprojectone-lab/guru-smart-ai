/* GURU SMART AI — E-Learning / LMS (modul APLIKASI terpisah, bukan bagian website sekolah)
   Guru mengelola modul materi + kuis pilihan ganda langsung di aplikasi (menu E-Learning).
   Siswa belajar mandiri dari rumah lewat portal E-Learning di aplikasi: login NISN +
   tanggal lahir, baca materi, kerjakan kuis, dan bila lulus sertifikat terbit otomatis
   (unduh PNG / cetak) dengan nomor yang dapat diverifikasi di /api/lms/cert?code=...
   Data tersimpan di Worker (D1) milik akun sekolah; kunci jawaban tidak pernah dikirim
   ke perangkat siswa — penilaian dilakukan server (/api/lms/grade).
   Guru dapat membuat soal/kuis OTOMATIS dengan AI (Puter AI) atau menulis soal manual. */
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
  var CERT_FALLBACK_LOGO='assets/logo-guru-smart-ai.png'; /* logo cadangan bila sekolah belum memasang logo */
  var VER='gs20261228logofix6';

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
  function netErr(e){return e&&((e.name==='TypeError')||/Failed to fetch|NetworkError|network/i.test(String(e.message||'')));}
  function apiReq(path,opts){
    var i=0;
    function attempt(){
      LMS_API=LMS_BASES[i];
      return fetch(LMS_API+path,opts).then(function(r){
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
    +'.gel-wrap{max-width:980px;margin:0 auto;padding:18px 14px 60px}'
    +'.gel-top{display:flex;align-items:center;gap:12px;padding:12px 4px 18px}'
    +'.gel-back{border:1px solid #c8d8ef;background:#fff;border-radius:12px;padding:9px 14px;font-weight:800;font-size:13px;color:#14417b;cursor:pointer}'
    +'.gel-back:hover{background:#f0f6ff}'
    +'.gel-title{font-size:20px;font-weight:900;color:#123a6d;margin:0}'
    +'.gel-sub{font-size:12px;color:#5f7396;margin-top:2px}'
    +'.gel-card{background:#fff;border:1px solid #dbe6f4;border-radius:18px;padding:18px;margin:0 0 16px;box-shadow:0 10px 26px -18px rgba(23,58,110,.35)}'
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
    +'.gel-lbl{font-size:11px;font-weight:800;color:#3c5680}'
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
    +'@media(max-width:640px){.gel-grid{grid-template-columns:1fr}.gel-stat{grid-template-columns:repeat(2,minmax(0,1fr))}.gel-wrap{padding:12px 10px 50px}.gel-title{font-size:17px}}';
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
  var guruCfg={enabled:false,school:'',slug:'',intro:'',logo:'',modules:[]};
  var guruDirty=false;   /* true bila guru sudah mengubah data & belum tersimpan */
  var guruLogoSaved=false; /* true bila logo di panel sudah benar-benar tersimpan di server */
  var cfgLoaded=false;   /* config server sudah dimuat sekali */
  var guruAcct='';       /* id akun guru pemilik guruCfg (data per akun login) */
  var guruAcctEmail='';  /* email akun yang sedang login (tampil di panel) */
  var siswaSesi=null;   /* {slug,nisn,dob,name,className,school} */
  var pubInfo=null;     /* {school,intro,modules[]} */
  var siswaCerts={};    /* module_id -> cert */
  var curMod=null,curCert=null;

  /* Draft lokal PER AKUN (kunci memakai id akun login): guru lain yang login di
     perangkat yang sama tidak melihat/menimpa draft ini. Bila belum ada akun,
     draft tidak dibaca — server adalah sumber data akun. */
  function acctSuffix(){return (String(guruAcct||'').replace(/[^A-Za-z0-9_-]/g,''))||'anon';}
  function readDraft(){
    if(!guruAcct)return;
    var raw=null;
    try{raw=JSON.parse(localStorage.getItem(LS_DRAFT+'_'+acctSuffix())||'null');}catch(e){raw=null;}
    if(raw&&typeof raw==='object'){
      guruCfg={enabled:raw.enabled==='1',school:trim(raw.school),slug:trim(raw.slug),intro:trim(raw.intro),logo:trim(raw.logo),modules:Array.isArray(raw.modules)?raw.modules:[]};
    }
    if(!guruCfg.school&&window.currentUser&&window.currentUser.school_name)guruCfg.school=trim(window.currentUser.school_name);
    if(!guruCfg.slug&&guruCfg.school)guruCfg.slug=slugify(guruCfg.school);
  }
  function writeDraft(){
    if(!guruAcct)return;
    try{localStorage.setItem(LS_DRAFT+'_'+acctSuffix(),JSON.stringify({enabled:guruCfg.enabled?'1':'',school:guruCfg.school,slug:guruCfg.slug,intro:guruCfg.intro,logo:guruCfg.logo,modules:guruCfg.modules}));}catch(e){}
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
    guruCfg={enabled:false,school:'',slug:'',intro:'',logo:'',modules:[]};
    guruDirty=false;cfgLoaded=false;stuList=[];
    return true;
  }

  /* ============ overlay ============ */
  function ensureOverlay(){
    var ov=$('gelOverlay');
    if(!ov){
      ov=document.createElement('div');ov.id='gelOverlay';ov.className='gel-ov';
      var xb=document.createElement('button');xb.type='button';xb.className='gel-close';xb.setAttribute('aria-label','Tutup E-Learning');xb.title='Tutup E-Learning';xb.innerHTML='&#10005;';
      xb.onclick=function(){closeOverlay();};
      var inner=document.createElement('div');inner.id='gelInner';
      ov.appendChild(xb);ov.appendChild(inner);
      document.body.appendChild(ov);
    }
    return ov;
  }
  function ovInner(){ensureOverlay();return $('gelInner');}
  function closeOverlay(){
    var ov=$('gelOverlay');if(ov)ov.remove();
    curMod=null;curCert=null;
  }
  function ovHead(title,sub,withBack,onBack){
    return '<div class="gel-top">'+(withBack?'<button type="button" class="gel-back" id="gelBackBtn">&#8592; Kembali</button>':'')
      +'<div style="flex:1;min-width:0"><h1 class="gel-title">'+esc(title)+'</h1>'+(sub?'<div class="gel-sub">'+esc(sub)+'</div>':'')+'</div></div>';
  }

  /* ================================================================
     PORTAL SISWA (overlay): login NISN+tanggal lahir -> modul -> kuis -> sertifikat
     ================================================================ */
  function siswaRenderLogin(presetSlug,err){
    var ov=ovInner();
    var lastSlug='';
    try{var s=JSON.parse(localStorage.getItem(LS_SESI)||'null');if(s&&s.slug)lastSlug=s.slug;}catch(e){}
    var slugVal=trim(presetSlug)||lastSlug;
    ov.innerHTML='<div class="gel-wrap"><div class="gel-login">'
      +'<div class="gel-card gel-center">'
      +'<img class="gel-logo" alt="Logo" src="assets/logo-mark.png" onerror="this.style.display=\'none\'"/>'
      +'<h1 class="gel-title" style="font-size:23px">E-Learning Siswa</h1>'
      +'<div class="gel-sub" style="margin-bottom:14px">Belajar mandiri: materi, kuis, dan sertifikat otomatis.<br/>Masuk dengan <b>NISN</b> dan <b>tanggal lahir</b> kamu.</div>'
      +(slugVal?'':'<label class="gel-field" style="text-align:left"><span>Kode Sekolah</span><input id="gelSlug" placeholder="contoh: smp-nusantara" value="'+esc(slugVal)+'" autocapitalize="off"/></label>')
      +'<label class="gel-field" style="text-align:left"><span>NISN</span><input id="gelNisn" inputmode="numeric" autocomplete="off" placeholder="Isi NISN kamu (angka)"/></label>'
      +'<label class="gel-field" style="text-align:left"><span>Tanggal Lahir</span><input id="gelDob" type="text" inputmode="numeric" placeholder="DD/MM/YYYY" maxlength="10"/></label>'
      +'<div class="gel-msg err" id="gelErr">'+esc(err||'')+'</div>'
      +'<div class="gel-row" style="justify-content:center;margin-top:6px"><button type="button" class="gel-btn pri" id="gelLoginBtn" style="min-width:200px;justify-content:center">Masuk E-Learning</button></div>'
      +'<div class="gel-note" style="margin-top:14px">Lupa NISN atau tanggal lahir? Tanyakan kepada guru di sekolahmu.</div>'
      +(slugVal?'<div class="gel-note">Sekolah: <span class="gel-kbd">'+esc(slugVal)+'</span> <button type="button" class="gel-btn sm" id="gelChangeSlug" style="margin-left:6px">Ganti sekolah</button></div>':'')
      +'</div></div></div>';
    function doLogin(){
      var e=$('gelErr');if(e)e.textContent='';
      var slug=slugVal||trim($('gelSlug')&&$('gelSlug').value);
      var nisn=trim($('gelNisn').value).replace(/\D/g,'');
      var rawDob=trim($('gelDob').value), dm=rawDob.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
      var dob=dm?dm[3]+'-'+dm[2]+'-'+dm[1]:'';
      if(dob){var dt=new Date(dob+'T12:00:00Z');if(isNaN(dt.getTime())||dt.toISOString().slice(0,10)!==dob)dob='';}
      if(!/^[a-z0-9-]{3,60}$/i.test(slug)){$('gelErr').textContent='Isi kode sekolah dengan benar (contoh: smp-nusantara).';return;}
      if(nisn.length<4){$('gelErr').textContent='NISN minimal 4 angka. Periksa kembali kartu ujian / bukti siswamu.';return;}
      if(!dob){$('gelErr').textContent='Isi tanggal lahir dengan format DD/MM/YYYY.';return;}
      var btn=$('gelLoginBtn');btn.disabled=true;btn.textContent='Memeriksa...';
      apiPost('/login',{slug:slug,nisn:nisn,dob:dob}).then(function(j){
        if(j.__status>=400)fail(j);
        siswaSesi={slug:slug.toLowerCase(),nisn:nisn,dob:dob,name:(j.student&&j.student.name)||'Siswa',className:(j.student&&j.student.className)||'',school:(j.school||''),logo:j.logo||'',certProfile:j.certProfile||{}};
        try{localStorage.setItem(LS_SESI,JSON.stringify(siswaSesi));}catch(e){}
        siswaCerts=readCerts(siswaSesi.slug,siswaSesi.nisn);
        toast('Selamat datang, '+siswaSesi.name+'!','ok');
        siswaLoadHome();
      }).catch(function(err){$('gelErr').textContent=err.message;btn.disabled=false;btn.textContent='Masuk E-Learning';});
    }
    if($('gelLoginBtn'))$('gelLoginBtn').addEventListener('click',doLogin);
    ov.querySelectorAll('#gelNisn').forEach(function(el){el.addEventListener('keydown',function(ev){if(ev.key==='Enter')doLogin();});});
    if($('gelChangeSlug'))$('gelChangeSlug').addEventListener('click',function(){siswaRenderLogin('');});
  }

  function siswaLoadHome(){
    var ov=ovInner();
    ov.innerHTML='<div class="gel-wrap">'+ovHead('Memuat...','')
      +'<div class="gel-card gel-center"><div class="gel-note">Mengambil modul E-Learning...</div></div></div>';
    apiGet('/public?slug='+encodeURIComponent(siswaSesi.slug)).then(function(j){
      if(j.__status>=400)fail(j);
      pubInfo={school:j.school||siswaSesi.school||'Sekolah',intro:j.intro||'',logo:j.logo||siswaSesi.logo||'',modules:Array.isArray(j.modules)?j.modules:[]};
      siswaRenderHome();
    }).catch(function(err){
      var ov2=ovInner();
      ov2.innerHTML='<div class="gel-wrap">'+ovHead('E-Learning Siswa',siswaSesi?siswaSesi.school:'')
      +'<div class="gel-card"><div class="gel-msg err">'+esc(err.message)+'</div><div class="gel-row" style="margin-top:12px"><button type="button" class="gel-btn" id="gelRetry">Coba Lagi</button><button type="button" class="gel-btn dgr" id="gelOut">Keluar</button></div></div></div>';
      $('gelRetry').onclick=function(){siswaLoadHome();};
      $('gelOut').onclick=siswaLogout;
    });
  }
  function siswaLogout(){
    siswaSesi=null;pubInfo=null;curMod=null;
    try{localStorage.removeItem(LS_SESI);}catch(e){}
    siswaRenderLogin('');
  }
  function siswaRenderHome(){
    var ov=ovInner();
    var mods=pubInfo.modules||[];
    var cards=mods.map(function(m){
      var c=siswaCerts[m.id];
      var badge=c?'<span class="gel-chip on">Lulus &#10003; Sertifikat</span>':'<span class="gel-chip">'+(m.questions&&m.questions.length?m.questions.length:'')+' soal &#183; lulus &#8805; '+Number(m.pass||70)+'</span>';
      return '<div class="gel-mod-card"><h3>'+esc(m.title)+'</h3>'
        +'<div class="gel-row" style="margin-bottom:6px">'+(m.kelas?'<span class="gel-chip gold">Kelas '+esc(m.kelas)+'</span>':'')+badge+'</div>'
        +(m.desc?'<div class="gel-note">'+esc(m.desc)+'</div>':'')
        +'<div class="gel-row" style="margin-top:8px"><button type="button" class="gel-btn pri" data-gel-open="'+esc(m.id)+'">Buka Modul</button>'
        +(c?'<button type="button" class="gel-btn" data-gel-cert="'+esc(m.id)+'">Lihat Sertifikat</button>':'')+'</div></div>';
    }).join('');
    ov.innerHTML='<div class="gel-wrap">'
      +ovHead(pubInfo.school||'E-Learning','Hai, '+siswaSesi.name+(siswaSesi.className?' ('+siswaSesi.className+')':'')+' &#183; '+dateID(),true,siswaLogout)
      +(pubInfo.intro?'<div class="gel-card"><div class="gel-note" style="font-size:13px;color:#2c4066">'+esc(pubInfo.intro)+'</div></div>':'')
      +(mods.length?cards:'<div class="gel-card gel-center"><div class="gel-note">Belum ada modul yang dipublikasikan guru. Silakan cek lagi nanti.</div></div>')
      +'<div class="gel-row" style="margin-top:6px"><button type="button" class="gel-btn dgr" id="gelOut2">Keluar</button></div>'
      +'</div>';
    $('gelBackBtn').onclick=siswaLogout;
    $('gelOut2').onclick=siswaLogout;
    ov.querySelectorAll('[data-gel-open]').forEach(function(b){b.addEventListener('click',function(){siswaOpenModule(b.getAttribute('data-gel-open'));});});
    ov.querySelectorAll('[data-gel-cert]').forEach(function(b){b.addEventListener('click',function(){var c=siswaCerts[b.getAttribute('data-gel-cert')];if(c)siswaShowCert(c);});});
  }
  function siswaOpenModule(id){
    curMod=(pubInfo.modules||[]).find(function(m){return String(m.id)===String(id);})||null;
    if(!curMod){siswaLoadHome();return;}
    siswaRenderModule();
  }
  function siswaRenderModule(){
    var ov=ovInner();
    var m=curMod;
    var soal=(m.questions||[]).map(function(q,qi){
      var opts=(q.opts||[]).map(function(o,oi){
        return '<label class="gel-optlabel"><input type="radio" name="gelq'+qi+'" value="'+oi+'"/><span>'+esc(o)+'</span></label>';
      }).join('');
      return '<div class="gel-soal"><b>'+(qi+1)+'. '+esc(q.q)+'</b>'+opts+'</div>';
    }).join('');
    ov.innerHTML='<div class="gel-wrap">'
      +ovHead(m.title,(m.kelas?'Kelas '+m.kelas+' &#183; ':'')+'Lulus minimal nilai '+Number(m.pass||70),true,function(){curMod=null;siswaRenderHome();})
      +(m.desc?'<div class="gel-card"><div class="gel-note">'+esc(m.desc)+'</div></div>':'')
      +(m.content?'<div class="gel-card"><div class="gel-h">Materi</div><div class="gel-materi">'+esc(m.content)+'</div></div>':'')
      +(m.link?'<div class="gel-row" style="margin:0 0 12px"><a class="gel-btn" href="'+esc(m.link)+'" target="_blank" rel="noopener">Buka Materi Tambahan &#8599;</a></div>':'')
      +'<div class="gel-card"><div class="gel-h">Kuis &#8212; '+(m.questions||[]).length+' soal pilihan ganda</div>'
      +'<div class="gel-note">Pilih satu jawaban untuk setiap soal, lalu klik Kumpulkan. Nilai &#8805; '+Number(m.pass||70)+' dinyatakan LULUS dan sertifikat terbit otomatis.</div>'
      +soal
      +'<div class="gel-msg err" id="gelQuizErr"></div>'
      +'<div class="gel-row" style="margin-top:10px"><button type="button" class="gel-btn pri" id="gelSubmit">Kumpulkan Jawaban</button></div></div>'
      +'</div>';
    $('gelBackBtn').onclick=function(){curMod=null;siswaRenderHome();};
    $('gelSubmit').onclick=function(){
      var answers=[],kosong=0;
      (m.questions||[]).forEach(function(q,qi){
        var sel=ov.querySelector('input[name="gelq'+qi+'"]:checked');
        if(sel)answers.push(Number(sel.value));else{answers.push(-1);kosong++;}
      });
      if(kosong&&!window.confirm('Masih ada '+kosong+' soal belum dijawab. Kumpulkan sekarang?'))return;
      var btn=$('gelSubmit');btn.disabled=true;btn.textContent='Menilai jawaban...';
      apiPost('/grade',{slug:siswaSesi.slug,nisn:siswaSesi.nisn,dob:siswaSesi.dob,moduleId:m.id,answers:answers}).then(function(j){
        if(j.__status>=400)fail(j);
        /* Logo & profil tanda tangan terkini ikut dari server: sesi lama (tersimpan
           sebelum logo dipasang) tetap menggambar sertifikat dengan logo terbaru. */
        if(j.logo){siswaSesi.logo=j.logo;if(pubInfo)pubInfo.logo=j.logo;try{localStorage.setItem(LS_SESI,JSON.stringify(siswaSesi));}catch(e){}}
        if(j.certProfile&&siswaSesi)siswaSesi.certProfile=j.certProfile||{};
        if(j.cert){siswaCerts[m.id]=j.cert;writeCerts(siswaSesi.slug,siswaSesi.nisn);}
        siswaRenderResult(j);
      }).catch(function(err){
        $('gelQuizErr').textContent=err.message;
        btn.disabled=false;btn.textContent='Kumpulkan Jawaban';
      });
    };
  }
  function siswaRenderResult(res){
    var ov=ovInner();
    var m=curMod||{};
    ov.innerHTML='<div class="gel-wrap">'
      +ovHead('Hasil Kuis',m.title||'',true,function(){curMod=null;siswaRenderHome();})
      +'<div class="gel-card gel-center">'
      +'<div style="font-size:54px;font-weight:900;color:'+(res.passed?'#0c7a4d':'#b3373a')+'">'+Number(res.score)+'</div>'
      +'<div class="gel-note">Nilai kamu &#183; '+(res.cert&&res.cert.total!=null?res.cert.total:((m.questions||[]).length))+' soal &#183; batas lulus '+Number(res.passScore||m.pass||70)+'</div>'
      +(res.passed
        ?'<div class="gel-chip on" style="font-size:13px;padding:7px 16px">SELAMAT, KAMU LULUS! &#127891; Sertifikat telah terbit otomatis.</div>'
        :'<div class="gel-chip off" style="font-size:13px;padding:7px 16px">Belum lulus. Pelajari lagi materinya lalu coba lagi &#8212; kamu pasti bisa!</div>')
      +'<div class="gel-row" style="justify-content:center;margin-top:14px">'
      +(res.passed?'<button type="button" class="gel-btn pri" id="gelSeeCert">Lihat Sertifikat</button>':'')
      +'<button type="button" class="gel-btn" id="gelRetryQuiz">Ulangi Kuis</button>'
      +'<button type="button" class="gel-btn" id="gelBackHome">Kembali ke Daftar Modul</button>'
      +'</div></div>'
      +'<div id="gelCertArea"></div>'
      +'</div>';
    $('gelBackBtn').onclick=function(){curMod=null;siswaRenderHome();};
    $('gelBackHome').onclick=function(){curMod=null;siswaRenderHome();};
    $('gelRetryQuiz').onclick=function(){siswaRenderModule();};
    if(res.passed&&res.cert)$('gelSeeCert').onclick=function(){siswaShowCert(res.cert);};
  }
  function siswaShowCert(cert){
    curCert=cert;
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
     latar krem bertekstur batik, bingkai emas, segitiga sudut, topi wisuda dengan
     pita CONGRATULATION, stempel, QR verifikasi kiri bawah, segel emas kanan bawah ===== */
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
  /* topi wisuda + pita CONGRATULATION (tengah atas) */
  function certCap(x,cx,cy){
    var g=x.createLinearGradient(cx-95,cy+22,cx+95,cy+46);
    g.addColorStop(0,'#a87808');g.addColorStop(0.5,'#f2dc9b');g.addColorStop(1,'#a87808');
    x.beginPath();
    x.moveTo(cx-92,cy+22);x.quadraticCurveTo(cx,cy+46,cx+92,cy+22);
    x.lineTo(cx+92,cy+40);x.quadraticCurveTo(cx,cy+64,cx-92,cy+40);
    x.closePath();x.fillStyle=g;x.fill();
    x.strokeStyle='#8a6100';x.lineWidth=1.3;x.stroke();
    x.fillStyle='#c89212';
    x.beginPath();x.moveTo(cx-92,cy+22);x.lineTo(cx-108,cy+33);x.lineTo(cx-92,cy+44);x.closePath();x.fill();
    x.beginPath();x.moveTo(cx+92,cy+22);x.lineTo(cx+108,cy+33);x.lineTo(cx+92,cy+44);x.closePath();x.fill();
    /* dasar topi */
    x.fillStyle='#2f2f31';
    x.beginPath();x.moveTo(cx-24,cy-6);x.lineTo(cx+24,cy-6);x.lineTo(cx+17,cy+14);x.lineTo(cx-17,cy+14);x.closePath();x.fill();
    /* kepingan (mortarboard) */
    var cg=x.createLinearGradient(cx-84,cy-32,cx+84,cy+32);
    cg.addColorStop(0,'#454549');cg.addColorStop(0.5,'#131317');cg.addColorStop(1,'#060608');
    x.fillStyle=cg;
    x.beginPath();x.moveTo(cx,cy-32);x.lineTo(cx+84,cy);x.lineTo(cx,cy+32);x.lineTo(cx-84,cy);x.closePath();x.fill();
    x.strokeStyle='#5d5d64';x.lineWidth=1.5;x.stroke();
    /* tassel emas */
    x.strokeStyle='#d9a520';x.lineWidth=2.6;
    x.beginPath();x.moveTo(cx,cy-2);x.quadraticCurveTo(cx+58,cy+2,cx+64,cy+22);x.lineTo(cx+66,cy+40);x.stroke();
    x.fillStyle='#d9a520';
    x.beginPath();x.arc(cx+66,cy+44,5.5,0,Math.PI*2);x.fill();
    x.beginPath();x.arc(cx,cy-4,4,0,Math.PI*2);x.fill();
    /* teks pita melengkung */
    x.fillStyle='#3d250b';x.font='800 12px Georgia, "Times New Roman", serif';
    x.textAlign='center';x.textBaseline='middle';
    var t='CONGRATULATION';
    for(var i=0;i<t.length;i++){
      var px=cx-76+i*11.4,k=(px-cx)/92;
      x.fillText(t[i],px,cy+33+(1-k*k)*9);
    }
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
  function paintCert(logo,signImg,stampImg,ready){
    var cp=(siswaSesi&&siswaSesi.certProfile)||{};
    if(!ready){
      function loadAsset(src){return new Promise(function(resolve){
        if(!src){resolve(null);return;}var im=new Image();im.crossOrigin='anonymous';
        im.onload=function(){resolve(im);};im.onerror=function(){resolve(null);};im.src=src;
      });}
      Promise.all([loadAsset(cp.sign),loadAsset(cp.stamp)]).then(function(imgs){paintCert(logo,imgs[0],imgs[1],true);});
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
    /* ---- logo sekolah kiri atas (medali putih berlingkar emas) ---- */
    var lx=150,ly=145;
    if(logo&&logo.width){
      try{
        x.fillStyle='#ffffff';x.beginPath();x.arc(lx,ly,78,0,Math.PI*2);x.fill();
        x.strokeStyle='#d9a520';x.lineWidth=2.5;x.beginPath();x.arc(lx,ly,78,0,Math.PI*2);x.stroke();
        var lw2=logo.width,lh2=logo.height,sc=Math.min(108/lw2,108/lh2);
        x.save();x.beginPath();x.arc(lx,ly,74,0,Math.PI*2);x.clip();
        x.drawImage(logo,lx-lw2*sc/2,ly-lh2*sc/2,lw2*sc,lh2*sc);x.restore();
      }catch(e){}
    }else{
      x.fillStyle='#d9a520';certDiamond(x,lx,ly,12);x.fill();
      x.fillStyle='#b8860b';certDiamond(x,lx,ly,5);x.fill();
    }
    /* ornamen diamond kanan atas */
    x.fillStyle='#d9a520';certDiamond(x,W-126,122,12);x.fill();
    x.fillStyle='#b8860b';certDiamond(x,W-126,122,5);x.fill();
    /* ---- isi sertifikat ---- */
    x.textAlign='center';x.textBaseline='middle';
    certCap(x,700,168);
    x.fillStyle='#d9a520';certDiamond(x,700,246,11);x.fill();
    x.fillStyle='#b8860b';certDiamond(x,700,246,4.5);x.fill();
    x.fillStyle='#5d3413';x.font='800 60px Georgia, "Times New Roman", serif';
    certSpaced(x,'SERTIFIKAT',700,280,16);
    x.fillStyle='#9d3527';x.font='700 25px Georgia, "Times New Roman", serif';
    certSpaced(x,'PENYELESAIAN E-LEARNING',700,322,7);
    x.fillStyle='#3a4c64';x.font='600 18px Georgia, "Times New Roman", serif';
    certSpaced(x,'NOMOR INDUK SISWA : '+(siswaSesi&&siswaSesi.nisn?siswaSesi.nisn:'-'),700,356,1.2);
    x.fillStyle='#6a7c95';x.font='italic 500 17px Georgia, "Times New Roman", serif';
    x.fillText('Dengan bangga dan penuh penghargaan,',700,388);
    x.fillStyle='#1e3a66';x.font='italic 700 26px Georgia, "Times New Roman", serif';
    x.fillText('Diberikan Kepada :',700,420);
    /* nama siswa (huruf tulis besar) */
    certFitFont(x,siswaSesi?siswaSesi.name:'Siswa',476,64,1160,
      '800 {S}px Arial, sans-serif','#10284a');
    x.fillStyle='#6a7c95';x.font='italic 500 17px Georgia, "Times New Roman", serif';
    x.fillText('Sebagai :',700,530);
    certFit(x,cert.moduleTitle||'Modul E-Learning',566,30,'800','','#14335e',980);
    x.fillStyle='#31445e';x.font='500 16.5px Georgia, "Times New Roman", serif';
    x.fillText('Kegiatan Belajar Mandiri melalui Portal E-Learning',700,602);
    var kls=(siswaSesi&&siswaSesi.className)?(' \u2014 Kelas '+siswaSesi.className):'';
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
    /* ---- segel emas kanan bawah ---- */
    certSeal(x,1216,798,52);
    x.fillStyle='#8a6100';x.font='800 12px Georgia, "Times New Roman", serif';
    certSpaced(x,'GURU SMART AI',1216,908,3);
    x.fillStyle='#5a6f8b';x.font='500 12.5px Georgia, "Times New Roman", serif';
    x.fillText('Sistem E-Learning',1216,926);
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
  function guruRender(){
    var c=guruShell();
    if(!c){openOverlay('siswa');return;}
    readDraft();
    var mods=guruCfg.modules||[];
    var modHtml=mods.map(function(m,i){return guruModHtml(m,i);}).join('')||'<div class="gel-note">Belum ada modul. Klik <b>+ Tambah Modul</b> untuk membuat materi + kuis pertama. Siswa akan melihat modul ini di portal E-Learning setelah kamu klik <b>Simpan E-Learning</b>.</div>';
    c.innerHTML=''
      +'<div style="max-width:1020px;margin:0 auto;padding:8px 4px 60px" id="gelGuru">'
      +'<div class="gel-card" style="background:linear-gradient(135deg,#eaf3ff,#f6f9ff)">'
      +'<div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center">'
      +'<div><h1 class="gel-title" style="font-size:22px">E-Learning / LMS</h1><div class="gel-sub">Belajar mandiri siswa: modul materi, kuis pilihan ganda, sertifikat otomatis. <b>Fitur aplikasi</b> &#8212; siswa masuk dengan NISN + tanggal lahir.</div>'
      +'<div class="gel-note" style="margin-top:5px">&#128100; Data mengikuti akun yang login: <span class="gel-kbd">'+esc(guruAcctEmail||('akun '+acctSuffix()))+'</span> &#8212; tersimpan terpisah untuk tiap akun guru, aman dipakai bergantian di perangkat yang sama.</div></div>'
      +'<div class="gel-row"><span class="gel-chip '+(guruCfg.enabled?'on':'off')+'" id="gelChip">'+(guruCfg.enabled?'AKTIF':'NONAKTIF')+'</span>'
      +'<button type="button" class="gel-btn sm" id="gelPreview">Lihat sebagai Siswa</button></div></div></div>'

      +'<div class="gel-card"><div class="gel-h">1 &#183; Pengaturan Sekolah &amp; Portal</div>'
      +'<div class="gel-grid">'
      +'<label class="gel-field"><span>Nama sekolah (tampil di portal &amp; sertifikat)</span><input id="gelSchool" value="'+esc(guruCfg.school)+'" placeholder="contoh: SMP Nusantara"/></label>'
      +'<label class="gel-field"><span>Kode sekolah untuk siswa masuk (huruf kecil/angka, tanpa spasi)</span><input id="gelSlug" value="'+esc(guruCfg.slug)+'" placeholder="contoh: smp-nusantara" autocapitalize="off"/></label>'
      +'<label class="gel-field gel-wide"><span>Sambutan untuk siswa (opsional)</span><textarea id="gelIntro" placeholder="Selamat belajar! Kerjakan modul dan kuis, lalu raih sertifikatmu.">'+esc(guruCfg.intro)+'</textarea></label>'
      +'<div class="gel-field"><span>Status E-Learning</span><select id="gelEnabled"><option value="1"'+(guruCfg.enabled?' selected':'')+'>AKTIF &#8212; siswa dapat masuk &amp; belajar</option><option value="0"'+(!guruCfg.enabled?' selected':'')+'>NONAKTIF &#8212; portal ditutup</option></select></div>'
      +'<div class="gel-field"><span>Logo sertifikat (opsional)</span><div class="gel-row">'+(guruCfg.logo?'<img src="'+esc(guruCfg.logo)+'" alt="logo" style="width:46px;height:46px;object-fit:contain;border:1px solid #dbe6f4;border-radius:10px;background:#fff"/>':'')+'<input type="file" id="gelLogoFile" accept="image/*" style="font-size:11.5px"/><button type="button" class="gel-btn sm" id="gelLogoKop">Ambil dari Kop Surat</button>'+(guruCfg.logo?'<button type="button" class="gel-btn sm dgr" id="gelLogoDel">Hapus</button>':'')+'</div><div class="gel-note" id="gelLogoState" style="margin-top:4px"></div></div>'
      +'</div>'
      +'<div class="gel-msg" id="gelCfgMsg"></div></div>'

      +'<div class="gel-card"><div class="gel-h">2 &#183; Tautan untuk Siswa</div>'
      +'<div class="gel-note">Bagikan tautan berikut ke siswa (WhatsApp/grup kelas). Siswa membukanya lalu langsung masuk dengan NISN + tanggal lahir &#8212; tanpa akun, tanpa password.</div>'
      +'<div class="gel-row"><span class="gel-kbd" id="gelShareLink" style="max-width:100%;overflow-wrap:anywhere">'+esc(shareUrl())+'</span>'
      +'<button type="button" class="gel-btn sm" id="gelCopyLink">Salin Tautan</button>'
      +'<button type="button" class="gel-btn sm grn" id="gelWaLink">Kirim WhatsApp</button></div></div>'

      +'<div class="gel-card"><div class="gel-h">3 &#183; Modul Materi &amp; Kuis</div>'
      +'<div id="gelMods">'+modHtml+'</div>'
      +'<div class="gel-row" style="margin-top:10px"><button type="button" class="gel-btn pri" id="gelAddMod">+ Tambah Modul</button><input id="gelAiTopic" placeholder="Topik modul otomatis (AI), contoh: Sistem Tata Surya" style="flex:1;min-width:210px;border:1px solid #d4c6f2;border-radius:10px;padding:10px 12px;font:inherit;font-size:13px;background:#faf7ff"/><button type="button" class="gel-btn ai" id="gelModAi">&#10024; Modul + Kuis Otomatis (AI)</button></div>'
      +'<div class="gel-note" style="margin-top:6px">AI memakai Puter AI (gratis). Saat pertama kali dipakai bisa muncul pop-up Puter — pilih <b>Continue as Guest</b>. Soal tetap bisa dibuat manual lewat tombol <b>+ Tambah Soal (manual)</b> di tiap modul.</div></div>'

      +'<div class="gel-card"><div class="gel-h">4 &#183; Siswa yang Bisa Masuk</div>'
      +'<div class="gel-note">Siswa masuk dengan <b>NISN + tanggal lahir</b>. Data diambil dari <b>Data Siswa</b> aplikasi &#8212; pastikan NISN dan tanggal lahir tiap siswa sudah terisi di sana.</div>'
      +'<div class="gel-row"><button type="button" class="gel-btn" id="gelSyncStu">Sinkron Data Siswa dari Aplikasi</button><span class="gel-note" id="gelStuCount" style="margin:0"></span></div>'
      +'<div id="gelStuBox"></div></div>'

      +'<div class="gel-card"><div class="gel-h">5 &#183; Hasil Belajar Siswa</div>'
      +'<div id="gelResultBox"><div class="gel-note">Klik <b>Muat Hasil</b> untuk melihat riwayat kuis dan sertifikat yang telah terbit.</div></div>'
      +'<div class="gel-row" style="margin-top:8px"><button type="button" class="gel-btn" id="gelLoadRes">Muat Hasil</button></div></div>'

      +'<div class="gel-card" style="position:sticky;bottom:8px">'
      +'<div class="gel-row"><button type="button" class="gel-btn pri" id="gelSave" style="min-width:240px;justify-content:center">Simpan E-Learning ke Server</button>'
      +'<span class="gel-note" id="gelSaveMsg" style="margin:0"></span></div></div>'
      +'</div>';

    /* ---- event pengaturan ---- */
    $('gelPreview').onclick=function(){openOverlay('siswa',guruCfg.slug);};
    $('gelSchool').addEventListener('input',function(){guruCfg.school=this.value;guruDirty=true;writeDraft();});
    $('gelSlug').addEventListener('input',function(){guruCfg.slug=slugify(this.value);guruDirty=true;writeDraft();});
    $('gelIntro').addEventListener('input',function(){guruCfg.intro=this.value;guruDirty=true;writeDraft();});
    $('gelEnabled').addEventListener('change',function(){guruCfg.enabled=this.value==='1';guruDirty=true;writeDraft();refreshChips();toast(guruCfg.enabled?'E-Learning akan AKTIF setelah disimpan ke server.':'E-Learning akan ditutup setelah disimpan.');});
    $('gelLogoFile').addEventListener('change',function(e){
      var f=e.target.files&&e.target.files[0];if(!f)return;
      imageToLogo(f,function(dataUrl){
        if(!dataUrl){toast('Gagal membaca gambar logo. Gunakan file PNG/JPG lain (maks 600 KB setelah dimampatkan).','err');return;}
        guruCfg.logo=dataUrl;guruDirty=true;guruLogoSaved=false;writeDraft();guruRender();logoStateRender();
        toast('Logo sertifikat siap. Menyimpan ke server...','ok');
        saveLogoNow();
      });
    });
    $('gelLogoKop').onclick=function(){fetchKopLogo(function(dataUrl){
      if(dataUrl){guruCfg.logo=dataUrl;guruDirty=true;guruLogoSaved=false;writeDraft();guruRender();logoStateRender();toast('Logo diambil dari Kop Surat aplikasi. Menyimpan ke server...','ok');saveLogoNow();}
      else toast('Kop surat aplikasi belum memiliki logo. Unggah manual atau isi Kop Surat di Pengaturan.','err');
    });};
    if($('gelLogoDel'))$('gelLogoDel').onclick=function(){guruCfg.logo='';guruDirty=true;guruLogoSaved=false;writeDraft();guruRender();logoStateRender();saveLogoNow();};
    $('gelCopyLink').onclick=function(){copyText(shareUrl(),'Tautan siswa sudah disalin. Bagikan ke siswa lewat WhatsApp/grup kelas.');};
    $('gelWaLink').onclick=function(){
      var t='E-Learning '+((guruCfg.school||'Sekolah'))+' \u2014 belajar mandiri & kuis dengan sertifikat. Masuk dengan NISN + tanggal lahir: '+shareUrl();
      window.open('https://wa.me/?text='+encodeURIComponent(t),'_blank');
    };
    /* ---- modul ---- */
    $('gelAddMod').onclick=function(){
      guruCfg.modules.push({id:'mod'+(guruCfg.modules.length+1)+'-'+Date.now().toString(36),title:'',kelas:'',desc:'',content:'',link:'',passScore:70,questions:[{q:'',opts:['','','',''],a:0}]});
      guruDirty=true;writeDraft();guruRender();
    };
    if($('gelModAi'))$('gelModAi').onclick=aiNewModule;
    bindModEvents();
    /* ---- siswa & hasil ---- */
    $('gelSyncStu').onclick=syncStudents;
    $('gelLoadRes').onclick=loadResults;
    $('gelSave').onclick=saveLms;
    refreshChips();
    logoStateRender();
    updateStuCount();
    if(!cfgLoaded){cfgLoaded=true;loadConfig({rerender:true});}
  }
  function refreshChips(){
    var chip=$('gelChip');if(!chip)return;
    chip.textContent=guruCfg.enabled?'AKTIF':'NONAKTIF';
    chip.className='gel-chip '+(guruCfg.enabled?'on':'off');
  }
  /* Status logo sertifikat: penyebab paling sering "logo tidak tampil di sertifikat"
     adalah logo baru ada di draft lokal, belum dikirim ke server. Panel kini
     menampilkan apakah logo sudah benar-benar tersimpan di server. */
  function logoStateRender(){
    var el=$('gelLogoState');if(!el)return;
    if(!guruCfg.logo){el.innerHTML='Belum ada logo sekolah &#8212; sertifikat otomatis memakai logo GURU SMART AI.';el.style.color='#5a6f8b';return;}
    if(guruLogoSaved){el.innerHTML='&#9989; Logo tersimpan di server &amp; tampil di sertifikat siswa.';el.style.color='#0c7a4d';}
    else{el.innerHTML='&#9888;&#65039; Logo belum tersimpan di server. Penyimpanan otomatis sedang berjalan; bila gagal, klik <b>Simpan E-Learning ke Server</b>.';el.style.color='#9a6b00';}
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
  function guruModHtml(m,i){
    var qs=(m.questions||[]).map(function(q,qi){
      var opts=(q.opts&&q.opts.length?q.opts:['','','','']).slice(0,6);while(opts.length<2)opts.push('');
      return '<div class="gel-q"><div class="gel-row" style="justify-content:space-between"><span class="gel-lbl">Soal '+(qi+1)+'</span><button type="button" class="gel-btn sm dgr" data-gel-qdel="'+i+'_'+qi+'">Hapus soal</button></div>'
        +'<label class="gel-field" style="margin-top:6px"><span>Pertanyaan</span><textarea data-gel-q="'+i+'_'+qi+'" rows="2" style="min-height:56px">'+esc(q.q)+'</textarea></label>'
        +opts.map(function(o,oi){return '<label class="gel-opt"><input type="radio" name="gelans'+i+'_'+qi+'" data-gel-ans="'+i+'_'+qi+'" value="'+oi+'"'+(Number(q.a)===oi?' checked':'')+'/><span class="gel-lbl">'+String.fromCharCode(65+oi)+'</span><input type="text" data-gel-opt="'+i+'_'+qi+'_'+oi+'" value="'+esc(o)+'" placeholder="Opsi '+String.fromCharCode(65+oi)+'"/></label>';}).join('')
        +'<div class="gel-row" style="margin-top:6px"><button type="button" class="gel-btn sm" data-gel-oadd="'+i+'_'+qi+'">+ Opsi</button><span class="gel-note" style="margin:0">Tandai &#9679; pada jawaban yang BENAR.</span></div></div>';
    }).join('');
    return '<div class="gel-mod"><div class="gel-mod-h"><b>Modul '+(i+1)+(m.title?' &#8212; '+esc(m.title):'')+'</b><button type="button" class="gel-btn sm dgr" data-gel-del="'+i+'">Hapus modul</button></div>'
      +'<div class="gel-grid">'
      +'<label class="gel-field"><span>Judul modul</span><input data-gel-title="'+i+'" value="'+esc(m.title)+'" placeholder="contoh: Sistem Tata Surya"/></label>'
      +'<label class="gel-field"><span>Untuk kelas (opsional)</span><input data-gel-kelas="'+i+'" value="'+esc(m.kelas||'')+'" placeholder="contoh: VII"/></label>'
      +'<label class="gel-field gel-wide"><span>Deskripsi singkat (tampil di kartu modul)</span><input data-gel-desc="'+i+'" value="'+esc(m.desc||'')+'" placeholder="contoh: Mengenal planet, bintang, dan orbit."/></label>'
      +'<label class="gel-field gel-wide"><span>Materi (tampil di portal siswa &#8212; boleh beberapa paragraf)</span><textarea data-gel-content="'+i+'" rows="6" placeholder="Tulis materi pelajaran di sini...">'+esc(m.content||'')+'</textarea></label>'
      +'<label class="gel-field gel-wide"><span>Link materi tambahan (Google Drive/Docs, opsional)</span><input data-gel-link="'+i+'" value="'+esc(m.link||'')+'" placeholder="https://..."/></label>'
      +'<label class="gel-field"><span>Nilai minimal lulus</span><input data-gel-pass="'+i+'" inputmode="numeric" value="'+esc(String(m.passScore!=null?m.passScore:(m.pass!=null?m.pass:70)))+'"/></label>'
      +'</div>'
      +'<div style="margin-top:6px"><div class="gel-lbl">Kuis pilihan ganda</div>'+qs+'</div>'
      +'<div class="gel-row" style="margin-top:8px"><button type="button" class="gel-btn sm pri" data-gel-qadd="'+i+'">+ Tambah Soal (manual)</button><button type="button" class="gel-btn sm ai" data-gel-qai="'+i+'">&#10024; Buat Soal Otomatis (AI)</button><span class="gel-note" style="margin:0">Soal AI bisa diubah manual; titik jawaban benar bisa digeser.</span></div></div>';
  }
  function bindModEvents(){
    var c=$('gelGuru');if(!c)return;
    var sel='[data-gel-title],[data-gel-kelas],[data-gel-desc],[data-gel-content],[data-gel-link],[data-gel-pass],[data-gel-q],[data-gel-opt]';
    c.querySelectorAll(sel).forEach(function(el){el.addEventListener('input',function(){guruDirty=true;collectMods();});});
    c.querySelectorAll('[data-gel-ans]').forEach(function(el){el.addEventListener('change',function(){guruDirty=true;collectMods();});});
    c.querySelectorAll('[data-gel-qadd],[data-gel-qdel],[data-gel-oadd],[data-gel-del],[data-gel-qai]').forEach(function(el){
      el.addEventListener('click',function(){
        if(el.hasAttribute('data-gel-del')){var ix=Number(el.getAttribute('data-gel-del'));if(window.confirm('Hapus modul ini beserta seluruh kuisnya?')){guruCfg.modules.splice(ix,1);}}
        else if(el.hasAttribute('data-gel-qadd')){var mi=Number(el.getAttribute('data-gel-qadd'));guruCfg.modules[mi].questions.push({q:'',opts:['','','',''],a:0});}
        else if(el.hasAttribute('data-gel-qdel')){var p=el.getAttribute('data-gel-qdel').split('_');guruCfg.modules[Number(p[0])].questions.splice(Number(p[1]),1);}
        else if(el.hasAttribute('data-gel-oadd')){var p2=el.getAttribute('data-gel-oadd').split('_');var q=guruCfg.modules[Number(p2[0])].questions[Number(p2[1])];if(!Array.isArray(q.opts))q.opts=['','','',''];if(q.opts.length<6)q.opts.push('');}
        else if(el.hasAttribute('data-gel-qai')){aiQuestionsForModule(Number(el.getAttribute('data-gel-qai')),el);return;}
        guruDirty=true;writeDraft();guruRender();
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
          return {name:sv(x.name||x.nama),className:sv(cmap[String(x.class_id)]||x.class_name||x.kelas),nisn:sv(x.nisn||x.nis),dob:sv(x.birthdate||x.tanggal_lahir||x.tgl_lahir||x.dob)};
        });
      });
    });
  }
  var stuList=[];
  function updateStuCount(){
    var el=$('gelStuCount');if(el)el.textContent=stuList.length?stuList.length+' siswa siap masuk E-Learning (dari sinkron terakhir).':'Belum ada data siswa tersinkron.';
  }
  function syncStudents(){
    guruDirty=true;
    toast('Mengambil data siswa dari aplikasi...');
    appStudents().then(function(rows){
      stuList=rows;updateStuCount();
      var box=$('gelStuBox');
      if(box){
        var noData=rows.filter(function(r){return !(r.nisn&&r.nisn.length>=4)||!r.dob;});
        box.innerHTML=(rows.length?'<table class="gel-tbl"><thead><tr><th>Nama</th><th>Kelas</th><th>NISN</th><th>Tanggal Lahir</th><th>Status</th></tr></thead><tbody>'
          +rows.map(function(r){
            var ok=r.nisn&&r.nisn.length>=4&&r.dob;
            return '<tr><td>'+esc(r.name)+'</td><td>'+esc(r.className||'-')+'</td><td>'+esc(r.nisn||'-')+'</td><td>'+esc(r.dob||'-')+'</td><td>'+(ok?'<span class="gel-chip on">Bisa masuk</span>':'<span class="gel-chip off">NISN/tgl lahir kosong</span>')+'</td></tr>';
          }).join('')+'</tbody></table>'
          +(noData.length?'<div class="gel-msg err" style="margin-top:8px">'+noData.length+' siswa belum punya NISN/tanggal lahir lengkap &#8212; lengkapi di menu Data Siswa agar bisa masuk E-Learning.</div>':'')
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
  var AI_N=5; /* jumlah soal per generasi (klik lagi untuk menambah 5 lagi) */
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
  function aiQuestionsForModule(mi,btn){
    collectMods();
    var m=guruCfg.modules[mi];if(!m)return;
    guruDirty=true;
    var src=trim(m.content)||trim(m.desc)||trim(m.title);
    if(!src){toast('Isi materi/judul modul dulu, lalu klik Buat Soal Otomatis (AI).','err');return;}
    var old=btn?btn.textContent:'';
    if(btn){btn.disabled=true;btn.textContent='Membuat soal AI...';}
    var prompt='Kamu guru profesional. Buat '+AI_N+' soal kuis pilihan ganda BERBAHASA INDONESIA untuk pelajar dari MATERI berikut.\n'
      +'Aturan: tiap soal punya 4 opsi berbeda (A-D), TEPAT SATU jawaban benar, distraktor masuk akal, tingkat kesulitan sedang, sesuai materi.\n'
      +'Balas HANYA array JSON valid TANPA teks lain, format persis:\n[{"q":"pertanyaan","opts":["opsi A","opsi B","opsi C","opsi D"],"a":0}]\n"a" = indeks opsi jawaban benar (0-3).\n\nMATERI:\n'+src.slice(0,6000);
    puterChat(prompt).then(function(txt){
      var qs=aiCleanQuestions(extractJson(txt,'[',']'));
      m.questions=(Array.isArray(m.questions)?m.questions:[]).concat(qs);
      writeDraft();guruRender();
      toast(qs.length+' soal AI ditambahkan. Periksa dan ubah langsung bila perlu — penanda jawaban benar bisa digeser.','ok');
    }).catch(function(e){
      if(btn){btn.disabled=false;btn.textContent=old;}
      toast(e.message,'err');
    });
  }
  function aiNewModule(){
    var inp=$('gelAiTopic');
    var topic=trim(inp&&inp.value||'');
    if(!topic){toast('Tulis topik modul di kotak biru dulu (contoh: Sistem Tata Surya), lalu klik tombol AI.','err');if(inp)inp.focus();return;}
    guruDirty=true;
    var btn=$('gelModAi'),old=btn?btn.textContent:'';
    if(btn){btn.disabled=true;btn.textContent='Membuat modul AI...';}
    var prompt='Kamu guru profesional Indonesia. Buat SATU modul belajar mandiri untuk pelajar dengan topik: "'+topic.slice(0,120)+'".\n'
      +'Balas HANYA JSON valid TANPA teks lain, format persis:\n{"title":"judul singkat","desc":"deskripsi satu kalimat","content":"materi 3-5 paragraf pendek, pisahkan paragraf dengan \\n\\n","questions":[{"q":"pertanyaan","opts":["opsi A","opsi B","opsi C","opsi D"],"a":0}]}\n'
      +'Isi "questions" dengan '+AI_N+' soal pilihan ganda berbahasa Indonesia yang sesuai materi; "a" = indeks jawaban benar (0-3).';
    puterChat(prompt).then(function(txt){
      var obj=extractJson(txt,'{','}');
      var qs=aiCleanQuestions(Array.isArray(obj.questions)?obj.questions:(Array.isArray(obj.soal)?obj.soal:[]));
      guruCfg.modules.push({id:'mod'+(guruCfg.modules.length+1)+'-'+Date.now().toString(36),title:trim(obj.title)||topic,kelas:'',desc:trim(obj.desc||''),content:trim(obj.content||obj.materi||''),link:'',passScore:70,questions:qs});
      if(inp)inp.value='';
      writeDraft();guruRender();
      toast('Modul "'+(trim(obj.title)||topic)+'" dibuat AI: materi + '+qs.length+' soal. Periksa lalu klik Simpan E-Learning ke Server.','ok');
    }).catch(function(e){
      if(btn){btn.disabled=false;btn.textContent=old;}
      toast(e.message,'err');
    });
  }

  /* ---- simpan & muat ke server ---- */
  function saveLms(){
    collectMods();
    var slug=slugify($('gelSlug').value||guruCfg.slug);
    var school=trim($('gelSchool').value);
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
          return apiPost('/save',{certProfile:{name:p.principal||'',nik:p.principal_nip||'',sign:img[0],stamp:img[1]},slug:slug,enabled:guruCfg.enabled?'1':'0',school:school,intro:guruCfg.intro,logo:guruCfg.logo,modules:guruCfg.modules,students:stuList},token);
        });
      });
    }).then(function(j){
      if(j.__status>=400)fail(j);
      guruDirty=false;
      guruLogoSaved=true;logoStateRender();
      btn.disabled=false;btn.textContent='Simpan E-Learning ke Server';
      toast('E-Learning tersimpan: '+j.modules+' modul, '+j.students+' siswa. '+(guruCfg.enabled?'Siswa sudah bisa masuk lewat tautan.':'Status masih NONAKTIF.'),'ok');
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
          guruCfg={enabled:!!j.enabled,school:j.school||guruCfg.school,slug:j.slug||guruCfg.slug,intro:j.intro||'',logo:(trim(j.logo)||guruCfg.logo||''),modules:Array.isArray(j.modules)?j.modules:[]};
          stuList=Array.isArray(j.students)?j.students:stuList;
          writeDraft();
        }else{
          /* ada editan lokal yang belum tersimpan -> JANGAN ditimpa server;
             ambil siswa server hanya bila lokal masih kosong */
          if(!stuList.length&&Array.isArray(j.students))stuList=j.students;
          if((!guruCfg.modules||!guruCfg.modules.length)&&Array.isArray(j.modules)&&j.modules.length)guruCfg.modules=j.modules;
        }
        if(guruCfg.slug){var s=shareUrl();var el=$('gelShareLink');if(el)el.textContent=s;}
        guruLogoSaved=(guruCfg.logo===trim(j.logo)); /* logo panel == logo server -> sudah tersimpan */
        updateStuCount();
        renderResults(j.certs||[],j.attempts||[]);
        if(opts.rerender&&!guruDirty)guruRender();
      });
    }).catch(function(){});
  }
  function renderResults(certs,attempts){
    var box=$('gelResultBox');if(!box)return;
    var lulus=(certs||[]).length;
    var coba=(attempts||[]).length;
    var siswaUnik={};(attempts||[]).forEach(function(a){siswaUnik[a.nisn]=1;});
    box.innerHTML='<div class="gel-stat">'
      +'<div><b>'+lulus+'</b><span>Sertifikat terbit</span></div>'
      +'<div><b>'+coba+'</b><span>Percobaan kuis</span></div>'
      +'<div><b>'+Object.keys(siswaUnik).length+'</b><span>Siswa pernah mengerjakan</span></div>'
      +'<div><b>'+stuList.length+'</b><span>Siswa terdaftar</span></div></div>'
      +((certs||[]).length?'<table class="gel-tbl"><thead><tr><th>No. Sertifikat</th><th>Nama</th><th>Kelas</th><th>Modul</th><th>Nilai</th><th>Tanggal</th></tr></thead><tbody>'
        +certs.map(function(ct){return '<tr><td>'+esc(ct.code)+'</td><td>'+esc(ct.name)+'</td><td>'+esc(ct.class_name||'-')+'</td><td>'+esc(ct.module_title)+'</td><td><b>'+Number(ct.score)+'</b></td><td>'+esc(String(ct.issued_at||'').slice(0,10))+'</td></tr>';}).join('')+'</tbody></table>'
        +(attempts||[]).length?'<div class="gel-note" style="margin-top:10px">Riwayat kuis terakhir: '+attempts.slice(0,10).map(function(a){return esc(a.name)+' ('+esc(a.module_title)+'): '+Number(a.score)+(Number(a.passed)?' LULUS':' belum lulus');}).join(' &#183; ')+'</div>':''
        :'<div class="gel-note">Belum ada sertifikat terbit. Siswa yang lulus kuis akan otomatis muncul di sini.</div>');
  }
  function loadResults(){
    getValidToken().then(function(token){
      if(!token)throw new Error('Masuk ke aplikasi dulu.');
      return apiGet('/config',token);
    }).then(function(j){
      if(j.__status>=400)fail(j);
      stuList=Array.isArray(j.students)?j.students:stuList;updateStuCount();
      renderResults(j.certs||[],j.attempts||[]);
    }).catch(function(e){toast(e.message,'err');});
  }

  /* ================================================================
     ENTRY POINTS
     ================================================================ */
  function openOverlay(mode,presetSlug){
    if(mode==='siswa'||!mode){
      try{
        var s=JSON.parse(localStorage.getItem(LS_SESI)||'null');
        if(s&&s.slug&&s.nisn&&(!presetSlug||String(s.slug)===String(presetSlug).toLowerCase())){siswaSesi=s;siswaCerts=readCerts(s.slug,s.nisn);siswaLoadHome();return;}
      }catch(e){}
      siswaRenderLogin(presetSlug||'');
    }
  }
  /* Dari menu aplikasi: admin/guru -> panel kelola; siswa -> portal */
  window.renderELearning=function(){
    var role=(window.currentUser&&(window.currentUser.role||window.currentUser.user_metadata&&window.currentUser.user_metadata.role))||'guru';
    closeOverlay();
    if(String(role)==='siswa'){openOverlay('siswa');return;}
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
        try{localStorage.setItem(LS_SESI,JSON.stringify({slug:slug.toLowerCase()}));}catch(e){}
        setTimeout(function(){openOverlay('siswa',slug.toLowerCase());},400);
      }
    }
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
  })();
})();
