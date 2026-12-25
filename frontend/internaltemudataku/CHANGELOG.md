# Changelog

## Belum dirilis — Login Operation tanpa mode demo

Halaman masuk mengarahkan pengguna ke akun Operation. Rute demo, pemilih peran, katalog fiktif dan media demo dikeluarkan dari aplikasi. Pembaca materi menggunakan tautan dan berkas dari API. Data pengguna, izin dan migrasi tidak berubah.

Build web, lint fitur dan rute aplikasi, pemeriksaan tipe API dan tes integrasi lulus. Pemeriksaan HTTP lokal memastikan halaman masuk terbuka dan rute demo lama mengembalikan 404.

## Belum dirilis — ERD di jalur Web Development

Tautan ERD dipindahkan dari daftar umum ke detail jalur divisi Web Development agar diagram dapat dibuka sebagai referensi tanpa memengaruhi progres. Full Stack Developer dari Operation dan Super Admin Knowledge dapat membuka diagram serta dokumentasi tabel. API Knowledge memeriksa izin efektif untuk setiap permintaan. Jalankan pembaruan API sebelum web karena halaman ERD membutuhkan GET /access/erd. Tidak perlu migrasi database.

Build API dan web serta lint berkas terkait lulus. Pengujian integrasi lokal mencakup halaman /erd, kedua API data, persetujuan lintas divisi, pengangkatan dan pencabutan admin lokal. Uji visual browser belum tersedia. Build web masih memperingatkan penelusuran berkas dinamis di load-docs.ts.

## Belum dirilis — Katalog badge per role dan divisi

Setiap jalur non-C-Level memiliki badge yang dapat diatur dari Pengaturan → Kelola Badge. Super Admin dapat menambah, mencari, mengubah dan menonaktifkan badge. Sebanyak 15 ikon baru melengkapi 6 ikon awal di public/learning/badges. Akun C-Level tetap dapat belajar dan mengakses riwayat, tanpa menerima badge baru. Izin mengelola badge mengikuti hak Super Admin Knowledge.

Terapkan migrasi 202612250004_badge_catalog sebelum menjalankan API baru. Jalankan npm run badges:backfill dari apps/api setelah build dan migrasi. Perubahan ini mempertahankan kode perolehan sebelumnya dan tidak mengubah Operation.

Build API dan web, lint platform dan tes integrasi lokal lulus. Uji browser simulasi mencakup Beranda CEO, filter role dan divisi, pratinjau, simpan dan batal. Build web masih memperingatkan penelusuran berkas ERD.

<details>
<summary>Prompt ikon role dan divisi dengan imagegen bawaan</summary>

Create a transparent sprite sheet matching the single badge reference exactly in style, gold rim, hexagonal, chunky glossy 3D enamel, two ribbons, glints. Replace feather and center color on each. 3 rows x 3 columns, 9 different badges on a SQUARE canvas. Row one: color palette and brush on violet, movie clapperboard on crimson, rising bar chart with arrow on blue. Row two: pink heart in white chat bubble on coral, silhouette of person in magnifying glass on turquoise, coding angle brackets with slash on indigo. Row three: white mouse pointer with tiny anchor points on cyan, rolled diploma with red tie on purple, two people with a chat bubble on emerald. Equal sized square cells, centered with 12% transparent empty padding all around each badge. Evenly spaced regular grid, no cropping. No letters, labels, text, ground, shadows outside, gridlines or background.

Create a transparent sprite sheet matching the single badge reference exactly in style, gold rim, hexagonal, chunky glossy 3D enamel, two ribbons, glints. Replace feather and center color on each. 2 rows x 3 columns, 6 different badges on a LANDSCAPE 3:2 canvas. Row one: studio camera with flash on violet, three people on teal, open silver laptop on deep blue. Row two: round laboratory flask with green potion on indigo, white customer service headset on blue, gold compass with red needle on navy. Equal sized square cells, centered with 12% transparent empty padding all around each badge. Evenly spaced regular grid, no cropping. No letters, labels, text, ground, shadows outside, gridlines or background.

