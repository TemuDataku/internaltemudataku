# Knowledge TemuDataku

Draf untuk peninjauan desain · 24 Desember 2026

## Tujuan dan tahap

Karyawan dan peserta magang memiliki satu tempat untuk onboarding, mempelajari pekerjaan, mengakses SOP, dan mengumpulkan proyek. Lead dan manajemen bisa melihat kemajuan dan menilai output. Knowledge mengambil alih bagian Google Classroom yang dipakai tim untuk membagikan materi, mengatur tenggat, menerima tugas, serta memberi nilai dan umpan balik. Penyedia kelas eksternal tetap menyediakan konten mereka.

Setelah login, Beranda, Learning Path, Internal Class, Proyek Saya dan SOP & Panduan tersedia untuk setiap peran. Super Admin memperoleh menu Pengaturan untuk mengelola materi, penilaian, pengguna dan permintaan akses. Editor memperoleh menu Kelola materi sesuai cakupannya.

## Struktur belajar

Beranda memuat materi berikutnya, progres tiga tingkat, proyek yang mendekati tenggat dan badge. Peserta dapat melanjutkan tahap yang sedang dipelajari.

1. Umum untuk seluruh tim. Pengenalan brand, domain bisnis dan produk TemuDataku. Kurasi product knowledge dari Google Docs bersama pemilik materi sebelum publikasi.
2. Divisi adalah unit kerja yang menaungi satu atau beberapa role untuk menjalankan fungsi bersama. Learning Path Divisi mencakup tujuan tim, proses kerja bersama dan koordinasi antar-role.
3. Role menjelaskan tanggung jawab, keterampilan dan hasil kerja yang diharapkan dari satu jabatan. Peserta melihat jalur yang dapat diakses dalam divisinya, dengan jalur role sendiri diutamakan.

| Divisi | Posisi dari Operation |
| --- | --- |
| Management | CEO |
| Creative Media | Graphic Designer, Video Editor, Content Writer, Digital Marketing, Social Media Specialist |
| Human Resource | Talent Acquisition |
| Web Development | Full Stack Developer, UI/UX Designer |
| Research & Development | Learning Designer, Curriculum Developer |
| Support | Class and Community Manager |

Digital Marketing ditempatkan di Creative Media untuk saat ini. Community Manager sudah digabung ke Class and Community Manager. Talent Video, Product Developer dan Partnership menunggu konfirmasi divisi. Pengguna tanpa pemetaan memperoleh materi umum sambil menunggu pemetaan.

## Materi, proyek dan SOP

- Seorang pengelola dapat membuka urutan bebas atau mensyaratkan tahap sebelumnya. Prototipe menerapkan pengaturan per path. Target akhir mendukung prasyarat per materi.
- Format sasaran meliputi artikel, PDF, video, tautan kelas eksternal seperti Udemy, Google Docs, Sheets, Slides, Drive, Figma dan unggahan privat. Untuk sumber berbayar simpan tautan dan petunjuk akses.
- Internal Class memiliki katalog sendiri dengan materi, rekaman Zoom di Google Drive, dan proyek wajib per kelas. Registrasi, presensi dan penjadwalan pertemuan berada di luar cakupan awal.
- Peserta mengumpulkan output berupa resume, desain, atau hasil praktik. Penilai memberi nilai dan masukan. Tanda sudah dibaca hanya menghitung progres materi. Proyek menjadi tahap akhir dan dihitung setelah dinilai. Usulan awal memakai nilai 0–100. Ambang kelulusan dan aturan revisi perlu disepakati.
- SOP dan panduan menampilkan versi berlaku serta riwayat. Versi terdahulu dapat dibaca. Penerbitan versi baru mencatat penulis, waktu WIB dan ringkasan perubahan.
- Manajemen melihat progres per peserta, divisi dan batch, keterlambatan dan hasil penilaian sesuai kewenangan. Gamifikasi berupa progres, badge dan pencapaian. Kuis ditunda karena proyek lebih sesuai untuk menilai hasil kerja.

## Jadwal yang dapat dipakai ulang

Simpan materi dan proyek sebagai templat. Ketika membuat batch, pengelola menentukan tanggal mulai, memilih versi materi, dan memeriksa tenggat wajib sebelum publikasi. Usulan otomatis menghitung tenggat dari jumlah hari sejak tanggal mulai. Pengelola dapat mengganti tanggal tiap proyek pada batch yang dipilih.

Contoh proyek dengan tenggat hari ke-14 jatuh pada 14 Januari untuk batch mulai 1 Januari dan 14 Agustus untuk batch mulai 1 Agustus. Prototipe menyediakan tanggal manual per batch pada pukul 23.59 WIB. Perubahan Agustus tidak menggeser Januari. Kebijakan penerimaan proyek terlambat masih terbuka.

## Kriteria penerimaan utama

- Peserta Creative Media dapat membuka Video Editor. Permintaan untuk Curriculum Developer hanya membuka path tersebut setelah disetujui. Learning Designer tetap terkunci.
- Posisi mengikuti Operation. Hak Super Admin dan Editor dapat dikelola dari Knowledge. Lead dapat ditunjuk sebagai editor untuk cakupan tertentu.
- Rekaman kelas dan proyek tersedia dari Internal Class. Proyek yang sudah dikirim masuk antrean penilaian. Nilai dan masukan muncul di akun peserta yang tepat.
- ERD tersedia di dalam Learning Path divisi Web Development untuk Full Stack Developer dan Super Admin Knowledge. Akses biasa ke path lintas divisi tidak memberikan akses ERD.
- Sagara internal dapat menjawab pertanyaan progres yang diizinkan setelah integrasi disetujui. Hani tidak memiliki akses.

Lihat [kebutuhan teknis](technical-requirements.md) dan [tahap pengembangan](development-roadmap.md).

## Achievement

Beranda menampilkan hingga tiga badge terbaru. Lihat semua dan menu profil membuka koleksi, progres, tanggal, jalur dan kelas selesai serta riwayat proyek pribadi lintas batch. Katalog awal memuat 11 badge Fundamentals, 6 Essentials, TemuDataku Starter dan 3 badge prestasi. Peserta dapat meraih badge lintas divisi setelah mendapat akses dan memenuhi syarat. Badge tidak memberikan akses ke materi.

Pengaturan → Kelola Badge tersedia khusus bagi Super Admin. Nama, deskripsi, ikon, syarat, nilai atau jumlah target dan status aktif dapat diatur tanpa mengubah kode. Jalur C-Level dikecualikan. Akun dengan jabatan C-Level tidak menerima badge baru dan tetap dapat meninjau riwayat melalui profil. Divisi Management tetap memiliki badge bagi anggota non-C-Level. Lihat [aturan pemberian](database-design.md).
