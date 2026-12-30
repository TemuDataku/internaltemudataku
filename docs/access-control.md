# Rancangan hak akses

| Peran atau konteks | Cakupan |
| --- | --- |
| Peserta | Materi umum, divisinya, path yang disetujui, proyek dan nilai sendiri |
| Editor atau lead yang ditunjuk | Kelola materi sesuai penugasan. Penilaian mengikuti penugasan penilai |
| Super Admin Knowledge | Kelola konten, cakupan editor, hak pengguna, batch, permintaan lintas divisi dan monitoring |
| Manajemen | Laporan peserta dalam cakupan yang diberikan |
| Full Stack Developer atau Super Admin Knowledge | ERD TemuDataku dan dokumentasi tabel di Learning Path divisi Web Development |

Hak ERD mengikuti role FULLSTACK_DEVELOPER dari Operation atau izin ADMIN efektif di Knowledge (termasuk SUPER_ADMIN Operation). Label jabatan, keanggotaan divisi, hak editor dan persetujuan belajar tidak memberikan hak ERD.

Posisi dan perubahan posisi hanya berasal dari Operation. Kaitkan role bawaan dan role kustom dengan pemetaan posisi yang disetujui. Penetapan editor dan Super Admin Knowledge dipisahkan dari posisi pekerjaan. Cegah pencabutan Super Admin terakhir.

Permintaan lintas divisi diawali status Menunggu. Super Admin memilih Disetujui atau Ditolak dan keputusan dicatat bersama identitas serta waktu. Hanya permintaan disetujui yang memberi akses baca pada path tujuan. Setelah penolakan peserta dapat mengajukan kembali. Periksa hak di server untuk tautan langsung maupun pencarian. Saat akun dinonaktifkan, hentikan akses. Saat posisi berganti, hitung ulang akses divisi dan tinjau izin khusus.
