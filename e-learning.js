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
  var LS_DRAFT='gs_el_draft_v1';        /* draft guru (lokal, sebelum disimpan ke server) */
  var LS_SESI='gs_el_siswa_sesi_v1';    /* sesi siswa terakhir */
  var LS_CERT='gs_el_siswa_certs_v1';   /* sertifikat siswa per kode sekolah */
  var VER='gs20261228elai1';

  /* ============ util ============ */
  function $(id){return document.getElementById(id);}
  function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function trim(v){return String(v==null?'':v).trim();}
  function getValidToken(){
    if(!(window.sb&&sb.auth&&sb.auth.getSession))return Promise.resolve('');
    return sb.auth.getSession().then(function(r){
      var s=r&&r.data&&r.data.session;
      if(!s||!s.access_token)return '';
      var msLeft=(s.expires_at||0)*1000-Date.now();
      if(msLeft>60000)return s.access_token;
      return sb.auth.refreshSession().then(function(rr){var ns=rr&&rr.data&&rr.data.session;return ns&&ns.access_token?ns.access_token:'';}).catch(function(){return '';});
    }).catch(function(){return '';});
  }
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
  var cfgLoaded=false;   /* config server sudah dimuat sekali */
  var siswaSesi=null;   /* {slug,nisn,dob,name,className,school} */
  var pubInfo=null;     /* {school,intro,modules[]} */
  var siswaCerts={};    /* module_id -> cert */
  var curMod=null,curCert=null;

  function readDraft(){
    try{
      var raw=JSON.parse(localStorage.getItem(LS_DRAFT)||'null');
      if(raw&&typeof raw==='object'){
        guruCfg={enabled:raw.enabled==='1',school:trim(raw.school),slug:trim(raw.slug),intro:trim(raw.intro),logo:trim(raw.logo),modules:Array.isArray(raw.modules)?raw.modules:[]};
      }
    }catch(e){}
    if(!guruCfg.slug){
      try{
        var wsd=JSON.parse(localStorage.getItem('gs_website_sekolah_draft_v2')||'null');
        var nm=wsd&&(wsd.fields&&wsd.fields.name)||wsd&&wsd.name;
        if(nm){guruCfg.school=trim(nm);guruCfg.slug=guruCfg.slug||slugify(nm);}
      }catch(e){}
    }
    if(!guruCfg.school&&window.currentUser&&window.currentUser.school_name)guruCfg.school=trim(window.currentUser.school_name);
    if(!guruCfg.slug&&guruCfg.school)guruCfg.slug=slugify(guruCfg.school);
  }
  function writeDraft(){try{localStorage.setItem(LS_DRAFT,JSON.stringify({enabled:guruCfg.enabled?'1':'',school:guruCfg.school,slug:guruCfg.slug,intro:guruCfg.intro,logo:guruCfg.logo,modules:guruCfg.modules}));}catch(e){}}
  function readCerts(slug){try{return JSON.parse(localStorage.getItem(LS_CERT+'_'+slug)||'{}')||{};}catch(e){return {};}}
  function writeCerts(slug){try{localStorage.setItem(LS_CERT+'_'+slug,JSON.stringify(siswaCerts));}catch(e){}}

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
      +'<label class="gel-field" style="text-align:left"><span>Tanggal Lahir</span><input id="gelDob" type="date"/></label>'
      +'<div class="gel-msg err" id="gelErr">'+esc(err||'')+'</div>'
      +'<div class="gel-row" style="justify-content:center;margin-top:6px"><button type="button" class="gel-btn pri" id="gelLoginBtn" style="min-width:200px;justify-content:center">Masuk E-Learning</button></div>'
      +'<div class="gel-note" style="margin-top:14px">Lupa NISN atau tanggal lahir? Tanyakan kepada guru di sekolahmu.</div>'
      +(slugVal?'<div class="gel-note">Sekolah: <span class="gel-kbd">'+esc(slugVal)+'</span> <button type="button" class="gel-btn sm" id="gelChangeSlug" style="margin-left:6px">Ganti sekolah</button></div>':'')
      +'</div></div></div>';
    function doLogin(){
      var e=$('gelErr');if(e)e.textContent='';
      var slug=slugVal||trim($('gelSlug')&&$('gelSlug').value);
      var nisn=trim($('gelNisn').value).replace(/\D/g,'');
      var dob=trim($('gelDob').value);
      if(!/^[a-z0-9-]{3,60}$/i.test(slug)){$('gelErr').textContent='Isi kode sekolah dengan benar (contoh: smp-nusantara).';return;}
      if(nisn.length<4){$('gelErr').textContent='NISN minimal 4 angka. Periksa kembali kartu ujian / bukti siswamu.';return;}
      if(!dob){$('gelErr').textContent='Isi tanggal lahir kamu.';return;}
      var btn=$('gelLoginBtn');btn.disabled=true;btn.textContent='Memeriksa...';
      apiPost('/login',{slug:slug,nisn:nisn,dob:dob}).then(function(j){
        if(j.__status>=400)fail(j);
        siswaSesi={slug:slug.toLowerCase(),nisn:nisn,dob:dob,name:(j.student&&j.student.name)||'Siswa',className:(j.student&&j.student.className)||'',school:(j.school||'')};
        try{localStorage.setItem(LS_SESI,JSON.stringify(siswaSesi));}catch(e){}
        siswaCerts=readCerts(siswaSesi.slug);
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
      pubInfo={school:j.school||siswaSesi.school||'Sekolah',intro:j.intro||'',modules:Array.isArray(j.modules)?j.modules:[]};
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
        if(j.cert){siswaCerts[m.id]=j.cert;writeCerts(siswaSesi.slug);}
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
      +'<div class="gel-note">Verifikasi keaslian: <span class="gel-kbd">guru-smart-ai.web.id/api/lms/cert?code='+esc(cert.code||'')+'</span></div>'
      +'<div class="gel-row" style="justify-content:center;margin-top:8px">'
      +'<button type="button" class="gel-btn pri" id="gelCertPng">Unduh PNG</button>'
      +'<button type="button" class="gel-btn" id="gelCertPrint">Cetak</button>'
      +'</div></div></div>';
    $('gelBackBtn').onclick=function(){curCert=null;siswaRenderHome();};
    var logo=new Image();
    logo.onload=function(){paintCert(logo);};
    logo.onerror=function(){paintCert(null);};
    var logoSrc=(pubInfo&&pubInfo.logo)||'';
    if(logoSrc)logo.src=logoSrc;else paintCert(null);
  }
  function fitText(x,txt,yy,size,weight,style,color,maxW){
    x.font=(style?style+' ':'')+(weight||'700')+' '+size+'px Georgia, "Times New Roman", serif';
    var w=x.measureText(txt).width;
    if(w>maxW){size=Math.max(11,Math.floor(size*maxW/w));x.font=(style?style+' ':'')+(weight||'700')+' '+size+'px Georgia, "Times New Roman", serif';}
    x.fillStyle=color;x.fillText(txt,700,yy);
  }
  /* ===== ornamen sertifikat gaya CETAKAN: bingkai emas, ornamen sudut,
     segel emas berpita, pembatas bermotif, watermark bintang ===== */
  function certDiamond(x,cx,cy,r){x.beginPath();x.moveTo(cx,cy-r);x.lineTo(cx+r,cy);x.lineTo(cx,cy+r);x.lineTo(cx-r,cy);x.closePath();}
  function certStar(x,cx,cy,ro,ri){x.beginPath();for(var i=0;i<10;i++){var a=-Math.PI/2+i*Math.PI/5,r=(i%2)?ri:ro;if(i===0)x.moveTo(cx+r*Math.cos(a),cy+r*Math.sin(a));else x.lineTo(cx+r*Math.cos(a),cy+r*Math.sin(a));}x.closePath();}
  function certRR(x,X,Y,Wd,Ht,R){x.beginPath();x.moveTo(X+R,Y);x.lineTo(X+Wd-R,Y);x.quadraticCurveTo(X+Wd,Y,X+Wd,Y+R);x.lineTo(X+Wd,Y+Ht-R);x.quadraticCurveTo(X+Wd,Y+Ht,X+Wd-R,Y+Ht);x.lineTo(X+R,Y+Ht);x.quadraticCurveTo(X,Y+Ht,X,Y+Ht-R);x.lineTo(X,Y+R);x.quadraticCurveTo(X,Y,X+R,Y);x.closePath();}
  function certCorner(x,sx,sy,dx,dy){
    x.save();x.translate(sx,sy);x.scale(dx,dy);
    x.strokeStyle='#d9a520';x.lineWidth=2.6;
    x.beginPath();x.moveTo(158,6);x.lineTo(50,6);x.quadraticCurveTo(6,6,6,50);x.lineTo(6,158);x.stroke();
    x.strokeStyle='rgba(168,120,8,0.85)';x.lineWidth=1.3;
    x.beginPath();x.moveTo(158,17);x.lineTo(60,17);x.quadraticCurveTo(17,17,17,60);x.lineTo(17,158);x.stroke();
    x.fillStyle='#17335e';certDiamond(x,31,31,9);x.fill();
    x.fillStyle='#d9a520';certDiamond(x,31,31,4.5);x.fill();
    x.fillStyle='#b8860b';
    x.beginPath();x.arc(96,6,3.4,0,Math.PI*2);x.fill();
    x.beginPath();x.arc(6,96,3.4,0,Math.PI*2);x.fill();
    x.restore();
  }
  function certSeal(x,cx,cy,r){
    x.save();
    x.fillStyle='#1d4e89';
    x.beginPath();x.moveTo(cx-r*0.34,cy+r*0.5);x.lineTo(cx-r*0.98,cy+r*1.62);x.lineTo(cx-r*0.42,cy+r*1.34);x.lineTo(cx-r*0.02,cy+r*1.66);x.closePath();x.fill();
    x.beginPath();x.moveTo(cx+r*0.34,cy+r*0.5);x.lineTo(cx+r*0.98,cy+r*1.62);x.lineTo(cx+r*0.42,cy+r*1.34);x.lineTo(cx+r*0.02,cy+r*1.66);x.closePath();x.fill();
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
  function certDivider(x,cy,w){
    x.strokeStyle='#d9a520';x.lineWidth=2;
    x.beginPath();x.moveTo(700-w,cy);x.lineTo(700-30,cy);x.moveTo(700+30,cy);x.lineTo(700+w,cy);x.stroke();
    x.fillStyle='#17335e';certDiamond(x,700,cy,9);x.fill();
    x.fillStyle='#d9a520';certDiamond(x,700-w,cy,5);x.fill();certDiamond(x,700+w,cy,5);x.fill();
  }
  function paintCert(logo){
    var W=1400,H=990;
    var c=document.createElement('canvas');c.width=W*2;c.height=H*2; /* render 2x agar hasil cetakan tajam */
    var x=c.getContext('2d');x.scale(2,2);
    var cert=curCert||{};
    var school=(cert.school||(pubInfo&&pubInfo.school)||'SEKOLAH');
    /* dasar krem bergradasi */
    var bg=x.createLinearGradient(0,0,0,H);
    bg.addColorStop(0,'#fffdf6');bg.addColorStop(0.55,'#fff8e9');bg.addColorStop(1,'#fffdf6');
    x.fillStyle=bg;x.fillRect(0,0,W,H);
    /* motif roset halus menyebar di latar */
    x.strokeStyle='rgba(190,150,60,0.11)';x.fillStyle='rgba(190,150,60,0.08)';x.lineWidth=1;
    for(var py=46;py<H-20;py+=46){
      for(var px=((Math.round(py/46)%2)?23:46);px<W-14;px+=46){
        x.beginPath();x.arc(px,py,7,0,Math.PI*2);x.stroke();
        x.beginPath();x.arc(px,py,2.2,0,Math.PI*2);x.fill();
      }
    }
    /* watermark bintang transparan */
    certStar(x,700,515,215,86);x.fillStyle='rgba(29,78,137,0.05)';x.fill();
    /* bingkai: band navy tebal + garis emas dobel */
    x.fillStyle='#17335e';
    x.fillRect(0,0,W,16);x.fillRect(0,H-16,W,16);x.fillRect(0,0,16,H);x.fillRect(W-16,0,16,H);
    x.strokeStyle='#d9a520';x.lineWidth=2;x.strokeRect(25,25,W-50,H-50);
    x.lineWidth=5;x.strokeRect(37,37,W-74,H-74);
    x.strokeStyle='rgba(168,120,8,0.8)';x.lineWidth=1.4;x.strokeRect(50,50,W-100,H-100);
    /* ornamen empat sudut */
    certCorner(x,62,62,1,1);certCorner(x,W-62,62,-1,1);certCorner(x,62,H-62,1,-1);certCorner(x,W-62,H-62,-1,-1);
    /* isi sertifikat */
    x.textAlign='center';x.textBaseline='middle';
    var cy=150;
    if(logo&&logo.width){try{var lw=logo.width||120,lh=logo.height||120,sc=Math.min(94/lw,94/lh);x.drawImage(logo,700-lw*sc/2,66,lw*sc,lh*sc);cy=Math.max(cy,66+lh*sc+30);}catch(e){}}
    fitText(x,school,cy,42,'900','','#17335e',1080);cy+=56;
    fitText(x,'SERTIFIKAT PENYELESAIAN E-LEARNING',cy,27,'800','','#1d4e89');cy+=32;
    certDivider(x,cy+4,330);cy+=38;
    fitText(x,'Belajar Mandiri \u2014 Materi dan Kuis Daring',cy,17,'500','','#5a6f8b');cy+=56;
    fitText(x,'Diberikan kepada',cy,20,'500','','#5a6f8b');cy+=52;
    fitText(x,siswaSesi?siswaSesi.name:'Siswa',cy,54,'900','italic','#12315c',1150);
    x.strokeStyle='#d9a520';x.lineWidth=2;
    x.beginPath();x.moveTo(470,cy+34);x.quadraticCurveTo(700,cy+52,930,cy+34);x.stroke();
    x.fillStyle='#d9a520';certDiamond(x,470,cy+34,5);x.fill();certDiamond(x,930,cy+34,5);x.fill();cy+=68;
    fitText(x,'telah lulus modul belajar mandiri',cy,19,'500','','#31445e');cy+=54;
    fitText(x,cert.moduleTitle||'-',cy,28,'800','','#1d4e89',1020);cy+=58;
    /* pita nilai bergaya emas */
    var kls=(siswaSesi&&siswaSesi.className)?('   \u2022   Kelas '+siswaSesi.className):'';
    var chipTxt='Nilai '+(cert.score!=null?cert.score:'-')+(cert.total?' dari '+cert.total+' soal benar':'')+kls;
    x.font='700 20px Georgia, "Times New Roman", serif';
    var cw=Math.min(920,Math.max(360,Math.ceil(x.measureText(chipTxt).width)+76));
    var cg=x.createLinearGradient(700-cw/2,0,700+cw/2,0);
    cg.addColorStop(0,'#fdf3d0');cg.addColorStop(0.5,'#fffdf4');cg.addColorStop(1,'#fdf3d0');
    certRR(x,700-cw/2,cy-24,cw,48,24);x.fillStyle=cg;x.fill();
    x.strokeStyle='#d9a520';x.lineWidth=2.5;x.stroke();
    certRR(x,700-cw/2+5,cy-19,cw-10,38,19);x.strokeStyle='rgba(168,120,8,0.5)';x.lineWidth=1;x.stroke();
    x.fillStyle='#17335e';x.font='700 20px Georgia, "Times New Roman", serif';x.fillText(chipTxt,700,cy);
    /* bagian bawah: tanggal (kiri), segel emas berpita (tengah), tanda tangan kepala sekolah (kanan) */
    var lineY=840;
    x.fillStyle='#31445e';x.font='700 20px Georgia, "Times New Roman", serif';
    x.fillText('Tanggal: '+dateID(cert.issuedAt),345,808);
    x.strokeStyle='#9db3cc';x.lineWidth=2;
    x.beginPath();x.moveTo(170,lineY);x.lineTo(520,lineY);x.stroke();
    x.beginPath();x.moveTo(880,lineY);x.lineTo(1230,lineY);x.stroke();
    x.fillStyle='#5a6f8b';x.font='500 16px Georgia, "Times New Roman", serif';
    x.fillText('Tanggal Penerbitan',345,lineY+26);
    x.fillText('Kepala Sekolah',1055,lineY+26);
    certSeal(x,700,806,50);
    fitText(x,cert.code?('Kode verifikasi: '+cert.code+'  |  guru-smart-ai.web.id/api/lms/cert?code='+cert.code):' ',904,16,'500','','#647b95',980);
    x.fillStyle='#8fa2b8';x.font='500 13px Georgia, "Times New Roman", serif';
    x.fillText('Diterbitkan otomatis melalui E-Learning GURU SMART AI',700,926);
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
      +'<div><h1 class="gel-title" style="font-size:22px">E-Learning / LMS</h1><div class="gel-sub">Belajar mandiri siswa: modul materi, kuis pilihan ganda, sertifikat otomatis. <b>Fitur aplikasi</b> &#8212; siswa masuk dengan NISN + tanggal lahir.</div></div>'
      +'<div class="gel-row"><span class="gel-chip '+(guruCfg.enabled?'on':'off')+'" id="gelChip">'+(guruCfg.enabled?'AKTIF':'NONAKTIF')+'</span>'
      +'<button type="button" class="gel-btn sm" id="gelPreview">Lihat sebagai Siswa</button></div></div></div>'

      +'<div class="gel-card"><div class="gel-h">1 &#183; Pengaturan Sekolah &amp; Portal</div>'
      +'<div class="gel-grid">'
      +'<label class="gel-field"><span>Nama sekolah (tampil di portal &amp; sertifikat)</span><input id="gelSchool" value="'+esc(guruCfg.school)+'" placeholder="contoh: SMP Nusantara"/></label>'
      +'<label class="gel-field"><span>Kode sekolah untuk siswa masuk (huruf kecil/angka, tanpa spasi)</span><input id="gelSlug" value="'+esc(guruCfg.slug)+'" placeholder="contoh: smp-nusantara" autocapitalize="off"/></label>'
      +'<label class="gel-field gel-wide"><span>Sambutan untuk siswa (opsional)</span><textarea id="gelIntro" placeholder="Selamat belajar! Kerjakan modul dan kuis, lalu raih sertifikatmu.">'+esc(guruCfg.intro)+'</textarea></label>'
      +'<div class="gel-field"><span>Status E-Learning</span><select id="gelEnabled"><option value="1"'+(guruCfg.enabled?' selected':'')+'>AKTIF &#8212; siswa dapat masuk &amp; belajar</option><option value="0"'+(!guruCfg.enabled?' selected':'')+'>NONAKTIF &#8212; portal ditutup</option></select></div>'
      +'<div class="gel-field"><span>Logo sertifikat (opsional)</span><div class="gel-row">'+(guruCfg.logo?'<img src="'+esc(guruCfg.logo)+'" alt="logo" style="width:46px;height:46px;object-fit:contain;border:1px solid #dbe6f4;border-radius:10px;background:#fff"/>':'')+'<input type="file" id="gelLogoFile" accept="image/*" style="font-size:11.5px"/><button type="button" class="gel-btn sm" id="gelLogoKop">Ambil dari Kop Surat</button>'+(guruCfg.logo?'<button type="button" class="gel-btn sm dgr" id="gelLogoDel">Hapus</button>':'')+'</div></div>'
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
      imageToLogo(f,function(dataUrl){guruCfg.logo=dataUrl;guruDirty=true;writeDraft();guruRender();toast('Logo sertifikat siap.','ok');});
    });
    $('gelLogoKop').onclick=function(){fetchKopLogo(function(dataUrl){
      if(dataUrl){guruCfg.logo=dataUrl;guruDirty=true;writeDraft();guruRender();toast('Logo diambil dari Kop Surat aplikasi.','ok');}
      else toast('Kop surat aplikasi belum memiliki logo. Unggah manual atau isi Kop Surat di Pengaturan.','err');
    });};
    if($('gelLogoDel'))$('gelLogoDel').onclick=function(){guruCfg.logo='';guruDirty=true;writeDraft();guruRender();};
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
    updateStuCount();
    if(!cfgLoaded){cfgLoaded=true;loadConfig({rerender:true});}
  }
  function refreshChips(){
    var chip=$('gelChip');if(!chip)return;
    chip.textContent=guruCfg.enabled?'AKTIF':'NONAKTIF';
    chip.className='gel-chip '+(guruCfg.enabled?'on':'off');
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
      return apiPost('/save',{slug:slug,enabled:guruCfg.enabled?'1':'0',school:school,intro:guruCfg.intro,logo:guruCfg.logo,modules:guruCfg.modules,students:stuList},token);
    }).then(function(j){
      if(j.__status>=400)fail(j);
      guruDirty=false;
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
    getValidToken().then(function(token){
      if(!token)return;
      return apiGet('/config',token).then(function(j){
        if(j.__status>=400)return;
        if(!guruDirty){
          /* belum ada editan lokal -> terima data server apa adanya */
          guruCfg={enabled:!!j.enabled,school:j.school||guruCfg.school,slug:j.slug||guruCfg.slug,intro:j.intro||'',logo:(trim(j.logo)||guruCfg.logo||''),modules:Array.isArray(j.modules)?j.modules:[]};
          stuList=Array.isArray(j.students)?j.students:stuList;
        }else{
          /* ada editan lokal yang belum tersimpan -> JANGAN ditimpa server;
             ambil siswa server hanya bila lokal masih kosong */
          if(!stuList.length&&Array.isArray(j.students))stuList=j.students;
          if((!guruCfg.modules||!guruCfg.modules.length)&&Array.isArray(j.modules)&&j.modules.length)guruCfg.modules=j.modules;
        }
        if(guruCfg.slug){var s=shareUrl();var el=$('gelShareLink');if(el)el.textContent=s;}
        updateStuCount();
        renderResults(j.certs||[],j.attempts||[]);
        if(opts.rerender&&!guruDirty)guruRender();
      }).catch(function(){});
    });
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
        if(s&&s.slug&&s.nisn&&(!presetSlug||String(s.slug)===String(presetSlug).toLowerCase())){siswaSesi=s;siswaCerts=readCerts(s.slug);siswaLoadHome();return;}
      }catch(e){}
      siswaRenderLogin(presetSlug||'');
    }
  }
  /* Dari menu aplikasi: admin/guru -> panel kelola; siswa -> portal */
  window.renderELearning=function(){
    var role=(window.currentUser&&(window.currentUser.role||window.currentUser.user_metadata&&window.currentUser.user_metadata.role))||'guru';
    closeOverlay();
    if(String(role)==='siswa'){openOverlay('siswa');return;}
    guruRender();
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
