# Release Notes

Catatan perubahan skema database TemuDataku. Isi file ini ditampilkan di website
(tombol versi di sidebar). Nomor versi di sidebar otomatis mengikuti entri
**paling atas** di file ini, jadi tidak ada angka versi lain yang perlu diubah.

## Cara menambah catatan rilis baru

Tambahkan blok baru di **paling atas** (di bawah judul ini), dengan format:

    ## v1.2.0 — 2026-11-02 — Judul singkat (opsional)

    Ringkasan satu-dua kalimat tentang rilis ini.

    ### Ditambahkan
    - Tabel `nama_tabel`: fungsinya apa.
    - Kolom `kolom` di tabel `nama_tabel`: fungsinya apa.

    ### Diubah
    - Fungsi kolom `kolom` di `nama_tabel` disesuaikan: ...

    ### Dihapus
    - Kolom `kolom` dari tabel `nama_tabel`.

Aturan singkat:

- Judul rilis: `## v<versi> — <tanggal YYYY-MM-DD> — <judul>`. Tanggal dan judul boleh dikosongkan.
- Sub-bagian yang dikenali: **Ditambahkan**, **Diubah**, **Dihapus** (bagian yang kosong tidak perlu ditulis).
- Nama tabel yang ditulis dengan `backtick` otomatis menjadi tautan yang melompat ke tabel itu di diagram.
- Saran penomoran: naikkan angka tengah (1.**1**.0) kalau ada tabel/kolom ditambah atau dihapus,
  angka belakang (1.0.**1**) kalau hanya penjelasan fungsi yang disesuaikan, dan angka depan (**2**.0.0)
  kalau ada perombakan struktur besar.

## v1.5.0 — 2026-11-11 — Riwayat Login

Penambahan tabel riwayat login user: tiap login dicatat lengkap dengan metode, portal, role saat login, IP, dan user agent. Total sekarang 136 tabel dan 34 enum.

### Ditambahkan

- Tabel `login_history`: riwayat login user (metode, portal, snapshot role saat login, IP, user agent, dan waktu login). Berelasi ke `users` dan ikut terhapus kalau user dihapus.
- Enum baru `LoginMethod`: `PASSWORD`, `GOOGLE`.
- Enum baru `LoginPortal`: `WEB` (LoginModal di website utama) dan `AFFILIATOR` (halaman login/register affiliator).

### Diubah

- Angka total di dokumentasi menjadi 136 tabel dan 34 enum.
- Dokumentasi modul User & Role: `login_history` ditambahkan sebagai 5.3d, dan tabel `users` mencatat `login_history` sebagai tabel yang menunjuk ke `users`.

## v1.4.0 — 2026-11-04 — Info Event di Form Event

Form Event sekarang menyimpan info Event untuk halaman publik langsung di tabel `forms`: judul, deskripsi, jadwal, mode, lokasi, penyelenggara, label kategori, timeline, dan FAQ. Total sekarang 135 tabel dan 32 enum.

### Ditambahkan

- Kolom `eventTitle` di tabel `forms`: judul besar di halaman publik Event (berbeda dari judul form).
- Kolom `eventDescription` di tabel `forms`: isi tab "Deskripsi" di halaman publik Event.
- Kolom `eventStartAt` dan `eventEndAt` di tabel `forms`: waktu Event mulai dan selesai.
- Kolom `eventMode` di tabel `forms`: mode pelaksanaan Event (`ONLINE`, `OFFLINE`, atau `HYBRID`).
- Kolom `eventLocation` di tabel `forms`: lokasi Event; bisa berisi "Online", nama tempat, atau link platform.
- Kolom `eventOrganizer` di tabel `forms`: penyelenggara Event.
- Kolom `eventCategoryLabel` di tabel `forms`: label kategori Event untuk tampilan (mis. "Hackathon"). Teks bebas, tidak terhubung ke `form_categories` (jenis form).
- Kolom `eventTimeline` di tabel `forms`: rangkaian acara dalam bentuk JSON, maksimal 30 item (id, judul, deskripsi, tanggal, jam).
- Kolom `eventFaqs` di tabel `forms`: FAQ Event dalam bentuk JSON, maksimal 30 item (id, pertanyaan, jawaban).
- Enum baru `FormEventMode`: `ONLINE`, `OFFLINE`, `HYBRID`.

