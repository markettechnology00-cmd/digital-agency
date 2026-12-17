DIGITAL AGENCY — COMPLETE WEBSITE PACKAGE
=========================================

ISI PAKET
- index.html          Halaman utama website
- admin.html          Panel pengelolaan konten lokal
- assets/styles.css   Seluruh desain dan responsive layout
- assets/app.js       Interaksi website, keranjang, detail, checkout WhatsApp
- assets/admin.js     Pengelolaan katalog dan ulasan

CARA MEMASANG DI PROYEK VS CODE
1. Ekstrak ZIP ini.
2. Salin index.html dan admin.html ke folder utama proyek digital-agency.
3. Salin folder assets ke folder utama proyek digital-agency.
4. Saat diminta, pilih Replace untuk file index.html yang baru. index-backup.html tidak perlu disentuh.
5. Pastikan struktur menjadi:
   digital-agency/
   |-- index.html
   |-- admin.html
   |-- index-backup.html
   |-- assets/
       |-- styles.css
       |-- app.js
       |-- admin.js
6. Buka index.html di Chrome untuk melihat website.
7. Untuk GitHub Pages, unggah semua file dan folder dengan struktur yang sama ke root repository, lalu tunggu deployment selesai.

FITUR YANG SUDAH DIBUAT (TANPA PEMBAYARAN ONLINE)
- Desain responsif desktop, tablet, dan ponsel.
- Navigasi mobile, animasi reveal, marquee, dan tombol WhatsApp.
- Katalog produk digital dengan detail produk.
- Detail layanan.
- Keranjang dengan jumlah barang, hapus item, dan subtotal.
- Checkout request yang mengirim ringkasan pesanan ke WhatsApp.
- Form konsultasi/custom order ke WhatsApp.
- FAQ interaktif.
- Bagian ulasan pelanggan yang hanya menampilkan ulasan yang dimasukkan melalui admin.
- Admin lokal untuk mengubah produk, layanan, dan ulasan.
- Export/import backup konten JSON.

PENTING TENTANG ADMIN
Panel admin ini menggunakan localStorage di browser. Artinya perubahan hanya tersimpan pada browser/perangkat yang digunakan. Panel ini TIDAK memiliki login aman, database online, atau sinkronisasi lintas perangkat. Jangan anggap ini sebagai admin publik yang aman. Jika website perlu dikelola dari mana saja atau beberapa perangkat, diperlukan backend/database dan autentikasi yang benar.

PENTING TENTANG PEMESANAN
Website belum memproses pembayaran. Checkout hanya menyiapkan rincian pesanan lalu membuka WhatsApp. Nomor WhatsApp yang ditanam pada aset: 6285788847367. Ubah nomor di assets/app.js jika nomor penerima ingin diganti.

PENTING TENTANG KONTEN
Contoh visual pada bagian eksplorasi adalah referensi visual/konsep, bukan klaim proyek klien. Bagian ulasan sengaja kosong sampai ada ulasan pelanggan asli dan izin untuk mempublikasikannya.

KONEKSI INTERNET
Google Fonts dan beberapa gambar portofolio menggunakan sumber eksternal, sehingga koneksi internet diperlukan agar aset eksternal tampil. Jika gambar tidak tersedia, warna latar tetap tampil.
