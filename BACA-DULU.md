# Situs Citra Akademik

Isi situs ada di `data/`. Hasil jadinya ada di `situs/`, dan folder itulah yang diunggah ke hosting.

1. Isi `data/situs.json`: `url`, `email`, `whatsapp`, alamat, jam layanan, media sosial, dan `tim` (contoh: `{ "nama": "...", "peran": { "id": "Editor", "en": "Editor" } }`).
2. Ganti isi `data/jurnal.json` dan `data/buku.json`. Hapus baris `"contoh": true` pada data asli supaya label "Contoh" hilang. Isi `url` dengan alamat OJS atau halaman buku.
3. Tambah tulisan di `data/artikel.json`.
4. Jalankan `node build.mjs`, lalu `python3 -m http.server 8000 --bind 127.0.0.1 --directory situs`, dan buka http://localhost:8000. Membuka berkasnya langsung dari Finder tidak bisa, karena alamatnya tanpa `.html`.

Pilihan `pola` sampul: `busur`, `gelombang`, `batang`, `titik`, `simpul`. Warna bebas lewat `warna`.

Jangan mengedit `situs/` langsung. Isinya dibuat ulang setiap kali `build.mjs` dijalankan. Tampilan diatur di `aset/gaya.css`.

# OJS (pengiriman naskah dan review)

- Menyalakan: klik dua kali `ojs/mulai-ojs.command`, lalu buka http://localhost:8080. Tekan Ctrl+C di jendela itu untuk berhenti.
- Username dan password admin ada di `ojs/AKSES-RAHASIA.txt`. Jangan bagikan atau unggah berkas ini.
- Naskah tersimpan di `ojs/berkas/`, database di `ojs/db/`. Cadangkan keduanya saat OJS mati.
- Email belum dikirim, hanya dicatat. Untuk mengirim sungguhan, isi bagian `[email]` di `ojs/aplikasi/config.inc.php` dengan data SMTP.
- Klik jurnal di website langsung membuka jurnal itu di OJS. Alamatnya gabungan `ojs` di `data/situs.json` dan `slug` jurnal, jadi `slug` harus sama dengan path jurnal di OJS.
- Jurnal di OJS lain: isi `url` jurnal itu di `data/jurnal.json` (butuh OJS 3.4 ke atas).
- Setelah OJS tayang, ganti `ojs` di `data/situs.json` dengan alamat aslinya, misalnya `https://jurnal.domain.id/index.php`, lalu jalankan `node build.mjs`.

# Website online (Vercel)

Alamatnya https://citra-akademik.vercel.app, proyek `citra-akademik` di Vercel. Pengaturan build ada di `vercel.json`. Setelah proyek itu tersambung ke repo GitHub (Settings > Git di Vercel), setiap push ke `main` menerbitkan ulang website secara otomatis. Selama `ojs` masih `localhost`, klik jurnal di sana membuka halaman info. Selama masih ada data `"contoh": true`, situs diberi tanda `noindex` supaya tidak masuk Google.