### Diubah

- Angka total di dokumentasi menjadi 135 tabel dan 32 enum.
- Dokumentasi modul Form: `forms` mencatat 10 kolom info Event beserta bentuk JSON-nya, daftar enum modul Form bertambah menjadi 8 (`FormEventMode`), dan catatan bahwa kolom info Event hanya bermakna untuk `type = EVENT` tetapi tidak dijaga constraint database.

## v1.3.0 — 2026-10-28 — Jenis Form

Form sekarang dikelompokkan berdasarkan jenis (mis. Pendaftaran, Presensi, Feedback), terpisah untuk Form Event dan Form Non-Event. Total sekarang 135 tabel dan 31 enum.

### Ditambahkan

- Tabel `form_categories`: master jenis form per tipe (`EVENT` atau `NON_EVENT`), berisi nama, deskripsi, dan pembuatnya. Nama jenis unik per tipe.
- Kolom `categoryId` di tabel `forms`: jenis form (relasi ke `form_categories`, boleh kosong supaya form lama tetap valid). Jenis yang masih dipakai form tidak bisa dihapus.

### Diubah

- Angka total di dokumentasi menjadi 135 tabel dan 31 enum.
- Dokumentasi modul Form: `forms` mencatat kolom dan relasi jenis, format ID menambah prefix `fct_`, dan tabel `users` mencatat `form_categories` sebagai tabel yang menunjuk ke `users`.

## v1.2.0 — 2026-10-25 — Modul Form

Penambahan modul **Form** (form builder): 8 tabel dan 7 enum baru. Total sekarang 134 tabel dan 31 enum.

### Ditambahkan

- Tabel `forms`: master form, berisi tipe (Event atau Standalone), status, slug acak, aturan penerimaan response, pengaturan responder, dan tema tampilan.
- Tabel `form_sections`: section (halaman) dalam form, beserta navigasi setelah section selesai (lanjut, lompat ke section lain, atau submit).
- Tabel `form_items`: pertanyaan atau elemen konten (judul, gambar, video) di dalam section. Aturan validasi dan konfigurasi per tipe disimpan sebagai JSON.
- Tabel `form_options`: pilihan jawaban sekaligus baris dan kolom grid, termasuk aturan branching ke section tertentu.
- Tabel `form_responses`: satu kali pengisian (atau draft autosave) dari responder, termasuk responder anonim.
- Tabel `form_answers`: jawaban untuk satu pertanyaan, lengkap dengan snapshot judul dan tipe pertanyaan saat dijawab.
- Tabel `form_answer_selections`: jawaban bertipe pilihan (multiple choice, checkboxes, dropdown, dan grid).
- Tabel `form_answer_files`: file yang diunggah responder untuk pertanyaan bertipe File Upload.
- Enum baru: `FormType`, `FormStatus`, `FormResponderAccess`, `FormNavigationAction`, `FormItemType`, `FormOptionKind`, `FormResponseStatus`.

### Diubah

- Angka total di dokumentasi diperbaiki menjadi 134 tabel dan 31 enum. Sebelumnya pengantar menulis 123 model dan 23 enum, sedangkan penutup menulis 126 tabel dan 24 enum.
- Dokumentasi `forms` mencatat bahwa kolom `eventId` belum berupa foreign key, karena modul Event belum ada di skema.

## v1.0.0 — Baseline dokumentasi

Dokumentasi awal sebelum modul Form: 126 tabel, 24 enum, dan 11 modul (termasuk Job Board sebagai modul dummy).
