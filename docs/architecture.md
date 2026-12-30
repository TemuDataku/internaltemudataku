# Rancangan arsitektur Knowledge

Knowledge menggunakan Next.js dan API NestJS. Target produksi memakai Docker Compose terpisah untuk aplikasi Knowledge.

- Nginx menerima HTTPS dan membagi trafik bila ada beberapa instance web atau API.
- Next.js menyajikan halaman dan meneruskan identitas terverifikasi. Operation menjadi sumber identitas, status aktif dan posisi. Knowledge hanya menyimpan referensi ID yang stabil.
- API NestJS menggunakan Prisma ke PostgreSQL khusus Knowledge. Keputusan akses dan nilai berasal dari database. Redis menyimpan cache sementara dan antrean BullMQ untuk pengingat atau pengolahan materi. Pekerjaan yang diulang memakai identitas unik per tindakan.
- Integrasi Drive menggunakan izin sumber serta cakupan pengguna. Pemilik materi meninjau isi Google Docs sebelum menerbitkan versi Knowledge. Berkas unggahan memerlukan penyimpanan privat dan pemeriksaan izin sebelum diunduh.
- Sagara internal mengakses fungsi baca progres yang dibatasi identitas peminta, peserta dan divisi. Sertakan batch, persentase serta waktu pembaruan dalam jawaban. Catat akses. Hani dikecualikan dari integrasi ini.

Next.js memeriksa izin melalui GET /access/erd di API Knowledge sebelum membaca diagram atau dokumentasi. Halaman /erd, /api/erd-data dan /api/table-docs memakai aturan yang sama dengan menu Learning Path. Pemeriksaan yang gagal menutup akses. Tinjau juga salinan statis di repo dan akses sumber skema.