</details>

## Belum dirilis — Badge dan Achievement

Beranda menampilkan sampai tiga badge terbaru. Achievement memuat progres enam badge, tanggal perolehan, jalur dan kelas tuntas serta proyek pribadi lintas batch. Pengaturan mengurutkan permintaan akses dari yang terbaru dan membedakan tindakan setujui dan tolak. Sebelum menjalankan API baru, terapkan migrasi 202612250003_member_badge. Setelah build dan migrasi, jalankan npm run badges:backfill di apps/api untuk progres lama.

Build API dan web, ESLint modul platform serta tes integrasi lokal lulus. Uji browser mencakup login CEO dengan hak Super Admin, Beranda, enam ikon dan daftar permintaan. Peringatan penelusuran berkas ERD masih muncul saat build.

<details>
<summary>Prompt ikon dengan imagegen bawaan</summary>

Buat sprite sheet transparan 1536x1024 untuk UI Knowledge TemuDataku, tepat 6 ikon badge prestasi 3D premium, grid 3 kolom x 2 baris tanpa garis pembatas. Setiap medali utuh terpusat di kotak 512x512 sendiri, diameter total 390px, ukuran visual sama, ruang kosong transparan antarikon. Tampak depan, medali heksagon membulat berlapis dengan pinggir emas tebal mengilap, bevel enamel yang lembut, ikon timbul besar di tengah, dua pita pendek di bawah, dua kilau kecil. Bentuk sederhana tebal terbaca pada 64px, aksen biru navy dan hijau zamrud. Urutan kiri ke kanan baris atas: 1 roket putih hijau dengan api jingga di medali hijau, 2 pena bulu putih dengan ujung emas di medali biru, 3 buku putih terbuka dengan bohlam menyala di medali ungu. Baris bawah: 4 piala emas dengan bintang di medali oranye, 5 stopwatch putih emas dengan tanda centang di medali teal, 6 topi wisuda navy di atas tumpukan buku di medali biru langit. Tanpa huruf, angka, logo, teks, bayangan lantai atau latar.

Ekspor WebP di public/learning/badges/ mengikuti urutan starter, writer, designer, outstanding, ontime dan continuous.

</details>

## Belum dirilis — Navigasi materi dan dialog akses

Untuk menyelaraskan tindakan di Knowledge, dialog akses menampilkan dua aksi teks sejajar. Batal dan Keluar berwarna merah. Navigasi kembali memakai ikon chevron kiri dan menyebut tujuan. Dito di login dan Beranda memiliki warna kulit yang lebih cerah. Tidak ada perubahan API, data atau izin.

ESLint pada kedua komponen dan build Next.js lulus. Turbopack memberi peringatan tentang cakupan berkas ERD di load-docs.ts. Pengujian lokal mencakup pembatalan permintaan dari akun Learning Designer, navigasi kembali, warna Keluar, serta ilustrasi login dan Beranda.

<details>
<summary>Prompt ilustrasi Dito dengan imagegen bawaan</summary>

