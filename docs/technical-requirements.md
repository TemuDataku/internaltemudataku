# Kebutuhan teknis Knowledge

## Backend lokal

Halaman / menggunakan sesi Operation. Next.js meneruskan permintaan /api/knowledge ke NestJS di loopback port 3210. API memeriksa sesi Operation, membatasi permintaan melalui Redis dan memeriksa otorisasi sumber daya. Redis bukan penyeimbang beban. Belum ada konfigurasi distribusi trafik.

Dari apps/api, siapkan .env lokal yang diabaikan Git dengan DB_PASSWORD acak berbentuk heksadesimal, DATABASE_URL=postgresql://postgres:<DB_PASSWORD>@127.0.0.1:55439/knowledge dan REDIS_URL=redis://127.0.0.1:56379. Gunakan nilai sandi yang sama untuk koneksi dan volume saat pertama dibuat.

```powershell
docker compose -f compose.local.yml up -d
npm ci
npm run migrate
npm run build
npm test
npm start
```

Jalankan web di terminal terpisah. Tes integrasi menggunakan skema PostgreSQL sementara dan identitas simulasi, tanpa memanggil Operation. Mode TEST_NEXT=1 menguji proxy saat frontend dev aktif dan port API kosong. Jangan menjalankan mode ini pada layanan bersama.

Super Admin Operation otomatis mengelola Knowledge. Semua peran masuk ke Beranda. Pengaturan → Pengguna & akses mengatur izin lokal, permintaan akses dan batch anggota. Pengaturan → Kelola materi membuka penyuntingan jalur, kelas, SOP dan penilaian. Editor membuka Kelola materi dari menu utama. Editor hanya mengelola divisi sendiri. ERD tersedia bagi FULLSTACK_DEVELOPER dari Operation dan Super Admin Knowledge, termasuk SUPER_ADMIN Operation. Video besar menggunakan tautan HTTPS dengan izin berbagi diatur di penyedia.

## Port production

Web Knowledge tetap pada port 3100 di belakang Nginx. API Knowledge menggunakan port loopback 3220 di production. Port 3210 di VPS dipakai WAHA Sales Operation dan dipertahankan. Periksa ketersediaan 3220 sebelum start. Jika perlu port lain, samakan PORT pada API dengan KNOWLEDGE_API_PORT pada web. Mode development tetap memakai 3210 secara default. PostgreSQL dan Redis untuk Knowledge harus dikonfigurasi terpisah.

Perubahan production diterapkan setelah review pull request dan verifikasi backup serta layanan. Pengujian atau penggabungan branch tidak menjalankan deploy.

## Profil Operation

Knowledge menyegarkan label Jabatan dan Divisi dari Operation saat API memeriksa sesi pengguna. Kolom kosong memakai pemetaan lama jika tersedia. Label membantu memilih learning path yang sudah bisa dibuka. Izin materi dan ERD tetap diperiksa terpisah. Migrasi Knowledge 202612250001 menambah dua kolom profil opsional sebelum API baru dijalankan.

Migrasi 202612250002 menambahkan jalur Management dan CEO yang belum berisi materi. Kartu pribadi ditentukan oleh profil dan akses baca. Role kustom yang kebetulan bernama CEO tidak memberi akses ke Management.

## Frontend saat ini

Jalankan `npm ci` lalu `npm run dev -- --hostname 127.0.0.1 --port 3100` di frontend/internaltemudataku. Gunakan akun Operation untuk membuka Knowledge. Materi dan izin diambil dari API Knowledge setelah autentikasi.

## Target setelah persetujuan

- [Arsitektur](architecture.md) mengikuti pola Next.js, NestJS, Prisma, PostgreSQL serta Redis dan BullMQ di CRM. Gunakan TypeScript untuk web, API dan pekerjaan latar.
- [Model data](database-design.md) memisahkan versi materi, pelaksanaan per batch dan hasil peserta.
- [Hak akses](access-control.md) menggunakan identitas serta posisi Operation. API memeriksa izin pada setiap sumber daya, termasuk dokumen, rekaman, hasil pencarian dan agregat.
- [Panduan visual](design-system.md) berlaku untuk frontend pembelajaran.
- Semua tanggal bisnis memakai Asia/Jakarta. Waktu kejadian disimpan sebagai timestamptz(3). Tanggal kalender memakai date. Pertahankan waktu absolut yang sudah menyertakan offset.
- Pengujian integrasi mencakup akun nonaktif, perubahan posisi, permintaan ganda, dua admin memutuskan bersamaan, perubahan versi SOP, tenggat antarbatch, pengiriman ulang, perubahan nilai dan pembatasan data Sagara.
- Sebelum menggantikan Google Classroom, lakukan uji coba satu batch dari penerbitan materi hingga pengecekan nilai oleh peserta. Pastikan izin Drive teruji menggunakan akun peserta dan penilai.
