/* GURU SMART AI — PANEL IDENTITAS: LOGO SEKOLAH, STEMPEL & TTD (modul terpisah)
   Panel khusus di aplikasi (menu "Logo, Stempel & TTD") untuk mengunggah:
     - Logo Sekolah        -> kolom card_logo  (kartu pelajar, QR profil, sertifikat, rapor digital)
     - Logo Kop Kiri/Kanan -> kolom logo_left / logo_right (kop surat dokumen Word/PDF)
     - Stempel Sekolah     -> kolom principal_stamp (dibuat transparan otomatis)
     - TTD Kepala Sekolah  -> kolom principal_sign (dibuat transparan otomatis)
     - TTD Wali Kelas      -> kolom homeroom_sign
   Kolom yang dipakai SAMA dengan yang sudah dibaca fitur lain, jadi begitu disimpan
   di sini, kartu pelajar / sertifikat / rapor digital / kop surat langsung memakainya.
   Tidak ada perubahan pada kode fitur lama. */
(function(){
  'use strict';
  if(window.__GS_IDENTITAS__)return;
  window.__GS_IDENTITAS__=true;
  var VER='identitas2-kelas';
  var PH='data:image/gif;base64,R0lGODlhAQBAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
  var MAX_MB=5,MAX_SIDE=1200,MIN_SIDE=80;
  var BUCKET='avatars';

  function $(id){return document.getElementById(id);}
  function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function toast(m,t){if(window.showToast)showToast(m,t||'info');else console.log('['+(t||'info')+'] '+m);}
  function uid(){return (window.currentUser&&currentUser.id)||'';}
  function gs(){return (window.sb&&typeof sb.from==='function')?window.sb:null;}
  function localGet(k){try{return localStorage.getItem(k)||'';}catch(e){return'';}}
  function localSet(k,v){try{if(v)localStorage.setItem(k,v);else localStorage.removeItem(k);}catch(e){}}
  function fixUrl(u){u=String(u||'');if(!u)return'';if(/^https?:\/\//i.test(u)||/^data:/i.test(u))return u;var b=String(window.SUPABASE_URL||'').replace(/\/+$/,'');return b?b+'/storage/v1/object/public/'+u.replace(/^\/+/,''):u;}

  /* ---------- definisi slot ---------- */
  function slots(){
    return [
      {id:'logo',kind:'logo',col:'card_logo',title:'Logo Sekolah',icon:'🏫',tone:'indigo',
       desc:'Kartu pelajar, QR profil, sertifikat E-Learning, rapor digital.',
       localKey:function(){return window.gsCardLogoKey?gsCardLogoKey():'';}},
      {id:'logoL',kind:'logo',col:'logo_left',title:'Logo Kop (Kiri)',icon:'🔖',tone:'sky',
       desc:'Kop surat dokumen Word/PDF dan absensi.',clearLocal:'logo'},
      {id:'logoR',kind:'logo',col:'logo_right',title:'Logo Kop (Kanan)',icon:'🔖',tone:'sky',
       desc:'Kop surat dan QR berlogo pada sertifikat.',clearLocal:'logo'},
      {id:'stamp',kind:'sign',col:'principal_stamp',title:'Stempel Sekolah',icon:'🟣',tone:'rose',
       desc:'Sertifikat, kartu pelajar, rapor digital. Latar putih dibuat transparan otomatis.'},
      {id:'ttdks',kind:'sign',col:'principal_sign',title:'TTD Kepala Sekolah',icon:'✍️',tone:'green',
       desc:'Sertifikat, kartu pelajar, rapor digital. Latar putih dibuat transparan otomatis.'},
      {id:'ttdwk',kind:'sign',col:'homeroom_sign',title:'TTD Wali Kelas',icon:'✍️',tone:'teal',
       desc:'TTD wali kelas per kelas (rapor digital). Pilih kelas lalu unggah.',
       localKey:function(){return window.gsHomeroomSignKey?gsHomeroomSignKey():'';}}
    ];
  }
  var TONES={indigo:['bg-indigo-50','text-indigo-700','border-indigo-200','focus:ring-indigo-500'],sky:['bg-sky-50','text-sky-700','border-sky-200','focus:ring-sky-500'],rose:['bg-rose-50','text-rose-700','border-rose-200','focus:ring-rose-500'],green:['bg-green-50','text-green-700','border-green-200','focus:ring-green-500'],teal:['bg-teal-50','text-teal-700','border-teal-200','focus:ring-teal-500']};

  var state={prof:null,pending:{},busy:false,colGuide:null,wkClass:'',classes:[]};
  /* TTD wali kelas PER KELAS: peta {idKelas:{sign,nama}} di kolom homeroom_signs (JSON);
     bila kolom belum ada, peta disimpan di perangkat (localStorage) + panduan SQL. */
  function wkLocalKey(){return window.gsHomeroomSignsKey?window.gsHomeroomSignsKey():'';}
  function wkMap(){
    var prof=state.prof||{},o={};
    if(window.gsHomeroomSignsGet)return window.gsHomeroomSignsGet(prof)||{};
    try{var t=typeof prof.homeroom_signs==='string'?JSON.parse(prof.homeroom_signs||'{}'):prof.homeroom_signs;if(t&&typeof t==='object')o=t;}catch(e){}
    try{var l=JSON.parse(localGet(wkLocalKey())||'{}');for(var k in l)if(l[k]&&l[k].sign&&!o[k])o[k]=l[k];}catch(e){}
    return o;
  }
  function wkClassObj(){var id=state.wkClass;return id?state.classes.filter(function(c){return String(c.id)===String(id);})[0]||null:null;}
  function wkClassName(){var c=wkClassObj();return c?String(c.name||c.nama||'-'):'Semua kelas';}
  function wkPut(url){var m=wkMap();m[String(state.wkClass)]={sign:url,name:wkClassName()};return m;}
  function wkDel(){var m=wkMap();delete m[String(state.wkClass)];return m;}
  function wkSaveMap(map){
    var col={col:'homeroom_signs',title:'TTD Wali Kelas per Kelas',localKey:wkLocalKey};
    return saveColumn(col,JSON.stringify(map)).then(function(row){state.prof=row;}).catch(function(err){
      if(colMissing(err)){if(window.gsHomeroomSignsSetLocal)window.gsHomeroomSignsSetLocal(map);localOnlyGuide(col);return;}
      throw err;
    });
  }
  var _wkGuide=null;
  function localOnlyGuide(col){_wkGuide=col;}
  function loadClasses(){
    var p=null;
    try{if(window.DB&&typeof DB.get==='function')p=DB.get('classes');}catch(e){}
    if(!p){var db=gs();p=db?db.from('classes').select('*').then(function(r){if(r.error)throw r.error;return r.data||[];}):Promise.resolve([]);}
    return Promise.resolve(p).then(function(list){state.classes=Array.isArray(list)?list:[];}).catch(function(){state.classes=[];});
  }

  /* ---------- data ---------- */
  function loadProfile(){
    var db=gs(),id=uid();
    if(!db||!id)return Promise.resolve({});
    var p=db.from('school_profile').select('*').eq('user_id',id).order('created_at',{ascending:true});
    return p.then(function(r){
      if(r.error)throw r.error;
      var rows=Array.isArray(r.data)?r.data:[r.data];
      var row=rows&&rows[0]||{};
      if(!row.id&&window.DB)return DB.get('school_profile').then(function(rs){return (rs&&rs[0])||row;}).catch(function(){return row;});
      return row;
    }).catch(function(e){console.warn('Identitas: gagal muat profil',e);return {};});
  }
  function valueOf(s,prof){prof=prof||state.prof||{};if(s.id==='ttdwk'&&state.wkClass){var m=wkMap(),e=m[String(state.wkClass)];return e&&e.sign?fixUrl(e.sign):'';}var v=String(prof[s.col]||'');if(v)return fixUrl(v);var k=s.localKey&&s.localKey();return k?fixUrl(localGet(k)):'';}
  function shownValue(s){return state.pending[s.id]?state.pending[s.id].url:valueOf(s);}

  /* ---------- gambar: validasi, perkecil, transparan ---------- */
  function validate(f){
    if(!f)return 'File tidak ditemukan.';
    if(!/^image\/(png|jpeg|jpg|webp)$/i.test(f.type||''))return 'Gunakan gambar PNG, JPG, atau WebP.';
    if(f.size>MAX_MB*1024*1024)return 'Ukuran gambar maksimal '+MAX_MB+' MB.';
    return '';
  }
  function readData(f){return new Promise(function(res,rej){var r=new FileReader();r.onload=function(e){res(e.target.result);};r.onerror=function(){rej(new Error('Gagal membaca file.'));};r.readAsDataURL(f);});}
  function loadImg(src){return new Promise(function(res,rej){var im=new Image();im.onload=function(){res(im);};im.onerror=function(){rej(new Error('Gambar tidak dapat dibaca.'));};im.src=src;});}
  function dataToBlob(d){try{var p=d.split(','),m=(p[0].match(/:(.*?);/)||[])[1]||'image/png',b=atob(p[1]),n=b.length,a=new Uint8Array(n);while(n--)a[n]=b.charCodeAt(n);return new Blob([a],{type:m});}catch(e){return null;}}
  /* perkecil ke sisi maks MAX_SIDE agar ringan; logo juga dipadatkan jadi PNG */
  function shrink(src,mime){
    return loadImg(src).then(function(im){
      var w=im.naturalWidth||im.width,h=im.naturalHeight||im.height;if(!w||!h)return src;
      var sc=Math.min(1,MAX_SIDE/Math.max(w,h)),nw=Math.max(1,Math.round(w*sc)),nh=Math.max(1,Math.round(h*sc));
      if(nw<MIN_SIDE&&nh<MIN_SIDE)throw new Error('Gambar terlalu kecil ('+w+'x'+h+' px). Minimal ±'+MIN_SIDE+' px.');
      var cv=document.createElement('canvas');cv.width=nw;cv.height=nh;
      var cx=cv.getContext('2d');cx.imageSmoothingQuality='high';cx.drawImage(im,0,0,nw,nh);
      return cv.toDataURL(mime||'image/png');
    });
  }
  /* latar putih -> transparan (gradasi halus di tepi), hasil selalu PNG */
  function transparan(src){
    return loadImg(src).then(function(im){
      var w=im.naturalWidth||im.width,h=im.naturalHeight||im.height;if(!w||!h)return src;
      var cv=document.createElement('canvas');cv.width=w;cv.height=h;
      var cx=cv.getContext('2d',{willReadFrequently:true});if(!cx)return src;
      cx.drawImage(im,0,0,w,h);
      var d=cx.getImageData(0,0,w,h),p=d.data,i,r,g,b,mn,a;
      for(i=0;i<p.length;i+=4){
        if(p[i+3]<250)continue;
        r=p[i];g=p[i+1];b=p[i+2];mn=Math.min(r,g,b);
        if(mn>=245)a=0;else if(mn>=200)a=Math.round((245-mn)/45*255);else a=255;
        if(a<255){p[i+3]=a;if(a===0){p[i]=0;p[i+1]=0;p[i+2]=0;}}
      }
      cx.putImageData(d,0,0);return cv.toDataURL('image/png');
    });
  }
  function process(file,opts){
    opts=opts||{};
    return readData(file).then(function(src){return shrink(src,opts.keepMime?file.type:'image/png');})
      .then(function(d){return opts.transparent?transparan(d).catch(function(){return d;}):d;})
      .then(function(d){
        /* deteksi kasar: tinta terlalu sedikit (gambar hampir seluruhnya putih) */
        return Promise.resolve(opts.transparent?tooEmpty(d):'').then(function(w){return {url:d,name:file.name,size:Math.round(d.length*3/4/1024),warn:w||''};});
      });
  }
  var _warnCanvas=null;
  function tooEmpty(d){
    try{
      if(!_warnCanvas)_warnCanvas=document.createElement('canvas');
      return loadImg(d).then(function(im){
        var w=im.naturalWidth||im.width,h=im.naturalHeight||im.height;if(!w||!h)return'';
        _warnCanvas.width=Math.min(w,200);_warnCanvas.height=Math.min(h,200);
        var cx=_warnCanvas.getContext('2d',{willReadFrequently:true});cx.clearRect(0,0,200,200);cx.drawImage(im,0,0,200,200);
        var p=cx.getImageData(0,0,200,200).data,n=0,t=0,i;
        for(i=3;i<p.length;i+=4){t++;if(p[i]>200)n++;}
        return t&&n/t<0.01?'Hampir seluruh gambar terlihat putih/kosong. Pastikan foto TTD/stempel dibuat di atas kertas putih dengan tinta jelas.':'';
      }).catch(function(){return'';});
    }catch(e){return'';}
  }

  /* ---------- simpan ke database ---------- */
  function colMissing(err){
    if(!err)return false;
    var code=String(err.code||'').toUpperCase(),msg=String(err.message||'')+' '+String(err.details||'');
    return code==='42703'||code==='PGRST204'||/column .* does not exist|could not find the /i.test(msg);
  }
  function sqlText(cols){return 'ALTER TABLE public.school_profile\n  '+cols.map(function(c){return 'ADD COLUMN IF NOT EXISTS '+c+' TEXT;';}).join('\n  ');+'\n\n-- beri izin baca/tulis untuk akun login\nREVOKE ALL ON public.school_profile FROM anon, authenticated;\nGRANT SELECT ON public.school_profile TO anon, authenticated;\nGRANT INSERT, UPDATE, DELETE ON public.school_profile TO authenticated;';}
  function showSqlGuide(title,cols,localActive){
    var html='<div class="space-y-3 text-sm">'
      +'<p class="text-slate-600 dark:text-slate-300">Kolom penyimpanan <b>'+esc(cols.join(', '))+'</b> belum ada di database (migrasi SQL belum dijalankan). '+(localActive===false?'Gambar <b>belum tersimpan</b> — setelah kolom aktif, unggah ulang di panel.':'Gambar sudah <b>aktif di perangkat ini</b>. Agar tersimpan permanen,')+' jalankan perintah di bawah di <b>Supabase → SQL Editor → New query</b>, lalu klik <b>Run</b>, kemudian unggah ulang di panel.</p>'
      +'<pre class="bg-slate-900 text-green-300 text-[11px] leading-relaxed p-3 rounded-lg overflow-x-auto select-all">'+esc(sqlText(cols))+'</pre>'
      +'<div class="flex gap-2"><button type="button" onclick="gsIdentitasCopySql()" class="bg-indigo-600 text-white px-3 py-2 rounded-lg text-xs font-semibold">Salin SQL</button><button type="button" onclick="closeModal()" class="bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-white px-3 py-2 rounded-lg text-xs font-semibold">Tutup</button></div></div>';
    openModal(title,html);
  }
  window.gsIdentitasCopySql=function(){
    var pre=document.querySelector('#modalContent pre'),t=pre?pre.innerText:'';
    var done=function(){toast('SQL tersalin.','success');};
    var fb=function(){try{var r=document.createRange();r.selectNodeContents(pre);var s=getSelection();s.removeAllRanges();s.addRange(r);document.execCommand('copy');done();}catch(e){toast('Blok teks SQL lalu salin manual.','info');}};
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(done,fb);else fb();
  };
  function refreshCaches(row){
    try{gsInvalidateProfilCache();}catch(e){}
    try{if(window.GS_KILAT&&GS_KILAT.repRows&&row&&row.id&&GS_KILAT.load&&GS_KILAT.load(uid(),'school_profile').some(function(x){return String(x.id)===String(row.id);}))GS_KILAT.repRows('school_profile',[row]);else if(window.GS_KILAT&&GS_KILAT.drop)GS_KILAT.drop(uid(),'school_profile');}catch(e){}
    try{window.__gsSetLast=null;window.__certProfile=null;window.__certTtdCache={};}catch(e){}
    try{document.dispatchEvent(new CustomEvent('gs-identitas-changed',{detail:{row:row||null}}));}catch(e){}
  }
  function saveColumn(s,url){
    var db=gs(),id=uid();if(!db||!id)return Promise.reject(new Error('Sesi login tidak ditemukan. Muat ulang halaman.'));
    var prof=state.prof||{},data={};data[s.col]=url;
    if(prof.id){
      return db.from('school_profile').update(data).eq('id',prof.id).eq('user_id',id).select().then(function(r){
        if(r.error)throw r.error;return (r.data&&r.data[0])||Object.assign({},prof,data);
      });
    }
    return db.from('school_profile').insert([Object.assign({user_id:id},data)]).select().then(function(r){
      if(r.error)throw r.error;return (r.data&&r.data[0])||Object.assign({},data);
    });
  }
  function syncLocal(s,url){
    var k=s.localKey&&s.localKey();if(k)localSet(k,url);
  }

  /* ---------- simpan slot ---------- */
  function save(s){
    var pend=state.pending[s.id];if(!pend||state.busy)return Promise.resolve();
    state.busy=true;draw();
    var url='',localOnly=false,db,perClass='';
    return (function(){
      db=gs();if(!db)return Promise.resolve('');
      var blob=dataToBlob(pend.url);if(!blob)return Promise.resolve('');
      var ext=(blob.type==='image/jpeg'?'jpg':blob.type==='image/webp'?'webp':'png');
      return db.storage.from(BUCKET).upload('assets/'+s.col+'_'+uid()+'_'+Date.now()+'.'+ext,blob,{contentType:blob.type||'image/png',upsert:true,cacheControl:'3600'})
        .then(function(r){return r.error?(console.warn('Identitas: Storage ditolak, simpan data URL',r.error.message),''):fixUrl(db.storage.from(BUCKET).getPublicUrl(r.data.path).data.publicUrl);})
        .catch(function(){return'';});
    })().then(function(u){
      url=u||pend.url;   /* bila Storage tak tersedia, simpan sebagai data URL (sama seperti kop surat) */
      state.prof=state.prof||{};
      perClass=(s.id==='ttdwk'&&state.wkClass)?state.wkClass:'';
      if(perClass)return wkSaveMap(wkPut(url));
      return saveColumn(s,url).then(function(row){state.prof=row;})
        .catch(function(err){
          if(colMissing(err)){
            if(s.localKey&&s.localKey()){localOnly=true;state.prof[s.col]='';syncLocal(s,url);return;}
            state.colGuide=s;throw err;
          }
          throw err;
        });
    }).then(function(){
      if(_wkGuide){localOnly=true;var gc=_wkGuide;_wkGuide=null;setTimeout(function(){showSqlGuide('Aktifkan Kolom '+gc.title,[gc.col]);},500);}
      if(!perClass)syncLocal(s,localOnly?url:(url||''));
      delete state.pending[s.id];state.busy=false;
      refreshCaches(state.prof);draw();
      toast(esc(s.title)+(perClass?' kelas '+wkClassName():'')+' tersimpan'+(localOnly?' di perangkat ini':'')+'.','success');
      if(localOnly&&!perClass)setTimeout(function(){showSqlGuide('Aktifkan Kolom '+s.title,[s.col]);},500);
    }).catch(function(e){
      state.busy=false;
      var guide=state.colGuide;state.colGuide=null;
      if(guide===s){draw();setTimeout(function(){showSqlGuide('Aktifkan Kolom '+s.title,[s.col],false);},300);return;}
      if(e&&e.message&&/too small|terlalu kecil|tidak dapat dibaca/i.test(e.message))toast(e.message,'error');
      else toast('Gagal menyimpan '+s.title+': '+((e&&e.message)||String(e)),'error');
      draw();
    });
  }
  function remove(s){
    var db=gs();
    var perClass=(s.id==='ttdwk'&&state.wkClass)?state.wkClass:'';
    var done=function(){if(!perClass){if(state.prof)state.prof[s.col]='';syncLocal(s,'');}delete state.pending[s.id];refreshCaches(state.prof);draw();toast(s.title+(perClass?' kelas '+wkClassName():'')+' dihapus.'+(perClass?' Kelas ini kembali memakai TTD umum.':''),'success');};
    if(perClass){if(!valueOf(s)&&!state.pending[s.id]){done();return Promise.resolve();}state.busy=true;draw();return wkSaveMap(wkDel()).catch(function(e){toast('Gagal menghapus: '+((e&&e.message)||e),'error');}).then(function(){state.busy=false;done();});}
    if(!db||!(state.prof&&state.prof.id)||!valueOf(s)){done();return Promise.resolve();}
    state.busy=true;draw();
    return saveColumn(s,'').then(function(row){state.prof=row;}).catch(function(e){toast('Gagal menghapus: '+((e&&e.message)||e),'error');})
      .then(function(){state.busy=false;done();});
  }

  /* ---------- pratinjau dokumen ---------- */
  function kopHtml(){
    var p=state.prof||{},s=slots();
    var L=shownValue(s[1]),R=shownValue(s[2]);
    var im=function(u,cls){return u?'<img src="'+esc(u)+'" alt="" style="max-width:100%;max-height:70px;object-fit:contain;display:block">':'<span style="font-size:9px;color:#94a3b8">belum ada logo</span>';};
    var line=function(t,d){return '<div style="font-weight:700;font-size:12px;line-height:1.35;text-transform:uppercase;color:#111">'+esc(t||d||'')+'</div>';};
    return '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;border-bottom:3px double #000;padding-bottom:8px;margin-bottom:12px;font-family:Arial,Helvetica,sans-serif">'
      +'<div style="width:72px;height:72px;display:flex;align-items:center;justify-content:center">'+im(L)+'</div>'
      +'<div style="text-align:center;flex:1;min-width:0">'
      +line(p.kop_line1||p.kop_line1b||'PEMERINTAH ...')
      +(p.kop_line1b?line(p.kop_line1b):'')
      +'<div style="font-weight:800;font-size:16px;line-height:1.3;color:#111">'+esc(p.kop_line2||p.name||'NAMA SEKOLAH')+'</div>'
      +'<div style="font-size:10px;line-height:1.3;color:#111">'+esc(p.kop_line3||p.address||'')+'</div></div>'
      +'<div style="width:72px;height:72px;display:flex;align-items:center;justify-content:center">'+im(R)+'</div></div>';
  }
  function signBlock(title,nama,nip,ttd,stamp){
    var t=ttd?'<img src="'+esc(ttd)+'" alt="TTD" style="max-width:100%;max-height:72px;object-fit:contain">':'<span style="font-size:9px;color:#cbd5e1;font-style:italic">belum ada TTD</span>';
    var st=stamp?'<img src="'+esc(stamp)+'" alt="Stempel" style="position:absolute;left:52%;top:46%;transform:translate(-50%,-50%) rotate(-14deg);max-height:78px;max-width:82px;object-fit:contain;opacity:.75;pointer-events:none">':'';
    return '<div style="text-align:center;flex:1;min-width:0;font-family:Arial,Helvetica,sans-serif;color:#111">'
      +'<div style="font-size:11px">'+esc(title)+'</div>'
      +'<div style="height:86px;position:relative;display:flex;align-items:flex-end;justify-content:center">'+t+st+'</div>'
      +'<div style="font-weight:700;font-size:11px;text-decoration:underline;max-width:170px;margin:0 auto">'+esc(nama||'.....................................')+'</div>'
      +'<div style="font-size:10px">NIP. '+esc(nip||'-')+'</div></div>';
  }
  function previewHtml(){
    var p=state.prof||{},s=slots();
    return '<div style="display:flex;gap:18px;align-items:flex-end;flex-wrap:wrap;justify-content:space-around;padding-top:12px">'
      +signBlock('Mengetahui, Kepala Sekolah',p.principal,p.principal_nip,shownValue(s[4]),shownValue(s[3]))
      +signBlock((p.kop_line2||p.name||'')+', '+new Date().toLocaleDateString('id-ID',{dateStyle:'long'}),(function(){var c=wkClassObj();return c?'Wali Kelas '+String(c.name||c.nama||''):'Wali Kelas';})(),(function(){var c=wkClassObj();return c&&String(c.homeroom||'').trim()?String(c.homeroom).trim():'';})(),shownValue(s[5]),'')+'</div>';
  }

  /* ---------- gambar panel ---------- */
  function wkSelectHtml(){
    var opts='<option value="">Semua kelas (TTD umum)</option>'+state.classes.map(function(c){var n=String(c.name||c.nama||'-'),w=String(c.homeroom||c.wali_kelas||'').trim();return '<option value="'+esc(c.id)+'"'+(String(c.id)===String(state.wkClass)?' selected':'')+'>'+esc(n+(w?' — Wali: '+w:''))+'</option>';}).join('');
    var empty=state.classes.length?'':' Belum ada kelas di menu Kelas.';
    return '<label class="block mt-3 text-[11px] font-semibold text-slate-600 dark:text-slate-300">Kelas untuk TTD wali ini'
      +'<select id="gsidWkClass" class="mt-1 w-full rounded-lg border border-teal-200 bg-white dark:bg-slate-700 text-slate-800 dark:text-white text-xs px-2 py-1.5">'+opts+'</select></label>'
      +'<p class="text-[10px] text-slate-400 mt-1 leading-snug">Setiap kelas memiliki wali kelas sendiri. Pilih kelas, lalu unggah TTD wali kelas itu'+esc(empty)+'.</p>';
  }
  function cardHtml(s){
    var t=TONES[s.tone],pend=state.pending[s.id],v=pend?pend.url:valueOf(s),tn=TONES[s.tone];
    var logoKind=s.kind==='logo';
    var tips=logoKind?'PNG/JPG/WebP, maks 5 MB. Disarankan latar transparan atau putih bersih.':'Foto/scan di atas kertas putih, tinta jelas, maks 5 MB. Latar putih dihapus otomatis.';
    var html='<div class="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4 flex flex-col" id="gsid_'+s.id+'">'
      +'<div class="flex items-start justify-between gap-2"><div class="flex items-center gap-2 min-w-0"><span class="w-9 h-9 rounded-lg '+t[0]+' '+t[1]+' flex items-center justify-center text-lg flex-none">'+s.icon+'</span><div class="min-w-0"><h3 class="font-bold text-slate-800 dark:text-white text-sm leading-tight truncate">'+s.title+'</h3><p class="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">'+s.desc+'</p></div></div>'
      +'<span id="gsidSt_'+s.id+'" class="text-[10px] font-semibold px-2 py-0.5 rounded-full flex-none whitespace-nowrap '+(v?(pend?t[0]+' '+t[1]:'bg-emerald-50 text-emerald-700'):'bg-slate-100 text-slate-500')+'">'+(v?(pend?'Belum disimpan':'Tersimpan'):(s.id==='ttdwk'&&state.wkClass?'Belum ada · pakai TTD umum':'Belum ada'))+'</span></div>'
      +(s.id==='ttdwk'?wkSelectHtml():'')
      +'<div style="background-color:#fff;background-image:linear-gradient(45deg,#e2e8f0 25%,transparent 25%,transparent 75%,#e2e8f0 75%),linear-gradient(45deg,#e2e8f0 25%,transparent 25%,transparent 75%,#e2e8f0 75%);background-size:16px 16px;background-position:0 0,8px 8px" class="mt-3 rounded-lg border '+t[2]+' h-32 flex items-center justify-center overflow-hidden">'
      +'<img id="gsidImg_'+s.id+'" alt="'+s.title+'" src="'+esc(v||PH)+'" style="max-width:90%;max-height:88px;object-fit:contain;display:'+(v?'block':'none')+'">'
      +'<span id="gsidEmpty_'+s.id+'" style="display:'+(v?'none':'flex')+'" class="flex-col items-center text-slate-400 text-xs text-center gap-1"><svg width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4 16l4-4a1 1 0 011.4 0l4 4l2-2 4 4M4 5h16v14H4z"/></svg>Seret gambar ke sini<br>atau klik "Unggah"</span></div>'
      +(pend&&pend.warn?'<p class="text-[11px] text-amber-600 mt-2">⚠ '+esc(pend.warn)+'</p>':'')
      +'<p id="gsidWarn_'+s.id+'" class="text-[11px] text-red-600 mt-2 hidden"></p>'
      +'<div class="mt-3 flex flex-wrap gap-2 items-center">'
      +'<label class="'+t[0]+' '+t[1]+' '+t[2]+' border rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer hover:opacity-80 inline-flex items-center gap-1">⬆ Unggah<input type="file" accept="image/png,image/jpeg,image/webp" class="hidden" data-gsid="'+s.id+'"></label>'
      +(pend?'<button type="button" data-gssave="'+s.id+'" class="bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg px-3 py-1.5 text-xs font-semibold">Simpan</button>'
             +'<button type="button" data-gscancel="'+s.id+'" class="bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-white rounded-lg px-3 py-1.5 text-xs font-semibold">Batal</button>':'')
      +(v&&!pend?'<button type="button" data-gsdel="'+s.id+'" class="bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg px-3 py-1.5 text-xs font-semibold">Hapus</button>':'')
      +'</div>'
      +(s.id==='logo'?'<button type="button" data-gscopylogo="1" class="mt-2 text-[11px] text-indigo-700 hover:underline text-left">⤨ Pakai logo ini juga sebagai logo kop kiri &amp; kanan</button>':'')
      +'<p class="text-[10px] text-slate-400 mt-2 leading-snug">'+tips+'</p></div>';
    return html;
  }
  function draw(){
    var c=$('gsIdentitasRoot');if(!c)return;
    var s=slots();
    c.innerHTML='<div class="space-y-6">'
      +'<div class="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4 flex flex-wrap items-center justify-between gap-3">'
      +'<div class="flex items-center gap-3"><span class="w-11 h-11 rounded-xl bg-indigo-600 text-white flex items-center justify-center text-xl flex-none">🏢</span><div><h2 class="font-bold text-slate-800 dark:text-white leading-tight">Logo Sekolah, Stempel &amp; Tanda Tangan</h2>'
      +'<p class="text-xs text-slate-500 dark:text-slate-400">Unggah sekali di sini, lalu Kartu Pelajar, Sertifikat, Rapor Digital, E-Learning, dan Kop Surat otomatis memakainya.</p></div></div>'
      +'<span class="text-[10px] font-semibold text-white px-2 py-1 rounded-full" style="background:#4f46e5">Panel Identitas '+VER+'</span></div>'
      +'<div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">'+s.map(cardHtml).join('')+'</div>'
      +'<div class="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4"><h3 class="font-bold text-slate-800 dark:text-white text-sm mb-1">Pratinjau Kop Surat &amp; Blok Tanda Tangan</h3><p class="text-[11px] text-slate-500 mb-2">Gambar yang berlabel "Belum disimpan" ikut tampil di sini. Nama sekolah, kepala sekolah, dan NIP diubah di menu <b>Pengaturan</b>.</p><div class="rounded-lg bg-white p-4">'+kopHtml()+'<div class="text-xs text-slate-500 mb-2">Contoh bagian bawah dokumen:</div>'+previewHtml()+'</div></div>'
      +'<div class="text-[11px] text-slate-500 dark:text-slate-400 bg-amber-50 dark:bg-slate-800 border border-amber-200 dark:border-slate-700 rounded-xl p-3 leading-relaxed">💡 Bila muncul panduan <b>SQL</b> saat menyimpan, berarti database belum punya kolom tersebut. Buka <b>Supabase → SQL Editor</b>, tempel dan jalankan isi <code>supabase-sql/supabase_school_assets.sql</code> sekali saja, lalu unggah ulang. Nama kepala sekolah &amp; NIP diambil dari Pengaturan → Profil Sekolah.</div>'
      +'</div>';
    bind();
  }
  function bind(){
    var root=$('gsIdentitasRoot');if(!root||root.dataset.bound)return;root.dataset.bound='1';
    var all=slots();
    root.addEventListener('change',function(e){
      var sel=e.target&&e.target.closest('#gsidWkClass');if(sel){state.wkClass=sel.value;delete state.pending.ttdwk;draw();return;}
      var inp=e.target&&e.target.closest('input[type=file][data-gsid]');if(!inp)return;
      pick(all.find(function(x){return x.id===inp.dataset.gsid;}),inp.files&&inp.files[0]);inp.value='';
    });
    root.addEventListener('dragover',function(e){var card=e.target&&e.target.closest('[id^="gsid_"]');if(!card)return;e.preventDefault();card.style.outline='2px dashed #4f46e5';});
    root.addEventListener('dragleave',function(e){var card=e.target&&e.target.closest('[id^="gsid_"]');if(card)card.style.outline='';});
    root.addEventListener('drop',function(e){
      var card=e.target&&e.target.closest('[id^="gsid_"]');if(!card)return;e.preventDefault();card.style.outline='';
      var id=card.id.replace('gsid_','');pick(all.find(function(x){return x.id===id;}),(e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files[0])||null);
    });
    root.addEventListener('click',function(e){
      var b=e.target&&e.target.closest('button');if(!b)return;
      if(b.dataset.gssave){var s=all.find(function(x){return x.id===b.dataset.gssave;});if(s)save(s);}
      else if(b.dataset.gscancel){delete state.pending[b.dataset.gscancel];draw();}
      else if(b.dataset.gsdel){var d=all.find(function(x){return x.id===b.dataset.gsdel;});if(d)remove(d);}
      else if(b.dataset.gscopylogo)copyLogoToKop();
    });
  }
  function pick(s,f){
    var err=validate(f),w=$('gsidWarn_'+s.id);
    if(err){if(w){w.textContent=err;w.classList.remove('hidden');}toast(err,'error');return Promise.resolve();}
    if(w)w.classList.add('hidden');
    toast('Memproses '+s.title.toLowerCase()+'...','info');
    return process(f,{transparent:s.kind==='sign',keepMime:false}).then(function(r){
      state.pending[s.id]=r;draw();
      if(r.warn)setTimeout(function(){toast(r.warn,'warning');},300);
      else toast('Pratinjau siap. Klik "Simpan" untuk menyimpan.','info');
    }).catch(function(e){toast('Gagal memproses gambar: '+((e&&e.message)||e),'error');});
  }
  function copyLogoToKop(){
    var u=shownValue(slots()[0]);if(!u){toast('Unggah logo sekolah dulu.','error');return;}
    ['logoL','logoR'].forEach(function(id){var s=slots().find(function(x){return x.id===id;});state.pending[id]={url:u,name:'logo sekolah',size:0,warn:''};});
    draw();toast('Logo sekolah dipasang sebagai logo kop kiri & kanan. Klik "Simpan" pada masing-masing.','info');
  }

  /* ---------- API publik ---------- */
  window.renderIdentitas=function(){
    var c=$('content');if(!c)return;
    state.pending={};
    c.innerHTML='<div id="gsIdentitasRoot"></div>';
    draw();
    loadProfile().then(function(p){state.prof=p||{};draw();});
    loadClasses().then(draw);
  };
  window.gsIdentitasOpen=function(){navigate('identitas');};
  window.gsIdentitasGet=function(){return state.prof||{};};
})();
