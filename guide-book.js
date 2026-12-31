/* ============================================================
   GURU SMART — BUKU PANDUAN DIGITAL (semua panel aplikasi)
   ------------------------------------------------------------
   Tata letak seperti buku digital sungguhan:
   • SAMPUL buku saat dibuka umum + "Lanjutkan membaca"
   • DAFTAR ISI (bagian & bab bernomor, tanda ✓ bab terbaca)
   • HALAMAN BAB: kertas elegan, langkah bernomor bergaris waktu,
     tips, tombol aksi — dengan animasi buka halaman
   • Navigasi Bab sebelumnya/berikutnya + progres membaca
   • Pencarian bab di seluruh isi buku
   • Responsif: HP (daftar isi jadi laci geser) & desktop
   Kontekstual: membuka dari panel aktif langsung ke bab terkait.
   ============================================================ */
(function () {
  "use strict";
  if (window.__GS_GUIDE_LOADED__) return;
  window.__GS_GUIDE_LOADED__ = true;

var CATS = [
    { id: "semua", label: "Semua", icon: "📚" },
    { id: "umum", label: "Memulai & Umum", icon: "🚀" },
    { id: "belajar", label: "AI & Pembelajaran", icon: "🤖" },
    { id: "akademik", label: "Data Akademik", icon: "🎓" },
    { id: "admin", label: "Administrasi", icon: "🗂️" },
    { id: "cetak", label: "Cetak & Laporan", icon: "🖨️" },
    { id: "online", label: "Sekolah Online", icon: "🌐" }
  ];

  /* ---------- Isi panduan per panel ----------
     id  = id panel di aplikasi (context-aware)
     cat = kategori
     for = peran yang relevan (informasi saja) */
  var GUIDE = [
    /* ===== MEMULAI & UMUM ===== */
    {
      id: "gs_start", cat: "umum", icon: "🚀", title: "Memulai Aplikasi", for: "Semua pengguna",
      desc: "Langkah pertama memakai GURU SMART: membuat akun, masuk, dan mengenal tata letak aplikasi.",
      steps: [
        "Buka aplikasi, lalu klik <b>Daftar</b> untuk membuat akun baru — isi nama, email, kata sandi, lalu pilih peran <b>Guru</b> atau <b>Siswa</b> — atau <b>Masuk</b> jika sudah punya akun.",
        "Saat pertama kali masuk, Anda diarahkan ke <b>Dashboard</b> — halaman ringkasan sekolah Anda.",
        "Menu panel berada di <b>sidebar kiri</b> (di HP: ketuk tombol ☰ di kiri atas untuk membukanya).",
        "Di pojok kanan atas terdapat foto profil — klik untuk melihat nama & peran Anda, dan tombol keluar.",
        "Menu yang tampil menyesuaikan peran akun: <b>guru</b> dan <b>siswa</b>."
      ],
      tips: [
        "Gunakan email aktif agar lupa kata sandi mudah dipulihkan.",
        "Di HP, tombol kembali berfungsi seperti \"kembali ke panel sebelumnya\" — aman untuk dijelajahi."
      ]
    },
    {
      id: "gs_roles", cat: "umum", icon: "👥", title: "Peran & Hak Akses", for: "Semua pengguna",
      desc: "Peran guru dan siswa melihat panel yang berbeda. Kenali panel mana saja yang bisa Anda pakai.",
      steps: [
        "<b>Guru</b> — panel pengajaran: Asisten AI, E-Learning, Perangkat Ajar, Penilaian, Absensi, Data Siswa, Game Edukasi, dan lainnya.",
        "<b>Siswa</b> — panel belajar: Dashboard (Menu Belajar Saya), Portal Siswa (E-Learning), Buku Pelajaran SIBI, Game Edukasi, Jadwal Piket, Jadwal Pelajaran, Materi Ajar, Tugas, dan Rapor Digital.",
        "Panel siswa menampilkan data dari guru (jadwal, piket, materi, tugas, pengumuman, rapor) dalam <b>mode lihat</b> — tombol tambah/edit/hapus disembunyikan otomatis.",
        "Saat pertama masuk, siswa mengisi <b>Kode Sekolah</b> (sama dengan kode Portal E-Learning) agar panel terhubung ke data sekolahnya; kode cukup diisi sekali.",
        "Peran dipilih sendiri saat membuat akun: Guru atau Siswa."
      ],
      tips: ["Panel yang tidak tersedia untuk peran Anda memang disembunyikan otomatis dari menu."]
    },
    {
      id: "gs_share", cat: "umum", icon: "🔗", title: "Berbagi Tautan & QR", for: "Semua pengguna",
      desc: "Cara membagikan halaman kepada siswa, guru, dan orang tua tanpa perlu mereka membuat akun.",
      steps: [
        "<b>Portal E-Learning siswa</b> — dari panel E-Learning, klik <b>Bagikan</b> pada kelas; tautan berbentuk <i>?elearning=nama-sekolah</i> dibagikan lewat WhatsApp. Siswa masuk cukup dengan NISN + tanggal lahir.",
        "<b>Buzzer Kuis</b> — dari panel Kuis Kelas, jalankan mode Buzzer lalu bagikan tautan/QR; siswa memilih nama tim dan tombol buzzer aktif real-time.",
        "<b>Rapor Digital</b> — dari panel Cetak Rapor, bagikan tautan/QR rapor per siswa kepada orang tua (tanpa login).",
        "<b>Profil Digital</b> — kartu profil guru/siswa dengan QR yang bisa dicetak pada kartu pelajar.",
        "<b>Website Sekolah</b> — alamat publik <i>guru-smart-ai.web.id/s/nama-sekolah</i> untuk warga sekolah & PPDB."
      ],
      tips: [
        "Semua tautan dibagian berbentuk tautan aman — penerima tidak dapat melihat data panel Anda.",
        "QR dapat dipindai langsung dari kamera HP."
      ]
    },
    {
      id: "gs_trouble", cat: "umum", icon: "🛠️", title: "Pemecahan Masalah", for: "Semua pengguna",
      desc: "Solusi cepat untuk kendala yang paling sering ditemui di HP maupun komputer.",
      steps: [
        "<b>Halaman lambat/berubah-ubah</b> — tarik ke bawah untuk memuat ulang (refresh). Aplikasi versi baru otomatis dipakai setelah muat ulang.",
        "<b>Kuota penyimpanan penuh</b> — aplikasi sudah memakai penyimpanan aman otomatis; bila tetap bermasalah, bersihkan data situs pada pengaturan browser, lalu masuk kembali (data penting tersimpan di cloud).",
        "<b>Data tidak muncul</b> — pastikan koneksi internet aktif, lalu buka panel <b>Backup, Riwayat & Keamanan</b> untuk memeriksa sinkronisasi cloud.",
        "<b>Lupa kata sandi</b> — gunakan tautan lupa kata sandi di layar masuk dengan email pendaftaran.",
        "<b>Tombol/fitur hilang</b> — fitur mungkin sedang diperbarui; muat ulang halaman. Jika berlanjut, kirim laporan melalui panel <b>Saran & Masukan</b>."
      ],
      tips: ["Gunakan browser mutakhir (Chrome/Safari) agar semua fitur berjalan optimal."]
    },

    /* ===== BERANDA ===== */
    {
      id: "dashboard", cat: "umum", icon: "📊", title: "Dashboard", for: "Guru, Siswa",
      desc: "Halaman ringkasan: statistik sekolah, pengumuman terbaru, dan pintasan cepat ke panel favorit.",
      steps: [
        "Lihat <b>kartu ringkasan</b> di bagian atas: jumlah siswa, guru, kelas, dan data penting lainnya.",
        "Periksa <b>pengumuman sekolah</b> — info terbaru dari sekolah tampil otomatis di sini.",
        "Gunakan <b>pintasan cepat</b> untuk melompat ke panel yang sering dipakai (Perangkat Ajar, Absensi, dsb.).",
        "Grafik dan rekap diperbarui otomatis mengikuti data yang Anda kelola di panel lain.",
        "Khusus <b>siswa</b>: Dashboard menampilkan <b>Menu Belajar Saya</b> — pintasan Portal Siswa, Buku Pelajaran, Game Edukasi, Jadwal Piket, Jadwal Pelajaran, Rapor Digital, Materi, dan Tugas — beserta pengumuman terbaru sekolah."
      ],
      tips: ["Dashboard adalah titik awal terbaik setiap hari — cek pengumuman sebelum mengajar."]
    },

    /* ===== AI & PEMBELAJARAN ===== */
    {
      id: "ai", cat: "belajar", icon: "🤖", title: "Asisten AI Guru", for: "Guru",
      desc: "Asisten AI untuk membuat perangkat ajar, soal, materi, dan menjawab pertanyaan pendidikan dengan cepat.",
      steps: [
        "Pilih <b>jenis hasil</b> yang diinginkan (contoh: RPP, soal pilihan ganda, materi, rubrik penilaian) atau langsung ketik permintaan bebas.",
        "Isi keterangan: kelas, mata pelajaran, topik, dan jumlah soal/butir bila relevan.",
        "Klik <b>Buat</b> — asisten menyusun draf lengkap dalam hitungan detik.",
        "Salin hasil ke panel tujuan (Perangkat Ajar, Materi, Kuis Kelas) atau unduh.",
        "Gunakan percakapan lanjutan untuk menyempurnakan hasil (\"buat lebih singkat\", \"ganti tingkat kesulitan\")."
      ],
      tips: [
        "Semakin spesifik permintaan (KD, indikator, jumlah soal), semakin tepat hasilnya.",
        "Selalu periksa & sesuaikan hasil AI dengan kondisi kelas Anda sebelum dipakai resmi."
      ]
    },
    {
      id: "elearning", cat: "belajar", icon: "💻", title: "E-Learning (LMS)", for: "Guru, Siswa",
      desc: "Kelas daring sekolah: materi, kuis, dan penilaian yang bisa diakses siswa lewat portal NISN.",
      steps: [
        "Buat <b>kelas E-Learning</b>: pilih kelas sekolah, mata pelajaran, dan periode.",
        "Tambahkan <b>materi</b> (teks/gambar) dan <b>kuis</b> (pilihan ganda dengan kunci & skor otomatis).",
        "Klik <b>Bagikan</b> untuk mendapat tautan portal siswa — kirim lewat WhatsApp grup kelas.",
        "Siswa membuka tautan, lalu masuk dengan <b>NISN + tanggal lahir</b> (tanpa perlu akun/email).",
        "Pantau <b>hasil & progres</b> siswa: nilai kuis otomatis tersimpan dan muncul di rekap Anda."
      ],
      tips: [
        "Sertifikat penyelesaian dapat diterbitkan otomatis bagi siswa yang tuntas — atur di pengaturan kelas.",
        "Portal siswa tampil bersih tanpa menu dashboard guru — aman untuk dibagikan."
      ]
    },
    {
      id: "sibi", cat: "belajar", icon: "📖", title: "Buku Pelajaran (SIBI)", for: "Semua peran",
      desc: "Perpustakaan buku pelajaran digital resmi per jenjang dan kurikulum — siap dibaca di mana saja.",
      steps: [
        "Gunakan filter <b>jenjang</b> (SD/SMP/SMA/SMK) dan <b>kurikulum</b> (Merdeka / 2013).",
        "Telusuri katalog; klik sampul buku untuk membuka pembaca digital.",
        "Buku dapat dibaca langsung di HP maupun komputer, tanpa mengunduh berkas besar."
      ],
      tips: ["Cocok untuk persiapan mengajar dan bahan belajar mandiri siswa."]
    },
    {
      id: "kuis_kelas", cat: "belajar", icon: "⚡", title: "Kuis Kelas & Buzzer", for: "Guru",
      desc: "Buat kuis tersimpan dan adu cepat jawab antar tim dengan mode Buzzer real-time.",
      steps: [
        "Buat <b>kuis baru</b>: beri nama, lalu tambahkan soal pilihan ganda beserta kunci jawaban.",
        "Simpan kuis — kuis tersimpan otomatis ke cloud dan bisa dipakai ulang kapan saja.",
        "Jalankan <b>mode Buzzer</b>: bagi peserta menjadi tim, lalu tampilkan tautan/QR gabung ke layar kelas.",
        "Siswa membuka tautan di HP masing-masing, memilih nama tim, lalu menekan tombol buzzer saat siap menjawab.",
        "Guru melihat <b>urutan tekan tercepat</b> dan mencatat skor tim langsung dari aplikasi."
      ],
      tips: [
        "Buzzer hanya butuh koneksi internet ringan — cocok untuk kelas dengan sinyal terbatas.",
        "Gunakan proyektor/TV untuk menampilkan skor agar kelas lebih semangat."
      ]
    },
    {
      id: "materi", cat: "belajar", icon: "📑", title: "Materi Ajar", for: "Guru, Siswa",
      desc: "Gudang bahan ajar per mata pelajaran — rapi, mudah dicari, dan siap dibagikan.",
      steps: [
        "Klik <b>Tambah Materi</b>, pilih kelas & mapel, lalu tulis atau tempel isi materi.",
        "Lampirkan gambar/berkas pendukung bila perlu.",
        "Materi tersimpan otomatis; gunakan pencarian untuk menemukan kembali dengan cepat."
      ],
      tips: ["Materi di panel ini dapat ditautkan ke kelas E-Learning agar siswa ikut membacanya."]
    },
    {
      id: "assignments", cat: "belajar", icon: "📝", title: "Tugas", for: "Guru, Siswa",
      desc: "Bagikan tugas, kumpulkan pekerjaan siswa, dan nilai semuanya dalam satu tempat.",
      steps: [
        "Klik <b>Buat Tugas</b>: judul, kelas, mapel, deskripsi, dan tenggat waktu.",
        "Bagikan tugas otomatis ke kelas terkait; siswa melihatnya di panel Tugas mereka.",
        "Siswa mengumpulkan jawaban/berkas sebelum tenggat.",
        "Guru membuka berkas, memberi <b>nilai & catatan</b>, lalu menandai selesai."
      ],
      tips: ["Atur tenggat yang realistis — notifikasi pengingat tampil pada siswa."]
    },
    {
      id: "perangkat", cat: "belajar", icon: "🧰", title: "Perangkat Ajar", for: "Guru",
      desc: "Arsip dokumen kurikulum: RPP/modul ajar, silabus, prota-promes, dan CP — tersimpan rapi per dokumen.",
      steps: [
        "Klik <b>Buat Baru</b> atau susun draf cepat lewat <b>Asisten AI</b>.",
        "Pilih jenis dokumen (Modul Ajar, RPP, Silabus, dst.), lalu lengkapi isinya.",
        "Dokumen tersimpan otomatis ke cloud dan masuk daftar <b>Dokumen Tersimpan</b>.",
        "Buka kembali untuk mengubah, mencetak, atau mengunduh kapan saja."
      ],
      tips: [
        "Gunakan penamaan yang konsisten, mis. \"IPA-7-KD3.1-Modul-Ajar\".",
        "Kartu dokumen menampilkan jenis & waktu perubahan terakhir — mudah melanjutkan pekerjaan."
      ]
    },

    /* ===== DATA AKADEMIK ===== */
    {
      id: "students", cat: "akademik", icon: "🧑‍🎓", title: "Data Siswa", for: "Guru",
      desc: "Manajemen data peserta didik: tambah, impor, ekspor Excel, hingga cetak kartu pelajar.",
      steps: [
        "Klik <b>Tambah Siswa</b> dan isi identitas (NISN, nama, kelas, jenis kelamin, alamat, foto).",
        "Gunakan <b>Export Excel</b> untuk rekap / pemeriksaan data massal.",
        "<b>Cetak Semua Kartu</b> menghasilkan kartu pelajar lengkap dengan QR profil digital.",
        "Klik baris siswa untuk mengubah data atau membuka profil digitalnya."
      ],
      tips: [
        "NISN & tanggal lahir dipakai siswa untuk masuk portal E-Learning — pastikan keduanya akurat.",
        "Foto siswa yang rapi membuat kartu pelajar & rapor terlihat profesional."
      ]
    },
    {
      id: "teachers", cat: "akademik", icon: "👩‍🏫", title: "Data Guru", for: "Guru",
      desc: "Data guru & tenaga pendidik: mapel, kontak, hingga profil digital yang bisa dibagikan.",
      steps: [
        "Klik <b>Tambah Guru</b>, lengkapi nama, mapel, NIP, dan data lain.",
        "Data guru otomatis tersinkron ke <b>Website Sekolah</b> saat diterbitkan.",
        "Setiap guru memiliki <b>profil digital</b> dengan QR untuk kartu identitas digital."
      ],
      tips: ["Kelompokkan tendik (staf) pada data yang sama dengan menandai jabatannya."]
    },
    {
      id: "classes", cat: "akademik", icon: "🏫", title: "Kelas (Rombel)", for: "Guru",
      desc: "Kelola rombongan belajar: nama kelas, tingkat, dan wali kelas.",
      steps: [
        "Klik <b>Tambah Kelas</b>, isi nama (mis. VII-A) dan tingkatnya.",
        "Tunjuk <b>wali kelas</b> dari daftar guru.",
        "Siswa dikelompokkan ke kelas lewat panel Data Siswa; kelas dipakai di jadwal, absensi, penilaian, dan rapor."
      ],
      tips: ["Buat semua rombel di awal tahun ajaran agar panel lain langsung siap dipakai."]
    },
    {
      id: "grades", cat: "akademik", icon: "💯", title: "Penilaian", for: "Guru, Siswa",
      desc: "Input nilai per mapel & periode, lengkap dengan rekap dan analisis otomatis.",
      steps: [
        "Pilih <b>kelas, mapel, dan periode</b> pada bagian atas panel.",
        "Masukkan nilai pengetahuan/keterampilan tiap siswa — tersimpan otomatis per sel.",
        "Lihat <b>analisis nilai</b>: rata-rata, nilai tertinggi/terendah, dan sebaran.",
        "Nilai otomatis mengalir ke <b>Rapor Digital</b> tanpa input ulang."
      ],
      tips: ["Nilai tersimpan seketika per sel — aman walau koneksi terputus sesaat."]
    },
    {
      id: "attendance", cat: "akademik", icon: "🗓️", title: "Absensi Bulanan", for: "Guru",
      desc: "Absensi harian siswa per kelas dalam tampilan kalender satu bulan.",
      steps: [
        "Pilih <b>kelas dan bulan</b> absensi.",
        "Klik sel tanggal seorang siswa, lalu pilih status: <b>H</b> (hadir), <b>S</b> (sakit), <b>I</b> (izin), <b>A</b> (alpa).",
        "Gunakan tombol <b>Simpan Absensi</b> untuk menyimpan; rekap persentase hadir tampil otomatis.",
        "<b>Export Excel</b> untuk arsip wali kelas / laporan bulanan."
      ],
      tips: ["Isi absensi setiap hari sebelum jam pertama berakhir agar rekap akurat."]
    },
    {
      id: "activity_attendance", cat: "akademik", icon: "🎪", title: "Absensi Kegiatan", for: "Guru",
      desc: "Presensi untuk kegiatan non-kelas: upacara, ekstrakurikuler, rapat, pelatihan.",
      steps: [
        "Klik <b>Buat Kegiatan</b>: beri nama (mis. \"Upacara 17 Agustus\") dan tanggal.",
        "Pilih peserta (per kelas atau daftar khusus).",
        "Tandai kehadiran peserta, lalu simpan — rekap kegiatan tersimpan otomatis."
      ],
      tips: ["Cocok juga untuk absensi guru pada kegiatan internal sekolah."]
    },
    {
      id: "piket", cat: "akademik", icon: "🧹", title: "Jadwal Piket", for: "Semua peran",
      desc: "Tabel piket kelas per hari (Senin–Sabtu): ketik langsung di tabel, buat poster otomatis, dan tampil mode lihat bagi siswa.",
      steps: [
        "Pilih <b>kelas</b> pada bagian atas panel.",
        "Ketik nama siswa langsung di baris kosong kartu hari — tambahkan tugas dengan tanda <b>|</b> (contoh: <i>Andi | Menyapu lantai</i>) — lalu tekan <b>Enter</b>. Panah <b>↑/↓</b> untuk pindah baris.",
        "Baris <b>+</b> di dasar kartu menambah nama baru; klik nama siswa untuk mengedit langsung, tombol <b>✕</b> untuk menghapus.",
        "Tombol <b>Tambah Piket</b> membuka form lengkap: hari, kelas, nama siswa, dan tugas.",
        "🎨 <b>Generate Gambar Piket</b> membuatkan poster piket otomatis dengan bantuan AI — siap dicetak untuk mading kelas.",
        "<b>Siswa</b>: panel tampil <b>mode lihat</b> berisi data dari guru — pilih kelas untuk melihat piket kelas lain."
      ],
      tips: ["Perbarui tiap awal semester agar pembagian tetap adil."]
    },
    {
      id: "schedules", cat: "akademik", icon: "⏰", title: "Jadwal Pelajaran", for: "Semua peran",
      desc: "Jadwal mingguan per kelas (Senin–Sabtu): ketik mapel langsung di sel tabel, tambah baris jam sendiri, dan tampil mode lihat bagi siswa.",
      steps: [
        "Pilih <b>kelas</b> pada bagian atas panel.",
        "Ketik <b>Mapel | Guru</b> (contoh: <i>Matematika | Pak Budi</i>) langsung di sel kosong tabel, lalu tekan <b>Enter</b>. Panah <b>↑/↓</b> untuk pindah baris jam.",
        "Kolom <b>+</b> di dasar tabel menambah baris jam baru (contoh: <i>13:00-14:30</i>); klik mapel untuk mengedit langsung, tombol <b>✕</b> untuk menghapus.",
        "Tombol <b>Tambah Jadwal</b> membuka form lengkap: hari, jam mulai, jam selesai, kelas, mapel, dan guru pengampu.",
        "🎨 <b>Generate Gambar Jadwal</b> membuatkan poster jadwal otomatis dengan bantuan AI.",
        "<b>Siswa</b>: jadwal tampil <b>mode lihat</b> dari data guru — semua jam pelajaran (termasuk jam tambahan buatan guru) ikut ditampilkan."
      ],
      tips: ["Cetak jadwal untuk ditempel di kelas; ubah lewat panel ini bila ada pergeseran jam."]
    },
    {
      id: "subjects", cat: "akademik", icon: "📘", title: "Mata Pelajaran", for: "Guru",
      desc: "Daftar mapel sekolah beserta alokasi jam — dipakai oleh jadwal, penilaian, dan rapor.",
      steps: [
        "Tambah mapel baru dengan nama & alokasi jam per minggu.",
        "Mapel yang sudah ada otomatis muncul sebagai pilihan di panel lain."
      ],
      tips: ["Selaraskan daftar mapel dengan struktur kurikulum yang dipakai sekolah."]
    },

    /* ===== ADMINISTRASI ===== */
    {
      id: "keuangan", cat: "admin", icon: "💰", title: "Keuangan SPP", for: "Guru",
      desc: "Kelola tagihan & pembayaran SPP per siswa: catat, rekap, dan laporkan.",
      steps: [
        "Atur <b>nominal SPP</b> per kelas/bulan pada pengaturan panel.",
        "Pilih siswa & bulan, lalu tandai <b>lunas</b> dan catat metode pembayaran.",
        "Pantau tunggakan lewat rekap otomatis per kelas.",
        "Cetak/unduh <b>laporan keuangan</b> untuk keperluan administrasi & komite."
      ],
      tips: ["Perbarui pembayaran segera setelah kas diterima agar rekap selalu mutakhir."]
    },
    {
      id: "backup_security", cat: "admin", icon: "🛡️", title: "Backup, Riwayat & Keamanan", for: "Guru",
      desc: "Cadangkan data ke Google Drive, telusuri riwayat aktivitas, dan jaga keamanan akun.",
      steps: [
        "Hubungkan <b>Google Drive</b> sekali saja; setelah itu backup berjalan otomatis berkala.",
        "Gunakan <b>Backup Manual</b> sebelum mengubah data dalam jumlah besar.",
        "Periksa <b>riwayat aktivitas</b> untuk menelusuri perubahan data penting.",
        "Di bagian keamanan: ganti kata sandi dan pastikan selalu keluar di perangkat umum."
      ],
      tips: ["Backup = jaring pengaman Anda. Biasakan memeriksa status backup tiap pekan."]
    },
    {
      id: "identitas", cat: "admin", icon: "🏛️", title: "Logo, Stempel & TTD", for: "Guru",
      desc: "Unggah logo sekolah, stempel, dan tanda tangan — otomatis terpasang di semua dokumen cetak.",
      steps: [
        "Unggah <b>logo sekolah</b> (format PNG transparan paling bagus).",
        "Unggah <b>stempel</b> dan <b>tanda tangan kepala sekolah</b>.",
        "Semua identitas otomatis dipakai pada rapor, sertifikat, kartu, kop surat, dan website."
      ],
      tips: ["Sekali diatur di sini, semua dokumen keluaran sekolah langsung konsisten."]
    },
    {
      id: "settings", cat: "admin", icon: "⚙️", title: "Pengaturan", for: "Guru",
      desc: "Profil akun, tampilan aplikasi (mode gelap), dan preferensi umum.",
      steps: [
        "Perbarui <b>nama & foto profil</b> agar tampil rapi di aplikasi.",
        "Aktifkan <b>mode gelap</b> bila mengajar di ruang redup.",
        "Atur preferensi lain yang tersedia sesuai peran Anda."
      ],
      tips: ["Foto profil yang jelas membantu rekan sejawat mengenali akun Anda."]
    },

    /* ===== CETAK & LAPORAN ===== */
    {
      id: "certificates", cat: "cetak", icon: "🏅", title: "Cetak Sertifikat", for: "Guru",
      desc: "Buat sertifikat kegiatan, lomba, atau penyelesaian E-Learning — rapi dengan identitas sekolah.",
      steps: [
        "Klik <b>Buat Sertifikat</b>, pilih tema/desain bawaan.",
        "Isi nama penerima, kegiatan, tanggal, dan pejabat penandatangan.",
        "Logo sekolah, stempel & TTD dari panel Identitas terpasang otomatis.",
        "Cetak langsung atau unduh PDF (bisa massal untuk satu kelas/kegiatan)."
      ],
      tips: ["Sertifikat E-Learning dapat terbit otomatis saat siswa menuntaskan kelas."]
    },
    {
      id: "rapor", cat: "cetak", icon: "📄", title: "Cetak Rapor", for: "Guru",
      desc: "Rapor digital per siswa dengan nilai terintegrasi, siap cetak PDF atau dibagikan lewat tautan/QR.",
      steps: [
        "Pilih siswa & periode; nilai terisi otomatis dari panel <b>Penilaian</b>.",
        "Lengkapi catatan wali kelas & kehadiran bila diperlukan.",
        "Klik <b>Cetak/PDF</b> untuk arsip fisik, atau <b>Bagikan</b> untuk mengirim tautan rapor digital ke orang tua.",
        "Orang tua membuka tautan rapor tanpa perlu login — aman dan praktis."
      ],
      tips: ["Pastikan nilai & absensi sudah final sebelum membagikan rapor."]
    },

    {
      id: "rapor_digital", cat: "cetak", icon: "📊", title: "Rapor Digital Siswa", for: "Guru, Siswa",
      desc: "Rapor digital yang dibaca langsung oleh siswa — guru memantau seluruh kelas, siswa melihat rapornya sendiri.",
      steps: [
        "<b>Guru</b>: pilih kelas & siswa, tentukan tahun pelajaran dan semester — rapor tersusun otomatis dari nilai, absensi, dan profil sekolah.",
        "Bagikan rapor per siswa lewat tombol <b>bagikan (WhatsApp/QR)</b> — orang tua membuka tautan tersebut tanpa perlu login.",
        "<b>Siswa</b>: buka panel ini untuk melihat rapor milik sendiri; bila diminta, isi <b>NIS</b> agar sistem menemukan data Anda.",
        "Bila rapor belum tampil, lengkapi dulu data nilai & siswa di panel Penilaian dan Data Siswa."
      ],
      tips: ["Rapor siswa hanya menampilkan data miliknya sendiri — data siswa lain tidak dapat dilihat."]
    },
    {
      id: "game_edukasi", cat: "belajar", icon: "🎮", title: "Game Edukasi", for: "Guru, Siswa",
      desc: "Kumpulan game belajar interaktif — matematika, coding, dan logika — dimainkan langsung di aplikasi.",
      steps: [
        "Buka panel <b>Game Edukasi</b>, lalu pilih game yang ingin dimainkan (contoh: Tarik Tambang Matematika, Robot Kurir).",
        "Game berjalan langsung di aplikasi tanpa perlu mengunduh apa pun.",
        "Guru dapat memakainya sebagai pemanasan kelas atau latihan mandiri; siswa membukanya dari pintasan Game Edukasi di Dashboard."
      ],
      tips: ["Cocok dijadikan aktivitas waktu senggang yang tetap mengasah kemampuan belajar."]
    },
    /* ===== SEKOLAH ONLINE ===== */
    {
      id: "website_sekolah", cat: "online", icon: "🌐", title: "Website Sekolah", for: "Guru",
      desc: "Terbitkan website resmi sekolah dalam hitungan menit: profil, galeri, PPDB online, dan data publik.",
      steps: [
        "Isi <b>identitas & profil sekolah</b>: nama, alamat, sejarah singkat, kontak.",
        "Atur <b>tampilan</b>: tema warna, foto hero, dan galeri kegiatan.",
        "Siswa, guru, dan kelas dari panel data dapat <b>disinkronkan otomatis</b> ke website.",
        "Aktifkan <b>PPDB online</b>: calon siswa mendaftar lewat website, datanya masuk ke panel Anda.",
        "Klik <b>Terbitkan</b> — website live di <i>guru-smart-ai.web.id/s/nama-sekolah</i>; perbarui kapan saja."
      ],
      tips: [
        "Perubahan apa pun bisa diperbarui cukup dengan menekan Terbitkan ulang.",
        "Bagikan tautan website ke grup orang tua & sosial media sekolah."
      ]
    },
    {
      id: "rumah_pendidikan", cat: "online", icon: "🏠", title: "Rumah Pendidikan", for: "Guru",
      desc: "Pintasan resmi ke layanan Kemendikdasmen: Portal Rumah Pendidikan, akun belajar.id, dan layanan pendidikan lainnya.",
      steps: [
        "Buka panel <b>Rumah Pendidikan</b> — tautan resmi tersusun rapi per kategori layanan.",
        "Klik layanan yang dituju (contoh: Portal Rumah Pendidikan, akun belajar.id) untuk membukanya di tab baru.",
        "Gunakan sebagai pintasan cepat tanpa perlu menghafal alamat tiap layanan."
      ],
      tips: ["Guru disarankan memiliki akun belajar.id untuk memakai layanan Kemendikdasmen."]
    }
  ];



  /* ---------- State ---------- */
  var overlay = null, tocIn = null, scrollEl = null, navEl = null, qEl = null;
  var currentIdx = -1;                 /* -1 = sampul */
  var query = "";
  var READ_KEY = "gs_guide_read_v1", LAST_KEY = "gs_guide_last_v1";

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function getRead() { try { return JSON.parse(localStorage.getItem(READ_KEY) || "[]"); } catch (e) { return []; } }
  function isRead(id) { return getRead().indexOf(id) > -1; }
  function markRead(id) {
    try {
      var r = getRead();
      if (r.indexOf(id) < 0) { r.push(id); localStorage.setItem(READ_KEY, JSON.stringify(r)); }
      localStorage.setItem(LAST_KEY, id);
    } catch (e) {}
  }
  function getLast() { try { return localStorage.getItem(LAST_KEY) || ""; } catch (e) { return ""; } }
  function idxByPage(pid) { for (var i = 0; i < GUIDE.length; i++) if (GUIDE[i].id === pid) return i; return -1; }
  function catLabel(cid) { for (var i = 0; i < CATS.length; i++) if (CATS[i].id === cid) return CATS[i].icon + " " + CATS[i].label; return "Panduan"; }
  function matchChapter(e, q) {
    var hay = (e.title + " " + e.desc + " " + e.steps.join(" ") + " " + e.tips.join(" ") + " " + e.for).toLowerCase();
    return hay.indexOf(q) > -1;
  }

  /* ---------- CSS buku ---------- */
  var CSS = [
    "#gsgOverlay{position:fixed;inset:0;z-index:99990;display:flex;align-items:center;justify-content:center;background:rgba(8,17,45,.62);backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);opacity:0;transition:opacity .25s ease;font-family:Inter,system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif}",
    "#gsgOverlay.gsg-in{opacity:1}",
    "#gsgOverlay.gsg-hide{display:none}",
    "#gsgBook{width:min(980px,100%);height:min(92dvh,740px);background:#f6f1e6;border-radius:22px;overflow:hidden;display:flex;flex-direction:column;box-shadow:0 30px 90px rgba(3,10,35,.55),0 0 0 1px rgba(255,255,255,.08);transform:translateY(18px) scale(.985);transition:transform .28s cubic-bezier(.2,.8,.25,1)}",
    "#gsgOverlay.gsg-in #gsgBook{transform:none}",
    "@media(max-width:700px){#gsgBook{height:96dvh;border-radius:18px}}",
    /* ---- bilah alat buku ---- */
    "#gsgBar{flex:none;display:flex;align-items:center;gap:10px;padding:11px 14px;background:linear-gradient(120deg,#0f2a5b 0%,#1d3a8a 55%,#27418f 100%);color:#fff;flex-wrap:wrap;box-shadow:0 3px 14px rgba(8,17,45,.28)}",
    "#gsgMenuBtn{display:none;border:0;background:rgba(255,255,255,.14);color:#fff;width:36px;height:36px;border-radius:11px;font-size:16px;cursor:pointer;flex:none}",
    "#gsgBrand{display:flex;align-items:center;gap:9px;min-width:0;flex:1 1 auto}",
    "#gsgBrand .gsg-bicon{width:36px;height:36px;flex:none;border-radius:11px;background:rgba(255,255,255,.14);display:flex;align-items:center;justify-content:center;font-size:17px;box-shadow:inset 0 1px 0 rgba(255,255,255,.28)}",
    "#gsgBrand b{display:block;font-size:14.5px;font-weight:800;letter-spacing:.02em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    "#gsgBrand small{display:block;font-size:9.5px;letter-spacing:.22em;text-transform:uppercase;color:#e7cf9a;font-weight:700;margin-top:1px}",
    "#gsgSearch{position:relative;flex:1 1 190px;min-width:150px;max-width:330px}",
    "#gsgSearch .gsg-si{position:absolute;left:11px;top:50%;transform:translateY(-50%);font-size:12px;opacity:.6}",
    "#gsgSearch input{width:100%;box-sizing:border-box;border:0;border-radius:11px;padding:9px 12px 9px 32px;font:inherit;font-size:12.5px;background:rgba(255,255,255,.95);color:#172b4d;outline:none;box-shadow:inset 0 2px 5px rgba(10,25,70,.22)}",
    "#gsgSearch input:focus{box-shadow:0 0 0 3px rgba(231,207,154,.6)}",
    "#gsgClose{border:0;background:rgba(255,255,255,.14);color:#fff;width:36px;height:36px;border-radius:11px;font-size:15px;cursor:pointer;flex:none}",
    "#gsgClose:hover,#gsgMenuBtn:hover{background:rgba(255,255,255,.26)}",
    /* ---- badan buku ---- */
    "#gsgBody{flex:1;display:flex;min-height:0;position:relative}",
    /* ---- daftar isi ---- */
    "#gsgToc{width:272px;flex:none;overflow-y:auto;background:linear-gradient(180deg,#efe7d4,#f3ecdb);border-right:1px solid #e0d4b4;padding:14px 10px 18px;-webkit-overflow-scrolling:touch}",
    "#gsgToc::-webkit-scrollbar{width:8px}#gsgToc::-webkit-scrollbar-thumb{background:#d8caa2;border-radius:99px}",
    ".gsg-part{display:flex;align-items:center;gap:8px;margin:16px 8px 7px;font-size:10.5px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:#8a6d1f}",
    ".gsg-part:first-child{margin-top:4px}",
    ".gsg-part:after{content:'';flex:1;height:1px;background:linear-gradient(90deg,#d9c893,transparent)}",
    ".gsg-titem{display:flex;align-items:center;gap:9px;width:100%;box-sizing:border-box;border:0;background:none;text-align:left;border-radius:12px;padding:8px 9px;font:inherit;cursor:pointer;transition:background .14s,transform .14s}",
    ".gsg-titem:hover{background:rgba(255,255,255,.75);transform:translateX(2px)}",
    ".gsg-titem.on{background:linear-gradient(120deg,#123066,#1d4ed8);box-shadow:0 6px 16px -6px rgba(15,42,91,.55)}",
    ".gsg-titem.on b{color:#fff}.gsg-titem.on small{color:#c9d9f6}.gsg-titem.on .gsg-tnum{background:#e7cf9a;color:#123066}",
    ".gsg-tnum{flex:none;width:24px;height:24px;border-radius:8px;background:#fff;border:1px solid #dccf9f;color:#6b5416;font-size:10.5px;font-weight:800;display:flex;align-items:center;justify-content:center}",
    ".gsg-tic{flex:none;font-size:15px;width:20px;text-align:center}",
    ".gsg-ttx{min-width:0;flex:1}",
    ".gsg-ttx b{display:block;font-size:12px;font-weight:700;color:#22355c;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    ".gsg-ttx small{display:block;font-size:9.5px;color:#8d7f5c;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:1px}",
    ".gsg-trd{flex:none;color:#0d9488;font-size:11px;font-weight:900}",
    ".gsg-tocempty{text-align:center;color:#98896a;font-size:12px;padding:26px 10px}",
    /* ---- laci daftar isi di HP ---- */
    "#gsgTocVeil{display:none}",
    "@media(max-width:859px){",
    "#gsgMenuBtn{display:block}",
    "#gsgToc{position:absolute;top:0;left:0;bottom:0;z-index:6;width:min(300px,84vw);transform:translateX(-104%);transition:transform .26s cubic-bezier(.2,.8,.25,1);box-shadow:22px 0 50px rgba(8,17,45,.3)}",
    "#gsgBook.gsg-toc-open #gsgToc{transform:none}",
    "#gsgTocVeil{display:block;position:absolute;inset:0;z-index:5;background:rgba(8,17,45,.38);opacity:0;pointer-events:none;transition:opacity .24s}",
    "#gsgBook.gsg-toc-open #gsgTocVeil{opacity:1;pointer-events:auto}",
    "}",
    /* ---- halaman baca ---- */
    "#gsgRead{flex:1;display:flex;flex-direction:column;min-width:0}",
    "#gsgScroll{flex:1;overflow-y:auto;padding:22px 24px 8px;-webkit-overflow-scrolling:touch}",
    "#gsgScroll::-webkit-scrollbar{width:8px}#gsgScroll::-webkit-scrollbar-thumb{background:#d8caa2;border-radius:99px}",
    "@media(max-width:700px){#gsgScroll{padding:14px 14px 4px}}",
    "#gsgNav{flex:none;border-top:1px solid #e3d8bc;background:linear-gradient(180deg,#f3ecdb,#efe6cf);padding:10px 16px calc(10px + env(safe-area-inset-bottom,0px))}",
    ".gsg-navbar{height:3px;border-radius:99px;background:#ddd0a8;overflow:hidden;margin-bottom:9px}",
    ".gsg-navbar i{display:block;height:100%;background:linear-gradient(90deg,#c9a43a,#8a6d1f);border-radius:99px;transition:width .3s ease}",
    ".gsg-navrow{display:flex;align-items:center;gap:10px}",
    ".gsg-navbtn{border:1px solid #d5c693;background:#fffdf6;color:#4a3a10;border-radius:11px;padding:8px 14px;font:inherit;font-size:12px;font-weight:800;cursor:pointer;transition:all .15s;white-space:nowrap}",
    ".gsg-navbtn:hover:not(:disabled){background:#123066;color:#fff;border-color:#123066;transform:translateY(-1px)}",
    ".gsg-navbtn:disabled{opacity:.38;cursor:not-allowed}",
    ".gsg-navpos{flex:1;text-align:center;font-size:11px;font-weight:800;letter-spacing:.06em;color:#7c6a3d;text-transform:uppercase}",
    "@media(max-width:420px){.gsg-navbtn{padding:8px 10px;font-size:11px}.gsg-navpos{font-size:9.5px;letter-spacing:.02em}}",
    /* ---- animasi buka halaman ---- */
    ".gsg-anim{animation:gsgflip .32s cubic-bezier(.2,.8,.25,1)}",
    "@keyframes gsgflip{from{opacity:0;transform:translateX(18px)}to{opacity:1;transform:none}}",
    "@media (prefers-reduced-motion:reduce){.gsg-anim{animation:none}#gsgToc{transition:none}}",
    /* ---- kartu kertas (isi bab) ---- */
    ".gsg-paper{max-width:640px;margin:0 auto;background:#fffdf6;border:1px solid #ecdfc2;border-radius:20px;padding:26px 28px;box-shadow:0 3px 18px rgba(120,96,32,.10),inset 0 0 0 4px #fffdf6,inset 0 0 0 5px #f0e4c4}",
    "@media(max-width:700px){.gsg-paper{padding:20px 18px;border-radius:16px}}",
    ".gsg-chap-head{display:flex;flex-direction:column;align-items:center;text-align:center;padding-bottom:18px;border-bottom:1px solid #eee1c2}",
    ".gsg-chap-ico{width:64px;height:64px;border-radius:20px;background:linear-gradient(145deg,#123066,#1d4ed8 60%,#3b3fae);color:#fff;font-size:30px;display:flex;align-items:center;justify-content:center;box-shadow:0 12px 26px -8px rgba(15,42,91,.5),inset 0 1px 0 rgba(255,255,255,.3)}",
    ".gsg-chap-meta{display:flex;align-items:center;gap:8px;margin-top:12px}",
    ".gsg-chap-part{font-size:10px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:#8a6d1f}",
    ".gsg-chap-num{font-size:10px;font-weight:900;letter-spacing:.12em;background:#123066;color:#e7cf9a;border-radius:999px;padding:3px 11px}",
    ".gsg-paper h2{margin:10px 0 0;font-family:Georgia,'Times New Roman',serif;font-size:clamp(21px,4.6vw,27px);color:#0f2a5b;letter-spacing:.01em}",
    ".gsg-chap-for{margin-top:8px;font-size:11px;font-weight:700;color:#0d9488;background:#ecfdf5;border:1px solid #b5ead8;border-radius:999px;padding:4px 12px}",
    ".gsg-chap-desc{margin:16px 0 0;font-size:13.5px;line-height:1.7;color:#57607a;text-align:center}",
    ".gsg-sec{display:flex;align-items:center;gap:12px;margin:22px 0 12px;font-size:11px;font-weight:900;letter-spacing:.16em;text-transform:uppercase;color:#8a6d1f}",
    ".gsg-sec:before,.gsg-sec:after{content:'';flex:1;height:1px;background:linear-gradient(90deg,transparent,#d9c893,transparent)}",
    /* langkah bernomor bergaris waktu */
    ".gsg-steps{list-style:none;margin:0;padding:0;display:grid;gap:13px}",
    ".gsg-steps li{display:flex;gap:12px;position:relative}",
    ".gsg-steps li:not(:last-child):before{content:'';position:absolute;left:13px;top:30px;bottom:-15px;width:2px;background:linear-gradient(180deg,#e0cf9d,#eadfc0)}",
    ".gsg-snum{flex:none;width:26px;height:26px;border-radius:50%;background:linear-gradient(140deg,#1d4ed8,#3b3fae);color:#fff;font-size:11.5px;font-weight:900;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 10px -2px rgba(29,78,216,.45);position:relative;z-index:1}",
    ".gsg-steps li>div{flex:1;font-size:13px;line-height:1.65;color:#3c4661;padding-top:3px}",
    ".gsg-tips{list-style:none;margin:0;padding:0;display:grid;gap:9px}",
    ".gsg-tips li{display:flex;gap:10px;background:linear-gradient(145deg,#fff9e8,#fdf4d8);border:1px solid #f0dfab;border-radius:13px;padding:11px 13px}",
    ".gsg-tips li>span{flex:none;font-size:14px}",
    ".gsg-tips li>div{font-size:12.5px;line-height:1.6;color:#6b5416}",
    ".gsg-chap-acts{display:flex;gap:9px;margin-top:22px;flex-wrap:wrap;justify-content:center}",
    ".gsg-a{border:0;border-radius:12px;padding:11px 17px;font:inherit;font-size:12.5px;font-weight:800;cursor:pointer;transition:transform .15s,filter .15s}",
    ".gsg-a:hover{transform:translateY(-1px);filter:brightness(1.05)}",
    ".gsg-a-open{background:linear-gradient(120deg,#1d4ed8,#3b3fae);color:#fff;box-shadow:0 7px 18px -6px rgba(29,78,216,.55)}",
    ".gsg-a-fb{background:#fff;color:#0f766e;border:1px solid #b5ead8}",
    /* ---- sampul buku ---- */
    ".gsg-cover{max-width:520px;margin:10px auto 20px;background:#fffdf6;border:1px solid #ecdfc2;border-radius:22px;padding:9px;box-shadow:0 3px 18px rgba(120,96,32,.10)}",
    ".gsg-cv-frame{border:1.5px solid #d9c48a;border-radius:15px;padding:34px 24px calc(30px + env(safe-area-inset-bottom,0px));text-align:center;position:relative;background:radial-gradient(ellipse at 50% 0%,rgba(231,207,154,.22),transparent 60%)}",
    ".gsg-cv-frame:before{content:'✦';position:absolute;left:14px;top:12px;color:#c9a43a;font-size:13px}",
    ".gsg-cv-frame:after{content:'✦';position:absolute;right:14px;top:12px;color:#c9a43a;font-size:13px}",
    ".gsg-cv-ico{width:78px;height:78px;margin:0 auto;border-radius:24px;background:linear-gradient(145deg,#123066,#1d4ed8 60%,#3b3fae);color:#fff;font-size:37px;display:flex;align-items:center;justify-content:center;box-shadow:0 16px 34px -10px rgba(15,42,91,.5),inset 0 2px 0 rgba(255,255,255,.3)}",
    ".gsg-cv-eyebrow{margin-top:18px;font-size:10.5px;font-weight:900;letter-spacing:.3em;text-transform:uppercase;color:#8a6d1f}",
    ".gsg-cv-frame h1{margin:10px 0 8px;font-family:Georgia,'Times New Roman',serif;font-size:clamp(28px,7vw,36px);color:#0f2a5b;letter-spacing:.01em}",
    ".gsg-cv-sub{font-size:12.5px;line-height:1.7;color:#5c6480}",
    ".gsg-cv-ed{display:inline-block;margin-top:16px;font-size:10.5px;font-weight:800;letter-spacing:.08em;color:#4a3a10;background:linear-gradient(120deg,#f6ecc9,#fbf5df);border:1px solid #e0cf9a;border-radius:999px;padding:6px 15px}",
    ".gsg-cv-start{display:block;width:min(240px,80%);margin:22px auto 0;border:0;border-radius:14px;padding:13px;font:inherit;font-size:14px;font-weight:900;color:#fff;background:linear-gradient(120deg,#123066,#1d4ed8 65%,#3b3fae);cursor:pointer;box-shadow:0 10px 24px -8px rgba(15,42,91,.55);transition:transform .16s,filter .16s}",
    ".gsg-cv-start:hover{transform:translateY(-2px);filter:brightness(1.07)}",
    ".gsg-cv-continue{display:block;width:min(300px,92%);margin:12px auto 0;border:1px solid #d9c48a;border-radius:14px;padding:11px;font:inherit;font-size:12.5px;font-weight:800;color:#6b5416;background:#fdf8e9;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;transition:background .15s}",
    ".gsg-cv-continue:hover{background:#f9f0d6}",
    ".gsg-cv-foot{margin-top:18px;font-size:10px;color:#a99a72;letter-spacing:.08em}",
    /* ---- hasil pencarian ---- */
    ".gsg-sr-head{max-width:640px;margin:0 auto 14px;font-size:11px;font-weight:900;letter-spacing:.14em;text-transform:uppercase;color:#8a6d1f;text-align:center}",
    ".gsg-sr{max-width:640px;margin:0 auto;display:grid;gap:10px}",
    ".gsg-sritem{display:flex;align-items:center;gap:12px;width:100%;box-sizing:border-box;border:1px solid #ecdfc2;background:#fffdf6;border-radius:15px;padding:12px 14px;font:inherit;text-align:left;cursor:pointer;transition:transform .15s,border-color .15s,box-shadow .15s}",
    ".gsg-sritem:hover{transform:translateY(-2px);border-color:#c9a43a;box-shadow:0 10px 22px -10px rgba(120,96,32,.35)}",
    ".gsg-sritem .gsg-sric{flex:none;width:42px;height:42px;border-radius:13px;background:linear-gradient(145deg,#f2ead2,#faf4e2);border:1px solid #e4d6ab;display:flex;align-items:center;justify-content:center;font-size:20px}",
    ".gsg-sritem b{display:block;font-size:13px;color:#22355c;font-weight:800}",
    ".gsg-sritem small{display:block;font-size:11px;color:#8d7f5c;margin-top:3px;line-height:1.5;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}",
    ".gsg-sritem .gsg-srnum{flex:none;font-size:10px;font-weight:900;color:#8a6d1f;background:#f6ecc9;border-radius:8px;padding:3px 8px}",
    ".gsg-srempty{max-width:640px;margin:0 auto;text-align:center;color:#98896a;font-size:12.5px;padding:34px 12px;line-height:1.7}",
    /* tombol ikon header (pemicu) */
    "#gsgHeadBtn{position:relative;border:0;flex:none;width:40px;height:40px;border-radius:13px;background:linear-gradient(125deg,#1d4ed8 0%,#4f46e5 55%,#7c3aed 100%);color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center;box-shadow:0 7px 18px rgba(37,64,235,.35),inset 0 1px 0 rgba(255,255,255,.35);transition:transform .16s,filter .16s}",
    "#gsgHeadBtn:hover{transform:translateY(-1px);filter:brightness(1.08)}",
    "#gsgHeadBtn svg{width:20px;height:20px;filter:drop-shadow(0 1px 2px rgba(23,37,84,.35))}",
    "#gsgHeadBtn .gsg-new{position:absolute;right:-4px;top:-4px;background:#f43f5e;color:#fff;font-size:8px;font-weight:800;border-radius:999px;min-width:16px;height:16px;display:flex;align-items:center;justify-content:center;box-shadow:0 3px 8px rgba(244,63,94,.5)}",
    "@media (max-width:640px){#gsgHeadBtn{width:29px;height:29px;border-radius:10px;order:0;margin-left:4px!important}#gsgHeadBtn svg{width:16px;height:16px}#gsgHeadBtn .gsg-new{right:-3px;top:-3px;min-width:12px;height:12px;font-size:7px}}"
  ].join("\n");

  function ensureStyles() {
    if (document.getElementById("gsgStyles")) return;
    var s = document.createElement("style");
    s.id = "gsgStyles"; s.textContent = CSS;
    document.head.appendChild(s);
  }

  /* ---------- bangun kerangka buku ---------- */
  function ensureOverlay() {
    ensureStyles();
    if (overlay) return;
    overlay = document.createElement("div");
    overlay.id = "gsgOverlay";
    overlay.className = "gsg-hide";
    overlay.innerHTML =
      '<div id="gsgBook" role="dialog" aria-modal="true" aria-label="Buku Panduan GURU SMART">' +
        '<div id="gsgBar">' +
          '<button id="gsgMenuBtn" type="button" title="Daftar Isi" aria-label="Buka daftar isi">☰</button>' +
          '<span id="gsgBrand"><span class="gsg-bicon">📖</span><span><b>Buku Panduan</b><small>GURU SMART AI PRO</small></span></span>' +
          '<div id="gsgSearch"><span class="gsg-si">🔍</span><input id="gsgQ" type="search" placeholder="Cari bab… (mis. rapor, absensi)" aria-label="Cari bab panduan"/></div>' +
          '<button id="gsgClose" type="button" title="Tutup (Esc)" aria-label="Tutup buku panduan">✕</button>' +
        '</div>' +
        '<div id="gsgBody">' +
          '<aside id="gsgToc" aria-label="Daftar isi"><div id="gsgTocIn"></div></aside>' +
          '<div id="gsgTocVeil"></div>' +
          '<section id="gsgRead"><div id="gsgScroll"></div><div id="gsgNav"></div></section>' +
        '</div>' +
      '</div>';
    document.body.appendChild(overlay);
    tocIn = overlay.querySelector("#gsgTocIn");
    scrollEl = overlay.querySelector("#gsgScroll");
    navEl = overlay.querySelector("#gsgNav");
    qEl = overlay.querySelector("#gsgQ");
    var book = overlay.querySelector("#gsgBook");

    overlay.addEventListener("click", function (e) { if (e.target === overlay) close(); });
    overlay.querySelector("#gsgClose").addEventListener("click", close);
    overlay.querySelector("#gsgMenuBtn").addEventListener("click", function () { book.classList.toggle("gsg-toc-open"); });
    overlay.querySelector("#gsgTocVeil").addEventListener("click", function () { book.classList.remove("gsg-toc-open"); });

    qEl.addEventListener("input", function () {
      query = qEl.value.trim().toLowerCase();
      renderToc();
      if (query) renderSearch();
      else if (currentIdx > -1) renderChapter(currentIdx, false);
      else renderCover();
    });

    /* klik bab di daftar isi */
    tocIn.addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest("[data-i]") : null;
      if (!b) return;
      qEl.value = ""; query = "";
      openChapter(Number(b.getAttribute("data-i")));
      book.classList.remove("gsg-toc-open");
    });
    /* klik di halaman baca (navigasi, aksi, hasil cari, sampul) */
    scrollEl.addEventListener("click", function (e) {
      var go = e.target.closest ? e.target.closest("[data-go]") : null;
      if (go) { openChapter(Number(go.getAttribute("data-go"))); return; }
      var nav = e.target.closest ? e.target.closest("[data-nav]") : null;
      if (nav) { close(); try { if (window.navigate) window.navigate(nav.getAttribute("data-nav")); } catch (err) {} return; }
      var fb = e.target.closest ? e.target.closest("[data-fb]") : null;
      if (fb) { close(); try { if (window.GSSaranBuka) window.GSSaranBuka(fb.getAttribute("data-fb")); } catch (err) {} return; }
      var cv = e.target.closest ? e.target.closest("[data-i]") : null;
      if (cv) { qEl.value = ""; query = ""; openChapter(Number(cv.getAttribute("data-i"))); }
    });
    navEl.addEventListener("click", function (e) {
      var go = e.target.closest ? e.target.closest("[data-go]") : null;
      if (go) openChapter(Number(go.getAttribute("data-go")));
    });

    document.addEventListener("keydown", function (e) {
      if (!overlay || overlay.classList.contains("gsg-hide")) return;
      if (e.key === "Escape") { close(); return; }
      var tag = (e.target && e.target.tagName) || "";
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.key === "ArrowRight" && currentIdx > -1 && currentIdx < GUIDE.length - 1) openChapter(currentIdx + 1);
      if (e.key === "ArrowLeft" && currentIdx > 0) openChapter(currentIdx - 1);
    });
  }

  /* ---------- daftar isi ---------- */
  function renderToc() {
    var html = "";
    CATS.forEach(function (c) {
      if (c.id === "semua") return;
      var items = [];
      GUIDE.forEach(function (e, i) {
        if (e.cat !== c.id) return;
        if (query && !matchChapter(e, query)) return;
        items.push(
          '<button type="button" class="gsg-titem' + (i === currentIdx ? " on" : "") + '" data-i="' + i + '">' +
            '<span class="gsg-tnum">' + (i + 1) + '</span>' +
            '<span class="gsg-tic">' + e.icon + '</span>' +
            '<span class="gsg-ttx"><b>' + esc(e.title) + '</b><small>' + esc(e.for) + '</small></span>' +
            (isRead(e.id) ? '<span class="gsg-trd" title="Sudah dibaca">✓</span>' : '') +
          '</button>'
        );
      });
      if (items.length) html += '<div class="gsg-part"><span>' + esc(c.label) + '</span></div>' + items.join("");
    });
    tocIn.innerHTML = html || '<div class="gsg-tocempty">Tidak ada bab yang cocok dengan pencarian.</div>';
  }

  /* ---------- sampul ---------- */
  function renderCover() {
    currentIdx = -1;
    var lastId = getLast();
    var lastIdx = idxByPage(lastId);
    var lastE = lastIdx > -1 ? GUIDE[lastIdx] : null;
    scrollEl.innerHTML =
      '<div class="gsg-cover"><div class="gsg-cv-frame">' +
        '<div class="gsg-cv-ico">📖</div>' +
        '<div class="gsg-cv-eyebrow">GURU SMART AI PRO</div>' +
        '<h1>Buku Panduan</h1>' +
        '<div class="gsg-cv-sub">Panduan lengkap seluruh panel aplikasi<br/>Sistem Manajemen Sekolah</div>' +
        '<div class="gsg-cv-ed">Edisi 2026 · ' + GUIDE.length + ' Bab · ' + (CATS.length - 1) + ' Bagian</div>' +
        (lastE ? '<button type="button" class="gsg-cv-continue" data-i="' + lastIdx + '">🔖 Lanjutkan membaca: ' + esc(lastE.title) + '</button>' : '') +
        '<button type="button" class="gsg-cv-start" data-i="0">Mulai Membaca →</button>' +
        '<div class="gsg-cv-foot">Gunakan ⬅ ➡ untuk berpindah bab</div>' +
      '</div></div>';
    navEl.innerHTML = "";
    renderToc();
  }

  /* ---------- halaman bab ---------- */
  function openChapter(i, animate) {
    if (i < 0 || i >= GUIDE.length) return;
    var e = GUIDE[i];
    currentIdx = i;
    markRead(e.id);
    var steps = e.steps.map(function (s, k) {
      return '<li><span class="gsg-snum">' + (k + 1) + '</span><div>' + s + '</div></li>';
    }).join("");
    var tips = e.tips.map(function (t) { return '<li><span>💡</span><div>' + t + '</div></li>'; }).join("");
    var canOpen = String(e.id).indexOf("gs_") !== 0;
    scrollEl.innerHTML =
      '<article class="gsg-paper' + (animate === false ? '' : ' gsg-anim') + '">' +
        '<div class="gsg-chap-head">' +
          '<div class="gsg-chap-ico">' + e.icon + '</div>' +
          '<div class="gsg-chap-meta"><span class="gsg-chap-part">' + esc(catLabel(e.cat)) + '</span><span class="gsg-chap-num">BAB ' + (i + 1) + '</span></div>' +
          '<h2>' + esc(e.title) + '</h2>' +
          '<div class="gsg-chap-for">Untuk: ' + esc(e.for) + '</div>' +
        '</div>' +
        '<p class="gsg-chap-desc">' + e.desc + '</p>' +
        '<div class="gsg-sec">Cara Menggunakan</div>' +
        '<ol class="gsg-steps">' + steps + '</ol>' +
        (tips ? '<div class="gsg-sec">Tips &amp; Trik</div><ul class="gsg-tips">' + tips + '</ul>' : '') +
        '<div class="gsg-chap-acts">' +
          (canOpen ? '<button type="button" class="gsg-a gsg-a-open" data-nav="' + e.id + '">🚀 Buka Panel Ini</button>' : '') +
          '<button type="button" class="gsg-a gsg-a-fb" data-fb="' + e.id + '">💬 Masih bingung? Kirim saran</button>' +
        '</div>' +
      '</article>';
    renderNav();
    renderToc();
    scrollEl.scrollTop = 0;
  }

  function renderNav() {
    var total = GUIDE.length;
    var pct = Math.round(((currentIdx + 1) / total) * 100);
    var prev = currentIdx > 0 ? currentIdx - 1 : -1;
    var next = currentIdx < total - 1 ? currentIdx + 1 : -1;
    navEl.innerHTML =
      '<div class="gsg-navbar"><i style="width:' + pct + '%"></i></div>' +
      '<div class="gsg-navrow">' +
        '<button type="button" class="gsg-navbtn"' + (prev < 0 ? ' disabled' : '') + ' data-go="' + prev + '">‹ Sebelumnya</button>' +
        '<span class="gsg-navpos">Bab ' + (currentIdx + 1) + ' dari ' + total + ' · ' + pct + '%</span>' +
        '<button type="button" class="gsg-navbtn"' + (next < 0 ? ' disabled' : '') + ' data-go="' + next + '">Berikutnya ›</button>' +
      '</div>';
  }

  /* ---------- hasil pencarian ---------- */
  function renderSearch() {
    var hits = [];
    GUIDE.forEach(function (e, i) { if (matchChapter(e, query)) hits.push({ e: e, i: i }); });
    var html = '<div class="gsg-sr-head">Hasil pencarian "' + esc(query) + '" · ' + hits.length + ' bab</div>';
    if (!hits.length) {
      html += '<div class="gsg-srempty">Tidak ada bab yang cocok.<br/>Coba kata kunci lain, mis. "siswa", "cetak", "AI".</div>';
    } else {
      html += '<div class="gsg-sr">' + hits.map(function (h) {
        return '<button type="button" class="gsg-sritem" data-i="' + h.i + '">' +
          '<span class="gsg-sric">' + h.e.icon + '</span>' +
          '<span style="flex:1;min-width:0"><b>' + esc(h.e.title) + '</b><small>' + esc(h.e.desc) + '</small></span>' +
          '<span class="gsg-srnum">BAB ' + (h.i + 1) + '</span>' +
        '</button>';
      }).join("") + '</div>';
    }
    scrollEl.innerHTML = html;
    navEl.innerHTML = "";
  }

  /* ---------- buka / tutup ---------- */
  function open(pageId) {
    ensureOverlay();
    var idx = pageId ? idxByPage(pageId) : -1;
    try { localStorage.setItem("gs_guide_opened_v1", "1"); } catch (e) {}
    hideNewBadges();
    qEl.value = ""; query = "";
    if (idx > -1) openChapter(idx, false);
    else renderCover();
    overlay.querySelector("#gsgBook").classList.remove("gsg-toc-open");
    overlay.classList.remove("gsg-hide");
    requestAnimationFrame(function () { overlay.classList.add("gsg-in"); });
  }

  function close() {
    if (!overlay) return;
    overlay.classList.remove("gsg-in");
    setTimeout(function () { overlay.classList.add("gsg-hide"); }, 210);
  }

  function hideNewBadges() {
    var b = document.getElementById("gsgHeadNew");
    if (b) b.remove();
  }

  /* ---------- tombol ikon di header (di samping Pengumuman) ---------- */
  function mountHeaderBtn() {
    ensureStyles();
    var header = document.querySelector('#appScreen main header');
    if (!header || document.getElementById("gsgHeadBtn")) return;
    var themeBtn = header.querySelector('button[onclick*="toggleDarkMode"]') || document.querySelector('button[onclick*="toggleDarkMode"]');
    var tools = themeBtn && themeBtn.parentNode;
    if (!tools) tools = header.lastElementChild;
    if (!tools) return;
    var b = document.createElement("button");
    b.type = "button"; b.id = "gsgHeadBtn";
    b.title = "Buku Panduan";
    b.setAttribute("aria-label", "Buka Buku Panduan");
    b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>';
    var opened = false;
    try { opened = !!localStorage.getItem("gs_guide_opened_v1"); } catch (e) {}
    if (!opened) b.innerHTML += '<span class="gsg-new" id="gsgHeadNew">•</span>';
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
  window.GSPanduanBuka = open;
  window.GSPanduanTutup = close;
  window.__GS_GUIDE_DATA__ = GUIDE;
})();
