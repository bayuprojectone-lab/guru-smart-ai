/* GURU SMART AI — Website Sekolah Otomatis (modul tambahan terpisah)
   Tidak mengganti fungsi inti aplikasi. Draft teks disimpan lokal; foto diproses
   di browser dan disertakan langsung pada website HTML hasil unduhan. */
(function(){
  'use strict';
  if (window.__GS_WEBSITE_SEKOLAH__) return;
  window.__GS_WEBSITE_SEKOLAH__ = true;
  var KEY='gs_website_sekolah_draft_v2';
  /* === SUMBER TAMPILAN TUNGGAL (generator website sekolah) ===
     Semua kode pembentuk tampilan website (defaults, helper, websiteHtml) kini hidup
     di school-site-template.js. File yang sama juga dipakai oleh Panel Admin Website
     (/s/{slug}/admin pada Worker), sehingga "Simpan Perubahan" dari aplikasi maupun
     admin selalu menghasilkan tampilan website sekolah yang SAMA PERSIS. */
  var defaults=null,GS_THEME_PRESETS=null,esc=null,lines=null,safeUrl=null,cleanPublicSchoolData=null,websiteHtml=null;
  function assignTemplate(){
    var T=window.GSSchoolTemplate;if(!T)return false;
    defaults=T.defaults;GS_THEME_PRESETS=T.themePresets;esc=T.esc;lines=T.lines;safeUrl=T.safeUrl;cleanPublicSchoolData=T.cleanPublicSchoolData;websiteHtml=T.websiteHtml;
    return true;
  }
  var __tplReady=(function(){
    if(assignTemplate())return Promise.resolve(true);
    var candidates=['./school-site-template.js?v=gs20261228apblems1','/school-site-template.js?v=gs20261228apblems1','https://guru-smart-ai.web.id/school-site-template.js?v=gs20261228apblems1','https://guru-smart-ai.web.id/api/school-site/template.js?v=gs20261228apblems1'];
    return new Promise(function(resolve,reject){
      var i=0;
      (function next(){
        if(i>=candidates.length){reject(new Error('Gagal memuat school-site-template.js (generator tampilan website sekolah). Periksa koneksi internet atau deploy ulang berkas terbaru.'));return;}
        var s=document.createElement('script');s.src=candidates[i++];s.async=false;
        s.onload=function(){if(assignTemplate())resolve(true);else next();};
        s.onerror=next;
        document.head.appendChild(s);
      })();
    });
  })();
  var SITE_API='https://guru-smart-ai.web.id/api/school-site';
  var savedSlug='';
  var photos={logo:'',hero:'',heroSlides:[],principal:'',gallery:[]};
  var publicSchoolData={students:[],teachers:[],classes:[]};
  var schoolDataSyncTimer=null;
  function readDraft(){try{var raw=JSON.parse(localStorage.getItem(KEY)||'{}');var fields=raw&&raw.fields&&typeof raw.fields==='object'?raw.fields:raw;photos=raw&&raw.photos&&typeof raw.photos==='object'?raw.photos:{logo:'',hero:'',heroSlides:[],principal:'',gallery:[]};photos.heroSlides=Array.isArray(photos.heroSlides)?photos.heroSlides:(photos.hero?[photos.hero]:[]);photos.principal=photos.principal||'';photos.gallery=(photos.gallery||[]).map(function(x,i){return typeof x==='string'?{src:x,description:'Dokumentasi kegiatan sekolah '+(i+1)}:({src:x.src||'',description:x.description||('Dokumentasi kegiatan sekolah '+(i+1))});});return Object.assign({},defaults,fields||{});}catch(e){photos={logo:'',hero:'',heroSlides:[],principal:'',gallery:[]};return Object.assign({},defaults);}}
  function get(id){return document.getElementById(id);}
  function val(id){return get(id)?get(id).value:'';}
  function readForm(){var d={}; Object.keys(defaults).forEach(function(k){var el=get('gws_'+k);d[k]=el?el.value:defaults[k];});return d;}
  /* Token Supabase hanya berlaku ±1 jam. Panel yang dibiarkan terbuka lama sering mengirim
     token kedaluwarsa sehingga Worker menolak publikasi ("Sesi login tidak valid atau
     kedaluwarsa"). Karena itu token diperiksa kedaluwarsanya dan disegarkan lebih dulu. */
  function getValidToken(){if(!(window.sb&&sb.auth&&sb.auth.getSession))return Promise.resolve('');return sb.auth.getSession().then(function(r){var s=r&&r.data&&r.data.session;if(!s||!s.access_token)return '';var msLeft=(s.expires_at||0)*1000-Date.now();if(msLeft>60000)return s.access_token;return refreshSessionToken();}).catch(function(){return '';});}
  function refreshSessionToken(){if(!(window.sb&&sb.auth&&sb.auth.refreshSession))return Promise.resolve('');return sb.auth.refreshSession().then(function(rr){var ns=rr&&rr.data&&rr.data.session;return ns&&ns.access_token?ns.access_token:'';}).catch(function(){return '';});}
  function authToken(){return getValidToken();}
  /* Sesi yang sudah mati di server (refresh token tidak berlaku lagi) harus dibersihkan
     agar aplikasi tidak lagi menganggap pengguna masih login (cache gs_currentUser dan
     token Supabase di localStorage dihapus). Tanpa ini, tampilan tetap "sudah login"
     padahal semua permintaan ke server pasti ditolak. */
  function invalidateBrokenSession(){try{if(window.sb&&sb.auth&&sb.auth.signOut){Promise.resolve(sb.auth.signOut()).catch(function(){});}}catch(_){}
    try{Object.keys(localStorage).forEach(function(k){if(k.indexOf('sb-')===0&&k.indexOf('-auth-token')>-1)localStorage.removeItem(k);});}catch(_){}
    try{localStorage.removeItem('gs_currentUser');}catch(_){}}
  /* Simpan kondisi panel saat ini ke draft lokal agar tidak hilang saat pengguna diminta login ulang. */
  function saveLocalDraftSnapshot(){try{localStorage.setItem(KEY,JSON.stringify(payload()));}catch(_){}}
  var schoolEndpointCheck=null;
  function checkSchoolEndpoint(){if(!schoolEndpointCheck){schoolEndpointCheck=fetch(SITE_API+'/health',{method:'GET',mode:'cors',cache:'no-store'}).then(function(r){return r.text().then(function(raw){var j={};try{j=raw?JSON.parse(raw):{};}catch(e){throw new Error('Worker aktif belum mengenali endpoint /api/school-site/health (HTTP '+r.status+'). Deploy ulang Worker dari folder proyek yang berisi wrangler.toml dan src/index.js.');}if(!r.ok||j.endpoint!=='school-site')throw new Error((j.error||'Endpoint Website Sekolah belum tersedia pada Worker aktif (HTTP '+r.status+'). Deploy ulang Worker dari folder proyek yang benar.'));return j;});}).catch(function(e){schoolEndpointCheck=null;throw e;});}return schoolEndpointCheck;}
  function cloudSend(method,body){return authToken().then(function(token){if(!token){saveLocalDraftSnapshot();invalidateBrokenSession();throw new Error('Sesi login tidak ditemukan atau sudah kedaluwarsa. Draft panel sudah disimpan aman di perangkat ini. Silakan muat ulang halaman (F5), masuk kembali sebagai admin sekolah, lalu ulangi publikasi.');}return checkSchoolEndpoint().then(function(){return fetch(SITE_API,{method:method,mode:'cors',cache:'no-store',headers:{'Content-Type':'application/json','Authorization':'Bearer '+token},body:body?JSON.stringify(body):undefined});}).catch(function(e){throw new Error(e.message||('Server cloud tidak dapat dijangkau. Periksa alamat Worker dan izin CORS. ('+(e&&e.message||'network error')+')'));});}).then(function(r){return r.text().then(function(raw){var j={};try{j=raw?JSON.parse(raw):{};}catch(e){throw new Error('Worker merespons bukan JSON (HTTP '+r.status+'). Pastikan Worker terbaru sudah di-deploy.');}j.__status=r.status;return j;});});}
  function cloudFinish(j){if(j.__status>=400)throw new Error((j.error||'Permintaan ke server gagal. HTTP '+j.__status)+(j.detail?' — '+j.detail:''));return j;}
  function cloudRequest(method,body){return cloudSend(method,body).then(function(j){if(j.__status!==401)return cloudFinish(j);/* Worker menolak token (401): segarkan sesi sekali lalu ulangi permintaan otomatis sebelum meminta login ulang. */return refreshSessionToken().then(function(tk){if(!tk){/* Refresh token juga sudah tidak berlaku: simpan draft, bersihkan sesi rusak, dan pandu login ulang. */saveLocalDraftSnapshot();invalidateBrokenSession();throw new Error('Sesi login telah kedaluwarsa dan tidak dapat diperbarui otomatis. Draft panel sudah disimpan aman di perangkat ini. Silakan muat ulang halaman (F5), masuk kembali, lalu klik Publikasikan lagi.');}return cloudSend(method,body).then(function(j2){if(j2.__status===401){/* Token yang baru saja diperbarui pun ditolak: indikasi konfigurasi Worker tidak cocok dengan proyek Supabase aplikasi. */throw new Error('Sesi sudah diperbarui tetapi server masih menolak (401). Kemungkinan SUPABASE_URL atau SUPABASE_ANON_KEY pada Worker tidak cocok dengan proyek Supabase aplikasi ini. Silakan keluar lalu masuk kembali; jika tetap gagal, periksa variabel lingkungan Worker dan deploy ulang Worker.');}return cloudFinish(j2);});});});}
  function payload(){return {fields:current(),photos:photos,publicData:cleanPublicSchoolData(publicSchoolData)};}
  /* Simpan Perubahan = simpan draft di akun sekolah + LANGSUNG menerbitkan website.
     HTML online dibangun ulang dengan generator tampilan yang sama dengan pratinjau
     panel (school-site-template.js), sehingga tampilan website sekolah tidak pernah
     berbeda dari pratinjau — baik saat menyimpan dari aplikasi maupun dari admin. */
  function saveDraft(){status('Menyimpan perubahan panel...');compressPhotos().then(function(){var data=payload(),slug=val('gws_slug')||data.fields.name;try{localStorage.setItem(KEY,JSON.stringify(data));}catch(e){}return cloudRequest('POST',{slug:slug,payload:data,publish:false});}).then(function(){return publishNow();}).then(function(){status('Perubahan tersimpan & website sekolah sudah diperbarui — tampilan online sama dengan pratinjau panel.');}).catch(function(e){status('Perubahan tersimpan sebagai draft, tetapi website online belum diperbarui: '+e.message);});}
  function loadCloud(){cloudRequest('GET').then(function(r){if(!r.data)return;var d=r.data; savedSlug=d.slug||'';if(d.fields){Object.keys(d.fields).forEach(function(k){var el=get('gws_'+k);if(el)el.value=d.fields[k];});if(get('gws_theme'))get('gws_theme').value=d.fields.theme||defaults.theme;}if(d.photos)photos=d.photos;/* Data lama (mis. dari panel admin versi sebelumnya) bisa menyimpan hero tanpa heroSlides: turunkan agar slideshow tetap sama seperti di aplikasi. */photos.heroSlides=Array.isArray(photos.heroSlides)?photos.heroSlides:(photos.hero?[photos.hero]:[]);if(photos.logo)makeLogoTransparent(photos.logo,function(png){photos.logo=png;updatePreview();});if(d.publicData)publicSchoolData=cleanPublicSchoolData(d.publicData);photos.gallery=(photos.gallery||[]).map(function(x,i){return typeof x==='string'?{src:x,description:'Dokumentasi kegiatan sekolah '+(i+1)}:({src:x.src||'',description:x.description|| ('Dokumentasi kegiatan sekolah '+(i+1))});});renderGalleryEditor();var sl=get('gws_slug');if(sl)sl.value=savedSlug;buildPublicSchoolData().then(function(){return fetchKopSurat(false);}).then(function(){return compressPhotos();}).then(function(){updatePreview();});if(d.is_published){var live='https://guru-smart-ai.web.id/s/'+encodeURIComponent(savedSlug);status('Website sudah online. Slug: '+savedSlug);var a=get('gws_public_link');if(a){a.href=live;a.textContent=savedSlug;a.title='Buka website sekolah';a.style.display='inline-block';}}else{status('Draft website dimuat dari akun sekolah.');}}).catch(function(e){status('Belum tersambung ke penyimpanan cloud: '+e.message);});}
  function safePublicPhoto(row){
    var keys=['photo_url','avatar_url','image_url','foto_siswa','foto','photo','image'];
    for(var i=0;i<keys.length;i++){
      var v=row&&row[keys[i]];
      // Foto tetap berada di Supabase Storage/CDN; Base64 tidak disalin ke website.
      if(typeof v==='string'&&/^https:\/\//i.test(v.trim()))return v.trim();
    }
    return '';
  }
  var gwsAppWaitGiveUp=false;
  /* Halaman builder dapat dirender sebelum app utama menyediakan koneksi data
     (window.sb Supabase / window.DB lokal). Tunggu maksimal 6 detik agar direktori
     guru & peserta didik terisi dari data yang sudah terdaftar di aplikasi, bukan kosong. */
  function waitForAppData(){
    if(window.sb||(window.DB&&typeof window.DB.get==='function')||gwsAppWaitGiveUp)return Promise.resolve();
    return new Promise(function(resolve){
      var tries=0;
      var t=setInterval(function(){
        tries++;
        if(window.sb||(window.DB&&typeof window.DB.get==='function')){clearInterval(t);resolve();}
        else if(tries>=20){clearInterval(t);gwsAppWaitGiveUp=true;resolve();}
      },300);
    });
  }
  /* === Kop surat aplikasi untuk Formulir Pendaftaran (tombol Unduh Formulir PDF) ===
     Kop diambil dari Pengaturan > Kop Surat aplikasi (tabel school_profile akun sekolah):
     logo kiri/kanan + Baris 1A (Dinas/Yayasan), Baris 1B (Kab/Kota), Baris 2 (Nama Sekolah),
     Baris 3 (Alamat/Telp/Email). Kalau kop aplikasi belum diisi, generator template otomatis
     menyusun kop dari identitas website sekolah. Data dik-cache 2 menit agar pratinjau ringan. */
  var kopCache={data:null,ts:0};
  function gwsFixStorageUrl(v){v=String(v||'').trim();if(!v)return '';if(/^https?:\/\//i.test(v)||/^data:image\//i.test(v))return v;if(/["<>\s]/.test(v))return '';var base=String(window.SUPABASE_URL||(window.sb&&window.sb.supabaseUrl)||'').replace(/\/+$/,'');if(!base)return '';return base+'/storage/v1/object/public/'+v.replace(/^\/+/, '');}
  function gwsNormalizeKop(row){
    row=row||{};
    var k={l1:String(row.kop_line1||'').trim(),l1b:String(row.kop_line1b||'').trim(),l2:String(row.kop_line2||'').trim(),l3:String(row.kop_line3||'').trim(),logoLeft:gwsFixStorageUrl(row.logo_left),logoRight:gwsFixStorageUrl(row.logo_right)};
    return (k.l1||k.l2||k.l3||k.logoLeft||k.logoRight)?k:null;
  }
  function fetchKopSurat(force){
    var now=Date.now();
    if(!force&&kopCache.ts&&now-kopCache.ts<120000)return Promise.resolve(kopCache.data);
    return waitForAppData().then(function(){
      /* PENTING: tabel school_profile dipakai BANYAK akun guru (multi-tenant).
         Query "limit=1" TANPA filter bisa mengembalikan baris akun lain sehingga
         kop surat formulir tidak tampil / tampil kop sekolah orang lain. Urutan
         pencarian: (1) baris milik user_id yang sedang login, (2) baris dengan
         nama sekolah yang cocok dengan website, (3) fallback DB lokal aplikasi. */
      var uid=window.currentUser&&window.currentUser.id;
      var db=window.sb;
      function pickRow(rows,nameWanted){
        rows=(rows&&Array.isArray(rows)?rows:[]).filter(function(r){return r&&typeof r==='object';});
        var withKop=rows.filter(function(r){return String(r.kop_line1||'').trim()||String(r.kop_line2||'').trim()||String(r.kop_line3||'').trim()||r.logo_left||r.logo_right;});
        var pool=withKop.length?withKop:rows;
        if(!pool.length)return null;
        if(uid){var own=pool.filter(function(r){return String(r.user_id||r.owner_id||r.account_id||'')===String(uid);});if(own.length)return own[0];}
        if(nameWanted){var nl=String(nameWanted).toLowerCase().replace(/\s+/g,' ').trim();
          var byName=pool.filter(function(r){return String(r.name||r.nama||'').toLowerCase().replace(/\s+/g,' ').trim()===nl;});if(byName.length)return byName[0];}
        return pool[0];
      }
      function qSupabase(){
        if(!db||typeof db.from!=='function')return null;
        var sel='*';
        if(uid){return db.from('school_profile').select(sel).eq('user_id',uid).limit(10).then(function(r){if(r&&r.error)throw r.error;return r&&Array.isArray(r.data)?r.data:[];}).catch(function(){return db.from('school_profile').select(sel).limit(50).then(function(r){return r&&Array.isArray(r.data)?r.data:[];});});}
        return db.from('school_profile').select(sel).limit(50).then(function(r){if(r&&r.error)throw r.error;return r&&Array.isArray(r.data)?r.data:[];});
      }
      var q=qSupabase();
      if(!q&&window.DB&&typeof window.DB.get==='function'){q=Promise.resolve().then(function(){return window.DB.get('school_profile');});}
      if(!q){kopCache={data:null,ts:Date.now()};return Promise.resolve(null);}
      return Promise.resolve(q).catch(function(){return [];}).then(function(rows){
        kopCache={data:gwsNormalizeKop(pickRow(rows,current().name)),ts:Date.now()};
        return kopCache.data;
      });
    });
  }
  function buildPublicSchoolData(){
    return waitForAppData().then(function(){
    // Ambil data terbaru langsung dari Supabase agar cache kosong/lama pada DB.get
    // tidak membuat direktori peserta didik dan guru kosong saat website diterbitkan.
    var uid=window.currentUser&&window.currentUser.id;
    var db=window.sb;
    var requests;
    if(uid&&db&&typeof db.from==='function'){
      // Supabase RLS membatasi baris sesuai akun aktif. Jangan mengunci query
      // ke kolom user_id karena beberapa instalasi lama memakai owner_id/account_id.
      requests=['students','classes','teachers'].map(function(table){
        return db.from(table).select('*').then(function(r){
          if(r&&r.error)throw r.error;
          return r&&Array.isArray(r.data)?r.data:[];
        });
      });
    }else if(window.DB&&typeof window.DB.get==='function'){
      requests=['students','classes','teachers'].map(function(table){return window.DB.get(table);});
    }else{
      return publicSchoolData;
    }
    return Promise.all(requests).then(function(rows){
      var students=Array.isArray(rows[0])?rows[0]:[],classes=Array.isArray(rows[1])?rows[1]:[],teachers=Array.isArray(rows[2])?rows[2]:[];
      var classMap={};classes.forEach(function(c){classMap[String(c.id)]=c.name||c.class_name||c.nama_kelas||'Kelas';});
      /* Hanya data yang diminta sekolah yang dikirim/diterbitkan: siswa = nama, kelas, jenis kelamin, alamat; guru = nama, bidang/mapel, jenis kelamin, alamat.
         NISN & tanggal lahir tidak ikut website — untuk E-Learning (fitur aplikasi), data siswa
         dikirim guru langsung dari panel E-Learning aplikasi (POST /api/lms/save). */
      publicSchoolData={students:students.filter(function(x){return x&&String(x.name||x.nama||'').trim();}).map(function(x){function sv(v){return String(v==null?'':v).trim();}return {name:sv(x.name||x.nama),className:sv(classMap[String(x.class_id)]||x.class_name||x.kelas),gender:sv(x.gender),address:sv(x.address||x.alamat),photo:safePublicPhoto(x)};}),teachers:teachers.map(function(x){function sv(v){return String(v==null?'':v).trim();}return {name:sv(x&&(x.name||x.nama)),subject:sv(x&&(x.subject||x.mapel)),gender:sv(x&&x.gender),address:sv(x&&(x.address||x.alamat)),photo:safePublicPhoto(x)};}).filter(function(x){return x.name;}),classes:classes.map(function(x){return {name:String(x.name||x.class_name||x.nama_kelas||'').trim()};}).filter(function(x){return x.name;})};
      return publicSchoolData;
    }).catch(function(){return publicSchoolData;});
    });
  }
  function scheduleSchoolDataSync(){
    if(schoolDataSyncTimer)clearTimeout(schoolDataSyncTimer);
    schoolDataSyncTimer=setTimeout(function(){
      if(!savedSlug||!get('gws_status'))return;
      buildPublicSchoolData().then(function(){return fetchKopSurat(true);}).then(function(){var d=current(),slug=savedSlug,html=websiteHtml(d,photos,slug,publicSchoolData,kopCache.data);return cloudRequest('POST',{slug:slug,payload:payload(),html:html,publish:true});}).then(function(){status('Data siswa/guru/kelas tersinkron otomatis ke website.');}).catch(function(e){console.warn('Sinkronisasi website sekolah:',e);});
    },1800);
  }
  function installSchoolDataAutoSync(){
    var db=window.DB;if(!db||db.__gwsAutoSync)return;db.__gwsAutoSync=true;
    ['insert','update','delete','delRow'].forEach(function(method){if(typeof db[method]!=='function')return;var original=db[method];db[method]=function(table){var args=arguments,result=original.apply(this,args);if(['students','classes','teachers'].indexOf(String(table))!==-1){Promise.resolve(result).then(function(){scheduleSchoolDataSync();});}return result;};});
  }
  /* Satu alur terbit untuk tombol "Publikasikan" dan untuk "Simpan Perubahan". */
  /* === Overlay progres publikasi: loading 1-100% dengan label tahapan === */
  var gwsPubOv=null,gwsPubBar=null,gwsPubPctEl=null,gwsPubStepEl=null,gwsPubPctVal=0,gwsPubTarget=0,gwsPubTick=null,gwsPubHideT=null;
  function gwsPubEnsure(){
    if(gwsPubHideT){clearTimeout(gwsPubHideT);gwsPubHideT=null;}
    if(gwsPubOv&&gwsPubOv.isConnected)return;
    gwsPubOv=document.createElement('div');
    gwsPubOv.setAttribute('role','progressbar');gwsPubOv.setAttribute('aria-valuemin','0');gwsPubOv.setAttribute('aria-valuemax','100');gwsPubOv.setAttribute('aria-valuenow','1');
    gwsPubOv.style.cssText='position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;background:rgba(8,20,40,.55);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);padding:18px';
    var card=document.createElement('div');
    card.style.cssText='width:min(430px,94vw);background:#fff;border-radius:20px;box-shadow:0 30px 80px rgba(10,30,70,.35);padding:26px 26px 22px;font-family:inherit;color:#172b49;text-align:center';
    card.innerHTML='<div style="font-size:12px;font-weight:800;letter-spacing:1.6px;color:#125b91;text-transform:uppercase">Publikasi Website Sekolah</div>'
      +'<h3 style="margin:8px 0 4px;font-size:20px;font-weight:900;color:#12315c">Menerbitkan Website&hellip;</h3>'
      +'<div class="gws-pub-step" style="min-height:20px;font-size:13px;color:#5a6f8b;margin-bottom:14px">Menyiapkan&hellip;</div>'
      +'<div style="height:14px;border-radius:999px;background:#e8eff7;overflow:hidden;box-shadow:inset 0 1px 3px rgba(20,60,110,.12)">'
      +'<div class="gws-pub-bar" style="height:100%;width:1%;border-radius:999px;background:linear-gradient(110deg,#0872b9,#31a4df);transition:width .25s ease"></div></div>'
      +'<div class="gws-pub-pct" style="margin-top:9px;font-size:15px;font-weight:900;color:#0b5e93">1%</div>';
    gwsPubOv.appendChild(card);document.body.appendChild(gwsPubOv);
    gwsPubBar=card.querySelector('.gws-pub-bar');gwsPubPctEl=card.querySelector('.gws-pub-pct');gwsPubStepEl=card.querySelector('.gws-pub-step');
    gwsPubPctVal=1;gwsPubTarget=6;
    if(gwsPubTick)clearInterval(gwsPubTick);
    gwsPubTick=setInterval(function(){
      if(gwsPubTarget>=100){if(gwsPubPctVal<100){gwsPubPctVal=Math.min(100,gwsPubPctVal+2);gwsPubRender();}else if(gwsPubTick){clearInterval(gwsPubTick);gwsPubTick=null;}return;}
      if(gwsPubPctVal<gwsPubTarget){gwsPubPctVal=Math.min(gwsPubTarget,gwsPubPctVal+Math.max(.4,(gwsPubTarget-gwsPubPctVal)*.18));gwsPubRender();}
    },120);
  }
  function gwsPubRender(){var v=Math.max(1,Math.min(100,Math.round(gwsPubPctVal)));if(gwsPubBar)gwsPubBar.style.width=v+'%';if(gwsPubPctEl)gwsPubPctEl.textContent=v+'%';if(gwsPubOv)gwsPubOv.setAttribute('aria-valuenow',String(v));}
  function gwsPubSet(pct,label){gwsPubEnsure();gwsPubTarget=Math.max(gwsPubTarget,Math.min(100,pct));if(gwsPubStepEl&&label)gwsPubStepEl.textContent=label;gwsPubRender();}
  function gwsPubDone(msg){gwsPubEnsure();gwsPubTarget=100;gwsPubPctVal=Math.max(gwsPubPctVal,93);if(gwsPubStepEl&&msg)gwsPubStepEl.textContent=msg;if(gwsPubPctEl)gwsPubPctEl.textContent='100%';if(gwsPubBar)gwsPubBar.style.width='100%';if(gwsPubOv)gwsPubOv.setAttribute('aria-valuenow','100');if(gwsPubHideT)clearTimeout(gwsPubHideT);gwsPubHideT=setTimeout(gwsPubHide,1200);}
  function gwsPubHide(){if(gwsPubTick){clearInterval(gwsPubTick);gwsPubTick=null;}if(gwsPubOv&&gwsPubOv.parentNode)gwsPubOv.parentNode.removeChild(gwsPubOv);gwsPubOv=null;gwsPubBar=null;gwsPubPctEl=null;gwsPubStepEl=null;gwsPubPctVal=0;gwsPubTarget=0;}
  function publishNow(){
    var d=current(),slug=val('gws_slug')||d.name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
    var btn=get('gws_publish');
    if(btn){try{btn.disabled=true;btn.setAttribute('data-gws-old',btn.textContent);btn.textContent='⏳ Menerbitkan…';}catch(eB){}}
    gwsPubSet(4,'Menyiapkan data website…');
    status('Mengambil data siswa, guru, dan kelas...');
    return buildPublicSchoolData().then(function(){gwsPubSet(26,'Data peserta didik, guru & kelas siap');return fetchKopSurat(true);})
      .then(function(){gwsPubSet(40,'Kop surat aplikasi siap dipakai');return compressPhotos();})
      .then(function(info){gwsPubSet(58,'Mengoptimalkan foto (HD, tidak blur)…');var compact=info&&info.count&&info.after<info.before*.97;
        gwsPubSet(72,'Menyusun halaman website (pratinjau = online)…');
        var html=websiteHtml(d,photos,slug,publicSchoolData,kopCache.data);
        status('Sedang menerbitkan website'+(compact?' (foto dikompres otomatis: '+gwsMb(info.before)+' MB → '+gwsMb(info.after)+' MB)':'')+'...');
        gwsPubSet(82,'Mengunggah ke server penyimpanan…');
        return cloudRequest('POST',{slug:slug,payload:payload(),html:html,publish:true}).catch(function(e){var m=String(e&&e.message||e);if(/terlalu besar|too large|payload/i.test(m))throw new Error('Konten masih melebihi batas penyimpanan (±12 MB) setelah kompresi otomatis ('+gwsMb(gwsContentBytes())+' MB). Hapus beberapa foto galeri atau foto slideshow, lalu simpan lagi.');throw e;});
      }).then(function(r){
        gwsPubDone('Selesai! Website berhasil diterbitkan (100%).');
        savedSlug=r.slug;if(get('gws_slug'))get('gws_slug').value=r.slug;var link='https://guru-smart-ai.web.id/s/'+encodeURIComponent(r.slug);status('Website sekolah berhasil diperbarui. Slug: '+r.slug+' — tampilan online sama dengan pratinjau panel.');var a=get('gws_public_link');if(a){a.href=link;a.textContent=r.slug;a.title='Buka Website Sekolah';a.style.display='inline-block';}updatePreview();return r;
      }).catch(function(e){gwsPubHide();throw e;})
      .then(function(res){if(btn){try{btn.disabled=false;if(btn.getAttribute('data-gws-old'))btn.textContent=btn.getAttribute('data-gws-old');}catch(eB2){}}return res;},
        function(err){if(btn){try{btn.disabled=false;if(btn.getAttribute('data-gws-old'))btn.textContent=btn.getAttribute('data-gws-old');}catch(eB3){}}throw err;});
  }
  function publish(){publishNow().catch(function(e){status('Publikasi gagal: '+e.message);});}
  function status(s){var n=get('gws_status');if(n)n.textContent=s;}
  function imageRead(file,cb){if(!file)return;if(!/^image\//.test(file.type)){status('Pilih file gambar.');return;}if(file.size>8*1024*1024){status('Ukuran setiap foto maksimal 8 MB.');return;}var r=new FileReader();r.onload=function(){var im=new Image();im.onload=function(){var max=1920,ow=im.naturalWidth||im.width,oh=im.naturalHeight||im.height,scale=Math.min(1,max/Math.max(ow,oh)),w=Math.max(1,Math.round(ow*scale)),h=Math.max(1,Math.round(oh*scale));var out=gwsDrawScaled(im,w,h).toDataURL('image/webp',.9);gwsBestSrc[gwsFp(out)]=out;cb(out);};im.onerror=function(){cb(String(r.result));};im.src=String(r.result);};r.onerror=function(){status('Foto gagal dibaca.');};r.readAsDataURL(file);}
  // Menghapus piksel latar putih/abu sangat muda pada berkas logo asli.
  // Tidak menggambar ulang atau mengganti bentuk/warna lambang.
  function makeLogoTransparent(src,cb){var im=new Image();im.onload=function(){var c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;var x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);var id=x.getImageData(0,0,c.width,c.height),a=id.data,w=c.width,h=c.height,n=w*h,seen=new Uint8Array(n),queue=new Uint32Array(n),head=0,tail=0;function pale(k){var q=k*4,r=a[q],g=a[q+1],b=a[q+2];return Math.min(r,g,b)>218&&Math.max(r,g,b)-Math.min(r,g,b)<34;}function seed(k){if(!seen[k]&&pale(k)){seen[k]=1;queue[tail++]=k;}}for(var xx=0;xx<w;xx++){seed(xx);seed((h-1)*w+xx);}for(var yy=0;yy<h;yy++){seed(yy*w);seed(yy*w+w-1);}while(head<tail){var k=queue[head++],px=k%w,py=(k/w)|0;a[k*4+3]=0;if(px>0)seed(k-1);if(px+1<w)seed(k+1);if(py>0)seed(k-w);if(py+1<h)seed(k+w);}x.putImageData(id,0,0);var png=c.toDataURL('image/png');gwsBestSrc[gwsFp(png)]=png;cb(png);};im.onerror=function(){cb(src);};im.src=src;}
  /* === Kualitas foto (perbaikan foto blur/pecah):
     - gwsBestSrc menyimpan SUMBER TERBAIK (paling tajam) yang pernah diketahui panel untuk
       setiap foto, dicocokkan lewat sidik lambang data URI. Simpan ulang TIDAK lagi
       mengompres ulang foto yang sudah terkompres (dulu: tiap simpan makin blur). Foto
       lama dari cloud tetap memakai versi tersimpan; begitu foto diunggah ulang, versi
       aslinya yang dijadikan sumber kompresi.
     - gwsDrawScaled menurunkan resolusi bertahap (setengah ukuran berulang) dengan
       interpolasi kualitas tinggi agar hasil tidak pecah/bergerigi walau pengecilan besar. === */
  var gwsBestSrc={};
  function gwsFp(s){return s.length+'|'+s.slice(-64);}
  function gwsDrawScaled(im,w,h){var cw=im.naturalWidth||im.width,ch=im.naturalHeight||im.height,cur=im,tw,th,t,tx;while(cw>w*2||ch>h*2){tw=Math.max(w,Math.floor(cw/2));th=Math.max(h,Math.floor(ch/2));t=document.createElement('canvas');t.width=tw;t.height=th;tx=t.getContext('2d');tx.imageSmoothingEnabled=true;try{tx.imageSmoothingQuality='high';}catch(e){}tx.drawImage(cur,0,0,tw,th);cur=t;cw=tw;ch=th;}var c=document.createElement('canvas');c.width=w;c.height=h;var x=c.getContext('2d');x.imageSmoothingEnabled=true;try{x.imageSmoothingQuality='high';}catch(e){}x.drawImage(cur,0,0,w,h);return c;}
  /* === Kualitas foto HD (perbaikan foto blur/pecah tahap 2):
     Data website (site_json) kini juga disimpan TERPOTONG per 90 KB pada tabel
     school_site_json_parts di Worker — sama seperti HTML publik (school_site_html_parts).
     Akibatnya batas 2 MB per baris D1 tidak lagi memaksa semua foto dijadikan satu
     muatan kecil: foto yang diunggah TIDAK dikecilkan lagi (tetap HD, tajam, tidak
     pecah). Kompresi otomatis tetap ada hanya sebagai pengaman dengan lantai
     kualitas jauh lebih tinggi dari sebelumnya. === */
  var GWS_CONTENT_BUDGET=12*1024*1024;
  var gwsPhotoCache={};
  function gwsWebpSupported(){try{var c=document.createElement('canvas');c.width=1;c.height=1;return c.toDataURL('image/webp').indexOf('data:image/webp')===0;}catch(e){return false;}}
  function compressDataUri(src,maxW,quality,keepPng){
    if(typeof src!=='string'||src.slice(0,5)!=='data:')return Promise.resolve(src);
    var key=maxW+'|'+quality+'|'+(keepPng?1:0)+'|'+src.length+'|'+src.slice(0,24)+'|'+src.slice(-24);
    if(gwsPhotoCache[key])return Promise.resolve(gwsPhotoCache[key]);
    return new Promise(function(resolve){
      var im=new Image();
      im.onload=function(){
        try{
          var w=im.naturalWidth||im.width,h=im.naturalHeight||im.height;
          if(!w||!h){resolve(src);return;}
          var scale=Math.min(1,maxW/Math.max(w,h));
          /* Foto yang sudah cukup kecil (tidak perlu dikecilkan) dan berukuran wajar
             DIPERTAHANKAN APA ADANYA — tidak di-encode ulang. Encode ulang berulang
             adalah penyebab foto makin blur setiap kali simpan. Logo PNG juga aman:
             transparansi tidak pernah rusak karena tidak digambar ulang. */
          if(scale>=1&&src.length<1400000){gwsPhotoCache[key]=src;resolve(src);return;}
          var c=gwsDrawScaled(im,Math.max(1,Math.round(w*scale)),Math.max(1,Math.round(h*scale)));
          var type=keepPng?'image/png':(gwsWebpSupported()?'image/webp':'image/jpeg');
          var out=c.toDataURL(type,quality);
          var best=gwsBestSrc[gwsFp(src)];
          gwsBestSrc[gwsFp(out)]=best||src;
          if(out.length>=src.length)out=src;
          gwsPhotoCache[key]=out;resolve(out);
        }catch(e){resolve(src);}
      };
      im.onerror=function(){resolve(src);};
      im.src=src;
    });
  }
  function gwsPhotoItems(){
    var arr=[];
    if(photos.logo)arr.push({set:function(v){photos.logo=v;},src:photos.logo,maxW:480,q:.9,png:true});
    if(photos.hero)arr.push({set:function(v){photos.hero=v;},src:photos.hero,maxW:1920,q:.88,big:true});
    (photos.heroSlides||[]).forEach(function(s,i){if(s)arr.push({set:function(v){photos.heroSlides[i]=v;},src:s,maxW:1920,q:.88,big:true});});
    if(photos.principal)arr.push({set:function(v){photos.principal=v;},src:photos.principal,maxW:1280,q:.86,big:true});
    (photos.gallery||[]).forEach(function(g,i){if(g&&g.src)arr.push({set:function(v){photos.gallery[i].src=v;},src:g.src,maxW:1600,q:.86});});
    return arr.filter(function(x){return typeof x.src==='string'&&x.src.slice(0,5)==='data:'&&x.src.length>40*1024;});
  }
  function gwsContentBytes(){try{return JSON.stringify(payload()).length;}catch(e){return 0;}}
  function gwsPhotoBytes(){var t=0;(function walk(o){if(!o||typeof o!=='object')return;Object.keys(o).forEach(function(k){var v=o[k];if(typeof v==='string'){if(v.slice(0,5)==='data:')t+=v.length;}else if(v&&typeof v==='object'){walk(v);}});})(photos);return t;}
  function gwsMb(n){return Math.round(n/10485.76)/100;}
  function compressPhotos(){
    var items=gwsPhotoItems();
    var before=gwsContentBytes();
    if(!items.length)return Promise.resolve({count:0,before:before,after:before});
    var round=0;
    function oneRun(ms,qs){
      return Promise.all(items.map(function(it){
        return compressDataUri(gwsBestSrc[gwsFp(it.src)]||it.src,Math.max(it.png?400:(it.big?1100:880),Math.round(it.maxW*ms)),Math.max(.72,Math.round(it.q*qs*100)/100),it.png).then(function(out){it.out=out;});
      }));
    }
    /* Ukuran payload SETELAH hasil ronde ini diterapkan (dulu diukur SEBELUM diterapkan,
       sehingga kompresi selalu berjalan sampai ronde terakhir dan semua foto terdorong
       ke lantai kualitas terendah — penyebab foto blur dan pecah). */
    function projected(){
      var t=gwsContentBytes();
      items.forEach(function(it){if(it.out&&typeof it.out==='string')t+=it.out.length-it.src.length;});
      return t;
    }
    function finish(){
      items.forEach(function(it){if(it.out)it.set(it.out);});
      var after=gwsContentBytes();
      return Promise.resolve({count:items.length,before:before,after:after});
    }
    function loop(){
      return oneRun(Math.pow(.8,round),Math.pow(.85,round)).then(function(){
        if(projected()<=GWS_CONTENT_BUDGET||round>=5)return finish();
        round++;return loop();
      });
    }
    return loop();
  }
  function render(){
    return __tplReady.then(function(){renderPanel();}).catch(function(e){
      var c=get('content');
      if(c)c.innerHTML='<div style="max-width:760px;margin:40px auto;padding:22px;border:1px solid #fecaca;background:#fef2f2;border-radius:16px;color:#b91c1c;font:600 15px system-ui">Panel website sekolah gagal dimuat: '+String(e&&e.message||e)+'<br><small>Muat ulang halaman (F5) lalu coba lagi.</small></div>';
      throw e;
    });
  }
  function renderPanel(){
    installSchoolDataAutoSync();
    buildPublicSchoolData().then(function(){updatePreview();});
    var c=get('content');if(!c)return;
    var d=readDraft();
    var fields=[['name','Nama Sekolah'],['tagline','Slogan / Tagline'],['npsn','NPSN'],['level','Jenjang Pendidikan'],['address','Alamat Sekolah'],['phone','Nomor Telepon / WhatsApp'],['email','Email Sekolah'],['principal','Nama Kepala Sekolah'],['about','Profil / Sejarah Sekolah'],['vision','Visi Sekolah'],['mission','Misi Sekolah (satu poin per baris)'],['programs','Program Unggulan (satu program per baris)'],['news','Berita / Pengumuman (satu berita per baris)'],['welcome','Sambutan Kepala Sekolah'],['facilities','Fasilitas Sekolah (satu fasilitas per baris)'],['extracurricular','Ekstrakurikuler (satu kegiatan per baris)'],['achievements','Prestasi Sekolah (satu prestasi per baris)'],['agenda','Agenda Sekolah (satu agenda per baris)'],['academicCalendar','Kalender Akademik (satu kegiatan per baris)'],['schoolRules','Tata Tertib Sekolah (satu aturan per baris)'],['libraryInfo','Informasi Perpustakaan (satu layanan per baris)'],['studentServices','Layanan Peserta Didik (satu layanan per baris)'],['parentServices','Layanan Orang Tua / Wali (satu layanan per baris)'],['digitalServices','Layanan Digital & Administrasi (satu layanan per baris)'],['ppdb','Pengantar / Informasi PPDB'],['ppdbYear','Tahun Pelajaran PPDB'],['ppdbStartDate','Tanggal Mulai Pendaftaran'],['ppdbEndDate','Tanggal Akhir Pendaftaran'],['ppdbAnnouncementDate','Tanggal Pengumuman'],['ppdbQuota','Kuota Penerimaan'],['ppdbCost','Biaya Pendaftaran'],['ppdbMethod','Cara Pendaftaran'],['ppdbPathways','Jalur Pendaftaran'],['ppdbAge','Ketentuan Usia Calon Peserta Didik'],['ppdbNote','Catatan / Ketentuan PPDB'],['ppdbRequirements','Persyaratan (satu dokumen per baris)'],['ppdbSteps','Alur Pendaftaran (satu langkah per baris)'],['ppdbContact','Kontak Panitia PPDB'],['ppdbLink','Link Formulir Pendaftaran'],['students','Jumlah Peserta Didik'],['teachers','Jumlah Guru / Tenaga Pendidik'],['classrooms','Jumlah Ruang Kelas'],['established','Tahun Berdiri'],['map','Link Google Maps'],['navLabels','Nama Menu Navigasi (satu menu per baris, urut sesuai menu)'],['heroCaptions','Deskripsi Slide Foto Utama (satu baris per slide, urut sesuai unggahan)'],['topTags','Top Tags / Label Populer (satu tag per baris)'],['tickerTitle','Judul Bar Berita Terbaru'],['featureCategory','Label kategori pada foto berita utama'],['sidebarTabs','Tab sidebar (Terbaru, Populer, Trending; satu per baris)'],['sidebarCategory','Label kategori berita sidebar'],['footerText','Deskripsi Footer Website'],['facebook','Link Facebook'],['instagram','Link Instagram'],['youtube','Link YouTube']];
    var controls=fields.map(function(f){var multi=['about','vision','mission','programs','news','welcome','facilities','extracurricular','achievements','agenda','academicCalendar','schoolRules','libraryInfo','studentServices','parentServices','digitalServices','ppdb','ppdbRequirements','ppdbSteps','ppdbContact','ppdbPathways','ppdbNote','navLabels','topTags','sidebarTabs','heroCaptions'].indexOf(f[0])>=0;return '<label class="gws-field"><span>'+f[1]+'</span>'+(multi?'<textarea id="gws_'+f[0]+'" rows="'+(f[0]==='about'||f[0]==='news'?3:4)+'">'+esc(d[f[0]])+'</textarea>':'<input id="gws_'+f[0]+'" value="'+esc(d[f[0]])+'" '+(f[0]==='email'?'type="email"':(['ppdbStartDate','ppdbEndDate','ppdbAnnouncementDate'].indexOf(f[0])>=0?'type="date"':''))+'>')+'</label>';}).join('');
    var paletteHtml=GS_THEME_PRESETS.map(function(x,i){return '<button type="button" class="gws-swatch" data-i="'+i+'" title="'+x[0]+'" aria-label="Palet '+x[0]+'" style="background:linear-gradient(135deg,'+x[1]+' 0 55%,'+x[2]+' 55% 85%,'+x[3]+' 85% 100%)"></button>';}).join('');
    c.innerHTML='<div class="gws-shell"><style>.gws-shell{width:calc(100% - 32px)!important;max-width:1180px!important;margin:18px auto!important;color:#172b49;padding:12px!important;background-image:radial-gradient(circle at 1px 1px,rgba(32,104,166,.055) 1px,transparent 0);background-size:22px 22px} .gws-head{position:relative;overflow:hidden;padding:16px 20px!important;border-radius:14px!important;color:white;background:linear-gradient(118deg,#09264b 0%,#145b91 56%,#237bb5 100%);box-shadow:0 20px 48px #123e672b;border:1px solid #ffffff35} .gws-head:before{content:"";position:absolute;inset:0;pointer-events:none;opacity:.22;background:repeating-linear-gradient(135deg,transparent 0 18px,#c9e7ff 19px 20px,transparent 21px 38px),radial-gradient(circle at 88% 22%,#b9e7ff 0 3px,transparent 4px);mask-image:linear-gradient(90deg,transparent,#000)} .gws-head>*{position:relative}.gws-head h2{letter-spacing:-.7px;text-shadow:0 2px 12px #001a3a55}.gws-head p{max-width:900px;line-height:1.7} .gws-layout{align-items:start} .gws-panel{border:1px solid #dbe7f3;border-radius:20px;box-shadow:0 12px 32px #153b6110} .gws-panel h3{display:flex;align-items:center;gap:9px;padding-bottom:12px;border-bottom:1px solid #e8eff7} .gws-field input,.gws-field textarea,.gws-field select{border-color:#d5e2f0;background:linear-gradient(180deg,#fff,#f8fbff);border-radius:11px} .gws-btn{transition:transform .18s,box-shadow .18s,background .18s;border:1px solid #d9e5f1} .gws-btn:hover{transform:translateY(-1px);box-shadow:0 7px 16px #173b6120} .gws-btn.primary{background:linear-gradient(110deg,#1264a4,#218bd0);border-color:#218bd0} .gws-btn.dark{background:linear-gradient(110deg,#102b4d,#1d4770)} .gws-preview{box-shadow:inset 0 0 0 5px #f4f8fc} .gws-admin-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin:16px 0} .gws-stat{background:linear-gradient(145deg,#fff,#f2f8ff);border:1px solid #dce9f6;border-radius:15px;padding:14px 16px;box-shadow:0 7px 20px #163d650b} .gws-stat b{display:block;color:#125b91;font-size:22px;line-height:1.2}.gws-stat span{display:block;color:#647b95;font-size:11px;font-weight:800;letter-spacing:.7px;text-transform:uppercase;margin-top:5px} @media(max-width:650px){.gws-admin-stats{grid-template-columns:repeat(2,minmax(0,1fr))}}.gws-head h2{font-size:clamp(24px,3vw,34px);font-weight:900;margin:8px 0}.gws-head>div:first-child{font-size:10px!important;letter-spacing:1.2px!important;line-height:1.35!important}.gws-head h2{font-size:clamp(22px,2.1vw,30px)!important;line-height:1.18!important;margin:8px 0 7px!important;letter-spacing:-.5px!important}.gws-head p{font-size:12px!important;line-height:1.5!important;max-width:850px!important;margin:0 0 10px!important}.gws-head>div:last-child{gap:6px!important}.gws-head>div:last-child span{font-size:10px!important;line-height:1.25!important;font-weight:750!important;padding:6px 9px!important;border-radius:8px!important;background:#ffffff16;border:1px solid #ffffff30}@media(max-width:650px){.gws-head h2{font-size:21px!important;line-height:1.2!important}.gws-head>div:first-child{font-size:10px!important}.gws-head p{font-size:12px!important;line-height:1.5!important}}.gws-head p{color:#dbeafe}.gws-layout{display:grid;grid-template-columns:minmax(0,1fr) minmax(320px,.9fr);gap:18px;margin-top:18px}.gws-panel{background:white;border:1px solid #e5eaf2;border-radius:20px;padding:20px;box-shadow:0 8px 25px #0f172a0a;min-width:0}.gws-panel h3{font-size:18px;font-weight:800;margin:0 0 14px;color:#173b68}.gws-fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.gws-field{display:flex;flex-direction:column;gap:6px;font-size:13px;font-weight:700;color:#475569}.gws-field input,.gws-field textarea,.gws-field select{width:100%;border:1px solid #d8e1ed;border-radius:10px;padding:10px 12px;font:inherit;font-weight:400;color:#172554;background:#fbfdff;outline:none}.gws-field input:focus,.gws-field textarea:focus{border-color:#3984d6;box-shadow:0 0 0 3px #3984d620}.gws-field textarea{resize:vertical}.gws-wide{grid-column:1/-1}.gws-upload{border:1px dashed #9db4d0;border-radius:13px;padding:12px;background:#f8fbff}.gws-upload input{font-size:12px;max-width:100%}.gws-actions{display:flex;gap:9px;flex-wrap:wrap;margin-top:16px}.gws-btn{border:0;border-radius:10px;padding:11px 15px;font-weight:800;cursor:pointer;background:#eaf1fa;color:#173b68}.gws-btn.primary{background:linear-gradient(110deg,#1764a5,#2d83ca);color:white}.gws-btn.dark{background:#122b4c;color:white}.gws-preview{width:100%;height:720px;border:1px solid #dce5f0;border-radius:14px;background:white}.gws-note{font-size:12px;color:#64748b;margin-top:9px}.gws-status{font-size:13px;color:#16734b;margin-top:10px;min-height:20px}@media(max-width:950px){.gws-layout{grid-template-columns:1fr}.gws-preview{height:620px}}@media(max-width:560px){.gws-fields{grid-template-columns:1fr}.gws-head{padding:21px}.gws-panel{padding:14px}.gws-wide{grid-column:auto}}.gws-shell{padding:16px 12px 30px;border-radius:28px;background:radial-gradient(ellipse at 8% 0%,#dbeafe 0,transparent 36%),radial-gradient(ellipse at 95% 20%,#bfdbfe 0,transparent 30%),linear-gradient(135deg,#edf5ff,#e8f0fa 58%,#f8fbff);border:1px solid #ffffffb8;box-shadow:0 24px 70px #0b2d5018}.gws-head{background:linear-gradient(120deg,rgba(5,26,57,.96),rgba(15,83,135,.9) 58%,rgba(38,137,190,.86));border:1px solid #ffffff65;border-radius:26px;box-shadow:0 24px 55px #0a31552c,inset 0 1px 0 #ffffff40;backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px)}.gws-admin-stats{gap:14px}.gws-stat{background:rgba(255,255,255,.64);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);border:1px solid #ffffffd9;border-radius:19px;box-shadow:0 14px 32px #173d6512,inset 0 1px 0 #fff}.gws-stat b{font-size:25px;color:#0877b8}.gws-panel{background:rgba(255,255,255,.68);backdrop-filter:blur(22px);-webkit-backdrop-filter:blur(22px);border:1px solid #ffffffdc;border-radius:24px;box-shadow:0 18px 48px #153b6118,inset 0 1px 0 #fff}.gws-field input,.gws-field textarea,.gws-field select{background:rgba(255,255,255,.82);border:1px solid #cbdff2;border-radius:13px;box-shadow:inset 0 1px 3px #1c4c7510}.gws-field input:focus,.gws-field textarea:focus{border-color:#38a1df;box-shadow:0 0 0 4px #38a1df22,0 8px 20px #1c4c7510}.gws-upload{background:rgba(239,247,255,.76);border:1px dashed #80add2;border-radius:16px}.gws-btn{border:1px solid #ffffffa8;border-radius:13px;box-shadow:0 7px 18px #143b6112;transition:transform .2s,box-shadow .2s}.gws-btn:hover{transform:translateY(-2px);box-shadow:0 12px 24px #143b6120}.gws-btn.primary{background:linear-gradient(115deg,#0872b9,#31a4df);box-shadow:0 9px 22px #0872b933}.gws-btn.dark{background:linear-gradient(115deg,#09284b,#1b5684)}.gws-preview{border:1px solid #fff;border-radius:18px;box-shadow:0 12px 35px #143b6118,inset 0 0 0 5px #f4f8fc}@media(max-width:650px){.gws-shell{padding:8px}.gws-head{border-radius:20px}.gws-panel{border-radius:18px}}.gws-layout{display:grid!important;grid-template-columns:minmax(460px,1.12fr) minmax(420px,.88fr)!important;gap:22px!important;align-items:start!important}.gws-layout>.gws-panel{min-width:0}.gws-layout>.gws-panel:last-child{position:sticky!important;top:12px!important;align-self:start!important;max-height:calc(100vh - 24px)!important;overflow-y:auto!important;overscroll-behavior:contain!important;z-index:20!important}.gws-layout>.gws-panel:last-child h3{position:sticky;top:-1px;z-index:2;background:rgba(255,255,255,.96);padding-top:4px}.gws-preview{display:block!important;width:100%!important;height:calc(100vh - 150px)!important;min-height:620px!important;max-height:860px!important;aspect-ratio:auto!important;background:#fff}@media(max-width:950px){.gws-layout>.gws-panel:last-child{position:relative!important;top:auto!important;max-height:none!important;overflow:visible!important}.gws-preview{height:78vh!important;min-height:520px!important;max-height:760px!important}}.gws-fields{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:15px!important}.gws-field{min-width:0!important;gap:8px!important;line-height:1.45!important;font-size:13px!important}.gws-field input:not([type=color]):not([type=file]),.gws-field select{box-sizing:border-box!important;width:100%!important;min-height:44px!important;padding:11px 13px!important;font-size:14px!important;line-height:1.4!important}.gws-field textarea{box-sizing:border-box!important;width:100%!important;min-height:118px!important;padding:12px 13px!important;font-size:14px!important;line-height:1.55!important}.gws-field input:focus,.gws-field textarea:focus,.gws-field select:focus{outline:none!important;border-color:#168bd0!important;box-shadow:0 0 0 3px #168bd022!important}.gws-panel{padding:20px!important}.gws-actions{gap:10px!important}.gws-btn{min-height:42px!important;padding:11px 15px!important}.gws-note{line-height:1.6!important}@media(max-width:1050px){.gws-layout{grid-template-columns:minmax(0,1fr)!important}.gws-layout>.gws-panel:last-child{position:static}.gws-preview{aspect-ratio:16/9!important;min-height:360px!important;max-height:620px!important}}@media(max-width:620px){.gws-fields{grid-template-columns:minmax(0,1fr)!important}.gws-panel{padding:14px!important}.gws-preview{min-height:300px!important;aspect-ratio:4/3!important}.gws-wide{grid-column:1/-1!important}}.gws-head{padding:42px!important;min-height:230px!important}.gws-head>div:first-child{font-size:clamp(17px,1.8vw,22px)!important;letter-spacing:2.8px!important}.gws-head h2{font-size:clamp(40px,5vw,58px)!important;line-height:1.08!important;margin:14px 0!important}.gws-head p{font-size:clamp(18px,1.65vw,22px)!important;line-height:1.75!important;max-width:1050px!important}.gws-head>div:last-child span{font-size:16px!important;padding:9px 13px!important}.gws-layout{display:flex!important;flex-direction:column!important;gap:20px!important}.gws-layout>.gws-panel{width:100%!important;max-width:none!important}.gws-layout>.gws-panel:last-child{order:-1!important;position:static!important;width:100%!important}.gws-layout>.gws-panel:last-child .gws-preview{width:100%!important;max-width:none!important;height:620px!important;aspect-ratio:16/9!important;min-height:420px!important;max-height:720px!important}@media(max-width:650px){.gws-head{padding:25px!important}.gws-head h2{font-size:clamp(32px,8vw,43px)!important}.gws-head p{font-size:16px!important}.gws-layout>.gws-panel:last-child .gws-preview{height:420px!important;min-height:320px!important;aspect-ratio:4/3!important}}/* RESPONSIVE ADMIN PANEL — desktop & mobile */ .gws-shell{width:100%!important;max-width:1600px!important;margin:0 auto!important;padding:clamp(8px,1.5vw,20px)!important;border-radius:22px!important;box-sizing:border-box!important} .gws-head{padding:clamp(18px,2vw,30px)!important;border-radius:20px!important} .gws-head h2{font-size:clamp(24px,2.5vw,36px)!important;line-height:1.15!important} .gws-head p{max-width:980px!important;font-size:clamp(13px,1vw,15px)!important;line-height:1.6!important} .gws-admin-stats{grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:10px!important;margin:12px 0 16px!important} .gws-admin-stats .gws-stat{min-width:0!important;padding:12px 14px!important;border-radius:14px!important} .gws-admin-stats .gws-stat b{font-size:clamp(19px,1.8vw,25px)!important} .gws-admin-stats .gws-stat span{font-size:clamp(9px,.8vw,11px)!important;letter-spacing:.35px!important;line-height:1.35!important} .gws-layout{grid-template-columns:minmax(0,1.08fr) minmax(300px,.92fr)!important;gap:14px!important;align-items:start!important} .gws-panel{min-width:0!important;padding:clamp(13px,1.4vw,20px)!important;border-radius:18px!important} .gws-fields{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:10px!important} .gws-field,.gws-field input,.gws-field textarea,.gws-field select{min-width:0!important;max-width:100%!important;box-sizing:border-box!important} .gws-panel:last-child .gws-preview{width:100%!important;max-width:100%!important} @media(max-width:900px){.gws-layout{grid-template-columns:minmax(0,1fr)!important}.gws-panel:last-child .gws-preview{height:560px!important}} @media(max-width:650px){ .gws-shell{padding:8px!important;border-radius:15px!important} .gws-head{padding:17px!important;border-radius:16px!important} .gws-head h2{font-size:clamp(22px,6vw,29px)!important} .gws-head p{font-size:13px!important;line-height:1.55!important} .gws-head>div:last-child{gap:6px!important} .gws-head>div:last-child span{font-size:10px!important;padding:6px 8px!important} .gws-admin-stats{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:7px!important;margin:9px 0 12px!important} .gws-admin-stats .gws-stat{padding:9px 10px!important;border-radius:12px!important} .gws-admin-stats .gws-stat b{font-size:20px!important} .gws-admin-stats .gws-stat span{font-size:9px!important;letter-spacing:.2px!important} .gws-layout{gap:10px!important;margin-top:10px!important} .gws-panel{padding:12px!important;border-radius:15px!important} .gws-panel h3{font-size:15px!important;line-height:1.35!important;margin-bottom:11px!important} .gws-fields{grid-template-columns:minmax(0,1fr)!important;gap:9px!important} .gws-field{font-size:12px!important} .gws-field input,.gws-field textarea,.gws-field select{font-size:14px!important;padding:10px!important} .gws-panel:last-child .gws-preview{height:440px!important;min-height:300px!important} } /* PRATINJAU DIPERKECIL & GULIR IKUT KURSOR — TAMPILAN LANDSCAPE: pratinjau website dirender pada lebar desktop 1280px (lanskap) setinggi PENUH konten website, lalu diskalakan turun agar pas dengan lebar wadah. Wadah jadi wadah gulir asli dan iframe non-interaktif; kursor DI ATAS pratinjau -> roda menggulir pratinjau; kursor DI LUAR pratinjau -> roda menggulir halaman panel (tanpa perlu klik). */.gws-preview-wrap{position:relative!important;width:min(100%,calc((100vh - 170px)*1.6))!important;max-width:100%!important;aspect-ratio:16/10!important;overflow-y:auto!important;overflow-x:hidden!important;scrollbar-width:thin!important;border:1px solid #dce5f0!important;border-radius:14px!important;background:#fff!important;box-shadow:0 12px 35px #143b6118,inset 0 0 0 5px #f4f8fc!important;margin:0 auto!important}.gws-preview-scale{width:1280px!important;height:800px!important;transform-origin:0 0!important;will-change:transform!important}#gws_frame.gws-preview{width:1280px!important;height:800px!important;min-height:0!important;max-height:none!important;aspect-ratio:auto!important;border:0!important;border-radius:0!important;box-shadow:none!important;display:block!important;background:#fff!important;pointer-events:none!important} .gws-preview-wrap{touch-action:pan-y!important;cursor:default!important;transition:border-color .15s,box-shadow .15s!important} .gws-preview-wrap:hover{border-color:#2d83ca!important;box-shadow:0 12px 35px #143b6118,inset 0 0 0 5px #f4f8fc,0 0 0 3px #38a1df2b!important}</style><section class="gws-head"><div style="font-size:12px;letter-spacing:2px;font-weight:800;color:#bfdbfe">GURU SMART AI · SCHOOL WEBSITE CONTROL CENTER</div><h2>Panel Admin Website Sekolah</h2><p>Kelola seluruh bagian portal sekolah bergaya Modern & Premium: header, navigasi, Top Tags, bar Berita Terbaru, berita utama, tab sidebar Terbaru/Populer/Trending, foto, profil, program, prestasi, agenda, PPDB, kontak, footer, dan publikasi.</p><div style="display:flex;gap:8px;flex-wrap:wrap"><span>✦ Desain responsif</span><span>✦ Konten sekolah lengkap</span><span>✦ Galeri foto</span><span>✦ Panel admin sekolah · Login akun · Cloud save · Publikasi</span></div></section><section class="gws-admin-stats" aria-label="Ringkasan panel admin"> <div class="gws-stat"><b>01</b><span>Identitas Sekolah</span></div> <div class="gws-stat"><b>02</b><span>Konten & Informasi</span></div> <div class="gws-stat"><b>03</b><span>Galeri & Tampilan</span></div> <div class="gws-stat"><b>04</b><span>Publikasi Website</span></div> </section><div class="gws-layout"><section class="gws-panel"><h3>⚙️ Panel Admin · Identitas & Konten Sekolah</h3><div class="gws-fields"><label class="gws-field gws-wide"><span>Alamat website (slug)</span><input id="gws_slug" placeholder="contoh: smpn1-palembang" value="'+esc(d.name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''))+'"><small class="gws-note">Yang ditampilkan hanya slug sekolah. Alamat dasar dikelola sistem secara internal.</small></label>'+controls+'<div class="gws-field gws-wide" id="gws_themePresets"><span>Studio Warna Website · Palet Siap Pakai</span><div class="gws-palette">'+paletteHtml+'</div><div class="gws-actions" style="margin-top:10px"><button type="button" class="gws-btn" id="gws_theme_reset">↺ Kembalikan Warna Bawaan</button></div><small class="gws-note">Aturan warna website kini hanya diatur di panel aplikasi pembuat website ini — website yang diterbitkan tidak lagi menampilkan pemilih warna mengambang untuk pengunjung, sehingga warna resmi sekolah selalu tampil konsisten. Klik palet untuk menerapkan kombinasi warna utama + aksen + latar sekaligus, atau atur sendiri lewat tiga pilihan warna di bawah.</small></div><label class="gws-field"><span>Warna utama website</span><div class="gws-color-control"><input id="gws_theme" type="color" value="'+esc(d.theme)+'"><output class="gws-color-hex" id="gws_theme_hex">'+esc(d.theme)+'</output></div></label><label class="gws-field"><span>Warna aksen / tombol / tautan</span><div class="gws-color-control"><input id="gws_themeAccent" type="color" value="'+esc(d.themeAccent||defaults.themeAccent)+'"><output class="gws-color-hex" id="gws_themeAccent_hex">'+esc(d.themeAccent||defaults.themeAccent)+'</output></div></label><label class="gws-field"><span>Warna latar halaman</span><div class="gws-color-control"><input id="gws_themeBackground" type="color" value="'+esc(d.themeBackground||defaults.themeBackground)+'"><output class="gws-color-hex" id="gws_themeBackground_hex">'+esc(d.themeBackground||defaults.themeBackground)+'</output></div></label><label class="gws-field gws-wide"><span>Logo Sekolah</span><div class="gws-upload"><input id="gws_logo_file" type="file" accept="image/*"><div class="gws-note">PNG transparan disarankan · Maksimal 8 MB</div></div></label><label class="gws-field gws-wide"><span>Foto background slideshow website (bisa pilih beberapa)</span><div class="gws-upload"><input id="gws_hero_file" type="file" accept="image/*" multiple><div class="gws-note">Pilih beberapa foto khusus background di sini. Foto dokumentasi/galeri tidak akan digunakan sebagai slide background · Maksimal 12 foto, 8 MB per foto</div></div></label><label class="gws-field gws-wide"><span>Foto Kepala Sekolah</span><div class="gws-upload"><input id="gws_principal_file" type="file" accept="image/*"><div class="gws-note">Unggah foto resmi kepala sekolah (disarankan potret tegak). Foto tampil di bagian Sambutan Kepala Sekolah · Maksimal 8 MB</div></div></label><label class="gws-field gws-wide"><span>Galeri foto kegiatan sekolah (bisa pilih beberapa foto)</span><div class="gws-upload"><input id="gws_gallery_files" type="file" accept="image/*" multiple><div class="gws-note">Pilih beberapa foto sekaligus. Maksimal 8 MB per foto.</div></div><div id="gws_gallery_editor" class="gws-wide"></div></label></div><div class="gws-actions"><button class="gws-btn" id="gws_save">Simpan Perubahan</button><button class="gws-btn primary" id="gws_preview">Perbarui Pratinjau</button><button class="gws-btn dark" id="gws_download">Unduh Website HTML</button><button class="gws-btn primary" id="gws_publish">🚀 Publikasikan Sekarang</button></div><a id="gws_public_link" target="_blank" rel="noopener" style="display:none;margin-top:10px;font-weight:800;color:#1764a5"></a><div class="gws-status" id="gws_status" role="status"></div><details class="gws-panel" id="gws_ppdb_panel" style="margin-top:18px"><summary style="cursor:pointer;font-size:18px;font-weight:850;color:#173b68;padding:4px 2px">📋 Panel Data Pendaftar PPDB Online · Klik untuk membuka data</summary><p class="gws-note">Data pendaftar dari formulir website publik, khusus akun sekolah ini. Data otomatis dimuat saat panel dibuka.</p><div class="gws-actions"><button class="gws-btn primary" id="gws_ppdb_load">Muat Daftar Pendaftar</button><button class="gws-btn" id="gws_ppdb_csv">Unduh CSV</button></div><div id="gws_ppdb_list" style="overflow:auto;margin-top:12px"></div></details><p class="gws-note">Panel ini menggunakan sesi login Guru Smart AI. Draft dan foto tersimpan pada ruang data akun yang sedang login. Klik Publikasikan Sekarang untuk menerbitkan website melalui Cloudflare Worker tanpa unggah manual. Foto disimpan dengan kualitas HD — tajam, tidak blur, tidak pecah. </p></section><section class="gws-panel"><h3>👁️ Pratinjau Website Sekolah</h3><div id="gws_preview_wrap" class="gws-preview-wrap"><div id="gws_preview_scale" class="gws-preview-scale"><iframe title="Pratinjau website sekolah" id="gws_frame" class="gws-preview" sandbox="allow-scripts allow-same-origin"></iframe></div></div><p class="gws-note">Pratinjau menampilkan website versi <b>desktop (lanskap)</b> pada lebar 1280px lalu <b>diperkecil otomatis</b> agar pas &amp; rapi di layar PC maupun HP. <b>Arahkan kursor ke area pratinjau</b> lalu gulir dengan roda mouse / geser layar untuk menjelajah seluruh bagian website; saat kursor di luar pratinjau, guliran menggerakkan halaman panel — di ujung atas/bawah pratinjau guliran otomatis berlanjut ke halaman. Website yang terbit tetap responsif penuh untuk pengunjung.</p></section></div></div>';
    // Susun panel berdasarkan fungsi masing-masing agar tidak menjadi satu formulir panjang.
    (function organizeAdminSections(){
      var fieldsBox=c.querySelector('.gws-fields');if(!fieldsBox)return;
      var groups=[
        {id:'identitas',label:'Identitas Sekolah',desc:'Nama resmi, NPSN, jenjang, alamat, kepala sekolah, dan logo.',keys:['slug','name','tagline','npsn','level','address','phone','email','principal','logo_file']},
        {id:'header',label:'Header & Tampilan',desc:'Atur foto slideshow, studio warna (palet, warna utama, aksen, latar), dan tampilan website.',keys:['hero_file','themePresets','theme','themeAccent','themeBackground']},
        {id:'navigasi',label:'Navigasi Website',desc:'Atur nama menu utama website. Menu akan diarahkan ke bagian yang sesuai.',keys:['navLabels']},
        {id:'profil',label:'Profil & Sambutan',desc:'Kelola sejarah, sambutan kepala sekolah, visi, dan misi.',keys:['about','welcome','vision','mission','established']},
        {id:'program',label:'Program & Kesiswaan',desc:'Kelola program unggulan, ekstrakurikuler, fasilitas, serta layanan peserta didik.',keys:['programs','extracurricular','facilities','studentServices']},
        {id:'berita',label:'Berita & Pengumuman',desc:'Kelola berita, label kategori, ticker berita, dan tab berita unggulan.',keys:['news','topTags','tickerTitle','featureCategory','sidebarTabs','sidebarCategory','achievements','agenda']},
        {id:'galeri',label:'Galeri & Dokumentasi',desc:'Unggah foto kepala sekolah dan dokumentasi kegiatan; beri keterangan setiap foto.',keys:['principal_file','gallery_files','gallery_editor']},
        {id:'layanan',label:'Layanan & Informasi',desc:'Kelola kalender akademik, tata tertib, perpustakaan, layanan orang tua, dan administrasi digital.',keys:['academicCalendar','schoolRules','libraryInfo','parentServices','digitalServices']},
        {id:'akademik',label:'Data Akademik',desc:'Sinkronkan direktori siswa, guru, kelas, serta angka ringkasan dari data aplikasi.',keys:['students','teachers','classrooms']},
        {id:'ppdb',label:'PPDB / SPMB',desc:'Atur jadwal, kuota, jalur, biaya, persyaratan, alur, dan kelola pendaftar online.',keys:['ppdb','ppdbYear','ppdbStartDate','ppdbEndDate','ppdbAnnouncementDate','ppdbQuota','ppdbCost','ppdbMethod','ppdbPathways','ppdbAge','ppdbNote','ppdbRequirements','ppdbSteps','ppdbContact','ppdbLink']},
        {id:'kontak',label:'Kontak & Footer',desc:'Atur lokasi Google Maps, nomor kontak, media sosial, dan footer.',keys:['map','facebook','instagram','youtube','footerText']},
        {id:'publikasi',label:'Publikasi Website',desc:'Simpan draft, lihat pratinjau, unduh HTML, dan terbitkan website sekolah.',keys:[]}
      ];
      var manager=document.createElement('div');manager.className='gws-manager';
      var tabs=document.createElement('div');tabs.className='gws-manager-tabs';tabs.setAttribute('role','tablist');
      var panels=document.createElement('div');panels.className='gws-manager-panels';
      groups.forEach(function(group,index){
        var panel=document.createElement('section');panel.className='gws-manager-section'+(index===0?' active':'');panel.dataset.group=group.id;
        panel.innerHTML='<div class="gws-manager-section-head"><b>'+group.label+'</b><small>'+group.desc+'</small></div>';
        var grid=document.createElement('div');grid.className='gws-fields gws-group-fields';
        group.keys.forEach(function(key){var node=get('gws_'+key);if(!node)return;var item=node.closest('.gws-field')||node;if(item&&item.parentNode===fieldsBox)grid.appendChild(item);else if(item&&item.parentNode===fieldsBox.parentNode)grid.appendChild(item);});
        panel.appendChild(grid);
        var actions=document.createElement('div');actions.className='gws-section-actions';
        actions.innerHTML='<button type="button" class="gws-btn" data-section-action="save">Simpan Perubahan Panel</button><button type="button" class="gws-btn primary" data-section-action="preview">Perbarui Pratinjau</button>'+(group.id==='akademik'?'<button type="button" class="gws-btn" data-section-action="sync">↻ Sinkronkan Data Aplikasi</button>':'')+(group.id==='ppdb'?'<button type="button" class="gws-btn" data-section-action="ppdb">Kelola Pendaftar PPDB</button>':'')+(group.id==='publikasi'?'<button type="button" class="gws-btn dark" data-section-action="download">Unduh HTML</button><button type="button" class="gws-btn primary" data-section-action="publish">🚀 Publikasikan Website</button>':'');
        var actionStatus=document.createElement('div');actionStatus.className='gws-section-status';actionStatus.setAttribute('role','status');actionStatus.textContent='Simpan Perubahan = draft tersimpan & website online langsung diperbarui (sama dengan pratinjau).';actions.appendChild(actionStatus);panel.appendChild(actions);panels.appendChild(panel);
        var button=document.createElement('button');button.type='button';button.className='gws-manager-tab'+(index===0?' active':'');button.dataset.target=group.id;button.setAttribute('role','tab');button.setAttribute('aria-selected',index===0?'true':'false');button.innerHTML='<span class="gws-tab-number">0'+(index+1)+'</span><span>'+group.label+'</span>';tabs.appendChild(button);
      });
      // Elemen yang belum dikelompokkan tidak dibuang; masukkan ke panel identitas.
      var leftovers=Array.from(fieldsBox.children);if(leftovers.length){var first=panels.querySelector('[data-group="identitas"] .gws-group-fields');leftovers.forEach(function(node){first.appendChild(node);});}
      fieldsBox.replaceWith(manager);manager.appendChild(tabs);manager.appendChild(panels);
      // Tangani klik di window-capture: lebih dahulu daripada listener navigasi
      // global aplikasi yang mungkin berada pada document.
      function activateSchoolPanel(ev){
        var b=ev.target&&ev.target.closest?ev.target.closest('.gws-manager-tab'):null;
        if(!b||!tabs.contains(b))return;
        ev.preventDefault();
        ev.stopPropagation();
        if(ev.stopImmediatePropagation)ev.stopImmediatePropagation();
        var target=b.getAttribute('data-target');
        if(!target)return;
        tabs.querySelectorAll('.gws-manager-tab').forEach(function(x){
          var on=x===b;
          x.classList.toggle('active',on);
          x.setAttribute('aria-selected',on?'true':'false');
          x.setAttribute('tabindex',on?'0':'-1');
        });
        panels.querySelectorAll('.gws-manager-section').forEach(function(x){
          var on=x.getAttribute('data-group')===target;
          x.classList.toggle('active',on);
          x.setAttribute('aria-hidden',on?'false':'true');
        });
        var active=panels.querySelector('.gws-manager-section.active');
        if(active&&window.matchMedia&&window.matchMedia('(max-width:760px)').matches){
          var heading=active.querySelector('.gws-manager-section-head');
          if(heading)heading.scrollIntoView({behavior:'smooth',block:'nearest'});
        }
      }
      window.addEventListener('click',activateSchoolPanel,true);
      panels.addEventListener('click',function(ev){
        var action=ev.target&&ev.target.closest?ev.target.closest('[data-section-action]'):null;if(!action)return;
        ev.preventDefault();var kind=action.getAttribute('data-section-action'),panel=action.closest('.gws-manager-section'),label=(panel&&panel.querySelector('.gws-manager-section-head b')||{}).textContent||'Panel';
        var note=panel&&panel.querySelector('.gws-section-status');
        if(kind==='save'){if(note)note.textContent='Menyimpan draft panel...';saveDraft();if(note)note.textContent='Perintah simpan dikirim. Periksa status sinkronisasi di bagian bawah panel.';}
        else if(kind==='preview'){buildPublicSchoolData().then(function(){updatePreview();});if(note)note.textContent='Pratinjau diperbarui & data siswa/guru/kelas diambil ulang dari aplikasi.';}
        else if(kind==='download'){download();if(note)note.textContent='File HTML sedang disiapkan untuk diunduh.';}
        else if(kind==='publish'){publish();if(note)note.textContent='Publikasi dimulai. Periksa hasil pada status publikasi.';}
        else if(kind==='ppdb'){var detail=get('gws_ppdb_panel');if(detail){detail.open=true;detail.scrollIntoView({behavior:'smooth',block:'start'});loadPpdbApplications();}}
        else if(kind==='sync'){if(note)note.textContent='Mengambil data terbaru dari aplikasi...';buildPublicSchoolData().then(function(data){var values={students:data.students.length,teachers:data.teachers.length,classrooms:data.classes.length};Object.keys(values).forEach(function(k){var input=get('gws_'+k);if(input)input.value=values[k];});updatePreview();if(note)note.textContent='Sinkronisasi selesai: '+values.students+' siswa, '+values.teachers+' guru, '+values.classrooms+' kelas.';});}
      });
      tabs.querySelectorAll('.gws-manager-tab').forEach(function(b){
        b.type='button';
        b.removeAttribute('onclick');
        b.setAttribute('tabindex',b.classList.contains('active')?'0':'-1');
      });
      panels.querySelectorAll('.gws-manager-section').forEach(function(panel){
        panel.setAttribute('aria-hidden',panel.classList.contains('active')?'false':'true');
      });
      var style=document.createElement('style');style.textContent='.gws-manager{display:grid;grid-template-columns:205px minmax(0,1fr);gap:16px;align-items:start}.gws-manager-tabs{display:flex;flex-direction:column;gap:7px;position:sticky;top:12px;max-height:calc(100vh - 24px);overflow:auto;padding:2px 4px 8px}.gws-manager-tab{display:flex;align-items:center;gap:10px;text-align:left;padding:12px 10px;border:1px solid #dce7ef;border-radius:11px;background:#f7fafc;color:#31506a;font-weight:800;font-size:12px;cursor:pointer}.gws-manager-tab.active{background:#e5f4f3;border-color:#078b88;color:#067b79;box-shadow:inset 3px 0 #078b88}.gws-tab-number{font-size:10px;color:#078b88}.gws-manager-section{display:none}.gws-manager-section.active{display:block}.gws-manager-section-head{padding:0 0 13px;margin-bottom:14px;border-bottom:1px solid #e5edf2}.gws-manager-section-head b{display:block;font-size:17px;color:#173e50}.gws-manager-section-head small{display:block;color:#718391;font-size:11px;margin-top:4px}.gws-group-fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.gws-group-fields .gws-wide{grid-column:1/-1}.gws-section-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:18px;padding-top:14px;border-top:1px solid #dceaf5}.gws-section-status{width:100%;font-size:11px;color:#55718a;padding:3px 2px;min-height:18px}.gws-manager-tab{background:rgba(255,255,255,.78);border-color:#d4e5f4}.gws-manager-tab.active{background:linear-gradient(120deg,#dff5ff,#e7f0ff);border-color:#75bde6;color:#075b91;box-shadow:inset 3px 0 #1597d0,0 5px 15px #1b6c9a12}@media(max-width:760px){.gws-manager{grid-template-columns:1fr}.gws-manager-tabs{position:static;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}.gws-manager-tab{padding:9px 7px;font-size:10px}.gws-group-fields{grid-template-columns:1fr}.gws-group-fields .gws-wide{grid-column:auto}}.gws-palette{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:9px}.gws-swatch{height:38px;border-radius:11px;border:2px solid #fff;outline:1px solid #cfe0f0;cursor:pointer;transition:.18s;box-shadow:0 6px 14px -6px rgba(16,42,84,.4);padding:0}.gws-swatch:hover{transform:translateY(-2px);outline-color:#168bd0;box-shadow:0 10px 18px -6px rgba(16,42,84,.5)}.gws-color-control{display:flex;align-items:center;gap:10px}.gws-color-control input[type=color]{width:52px;height:40px;padding:3px;border:1px solid #cbdff2;border-radius:12px;background:#fff;cursor:pointer;box-shadow:inset 0 1px 3px #1c4c7510}.gws-color-hex{font-family:ui-monospace,Consolas,monospace;font-size:12px;font-weight:800;letter-spacing:.5px;color:#075b91;background:#eaf4fd;border:1px solid #d5e8f7;border-radius:9px;padding:7px 10px}@media(max-width:560px){.gws-palette{grid-template-columns:repeat(4,minmax(0,1fr))}}';manager.appendChild(style);
    })();
    fields.forEach(function(f){var el=get('gws_'+f[0]);if(el)el.addEventListener('input',updatePreview);});
    get('gws_theme').addEventListener('input',updatePreview);get('gws_themeAccent').addEventListener('input',updatePreview);get('gws_themeBackground').addEventListener('input',updatePreview);['theme','themeAccent','themeBackground'].forEach(function(k){var c=get('gws_'+k),o=get('gws_'+k+'_hex');if(c&&o){var sync=function(){o.textContent=(c.value||'').toUpperCase();};c.addEventListener('input',sync);sync();}});
    /* Studio warna: palet siap pakai + reset — satu-satunya tempat pengaturan warna website. */
    (function(){
      function applyColors(p,a,b,label){
        [['theme',p],['themeAccent',a],['themeBackground',b]].forEach(function(cfg){
          var c=get('gws_'+cfg[0]);if(!c)return;c.value=cfg[1];
          var o=get('gws_'+cfg[0]+'_hex');if(o)o.textContent=String(cfg[1]||'').toUpperCase();
        });
        updatePreview();
        if(label)status('Palet warna "'+label+'" diterapkan pada pratinjau. Klik Simpan Perubahan agar tersimpan di akun sekolah.');
      }
      var box=get('gws_themePresets');
      if(box)box.querySelectorAll('.gws-swatch').forEach(function(btn){
        btn.addEventListener('click',function(){
          var x=GS_THEME_PRESETS[Number(btn.getAttribute('data-i'))]||GS_THEME_PRESETS[0];
          applyColors(x[1],x[2],x[3],x[0]);
        });
      });
      var rbtn=get('gws_theme_reset');
      if(rbtn)rbtn.addEventListener('click',function(){applyColors(defaults.theme,defaults.themeAccent,defaults.themeBackground);status('Warna website dikembalikan ke kombinasi bawaan.');});
    })();
    get('gws_save').onclick=saveDraft;
    get('gws_preview').onclick=updatePreview;
    get('gws_download').onclick=download;
    get('gws_publish').onclick=publish;
    get('gws_logo_file').onchange=function(e){imageRead(e.target.files[0],function(src){makeLogoTransparent(src,function(png){photos.logo=png;updatePreview();status('Logo asli diproses menjadi transparan tanpa mengganti bentuk atau desain lambang. Klik Simpan Perubahan.');});});};
    get('gws_hero_file').onchange=function(e){var files=Array.from(e.target.files||[]);if(files.length>12){status('Maksimal 12 foto background slideshow.');return;}photos.heroSlides=[];var pending=files.length;if(!pending){photos.hero='';updatePreview();return;}files.forEach(function(file,i){imageRead(file,function(src){photos.heroSlides[i]=src;if(i===0)photos.hero=src;pending--;if(!pending){updatePreview();status(photos.heroSlides.length+' foto background slideshow berhasil ditambahkan. Foto dokumentasi tetap terpisah.');}});});};
    get('gws_principal_file').onchange=function(e){imageRead(e.target.files[0],function(src){photos.principal=src;updatePreview();status('Foto kepala sekolah berhasil ditambahkan. Klik Simpan Perubahan agar tersimpan di akun sekolah.');});};
    get('gws_gallery_files').onchange=function(e){var files=Array.from(e.target.files||[]);if(files.length>20){status('Maksimal 20 foto galeri.');return;}photos.gallery=[];var pending=files.length;if(!pending){renderGalleryEditor();updatePreview();return;}files.forEach(function(file,i){imageRead(file,function(src){photos.gallery[i]={src:src,description:file.name.replace(/\.[^.]+$/,'').replace(/[_-]+/g,' ')};pending--;if(!pending){renderGalleryEditor();updatePreview();status(photos.gallery.length+' foto galeri berhasil ditambahkan. Isi deskripsi tiap foto.');}});});};
    get('gws_ppdb_load').onclick=loadPpdbApplications;
    get('gws_ppdb_csv').onclick=downloadPpdbCsv;
    var ppdbPanel=get('gws_ppdb_panel');if(ppdbPanel)ppdbPanel.addEventListener('toggle',function(){if(ppdbPanel.open)loadPpdbApplications();});
    renderGalleryEditor();
    updatePreview();
    loadCloud();
  }
  var ppdbRows=[];
  function loadPpdbApplications(){status('Memuat daftar pendaftar PPDB...');authToken().then(function(token){return fetch(SITE_API+'?resource=ppdb&slug='+encodeURIComponent(savedSlug||val('gws_slug')),{headers:{Authorization:'Bearer '+token}});}).then(function(r){return r.json().then(function(j){if(!r.ok)throw new Error(j.error||'Gagal memuat daftar.');return j;});}).then(function(j){ppdbRows=j.applications||[];renderPpdbApplications();status(ppdbRows.length+' pendaftar PPDB berhasil dimuat.');}).catch(function(e){status('Gagal memuat daftar PPDB: '+e.message);});}
  function renderPpdbApplications(){var box=get('gws_ppdb_list');if(!box)return;if(!ppdbRows.length){box.innerHTML='<p class="gws-note">Belum ada pendaftar online.</p>';return;}box.innerHTML='<table style="width:100%;border-collapse:collapse;font-size:12px"><thead><tr><th>No. Daftar</th><th>Nama</th><th>Jalur</th><th>WhatsApp</th><th>Status</th><th>Aksi</th></tr></thead><tbody>'+ppdbRows.map(function(x){var a=x.applicant||{};return '<tr style="border-top:1px solid #dbe7f3"><td>'+esc(x.registration_no)+'</td><td>'+esc(a.fullName)+'</td><td>'+esc(a.pathway)+'</td><td>'+esc(a.parentPhone)+'</td><td><select data-ppdb-status="'+esc(x.id)+'">'+['Menunggu Verifikasi','Berkas Tidak Lengkap','Terverifikasi','Diterima','Tidak Diterima','Daftar Ulang'].map(function(st){return '<option '+(x.status===st?'selected':'')+'>'+st+'</option>';}).join('')+'</select></td><td><button class="gws-btn primary" data-ppdb-save="'+esc(x.id)+'">Simpan</button></td></tr><tr><td colspan="6"><details><summary>Detail '+esc(a.fullName)+' · '+esc(a.birthPlace||'')+' '+esc(a.birthDate||'')+'</summary><div style="padding:10px">NIK: '+esc(a.nik)+' · NISN: '+esc(a.nisn)+'<br>Alamat: '+esc(a.address)+'<br>Asal sekolah: '+esc(a.originSchool)+'<br>Agama: '+esc(a.religion||'-')+' · Tahun lulus/SKL: '+esc(a.graduationYear||'-')+'<br>Kompetensi keahlian dipilih: '+esc(a.major||'-')+'<br>Orang tua: '+esc(a.fatherName)+' / '+esc(a.motherName)+(a.parentJob?' · Pekerjaan: '+esc(a.parentJob):'')+(a.guardianName?' · Wali: '+esc(a.guardianName):'')+'<br>Kontak: '+esc(a.parentPhone)+(a.studentPhone?' · HP siswa: '+esc(a.studentPhone):'')+(a.parentEmail?' · Email ortu: '+esc(a.parentEmail):'')+'<br>Catatan: '+esc(a.notes)+'<br>Dokumen: '+Object.keys(a.documents||{}).map(function(k){var doc=a.documents[k]||{};return doc.data&&/^data:(application\/pdf|image\/(jpeg|png));base64,/.test(doc.data)?'<a href="'+doc.data+'" download="'+esc(doc.name||k)+'">Unduh '+esc(k)+'</a>':esc(k);}).join(' · ')+'</div></details></td></tr>';}).join('')+'</tbody></table>';
    box.querySelectorAll('[data-ppdb-save]').forEach(function(btn){btn.onclick=function(){var id=btn.getAttribute('data-ppdb-save'),sel=box.querySelector('[data-ppdb-status="'+id+'"]');authToken().then(function(token){return fetch(SITE_API,{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+token},body:JSON.stringify({action:'ppdb_status',id:id,status:sel.value})});}).then(function(r){return r.json().then(function(j){if(!r.ok)throw new Error(j.error||'Gagal menyimpan');return j;});}).then(function(){status('Status pendaftar diperbarui.');}).catch(function(e){status(e.message);});};});
  }
  function downloadPpdbCsv(){var rows=[['Nomor Pendaftaran','Nama','NIK','NISN','Tanggal Lahir','Jenis Kelamin','Alamat','Sekolah Asal','Jalur','Ayah','Ibu','Wali','Email Orang Tua','Kompetensi Keahlian','Agama','Tahun Lulus','HP Siswa','Pekerjaan Orang Tua','WhatsApp','Status']].concat(ppdbRows.map(function(x){var a=x.applicant||{};return [x.registration_no,a.fullName,a.nik,a.nisn,a.birthDate,a.gender,a.address,a.originSchool,a.pathway,a.fatherName,a.motherName,a.guardianName,a.parentEmail,a.major,a.religion,a.graduationYear,a.studentPhone,a.parentJob,a.parentPhone,x.status];}));var csv='\ufeff'+rows.map(function(r){return r.map(function(v){return '"'+String(v||'').replace(/"/g,'""')+'"';}).join(',');}).join('\r\n');var u=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=u;a.download='daftar-ppdb-'+(savedSlug||'sekolah')+'.csv';a.click();URL.revokeObjectURL(u);}
  function renderGalleryEditor(){
    var box=get('gws_gallery_editor');if(!box)return;
    box.innerHTML='<div style="margin-top:12px;padding:14px;border:1px solid #dbeafe;border-radius:16px;background:rgba(239,247,255,.7)"><b style="display:block;margin-bottom:10px;color:#17436d">Keterangan setiap foto galeri</b>'+(photos.gallery||[]).map(function(item,i){if(typeof item==='string')item=photos.gallery[i]={src:item,description:'Dokumentasi kegiatan sekolah '+(i+1)};return '<label class="gws-field" style="display:grid;grid-template-columns:76px 1fr;align-items:center;margin:8px 0"><img src="'+item.src+'" style="width:76px;height:62px;object-fit:cover;border-radius:10px"><span>Foto '+(i+1)+'<input data-gallery-desc="'+i+'" value="'+esc(item.description||'')+'" placeholder="Contoh: Kegiatan upacara bendera"></span></label>';}).join('')+'</div>';
    box.querySelectorAll('[data-gallery-desc]').forEach(function(el){el.addEventListener('input',function(){var i=Number(el.getAttribute('data-gallery-desc'));photos.gallery[i].description=el.value;updatePreview();});});
  }
  function current(){var d=readForm();d.navLabels=lines(d.navLabels).filter(function(x){return !/^(gtk|hubungan\s+industri)$/i.test(String(x).trim());}).join('\n');d.theme=val('gws_theme')||defaults.theme;d.themeAccent=val('gws_themeAccent')||defaults.themeAccent;d.themeBackground=val('gws_themeBackground')||defaults.themeBackground;return d;}
  var gwsLastPublicRefresh=0;
  function updatePreview(){
    var f=get('gws_frame');if(!f)return;
    gwsPreviewFit();
    gwsPreviewScrollSetup();
    try{f.srcdoc=websiteHtml(current(),photos,val('gws_slug')||savedSlug,publicSchoolData,kopCache.data);}catch(e){status('Pratinjau gagal dibuat: '+e.message);return;}
    /* Pratinjau selalu menarik data guru & peserta didik terbaru dari aplikasi:
       pembacaan di-debounce (maks. sekali per 8 detik) dan pratinjau dirender ulang
       hanya jika isinya benar-benar berubah. Kop surat aplikasi juga diambil (cache 2 menit). */
    var now=Date.now();
    if(now-gwsLastPublicRefresh<8000)return;
    gwsLastPublicRefresh=now;
    buildPublicSchoolData().then(function(){return fetchKopSurat(false);}).then(function(){return compressPhotos();}).then(function(){
      var before=f.srcdoc;
      try{f.srcdoc=websiteHtml(current(),photos,val('gws_slug')||savedSlug,publicSchoolData,kopCache.data);}catch(e){return;}
      if(f.srcdoc===before)return;
      var nS=(publicSchoolData.students||[]).length,nT=(publicSchoolData.teachers||[]).length,nC=(publicSchoolData.classes||[]).length;
      if(nS||nT||nC)status('Direktori diperbarui dari data aplikasi: '+nT+' guru, '+nS+' peserta didik, '+nC+' kelas.');
    });
  }
  function download(){buildPublicSchoolData().then(function(){return fetchKopSurat(false);}).then(function(){return compressPhotos();}).then(function(){
    var html=websiteHtml(current(),photos,val('gws_slug')||savedSlug,publicSchoolData,kopCache.data);var blob=new Blob([html],{type:'text/html;charset=utf-8'});var url=URL.createObjectURL(blob);var a=document.createElement('a');a.href=url;a.download=(current().name||'website-sekolah').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')+'.html';document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(url);},1500);status('File website HTML berhasil dibuat (data guru & siswa terbaru dari aplikasi). Silakan unggah ke hosting sekolah.');});}
  /* ---------- Pratinjau lanskap diperkecil + GULIR IKUT KURSOR ----------
     iframe website dirender tetap pada lebar desktop 1280px (lanskap) dan
     TINGGI PENUH konten website, lalu diskalakan agar pas dengan lebar wadah.
     Wadah pratinjau menjadi wadah gulir asli (overflow-y:auto) dan iframe
     dibuat non-interaktif (pointer-events:none). Karena pendengar roda
     terpasang pada wadah pratinjau, roda mouse hanya tersentuh saat kursor
     DI ATAS pratinjau -> menggulir PRATINJAU; kursor DI LUAR pratinjau
     tidak menyentuh wadah -> roda menggulir HALAMAN panel seperti biasa. */
  var GWS_PREVIEW_W=1280, GWS_PREVIEW_H=800, GWS_PREVIEW_MAXH=40000;
  function gwsPreviewMeasure(f){
    var h=GWS_PREVIEW_H;
    try{
      var d=f.contentDocument;
      if(d){
        var dh=Math.max(d.documentElement?d.documentElement.scrollHeight:0,d.body?d.body.scrollHeight:0);
        if(dh>0&&isFinite(dh))h=Math.min(dh,GWS_PREVIEW_MAXH);
      }
    }catch(e){}
    return h;
  }
  function gwsPreviewFit(){
    var wrap=document.getElementById('gws_preview_wrap');
    var scale=document.getElementById('gws_preview_scale');
    if(!wrap||!scale)return;
    var w=wrap.clientWidth;if(!w)return;
    var ratio=w/GWS_PREVIEW_W;if(!(ratio>0)||!isFinite(ratio))return;
    var f=document.getElementById('gws_frame');
    var h=f?gwsPreviewMeasure(f):GWS_PREVIEW_H;
    var k=String(ratio.toFixed(4));
    if(scale.getAttribute('data-scale')===k&&Number(scale.getAttribute('data-h'))===h)return;
    scale.setAttribute('data-scale',k);
    scale.setAttribute('data-h',String(h));
    scale.style.transform='scale('+k+')';
    if(f)f.style.setProperty('height',h+'px','important');
    scale.style.setProperty('height',Math.round(h*ratio)+'px','important');
  }
  /* GULIR IKUT KURSOR: pendengar roda terpasang pada wadah pratinjau dan
     hanya tersentuh saat kursor DI ATAS pratinjau (iframe non-interaktif,
     jadi sasaran kejadian roda adalah wadah pratinjau) — roda menggulir
     PRATINJAU dan halaman panel ditahan (preventDefault). Di tepi atas /
     bawah pratinjau kejadian dibiarkan lewat agar guliran berlanjut ke
     halaman panel. Kursor DI LUAR pratinjau tidak menyentuh wadah sama
     sekali — roda menggulir halaman panel seperti biasa, tanpa perlu klik.
     Terpasang sekali per elemen (tanda __gwsScroll) karena panel sering
     dirender ulang. */
  function gwsPreviewScrollSetup(){
    var wrap=document.getElementById('gws_preview_wrap');
    if(!wrap)return;
    if(!wrap.__gwsScroll){
      wrap.__gwsScroll=1;
      wrap.addEventListener('wheel',function(e){
        if(!e.deltaY||e.ctrlKey)return;
        var max=wrap.scrollHeight-wrap.clientHeight;
        var atEdge=max<=0||(e.deltaY>0&&wrap.scrollTop>=max-1)||(e.deltaY<0&&wrap.scrollTop<=0);
        if(atEdge)return;
        try{wrap.scrollBy(0,e.deltaY);e.preventDefault();}catch(err){}
      },{passive:false});
    }
    var f=document.getElementById('gws_frame');
    if(f&&!f.__gwsLoad){
      f.__gwsLoad=1;
      f.addEventListener('load',function(){
        gwsPreviewFit();
        setTimeout(gwsPreviewFit,400);
        setTimeout(gwsPreviewFit,1400);
      });
    }
  }
  window.addEventListener('resize',gwsPreviewFit);
  setInterval(function(){if(document.getElementById('gws_preview_wrap')){gwsPreviewFit();gwsPreviewScrollSetup();}},900);
  window.renderWebsiteSekolah=render;
  // Menu sudah terdaftar pada navigasi inti app.js agar tidak terhapus saat sidebar dirender ulang.
  function waitForApp(){if(typeof window.renderContent!=='function')setTimeout(waitForApp,100);}
  waitForApp();
})();
