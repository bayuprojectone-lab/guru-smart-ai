# GURU SMART AI - Drive Restore Fix v43

Perbaikan utama berada di `src/index.js` pada `driveRestore()`.

Bug v40 yang diperbaiki: setelah menemukan subfolder tabel di Google Drive, fungsi restore mengembalikan response terlalu dini sebelum membaca file JSON di dalam folder tersebut.

v43 juga:
- mencari folder `Backup Database` aktual di bawah root jika metadata D1 tidak lengkap;
- membaca subfolder tabel aktual di dalam `Backup Database`;
- tetap menggunakan `folders_json` jika tersedia;
- membaca file JSON di dalam folder tabel;
- tidak menghapus atau memindahkan file Google Drive;
- tidak menulis ke Supabase sebelum frontend menerima dan memvalidasi data backup.
