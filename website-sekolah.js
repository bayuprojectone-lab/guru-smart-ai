/* GURU SMART AI — Website Sekolah Otomatis (modul tambahan terpisah)
   Tidak mengganti fungsi inti aplikasi. Draft teks disimpan lokal; foto diproses
   di browser dan disertakan langsung pada website HTML hasil unduhan. */
(function(){
  'use strict';
  if (window.__GS_WEBSITE_SEKOLAH__) return;
  window.__GS_WEBSITE_SEKOLAH__ = true;
  var KEY='gs_website_sekolah_draft_v2';
  var SITE_API='https://guru-smart-ai.web.id/api/school-site';
  var savedSlug='';
  var photos={logo:'',hero:'',heroSlides:[],principal:'',gallery:[]};
  var publicSchoolData={students:[],teachers:[],classes:[]};
  var schoolDataSyncTimer=null;
  var defaults={name:'Nama Sekolah',tagline:'Mewujudkan Generasi Cerdas, Berkarakter, dan Berprestasi',npsn:'',level:'Satuan Pendidikan',address:'Alamat lengkap sekolah',phone:'',email:'',principal:'',about:'Tuliskan profil singkat sekolah, sejarah, dan keunggulan sekolah.',vision:'Menjadi sekolah unggul, berkarakter, dan berprestasi.',mission:'Menyelenggarakan pembelajaran berkualitas.\nMengembangkan potensi dan kreativitas peserta didik.\nMembangun karakter serta budaya positif.',programs:'Kurikulum Merdeka\nLiterasi dan numerasi\nEkstrakurikuler dan pengembangan bakat',news:'Selamat datang di website resmi sekolah kami.',facebook:'',instagram:'',youtube:'',welcome:'Selamat datang di website resmi sekolah kami. Kami berkomitmen memberikan layanan pendidikan yang berkualitas dan membentuk peserta didik yang berkarakter.',facilities:'Ruang kelas nyaman\nPerpustakaan\nLaboratorium komputer\nLapangan olahraga\nTempat ibadah',extracurricular:'Pramuka\nPaskibra\nPMR\nSeni dan budaya\nOlahraga',achievements:'Prestasi akademik dan nonakademik peserta didik\nKeikutsertaan dalam kompetisi tingkat daerah',agenda:'Awal tahun pelajaran\nKegiatan tengah semester\nPeringatan hari besar nasional',academicCalendar:'Semester ganjil dan genap\nUjian dan asesmen sekolah\nPembagian rapor\nLibur semester',schoolRules:'Datang tepat waktu\nBerpakaian sesuai ketentuan sekolah\nMenjaga kebersihan dan fasilitas\nMenghormati warga sekolah',libraryInfo:'Layanan peminjaman dan pengembalian buku\nKoleksi buku pelajaran dan bacaan\nJam layanan perpustakaan menyesuaikan jadwal sekolah',studentServices:'Layanan bimbingan konseling\nLayanan kesehatan sekolah / UKS\nInformasi beasiswa dan bantuan pendidikan\nLayanan pengaduan dan aspirasi siswa',parentServices:'Informasi komunikasi orang tua dan wali kelas\nPertemuan orang tua/wali\nInformasi perkembangan belajar peserta didik',digitalServices:'Unduh formulir dan dokumen sekolah\nAkses informasi akademik\nLayanan administrasi sekolah',ppdb:'Pendaftaran peserta didik baru dilaksanakan sesuai jadwal resmi sekolah.',ppdbYear:'2027/2028',ppdbStartDate:'',ppdbEndDate:'',ppdbAnnouncementDate:'',ppdbQuota:'',ppdbCost:'Gratis',ppdbMethod:'Online dan/atau datang langsung ke sekolah',ppdbPathways:'Jalur pendaftaran mengikuti ketentuan sekolah dan dinas pendidikan.',ppdbAge:'',ppdbNote:'Persyaratan usia, jalur seleksi, zonasi, dan dokumen disesuaikan dengan jenjang serta ketentuan dinas pendidikan yang berlaku.',ppdbRequirements:'Fotokopi akta kelahiran\nFotokopi kartu keluarga\nFotokopi ijazah/SKL atau surat keterangan dari sekolah asal\nPas foto terbaru\nDokumen pendukung sesuai ketentuan sekolah',ppdbSteps:'Mengisi formulir pendaftaran\nMenyerahkan atau mengunggah dokumen persyaratan\nVerifikasi berkas oleh panitia\nPengumuman hasil seleksi\nDaftar ulang bagi calon peserta didik yang diterima',ppdbContact:'Hubungi panitia PPDB melalui kantor atau WhatsApp sekolah.',ppdbLink:'',students:'',teachers:'',classrooms:'',established:'',map:'',navLabels:'Beranda\nProfil\nProgram Sekolah\nProgram Keahlian\nGTK & Siswa\nSarana Prasarana\nKegiatan Sekolah\nBerita\nGaleri\nKontak',topTags:'Berita Sekolah\nPrestasi Siswa\nPPDB\nKerjasama\nInovasi Sekolah\nGuru',tickerTitle:'Berita Terbaru',featureCategory:'BERITA SEKOLAH · PRESTASI SISWA',sidebarTabs:'Terbaru\nPopuler\nTrending',sidebarCategory:'BERITA SEKOLAH · KEGIATAN',footerText:'Website resmi sekolah — informasi, berita, dan layanan pendidikan.',theme:'#174ea6',themeAccent:'#22a6d5',themeBackground:'#f3f7fc',heroCaptions:''};
  function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function readDraft(){try{var raw=JSON.parse(localStorage.getItem(KEY)||'{}');var fields=raw&&raw.fields&&typeof raw.fields==='object'?raw.fields:raw;photos=raw&&raw.photos&&typeof raw.photos==='object'?raw.photos:{logo:'',hero:'',heroSlides:[],principal:'',gallery:[]};photos.heroSlides=Array.isArray(photos.heroSlides)?photos.heroSlides:(photos.hero?[photos.hero]:[]);photos.principal=photos.principal||'';photos.gallery=(photos.gallery||[]).map(function(x,i){return typeof x==='string'?{src:x,description:'Dokumentasi kegiatan sekolah '+(i+1)}:({src:x.src||'',description:x.description||('Dokumentasi kegiatan sekolah '+(i+1))});});return Object.assign({},defaults,fields||{});}catch(e){photos={logo:'',hero:'',heroSlides:[],principal:'',gallery:[]};return Object.assign({},defaults);}}
  function get(id){return document.getElementById(id);}
  function val(id){return get(id)?get(id).value:'';}
  function lines(v){return String(v||'').split(/\n+/).map(function(x){return x.trim();}).filter(Boolean);}
  function safeUrl(v){var s=String(v||'').trim();return /^https?:\/\//i.test(s)?esc(s):'';}
  function readForm(){var d={}; Object.keys(defaults).forEach(function(k){var el=get('gws_'+k);d[k]=el?el.value:defaults[k];});return d;}
  function authToken(){return window.sb&&sb.auth&&sb.auth.getSession?sb.auth.getSession().then(function(r){return r&&r.data&&r.data.session&&r.data.session.access_token||'';}):Promise.resolve('');}
  var schoolEndpointCheck=null;
  function checkSchoolEndpoint(){if(!schoolEndpointCheck){schoolEndpointCheck=fetch(SITE_API+'/health',{method:'GET',mode:'cors',cache:'no-store'}).then(function(r){return r.text().then(function(raw){var j={};try{j=raw?JSON.parse(raw):{};}catch(e){throw new Error('Worker aktif belum mengenali endpoint /api/school-site/health (HTTP '+r.status+'). Deploy ulang Worker dari folder proyek yang berisi wrangler.toml dan src/index.js.');}if(!r.ok||j.endpoint!=='school-site')throw new Error((j.error||'Endpoint Website Sekolah belum tersedia pada Worker aktif (HTTP '+r.status+'). Deploy ulang Worker dari folder proyek yang benar.'));return j;});}).catch(function(e){schoolEndpointCheck=null;throw e;});}return schoolEndpointCheck;}
  function cloudRequest(method,body){return authToken().then(function(token){if(!token)throw new Error('Sesi login tidak ditemukan. Silakan login ulang sebagai admin sekolah.');return checkSchoolEndpoint().then(function(){return fetch(SITE_API,{method:method,mode:'cors',cache:'no-store',headers:{'Content-Type':'application/json','Authorization':'Bearer '+token},body:body?JSON.stringify(body):undefined});}).catch(function(e){throw new Error(e.message||('Server cloud tidak dapat dijangkau. Periksa alamat Worker dan izin CORS. ('+(e&&e.message||'network error')+')'));});}).then(function(r){return r.text().then(function(raw){var j={};try{j=raw?JSON.parse(raw):{};}catch(e){throw new Error('Worker merespons bukan JSON (HTTP '+r.status+'). Pastikan Worker terbaru sudah di-deploy.');}if(!r.ok)throw new Error((j.error||'Permintaan ke server gagal. HTTP '+r.status)+(j.detail?' — '+j.detail:''));return j;});});}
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
  function saveDraft(){var data=payload(),slug=val('gws_slug')||data.fields.name;try{localStorage.setItem(KEY,JSON.stringify(data));}catch(e){}cloudRequest('POST',{slug:slug,payload:data,publish:false}).then(function(){status('Draft tersimpan aman di database akun sekolah ini.');}).catch(function(e){status('Draft lokal tersimpan. Sinkronisasi server gagal: '+e.message);});}
  function loadCloud(){cloudRequest('GET').then(function(r){if(!r.data)return;var d=r.data; savedSlug=d.slug||'';if(d.fields){Object.keys(d.fields).forEach(function(k){var el=get('gws_'+k);if(el)el.value=d.fields[k];});if(get('gws_theme'))get('gws_theme').value=d.fields.theme||defaults.theme;}if(d.photos)photos=d.photos;if(photos.logo)makeLogoTransparent(photos.logo,function(png){photos.logo=png;updatePreview();});if(d.publicData)publicSchoolData=cleanPublicSchoolData(d.publicData);photos.gallery=(photos.gallery||[]).map(function(x,i){return typeof x==='string'?{src:x,description:'Dokumentasi kegiatan sekolah '+(i+1)}:({src:x.src||'',description:x.description|| ('Dokumentasi kegiatan sekolah '+(i+1))});});renderGalleryEditor();var sl=get('gws_slug');if(sl)sl.value=savedSlug;updatePreview();if(d.is_published){var live='https://guru-smart-ai.web.id/s/'+encodeURIComponent(savedSlug);status('Website sudah online. Slug: '+savedSlug);var a=get('gws_public_link');if(a){a.href=live;a.textContent=savedSlug;a.title='Buka website sekolah';a.style.display='inline-block';}}else{status('Draft website dimuat dari akun sekolah.');}}).catch(function(e){status('Belum tersambung ke penyimpanan cloud: '+e.message);});}
  function safePublicPhoto(row){
    var keys=['photo_url','avatar_url','image_url','foto_siswa','foto','photo','image'];
    for(var i=0;i<keys.length;i++){
      var v=row&&row[keys[i]];
      // Foto tetap berada di Supabase Storage/CDN; Base64 tidak disalin ke website.
      if(typeof v==='string'&&/^https:\/\//i.test(v.trim()))return v.trim();
    }
    return '';
  }
  function buildPublicSchoolData(){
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
      return Promise.resolve(publicSchoolData);
    }
    return Promise.all(requests).then(function(rows){
      var students=Array.isArray(rows[0])?rows[0]:[],classes=Array.isArray(rows[1])?rows[1]:[],teachers=Array.isArray(rows[2])?rows[2]:[];
      var classMap={};classes.forEach(function(c){classMap[String(c.id)]=c.name||c.class_name||c.nama_kelas||'Kelas';});
      publicSchoolData={students:students.filter(function(x){return x&&String(x.name||x.nama||'').trim();}).map(function(x){return {name:String(x.name||x.nama||'').trim(),className:String(classMap[String(x.class_id)]||x.class_name||x.kelas||'').trim(),photo:safePublicPhoto(x)};}),teachers:teachers.map(function(x){return {name:String(x&& (x.name||x.nama)||'').trim(),photo:safePublicPhoto(x)};}).filter(function(x){return x.name;}),classes:classes.map(function(x){return {name:String(x.name||x.class_name||x.nama_kelas||'').trim()};}).filter(function(x){return x.name;})};
      return publicSchoolData;
    }).catch(function(){return publicSchoolData;});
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
  function publish(){var d=current(),slug=val('gws_slug')||d.name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');status('Mengambil data siswa, guru, dan kelas...');buildPublicSchoolData().then(function(){var html=websiteHtml(d,photos,slug,publicSchoolData);status('Sedang menerbitkan website...');return cloudRequest('POST',{slug:slug,payload:payload(),html:html,publish:true});}).then(function(r){savedSlug=r.slug;if(get('gws_slug'))get('gws_slug').value=r.slug;var link='https://guru-smart-ai.web.id/s/'+encodeURIComponent(r.slug);status('Website berhasil online. Slug: '+r.slug);var a=get('gws_public_link');if(a){a.href=link;a.textContent=r.slug;a.title='Buka Website Sekolah';a.style.display='inline-block';}}).catch(function(e){status('Publikasi gagal: '+e.message);});}
  function status(s){var n=get('gws_status');if(n)n.textContent=s;}
  function imageRead(file,cb){if(!file)return;if(!/^image\//.test(file.type)){status('Pilih file gambar.');return;}if(file.size>8*1024*1024){status('Ukuran setiap foto maksimal 8 MB.');return;}var r=new FileReader();r.onload=function(){var im=new Image();im.onload=function(){var max=1500,scale=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.width*scale));c.height=Math.max(1,Math.round(im.height*scale));c.getContext('2d').drawImage(im,0,0,c.width,c.height);cb(c.toDataURL('image/webp',.78));};im.onerror=function(){cb(String(r.result));};im.src=String(r.result);};r.onerror=function(){status('Foto gagal dibaca.');};r.readAsDataURL(file);}
  // Menghapus piksel latar putih/abu sangat muda pada berkas logo asli.
  // Tidak menggambar ulang atau mengganti bentuk/warna lambang.
  function makeLogoTransparent(src,cb){var im=new Image();im.onload=function(){var c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;var x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);var id=x.getImageData(0,0,c.width,c.height),a=id.data,w=c.width,h=c.height,n=w*h,seen=new Uint8Array(n),queue=new Uint32Array(n),head=0,tail=0;function pale(k){var q=k*4,r=a[q],g=a[q+1],b=a[q+2];return Math.min(r,g,b)>218&&Math.max(r,g,b)-Math.min(r,g,b)<34;}function seed(k){if(!seen[k]&&pale(k)){seen[k]=1;queue[tail++]=k;}}for(var xx=0;xx<w;xx++){seed(xx);seed((h-1)*w+xx);}for(var yy=0;yy<h;yy++){seed(yy*w);seed(yy*w+w-1);}while(head<tail){var k=queue[head++],px=k%w,py=(k/w)|0;a[k*4+3]=0;if(px>0)seed(k-1);if(px+1<w)seed(k+1);if(py>0)seed(k-w);if(py+1<h)seed(k+w);}x.putImageData(id,0,0);cb(c.toDataURL('image/png'));};im.onerror=function(){cb(src);};im.src=src;}
  function websiteHtml(d, p, slug, publicData){
    /* GURU SMART AI — generator tampilan website sekolah (desain baru, gaya portal berita sekolah).
       Semua warna, menu, dan isi diambil dari data panel; kode tampilan ditulis mandiri. */
    publicData=cleanPublicSchoolData(publicData||{students:[],teachers:[],classes:[]});
    var adminHref=slug?'https://guru-smart-ai.web.id/s/'+encodeURIComponent(slug)+'/admin':'https://guru-smart-ai.web.id/';

    /* ---------- nilai turunan & data bersih ---------- */
    var primary=esc(d.theme||'#174ea6'), accent=esc(d.themeAccent||'#22a6d5'), pagebg=esc(d.themeBackground||'#f3f7fc');
    var name=esc(d.name||'Nama Sekolah');
    var tagline=esc(d.tagline||'Mewujudkan Generasi Cerdas, Berkarakter, dan Berprestasi');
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

    /* peta label menu -> anchor bagian (pencocokan kata kunci) */
    function navTarget(label){
      var L=String(label).toLowerCase();
      if(/beranda|home/.test(L))return '#beranda';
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
      return '<li><a href="'+t+'">'+label+'</a></li>';
    }).join('');
    var menuMore='<li class="has-drop"><a href="#" class="drop-toggle">Halaman Lainnya <svg class="ic" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></a>'+
      '<ul class="drop">'+
      [['#profil','Profil Sekolah'],['#agenda','Agenda Kegiatan'],['#ppdb','PPDB / SPMB'],['#berita','Berita Sekolah'],['#galeri','Galeri Foto'],['#sarana','Fasilitas Sekolah'],['#ekstra','Ekstrakurikuler'],['#prestasi','Prestasi'],['#gtk','Guru &amp; Tendik'],['#kesiswaan','Peserta Didik'],['#layanan','Layanan Sekolah'],['#kontak','Kontak']]
      .map(function(x){return '<li><a href="'+x[0]+'">'+x[1]+'</a></li>';}).join('')+'</ul></li>';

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
          '<h3>'+esc(cap)+'</h3></div></div>';
      });
    }else{
      slideEls='<div class="slide on grad"><div class="slide-veil"></div><div class="slide-text"><span class="badge">'+slideBadge+'</span><h3>'+esc(slideTitles[0])+'</h3></div></div>'+
        '<div class="slide grad2"><div class="slide-veil"></div><div class="slide-text"><span class="badge">'+slideBadge+'</span><h3>'+esc(tagline)+'</h3></div></div>';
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
  :root{--primary:${primary};--accent:${accent};--bg:${pagebg};--ink:#141c2b;--ink2:#5b6675;--line:#ffffff59;--glass:rgba(255,255,255,.62);--glass2:rgba(255,255,255,.42);--glassline:rgba(255,255,255,.65);--glassdark:rgba(10,16,32,.55);--shadow:0 20px 50px -20px rgba(16,32,64,.35);--white:#fff}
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

  /* top bar kaca gelap */
  .topbar{background:var(--glassdark);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);color:#dfe6f2;font-size:.82rem;border-bottom:1px solid rgba(255,255,255,.12);position:relative;z-index:40}
  .topbar .wrap{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:40px;flex-wrap:wrap}
  .topbar .left{display:flex;align-items:center;gap:8px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .topbar .dot{color:var(--accent)}
  .soc{display:flex;gap:5px;align-items:center}
  .soc a{width:27px;height:27px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;background:rgba(255,255,255,.12);color:#eaf1fa;transition:.2s;border:1px solid rgba(255,255,255,.14)}
  .soc a:hover{background:var(--accent);border-color:var(--accent);color:#fff;transform:translateY(-1px)}
  .soc .ic{width:13px;height:13px}

  /* header branding kaca */
  .site-header{background:var(--glass);-webkit-backdrop-filter:blur(18px) saturate(1.5);backdrop-filter:blur(18px) saturate(1.5);border-bottom:1px solid var(--glassline);position:relative;z-index:30}
  .site-header .wrap{display:flex;align-items:center;gap:16px;padding-top:16px;padding-bottom:16px}
  .brandlogo{width:76px;height:76px;flex:0 0 auto;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,.55);border:1px solid var(--glassline);border-radius:20px;box-shadow:0 10px 26px -14px rgba(16,32,64,.4)}
  .brandlogo img{max-height:64px;max-width:64px;object-fit:contain}
  .brandtxt .site-title{margin:0;font-size:clamp(1.15rem,3.2vw,1.7rem);font-weight:800;color:var(--primary);letter-spacing:.2px;text-transform:uppercase}
  .brandtxt .site-desc{margin:2px 0 0;color:var(--ink2);font-size:clamp(.78rem,1.6vw,.92rem);font-style:italic}
  .head-cta{margin-left:auto;flex:0 0 auto}
  .btn-ppdb{display:inline-flex;align-items:center;gap:8px;background:linear-gradient(135deg,var(--accent),var(--primary));color:#fff;padding:11px 20px;border-radius:14px;font-weight:700;font-size:.86rem;box-shadow:0 14px 30px -12px var(--accent);border:1px solid rgba(255,255,255,.35)}
  .btn-ppdb:hover{filter:brightness(1.07);color:#fff;transform:translateY(-1px)}

  /* navbar kaca gelap */
  .mainnav{background:var(--glassdark);-webkit-backdrop-filter:blur(18px) saturate(1.4);backdrop-filter:blur(18px) saturate(1.4);position:sticky;top:0;z-index:60;box-shadow:0 12px 30px -14px rgba(5,12,28,.55);border-bottom:1px solid rgba(255,255,255,.14)}
  .mainnav::before{content:"";display:block;height:2px;background:linear-gradient(90deg,var(--accent),transparent 60%)}
  .mainnav .wrap{display:flex;align-items:center;gap:6px}
  .nav-toggle{display:none;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.18);color:#fff;font-size:1.3rem;padding:6px 12px;border-radius:10px;cursor:pointer}
  .mainnav ul{list-style:none;display:flex;margin:0;padding:0;flex-wrap:wrap}
  .mainnav li{position:relative}
  .mainnav li a{display:block;color:#f2f6fc;padding:13px 15px;font-size:.86rem;font-weight:600;letter-spacing:.3px}
  .mainnav li a:hover{background:rgba(255,255,255,.12);color:#fff}
  .mainnav li.on>a{background:rgba(255,255,255,.14)}
  .has-drop .drop{position:absolute;top:100%;left:0;min-width:235px;background:rgba(255,255,255,.86);-webkit-backdrop-filter:blur(20px) saturate(1.6);backdrop-filter:blur(20px) saturate(1.6);border-radius:0 0 14px 14px;box-shadow:var(--shadow);padding:6px 0;display:none;z-index:70;border:1px solid var(--glassline);border-top:0}
  .has-drop:hover .drop,.has-drop.open .drop{display:block}
  .has-drop .drop a{color:var(--ink);padding:9px 18px;font-weight:500;border-radius:8px;margin:2px 8px}
  .has-drop .drop a:hover{background:rgba(255,255,255,.9);color:var(--primary)}
  .drop-toggle .ic{width:11px;height:11px}
  .nav-search{margin-left:auto;display:flex}
  .nav-search button{background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.18);border-radius:10px;margin:6px;color:#fff;padding:7px 14px;cursor:pointer;font-size:.95rem}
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
  .ticker .lbl{flex:0 0 auto;background:linear-gradient(135deg,var(--accent),var(--primary));color:#fff;font-weight:800;font-size:.86rem;display:flex;align-items:center;gap:8px;padding:10px 20px;text-transform:uppercase;letter-spacing:.4px}
  .ticker .lbl .ic{width:15px;height:15px}
  .ticker .box{overflow:hidden;flex:1;display:flex;align-items:center}
  .tick-track{display:flex;align-items:center;white-space:nowrap;animation:tickmove 40s linear infinite;padding-left:16px}
  .ticker .box:hover .tick-track{animation-play-state:paused}
  .tick-track a{color:var(--ink);font-size:.88rem;font-weight:600}
  .tick-track a:hover{color:var(--accent)}
  .tick-sep{color:var(--accent);margin:0 14px;font-weight:900}
  @keyframes tickmove{from{transform:translateX(0)}to{transform:translateX(-50%)}}
  @media(prefers-reduced-motion:reduce){.tick-track{animation:none}}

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
  .slide-text h3{margin:0;font-size:clamp(1.05rem,2.4vw,1.5rem);font-weight:700;text-shadow:0 2px 10px rgba(0,0,0,.6);display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
  .slider-ui{position:absolute;right:14px;bottom:14px;display:flex;gap:6px;z-index:5}
  .slider-ui button{width:36px;height:36px;border:1px solid rgba(255,255,255,.3);border-radius:50%;background:rgba(255,255,255,.16);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);color:#fff;cursor:pointer;font-size:1rem;display:flex;align-items:center;justify-content:center;transition:.2s}
  .slider-ui button:hover{background:var(--accent);border-color:var(--accent)}
  .slider-dots{position:absolute;left:26px;bottom:20px;display:flex;gap:6px;z-index:5}
  .slider-dots b{width:8px;height:8px;border-radius:50%;background:rgba(255,255,255,.4);transition:.2s;cursor:pointer}
  .slider-dots b.on{background:#fff;transform:scale(1.3)}
  .badge{display:inline-block;background:linear-gradient(135deg,var(--accent),var(--primary));color:#fff;font-size:.68rem;font-weight:800;text-transform:uppercase;letter-spacing:.6px;padding:4px 11px;border-radius:8px;border:1px solid rgba(255,255,255,.3)}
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
  .statband{background:var(--glass);-webkit-backdrop-filter:blur(16px) saturate(1.5);backdrop-filter:blur(16px) saturate(1.5);border:1px solid var(--glassline);border-radius:18px;margin-top:16px;display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));overflow:hidden;box-shadow:var(--shadow)}
  .stat{display:flex;align-items:center;gap:14px;padding:20px 24px;border-right:1px solid rgba(255,255,255,.4);color:var(--ink);transition:.2s}
  .stat:last-child{border-right:0}
  .stat:hover{background:rgba(255,255,255,.5)}
  .stat .ic{width:36px;height:36px;color:var(--accent);flex:0 0 auto}
  .stat b{font-size:1.5rem;color:var(--primary);line-height:1.1}
  .stat span{font-size:.8rem;color:var(--ink2);font-weight:600}

  /* kerangka konten */
  .layout{display:grid;grid-template-columns:1fr 340px;gap:28px;margin-top:34px;align-items:start}
  .sechead{margin:0 0 18px}
  .sechead h2{margin:0;font-size:1.45rem;font-weight:800;color:var(--ink);display:flex;align-items:center;gap:10px}
  .sechead h2::before{content:"";width:4px;height:26px;border-radius:3px;background:linear-gradient(180deg,var(--accent),var(--primary));display:inline-block}
  .sechead p{margin:4px 0 0;color:var(--ink2);font-size:.9rem}
  section.block{scroll-margin-top:80px}

  /* kartu berita kaca */
  .newsgrid{display:grid;grid-template-columns:1fr 1fr;gap:18px}
  .newscard{background:var(--glass);-webkit-backdrop-filter:blur(16px) saturate(1.5);backdrop-filter:blur(16px) saturate(1.5);border:1px solid var(--glassline);border-radius:16px;overflow:hidden;transition:.22s;display:flex;flex-direction:column;box-shadow:0 10px 30px -18px rgba(16,32,64,.35)}
  .newscard:hover{box-shadow:var(--shadow);transform:translateY(-3px)}
  .card-thumb{display:block;height:170px;background-size:cover;background-position:center;background-color:#e2e9f2;position:relative;cursor:zoom-in}
  .card-thumb .badge{position:absolute;left:12px;top:12px}
  .card-thumb::after{content:"";position:absolute;inset:0;background:linear-gradient(to top,rgba(4,10,24,.35),transparent 45%);opacity:0;transition:.25s}
  .newscard:hover .card-thumb::after{opacity:1}
  .card-body{padding:14px 16px 16px}
  .card-title{margin:0;font-size:.98rem;line-height:1.5;font-weight:700}
  .card-title a{color:var(--ink)}.card-title a:hover{color:var(--accent)}
  .card-meta{margin:10px 0 0;font-size:.76rem;color:var(--ink2);display:flex;align-items:center;gap:6px}

  /* widget sidebar kaca */
  .sidebar{display:flex;flex-direction:column;gap:20px;position:sticky;top:78px}
  .widget{background:var(--glass);-webkit-backdrop-filter:blur(16px) saturate(1.5);backdrop-filter:blur(16px) saturate(1.5);border:1px solid var(--glassline);border-radius:16px;padding:18px;box-shadow:0 10px 30px -18px rgba(16,32,64,.3)}
  .widget h3{display:block;width:fit-content;margin:0 0 12px;font-size:.95rem;font-weight:800;text-transform:uppercase;color:var(--primary);letter-spacing:.4px;padding-bottom:9px;border-bottom:2px solid var(--accent)}
  .widget ul{list-style:none;margin:0;padding:0}
  .widget li{padding:7px 0;border-bottom:1px dashed rgba(90,110,150,.25);font-size:.86rem}
  .widget li:last-child{border-bottom:0}
  .widget li a{color:var(--ink)}.widget li a:hover{color:var(--accent)}
  .wid-recent li{display:flex;gap:6px;align-items:flex-start}
  .wid-recent .n{flex:0 0 22px;height:22px;border-radius:6px;background:linear-gradient(135deg,var(--accent),var(--primary));color:#fff;font-weight:800;font-size:.72rem;display:inline-flex;align-items:center;justify-content:center;margin-top:2px}
  .wid-profile b{color:var(--primary);font-size:.95rem}
  .wid-profile p{margin:6px 0 0;font-size:.82rem;color:var(--ink2);line-height:1.8}
  .wid-profile .kv{display:flex;gap:7px;align-items:flex-start;margin-top:6px}
  .wid-profile .kv .ic{width:14px;height:14px;color:var(--accent);flex:0 0 auto;margin-top:4px}
  .searchbox{display:flex;border:1px solid var(--glassline);border-radius:12px;overflow:hidden;background:rgba(255,255,255,.5)}
  .searchbox input{flex:1;border:0;padding:10px 12px;font:inherit;font-size:.86rem;outline:none;background:transparent;min-width:0;color:var(--ink)}
  .searchbox button{border:0;background:linear-gradient(135deg,var(--primary),var(--accent));color:#fff;padding:0 16px;cursor:pointer}
  .cal{width:100%;border-collapse:collapse;font-size:.78rem}
  .cal caption{font-weight:800;color:var(--primary);padding-bottom:8px}
  .cal th{color:var(--ink2);font-weight:700;padding:6px 0}
  .cal td{text-align:center;padding:5px 0;border-top:1px solid rgba(90,110,150,.15)}
  .cal td.today b{background:linear-gradient(135deg,var(--accent),var(--primary));color:#fff;border-radius:50%;width:24px;height:24px;display:inline-flex;align-items:center;justify-content:center}
  .cal-nav{display:flex;justify-content:space-between;margin-top:8px}
  .cal-nav button{border:1px solid var(--glassline);background:rgba(255,255,255,.5);border-radius:8px;padding:3px 10px;font-size:.72rem;cursor:pointer;color:var(--ink2)}
  .cal-nav button:hover{background:#fff;color:var(--primary)}

  /* band bagian kaca */
  .band{background:var(--glass);-webkit-backdrop-filter:blur(16px) saturate(1.5);backdrop-filter:blur(16px) saturate(1.5);border:1px solid var(--glassline);border-radius:18px;padding:26px 28px;margin-top:30px;box-shadow:0 12px 34px -20px rgba(16,32,64,.35)}
  .band.soft{background:var(--glass2)}
  .chip{display:inline-block;background:rgba(255,255,255,.55);border:1px solid var(--glassline);color:var(--primary);border-radius:20px;padding:5px 14px;font-size:.8rem;font-weight:700;margin:0 8px 8px 0;transition:.2s;cursor:default}
  .plainlist{list-style:none;margin:0;padding:0}
  .plainlist li{padding:9px 0 9px 26px;border-bottom:1px dashed rgba(90,110,150,.25);position:relative;font-size:.92rem}
  .plainlist li:last-child{border-bottom:0}
  .plainlist li::before{content:"";position:absolute;left:4px;top:16px;width:8px;height:8px;border-radius:2px;background:var(--accent);transform:rotate(45deg)}
  .cols2{display:grid;grid-template-columns:1fr 1fr;gap:18px 24px}
  .visionbox{border-left:4px solid var(--accent);background:rgba(255,255,255,.45);border-radius:0 14px 14px 0;padding:16px 20px;margin-top:12px}
  .visionbox h4{margin:0 0 6px;font-size:.9rem;text-transform:uppercase;color:var(--primary);letter-spacing:.5px}
  .visionbox p{margin:0;font-size:.95rem}
  .principal{display:grid;grid-template-columns:130px 1fr;gap:20px;align-items:center;background:rgba(255,255,255,.45);border-radius:16px;padding:20px;margin-top:18px;border:1px solid var(--glassline)}
  .principal-photo{width:130px;height:130px;border-radius:50%;overflow:hidden;background:#dfe6ef;border:4px solid rgba(255,255,255,.9);box-shadow:0 12px 26px -12px rgba(16,32,64,.45);display:flex;align-items:center;justify-content:center;font-size:2.6rem;font-weight:800;color:#9aa7b8;cursor:zoom-in}
  .principal-photo img{width:100%;height:100%;object-fit:cover}
  .principal h4{margin:0 0 4px;color:var(--primary);font-size:1.05rem}
  .principal p{margin:0;font-size:.9rem;color:var(--ink2)}
  .aboutcols{display:grid;grid-template-columns:1.2fr .8fr;gap:24px;align-items:start}

  /* program & fasilitas */
  .gridcards{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:16px}
  .minicard{display:flex;gap:14px;align-items:flex-start;background:rgba(255,255,255,.45);border:1px solid var(--glassline);border-radius:14px;padding:16px;transition:.2s}
  .minicard:hover{background:rgba(255,255,255,.65);transform:translateY(-2px);box-shadow:0 12px 26px -14px rgba(16,32,64,.4)}
  .minicard b{flex:0 0 34px;height:34px;border-radius:10px;background:linear-gradient(135deg,var(--primary),var(--accent));color:#fff;display:inline-flex;align-items:center;justify-content:center;font-size:.9rem}
  .minicard span{font-size:.9rem;font-weight:600;line-height:1.6}
  .gridcards .minicard{flex-direction:column;gap:10px}
  .gridcards .minicard .fico{width:46px;height:46px;border-radius:12px;background:linear-gradient(135deg,var(--accent),var(--primary));color:#fff;display:inline-flex;align-items:center;justify-content:center;box-shadow:0 10px 20px -10px var(--accent)}
  .gridcards .minicard .fico .ic{width:22px;height:22px}

  /* agenda timeline */
  .timeline{list-style:none;margin:0;padding:0 0 0 22px;border-left:3px solid rgba(255,255,255,.6)}
  .timeline li{position:relative;padding:10px 0 10px 18px;font-size:.94rem}
  .timeline li::before{content:"";position:absolute;left:-31px;top:18px;width:11px;height:11px;border-radius:50%;background:#fff;border:3px solid var(--accent);box-shadow:0 0 0 4px rgba(255,255,255,.4)}

  /* ppdb kaca */
  .ppdb{border-radius:18px;overflow:hidden;border:1px solid var(--glassline);margin-top:30px;box-shadow:var(--shadow)}
  .ppdb-top{background:linear-gradient(120deg,var(--primary),#0a1f4d);color:#fff;padding:24px 28px;display:flex;align-items:center;gap:16px;flex-wrap:wrap;position:relative}
  .ppdb-top::after{content:"";position:absolute;right:-40px;top:-60px;width:220px;height:220px;border-radius:50%;background:rgba(255,255,255,.12);filter:blur(6px)}
  .ppdb-top h2{margin:0;font-size:1.35rem;font-weight:800}
  .ppdb-top .ppdb-badge{background:rgba(255,255,255,.16);border:1px solid rgba(255,255,255,.35);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);border-radius:10px;padding:6px 14px;font-weight:800;font-size:.8rem;letter-spacing:.5px}
  .ppdb-top .btn-ppdb{margin-left:auto}
  .ppdb-body{background:var(--glass);-webkit-backdrop-filter:blur(16px) saturate(1.5);backdrop-filter:blur(16px) saturate(1.5);padding:24px 28px;display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:16px}
  .ppdb-item{background:rgba(255,255,255,.45);border-radius:14px;padding:14px 16px;border:1px solid var(--glassline)}
  .ppdb-item small{display:block;color:var(--ink2);text-transform:uppercase;font-size:.68rem;font-weight:800;letter-spacing:.5px;margin-bottom:4px}
  .ppdb-item b{font-size:.95rem;color:var(--ink)}
  .ppdb-wide{grid-column:1/-1}
  .ppdb-wide h4{margin:0 0 8px;font-size:.92rem;color:var(--primary);text-transform:uppercase;letter-spacing:.4px}

  /* galeri + lightbox kaca */
  .gallery{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:14px}
  .gal-item{margin:0;border-radius:14px;overflow:hidden;position:relative;background:#dfe6ef;cursor:zoom-in;border:1px solid var(--glassline);padding:0;box-shadow:0 10px 24px -16px rgba(16,32,64,.4);transition:.22s}
  .gal-item:hover{transform:translateY(-3px);box-shadow:var(--shadow)}
  .gal-item img{display:block;width:100%;height:170px;object-fit:cover;transition:.25s}
  .gal-item:hover img{transform:scale(1.05)}
  .gal-item figcaption{position:absolute;left:0;right:0;bottom:0;background:linear-gradient(to top,rgba(4,10,24,.85),transparent);color:#fff;font-size:.76rem;padding:24px 12px 10px}
  .lightbox{position:fixed;inset:0;background:rgba(6,12,26,.78);-webkit-backdrop-filter:blur(14px) saturate(1.2);backdrop-filter:blur(14px) saturate(1.2);display:none;align-items:center;justify-content:center;z-index:100;padding:24px;flex-direction:column;gap:14px}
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
  .svc{background:rgba(255,255,255,.45);border:1px solid var(--glassline);border-radius:14px;padding:18px}
  .svc-head{display:flex;align-items:center;gap:10px;margin-bottom:10px}
  .svc-head .ic{width:22px;height:22px;color:var(--accent)}
  .svc-head h3{margin:0;font-size:1rem;color:var(--primary)}

  /* orang */
  .people{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:12px}
  .person{display:flex;align-items:center;gap:12px;background:rgba(255,255,255,.45);border:1px solid var(--glassline);border-radius:14px;padding:10px 14px;transition:.2s}
  .person:hover{background:rgba(255,255,255,.65)}
  .avatar{flex:0 0 44px;width:44px;height:44px;border-radius:50%;overflow:hidden;background:linear-gradient(135deg,var(--primary),var(--accent));color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800;box-shadow:0 8px 18px -8px var(--primary)}
  .avatar img{width:100%;height:100%;object-fit:cover}
  .person b{font-size:.84rem;line-height:1.4}

  /* overlay pencarian kaca */
  .searchoverlay{position:fixed;inset:0;background:rgba(6,12,26,.72);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);display:none;align-items:flex-start;justify-content:center;z-index:90;padding:8vh 20px}
  .searchoverlay.show{display:flex}
  .searchpanel{background:rgba(255,255,255,.85);-webkit-backdrop-filter:blur(22px) saturate(1.6);backdrop-filter:blur(22px) saturate(1.6);border:1px solid var(--glassline);border-radius:18px;width:min(680px,100%);padding:22px;box-shadow:0 30px 80px rgba(0,0,0,.4)}
  .searchpanel h3{margin:0 0 12px;color:var(--primary)}
  .searchpanel .searchbox{margin-bottom:14px}
  .search-results{max-height:46vh;overflow:auto}
  .search-results a{display:block;padding:9px 6px;border-bottom:1px dashed rgba(90,110,150,.25);font-size:.88rem;color:var(--ink);border-radius:8px}
  .search-results a:hover{background:rgba(255,255,255,.9)}
  .search-none{color:var(--ink2);font-size:.86rem;padding:8px 0}

  /* panel pemilih warna */
  .theme-fab{position:fixed;left:18px;bottom:18px;width:46px;height:46px;border-radius:50%;border:1px solid rgba(255,255,255,.4);background:var(--glassdark);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);color:#fff;cursor:pointer;box-shadow:0 14px 30px -10px rgba(5,12,28,.6);z-index:85;display:flex;align-items:center;justify-content:center;transition:.22s}
  .theme-fab .ic{width:20px;height:20px}
  .theme-fab:hover{transform:rotate(28deg) scale(1.06);background:var(--accent);border-color:var(--accent)}
  .theme-panel{position:fixed;left:18px;bottom:74px;width:280px;background:rgba(255,255,255,.82);-webkit-backdrop-filter:blur(22px) saturate(1.6);backdrop-filter:blur(22px) saturate(1.6);border:1px solid var(--glassline);border-radius:18px;padding:18px;box-shadow:0 30px 70px -18px rgba(5,12,28,.55);z-index:86;display:none}
  .theme-panel.show{display:block;animation:tpop .18s ease}
  @keyframes tpop{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
  .theme-panel h4{margin:0 0 10px;color:var(--primary);font-size:.9rem;text-transform:uppercase;letter-spacing:.5px}
  .swatches{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:14px}
  .swatch{height:34px;border-radius:10px;border:2px solid rgba(255,255,255,.7);cursor:pointer;transition:.18s;box-shadow:0 6px 14px -6px rgba(16,32,64,.4)}
  .swatch:hover{transform:translateY(-2px)}
  .swatch.on{border-color:#141c2b;box-shadow:0 0 0 2px rgba(20,28,43,.35)}
  .theme-row{display:flex;align-items:center;gap:10px;margin-bottom:10px}
  .theme-row label{flex:1;font-size:.8rem;font-weight:700;color:var(--ink2)}
  .theme-row input[type=color]{width:52px;height:34px;border:1px solid var(--glassline);border-radius:10px;background:rgba(255,255,255,.6);padding:2px;cursor:pointer}
  .theme-actions{display:flex;gap:8px;margin-top:12px}
  .theme-actions button{flex:1;border:1px solid var(--glassline);background:rgba(255,255,255,.6);border-radius:10px;padding:8px;font-size:.8rem;font-weight:700;color:var(--ink);cursor:pointer}
  .theme-actions button:hover{background:#fff;color:var(--primary)}
  .theme-note{margin:10px 0 0;font-size:.72rem;color:var(--ink2);line-height:1.5}

  /* footer kaca gelap */
  .footer{background:var(--glassdark);-webkit-backdrop-filter:blur(18px) saturate(1.3);backdrop-filter:blur(18px) saturate(1.3);color:#aeb9c8;margin-top:44px;border-top:1px solid rgba(255,255,255,.12);position:relative;z-index:10}
  .footer .cols{display:grid;grid-template-columns:1.4fr 1fr 1fr 1fr;gap:30px;padding:38px 0 30px}
  .footer h4{color:#fff;font-size:.95rem;text-transform:uppercase;letter-spacing:.5px;margin:0 0 14px;padding-bottom:9px;border-bottom:2px solid var(--accent);display:inline-block}
  .footer ul{list-style:none;margin:0;padding:0}
  .footer li{padding:5px 0;font-size:.86rem}
  .footer a{color:#aeb9c8}.footer a:hover{color:#fff}
  .footer .fbrand{display:flex;gap:14px;align-items:flex-start}
  .footer .fbrand img{max-height:56px;max-width:56px;object-fit:contain;background:rgba(255,255,255,.9);border-radius:14px;padding:5px}
  .footer .fbrand b{color:#fff;font-size:1.05rem;display:block}
  .footer .fbrand p{margin:6px 0 0;font-size:.84rem;line-height:1.7}
  .footer .kv{display:flex;gap:9px;align-items:flex-start;font-size:.86rem;margin-bottom:8px}
  .footer .kv .ic{width:14px;height:14px;color:var(--accent);flex:0 0 auto;margin-top:5px}
  .copyright{border-top:1px solid rgba(255,255,255,.12);padding:16px 0;font-size:.8rem;text-align:center;color:#8a97a8}
  .copyright a{color:#c3cdda}

  /* tombol atas + kelola */
  .toTop{position:fixed;right:18px;bottom:18px;width:44px;height:44px;border-radius:50%;border:1px solid rgba(255,255,255,.35);background:linear-gradient(135deg,var(--primary),var(--accent));color:#fff;font-size:1.1rem;cursor:pointer;box-shadow:0 14px 30px -10px rgba(16,32,64,.55);opacity:0;pointer-events:none;transition:.25s;z-index:80}
  .toTop.show{opacity:1;pointer-events:auto}
  .toTop:hover{transform:translateY(-2px)}
  .manage-link{color:#8a97a8}

  /* fallback tanpa backdrop-filter */
  @supports not ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))){
    .topbar,.mainnav,.trendstrip,.ticker{background:#101826}
    .site-header,.widget,.band,.minipost,.newscard,.statband,.ppdb-body,.theme-panel,.searchpanel{background:#f6f9fd}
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
    .mainnav ul{display:none;width:100%;flex-direction:column;background:rgba(10,16,32,.6);padding-bottom:8px}
    .mainnav.open ul{display:flex}
    .mainnav li a{border-top:1px solid rgba(255,255,255,.1)}
    .has-drop .drop{position:static;box-shadow:none;border-radius:0;background:rgba(255,255,255,.08)}
    .has-drop .drop a{color:#dbe6f5}
    .feat-slider{height:240px}
    .slide-text{padding:16px 18px}
    .newsgrid{grid-template-columns:1fr}
    .minipost{min-height:0}
    .minithumb{flex-basis:70px;height:70px}
    .stat{border-right:0;border-bottom:1px solid rgba(255,255,255,.4)}
    .band,.widget{padding:18px}
    .ppdb-top,.ppdb-body{padding:18px}
    .principal{grid-template-columns:1fr;text-align:center;justify-items:center}
    .footer .cols{grid-template-columns:1fr}
    .ticker .lbl{padding:8px 14px;font-size:.76rem}
    .theme-panel{left:12px;right:12px;width:auto}
    .bg-blobs i{filter:blur(60px)}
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

    var ppdbBody='';
    var ppdbFacts=[['Tahun Pelajaran',d.ppdbYear],['Pendaftaran',(String(d.ppdbStartDate||'').trim()&&String(d.ppdbEndDate||'').trim()?d.ppdbStartDate+' s.d. '+d.ppdbEndDate:(d.ppdbStartDate||d.ppdbEndDate||''))],['Pengumuman',d.ppdbAnnouncementDate],['Kuota',d.ppdbQuota],['Biaya',d.ppdbCost],['Metode',d.ppdbMethod],['Jalur',d.ppdbPathways],['Usia',d.ppdbAge]].filter(function(x){return String(x[1]||'').trim();}).map(function(x){return '<div class="ppdb-item"><small>'+esc(x[0])+'</small><b>'+esc(x[1])+'</b></div>';}).join('');
    var ppdbSteps=lines(d.ppdbSteps);
    var ppdbReq=lines(d.ppdbRequirements);
    if(ppdbFacts||ppdbSteps.length||ppdbReq.length||String(d.ppdb||'').trim()){
      ppdbBody='<section class="block" id="ppdb"><div class="ppdb"><div class="ppdb-top"><span class="ppdb-badge">SPMB / PPDB</span><h2>Penerimaan Peserta Didik Baru</h2>'+
        (safeUrl(d.ppdbLink)?'<a class="btn-ppdb" href="'+safeUrl(d.ppdbLink)+'" target="_blank" rel="noopener">Daftar Sekarang <svg class="ic" viewBox="0 0 24 24"><path d="M5 12h14m-6-6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></a>':'')+'</div>'+
        '<div class="ppdb-body">'+(String(d.ppdb||'').trim()?'<div class="ppdb-item ppdb-wide"><small>Informasi Umum</small><b style="font-weight:500">'+esc(d.ppdb)+'</b></div>':'')+ppdbFacts+
        (ppdbReq.length?'<div class="ppdb-item ppdb-wide"><h4>Persyaratan</h4>'+listOf(ppdbReq)+'</div>':'')+
        (ppdbSteps.length?'<div class="ppdb-item ppdb-wide"><h4>Alur Pendaftaran</h4>'+listOf(ppdbSteps)+'</div>':'')+
        (String(d.ppdbNote||'').trim()?'<div class="ppdb-item ppdb-wide"><h4>Catatan</h4><p class="small" style="margin:0">'+esc(d.ppdbNote)+'</p></div>':'')+
        (String(d.ppdbContact||'').trim()?'<div class="ppdb-item ppdb-wide"><h4>Kontak PPDB</h4><p class="small" style="margin:0">'+esc(d.ppdbContact)+'</p></div>':'')+
        '</div></div></section>';
    }

    /* widget berita samping: tab dari sidebarTabs */
    var tabHtml=(tabItems.length?tabItems:['Terbaru']).map(function(t,i){
      var list=(newsLines.length?newsLines:['Selamat datang di website resmi sekolah']);
      var shown=i===0?list.slice(0,5):list.slice().reverse().slice(0,5);
      return '<div class="tabpane'+(i===0?' on':'')+'" data-pane="'+esc(t)+'"><ul class="wid-recent">'+
        shown.map(function(x,j){return '<li><span class="n">'+(j+1)+'</span><a href="#berita">'+esc(x)+'</a></li>';}).join('')+'</ul></div>';
    }).join('');
    var tabBtns=(tabItems.length?tabItems:['Terbaru']).map(function(t,i){return '<button type="button" class="chip wtab'+(i===0?' on':'')+'" data-tab="'+esc(t)+'" style="cursor:pointer'+(i===0?';background:var(--primary);color:#fff':'')+'">'+esc(t)+'</button>';}).join('');

    /* preset warna untuk panel pemilih warna website */
    var presets=[['Biru','#174ea6','#22a6d5','#eef4fb'],['Navy','#0f2a5c','#3b82f6','#edf3fb'],['Hijau','#15803d','#34d399','#eef8f2'],['Teal','#0f766e','#2dd4bf','#eef9f8'],['Merah','#b91c1c','#f87171','#fdeeee'],['Oranye','#c2410c','#fb923c','#fdf3ec'],['Ungu','#6d28d9','#a78bfa','#f4f1fd'],['Pink','#be185d','#f472b6','#fdf1f6']];
    var swatchHtml=presets.map(function(x){return '<button type="button" class="swatch" data-p="'+x[1]+'" data-a="'+x[2]+'" data-b="'+x[3]+'" title="'+x[0]+'" aria-label="Tema '+x[0]+'" style="background:linear-gradient(135deg,'+x[1]+' 55%,'+x[2]+' 55%)"></button>';}).join('');

    var generated='<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+
      '<title>'+name+' — Website Resmi</title><meta name="description" content="'+metaDesc+'">'+favicon+
      '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'+
      '<link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700;800&display=swap" rel="stylesheet">'+
      CSS+
      '</head><body>'+
      '<div class="bg-blobs"><i></i><i></i><i></i></div>'+
      /* top bar */
      '<div class="topbar"><div class="wrap"><div class="left"><span id="tb-date"></span> <span class="dot">•</span> <span class="datehide">'+level+' — '+tagline+'</span></div>'+
      '<div class="soc">'+socHtml+'</div></div></div>'+
      /* header */
      '<header class="site-header"><div class="wrap"><div class="brandlogo">'+(logo?'<img src="'+esc(logo)+'" alt="Logo '+name+'">':'<svg class="ic" viewBox="0 0 24 24" style="width:44px;height:44px;color:var(--primary)"><path d="M12 3L2 8l10 5 10-5-10-5zM6 11v5c0 1 3 3 6 3s6-2 6-3v-5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>')+'</div>'+
      '<div class="brandtxt"><h1 class="site-title">'+name+'</h1><p class="site-desc">'+tagline+'</p></div>'+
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
        (publicData.teachers&&publicData.teachers.length?'<section class="block" id="gtk"><div class="band"><div class="sechead"><h2>Guru &amp; Tenaga Kependidikan</h2><p>Direktori pendidik '+name+'.</p></div>'+teacherHtml+'</div></section>':'')+
        ((publicData.students&&publicData.students.length)||classChips?'<section class="block" id="kesiswaan"><div class="band"><div class="sechead"><h2>Peserta Didik</h2><p>Direktori peserta didik dan ruang kelas.</p></div>'+(classChips?'<div style="margin-bottom:14px">'+classChips+'</div>':'')+studentHtml+'</div></section>':'')+
        (layananPanels||calPanel||rulesPanel?'<section class="block" id="layanan"><div class="band soft"><div class="sechead"><h2>Layanan Sekolah</h2><p>Informasi layanan, ketentuan, dan kalender akademik.</p></div><div class="svcgrid">'+layananPanels+calPanel+rulesPanel+'</div></div></section>':'')+
        '<section class="block" id="kontak"><div class="band"><div class="sechead"><h2>Kontak</h2><p>Hubungi dan kunjungi '+name+'.</p></div><div class="cols2"><div>'+contactKv.join('')+
        (socFooter!==''?'<div style="margin-top:14px"><b class="small" style="color:var(--primary)">Media Sosial</b><div class="soc" style="margin-top:8px">'+socHtml+'</div></div>':'')+'</div>'+
        '<div><b class="small" style="color:var(--primary)">Tautan Cepat</b><ul class="plainlist" style="margin-top:8px">'+footerQuick+'</ul></div></div></div></section>'+
        mapBlock+
      '</div>'+
      /* sidebar */
      '<aside class="sidebar">'+
        '<div class="widget"><h3>Pencarian</h3><div class="searchbox"><input id="inlineSearch" type="search" placeholder="Cari berita atau informasi..."><button id="inlineGo" aria-label="Cari"><svg class="ic" viewBox="0 0 24 24"><path d="'+I.search+'" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button></div></div>'+
        '<div class="widget wid-profile"><h3>Profil Singkat</h3><b>'+name+'</b><p>'+tagline+'</p>'+contactKv.join('')+'</div>'+
        (catItems.length?'<div class="widget"><h3>Kategori</h3><ul>'+catItems.map(function(t){return '<li><a href="#berita" data-trend="'+esc(t)+'">'+esc(t)+'</a></li>';}).join('')+'</ul></div>':'')+
        '<div class="widget"><h3>'+(tabItems.length?'Informasi':'Berita Terbaru')+'</h3><div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px">'+tabBtns+'</div>'+tabHtml+'</div>'+
        '<div class="widget"><h3>Kalender</h3><div id="calbox"></div></div>'+
        (String(d.ppdbYear||'').trim()?'<div class="widget" style="background:linear-gradient(140deg,var(--primary),#0a1f4d);color:#fff"><h3 style="color:#fff;border-color:var(--accent)">PPDB '+esc(d.ppdbYear)+'</h3><p class="small" style="margin:0 0 10px;color:#dbe6f5">'+esc(d.ppdbMethod||'Pendaftaran mengikuti jadwal resmi sekolah.')+'</p><a class="btn-ppdb" href="#ppdb" style="background:linear-gradient(135deg,var(--accent),var(--primary))">Lihat Informasi</a></div>':'')+
        '<div class="widget"><h3>Media Sosial</h3><div class="soc" style="gap:8px">'+(socHtml||'<span class="muted small">Belum ada tautan.</span>')+'</div></div>'+
      '</aside></div>'+
      /* footer */
      '<footer class="footer"><div class="wrap"><div class="cols">'+
        '<div><div class="fbrand">'+(logo?'<img src="'+esc(logo)+'" alt="Logo '+name+'">':'')+'<div><b>'+name+'</b><p>'+esc(d.footerText||'Website resmi sekolah — informasi, berita, dan layanan pendidikan.')+'</p></div></div></div>'+
        '<div><h4>Tautan Cepat</h4><ul>'+footerQuick+'</ul></div>'+
        '<div><h4>Informasi</h4><ul>'+footerLayanan+'</ul></div>'+
        '<div><h4>Kontak</h4>'+contactKv.join('')+'<div style="margin-top:10px"><h4 style="margin-top:6px">Ikuti Kami</h4><div class="soc" style="gap:8px">'+(socHtml||'<span class="small muted">—</span>')+'</div></div></div>'+
        '</div></div>'+
        '<div class="copyright"><div class="wrap">© '+year+' '+name+' · '+esc(d.footerText||'Website resmi sekolah — informasi, berita, dan layanan pendidikan.')+' · <a href="'+adminHref+'">Kelola Website</a></div></div></footer>'+
      /* overlay pencarian */
      '<div class="searchoverlay" id="searchOverlay"><div class="searchpanel"><h3>Pencarian</h3><div class="searchbox"><input id="ovInput" type="search" placeholder="Ketik kata kunci, lalu Enter..."><button id="ovGo"><svg class="ic" viewBox="0 0 24 24"><path d="'+I.search+'" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button></div><div class="search-results" id="ovResults"></div></div></div>'+
      /* lightbox kaca */
      '<div class="lightbox" id="lightbox"><button class="close" id="lbClose" aria-label="Tutup">×</button>'+
        '<div class="lb-frame"><img id="lbImg" src="" alt="Foto"><div class="cap" id="lbCap"></div>'+
        '<div class="lb-nav"><button type="button" id="lbPrev" aria-label="Sebelumnya">‹</button><span class="lb-count" id="lbCount"></span><button type="button" id="lbNext" aria-label="Berikutnya">›</button></div></div></div>'+
      /* panel pemilih warna */
      '<button class="theme-fab" id="themeFab" aria-label="Ganti warna tampilan" title="Ganti warna tampilan"><svg class="ic" viewBox="0 0 24 24"><path d="'+I.palette+'" fill="currentColor"/></svg></button>'+
      '<div class="theme-panel" id="themePanel" data-p="'+primary+'" data-a="'+accent+'" data-b="'+pagebg+'">'+
        '<h4>Ganti Warna Tampilan</h4><div class="swatches">'+swatchHtml+'</div>'+
        '<div class="theme-row"><label for="tpPrimary">Warna Utama</label><input type="color" id="tpPrimary" value="'+primary+'"></div>'+
        '<div class="theme-row"><label for="tpAccent">Warna Aksen</label><input type="color" id="tpAccent" value="'+accent+'"></div>'+
        '<div class="theme-row"><label for="tpBackground">Warna Latar</label><input type="color" id="tpBackground" value="'+pagebg+'"></div>'+
        '<div class="theme-actions"><button type="button" id="tpReset">Reset</button><button type="button" id="tpClose">Tutup</button></div>'+
        '<p class="theme-note">Pilihan warna langsung terlihat dan tersimpan otomatis di browser pengunjung.</p></div>'+
      '<button class="toTop" id="toTop" aria-label="Ke atas">↑</button>'+
      /* script halaman */
      '<script>(function(){var d=document;function $(s){return d.querySelector(s)}function $$(s){return [].slice.call(d.querySelectorAll(s))}'+
      '/* tanggal top bar */var bulan=["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"],hari=["Minggu","Senin","Selasa","Rabu","Kamis","Jumat","Sabtu"];var now=new Date();var tb=d.getElementById("tb-date");if(tb)tb.textContent=hari[now.getDay()]+", "+now.getDate()+" "+bulan[now.getMonth()]+" "+now.getFullYear();'+
      '/* menu mobile */var nv=d.getElementById("navToggle"),mn=d.getElementById("mainnav");if(nv)nv.addEventListener("click",function(){mn.classList.toggle("open")});$$(".has-drop>.drop-toggle").forEach(function(a){a.addEventListener("click",function(e){e.preventDefault();a.parentElement.classList.toggle("open")})});'+
      '/* slider */var sl=$$("#slider .slide"),cur=0,dots=d.getElementById("sDots");if(sl.length){sl.forEach(function(_,i){var b=d.createElement("b");if(i===0)b.className="on";b.addEventListener("click",function(){go(i)});dots.appendChild(b)});function go(i){cur=(i+sl.length)%sl.length;sl.forEach(function(s,j){s.classList.toggle("on",j===cur)});$$("#sDots b").forEach(function(b,j){b.classList.toggle("on",j===cur)})}var prev=d.getElementById("sPrev"),next=d.getElementById("sNext");if(prev)prev.addEventListener("click",function(){go(cur-1)});if(next)next.addEventListener("click",function(){go(cur+1)});var tm=setInterval(function(){go(cur+1)},6000);var slEl=d.getElementById("slider");if(slEl){slEl.addEventListener("mouseenter",function(){clearInterval(tm)});slEl.addEventListener("mouseleave",function(){clearInterval(tm);tm=setInterval(function(){go(cur+1)},6000)})}}'+
      '/* kalender widget */var cb=d.getElementById("calbox");if(cb){var cy=now.getFullYear(),cm=now.getMonth();function draw(){var first=new Date(cy,cm,1),days=new Date(cy,cm+1,0).getDate();var h="<table class=\\"cal\\"><caption>"+bulan[cm]+" "+cy+"</caption><tr>";["Se","Se","Ra","Ka","Ju","Sa","Mi"].forEach(function(x){h+="<th>"+x+"</th>"});h+="</tr><tr>";var off=(first.getDay()+6)%7;for(var i=0;i<off;i++)h+="<td></td>";for(var dd=1;dd<=days;dd++){var dow=(off+dd-1)%7;var cls=(dd===now.getDate()&&cm===now.getMonth()&&cy===now.getFullYear())?"today":"";h+=(dow===0?"</tr><tr>":"")+"<td class=\\""+cls+"\\"><b>"+dd+"</b></td>"}h+="</tr></table>";h+="<div class=\\"cal-nav\\"><button type=\\"button\\" id=\\"calPrev\\">‹ Sebelumnya</button><button type=\\"button\\" id=\\"calNext\\">Berikutnya ›</button></div>";cb.innerHTML=h;d.getElementById("calPrev").addEventListener("click",function(){cm--;if(cm<0){cm=11;cy--}draw()});d.getElementById("calNext").addEventListener("click",function(){cm++;if(cm>11){cm=0;cy++}draw()})}draw()}'+
      '/* tab sidebar */$$(".wtab").forEach(function(b){b.addEventListener("click",function(){$$(".wtab").forEach(function(x){x.classList.remove("on");x.style.background="";x.style.color=""});b.classList.add("on");b.style.background="var(--primary)";b.style.color="#fff";$$(".tabpane").forEach(function(p){p.classList.toggle("on",p.getAttribute("data-pane")===b.getAttribute("data-tab"))})})});'+
      '/* lightbox kaca: foto + deskripsi; navigasi untuk galeri */var lb=d.getElementById("lightbox"),lbImg=d.getElementById("lbImg"),lbCap=d.getElementById("lbCap"),lbCount=d.getElementById("lbCount"),lbPrev=d.getElementById("lbPrev"),lbNext=d.getElementById("lbNext");var lbList=[],lbIdx=0,lbMode="single";function lbUpdate(){var nav=lbMode==="nav";lbPrev.style.display=nav?"":"none";lbNext.style.display=nav?"":"none";lbCount.style.display=nav?"":"none";if(nav){lbCount.textContent=(lbIdx+1)+" / "+lbList.length;lbImg.style.display="";lbImg.src=lbList[lbIdx].src;lbCap.textContent=lbList[lbIdx].caption||""}}function lbShow(src,cap,list,idx){lb.classList.add("show");lbList=list||[];lbIdx=idx||0;lbMode=(list&&list.length>1)?"nav":"single";if(src){lbImg.style.display="";lbImg.src=src}else{lbImg.style.display="none";lbImg.removeAttribute("src")}lbCap.textContent=cap||"";lbUpdate()}function lbClose(){lb.classList.remove("show");lbImg.src=""}d.getElementById("lbClose").addEventListener("click",lbClose);lb.addEventListener("click",function(e){if(e.target===lb)lbClose()});lbPrev.addEventListener("click",function(){lbIdx=(lbIdx-1+lbList.length)%lbList.length;lbUpdate()});lbNext.addEventListener("click",function(){lbIdx=(lbIdx+1)%lbList.length;lbUpdate()});'+
      'var galItems=$$(".gal-item").map(function(f){return {src:f.getAttribute("data-full"),caption:f.getAttribute("data-caption")||""}});$$(".gal-item").forEach(function(f,i){f.addEventListener("click",function(){lbShow(f.getAttribute("data-full"),f.getAttribute("data-caption")||"",galItems,i)})});'+
      '$$("[data-full]").forEach(function(el){if(el.classList.contains("gal-item"))return;el.addEventListener("click",function(){lbShow(el.getAttribute("data-full"),el.getAttribute("data-caption")||"")})});'+
      '$$("[data-open=news]").forEach(function(a){a.addEventListener("click",function(){lbShow(null,a.getAttribute("data-text")||"")})});'+
      '/* panel pemilih warna */var fab=d.getElementById("themeFab"),tp=d.getElementById("themePanel");var rs=d.documentElement.style;var tpP=d.getElementById("tpPrimary"),tpA=d.getElementById("tpAccent"),tpB=d.getElementById("tpBackground");var defP=tp.getAttribute("data-p"),defA=tp.getAttribute("data-a"),defB=tp.getAttribute("data-b");var TKEY="gs_site_theme_v1";function validColor(s){return /^#[0-9a-fA-F]{6}$/.test(String(s||""))}function applyTheme(p,a,b,save){if(!validColor(p))p=defP;if(!validColor(a))a=defA;if(!validColor(b))b=defB;rs.setProperty("--primary",p);rs.setProperty("--accent",a);rs.setProperty("--bg",b);tpP.value=p;tpA.value=a;tpB.value=b;$$(".swatch").forEach(function(s){s.classList.toggle("on",s.getAttribute("data-p").toLowerCase()===p.toLowerCase()&&s.getAttribute("data-a").toLowerCase()===a.toLowerCase()&&s.getAttribute("data-b").toLowerCase()===b.toLowerCase())});if(save){try{localStorage.setItem(TKEY,JSON.stringify({p:p,a:a,b:b}))}catch(e){}}}var saved=null;try{saved=JSON.parse(localStorage.getItem(TKEY)||"null")}catch(e){saved=null}if(saved&&validColor(saved.p)&&validColor(saved.a)&&validColor(saved.b)){applyTheme(saved.p,saved.a,saved.b,false)}else{applyTheme(defP,defA,defB,false)}'+
      'if(fab)fab.addEventListener("click",function(){tp.classList.toggle("show")});var tpCloseB=d.getElementById("tpClose");if(tpCloseB)tpCloseB.addEventListener("click",function(){tp.classList.remove("show")});var tpReset=d.getElementById("tpReset");if(tpReset)tpReset.addEventListener("click",function(){applyTheme(defP,defA,defB,true)});'+
      '$$(".swatch").forEach(function(s){s.addEventListener("click",function(){applyTheme(s.getAttribute("data-p"),s.getAttribute("data-a"),s.getAttribute("data-b"),true)})});'+
      '[["tpP",tpP,"--primary"],["tpA",tpA,"--accent"],["tpB",tpB,"--bg"]].forEach(function(cfg){cfg[1].addEventListener("input",function(){var v=cfg[1].value;if(!validColor(v))return;rs.setProperty(cfg[2],v);$$(".swatch").forEach(function(s){s.classList.remove("on")});try{localStorage.setItem(TKEY,JSON.stringify({p:tpP.value,a:tpA.value,b:tpB.value}))}catch(e){}})});'+
      'd.addEventListener("click",function(e){if(!tp.classList.contains("show"))return;if(tp.contains(e.target)||fab.contains(e.target))return;tp.classList.remove("show")});'+
      '/* pencarian overlay */var so=d.getElementById("searchOverlay"),ov=d.getElementById("ovInput"),res=d.getElementById("ovResults");function doSearch(q){q=(q||"").toLowerCase().trim();if(!q){res.innerHTML="<div class=\\"search-none\\">Ketik kata kunci untuk mencari.</div>";return}var pool=[];$$("#newsgrid .newscard").forEach(function(c){var t=c.querySelector(".card-title").textContent.trim();if(t.toLowerCase().indexOf(q)>-1)pool.push(t)});$$(".trends a").forEach(function(a){var t=a.textContent.trim();if(t.toLowerCase().indexOf(q)>-1&&pool.indexOf(t)<0)pool.push(t)});var secs=$$("section.block h2");secs.forEach(function(h){var t=h.textContent.trim();if(t.toLowerCase().indexOf(q)>-1&&pool.indexOf(t)<0)pool.push(t)});res.innerHTML=pool.length?pool.slice(0,10).map(function(t){return "<a href=\\"#berita\\" data-close>"+escjs(t)+"</a>"}).join(""):"<div class=\\"search-none\\">Tidak ditemukan hasil untuk \\""+escjs(q)+"\\".</div>";$$("[data-close]").forEach(function(a){a.addEventListener("click",function(){so.classList.remove("show")})})}function escjs(s){return s.replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;","\\"":"&quot;"}[c]})}var soBtn=d.getElementById("searchOpen");if(soBtn)soBtn.addEventListener("click",function(){so.classList.add("show");setTimeout(function(){ov.focus()},50)});d.getElementById("ovGo").addEventListener("click",function(){doSearch(ov.value)});ov.addEventListener("keydown",function(e){if(e.key==="Enter")doSearch(ov.value)});so.addEventListener("click",function(e){if(e.target===so)so.classList.remove("show")});'+
      '/* pencarian inline sidebar */var is=d.getElementById("inlineSearch"),ig=d.getElementById("inlineGo");if(ig)ig.addEventListener("click",function(){so.classList.add("show");ov.value=is.value;doSearch(ov.value)});if(is)is.addEventListener("keydown",function(e){if(e.key==="Enter"){so.classList.add("show");ov.value=is.value;doSearch(ov.value)}});'+
      '/* filter kartu berita via tag trending / kategori */$$("[data-trend]").forEach(function(a){a.addEventListener("click",function(){var q=a.getAttribute("data-trend").toLowerCase();$$("#newsgrid .newscard").forEach(function(c){c.style.display=c.getAttribute("data-search").indexOf(q)>-1||q.indexOf(c.getAttribute("data-search"))>-1?"":"none"})})});'+
      '/* esc menutup lightbox, pencarian, dan panel warna */d.addEventListener("keydown",function(e){if(e.key==="Escape"){lbClose();so.classList.remove("show");tp.classList.remove("show")}});'+
      '/* back to top */var tt=d.getElementById("toTop");window.addEventListener("scroll",function(){tt.classList.toggle("show",window.scrollY>480)}, {passive:true});tt.addEventListener("click",function(){window.scrollTo({top:0,behavior:"smooth"})});'+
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
    c.innerHTML='<div class="gws-shell"><style>.gws-shell{width:calc(100% - 32px)!important;max-width:1180px!important;margin:18px auto!important;color:#172b49;padding:12px!important;background-image:radial-gradient(circle at 1px 1px,rgba(32,104,166,.055) 1px,transparent 0);background-size:22px 22px} .gws-head{position:relative;overflow:hidden;padding:16px 20px!important;border-radius:14px!important;color:white;background:linear-gradient(118deg,#09264b 0%,#145b91 56%,#237bb5 100%);box-shadow:0 20px 48px #123e672b;border:1px solid #ffffff35} .gws-head:before{content:"";position:absolute;inset:0;pointer-events:none;opacity:.22;background:repeating-linear-gradient(135deg,transparent 0 18px,#c9e7ff 19px 20px,transparent 21px 38px),radial-gradient(circle at 88% 22%,#b9e7ff 0 3px,transparent 4px);mask-image:linear-gradient(90deg,transparent,#000)} .gws-head>*{position:relative}.gws-head h2{letter-spacing:-.7px;text-shadow:0 2px 12px #001a3a55}.gws-head p{max-width:900px;line-height:1.7} .gws-layout{align-items:start} .gws-panel{border:1px solid #dbe7f3;border-radius:20px;box-shadow:0 12px 32px #153b6110} .gws-panel h3{display:flex;align-items:center;gap:9px;padding-bottom:12px;border-bottom:1px solid #e8eff7} .gws-field input,.gws-field textarea,.gws-field select{border-color:#d5e2f0;background:linear-gradient(180deg,#fff,#f8fbff);border-radius:11px} .gws-btn{transition:transform .18s,box-shadow .18s,background .18s;border:1px solid #d9e5f1} .gws-btn:hover{transform:translateY(-1px);box-shadow:0 7px 16px #173b6120} .gws-btn.primary{background:linear-gradient(110deg,#1264a4,#218bd0);border-color:#218bd0} .gws-btn.dark{background:linear-gradient(110deg,#102b4d,#1d4770)} .gws-preview{box-shadow:inset 0 0 0 5px #f4f8fc} .gws-admin-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin:16px 0} .gws-stat{background:linear-gradient(145deg,#fff,#f2f8ff);border:1px solid #dce9f6;border-radius:15px;padding:14px 16px;box-shadow:0 7px 20px #163d650b} .gws-stat b{display:block;color:#125b91;font-size:22px;line-height:1.2}.gws-stat span{display:block;color:#647b95;font-size:11px;font-weight:800;letter-spacing:.7px;text-transform:uppercase;margin-top:5px} @media(max-width:650px){.gws-admin-stats{grid-template-columns:repeat(2,minmax(0,1fr))}}.gws-head h2{font-size:clamp(24px,3vw,34px);font-weight:900;margin:8px 0}.gws-head>div:first-child{font-size:10px!important;letter-spacing:1.2px!important;line-height:1.35!important}.gws-head h2{font-size:clamp(22px,2.1vw,30px)!important;line-height:1.18!important;margin:8px 0 7px!important;letter-spacing:-.5px!important}.gws-head p{font-size:12px!important;line-height:1.5!important;max-width:850px!important;margin:0 0 10px!important}.gws-head>div:last-child{gap:6px!important}.gws-head>div:last-child span{font-size:10px!important;line-height:1.25!important;font-weight:750!important;padding:6px 9px!important;border-radius:8px!important;background:#ffffff16;border:1px solid #ffffff30}@media(max-width:650px){.gws-head h2{font-size:21px!important;line-height:1.2!important}.gws-head>div:first-child{font-size:10px!important}.gws-head p{font-size:12px!important;line-height:1.5!important}}.gws-head p{color:#dbeafe}.gws-layout{display:grid;grid-template-columns:minmax(0,1fr) minmax(320px,.9fr);gap:18px;margin-top:18px}.gws-panel{background:white;border:1px solid #e5eaf2;border-radius:20px;padding:20px;box-shadow:0 8px 25px #0f172a0a;min-width:0}.gws-panel h3{font-size:18px;font-weight:800;margin:0 0 14px;color:#173b68}.gws-fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.gws-field{display:flex;flex-direction:column;gap:6px;font-size:13px;font-weight:700;color:#475569}.gws-field input,.gws-field textarea,.gws-field select{width:100%;border:1px solid #d8e1ed;border-radius:10px;padding:10px 12px;font:inherit;font-weight:400;color:#172554;background:#fbfdff;outline:none}.gws-field input:focus,.gws-field textarea:focus{border-color:#3984d6;box-shadow:0 0 0 3px #3984d620}.gws-field textarea{resize:vertical}.gws-wide{grid-column:1/-1}.gws-upload{border:1px dashed #9db4d0;border-radius:13px;padding:12px;background:#f8fbff}.gws-upload input{font-size:12px;max-width:100%}.gws-actions{display:flex;gap:9px;flex-wrap:wrap;margin-top:16px}.gws-btn{border:0;border-radius:10px;padding:11px 15px;font-weight:800;cursor:pointer;background:#eaf1fa;color:#173b68}.gws-btn.primary{background:linear-gradient(110deg,#1764a5,#2d83ca);color:white}.gws-btn.dark{background:#122b4c;color:white}.gws-preview{width:100%;height:720px;border:1px solid #dce5f0;border-radius:14px;background:white}.gws-note{font-size:12px;color:#64748b;margin-top:9px}.gws-status{font-size:13px;color:#16734b;margin-top:10px;min-height:20px}@media(max-width:950px){.gws-layout{grid-template-columns:1fr}.gws-preview{height:620px}}@media(max-width:560px){.gws-fields{grid-template-columns:1fr}.gws-head{padding:21px}.gws-panel{padding:14px}.gws-wide{grid-column:auto}}.gws-shell{padding:16px 12px 30px;border-radius:28px;background:radial-gradient(ellipse at 8% 0%,#dbeafe 0,transparent 36%),radial-gradient(ellipse at 95% 20%,#bfdbfe 0,transparent 30%),linear-gradient(135deg,#edf5ff,#e8f0fa 58%,#f8fbff);border:1px solid #ffffffb8;box-shadow:0 24px 70px #0b2d5018}.gws-head{background:linear-gradient(120deg,rgba(5,26,57,.96),rgba(15,83,135,.9) 58%,rgba(38,137,190,.86));border:1px solid #ffffff65;border-radius:26px;box-shadow:0 24px 55px #0a31552c,inset 0 1px 0 #ffffff40;backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px)}.gws-admin-stats{gap:14px}.gws-stat{background:rgba(255,255,255,.64);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);border:1px solid #ffffffd9;border-radius:19px;box-shadow:0 14px 32px #173d6512,inset 0 1px 0 #fff}.gws-stat b{font-size:25px;color:#0877b8}.gws-panel{background:rgba(255,255,255,.68);backdrop-filter:blur(22px);-webkit-backdrop-filter:blur(22px);border:1px solid #ffffffdc;border-radius:24px;box-shadow:0 18px 48px #153b6118,inset 0 1px 0 #fff}.gws-field input,.gws-field textarea,.gws-field select{background:rgba(255,255,255,.82);border:1px solid #cbdff2;border-radius:13px;box-shadow:inset 0 1px 3px #1c4c7510}.gws-field input:focus,.gws-field textarea:focus{border-color:#38a1df;box-shadow:0 0 0 4px #38a1df22,0 8px 20px #1c4c7510}.gws-upload{background:rgba(239,247,255,.76);border:1px dashed #80add2;border-radius:16px}.gws-btn{border:1px solid #ffffffa8;border-radius:13px;box-shadow:0 7px 18px #143b6112;transition:transform .2s,box-shadow .2s}.gws-btn:hover{transform:translateY(-2px);box-shadow:0 12px 24px #143b6120}.gws-btn.primary{background:linear-gradient(115deg,#0872b9,#31a4df);box-shadow:0 9px 22px #0872b933}.gws-btn.dark{background:linear-gradient(115deg,#09284b,#1b5684)}.gws-preview{border:1px solid #fff;border-radius:18px;box-shadow:0 12px 35px #143b6118,inset 0 0 0 5px #f4f8fc}@media(max-width:650px){.gws-shell{padding:8px}.gws-head{border-radius:20px}.gws-panel{border-radius:18px}}.gws-layout{display:grid!important;grid-template-columns:minmax(460px,1.12fr) minmax(420px,.88fr)!important;gap:22px!important;align-items:start!important}.gws-layout>.gws-panel{min-width:0}.gws-layout>.gws-panel:last-child{position:sticky!important;top:12px!important;align-self:start!important;max-height:calc(100vh - 24px)!important;overflow-y:auto!important;overscroll-behavior:contain!important;z-index:20!important}.gws-layout>.gws-panel:last-child h3{position:sticky;top:-1px;z-index:2;background:rgba(255,255,255,.96);padding-top:4px}.gws-preview{display:block!important;width:100%!important;height:calc(100vh - 150px)!important;min-height:620px!important;max-height:860px!important;aspect-ratio:auto!important;background:#fff}@media(max-width:950px){.gws-layout>.gws-panel:last-child{position:relative!important;top:auto!important;max-height:none!important;overflow:visible!important}.gws-preview{height:78vh!important;min-height:520px!important;max-height:760px!important}}.gws-fields{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:15px!important}.gws-field{min-width:0!important;gap:8px!important;line-height:1.45!important;font-size:13px!important}.gws-field input:not([type=color]):not([type=file]),.gws-field select{box-sizing:border-box!important;width:100%!important;min-height:44px!important;padding:11px 13px!important;font-size:14px!important;line-height:1.4!important}.gws-field textarea{box-sizing:border-box!important;width:100%!important;min-height:118px!important;padding:12px 13px!important;font-size:14px!important;line-height:1.55!important}.gws-field input:focus,.gws-field textarea:focus,.gws-field select:focus{outline:none!important;border-color:#168bd0!important;box-shadow:0 0 0 3px #168bd022!important}.gws-panel{padding:20px!important}.gws-actions{gap:10px!important}.gws-btn{min-height:42px!important;padding:11px 15px!important}.gws-note{line-height:1.6!important}@media(max-width:1050px){.gws-layout{grid-template-columns:minmax(0,1fr)!important}.gws-layout>.gws-panel:last-child{position:static}.gws-preview{aspect-ratio:16/9!important;min-height:360px!important;max-height:620px!important}}@media(max-width:620px){.gws-fields{grid-template-columns:minmax(0,1fr)!important}.gws-panel{padding:14px!important}.gws-preview{min-height:300px!important;aspect-ratio:4/3!important}.gws-wide{grid-column:1/-1!important}}.gws-head{padding:42px!important;min-height:230px!important}.gws-head>div:first-child{font-size:clamp(17px,1.8vw,22px)!important;letter-spacing:2.8px!important}.gws-head h2{font-size:clamp(40px,5vw,58px)!important;line-height:1.08!important;margin:14px 0!important}.gws-head p{font-size:clamp(18px,1.65vw,22px)!important;line-height:1.75!important;max-width:1050px!important}.gws-head>div:last-child span{font-size:16px!important;padding:9px 13px!important}.gws-layout{display:flex!important;flex-direction:column!important;gap:20px!important}.gws-layout>.gws-panel{width:100%!important;max-width:none!important}.gws-layout>.gws-panel:last-child{order:-1!important;position:static!important;width:100%!important}.gws-layout>.gws-panel:last-child .gws-preview{width:100%!important;max-width:none!important;height:620px!important;aspect-ratio:16/9!important;min-height:420px!important;max-height:720px!important}@media(max-width:650px){.gws-head{padding:25px!important}.gws-head h2{font-size:clamp(32px,8vw,43px)!important}.gws-head p{font-size:16px!important}.gws-layout>.gws-panel:last-child .gws-preview{height:420px!important;min-height:320px!important;aspect-ratio:4/3!important}}/* RESPONSIVE ADMIN PANEL — desktop & mobile */ .gws-shell{width:100%!important;max-width:1600px!important;margin:0 auto!important;padding:clamp(8px,1.5vw,20px)!important;border-radius:22px!important;box-sizing:border-box!important} .gws-head{padding:clamp(18px,2vw,30px)!important;border-radius:20px!important} .gws-head h2{font-size:clamp(24px,2.5vw,36px)!important;line-height:1.15!important} .gws-head p{max-width:980px!important;font-size:clamp(13px,1vw,15px)!important;line-height:1.6!important} .gws-admin-stats{grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:10px!important;margin:12px 0 16px!important} .gws-admin-stats .gws-stat{min-width:0!important;padding:12px 14px!important;border-radius:14px!important} .gws-admin-stats .gws-stat b{font-size:clamp(19px,1.8vw,25px)!important} .gws-admin-stats .gws-stat span{font-size:clamp(9px,.8vw,11px)!important;letter-spacing:.35px!important;line-height:1.35!important} .gws-layout{grid-template-columns:minmax(0,1.08fr) minmax(300px,.92fr)!important;gap:14px!important;align-items:start!important} .gws-panel{min-width:0!important;padding:clamp(13px,1.4vw,20px)!important;border-radius:18px!important} .gws-fields{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:10px!important} .gws-field,.gws-field input,.gws-field textarea,.gws-field select{min-width:0!important;max-width:100%!important;box-sizing:border-box!important} .gws-panel:last-child .gws-preview{width:100%!important;max-width:100%!important} @media(max-width:900px){.gws-layout{grid-template-columns:minmax(0,1fr)!important}.gws-panel:last-child .gws-preview{height:560px!important}} @media(max-width:650px){ .gws-shell{padding:8px!important;border-radius:15px!important} .gws-head{padding:17px!important;border-radius:16px!important} .gws-head h2{font-size:clamp(22px,6vw,29px)!important} .gws-head p{font-size:13px!important;line-height:1.55!important} .gws-head>div:last-child{gap:6px!important} .gws-head>div:last-child span{font-size:10px!important;padding:6px 8px!important} .gws-admin-stats{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:7px!important;margin:9px 0 12px!important} .gws-admin-stats .gws-stat{padding:9px 10px!important;border-radius:12px!important} .gws-admin-stats .gws-stat b{font-size:20px!important} .gws-admin-stats .gws-stat span{font-size:9px!important;letter-spacing:.2px!important} .gws-layout{gap:10px!important;margin-top:10px!important} .gws-panel{padding:12px!important;border-radius:15px!important} .gws-panel h3{font-size:15px!important;line-height:1.35!important;margin-bottom:11px!important} .gws-fields{grid-template-columns:minmax(0,1fr)!important;gap:9px!important} .gws-field{font-size:12px!important} .gws-field input,.gws-field textarea,.gws-field select{font-size:14px!important;padding:10px!important} .gws-panel:last-child .gws-preview{height:440px!important;min-height:300px!important} } @media(max-width:380px){.gws-head>div:last-child span{font-size:9px!important}.gws-panel{padding:10px!important}}</style><section class="gws-head"><div style="font-size:12px;letter-spacing:2px;font-weight:800;color:#bfdbfe">GURU SMART AI · SCHOOL WEBSITE CONTROL CENTER</div><h2>Panel Admin Website Sekolah</h2><p>Kelola seluruh bagian portal sekolah bergaya Cimahi: header, navigasi, Top Tags, bar Berita Terbaru, berita utama, tab sidebar Terbaru/Populer/Trending, foto, profil, program, prestasi, agenda, PPDB, kontak, footer, dan publikasi.</p><div style="display:flex;gap:8px;flex-wrap:wrap"><span>✦ Desain responsif</span><span>✦ Konten sekolah lengkap</span><span>✦ Galeri foto</span><span>✦ Panel admin sekolah · Login akun · Cloud save · Publikasi</span></div></section><section class="gws-admin-stats" aria-label="Ringkasan panel admin"> <div class="gws-stat"><b>01</b><span>Identitas Sekolah</span></div> <div class="gws-stat"><b>02</b><span>Konten & Informasi</span></div> <div class="gws-stat"><b>03</b><span>Galeri & Tampilan</span></div> <div class="gws-stat"><b>04</b><span>Publikasi Website</span></div> </section><div class="gws-layout"><section class="gws-panel"><h3>⚙️ Panel Admin · Identitas & Konten Sekolah</h3><div class="gws-fields"><label class="gws-field gws-wide"><span>Alamat website (slug)</span><input id="gws_slug" placeholder="contoh: smpn1-palembang" value="'+esc(d.name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''))+'"><small class="gws-note">Yang ditampilkan hanya slug sekolah. Alamat dasar dikelola sistem secara internal.</small></label>'+controls+'<label class="gws-field"><span>Warna utama website</span><div class="gws-color-control"><input id="gws_theme" type="color" value="'+esc(d.theme)+'"><output class="gws-color-hex" id="gws_theme_hex">'+esc(d.theme)+'</output></div></label><label class="gws-field"><span>Warna aksen / tombol / tautan</span><div class="gws-color-control"><input id="gws_themeAccent" type="color" value="'+esc(d.themeAccent||defaults.themeAccent)+'"><output class="gws-color-hex" id="gws_themeAccent_hex">'+esc(d.themeAccent||defaults.themeAccent)+'</output></div></label><label class="gws-field"><span>Warna latar halaman</span><div class="gws-color-control"><input id="gws_themeBackground" type="color" value="'+esc(d.themeBackground||defaults.themeBackground)+'"><output class="gws-color-hex" id="gws_themeBackground_hex">'+esc(d.themeBackground||defaults.themeBackground)+'</output></div></label><label class="gws-field gws-wide"><span>Logo Sekolah</span><div class="gws-upload"><input id="gws_logo_file" type="file" accept="image/*"><div class="gws-note">PNG transparan disarankan · Maksimal 8 MB</div></div></label><label class="gws-field gws-wide"><span>Foto background slideshow website (bisa pilih beberapa)</span><div class="gws-upload"><input id="gws_hero_file" type="file" accept="image/*" multiple><div class="gws-note">Pilih beberapa foto khusus background di sini. Foto dokumentasi/galeri tidak akan digunakan sebagai slide background · Maksimal 12 foto, 8 MB per foto</div></div></label><label class="gws-field gws-wide"><span>Foto Kepala Sekolah</span><div class="gws-upload"><input id="gws_principal_file" type="file" accept="image/*"><div class="gws-note">Unggah foto resmi kepala sekolah (disarankan potret tegak). Foto tampil di bagian Sambutan Kepala Sekolah · Maksimal 8 MB</div></div></label><label class="gws-field gws-wide"><span>Galeri foto kegiatan sekolah (bisa pilih beberapa foto)</span><div class="gws-upload"><input id="gws_gallery_files" type="file" accept="image/*" multiple><div class="gws-note">Pilih beberapa foto sekaligus. Maksimal 8 MB per foto.</div></div><div id="gws_gallery_editor" class="gws-wide"></div></label></div><div class="gws-actions"><button class="gws-btn" id="gws_save">Simpan Draft</button><button class="gws-btn primary" id="gws_preview">Perbarui Pratinjau</button><button class="gws-btn dark" id="gws_download">Unduh Website HTML</button><button class="gws-btn primary" id="gws_publish">🚀 Publikasikan Sekarang</button></div><a id="gws_public_link" target="_blank" rel="noopener" style="display:none;margin-top:10px;font-weight:800;color:#1764a5"></a><div class="gws-status" id="gws_status" role="status"></div><details class="gws-panel" id="gws_ppdb_panel" style="margin-top:18px"><summary style="cursor:pointer;font-size:18px;font-weight:850;color:#173b68;padding:4px 2px">📋 Panel Data Pendaftar PPDB Online · Klik untuk membuka data</summary><p class="gws-note">Data pendaftar dari formulir website publik, khusus akun sekolah ini. Data otomatis dimuat saat panel dibuka.</p><div class="gws-actions"><button class="gws-btn primary" id="gws_ppdb_load">Muat Daftar Pendaftar</button><button class="gws-btn" id="gws_ppdb_csv">Unduh CSV</button></div><div id="gws_ppdb_list" style="overflow:auto;margin-top:12px"></div></details><p class="gws-note">Panel ini menggunakan sesi login Guru Smart AI. Draft dan foto tersimpan pada ruang data akun yang sedang login. Klik Publikasikan Sekarang untuk menerbitkan website melalui Cloudflare Worker tanpa unggah manual. Foto otomatis diperkecil agar hemat penyimpanan.</p></section><section class="gws-panel"><h3>👁️ Pratinjau Website Sekolah</h3><iframe title="Pratinjau website sekolah" id="gws_frame" class="gws-preview" sandbox="allow-scripts allow-same-origin"></iframe><p class="gws-note">Pratinjau menampilkan desain website publik yang akan dihasilkan.</p></section></div></div>';
    // Susun panel berdasarkan fungsi masing-masing agar tidak menjadi satu formulir panjang.
    (function organizeAdminSections(){
      var fieldsBox=c.querySelector('.gws-fields');if(!fieldsBox)return;
      var groups=[
        {id:'identitas',label:'Identitas Sekolah',desc:'Nama resmi, NPSN, jenjang, alamat, kepala sekolah, dan logo.',keys:['slug','name','tagline','npsn','level','address','phone','email','principal','logo_file']},
        {id:'header',label:'Header & Tampilan',desc:'Atur foto slideshow, warna utama, aksen, dan latar website.',keys:['hero_file','theme','themeAccent','themeBackground']},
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
        else if(kind==='preview'){updatePreview();if(note)note.textContent='Pratinjau diperbarui berdasarkan isi panel saat ini.';}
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
      var style=document.createElement('style');style.textContent='.gws-manager{display:grid;grid-template-columns:205px minmax(0,1fr);gap:16px;align-items:start}.gws-manager-tabs{display:flex;flex-direction:column;gap:7px;position:sticky;top:12px;max-height:calc(100vh - 24px);overflow:auto;padding:2px 4px 8px}.gws-manager-tab{display:flex;align-items:center;gap:10px;text-align:left;padding:12px 10px;border:1px solid #dce7ef;border-radius:11px;background:#f7fafc;color:#31506a;font-weight:800;font-size:12px;cursor:pointer}.gws-manager-tab.active{background:#e5f4f3;border-color:#078b88;color:#067b79;box-shadow:inset 3px 0 #078b88}.gws-tab-number{font-size:10px;color:#078b88}.gws-manager-section{display:none}.gws-manager-section.active{display:block}.gws-manager-section-head{padding:0 0 13px;margin-bottom:14px;border-bottom:1px solid #e5edf2}.gws-manager-section-head b{display:block;font-size:17px;color:#173e50}.gws-manager-section-head small{display:block;color:#718391;font-size:11px;margin-top:4px}.gws-group-fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.gws-group-fields .gws-wide{grid-column:1/-1}.gws-section-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:18px;padding-top:14px;border-top:1px solid #dceaf5}.gws-section-status{width:100%;font-size:11px;color:#55718a;padding:3px 2px;min-height:18px}.gws-manager-tab{background:rgba(255,255,255,.78);border-color:#d4e5f4}.gws-manager-tab.active{background:linear-gradient(120deg,#dff5ff,#e7f0ff);border-color:#75bde6;color:#075b91;box-shadow:inset 3px 0 #1597d0,0 5px 15px #1b6c9a12}@media(max-width:760px){.gws-manager{grid-template-columns:1fr}.gws-manager-tabs{position:static;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}.gws-manager-tab{padding:9px 7px;font-size:10px}.gws-group-fields{grid-template-columns:1fr}.gws-group-fields .gws-wide{grid-column:auto}}';manager.appendChild(style);
    })();
    fields.forEach(function(f){var el=get('gws_'+f[0]);if(el)el.addEventListener('input',updatePreview);});
    get('gws_theme').addEventListener('input',updatePreview);get('gws_themeAccent').addEventListener('input',updatePreview);get('gws_themeBackground').addEventListener('input',updatePreview);['theme','themeAccent','themeBackground'].forEach(function(k){var c=get('gws_'+k),o=get('gws_'+k+'_hex');if(c&&o){var sync=function(){o.textContent=(c.value||'').toUpperCase();};c.addEventListener('input',sync);sync();}});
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
  function renderPpdbApplications(){var box=get('gws_ppdb_list');if(!box)return;if(!ppdbRows.length){box.innerHTML='<p class="gws-note">Belum ada pendaftar online.</p>';return;}box.innerHTML='<table style="width:100%;border-collapse:collapse;font-size:12px"><thead><tr><th>No. Daftar</th><th>Nama</th><th>Jalur</th><th>WhatsApp</th><th>Status</th><th>Aksi</th></tr></thead><tbody>'+ppdbRows.map(function(x){var a=x.applicant||{};return '<tr style="border-top:1px solid #dbe7f3"><td>'+esc(x.registration_no)+'</td><td>'+esc(a.fullName)+'</td><td>'+esc(a.pathway)+'</td><td>'+esc(a.parentPhone)+'</td><td><select data-ppdb-status="'+esc(x.id)+'">'+['Menunggu Verifikasi','Berkas Tidak Lengkap','Terverifikasi','Diterima','Tidak Diterima','Daftar Ulang'].map(function(st){return '<option '+(x.status===st?'selected':'')+'>'+st+'</option>';}).join('')+'</select></td><td><button class="gws-btn primary" data-ppdb-save="'+esc(x.id)+'">Simpan</button></td></tr><tr><td colspan="6"><details><summary>Detail '+esc(a.fullName)+' · '+esc(a.birthPlace||'')+' '+esc(a.birthDate||'')+'</summary><div style="padding:10px">NIK: '+esc(a.nik)+' · NISN: '+esc(a.nisn)+'<br>Alamat: '+esc(a.address)+'<br>Asal sekolah: '+esc(a.originSchool)+'<br>Orang tua: '+esc(a.fatherName)+' / '+esc(a.motherName)+' · '+esc(a.parentPhone)+'<br>Catatan: '+esc(a.notes)+'<br>Dokumen: '+Object.keys(a.documents||{}).map(function(k){var doc=a.documents[k]||{};return doc.data&&/^data:(application\/pdf|image\/(jpeg|png));base64,/.test(doc.data)?'<a href="'+doc.data+'" download="'+esc(doc.name||k)+'">Unduh '+esc(k)+'</a>':esc(k);}).join(' · ')+'</div></details></td></tr>';}).join('')+'</tbody></table>';
    box.querySelectorAll('[data-ppdb-save]').forEach(function(btn){btn.onclick=function(){var id=btn.getAttribute('data-ppdb-save'),sel=box.querySelector('[data-ppdb-status="'+id+'"]');authToken().then(function(token){return fetch(SITE_API,{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+token},body:JSON.stringify({action:'ppdb_status',id:id,status:sel.value})});}).then(function(r){return r.json().then(function(j){if(!r.ok)throw new Error(j.error||'Gagal menyimpan');return j;});}).then(function(){status('Status pendaftar diperbarui.');}).catch(function(e){status(e.message);});};});
  }
  function downloadPpdbCsv(){var rows=[['Nomor Pendaftaran','Nama','NIK','NISN','Tanggal Lahir','Jenis Kelamin','Alamat','Sekolah Asal','Jalur','Ayah','Ibu','WhatsApp','Status']].concat(ppdbRows.map(function(x){var a=x.applicant||{};return [x.registration_no,a.fullName,a.nik,a.nisn,a.birthDate,a.gender,a.address,a.originSchool,a.pathway,a.fatherName,a.motherName,a.parentPhone,x.status];}));var csv='\ufeff'+rows.map(function(r){return r.map(function(v){return '"'+String(v||'').replace(/"/g,'""')+'"';}).join(',');}).join('\r\n');var u=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=u;a.download='daftar-ppdb-'+(savedSlug||'sekolah')+'.csv';a.click();URL.revokeObjectURL(u);}
  function renderGalleryEditor(){
    var box=get('gws_gallery_editor');if(!box)return;
    box.innerHTML='<div style="margin-top:12px;padding:14px;border:1px solid #dbeafe;border-radius:16px;background:rgba(239,247,255,.7)"><b style="display:block;margin-bottom:10px;color:#17436d">Keterangan setiap foto galeri</b>'+(photos.gallery||[]).map(function(item,i){if(typeof item==='string')item=photos.gallery[i]={src:item,description:'Dokumentasi kegiatan sekolah '+(i+1)};return '<label class="gws-field" style="display:grid;grid-template-columns:76px 1fr;align-items:center;margin:8px 0"><img src="'+item.src+'" style="width:76px;height:62px;object-fit:cover;border-radius:10px"><span>Foto '+(i+1)+'<input data-gallery-desc="'+i+'" value="'+esc(item.description||'')+'" placeholder="Contoh: Kegiatan upacara bendera"></span></label>';}).join('')+'</div>';
    box.querySelectorAll('[data-gallery-desc]').forEach(function(el){el.addEventListener('input',function(){var i=Number(el.getAttribute('data-gallery-desc'));photos.gallery[i].description=el.value;updatePreview();});});
  }
  function current(){var d=readForm();d.navLabels=lines(d.navLabels).filter(function(x){return !/^(gtk|hubungan\s+industri)$/i.test(String(x).trim());}).join('\n');d.theme=val('gws_theme')||defaults.theme;d.themeAccent=val('gws_themeAccent')||defaults.themeAccent;d.themeBackground=val('gws_themeBackground')||defaults.themeBackground;return d;}
  function updatePreview(){var f=get('gws_frame');if(!f)return;try{f.srcdoc=websiteHtml(current(),photos,val('gws_slug')||savedSlug,publicSchoolData);}catch(e){status('Pratinjau gagal dibuat: '+e.message);}}
  function download(){var html=websiteHtml(current(),photos,val('gws_slug')||savedSlug,publicSchoolData);var blob=new Blob([html],{type:'text/html;charset=utf-8'});var url=URL.createObjectURL(blob);var a=document.createElement('a');a.href=url;a.download=(current().name||'website-sekolah').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')+'.html';document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(url);},1500);status('File website HTML berhasil dibuat. Silakan unggah ke hosting sekolah.');}
  window.renderWebsiteSekolah=render;
  // Menu sudah terdaftar pada navigasi inti app.js agar tidak terhapus saat sidebar dirender ulang.
  function waitForApp(){if(typeof window.renderContent!=='function')setTimeout(waitForApp,100);}
  waitForApp();
})();