Cerahkan hanya warna kulit Dito di wajah, telinga, leher dan kedua tangan menjadi sawo matang terang bernuansa persik hangat (#ffbf91 pada bagian tengah wajah). Pertahankan bayangan 3D, karakter balok, pose, ekspresi, jari, rambut, kostum, buku dan bingkai persis seperti referensi. Latar transparan bersih, tanpa objek atau teks tambahan.

Tambahan untuk masing-masing pose

- `public/brand/dito.webp` — Potret seluruh badan, melambai.
- `public/learning/dito-belajar.webp` — Lanskap 3:2, potongan pinggang sampai batas bawah, mengedip dan menunjuk kiri.

</details>

## Belum dirilis — Konfirmasi akses

Klik kartu terkunci membuka dialog. Hanya Kirim permintaan yang mengajukan akses ke Super Admin.

## Belum dirilis — Istilah di Beranda

Knowledge menyapa pengguna dengan “kamu”. Beranda memakai label Role, Target Tugas dan Badge agar istilahnya konsisten. Perubahan ini hanya menyentuh teks dan definisi di PRD.

## Belum dirilis — Beranda untuk semua peran

Agar pengelola juga dapat belajar, pengguna yang masuk ke Knowledge membuka Beranda dengan jalur pribadi, progres dan proyek sesuai batch. Pengaturan khusus Super Admin memisahkan materi dan pengguna dari tampilan belajar. Editor mengakses Kelola materi sesuai izin divisi. Migrasi lokal 202612250002 menambahkan jalur Management dan CEO tanpa materi. Hak akses Operation tidak berubah. Tes integrasi mencakup progres pribadi Super Admin dan penolakan akses untuk role kustom bernama CEO. Verifikasi Chrome mencakup Beranda, Internal Class, Pengaturan dan formulir materi.

## Belum dirilis — Dito di Knowledge

Dito melambai di halaman login dan menunjuk ke arah materi di banner Beranda. Kedua pose memakai aset terpisah. Latar Beranda memakai gradasi hijau agar ornamen tidak menutupi tangan Dito. Teks login menjelaskan kegiatan belajar. Tidak ada perubahan sesi, izin, atau database. Lint terarah dan build web berhasil. Tampilan diperiksa di Chrome pada lebar desktop dan layar sempit. Turbopack masih memperingatkan bahwa pembacaan dokumen ERD di load-docs.ts dapat menyertakan seluruh proyek dalam hasil build.

## Belum dirilis — Port API Knowledge

API production memakai loopback 3220 untuk menjaga port WAHA Sales di 3210. Web memakai alamat publik Knowledge untuk memverifikasi tindakan pengguna melalui HTTPS. Build dan tes integrasi dilakukan lokal.

## Belum dirilis — Profil Operation

Knowledge membaca Jabatan dan Divisi untuk label profil, daftar pengguna, dan kecocokan learning path. Profil kosong tetap memakai pemetaan lama. Migrasi 202612250001_operation_profile_labels hanya menambah dua kolom opsional di Knowledge. Izin materi, peran dan proyek tetap memakai aturan sebelumnya. Verifikasi dengan build dan akun simulasi.

## Belum dirilis — Backend pembelajaran lokal

Agar materi, izin dan progres bertahan setelah halaman dimuat ulang, halaman utama menggunakan API NestJS, PostgreSQL dan Redis. Akses diagram dibatasi ke developer. Pengujian mencakup build web dan API, lint terarah serta tes integrasi dengan identitas simulasi. Lingkungan lokal membutuhkan migrasi dan dua layanan Docker. Belum ada perubahan produksi.

## Belum dirilis — Login Knowledge

Diagram dan dokumentasi internal sebelumnya terbuka tanpa login. Halaman / dan /erd
serta API /api/erd-data dan /api/table-docs kini memeriksa sesi melalui Operation.
Semua akun Operation yang lolos autentikasi dapat mengakses Knowledge. Tombol
Keluar menghapus cookie lokal Knowledge.

Server Knowledge membutuhkan akses HTTPS ke operation.temudataku.com/api/auth/login
dan /api/auth/me. Gunakan HTTPS untuk cookie produksi dan teruskan host asli
melalui proxy untuk Server Actions. Tidak perlu migrasi database.

Build produksi berhasil. Uji HTTP lokal dengan respons Operation simulasi mencakup
login gagal dan berhasil di kedua halaman, akses API tanpa sesi, sesi ditolak,
sesi valid dan kegagalan verifikasi. Lint melaporkan empat penggunaan any
di erd-engine.ts dan satu peringatan di ErdViewer.tsx yang sudah ada sebelumnya.
