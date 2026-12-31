/* GURU SMART AI — Modul KARTU GURU (modul APLIKASI terpisah, tidak mengubah app.js)
   ============================================================
   Fitur:
   1. Menu baru "Kartu Guru" di sidebar (peran: admin & guru), otomatis
      muncul setelah "Data Guru" — dipasang dari modul ini, aman untuk
      pembaruan app.js di masa depan.
   2. Pilih guru dari Data Guru → atur warna kartu (utama/gradasi/garis/judul
      + prasetel warna), logo sekolah, TTD kepala sekolah & stempel
      (bawaan dari panel Logo, Stempel & TTD; bisa diganti sementara).
   3. Pratinjau kartu langsung (depan + QR profil digital guru).
   4. Cetak satu guru atau SEMUA guru sekaligus (depan + belakang, A4).
   5. Simpan PNG (html2canvas) dan Bagikan Profil Digital Guru (QR + tautan).
   Desain kartu memakai kelas .student-card-face bawaan agar konsisten
   dengan Kartu Pelajar; warna kartu guru tersimpan terpisah di localStorage.
   ============================================================ */
(function(){
  'use strict';
  if (window.__GS_KARTU_GURU__) return;
  window.__GS_KARTU_GURU__ = true;

  var MENU_ID = 'kartu_guru';
  var ICON = 'M3 10h18M7 15h2m3 0h2M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z';

  /* Kunci localStorage warna kartu guru — terpisah dari Kartu Pelajar */
  var LS = {
    main :'guruSmartTeacherCardColorRGB',
    grad :'guruSmartTeacherCardGradientRGB',
    line :'guruSmartTeacherCardLineColorRGB',
    title:'guruSmartTeacherCardTitleColorRGB'
  };
  var DEFAULTS = { main:'#2563EB', grad:'#93C5FD', line:'#1E40AF', title:'#1E40AF' };
  var PRESETS = ['#2563EB','#00C853','#dc2626','#7c3aed','#123c69','#ea580c'];

  /* Status modul (sesi ini saja untuk penggantian logo/TTD/stempel) */
  var state = { teacherId:null, teachers:[], prof:{}, logo:'', sign:'', stamp:'', shareUrl:'' };

  /* ---------- Util ---------- */
  function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}); }
  function safeId(s){ return String(s==null?'':s).replace(/[^a-zA-Z0-9_-]/g,''); }
  function initials(n){
    if (window.gsTeacherInitials) { try { return window.gsTeacherInitials(n); } catch(e){} }
    var s=String(n||'').trim(); if(!s)return '?';
    return s.split(/\s+/).slice(0,2).map(function(w){return w.charAt(0).toUpperCase();}).join('')||'?';
  }
  function fmtDate(v){
    if (typeof formatDateID==='function') { try { return formatDateID(v); } catch(e){} }
    return v||'-';
  }
  function lsGet(k){ try { return window.gsLSGet ? window.gsLSGet(k) : localStorage.getItem(k); } catch(e){ return null; } }
  function lsSet(k,v){ try { if (window.gsLSSet) { window.gsLSSet(k,v); } else { localStorage.setItem(k,v); } } catch(e){} }
  function toast(msg,type){ try { if (typeof showToast==='function') showToast(msg,type); else console.log('['+type+'] '+msg); } catch(e){} }
  function currentTeacher(){ var id=String(state.teacherId||''); return state.teachers.find(function(t){return String(t.id)===id;})||null; }

  /* Aset efektif: pengganti sesi > profil sekolah */
  function effLogo(){
    if (state.logo) return state.logo;
    try { if (window.gsEnsureCardLogo && state.prof) return window.gsEnsureCardLogo(state.prof)||''; } catch(e){}
    return (state.prof && (state.prof.logo_left||state.prof.logo_right)) || '';
  }
  function effSign(){ return state.sign || (state.prof && state.prof.principal_sign) || ''; }
  function effStamp(){ return state.stamp || (state.prof && state.prof.principal_stamp) || ''; }

  function colors(){
    var g=function(id,k){ var el=document.getElementById(id); return (el&&el.value)||lsGet(k)||DEFAULTS[k]; };
    return { main:g('kgColorMain',LS.main), grad:g('kgColorGrad',LS.grad), line:g('kgColorLine',LS.line), title:g('kgColorTitle',LS.title) };
  }

  /* Warna hex -> rgba. Dipakai pengganti color-mix() agar html2canvas
     (Simpan PNG) bisa membaca warna — color-mix tidak didukungnya. */
  function hexToRgba(hex,alpha){
    var m=/^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(String(hex||''));
    if(!m) return 'rgba(37,99,235,'+alpha+')';
    return 'rgba('+parseInt(m[1],16)+','+parseInt(m[2],16)+','+parseInt(m[3],16)+','+alpha+')';
  }

  /* Tautan profil digital guru (dipakai QR kartu & tombol Bagikan) */
  function profileUrl(t){
    try{
      if (!window.gsProfilQrUrl) return '';
      var photo=(t.photo && /^https?:\/\//i.test(String(t.photo)))?t.photo:'';
      return window.gsProfilQrUrl({
        nama:t.name, nis:t.nip, kelas:t.subject||'-', jk:t.gender, tgl:t.birthdate,
        alamat:t.address, telepon:t.phone, email:t.email,
        sekolah:(state.prof&&(state.prof.name||state.prof.kop_line1))||'GURU SMART AI',
        foto:photo, src:'g', kegiatan:t.subject||'',
        sp:(typeof currentUser!=='undefined'&&currentUser&&currentUser.id)||''
      });
    }catch(e){ return ''; }
  }

  /* ---------- Pembuat kartu (memakai kelas .student-card-* bawaan) ---------- */
  function cardFront(t, opt){
    opt=opt||{};
    var logo=opt.logo!==undefined?opt.logo:effLogo();
    var sign=opt.sign!==undefined?opt.sign:effSign();
    var stamp=opt.stamp!==undefined?opt.stamp:effStamp();
    var qid=opt.qid||('kgQR_'+safeId(t.id));
    var school=esc(state.prof&&state.prof.name||'NAMA SEKOLAH');
    var address=esc(state.prof&&(state.prof.address||state.prof.school_address)||'');
    var logoHtml=logo
      ? '<img src="'+esc(logo)+'" alt="Logo sekolah">'
      : '<div style="width:12mm;height:12mm;background:#fff;color:#1e3a8a;display:flex;align-items:center;justify-content:center;border-radius:2mm;font-size:5pt">LOGO</div>';
    var photoHtml=t.photo
      ? '<img class="student-card-front-photo" src="'+esc(t.photo)+'" alt="Foto guru">'
      : '<div class="student-card-front-photo" style="display:flex;align-items:center;justify-content:center;text-align:center;font-size:6pt">FOTO GURU</div>';
    return '<article class="student-card-face">'
      +'<div class="student-card-front-head">'+logoHtml
      +'<div><div style="font-size:9pt">'+school+'</div><div>'+address+'</div></div></div>'
      +'<div class="student-card-front-body">'+photoHtml
      +'<div class="student-card-front-info">'
      +'<strong class="student-card-identity-title">KARTU GURU</strong>'
      +'<div class="student-card-data-row"><span>Nama Guru</span><b>: '+esc(t.name||'-')+'</b></div>'
      +'<div class="student-card-data-row"><span>NIP</span><b>: '+esc(t.nip||'-')+'</b></div>'
      +'<div class="student-card-data-row"><span>Mata Pelajaran</span><b>: '+esc(t.subject||'-')+'</b></div>'
      +'<div class="student-card-data-row"><span>Tanggal Lahir</span><b>: '+esc(fmtDate(t.birthdate))+'</b></div>'
      +'</div>'
      +'<div class="student-card-bottom">'
      +'<div id="'+qid+'" class="student-card-front-qr"></div>'
      +'<div class="student-card-sign">Kepala Sekolah'
      +'<div class="student-card-sign-assets">'
      +(sign?'<img src="'+esc(sign)+'" alt="Tanda tangan">':'<span style="width:12mm;height:7mm"></span>')
      +(stamp?'<img class="student-card-stamp" src="'+esc(stamp)+'" alt="Stempel sekolah">':'')
      +'</div>'
      +'<div style="border-top:.3mm solid #333;padding-top:1mm;font-weight:bold">'+esc(state.prof&&state.prof.principal||'-')+'</div>'
      +'<div>NIP. '+esc(state.prof&&state.prof.principal_nip||'-')+'</div>'
      +'</div></div></div></article>';
  }

  function cardBack(t){
    var school=esc(state.prof&&state.prof.name||'NAMA SEKOLAH');
    var address=esc(state.prof&&(state.prof.address||state.prof.school_address)||'');
    var logo=effLogo();
    var logoHtml=logo
      ? '<img class="student-card-back-logo" src="'+esc(logo)+'" alt="Logo sekolah">'
      : '<div class="student-card-back-logo" style="display:flex;align-items:center;justify-content:center;text-align:center">LOGO SEKOLAH</div>';
    return '<article class="student-card-face student-card-back">'
      +'<div class="student-card-back-title">KARTU GURU</div>'
      +'<div class="student-card-back-content">'+logoHtml
      +'<div class="student-card-back-rules"><b>KETENTUAN</b>'
      +'<div>\u2022 Kartu berlaku selama pemilik masih terdaftar sebagai guru '+school+'.</div>'
      +'<div>\u2022 Kartu tidak boleh dipindah tangankan.</div>'
      +'<div>\u2022 Jika kartu hilang, hubungi pihak sekolah.</div>'
      +'<div style="margin-top:2mm">Alamat: '+address+'</div>'
      +'</div></div>'
      +'<div class="student-card-back-footer">'+school+(address?'<br><span style="font-weight:normal">'+address+'</span>':'')+'</div>'
      +'</article>';
  }

  /* Penerapan warna pada pratinjau (meniru kustomisasi Kartu Pelajar).
     v2 — PERBAIKAN "Garis" & "Judul" tidak berubah: gaya kartu pada style.css
     memakai !important (warna judul, latar kepala kartu) dan mendeklarasikan
     variabel --card-color pada .student-card-face sendiri, sehingga warna yang
     ditulis ke elemen pembungkus / tanpa prioritas 'important' selalu kalah
     oleh CSS dan pratinjau tidak pernah berubah. Warna kini diterapkan
     LANGSUNG pada elemen .student-card-face (depan & belakang) dengan prioritas
     'important' — persis seperti applyStudentCardColors pada Kartu Pelajar
     yang sudah terbukti berfungsi. */
  function applyColorsTo(el, c){
    if (!el) return;
    var nodes=[];
    if (el.classList && el.classList.contains('student-card-face')) nodes.push(el);
    Array.prototype.forEach.call(el.querySelectorAll('.student-card-face'),function(f){ nodes.push(f); });
    nodes.forEach(function(face){
      var set=function(node,p,v){ node.style.setProperty(p,v,'important'); };
      set(face,'--card-color',c.main);
      set(face,'--card-gradient-end',c.grad);
      set(face,'--card-line-color',c.line);
      set(face,'--card-title-color',c.title);
      set(face,'border-color',c.line);
      set(face,'background','linear-gradient(135deg,#ffffff 0%,'+hexToRgba(c.main,.07)+' 100%)');
      var head=face.querySelector('.student-card-front-head');
      if (head){ set(head,'background','linear-gradient(105deg,'+c.main+' 0%,'+c.grad+' 52%,'+c.main+' 100%)'); set(head,'border-bottom-color',c.line); }
      var title=face.querySelector('.student-card-identity-title');
      if (title){ set(title,'color',c.title); set(title,'border-color',c.line); }
      var ph=face.querySelector('.student-card-front-photo');
      if (ph){ set(ph,'border-color',c.line); }
      var bt=face.querySelector('.student-card-back-title');
      if (bt){ set(bt,'background','linear-gradient(100deg,'+c.main+' 0%,'+c.grad+' 100%)'); }
      var bf=face.querySelector('.student-card-back-footer');
      if (bf){ set(bf,'background','linear-gradient(100deg,'+c.main+' 0%,'+c.grad+' 100%)'); set(bf,'border-top-color',c.line); }
      var bl=face.querySelector('.student-card-back-logo');
      if (bl){ set(bl,'border-color',c.line); }
    });
  }

  /* Garis aksen pada kartu (elemen semu :after di bawah kepala kartu & :before
     di atas kaki sisi belakang) tidak dapat diberi gaya inline — aturan CSS
     kecil ini dipasang SEKALI agar aksen ikut mengikuti warna "Garis"
     (--card-line-color dipasang pada .student-card-face oleh applyColorsTo /
     applyPrintColors). Nilai bawaan #ffcc27 dipertahankan bila variabel kosong. */
  function ensureAccentStyle(){
    if (document.getElementById('kgAccentStyle')) return;
    try{
      var st=document.createElement('style');
      st.id='kgAccentStyle';
      st.textContent=''
        +'#kgPreviewCard .student-card-front-head:after, #printArea .student-card-front-head:after{background:var(--card-line-color,#ffcc27)!important}'
        +'#kgPreviewCard .student-card-back-footer:before, #printArea .student-card-back-footer:before{background:var(--card-line-color,#ffcc27)!important}';
      document.head.appendChild(st);
    }catch(e){}
  }
  ensureAccentStyle();

  /* Penerapan warna presisi untuk hasil cetak (meniru Kartu Pelajar) */
  function applyPrintColors(root){
    var c=colors();
    var set=function(el,p,v){ if(el) el.style.setProperty(p,v,'important'); };
    root.querySelectorAll('.student-card-face').forEach(function(card){
      set(card,'--card-color',c.main); set(card,'--card-gradient-end',c.grad);
      set(card,'--card-line-color',c.line); set(card,'--card-title-color',c.title);
      set(card,'border-color',c.line);
      if (card.classList.contains('student-card-back')){
        set(card,'background-color','#ffffff');
        set(card,'background-image','linear-gradient(135deg,#ffffff 0%,#ffffff 72%,'+c.main+'12 100%)');
      }
    });
    root.querySelectorAll('.student-card-front-head').forEach(function(el){
      set(el,'background','linear-gradient(105deg,'+c.main+' 0%,'+c.grad+' 52%,'+c.main+' 100%)');
      set(el,'border-bottom-color',c.line);
    });
    root.querySelectorAll('.student-card-identity-title').forEach(function(el){ set(el,'color',c.title); set(el,'border-color',c.line); });
    root.querySelectorAll('.student-card-front-photo').forEach(function(el){ set(el,'border-color',c.line); });
    root.querySelectorAll('.student-card-back-title').forEach(function(el){ set(el,'background','linear-gradient(100deg,'+c.main+' 0%,'+c.grad+' 100%)'); set(el,'color','#ffffff'); });
    root.querySelectorAll('.student-card-back-footer').forEach(function(el){ set(el,'background','linear-gradient(100deg,'+c.main+' 0%,'+c.grad+' 100%)'); set(el,'border-top-color',c.line); set(el,'color','#ffffff'); });
    root.querySelectorAll('.student-card-back-logo').forEach(function(el){ set(el,'border-color',c.line); });
    root.querySelectorAll('.student-card-face,.student-card-face *').forEach(function(el){ set(el,'-webkit-print-color-adjust','exact'); set(el,'print-color-adjust','exact'); });
  }

  /* ---------- Panel utama ---------- */
  window.renderKartuGuru = async function(){
    var content=document.getElementById('content');
    if (!content) return;
    content.innerHTML='<div class="flex items-center gap-3 p-6 text-slate-500"><div class="w-6 h-6 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>Memuat data guru\u2026</div>';
    try{
      var results=await Promise.all([DB.get('teachers'),DB.get('school_profile')]);
      state.teachers=results[0]||[];
      state.prof=(results[1]&&results[1][0])||{};
    }catch(e){
      state.teachers=[]; state.prof={};
      console.error('Kartu Guru: gagal memuat data',e);
    }
    if (!state.teacherId && state.teachers.length){ state.teacherId=String(state.teachers[0].id); }

    /* daftar guru */
    var listHtml = state.teachers.length
      ? state.teachers.map(teacherItem).join('')
      : '<div class="sm:col-span-2 text-center p-6 rounded-xl border-2 border-dashed border-slate-200 dark:border-slate-600 text-slate-500 dark:text-slate-400">'
        +'<p class="font-semibold">Belum ada data guru.</p><p class="text-sm mt-1">Tambahkan guru terlebih dahulu di menu Data Guru.</p>'
        +'<button onclick="try{navigate(\'teachers\')}catch(e){}" class="mt-3 bg-amber-500 hover:bg-amber-600 text-white px-4 py-2 rounded-lg text-sm font-semibold">Buka Data Guru</button></div>';

    var presetsHtml=PRESETS.map(function(hex){
      return '<button type="button" title="'+hex+'" onclick="kgPreset(\''+hex+'\')" style="background:'+hex+';width:17px;height:17px;border-radius:50%;border:1px solid #64748b"></button>';
    }).join('');

    content.innerHTML='<div class="space-y-6">'
      +'<div class="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden slide-up">'
      +'<div class="bg-gradient-to-r from-amber-500 to-orange-600 p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">'
      +'<div class="flex items-center gap-3 text-white">'
      +'<div class="bg-white/20 p-2.5 rounded-xl"><svg class="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="'+ICON+'"/></svg></div>'
      +'<div><h3 class="font-bold text-xl">KARTU GURU</h3><p class="text-amber-100 text-sm">Buat, cetak &amp; bagikan kartu identitas guru</p></div></div>'
      +'<div class="flex gap-2">'
      +(state.teachers.length>1?'<button onclick="kgPrintAll()" class="bg-white text-orange-600 px-4 py-2 rounded-lg text-sm font-bold shadow-md hover:bg-orange-50 transition">\ud83d\udda8\ufe0f Cetak Semua Guru</button>':'')
      +'</div></div>'
      +'<div class="p-5 grid lg:grid-cols-2 gap-6">'
      /* kolom kiri: pilih guru + opsi */
      +'<div class="space-y-4">'
      +'<div><label class="block text-sm font-semibold mb-2 text-slate-700 dark:text-white">1\u20e3 Pilih Guru</label>'
      +'<div id="kgList" class="grid sm:grid-cols-2 gap-2 max-h-72 overflow-y-auto p-1">'+listHtml+'</div></div>'
      +'<div><label class="block text-sm font-semibold mb-2 text-slate-700 dark:text-white">2\u20e3 Warna Kartu</label>'
      +'<div class="rounded-xl border border-slate-200 dark:border-slate-600 p-3 space-y-2 bg-slate-50 dark:bg-slate-700/50">'
      +'<div class="flex flex-wrap items-center gap-2">'
      +'<label class="text-[10px] font-semibold text-slate-600 dark:text-slate-300 whitespace-nowrap">Utama</label><input type="color" id="kgColorMain" value="'+(lsGet(LS.main)||DEFAULTS.main)+'" oninput="kgColorChanged()" class="w-8 h-7 p-0.5 rounded cursor-pointer border border-slate-300 shrink-0">'
      +'<label class="text-[10px] font-semibold text-slate-600 dark:text-slate-300 whitespace-nowrap">Gradasi</label><input type="color" id="kgColorGrad" value="'+(lsGet(LS.grad)||DEFAULTS.grad)+'" oninput="kgColorChanged()" class="w-8 h-7 p-0.5 rounded cursor-pointer border border-slate-300 shrink-0">'
      +'<label class="text-[10px] font-semibold text-slate-600 dark:text-slate-300 whitespace-nowrap">Garis</label><input type="color" id="kgColorLine" value="'+(lsGet(LS.line)||DEFAULTS.line)+'" oninput="kgColorChanged()" class="w-8 h-7 p-0.5 rounded cursor-pointer border border-slate-300 shrink-0">'
      +'<label class="text-[10px] font-semibold text-slate-600 dark:text-slate-300 whitespace-nowrap">Judul</label><input type="color" id="kgColorTitle" value="'+(lsGet(LS.title)||DEFAULTS.title)+'" oninput="kgColorChanged()" class="w-8 h-7 p-0.5 rounded cursor-pointer border border-slate-300 shrink-0">'
      +'</div>'
      +'<div class="flex flex-wrap items-center gap-1.5"><span class="text-[9px] text-slate-500 mr-1">Prasetel</span>'+presetsHtml+'</div>'
      +'<p class="text-[9px] text-slate-400">Warna tersimpan otomatis untuk kartu guru berikutnya.</p>'
      +'</div></div>'
      +'<div><label class="block text-sm font-semibold mb-2 text-slate-700 dark:text-white">3\u20e3 Aset Kartu (opsional)</label>'
      +'<div class="grid grid-cols-3 gap-2">'
      +kgAssetInput('logo','Logo Sekolah',!!effLogo(),'from-blue-50 border-blue-200 text-blue-700')
      +kgAssetInput('sign','TTD Kepala Sek.',!!effSign(),'from-green-50 border-green-200 text-green-700')
      +kgAssetInput('stamp','Stempel',!!effStamp(),'from-rose-50 border-rose-200 text-rose-700')
      +'</div>'
      +'<p class="text-[9px] text-slate-400 mt-1.5">Bawaan diambil dari panel Logo, Stempel &amp; TTD. Penggantian di sini bersifat sementara (tidak mengubah data sekolah).</p>'
      +'</div>'
      +'</div>'
      /* kolom kanan: pratinjau + aksi */
      +'<div class="space-y-3">'
      +'<label class="block text-sm font-semibold text-slate-700 dark:text-white">4\u20e3 Pratinjau &amp; Cetak</label>'
      +'<div class="rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-100 dark:bg-slate-900/60 p-4 flex justify-center overflow-auto" id="kgPreviewWrap"></div>'
      +'<div class="grid grid-cols-2 gap-2">'
      +'<button id="kgBtnPng" onclick="kgSavePng()" class="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-2.5 rounded-lg text-sm font-semibold shadow">\u2b07\ufe0f Simpan PNG</button>'
      +'<button id="kgBtnShare" onclick="kgShare()" class="bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-2.5 rounded-lg text-sm font-semibold shadow">\u2197\ufe0f Bagikan</button>'
      +'<button id="kgBtnPrint" onclick="kgPrint()" class="col-span-2 bg-blue-600 hover:bg-blue-700 text-white px-3 py-2.5 rounded-lg text-sm font-semibold shadow">\ud83d\udda8\ufe0f Cetak Kartu (depan + belakang)</button>'
      +'</div>'
      +'<p class="text-[10px] text-slate-400 text-center">Saat mencetak, aktifkan <b>Grafik latar belakang</b> pada pengaturan cetak agar warna kartu keluar.</p>'
      +'</div>'
      +'</div></div></div>';

    renderList();
    renderPreview();
  };

  function teacherItem(t){
    var sel=String(state.teacherId)===String(t.id);
    var ph=t.photo
      ? '<img src="'+esc(t.photo)+'" class="w-11 h-11 rounded-full object-cover border-2 '+(sel?'border-amber-400':'border-slate-200 dark:border-slate-600')+'" alt="Foto guru">'
      : '<div class="w-11 h-11 rounded-full bg-gradient-to-br from-amber-500 to-orange-600 text-white flex items-center justify-center font-bold text-sm shrink-0">'+esc(initials(t.name))+'</div>';
    return '<button type="button" onclick="kgPick(\''+safeId(String(t.id))+'\')" class="w-full flex items-center gap-3 p-2.5 rounded-xl border-2 text-left transition '+(sel?'border-amber-400 bg-amber-50 dark:bg-amber-900/30 shadow-sm':'border-slate-200 dark:border-slate-600 hover:border-amber-300 bg-white dark:bg-slate-700')+'">'
      +ph
      +'<div class="min-w-0 flex-1"><p class="font-semibold text-sm text-slate-800 dark:text-white truncate">'+esc(t.name||'-')+'</p>'
      +'<p class="text-xs text-slate-500 dark:text-slate-400 truncate">'+esc(t.nip?('NIP. '+t.nip):(t.subject||'Guru'))+'</p></div>'
      +(sel?'<span class="text-amber-500 font-bold shrink-0">\u2713</span>':'')
      +'</button>';
  }

  function renderList(){
    var box=document.getElementById('kgList');
    if (box) box.innerHTML=state.teachers.length?state.teachers.map(teacherItem).join(''):box.innerHTML;
  }

  function renderPreview(){
    var wrap=document.getElementById('kgPreviewWrap');
    if (!wrap) return;
    var t=currentTeacher();
    if (!t){ wrap.innerHTML='<p class="text-sm text-slate-400 text-center py-10">Pilih guru untuk melihat pratinjau kartu.</p>'; return; }
    wrap.innerHTML='<div id="kgPreviewCard" style="margin:0 auto;flex-shrink:0;transform-origin:top center">'+cardFront(t,{qid:'kgPreviewQR'})+'</div>';
    applyColorsTo(document.getElementById('kgPreviewCard'),colors());
    /* Perkecil pratinjau bila kartu lebih lebar dari wadah (ponsel) */
    var card=document.getElementById('kgPreviewCard');
    if (card){
      var avail=wrap.clientWidth-24;
      if (avail>0 && card.scrollWidth>avail){
        var ratio=Math.max(0.55, avail/card.scrollWidth);
        card.style.transform='scale('+ratio+')';
        card.style.marginBottom=Math.round(card.scrollHeight*(1-ratio)/2)+'px';
      }
    }
    /* QR pratinjau */
    (async function(){
      var el=document.getElementById('kgPreviewQR');
      if (!el) return;
      var url=profileUrl(t)||JSON.stringify({jenis:'KARTU GURU',sekolah:state.prof&&state.prof.name||'',nama:t.name||'',nip:t.nip||''});
      try{ await window.gsBuildHiResCardQR(el,url,effLogo()); }
      catch(e){ el.textContent='QR tidak dapat dimuat. Periksa koneksi internet.'; }
    })();
  }

  function kgAssetInput(kind,label,has,cls){
    var on=kind==='logo'?!!state.logo:(kind==='sign'?!!state.sign:!!state.stamp);
    return '<div class="rounded-xl border bg-gradient-to-b '+cls+' to-transparent p-2 text-center">'
      +'<p class="text-[10px] font-bold mb-1 truncate">'+label+'</p>'
      +'<label class="block w-full py-1 rounded-lg border border-slate-300 bg-white/70 dark:bg-slate-800/70 text-[10px] font-semibold cursor-pointer hover:bg-white dark:hover:bg-slate-700 transition">'
      +(on?'Ganti':(has?'+ Ganti':'+ Unggah'))
      +'<input type="file" accept="image/*" class="hidden" onchange="kgFile(\''+kind+'\',this)"></label>'
      +(on?'<button onclick="kgClearFile(\''+kind+'\')" class="mt-1 text-[9px] font-semibold text-red-500 hover:text-red-700">hapus pengganti</button>'
          :'<p class="text-[9px] mt-1 text-slate-400">'+(has?'Bawaan siap':'Belum ada')+'</p>')
      +'</div>';
  }

  /* ---------- Interaksi panel ---------- */
  window.kgPick=function(id){
    state.teacherId=String(id);
    renderList();
    renderPreview();
  };

  window.kgColorChanged=function(){
    var c=colors();
    lsSet(LS.main,c.main); lsSet(LS.grad,c.grad); lsSet(LS.line,c.line); lsSet(LS.title,c.title);
    applyColorsTo(document.getElementById('kgPreviewCard'),c);
  };

  window.kgPreset=function(hex){
    var map={kgColorMain:hex,kgColorGrad:DEFAULTS.grad,kgColorLine:hex,kgColorTitle:hex};
    Object.keys(map).forEach(function(id){ var el=document.getElementById(id); if(el) el.value=map[id]; });
    kgColorChanged();
  };

  window.kgFile=function(kind,input){
    var f=input.files&&input.files[0];
    if (!f) return;
    if (f.size>2*1024*1024){ toast('Ukuran gambar maksimal 2 MB.','warning'); input.value=''; return; }
    var rd=new FileReader();
    rd.onload=function(){ state[kind]=rd.result; renderKartuGuru(); };
    rd.onerror=function(){ toast('Gambar gagal dibaca.','error'); };
    rd.readAsDataURL(f);
  };

  window.kgClearFile=function(kind){
    state[kind]='';
    renderKartuGuru();
  };

  /* ---------- Cetak (memakai #printArea + window.print, seperti Kartu Pelajar) ---------- */
  function setPrintAreaVars(pa){
    var c=colors();
    pa.style.setProperty('--card-color',c.main);
    pa.style.setProperty('--card-gradient-end',c.grad);
    pa.style.setProperty('--card-line-color',c.line);
    pa.style.setProperty('--card-title-color',c.title);
  }
  async function waitImages(root){
    var imgs=Array.prototype.slice.call(root.querySelectorAll('img'));
    await Promise.race([
      Promise.all(imgs.map(function(im){ return im.complete?Promise.resolve():new Promise(function(r){ im.onload=r; im.onerror=r; }); })),
      new Promise(function(r){ setTimeout(r,1500); })
    ]);
  }

  window.kgPrint=async function(){
    var t=currentTeacher();
    if (!t){ toast('Pilih guru terlebih dahulu.','warning'); return; }
    var pa=document.getElementById('printArea');
    if (!pa){ toast('Area cetak tidak ditemukan.','error'); return; }
    var qid='kgPrintQR_'+safeId(t.id);
    setPrintAreaVars(pa);
    pa.innerHTML='<div class="student-card-pair">'+cardFront(t,{qid:qid})+cardBack(t)+'</div>';
    applyPrintColors(pa);
    try{ var qrEl=document.getElementById(qid);
      if (qrEl) await window.gsBuildHiResCardQR(qrEl, profileUrl(t)||JSON.stringify({jenis:'KARTU GURU',sekolah:state.prof&&state.prof.name||'',nama:t.name||'',nip:t.nip||''}), effLogo());
    }catch(e){ console.error('QR kartu guru:',e); }
    await waitImages(pa);
    toast('Agar warna tercetak sesuai, aktifkan Grafik latar belakang / Background graphics pada pengaturan cetak.','info');
    window.print();
    setTimeout(function(){ pa.innerHTML=''; },500);
  };

  window.kgPrintAll=async function(){
    if (!state.teachers.length){ toast('Belum ada data guru.','warning'); return; }
    if (state.teachers.length>10 && !confirm('Mencetak '+state.teachers.length+' kartu guru sekaligus. Lanjutkan?')) return;
    var pa=document.getElementById('printArea');
    if (!pa){ toast('Area cetak tidak ditemukan.','error'); return; }
    setPrintAreaVars(pa);
    var html='';
    state.teachers.forEach(function(t){ html+='<div class="student-card-pair">'+cardFront(t,{qid:'kgPrintQR_'+safeId(t.id)})+cardBack(t)+'</div>'; });
    pa.innerHTML=html;
    applyPrintColors(pa);
    for (var i=0;i<state.teachers.length;i++){
      var t=state.teachers[i];
      try{ var qrEl=document.getElementById('kgPrintQR_'+safeId(t.id));
        if (qrEl) await window.gsBuildHiResCardQR(qrEl, profileUrl(t)||'', effLogo());
      }catch(e){}
    }
    await waitImages(pa);
    toast('Agar warna tercetak sesuai, aktifkan Grafik latar belakang / Background graphics pada pengaturan cetak.','info');
    window.print();
    setTimeout(function(){ pa.innerHTML=''; },500);
  };

  /* ---------- Simpan PNG (html2canvas dimuat saat dibutuhkan) ---------- */
  window.kgSavePng=async function(){
    var t=currentTeacher();
    if (!t){ toast('Pilih guru terlebih dahulu.','warning'); return; }
    var target=document.getElementById('kgPreviewCard');
    if (!target){ toast('Pratinjau belum siap.','warning'); return; }
    var loading=document.createElement('div');
    loading.style.cssText='position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;background:rgba(15,23,42,.62);backdrop-filter:blur(3px)';
    loading.innerHTML='<div style="min-width:220px;text-align:center;background:#fff;color:#0f172a;border-radius:18px;padding:24px 28px;box-shadow:0 18px 50px rgba(0,0,0,.28);font-family:Arial,sans-serif"><div style="width:42px;height:42px;margin:0 auto 14px;border:4px solid #dbeafe;border-top-color:#2563eb;border-radius:50%;animation:kgSpin .8s linear infinite"></div><div style="font-size:15px;font-weight:800">Sedang menyimpan PNG\u2026</div><div style="font-size:12px;color:#64748b;margin-top:4px">Kartu Guru \u2014 '+esc(t.name)+'</div></div>';
    var spin=document.createElement('style');
    spin.textContent='@keyframes kgSpin{to{transform:rotate(360deg)}}';
    document.head.appendChild(spin);
    document.body.appendChild(loading);
    try{
      if (!window.html2canvas){
        await new Promise(function(res,rej){
          var sc=document.createElement('script');
          sc.src='https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js';
          sc.onload=res;
          sc.onerror=function(){ rej(new Error('Pustaka PNG gagal dimuat. Periksa koneksi internet.')); };
          document.head.appendChild(sc);
        });
      }
      try{ if (document.fonts&&document.fonts.ready) await document.fonts.ready; }catch(eF){}
      var clone=target.cloneNode(true);
      clone.style.transform='none';
      /* Jaring pengaman: html2canvas tidak mengenal fungsi warna modern
         (color-mix, oklch, dst.) — ganti latar yang memakainya dengan warna polos. */
      var MODERN=/color-mix\(|oklch\(|oklab\(|\blab\(|\blch\(/i;
      var scrub=function(el){
        ['background','backgroundImage','background-color'].forEach(function(p){
          if (MODERN.test(el.style[p]||'')) el.style[p]='#ffffff';
        });
      };
      scrub(clone);
      Array.prototype.forEach.call(clone.querySelectorAll('*'),scrub);
      var box=document.createElement('div');
      box.style.cssText='position:fixed;left:-9999px;top:0;background:#fff;padding:10px';
      box.appendChild(clone);
      document.body.appendChild(box);
      var canvas=await window.html2canvas(clone,{scale:3,backgroundColor:'#ffffff',useCORS:true});
      box.remove();
      var a=document.createElement('a');
      a.href=canvas.toDataURL('image/png');
      a.download='Kartu_Guru_'+String(t.name||'guru').replace(/[^a-z0-9_-]+/gi,'_')+'.png';
      document.body.appendChild(a); a.click(); a.remove();
      toast('Kartu guru tersimpan sebagai PNG!','success');
    }catch(e){
      console.error('Simpan PNG kartu guru:',e);
      toast('Gagal menyimpan PNG: '+(e&&e.message?e.message:e),'error');
    }finally{
      loading.remove(); spin.remove();
    }
  };

  /* ---------- Bagikan Profil Digital Guru ---------- */
  window.kgShare=async function(){
    var t=currentTeacher();
    if (!t){ toast('Pilih guru terlebih dahulu.','warning'); return; }
    var url=profileUrl(t);
    if (!url){ toast('Tautan profil digital tidak dapat dibuat.','error'); return; }
    state.shareUrl=url;
    var photoHtml=t.photo
      ? '<img src="'+esc(t.photo)+'" class="w-24 h-24 rounded-full object-cover border-4 border-indigo-100" alt="Foto guru">'
      : '<div class="w-24 h-24 rounded-full bg-gradient-to-br from-indigo-600 to-cyan-500 text-white flex items-center justify-center text-2xl font-extrabold">'+esc(initials(t.name))+'</div>';
    openModal('Profil Digital Guru','<div class="space-y-4 text-center">'
      +'<div class="rounded-2xl p-5 text-white bg-gradient-to-r from-indigo-700 via-blue-700 to-cyan-600">'
      +'<div class="text-xs tracking-widest opacity-80">GURU SMART AI</div>'
      +'<h3 class="text-xl font-extrabold mt-1">PROFIL DIGITAL GURU</h3>'
      +'<p class="text-sm opacity-90 mt-1">Scan QR untuk membuka biodata digital</p></div>'
      +'<div class="flex flex-col items-center gap-2 p-4 rounded-xl border bg-white">'
      +photoHtml
      +'<p class="font-extrabold text-slate-800">'+esc(t.name||'-')+'</p>'
      +'<p class="text-xs text-slate-500">'+esc(t.nip?'NIP. '+t.nip:(t.subject||''))+'</p>'
      +'<div id="kgShareQR" class="w-40 h-40 mx-auto flex items-center justify-center bg-white rounded-lg"></div>'
      +'<p class="text-[10px] text-slate-400">QR ini juga tercetak pada kartu guru.</p></div>'
      +'<div class="grid grid-cols-2 gap-2">'
      +'<button onclick="kgCopyLink()" class="bg-slate-700 hover:bg-slate-800 text-white px-3 py-2.5 rounded-lg text-sm font-semibold">\ud83d\udccb Salin Tautan</button>'
      +'<button onclick="kgWaShare()" class="bg-green-600 hover:bg-green-700 text-white px-3 py-2.5 rounded-lg text-sm font-semibold">\ud83d\udcf1 Kirim WhatsApp</button>'
      +'</div>'
      +'<button onclick="closeModal()" class="w-full bg-slate-200 dark:bg-slate-600 hover:bg-slate-300 dark:hover:bg-slate-500 text-slate-700 dark:text-white px-4 py-2.5 rounded-lg text-sm font-semibold">Tutup</button>'
      +'</div>');
    try{ await window.gsBuildHiResCardQR(document.getElementById('kgShareQR'),url,effLogo()); }
    catch(e){ var el=document.getElementById('kgShareQR'); if(el) el.textContent='QR tidak dapat dimuat.'; }
  };

  window.kgCopyLink=async function(){
    var url=state.shareUrl;
    if (!url){ toast('Tautan belum siap.','warning'); return; }
    try{
      if (navigator.clipboard&&navigator.clipboard.writeText){ await navigator.clipboard.writeText(url); }
      else{
        var ta=document.createElement('textarea');
        ta.value=url; ta.style.cssText='position:fixed;opacity:0';
        document.body.appendChild(ta); ta.select();
        document.execCommand('copy'); ta.remove();
      }
      toast('Tautan profil digital guru disalin!','success');
    }catch(e){ toast('Gagal menyalin. Salin manual dari address bar.','error'); }
  };

  window.kgWaShare=function(){
    var url=state.shareUrl;
    if (!url){ toast('Tautan belum siap.','warning'); return; }
    window.open('https://wa.me/?text='+encodeURIComponent('Profil digital guru ('+(currentTeacher()&&currentTeacher().name||'')+'): '+url),'_blank');
  };

  /* ---------- Pemasangan menu & intersepsi renderContent ----------
     Dipasang berulang (ringan) agar tetap hidup bila app.js memuat ulang
     definisi menus/renderContent setelah modul ini aktif. */
  function tryInstall(){
    try{
      if (window.menus && window.menus.findIndex && window.menus.findIndex(function(m){return m.id===MENU_ID;})===-1){
        var item={ id:MENU_ID, label:'Kartu Guru', icon:ICON, roles:['admin','guru'] };
        var idx=window.menus.findIndex(function(m){return m.id==='teachers';});
        if (idx>-1) window.menus.splice(idx+1,0,item);
        else window.menus.push(item);
        try{
          var nav=document.getElementById('navMenu');
          if (nav && nav.children.length && typeof window.renderMenu==='function') window.renderMenu();
        }catch(eM){}
      }
      if (typeof window.renderContent==='function' && !window.renderContent.__gsKgPatched){
        var orig=window.renderContent;
        var patched=async function(page){
          if (page===MENU_ID){ try{ return await window.renderKartuGuru(); }catch(e){ console.error('Kartu Guru:',e); toast('Panel Kartu Guru gagal dimuat.','error'); } return; }
          return orig.apply(this,arguments);
        };
        patched.__gsKgPatched=true;
        window.renderContent=patched;
      }
    }catch(e){ console.warn('Kartu Guru: pemasangan tertunda',e); }
  }
  tryInstall();
  setInterval(tryInstall,1500);
})();
