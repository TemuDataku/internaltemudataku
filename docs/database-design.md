# Rancangan data konseptual

## Implementasi lokal

Skema dan migrasi berada di apps/api/prisma. Member menggunakan UUID Operation tanpa sandi. Jabatan dan divisi yang ditampilkan berasal dari Operation dan disegarkan saat autentikasi. Kolom opsional profilePosition dan profileDivision menyimpan label tersebut. Kolom position dan division mempertahankan pemetaan sebelumnya untuk evaluasi akses materi dan cakupan editor. Permission dan batch dikelola di Knowledge. Grant unik per anggota dan Course. Hak lintas divisi diberikan untuk satu Course.

Migrasi 202612250002_management_paths menambahkan dua Course kosong untuk divisi Management dan jabatan CEO. Pasangan kategori dan judul yang sudah ada dilewati. Tidak ada perubahan skema, akun, atau progres. Nama role kustom tidak dipakai untuk memberi akses otomatis ke Management. Hak Super Admin atau persetujuan per jalur tetap diperlukan.

Course menyimpan path, kelas atau SOP. Lesson diurutkan dalam Course. Asset menyimpan satu file privat hingga 16 MiB per Lesson. Revision merekam judul dan teks SOP, tanpa salinan file atau tautan sebelumnya. Progress hanya dihitung bila versi cocok.

Assignment unik per Course dan nama batch. Tenggat berakhir pukul 23.59.59,999 WIB, disimpan sebagai timestamptz(3). Submission unik per peserta dan Assignment. Peserta dapat memperbarui tautan sampai dinilai atau tenggat lewat. Penilai tidak boleh menilai kiriman sendiri.

## Badge dan Achievement

Migrasi `202612250004_badge_catalog` menambahkan `BadgeDefinition`. Setiap definisi memiliki kode tetap (PK), nama unik, deskripsi, ikon dari katalog, aturan, target, jalur opsional (`courseId` mengacu ke `Course.id`), status aktif dan versi untuk mendeteksi konflik saat menyimpan. Batasan SQL `badge_rule` memeriksa kombinasi aturan, target dan jalur. Hanya Super Admin Knowledge yang dapat mengatur definisi.

| Aturan | Jalur dan target | Pengaturan awal |
| --- | --- | --- |
| PATH | Jalur wajib. Semua materi versi terbaru selesai. Target kosong atau nilai proyek pada jalur itu 1–100 | 11 role minimal 75, 6 divisi dan Mengenal TemuDataku tanpa ambang nilai |
| SCORE | Tanpa jalur, nilai proyek terbaik 1–100 | Outstanding Project 90 |
| ONTIME | Tanpa jalur, jumlah pengumpulan paling lambat saat tenggat 1–999 | On-Time Achiever 5 |
| CLASSES | Tanpa jalur, jumlah kelas internal selesai 1–999 | Continuous Learner 5 |

`Badge` dari migrasi `202612250003_member_badge` menyimpan kunci gabungan memberId dan code yang mengacu ke Member.id dan BadgeDefinition.code. earnedAt bertipe timestamptz(3), bernilai awal CURRENT_TIMESTAMP dan ditampilkan dalam WIB. Enam kode lama dipertahankan. Penonaktifan, revisi materi dan perubahan target tidak mencabut perolehan. Nama dan ikon mengikuti katalog terkini. Jika sudah ada penerima, jenis aturan dan jalur dikunci.

API mengevaluasi progres pribadi lintas batch saat materi selesai, proyek dikumpulkan atau dinilai, serta ketika definisi aktif disimpan. Jalur kosong dan SOP tidak dihitung sebagai jalur tuntas. C-Level dikecualikan dari pemberian baru berdasarkan profilePosition atau position jika profil kosong. Jalur C-Level tidak dapat dipilih. Izin Super Admin tetap independen.

Setelah build dan migrasi, jalankan `npm run badges:backfill` di apps/api untuk memeriksa progres lama. Proses dapat diulang. Tanggal untuk perolehan yang baru tercatat mengikuti waktu pencatatan pertama.

## Target produk

| Kelompok | Hubungan dan aturan |
| --- | --- |
| Identitas | ID Operation stabil, pemetaan posisi ke divisi, penugasan izin Knowledge dan cakupan editor |
| Path | Path umum, divisi atau posisi memiliki urutan materi berversi dan prasyarat tanpa siklus |
| Kelas | Kelas internal memiliki rekaman, bahan ajar dan proyek. Materi eksternal mereferensikan penyedia dan tautan |
| SOP | Dokumen memiliki riwayat versi dan satu versi berlaku. Versi yang sudah diterbitkan dipertahankan |
| Batch | Batch memiliki tanggal mulai, peserta, versi path dan daftar penugasan. Setiap penugasan memiliki tenggat wajib |
| Progres | Satu catatan per peserta, batch dan tahap. Jumlah tahap wajib yang tuntas dibagi total tahap wajib menjadi persentase. Badge diberikan satu kali per pencapaian |
| Penilaian | Pengumpulan memuat peserta, penugasan, versi hasil dan waktu. Penilaian merujuk hasil tertentu, penilai, nilai dan umpan balik |
| Akses | Satu permintaan aktif per peserta dan path. Transaksi keputusan menyimpan jejak audit dan hak yang dihasilkan secara konsisten |

Perubahan templat hanya berlaku untuk batch yang memilih versi tersebut. Jadwal dapat disalin dengan offset hari kalender dan diubah per batch. Perubahan tenggat dicatat.
