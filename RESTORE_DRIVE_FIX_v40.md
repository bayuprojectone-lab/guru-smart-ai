PERBAIKAN PEMULIHAN GOOGLE DRIVE v40

Perubahan:
- OAuth reconnect mempertahankan metadata folder tabel yang sudah tersimpan di D1.
- Endpoint restore dapat menemukan ulang folder tabel di dalam folder kategori Drive jika folders_json sebelumnya tertimpa dan hanya berisi kategori.
- Restore awal mengembalikan daftar tabel yang ditemukan, lalu frontend mengambil isi setiap tabel secara terpisah agar batas subrequest tetap terkendali.

Deploy: perbarui src/index.js dan index.html (serta public/index.html bila deployment memakai folder public). Jangan hapus backup lama di Google Drive.

Catatan: fitur ini mengasumsikan backup tabel berada di subfolder kategori yang dibuat oleh aplikasi GURU SMART AI. File lampiran menggunakan mekanisme storage terpisah.
