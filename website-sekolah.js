/* GURU SMART AI — Website Sekolah Otomatis (modul tambahan terpisah)
   Tidak mengganti fungsi inti aplikasi. Draft teks disimpan lokal; foto diproses
   di browser dan disertakan langsung pada website HTML hasil unduhan. */
(function(){
  'use strict';
  if (window.__GS_WEBSITE_SEKOLAH__) return;
  window.__GS_WEBSITE_SEKOLAH__ = true;
  var KEY='gs_website_sekolah_draft_v2';
  /* Palet warna resmi — aturan warna website hanya diatur di panel aplikasi pembuat website ini. */
  var GS_THEME_PRESETS=[['Biru','#2563eb','#38bdf8','#f0f7ff'],['Navy','#1e40af','#60a5fa','#eef4ff'],['Hijau','#16a34a','#4ade80','#f0faf2'],['Teal','#0d9488','#2dd4bf','#effafb'],['Merah','#dc2626','#f87171','#fdf1f1'],['Oranye','#ea580c','#fdba74','#fff4ec'],['Ungu','#7c3aed','#a78bfa','#f5f1fe'],['Pink','#db2777','#f472b6','#fdf0f7']];
  var SITE_API='https://guru-smart-ai.web.id/api/school-site';
  var savedSlug='';
  var photos={logo:'',hero:'',heroSlides:[],principal:'',gallery:[]};
  var publicSchoolData={students:[],teachers:[],classes:[]};
  var schoolDataSyncTimer=null;
  var defaults={name:'Nama Sekolah',tagline:'Mewujudkan Generasi Cerdas, Berkarakter, dan Berprestasi',npsn:'',level:'Satuan Pendidikan',address:'Alamat lengkap sekolah',phone:'',email:'',principal:'',about:'Tuliskan profil singkat sekolah, sejarah, dan keunggulan sekolah.',vision:'Menjadi sekolah unggul, berkarakter, dan berprestasi.',mission:'Menyelenggarakan pembelajaran berkualitas.\nMengembangkan potensi dan kreativitas peserta didik.\nMembangun karakter serta budaya positif.',programs:'Kurikulum Merdeka\nLiterasi dan numerasi\nEkstrakurikuler dan pengembangan bakat',news:'Selamat datang di website resmi sekolah kami.',facebook:'',instagram:'',youtube:'',welcome:'Selamat datang di website resmi sekolah kami. Kami berkomitmen memberikan layanan pendidikan yang berkualitas dan membentuk peserta didik yang berkarakter.',facilities:'Ruang kelas nyaman\nPerpustakaan\nLaboratorium komputer\nLapangan olahraga\nTempat ibadah',extracurricular:'Pramuka\nPaskibra\nPMR\nSeni dan budaya\nOlahraga',achievements:'Prestasi akademik dan nonakademik peserta didik\nKeikutsertaan dalam kompetisi tingkat daerah',agenda:'Awal tahun pelajaran\nKegiatan tengah semester\nPeringatan hari besar nasional',academicCalendar:'Semester ganjil dan genap\nUjian dan asesmen sekolah\nPembagian rapor\nLibur semester',schoolRules:'Datang tepat waktu\nBerpakaian sesuai ketentuan sekolah\nMenjaga kebersihan dan fasilitas\nMenghormati warga sekolah',libraryInfo:'Layanan peminjaman dan pengembalian buku\nKoleksi buku pelajaran dan bacaan\nJam layanan perpustakaan menyesuaikan jadwal sekolah',studentServices:'Layanan bimbingan konseling\nLayanan kesehatan sekolah / UKS\nInformasi beasiswa dan bantuan pendidikan\nLayanan pengaduan dan aspirasi siswa',parentServices:'Informasi komunikasi orang tua dan wali kelas\nPertemuan orang tua/wali\nInformasi perkembangan belajar peserta didik',digitalServices:'Unduh formulir dan dokumen sekolah\nAkses informasi akademik\nLayanan administrasi sekolah',ppdb:'Pendaftaran peserta didik baru dilaksanakan sesuai jadwal resmi sekolah.',ppdbYear:'2027/2028',ppdbStartDate:'',ppdbEndDate:'',ppdbAnnouncementDate:'',ppdbQuota:'',ppdbCost:'Gratis',ppdbMethod:'Online dan/atau datang langsung ke sekolah',ppdbPathways:'Jalur pendaftaran mengikuti ketentuan sekolah dan dinas pendidikan.',ppdbAge:'',ppdbNote:'Persyaratan usia, jalur seleksi, zonasi, dan dokumen disesuaikan dengan jenjang serta ketentuan dinas pendidikan yang berlaku.',ppdbRequirements:'Fotokopi akta kelahiran\nFotokopi kartu keluarga\nFotokopi ijazah/SKL atau surat keterangan dari sekolah asal\nPas foto terbaru\nDokumen pendukung sesuai ketentuan sekolah',ppdbSteps:'Mengisi formulir pendaftaran\nMenyerahkan atau mengunggah dokumen persyaratan\nVerifikasi berkas oleh panitia\nPengumuman hasil seleksi\nDaftar ulang bagi calon peserta didik yang diterima',ppdbContact:'Hubungi panitia PPDB melalui kantor atau WhatsApp sekolah.',ppdbLink:'',students:'',teachers:'',classrooms:'',established:'',map:'',navLabels:'Beranda\nProfil\nProgram Sekolah\nProgram Keahlian\nGTK & Siswa\nSarana Prasarana\nKegiatan Sekolah\nBerita\nGaleri\nKontak',topTags:'Berita Sekolah\nPrestasi Siswa\nPPDB\nKerjasama\nInovasi Sekolah\nGuru',tickerTitle:'Berita Terbaru',featureCategory:'BERITA SEKOLAH · PRESTASI SISWA',sidebarTabs:'Terbaru\nPopuler\nTrending',sidebarCategory:'BERITA SEKOLAH · KEGIATAN',footerText:'Website resmi sekolah — informasi, berita, dan layanan pendidikan.',theme:'#2563eb',themeAccent:'#f59e0b',themeBackground:'#f4f8ff',heroCaptions:''};
  function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function readDraft(){try{var raw=JSON.parse(localStorage.getItem(KEY)||'{}');var fields=raw&&raw.fields&&typeof raw.fields==='object'?raw.fields:raw;photos=raw&&raw.photos&&typeof raw.photos==='object'?raw.photos:{logo:'',hero:'',heroSlides:[],principal:'',gallery:[]};photos.heroSlides=Array.isArray(photos.heroSlides)?photos.heroSlides:(photos.hero?[photos.hero]:[]);photos.principal=photos.principal||'';photos.gallery=(photos.gallery||[]).map(function(x,i){return typeof x==='string'?{src:x,description:'Dokumentasi kegiatan sekolah '+(i+1)}:({src:x.src||'',description:x.description||('Dokumentasi kegiatan sekolah '+(i+1))});});return Object.assign({},defaults,fields||{});}catch(e){photos={logo:'',hero:'',heroSlides:[],principal:'',gallery:[]};return Object.assign({},defaults);}}
  function get(id){return document.getElementById(id);}
  function val(id){return get(id)?get(id).value:'';}
  function lines(v){return String(v||'').split(/\n+/).map(function(x){return x.trim();}).filter(Boolean);}
  function safeUrl(v){var s=String(v||'').trim();return /^https?:\/\//i.test(s)?esc(s):'';}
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
  function payload(){return {fields:current(),photos:photos,publicData:cleanPublicSchoolData(publicSchoolData)};}
  function saveDraft(){compressPhotos().then(function(){var data=payload(),slug=val('gws_slug')||data.fields.name;try{localStorage.setItem(KEY,JSON.stringify(data));}catch(e){}cloudRequest('POST',{slug:slug,payload:data,publish:false}).then(function(){status('Draft tersimpan aman di database akun sekolah ini (foto dikompres otomatis).');}).catch(function(e){status('Draft lokal tersimpan. Sinkronisasi server gagal: '+e.message);});});}
  function loadCloud(){cloudRequest('GET').then(function(r){if(!r.data)return;var d=r.data; savedSlug=d.slug||'';if(d.fields){Object.keys(d.fields).forEach(function(k){var el=get('gws_'+k);if(el)el.value=d.fields[k];});if(get('gws_theme'))get('gws_theme').value=d.fields.theme||defaults.theme;}if(d.photos)photos=d.photos;if(photos.logo)makeLogoTransparent(photos.logo,function(png){photos.logo=png;updatePreview();});if(d.publicData)publicSchoolData=cleanPublicSchoolData(d.publicData);photos.gallery=(photos.gallery||[]).map(function(x,i){return typeof x==='string'?{src:x,description:'Dokumentasi kegiatan sekolah '+(i+1)}:({src:x.src||'',description:x.description|| ('Dokumentasi kegiatan sekolah '+(i+1))});});renderGalleryEditor();var sl=get('gws_slug');if(sl)sl.value=savedSlug;buildPublicSchoolData().then(function(){return compressPhotos();}).then(function(){updatePreview();});if(d.is_published){var live='https://guru-smart-ai.web.id/s/'+encodeURIComponent(savedSlug);status('Website sudah online. Slug: '+savedSlug);var a=get('gws_public_link');if(a){a.href=live;a.textContent=savedSlug;a.title='Buka website sekolah';a.style.display='inline-block';}}else{status('Draft website dimuat dari akun sekolah.');}}).catch(function(e){status('Belum tersambung ke penyimpanan cloud: '+e.message);});}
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
      publicSchoolData={students:students.filter(function(x){return x&&String(x.name||x.nama||'').trim();}).map(function(x){return {name:String(x.name||x.nama||'').trim(),className:String(classMap[String(x.class_id)]||x.class_name||x.kelas||'').trim(),photo:safePublicPhoto(x)};}),teachers:teachers.map(function(x){return {name:String(x&& (x.name||x.nama)||'').trim(),photo:safePublicPhoto(x)};}).filter(function(x){return x.name;}),classes:classes.map(function(x){return {name:String(x.name||x.class_name||x.nama_kelas||'').trim()};}).filter(function(x){return x.name;})};
      return publicSchoolData;
    }).catch(function(){return publicSchoolData;});
    });
  }
  function scheduleSchoolDataSync(){
    if(schoolDataSyncTimer)clearTimeout(schoolDataSyncTimer);
    schoolDataSyncTimer=setTimeout(function(){
      if(!savedSlug||!get('gws_status'))return;
      buildPublicSchoolData().then(function(){var d=current(),slug=savedSlug,html=websiteHtml(d,photos,slug,publicSchoolData);return cloudRequest('POST',{slug:slug,payload:payload(),html:html,publish:true});}).then(function(){status('Data siswa/guru/kelas tersinkron otomatis ke website.');}).catch(function(e){console.warn('Sinkronisasi website sekolah:',e);});
    },1800);
  }
  function installSchoolDataAutoSync(){
    var db=window.DB;if(!db||db.__gwsAutoSync)return;db.__gwsAutoSync=true;
    ['insert','update','delete','delRow'].forEach(function(method){if(typeof db[method]!=='function')return;var original=db[method];db[method]=function(table){var args=arguments,result=original.apply(this,args);if(['students','classes','teachers'].indexOf(String(table))!==-1){Promise.resolve(result).then(function(){scheduleSchoolDataSync();});}return result;};});
  }
  function publish(){var d=current(),slug=val('gws_slug')||d.name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');status('Mengambil data siswa, guru, dan kelas...');buildPublicSchoolData().then(function(){return compressPhotos();}).then(function(info){var html=websiteHtml(d,photos,slug,publicSchoolData);var compact=info&&info.count&&info.after<info.before*.97;status('Sedang menerbitkan website'+(compact?' (foto dikompres otomatis: '+gwsMb(info.before)+' MB → '+gwsMb(info.after)+' MB)':'')+'...');return cloudRequest('POST',{slug:slug,payload:payload(),html:html,publish:true}).catch(function(e){var m=String(e&&e.message||e);if(/terlalu besar|too large|payload/i.test(m))throw new Error('Konten masih melebihi batas penyimpanan (±2 MB) setelah kompresi otomatis ('+gwsMb(gwsContentBytes()+gwsPhotoBytes())+' MB). Hapus beberapa foto galeri atau foto slideshow, lalu terbitkan lagi.');throw e;});}).then(function(r){savedSlug=r.slug;if(get('gws_slug'))get('gws_slug').value=r.slug;var link='https://guru-smart-ai.web.id/s/'+encodeURIComponent(r.slug);status('Website berhasil online. Slug: '+r.slug);var a=get('gws_public_link');if(a){a.href=link;a.textContent=r.slug;a.title='Buka Website Sekolah';a.style.display='inline-block';}}).catch(function(e){status('Publikasi gagal: '+e.message);});}
  function status(s){var n=get('gws_status');if(n)n.textContent=s;}
  function imageRead(file,cb){if(!file)return;if(!/^image\//.test(file.type)){status('Pilih file gambar.');return;}if(file.size>8*1024*1024){status('Ukuran setiap foto maksimal 8 MB.');return;}var r=new FileReader();r.onload=function(){var im=new Image();im.onload=function(){var max=1500,scale=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.width*scale));c.height=Math.max(1,Math.round(im.height*scale));c.getContext('2d').drawImage(im,0,0,c.width,c.height);cb(c.toDataURL('image/webp',.78));};im.onerror=function(){cb(String(r.result));};im.src=String(r.result);};r.onerror=function(){status('Foto gagal dibaca.');};r.readAsDataURL(file);}
  // Menghapus piksel latar putih/abu sangat muda pada berkas logo asli.
  // Tidak menggambar ulang atau mengganti bentuk/warna lambang.
  function makeLogoTransparent(src,cb){var im=new Image();im.onload=function(){var c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;var x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);var id=x.getImageData(0,0,c.width,c.height),a=id.data,w=c.width,h=c.height,n=w*h,seen=new Uint8Array(n),queue=new Uint32Array(n),head=0,tail=0;function pale(k){var q=k*4,r=a[q],g=a[q+1],b=a[q+2];return Math.min(r,g,b)>218&&Math.max(r,g,b)-Math.min(r,g,b)<34;}function seed(k){if(!seen[k]&&pale(k)){seen[k]=1;queue[tail++]=k;}}for(var xx=0;xx<w;xx++){seed(xx);seed((h-1)*w+xx);}for(var yy=0;yy<h;yy++){seed(yy*w);seed(yy*w+w-1);}while(head<tail){var k=queue[head++],px=k%w,py=(k/w)|0;a[k*4+3]=0;if(px>0)seed(k-1);if(px+1<w)seed(k+1);if(py>0)seed(k-w);if(py+1<h)seed(k+w);}x.putImageData(id,0,0);cb(c.toDataURL('image/png'));};im.onerror=function(){cb(src);};im.src=src;}
  /* === Kompresi otomatis foto: jaga total konten website di bawah batas penyimpanan (~2 MB).
     Foto dihitung dua kali saat publikasi (payload.photos + HTML), jadi anggaran dipasang 1,85 MB. === */
  var GWS_CONTENT_BUDGET=1.85*1024*1024;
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
          var c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*scale));c.height=Math.max(1,Math.round(h*scale));
          c.getContext('2d').drawImage(im,0,0,c.width,c.height);
          var type=keepPng?'image/png':(gwsWebpSupported()?'image/webp':'image/jpeg');
          var out=c.toDataURL(type,quality);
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
    if(photos.logo)arr.push({set:function(v){photos.logo=v;},src:photos.logo,maxW:480,q:.8,png:true});
    if(photos.hero)arr.push({set:function(v){photos.hero=v;},src:photos.hero,maxW:1280,q:.72,big:true});
    (photos.heroSlides||[]).forEach(function(s,i){if(s)arr.push({set:function(v){photos.heroSlides[i]=v;},src:s,maxW:1280,q:.72,big:true});});
    if(photos.principal)arr.push({set:function(v){photos.principal=v;},src:photos.principal,maxW:820,q:.74,big:true});
    (photos.gallery||[]).forEach(function(g,i){if(g&&g.src)arr.push({set:function(v){photos.gallery[i].src=v;},src:g.src,maxW:1080,q:.7});});
    return arr.filter(function(x){return typeof x.src==='string'&&x.src.slice(0,5)==='data:'&&x.src.length>40*1024;});
  }
  function gwsContentBytes(){try{return JSON.stringify(payload()).length;}catch(e){return 0;}}
  function gwsPhotoBytes(){var t=0;(function walk(o){if(!o||typeof o!=='object')return;Object.keys(o).forEach(function(k){var v=o[k];if(typeof v==='string'){if(v.slice(0,5)==='data:')t+=v.length;}else if(v&&typeof v==='object'){walk(v);}});})(photos);return t;}
  function gwsMb(n){return Math.round(n/10485.76)/100;}
  function compressPhotos(){
    var items=gwsPhotoItems();
    var before=gwsContentBytes()+gwsPhotoBytes();
    if(!items.length)return Promise.resolve({count:0,before:before,after:before});
    var round=0;
    function oneRun(ms,qs){
      return Promise.all(items.map(function(it){
        return compressDataUri(it.src,Math.max(it.png?400:(it.big?760:520),Math.round(it.maxW*ms)),Math.max(.42,Math.round(it.q*qs*100)/100),it.png).then(function(out){it.out=out;});
      }));
    }
    function finish(){
      items.forEach(function(it){if(it.out)it.set(it.out);});
      var after=gwsContentBytes()+gwsPhotoBytes();
      return Promise.resolve({count:items.length,before:before,after:after});
    }
    function loop(){
      return oneRun(Math.pow(.8,round),Math.pow(.85,round)).then(function(){
        if(gwsContentBytes()+gwsPhotoBytes()<=GWS_CONTENT_BUDGET||round>=5)return finish();
        round++;return loop();
      });
    }
    return loop();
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
      var m=s.match(/^([\s\S]*?[.!?])(?:\s+([\s\S]+))?$/);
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
    var pfOpenInline=' onclick="(function(w,f){if(window.__pfOpen){window.__pfOpen()}else{if(w)w.style.display=\'\';if(f)f.scrollIntoView({behavior:\'smooth\',block:\'start\'})}})(document.getElementById(\'pfFormWrap\'),document.getElementById(\'ppdb-form\'));return false"';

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
        slideEls+='<div class="slide'+(i===0?' on':'')+'" style="background-image:url(\''+esc(sl.src)+'\')" data-full="'+esc(sl.src)+'" data-caption="'+esc(desc)+'" title="Klik untuk memperbesar foto">'+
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
      return '<article class="minipost"><span class="minithumb" style="background-image:url(\''+esc(img?img.src:'')+'\')" '+(img?'data-full="'+esc(img.src)+'" data-caption="'+esc(t)+'" title="Klik untuk memperbesar foto"':'')+'>'+(img?'':'<svg class="ic" viewBox="0 0 24 24"><path d="M4 5h16v14H4z" fill="none" stroke="currentColor" stroke-width="2"/></svg>')+'</span>'+
        '<div class="minibody"><span class="badge sm">'+slideBadge+'</span><h4><a href="#berita">'+esc(t)+'</a></h4></div></article>';
    }).join('');

    /* kartu berita utama */
    var newsCards=newsLines.map(function(t,i){
      var img=gallery[i%Math.max(gallery.length,1)];
      return '<article class="newscard" data-search="'+esc(String(t).toLowerCase())+'">'+
        '<span class="card-thumb" style="background-image:url(\''+esc(img?img.src:'')+'\')" '+(img?'data-full="'+esc(img.src)+'" data-caption="'+esc(t)+'" title="Klik untuk memperbesar foto"':'')+'><span class="badge">'+slideBadge+'</span></span>'+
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
    var CSS=`<style>
  :root{--primary:${primary};--accent:${accent};--bg:${pagebg};--ink:#17233b;--ink2:#5c6b82;--line:#ffffff8c;--glass:rgba(255,255,255,.72);--glass2:rgba(255,255,255,.5);--glassline:rgba(255,255,255,.85);--glassdark:rgba(10,16,32,.55);--shadow:0 18px 44px -18px rgba(37,80,180,.25);--shadow-lg:0 34px 84px -34px rgba(23,42,90,.38);--grad:linear-gradient(120deg,var(--primary),var(--accent));--radius:22px;--white:#fff}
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
  </style>`;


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
      if(/^https?:\/\/.+(google\.com\/maps|goo\.gl\/maps)/i.test(mapSrc)){
        var embed=mapSrc.replace(/https?:\/\/(www\.)?google\.com\/maps/i,'https://maps.google.com/maps').replace(/goo\.gl\/maps/i,'https://maps.google.com/maps?q=');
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
        '<div class="aboutcols"><div>'+(String(d.about||'').trim()?'<p style="margin-top:0">'+esc(d.about).replace(/\n/g,'<br>')+'</p>':'')+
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
      '/* kalender widget */var cb=d.getElementById("calbox");if(cb){var cy=now.getFullYear(),cm=now.getMonth();function draw(){var first=new Date(cy,cm,1),days=new Date(cy,cm+1,0).getDate();var h="<table class=\\"cal\\"><caption>"+bulan[cm]+" "+cy+"</caption><tr>";["Se","Se","Ra","Ka","Ju","Sa","Mi"].forEach(function(x){h+="<th>"+x+"</th>"});h+="</tr><tr>";var off=(first.getDay()+6)%7;for(var i=0;i<off;i++)h+="<td></td>";for(var dd=1;dd<=days;dd++){var dow=(off+dd-1)%7;var cls=(dd===now.getDate()&&cm===now.getMonth()&&cy===now.getFullYear())?"today":"";h+=(dow===0?"</tr><tr>":"")+"<td class=\\""+cls+"\\"><b>"+dd+"</b></td>"}h+="</tr></table>";h+="<div class=\\"cal-nav\\"><button type=\\"button\\" id=\\"calPrev\\">‹ Sebelumnya</button><button type=\\"button\\" id=\\"calNext\\">Berikutnya ›</button></div>";cb.innerHTML=h;d.getElementById("calPrev").addEventListener("click",function(){cm--;if(cm<0){cm=11;cy--}draw()});d.getElementById("calNext").addEventListener("click",function(){cm++;if(cm>11){cm=0;cy++}draw()})}draw()}'+
      '/* tab sidebar */$$(".wtab").forEach(function(b){b.addEventListener("click",function(){$$(".wtab").forEach(function(x){x.classList.remove("on");x.style.background="";x.style.color=""});b.classList.add("on");b.style.background="var(--primary)";b.style.color="#fff";$$(".tabpane").forEach(function(p){p.classList.toggle("on",p.getAttribute("data-pane")===b.getAttribute("data-tab"))})})});'+
      '/* lightbox kaca: foto + deskripsi; navigasi untuk galeri */var lb=d.getElementById("lightbox"),lbImg=d.getElementById("lbImg"),lbCap=d.getElementById("lbCap"),lbCount=d.getElementById("lbCount"),lbPrev=d.getElementById("lbPrev"),lbNext=d.getElementById("lbNext");var lbList=[],lbIdx=0,lbMode="single";function lbUpdate(){var nav=lbMode==="nav";lbPrev.style.display=nav?"":"none";lbNext.style.display=nav?"":"none";lbCount.style.display=nav?"":"none";if(nav){lbCount.textContent=(lbIdx+1)+" / "+lbList.length;lbImg.style.display="";lbImg.src=lbList[lbIdx].src;lbCap.textContent=lbList[lbIdx].caption||""}}function lbShow(src,cap,list,idx){lb.classList.add("show");lbList=list||[];lbIdx=idx||0;lbMode=(list&&list.length>1)?"nav":"single";if(src){lbImg.style.display="";lbImg.src=src}else{lbImg.style.display="none";lbImg.removeAttribute("src")}lbCap.textContent=cap||"";lbUpdate()}function lbClose(){lb.classList.remove("show");lbImg.src=""}d.getElementById("lbClose").addEventListener("click",lbClose);lb.addEventListener("click",function(e){if(e.target===lb)lbClose()});lbPrev.addEventListener("click",function(){lbIdx=(lbIdx-1+lbList.length)%lbList.length;lbUpdate()});lbNext.addEventListener("click",function(){lbIdx=(lbIdx+1)%lbList.length;lbUpdate()});'+
      'var galItems=$$(".gal-item").map(function(f){return {src:f.getAttribute("data-full"),caption:f.getAttribute("data-caption")||""}});$$(".gal-item").forEach(function(f,i){f.addEventListener("click",function(){lbShow(f.getAttribute("data-full"),f.getAttribute("data-caption")||"",galItems,i)})});'+
      '$$("[data-full]").forEach(function(el){if(el.classList.contains("gal-item"))return;el.addEventListener("click",function(){lbShow(el.getAttribute("data-full"),el.getAttribute("data-caption")||"")})});'+
      '$$("[data-open=news]").forEach(function(a){a.addEventListener("click",function(){lbShow(null,a.getAttribute("data-text")||"")})});'+
      '/* pencarian overlay */var so=d.getElementById("searchOverlay"),ov=d.getElementById("ovInput"),res=d.getElementById("ovResults");function doSearch(q){q=(q||"").toLowerCase().trim();if(!q){res.innerHTML="<div class=\\"search-none\\">Ketik kata kunci untuk mencari.</div>";return}var pool=[];$$("#newsgrid .newscard").forEach(function(c){var t=c.querySelector(".card-title").textContent.trim();if(t.toLowerCase().indexOf(q)>-1)pool.push(t)});$$(".trends a").forEach(function(a){var t=a.textContent.trim();if(t.toLowerCase().indexOf(q)>-1&&pool.indexOf(t)<0)pool.push(t)});var secs=$$("section.block h2");secs.forEach(function(h){var t=h.textContent.trim();if(t.toLowerCase().indexOf(q)>-1&&pool.indexOf(t)<0)pool.push(t)});res.innerHTML=pool.length?pool.slice(0,10).map(function(t){return "<a href=\\"#berita\\" data-close>"+escjs(t)+"</a>"}).join(""):"<div class=\\"search-none\\">Tidak ditemukan hasil untuk \\""+escjs(q)+"\\".</div>";$$("[data-close]").forEach(function(a){a.addEventListener("click",function(){so.classList.remove("show")})})}function escjs(s){return s.replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;","\\"":"&quot;"}[c]})}var soBtn=d.getElementById("searchOpen");if(soBtn)soBtn.addEventListener("click",function(){so.classList.add("show");setTimeout(function(){ov.focus()},50)});d.getElementById("ovGo").addEventListener("click",function(){doSearch(ov.value)});ov.addEventListener("keydown",function(e){if(e.key==="Enter")doSearch(ov.value)});so.addEventListener("click",function(e){if(e.target===so)so.classList.remove("show")});'+
      '/* pencarian inline sidebar */var is=d.getElementById("inlineSearch"),ig=d.getElementById("inlineGo");if(ig)ig.addEventListener("click",function(){so.classList.add("show");ov.value=is.value;doSearch(ov.value)});if(is)is.addEventListener("keydown",function(e){if(e.key==="Enter"){so.classList.add("show");ov.value=is.value;doSearch(ov.value)}});'+
      '/* filter kartu berita via tag trending / kategori */$$("[data-trend]").forEach(function(a){a.addEventListener("click",function(){var q=a.getAttribute("data-trend").toLowerCase();$$("#newsgrid .newscard").forEach(function(c){c.style.display=c.getAttribute("data-search").indexOf(q)>-1||q.indexOf(c.getAttribute("data-search"))>-1?"":"none"})})});'+
      '/* esc menutup lightbox, pencarian, dan panel admin */d.addEventListener("keydown",function(e){if(e.key==="Escape"){lbClose();so.classList.remove("show");var ax=d.getElementById("admOverlay");if(ax)ax.classList.remove("show")}});'+
      '/* back to top */var tt=d.getElementById("toTop");window.addEventListener("scroll",function(){tt.classList.toggle("show",window.scrollY>480)}, {passive:true});tt.addEventListener("click",function(){window.scrollTo({top:0,behavior:"smooth"})});'+
      '/* panel akses admin: tombol topbar + tautan footer */var admO=d.getElementById("admOverlay");function admShow(v){if(admO)admO.classList.toggle("show",v)}var admB=d.getElementById("adminOpen");if(admB)admB.addEventListener("click",function(){admShow(true)});var admF=d.getElementById("footerAdmin");if(admF)admF.addEventListener("click",function(e){e.preventDefault();admShow(true)});var admX=d.getElementById("admClose");if(admX)admX.addEventListener("click",function(){admShow(false)});if(admO)admO.addEventListener("click",function(e){if(e.target===admO)admShow(false)});'+
      '/* formulir pendaftaran online — kirim ke server sekolah (atau simpan lokal pada mode demo) */var PFB_API="https://guru-smart-ai.web.id/api/school-site/ppdb",PFB_SLUG="'+slug.replace(/[^a-z0-9_-]/gi,"")+'",PFB_DEMO='+demoMode+';'+
      'var PFB_NAME='+JSON.stringify(String(d.name||'Nama Sekolah'))+',PFB_YEAR='+JSON.stringify(String(d.ppdbYear||''))+';'+
      'var pff=d.getElementById("pfForm"),pfBan=d.getElementById("pfBanner"),pfOK=d.getElementById("pfSuccess"),pfFld=d.getElementById("pfFields");function pfW(el){return el?el.closest(".pf-field")||el.closest(".pf-doc"):null}function pfMark(el,msg){var w=pfW(el);if(w){w.classList.add("bad");var er=w.querySelector(".pf-err");if(er&&msg)er.textContent=msg}}function pfClearBad(){$$(".pf-field.bad,.pf-doc.bad").forEach(function(x){x.classList.remove("bad")})}'+
      'var pfDocs={};function pfReadDoc(key,inp){var f=inp.files&&inp.files[0],st=d.getElementById("pf_st_"+key);if(!f){delete pfDocs[key];if(st)st.textContent="";return}var okfmt=/^application\\/pdf$|^image\\/(jpeg|png)$/.test(f.type);if(!okfmt||f.size>2.2*1024*1024){var w=inp.closest(".pf-doc");w.classList.add("bad");var er=w.querySelector(".pf-err");if(er)er.textContent=okfmt?"Ukuran berkas maksimal 2 MB.":"Format harus PDF, JPG, atau PNG.";inp.value="";return}var r=new FileReader();r.onload=function(){var done=function(o,nm){pfDocs[key]={name:nm,data:o};if(st)st.textContent="✓ Terlampir: "+nm+" ("+Math.round(o.length/1365)+" KB)"};if(/^image\\/(jpeg|png)$/.test(f.type)){var im=new Image();im.onload=function(){var mx=1300,sc=Math.min(1,mx/Math.max(im.width,im.height)),c=d.createElement("canvas");c.width=Math.max(1,Math.round(im.width*sc));c.height=Math.max(1,Math.round(im.height*sc));c.getContext("2d").drawImage(im,0,0,c.width,c.height);var out=c.toDataURL("image/jpeg",.82);done(out,f.name.replace(/\\\.[^.]+$/,"")+".jpg")};im.onerror=function(){done(String(r.result),f.name)};im.src=String(r.result)}else{done(String(r.result),f.name)}};r.readAsDataURL(f)}$$(".pf-doc input[type=file]").forEach(function(inp){inp.addEventListener("change",function(){var w=inp.closest(".pf-doc");w.classList.remove("bad");pfReadDoc(inp.getAttribute("data-doc"),inp)})});'+
      'if(pff)pff.addEventListener("submit",function(ev){ev.preventDefault();pfClearBad();var bad=[];var v=function(id){var el=d.getElementById(id);return el?(el.value||"").trim():""};var need=function(id,label,rx,ems){var el=d.getElementById(id),val=(el&&el.value||"").trim();if(!val||(rx&&!rx.test(val))){pfMark(el,!val?("Kolom "+label+" wajib diisi."):(ems||"Format "+label+" tidak sesuai."));bad.push(el);return""}return val};'+
      'var a={fullName:need("pf_full","Nama Lengkap"),gender:need("pf_gender","Jenis Kelamin"),birthPlace:need("pf_bp","Tempat Lahir"),birthDate:need("pf_bd","Tanggal Lahir"),nisn:need("pf_nisn","NISN",/^\\\d{10}$/,"NISN harus tepat 10 digit angka."),nik:need("pf_nik","NIK",/^\\\d{16}$/,"NIK harus tepat 16 digit angka."),address:need("pf_addr","Alamat Lengkap"),originSchool:need("pf_origin","Asal Sekolah"),pathway:need("pf_path","Jalur Pendaftaran"),fatherName:need("pf_ayah","Nama Ayah"),motherName:need("pf_ibu","Nama Ibu"),parentPhone:need("pf_wa","WhatsApp Orang Tua/Wali",/^[0-9+\\\-\\\s]{8,20}$/,"Gunakan 8-20 karakter angka (contoh: 081234567890)."),religion:v("pf_religion"),graduationYear:v("pf_gradyear"),major:v("pf_major"),studentPhone:v("pf_siswa_wa"),parentJob:v("pf_job"),guardianName:v("pf_guardian"),parentEmail:v("pf_email"),notes:v("pf_notes")};'+
      'var ag=d.getElementById("pf_agree");if(ag&&!ag.checked){pfMark(ag,"Centang pernyataan kebenaran data untuk melanjutkan.");bad.push(ag)}'+
      '["photo","kk","akta"].forEach(function(k){if(!pfDocs[k]){var box=d.querySelector("[data-docbox="+k+"]");if(box){box.classList.add("bad");var er=box.querySelector(".pf-err");if(er)er.textContent="Dokumen ini wajib diunggah (PDF/JPG/PNG)."}bad.push(box)}});'+
      'function pfFail(msg){pfBan.className="pf-banner err";pfBan.textContent=msg;if(bad.length&&bad[0])bad[0].scrollIntoView({behavior:"smooth",block:"center"})}if(bad.length){pfFail("Periksa kembali kolom bertanda merah — ada data wajib yang belum lengkap atau tidak sesuai format.");return}a.documents={};["photo","kk","akta","certificate"].forEach(function(k){if(pfDocs[k])a.documents[k]=pfDocs[k]});'+
      'var pfBtn=d.getElementById("pfSubmit"),pfBtnHtml=pfBtn.innerHTML;pfBtn.disabled=true;pfBtn.innerHTML="Mengirim pendaftaran...";function pfDone(reg,note){pfFld.style.display="none";pfSetOpen(false);pfBan.className="pf-banner ok";pfBan.textContent="Pendaftaran berhasil dikirim. "+(note||"");d.getElementById("pfRegNo").textContent=reg;var rows=[["Nama Calon Siswa",a.fullName],["NISN / NIK",a.nisn+" / "+a.nik],["Tempat, Tanggal Lahir",a.birthPlace+", "+a.birthDate],["Asal Sekolah",a.originSchool],["Jalur Pendaftaran",a.pathway],["Kompetensi Keahlian",a.major||"—"],["WhatsApp Orang Tua/Wali",a.parentPhone],["Dokumen Terlampir",Object.keys(a.documents).length+" berkas"]];d.getElementById("pfSum").innerHTML=rows.map(function(r){return "<div><span>"+escjs(r[0])+"</span><b>"+escjs(r[1])+"</b></div>"}).join("");pfOK.classList.add("show");pfOK.scrollIntoView({behavior:"smooth",block:"center"})}'+
      'if(PFB_DEMO){var reg="PPDB-DEMO-"+String(Date.now()).slice(-6);try{var arr=JSON.parse(localStorage.getItem("gs_ppdb_demo_v1")||"[]");arr.push({registration_no:reg,applicant:a,status:"Menunggu Verifikasi",created_at:new Date().toISOString()});localStorage.setItem("gs_ppdb_demo_v1",JSON.stringify(arr))}catch(e2){}pfDone(reg,"(Mode pratinjau: data disimpan lokal di browser ini dan belum dikirim ke server sekolah.)")}else{fetch(PFB_API,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({slug:PFB_SLUG,applicant:a})}).then(function(r){return r.json().then(function(j){if(!r.ok)throw new Error(j.error||("Pendaftaran gagal (HTTP "+r.status+")."));return j})}).then(function(j){pfDone(j.registration_no||"-",j.message||"")}).catch(function(err){pfFail("Pendaftaran gagal dikirim: "+err.message+" — Silakan coba lagi atau daftar langsung melalui panitia PPDB.");pfBtn.disabled=false;pfBtn.innerHTML=pfBtnHtml})}});'+
      'var pfR=d.getElementById("pfReset");if(pfR)pfR.addEventListener("click",function(){pff.reset();pfDocs={};$$(".pf-file").forEach(function(x){x.textContent=""});pfClearBad();pfBan.className="pf-banner"});'+

      'var pfWrap=d.getElementById("pfFormWrap"),pfTg=d.getElementById("pfToggle");function pfSetOpen(v){if(pfWrap)pfWrap.style.display=v?"":"none";if(pfTg)pfTg.textContent=v?"\u25b4 Tutup Formulir":"\u25be Isi Formulir Sekarang";if(v&&pfWrap)pfWrap.scrollIntoView({behavior:"smooth",block:"start"})}'+
      'if(pfTg)pfTg.addEventListener("click",function(){pfSetOpen(pfWrap.style.display==="none")});'+
      'function pfHashOpen(){if(location.hash==="#ppdb-form")pfSetOpen(true)}window.addEventListener("hashchange",pfHashOpen);pfHashOpen();'+
      '/* panel daftar online: kepala panel ikut bisa diklik untuk membuka formulir */var pfHead=d.querySelector(".pf-wrap .pf-head");if(pfHead){pfHead.setAttribute("title","Klik untuk membuka formulir pendaftaran online");pfHead.addEventListener("click",function(){pfSetOpen(true)})}'+
      'window.__pfOpen=function(){pfSetOpen(true)};'+
      '/* semua tautan #anchor digerakkan manual (scrollIntoView) — navigasi fragment dinonaktifkan agar menu, tombol Guru/Peserta Didik/Daftar Online tetap bekerja di pratinjau srcdoc (about:srcdoc tidak mendukung navigasi fragment; tanpa ini iframe pratinjau memuat halaman induk dan pratinjau hilang) */'+
      'd.addEventListener("click",function(e){var t=e.target;if(!t||!t.closest)return;var a=t.closest("a[href^=\\"#\\"]");if(!a)return;if(a.hasAttribute&&a.hasAttribute("onclick"))return;var h=a.getAttribute("href");if(!h||h==="#")return;var el=null;try{el=d.querySelector(h)}catch(err){}if(!el)return;e.preventDefault();el.scrollIntoView({behavior:"smooth",block:"start"})},true);'+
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
      '})();<\/script></body></html>';

    return generated;
  }

  function render(){
    installSchoolDataAutoSync();
    buildPublicSchoolData().then(function(){updatePreview();});
    var c=get('content');if(!c)return;
    var d=readDraft();
    var fields=[['name','Nama Sekolah'],['tagline','Slogan / Tagline'],['npsn','NPSN'],['level','Jenjang Pendidikan'],['address','Alamat Sekolah'],['phone','Nomor Telepon / WhatsApp'],['email','Email Sekolah'],['principal','Nama Kepala Sekolah'],['about','Profil / Sejarah Sekolah'],['vision','Visi Sekolah'],['mission','Misi Sekolah (satu poin per baris)'],['programs','Program Unggulan (satu program per baris)'],['news','Berita / Pengumuman (satu berita per baris)'],['welcome','Sambutan Kepala Sekolah'],['facilities','Fasilitas Sekolah (satu fasilitas per baris)'],['extracurricular','Ekstrakurikuler (satu kegiatan per baris)'],['achievements','Prestasi Sekolah (satu prestasi per baris)'],['agenda','Agenda Sekolah (satu agenda per baris)'],['academicCalendar','Kalender Akademik (satu kegiatan per baris)'],['schoolRules','Tata Tertib Sekolah (satu aturan per baris)'],['libraryInfo','Informasi Perpustakaan (satu layanan per baris)'],['studentServices','Layanan Peserta Didik (satu layanan per baris)'],['parentServices','Layanan Orang Tua / Wali (satu layanan per baris)'],['digitalServices','Layanan Digital & Administrasi (satu layanan per baris)'],['ppdb','Pengantar / Informasi PPDB'],['ppdbYear','Tahun Pelajaran PPDB'],['ppdbStartDate','Tanggal Mulai Pendaftaran'],['ppdbEndDate','Tanggal Akhir Pendaftaran'],['ppdbAnnouncementDate','Tanggal Pengumuman'],['ppdbQuota','Kuota Penerimaan'],['ppdbCost','Biaya Pendaftaran'],['ppdbMethod','Cara Pendaftaran'],['ppdbPathways','Jalur Pendaftaran'],['ppdbAge','Ketentuan Usia Calon Peserta Didik'],['ppdbNote','Catatan / Ketentuan PPDB'],['ppdbRequirements','Persyaratan (satu dokumen per baris)'],['ppdbSteps','Alur Pendaftaran (satu langkah per baris)'],['ppdbContact','Kontak Panitia PPDB'],['ppdbLink','Link Formulir Pendaftaran'],['students','Jumlah Peserta Didik'],['teachers','Jumlah Guru / Tenaga Pendidik'],['classrooms','Jumlah Ruang Kelas'],['established','Tahun Berdiri'],['map','Link Google Maps'],['navLabels','Nama Menu Navigasi (satu menu per baris, urut sesuai menu)'],['heroCaptions','Deskripsi Slide Foto Utama (satu baris per slide, urut sesuai unggahan)'],['topTags','Top Tags / Label Populer (satu tag per baris)'],['tickerTitle','Judul Bar Berita Terbaru'],['featureCategory','Label kategori pada foto berita utama'],['sidebarTabs','Tab sidebar (Terbaru, Populer, Trending; satu per baris)'],['sidebarCategory','Label kategori berita sidebar'],['footerText','Deskripsi Footer Website'],['facebook','Link Facebook'],['instagram','Link Instagram'],['youtube','Link YouTube']];
    var controls=fields.map(function(f){var multi=['about','vision','mission','programs','news','welcome','facilities','extracurricular','achievements','agenda','academicCalendar','schoolRules','libraryInfo','studentServices','parentServices','digitalServices','ppdb','ppdbRequirements','ppdbSteps','ppdbContact','ppdbPathways','ppdbNote','navLabels','topTags','sidebarTabs','heroCaptions'].indexOf(f[0])>=0;return '<label class="gws-field"><span>'+f[1]+'</span>'+(multi?'<textarea id="gws_'+f[0]+'" rows="'+(f[0]==='about'||f[0]==='news'?3:4)+'">'+esc(d[f[0]])+'</textarea>':'<input id="gws_'+f[0]+'" value="'+esc(d[f[0]])+'" '+(f[0]==='email'?'type="email"':(['ppdbStartDate','ppdbEndDate','ppdbAnnouncementDate'].indexOf(f[0])>=0?'type="date"':''))+'>')+'</label>';}).join('');
    var paletteHtml=GS_THEME_PRESETS.map(function(x,i){return '<button type="button" class="gws-swatch" data-i="'+i+'" title="'+x[0]+'" aria-label="Palet '+x[0]+'" style="background:linear-gradient(135deg,'+x[1]+' 0 55%,'+x[2]+' 55% 85%,'+x[3]+' 85% 100%)"></button>';}).join('');
    c.innerHTML='<div class="gws-shell"><style>.gws-shell{width:calc(100% - 32px)!important;max-width:1180px!important;margin:18px auto!important;color:#172b49;padding:12px!important;background-image:radial-gradient(circle at 1px 1px,rgba(32,104,166,.055) 1px,transparent 0);background-size:22px 22px} .gws-head{position:relative;overflow:hidden;padding:16px 20px!important;border-radius:14px!important;color:white;background:linear-gradient(118deg,#09264b 0%,#145b91 56%,#237bb5 100%);box-shadow:0 20px 48px #123e672b;border:1px solid #ffffff35} .gws-head:before{content:"";position:absolute;inset:0;pointer-events:none;opacity:.22;background:repeating-linear-gradient(135deg,transparent 0 18px,#c9e7ff 19px 20px,transparent 21px 38px),radial-gradient(circle at 88% 22%,#b9e7ff 0 3px,transparent 4px);mask-image:linear-gradient(90deg,transparent,#000)} .gws-head>*{position:relative}.gws-head h2{letter-spacing:-.7px;text-shadow:0 2px 12px #001a3a55}.gws-head p{max-width:900px;line-height:1.7} .gws-layout{align-items:start} .gws-panel{border:1px solid #dbe7f3;border-radius:20px;box-shadow:0 12px 32px #153b6110} .gws-panel h3{display:flex;align-items:center;gap:9px;padding-bottom:12px;border-bottom:1px solid #e8eff7} .gws-field input,.gws-field textarea,.gws-field select{border-color:#d5e2f0;background:linear-gradient(180deg,#fff,#f8fbff);border-radius:11px} .gws-btn{transition:transform .18s,box-shadow .18s,background .18s;border:1px solid #d9e5f1} .gws-btn:hover{transform:translateY(-1px);box-shadow:0 7px 16px #173b6120} .gws-btn.primary{background:linear-gradient(110deg,#1264a4,#218bd0);border-color:#218bd0} .gws-btn.dark{background:linear-gradient(110deg,#102b4d,#1d4770)} .gws-preview{box-shadow:inset 0 0 0 5px #f4f8fc} .gws-admin-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin:16px 0} .gws-stat{background:linear-gradient(145deg,#fff,#f2f8ff);border:1px solid #dce9f6;border-radius:15px;padding:14px 16px;box-shadow:0 7px 20px #163d650b} .gws-stat b{display:block;color:#125b91;font-size:22px;line-height:1.2}.gws-stat span{display:block;color:#647b95;font-size:11px;font-weight:800;letter-spacing:.7px;text-transform:uppercase;margin-top:5px} @media(max-width:650px){.gws-admin-stats{grid-template-columns:repeat(2,minmax(0,1fr))}}.gws-head h2{font-size:clamp(24px,3vw,34px);font-weight:900;margin:8px 0}.gws-head>div:first-child{font-size:10px!important;letter-spacing:1.2px!important;line-height:1.35!important}.gws-head h2{font-size:clamp(22px,2.1vw,30px)!important;line-height:1.18!important;margin:8px 0 7px!important;letter-spacing:-.5px!important}.gws-head p{font-size:12px!important;line-height:1.5!important;max-width:850px!important;margin:0 0 10px!important}.gws-head>div:last-child{gap:6px!important}.gws-head>div:last-child span{font-size:10px!important;line-height:1.25!important;font-weight:750!important;padding:6px 9px!important;border-radius:8px!important;background:#ffffff16;border:1px solid #ffffff30}@media(max-width:650px){.gws-head h2{font-size:21px!important;line-height:1.2!important}.gws-head>div:first-child{font-size:10px!important}.gws-head p{font-size:12px!important;line-height:1.5!important}}.gws-head p{color:#dbeafe}.gws-layout{display:grid;grid-template-columns:minmax(0,1fr) minmax(320px,.9fr);gap:18px;margin-top:18px}.gws-panel{background:white;border:1px solid #e5eaf2;border-radius:20px;padding:20px;box-shadow:0 8px 25px #0f172a0a;min-width:0}.gws-panel h3{font-size:18px;font-weight:800;margin:0 0 14px;color:#173b68}.gws-fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.gws-field{display:flex;flex-direction:column;gap:6px;font-size:13px;font-weight:700;color:#475569}.gws-field input,.gws-field textarea,.gws-field select{width:100%;border:1px solid #d8e1ed;border-radius:10px;padding:10px 12px;font:inherit;font-weight:400;color:#172554;background:#fbfdff;outline:none}.gws-field input:focus,.gws-field textarea:focus{border-color:#3984d6;box-shadow:0 0 0 3px #3984d620}.gws-field textarea{resize:vertical}.gws-wide{grid-column:1/-1}.gws-upload{border:1px dashed #9db4d0;border-radius:13px;padding:12px;background:#f8fbff}.gws-upload input{font-size:12px;max-width:100%}.gws-actions{display:flex;gap:9px;flex-wrap:wrap;margin-top:16px}.gws-btn{border:0;border-radius:10px;padding:11px 15px;font-weight:800;cursor:pointer;background:#eaf1fa;color:#173b68}.gws-btn.primary{background:linear-gradient(110deg,#1764a5,#2d83ca);color:white}.gws-btn.dark{background:#122b4c;color:white}.gws-preview{width:100%;height:720px;border:1px solid #dce5f0;border-radius:14px;background:white}.gws-note{font-size:12px;color:#64748b;margin-top:9px}.gws-status{font-size:13px;color:#16734b;margin-top:10px;min-height:20px}@media(max-width:950px){.gws-layout{grid-template-columns:1fr}.gws-preview{height:620px}}@media(max-width:560px){.gws-fields{grid-template-columns:1fr}.gws-head{padding:21px}.gws-panel{padding:14px}.gws-wide{grid-column:auto}}.gws-shell{padding:16px 12px 30px;border-radius:28px;background:radial-gradient(ellipse at 8% 0%,#dbeafe 0,transparent 36%),radial-gradient(ellipse at 95% 20%,#bfdbfe 0,transparent 30%),linear-gradient(135deg,#edf5ff,#e8f0fa 58%,#f8fbff);border:1px solid #ffffffb8;box-shadow:0 24px 70px #0b2d5018}.gws-head{background:linear-gradient(120deg,rgba(5,26,57,.96),rgba(15,83,135,.9) 58%,rgba(38,137,190,.86));border:1px solid #ffffff65;border-radius:26px;box-shadow:0 24px 55px #0a31552c,inset 0 1px 0 #ffffff40;backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px)}.gws-admin-stats{gap:14px}.gws-stat{background:rgba(255,255,255,.64);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);border:1px solid #ffffffd9;border-radius:19px;box-shadow:0 14px 32px #173d6512,inset 0 1px 0 #fff}.gws-stat b{font-size:25px;color:#0877b8}.gws-panel{background:rgba(255,255,255,.68);backdrop-filter:blur(22px);-webkit-backdrop-filter:blur(22px);border:1px solid #ffffffdc;border-radius:24px;box-shadow:0 18px 48px #153b6118,inset 0 1px 0 #fff}.gws-field input,.gws-field textarea,.gws-field select{background:rgba(255,255,255,.82);border:1px solid #cbdff2;border-radius:13px;box-shadow:inset 0 1px 3px #1c4c7510}.gws-field input:focus,.gws-field textarea:focus{border-color:#38a1df;box-shadow:0 0 0 4px #38a1df22,0 8px 20px #1c4c7510}.gws-upload{background:rgba(239,247,255,.76);border:1px dashed #80add2;border-radius:16px}.gws-btn{border:1px solid #ffffffa8;border-radius:13px;box-shadow:0 7px 18px #143b6112;transition:transform .2s,box-shadow .2s}.gws-btn:hover{transform:translateY(-2px);box-shadow:0 12px 24px #143b6120}.gws-btn.primary{background:linear-gradient(115deg,#0872b9,#31a4df);box-shadow:0 9px 22px #0872b933}.gws-btn.dark{background:linear-gradient(115deg,#09284b,#1b5684)}.gws-preview{border:1px solid #fff;border-radius:18px;box-shadow:0 12px 35px #143b6118,inset 0 0 0 5px #f4f8fc}@media(max-width:650px){.gws-shell{padding:8px}.gws-head{border-radius:20px}.gws-panel{border-radius:18px}}.gws-layout{display:grid!important;grid-template-columns:minmax(460px,1.12fr) minmax(420px,.88fr)!important;gap:22px!important;align-items:start!important}.gws-layout>.gws-panel{min-width:0}.gws-layout>.gws-panel:last-child{position:sticky!important;top:12px!important;align-self:start!important;max-height:calc(100vh - 24px)!important;overflow-y:auto!important;overscroll-behavior:contain!important;z-index:20!important}.gws-layout>.gws-panel:last-child h3{position:sticky;top:-1px;z-index:2;background:rgba(255,255,255,.96);padding-top:4px}.gws-preview{display:block!important;width:100%!important;height:calc(100vh - 150px)!important;min-height:620px!important;max-height:860px!important;aspect-ratio:auto!important;background:#fff}@media(max-width:950px){.gws-layout>.gws-panel:last-child{position:relative!important;top:auto!important;max-height:none!important;overflow:visible!important}.gws-preview{height:78vh!important;min-height:520px!important;max-height:760px!important}}.gws-fields{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:15px!important}.gws-field{min-width:0!important;gap:8px!important;line-height:1.45!important;font-size:13px!important}.gws-field input:not([type=color]):not([type=file]),.gws-field select{box-sizing:border-box!important;width:100%!important;min-height:44px!important;padding:11px 13px!important;font-size:14px!important;line-height:1.4!important}.gws-field textarea{box-sizing:border-box!important;width:100%!important;min-height:118px!important;padding:12px 13px!important;font-size:14px!important;line-height:1.55!important}.gws-field input:focus,.gws-field textarea:focus,.gws-field select:focus{outline:none!important;border-color:#168bd0!important;box-shadow:0 0 0 3px #168bd022!important}.gws-panel{padding:20px!important}.gws-actions{gap:10px!important}.gws-btn{min-height:42px!important;padding:11px 15px!important}.gws-note{line-height:1.6!important}@media(max-width:1050px){.gws-layout{grid-template-columns:minmax(0,1fr)!important}.gws-layout>.gws-panel:last-child{position:static}.gws-preview{aspect-ratio:16/9!important;min-height:360px!important;max-height:620px!important}}@media(max-width:620px){.gws-fields{grid-template-columns:minmax(0,1fr)!important}.gws-panel{padding:14px!important}.gws-preview{min-height:300px!important;aspect-ratio:4/3!important}.gws-wide{grid-column:1/-1!important}}.gws-head{padding:42px!important;min-height:230px!important}.gws-head>div:first-child{font-size:clamp(17px,1.8vw,22px)!important;letter-spacing:2.8px!important}.gws-head h2{font-size:clamp(40px,5vw,58px)!important;line-height:1.08!important;margin:14px 0!important}.gws-head p{font-size:clamp(18px,1.65vw,22px)!important;line-height:1.75!important;max-width:1050px!important}.gws-head>div:last-child span{font-size:16px!important;padding:9px 13px!important}.gws-layout{display:flex!important;flex-direction:column!important;gap:20px!important}.gws-layout>.gws-panel{width:100%!important;max-width:none!important}.gws-layout>.gws-panel:last-child{order:-1!important;position:static!important;width:100%!important}.gws-layout>.gws-panel:last-child .gws-preview{width:100%!important;max-width:none!important;height:620px!important;aspect-ratio:16/9!important;min-height:420px!important;max-height:720px!important}@media(max-width:650px){.gws-head{padding:25px!important}.gws-head h2{font-size:clamp(32px,8vw,43px)!important}.gws-head p{font-size:16px!important}.gws-layout>.gws-panel:last-child .gws-preview{height:420px!important;min-height:320px!important;aspect-ratio:4/3!important}}/* RESPONSIVE ADMIN PANEL — desktop & mobile */ .gws-shell{width:100%!important;max-width:1600px!important;margin:0 auto!important;padding:clamp(8px,1.5vw,20px)!important;border-radius:22px!important;box-sizing:border-box!important} .gws-head{padding:clamp(18px,2vw,30px)!important;border-radius:20px!important} .gws-head h2{font-size:clamp(24px,2.5vw,36px)!important;line-height:1.15!important} .gws-head p{max-width:980px!important;font-size:clamp(13px,1vw,15px)!important;line-height:1.6!important} .gws-admin-stats{grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:10px!important;margin:12px 0 16px!important} .gws-admin-stats .gws-stat{min-width:0!important;padding:12px 14px!important;border-radius:14px!important} .gws-admin-stats .gws-stat b{font-size:clamp(19px,1.8vw,25px)!important} .gws-admin-stats .gws-stat span{font-size:clamp(9px,.8vw,11px)!important;letter-spacing:.35px!important;line-height:1.35!important} .gws-layout{grid-template-columns:minmax(0,1.08fr) minmax(300px,.92fr)!important;gap:14px!important;align-items:start!important} .gws-panel{min-width:0!important;padding:clamp(13px,1.4vw,20px)!important;border-radius:18px!important} .gws-fields{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:10px!important} .gws-field,.gws-field input,.gws-field textarea,.gws-field select{min-width:0!important;max-width:100%!important;box-sizing:border-box!important} .gws-panel:last-child .gws-preview{width:100%!important;max-width:100%!important} @media(max-width:900px){.gws-layout{grid-template-columns:minmax(0,1fr)!important}.gws-panel:last-child .gws-preview{height:560px!important}} @media(max-width:650px){ .gws-shell{padding:8px!important;border-radius:15px!important} .gws-head{padding:17px!important;border-radius:16px!important} .gws-head h2{font-size:clamp(22px,6vw,29px)!important} .gws-head p{font-size:13px!important;line-height:1.55!important} .gws-head>div:last-child{gap:6px!important} .gws-head>div:last-child span{font-size:10px!important;padding:6px 8px!important} .gws-admin-stats{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:7px!important;margin:9px 0 12px!important} .gws-admin-stats .gws-stat{padding:9px 10px!important;border-radius:12px!important} .gws-admin-stats .gws-stat b{font-size:20px!important} .gws-admin-stats .gws-stat span{font-size:9px!important;letter-spacing:.2px!important} .gws-layout{gap:10px!important;margin-top:10px!important} .gws-panel{padding:12px!important;border-radius:15px!important} .gws-panel h3{font-size:15px!important;line-height:1.35!important;margin-bottom:11px!important} .gws-fields{grid-template-columns:minmax(0,1fr)!important;gap:9px!important} .gws-field{font-size:12px!important} .gws-field input,.gws-field textarea,.gws-field select{font-size:14px!important;padding:10px!important} .gws-panel:last-child .gws-preview{height:440px!important;min-height:300px!important} } @media(max-width:380px){.gws-head>div:last-child span{font-size:9px!important}.gws-panel{padding:10px!important}}</style><section class="gws-head"><div style="font-size:12px;letter-spacing:2px;font-weight:800;color:#bfdbfe">GURU SMART AI · SCHOOL WEBSITE CONTROL CENTER</div><h2>Panel Admin Website Sekolah</h2><p>Kelola seluruh bagian portal sekolah bergaya Cimahi: header, navigasi, Top Tags, bar Berita Terbaru, berita utama, tab sidebar Terbaru/Populer/Trending, foto, profil, program, prestasi, agenda, PPDB, kontak, footer, dan publikasi.</p><div style="display:flex;gap:8px;flex-wrap:wrap"><span>✦ Desain responsif</span><span>✦ Konten sekolah lengkap</span><span>✦ Galeri foto</span><span>✦ Panel admin sekolah · Login akun · Cloud save · Publikasi</span></div></section><section class="gws-admin-stats" aria-label="Ringkasan panel admin"> <div class="gws-stat"><b>01</b><span>Identitas Sekolah</span></div> <div class="gws-stat"><b>02</b><span>Konten & Informasi</span></div> <div class="gws-stat"><b>03</b><span>Galeri & Tampilan</span></div> <div class="gws-stat"><b>04</b><span>Publikasi Website</span></div> </section><div class="gws-layout"><section class="gws-panel"><h3>⚙️ Panel Admin · Identitas & Konten Sekolah</h3><div class="gws-fields"><label class="gws-field gws-wide"><span>Alamat website (slug)</span><input id="gws_slug" placeholder="contoh: smpn1-palembang" value="'+esc(d.name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''))+'"><small class="gws-note">Yang ditampilkan hanya slug sekolah. Alamat dasar dikelola sistem secara internal.</small></label>'+controls+'<div class="gws-field gws-wide" id="gws_themePresets"><span>Studio Warna Website · Palet Siap Pakai</span><div class="gws-palette">'+paletteHtml+'</div><div class="gws-actions" style="margin-top:10px"><button type="button" class="gws-btn" id="gws_theme_reset">↺ Kembalikan Warna Bawaan</button></div><small class="gws-note">Aturan warna website kini hanya diatur di panel aplikasi pembuat website ini — website yang diterbitkan tidak lagi menampilkan pemilih warna mengambang untuk pengunjung, sehingga warna resmi sekolah selalu tampil konsisten. Klik palet untuk menerapkan kombinasi warna utama + aksen + latar sekaligus, atau atur sendiri lewat tiga pilihan warna di bawah.</small></div><label class="gws-field"><span>Warna utama website</span><div class="gws-color-control"><input id="gws_theme" type="color" value="'+esc(d.theme)+'"><output class="gws-color-hex" id="gws_theme_hex">'+esc(d.theme)+'</output></div></label><label class="gws-field"><span>Warna aksen / tombol / tautan</span><div class="gws-color-control"><input id="gws_themeAccent" type="color" value="'+esc(d.themeAccent||defaults.themeAccent)+'"><output class="gws-color-hex" id="gws_themeAccent_hex">'+esc(d.themeAccent||defaults.themeAccent)+'</output></div></label><label class="gws-field"><span>Warna latar halaman</span><div class="gws-color-control"><input id="gws_themeBackground" type="color" value="'+esc(d.themeBackground||defaults.themeBackground)+'"><output class="gws-color-hex" id="gws_themeBackground_hex">'+esc(d.themeBackground||defaults.themeBackground)+'</output></div></label><label class="gws-field gws-wide"><span>Logo Sekolah</span><div class="gws-upload"><input id="gws_logo_file" type="file" accept="image/*"><div class="gws-note">PNG transparan disarankan · Maksimal 8 MB</div></div></label><label class="gws-field gws-wide"><span>Foto background slideshow website (bisa pilih beberapa)</span><div class="gws-upload"><input id="gws_hero_file" type="file" accept="image/*" multiple><div class="gws-note">Pilih beberapa foto khusus background di sini. Foto dokumentasi/galeri tidak akan digunakan sebagai slide background · Maksimal 12 foto, 8 MB per foto</div></div></label><label class="gws-field gws-wide"><span>Foto Kepala Sekolah</span><div class="gws-upload"><input id="gws_principal_file" type="file" accept="image/*"><div class="gws-note">Unggah foto resmi kepala sekolah (disarankan potret tegak). Foto tampil di bagian Sambutan Kepala Sekolah · Maksimal 8 MB</div></div></label><label class="gws-field gws-wide"><span>Galeri foto kegiatan sekolah (bisa pilih beberapa foto)</span><div class="gws-upload"><input id="gws_gallery_files" type="file" accept="image/*" multiple><div class="gws-note">Pilih beberapa foto sekaligus. Maksimal 8 MB per foto.</div></div><div id="gws_gallery_editor" class="gws-wide"></div></label></div><div class="gws-actions"><button class="gws-btn" id="gws_save">Simpan Draft</button><button class="gws-btn primary" id="gws_preview">Perbarui Pratinjau</button><button class="gws-btn dark" id="gws_download">Unduh Website HTML</button><button class="gws-btn primary" id="gws_publish">🚀 Publikasikan Sekarang</button></div><a id="gws_public_link" target="_blank" rel="noopener" style="display:none;margin-top:10px;font-weight:800;color:#1764a5"></a><div class="gws-status" id="gws_status" role="status"></div><details class="gws-panel" id="gws_ppdb_panel" style="margin-top:18px"><summary style="cursor:pointer;font-size:18px;font-weight:850;color:#173b68;padding:4px 2px">📋 Panel Data Pendaftar PPDB Online · Klik untuk membuka data</summary><p class="gws-note">Data pendaftar dari formulir website publik, khusus akun sekolah ini. Data otomatis dimuat saat panel dibuka.</p><div class="gws-actions"><button class="gws-btn primary" id="gws_ppdb_load">Muat Daftar Pendaftar</button><button class="gws-btn" id="gws_ppdb_csv">Unduh CSV</button></div><div id="gws_ppdb_list" style="overflow:auto;margin-top:12px"></div></details><p class="gws-note">Panel ini menggunakan sesi login Guru Smart AI. Draft dan foto tersimpan pada ruang data akun yang sedang login. Klik Publikasikan Sekarang untuk menerbitkan website melalui Cloudflare Worker tanpa unggah manual. Foto otomatis diperkecil agar hemat penyimpanan.</p></section><section class="gws-panel"><h3>👁️ Pratinjau Website Sekolah</h3><iframe title="Pratinjau website sekolah" id="gws_frame" class="gws-preview" sandbox="allow-scripts allow-same-origin"></iframe><p class="gws-note">Pratinjau menampilkan desain website publik yang akan dihasilkan.</p></section></div></div>';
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
        var actionStatus=document.createElement('div');actionStatus.className='gws-section-status';actionStatus.setAttribute('role','status');actionStatus.textContent='Perubahan panel akan masuk ke draft website.';actions.appendChild(actionStatus);panel.appendChild(actions);panels.appendChild(panel);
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
        if(label)status('Palet warna "'+label+'" diterapkan pada pratinjau. Klik Simpan Draft agar tersimpan di akun sekolah.');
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
    get('gws_logo_file').onchange=function(e){imageRead(e.target.files[0],function(src){makeLogoTransparent(src,function(png){photos.logo=png;updatePreview();status('Logo asli diproses menjadi transparan tanpa mengganti bentuk atau desain lambang. Klik Simpan Draft.');});});};
    get('gws_hero_file').onchange=function(e){var files=Array.from(e.target.files||[]);if(files.length>12){status('Maksimal 12 foto background slideshow.');return;}photos.heroSlides=[];var pending=files.length;if(!pending){photos.hero='';updatePreview();return;}files.forEach(function(file,i){imageRead(file,function(src){photos.heroSlides[i]=src;if(i===0)photos.hero=src;pending--;if(!pending){updatePreview();status(photos.heroSlides.length+' foto background slideshow berhasil ditambahkan. Foto dokumentasi tetap terpisah.');}});});};
    get('gws_principal_file').onchange=function(e){imageRead(e.target.files[0],function(src){photos.principal=src;updatePreview();status('Foto kepala sekolah berhasil ditambahkan. Klik Simpan Draft agar tersimpan di akun sekolah.');});};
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
    try{f.srcdoc=websiteHtml(current(),photos,val('gws_slug')||savedSlug,publicSchoolData);}catch(e){status('Pratinjau gagal dibuat: '+e.message);return;}
    /* Pratinjau selalu menarik data guru & peserta didik terbaru dari aplikasi:
       pembacaan di-debounce (maks. sekali per 8 detik) dan pratinjau dirender ulang
       hanya jika isinya benar-benar berubah. */
    var now=Date.now();
    if(now-gwsLastPublicRefresh<8000)return;
    gwsLastPublicRefresh=now;
    buildPublicSchoolData().then(function(){return compressPhotos();}).then(function(){
      var before=f.srcdoc;
      try{f.srcdoc=websiteHtml(current(),photos,val('gws_slug')||savedSlug,publicSchoolData);}catch(e){return;}
      if(f.srcdoc===before)return;
      var nS=(publicSchoolData.students||[]).length,nT=(publicSchoolData.teachers||[]).length,nC=(publicSchoolData.classes||[]).length;
      if(nS||nT||nC)status('Direktori diperbarui dari data aplikasi: '+nT+' guru, '+nS+' peserta didik, '+nC+' kelas.');
    });
  }
  function download(){buildPublicSchoolData().then(function(){return compressPhotos();}).then(function(){
    var html=websiteHtml(current(),photos,val('gws_slug')||savedSlug,publicSchoolData);var blob=new Blob([html],{type:'text/html;charset=utf-8'});var url=URL.createObjectURL(blob);var a=document.createElement('a');a.href=url;a.download=(current().name||'website-sekolah').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')+'.html';document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(url);},1500);status('File website HTML berhasil dibuat (data guru & siswa terbaru dari aplikasi). Silakan unggah ke hosting sekolah.');});}
  window.renderWebsiteSekolah=render;
  // Menu sudah terdaftar pada navigasi inti app.js agar tidak terhapus saat sidebar dirender ulang.
  function waitForApp(){if(typeof window.renderContent!=='function')setTimeout(waitForApp,100);}
  waitForApp();
})();
