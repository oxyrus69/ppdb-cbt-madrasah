# Daftar Uji — Portal PPDB & Ujian Online Madrasah

Daftar cek alur uji (UAT) untuk coding agent. Tujuan: membuktikan setiap fitur
bekerja dari ujung ke ujung **dengan klik di browser**, bukan hanya lewat API.
Tandai setiap baris dengan `[x]` (lolos) atau `[ ]` (gagal, tulis buktinya di
bagian "Temuan").

> Aturan utama: **jangan ubah data contoh selama uji, kecuali pada bagian yang
> memang menulis data.** Setelah semua uji tulis selesai, reset database ke
> data contoh (lihat bagian 8). Jangan pernah memasukkan data uji ke dalam
> commit/zip final.

---

## 1. Persiapan

### 1.1 Menjalankan aplikasi

- [ ] `npm install` selesai tanpa error
- [ ] `npm run build` lolos, menampilkan 23 route (13 halaman + 10 API)
- [ ] `npm run dev` (atau `npm start` setelah build) jalan di http://localhost:3000
- [ ] Halaman beranda terbuka dan menampilkan 4 gambar maskot 3D
      (`/images/hero-madrasah.webp`, `ruang-ujian.webp`, `daftar-bersama.webp`,
      `pengumuman-lulus.webp` — semuanya harus tampil, tidak ada gambar rusak)

### 1.2 Data contoh (jangan diubah nilainya)

| Data | Nilai |
| --- | --- |
| Pendaftar contoh | `PPDB-2026-0001` — Ahmad Fauzi, jalur Reguler, status Diverifikasi, hasil Lulus |
| Total pendaftar | 6 |
| Total soal | 12 (10 Pilihan Ganda, 1 Uraian, 1 Pasangkan) |
| Sesi ujian 1 | "Seleksi Masuk Gelombang 1", kode ujian `CBT2026`, 90 menit, Aktif, 4 peserta |
| Sesi ujian 2 | "PAS Semester Ganjil", kode ujian `PAS2026`, 120 menit |
| Admin | `admin@madrasah.id` / `admin123` |
| Panitia | `panitia@madrasah.id` / `panitia123` |
| Guru | `guru@madrasah.id` / `guru123` |
| Calon siswa | masuk dengan nomor pendaftaran, contoh `PPDB-2026-0001` |

### 1.3 Peralatan uji

- [ ] Browser desktop (lebar 1280px) dan mode perangkat mobile (lebar 390px)
- [ ] DevTools browser terbuka untuk melihat error console dan request jaringan
      yang gagal (status 4xx/5xx)

---

## 2. Halaman publik (tanpa login)

Uji setiap halaman: harus terbuka (status 200), tidak ada error di console,
tidak ada teks yang terpotong, dan tidak ada scroll horizontal di 390px.

- [ ] `/` Beranda — hero, 3 kartu jalur (Prestasi/Reguler/Afirmasi), bagian
      Ujian Online, jadwal, semua tombol mengarah ke halaman yang benar
- [ ] `/daftar` Formulir Pendaftaran — gambar ibu dan anak berhijab tampil
- [ ] `/pengumuman` Pengumuman Kelulusan — gambar 4 maskot merayakan tampil
- [ ] `/login` — menampilkan akun contoh (admin/panitia/guru)
- [ ] `/ujian` Ruang Ujian Online — formulir nomor pendaftaran + kode ujian
- [ ] Gambar: semua karakter perempuan **berhijab**, semua karakter laki-laki
      **berpeci**. Kalau ada satu saja yang tidak, itu gagal.
- [ ] Bahasa: tidak ada istilah teknis di teks yang terlihat pengguna
      (contoh yang dilarang: CBT, Token, Bank Soal, Kisi-Kisi, Dashboard,
      Sinkron, metadata, IndexedDB). Kode ujian `CBT2026`/`PAS2026` boleh,
      karena itu kode yang harus diketik siswa.
- [ ] Mobile 390px: tidak ada scroll horizontal di semua halaman di atas
      (cek `document.documentElement.scrollWidth === window.innerWidth`)

---

## 3. Alur pendaftaran (Calon Siswa)

Lakukan di browser, klik demi klik.

- [ ] Buka `/daftar`, isi semua kolom wajib dengan data baru yang valid
      (nama, NISN 10 angka, tempat/tanggal lahir, jenis kelamin, alamat,
      asal sekolah, nomor HP diawali 08, email, jalur Reguler, nilai rapor 88)
- [ ] Unggah file KK (PDF) dan rapor (JPG) — periksa pesan sukses dan nomor
      pendaftaran baru yang dibuat otomatis (`PPDB-2026-0007`)
- [ ] Periksa berkas benar-benar tersimpan: buka
      `GET /api/documents?nomor=PPDB-2026-0007` — tiap dokumen punya `path`
      dan `url` (contoh: `/api/documents/13/file`)
- [ ] Buka `/kartu/PPDB-2026-0007` — kartu peserta menampilkan nama, nomor,
      jalur, dan status yang benar
- [ ] Coba daftar dengan kolom wajib kosong — harus muncul pesan error yang
      jelas, dan tidak ada nomor pendaftaran yang dibuat
- [ ] Coba daftar dengan nilai rapor 150 — harus ditolak (nilai rapor 0–100)
- [ ] Coba daftar dengan nomor HP tanpa awalan 08 — harus ditolak
- [ ] Coba unggah berkas yang salah (mis. file `.txt` atau `.exe`) — harus
      ditolak dengan pesan "Berkas harus PDF, JPG, atau PNG."
- [ ] Coba unggah berkas lebih dari 5 MB — harus ditolak dengan pesan
      "Ukuran berkas maksimal 5 MB."

---

## 4. Alur pengumuman (Publik)

- [ ] Buka `/pengumuman`, masukkan `PPDB-2026-0001`, klik "Cek Hasil" —
      tampil "Lulus" untuk Ahmad Fauzi
- [ ] Masukkan nomor yang tidak ada (`PPDB-2026-9999`) — harus tampil pesan
      "nomor tidak ditemukan", bukan halaman kosong atau error mentah
- [ ] Masukkan nomor pendaftaran baru dari bagian 3 (`PPDB-2026-0007`) —
      tampil "Menunggu" sebelum diverifikasi panitia

---

## 5. Login dan peran (RBAC)

Uji satu per satu, logout di antara setiap peran.

- [ ] Login sebagai **admin** (`admin@madrasah.id` / `admin123`) — masuk ke
      Ringkasan admin, bisa membuka semua menu
- [ ] Login sebagai **panitia** (`panitia@madrasah.id` / `panitia123`) —
      masuk ke halaman panitia, bisa membuka Periksa Berkas dan Jadwal Ujian
- [ ] Login sebagai **guru** (`guru@madrasah.id` / `guru123`) — masuk ke
      halaman guru, bisa membuka Kumpulan Soal
- [ ] Login dengan kata sandi salah — harus ditolak dengan pesan yang jelas,
      dan tetap di halaman login
- [ ] Buka halaman `/panitia/verifikasi` **tanpa login** — harus diarahkan ke
      `/login`, bukan menampilkan data pendaftar
- [ ] Buka halaman `/guru/bank-soal` **tanpa login** — harus diarahkan ke
      `/login`

---

## 6. Alur panitia — Periksa Berkas dan Jadwal Ujian

### 6.1 Periksa Berkas (`/panitia/verifikasi`)

- [ ] Login sebagai panitia, buka Periksa Berkas — daftar 6 pendaftar contoh
      tampil (setelah bagian 3, jadi 7 termasuk pendaftar baru)
- [ ] Cari "Ahmad" di kotak pencarian — hanya Ahmad Fauzi yang tampil
- [ ] Buka detail `PPDB-2026-0007` — tiap dokumen punya tombol
      **Lihat berkas**; klik tombol itu, berkas KK dan rapor terbuka di tab
      baru dengan isi yang benar (bukan halaman kosong / error)
- [ ] Buka detail pendaftar contoh lama (mis. `PPDB-2026-0001`) — dokumennya
      menampilkan "Berkas belum bisa dibuka" karena berkas contoh memang
      tidak tersimpan
- [ ] Buka detail `PPDB-2026-0007`, ubah status menjadi **Diverifikasi** dan
      hasil menjadi **Lulus**, simpan
- [ ] Buka `/pengumuman`, cek `PPDB-2026-0007` — sekarang tampil "Lulus"
      (membuktikan perubahan panitia tersimpan dan terlihat publik)
- [ ] Di mobile 390px: tabel bisa digeser ke samping di dalam kartu, dan
      modal detail tidak terpotong

### 6.2 Jadwal Ujian (`/panitia/sesi-ujian`)

- [ ] Buka Jadwal Ujian — 2 sesi contoh tampil dengan kode ujian yang benar
- [ ] Buat jadwal ujian baru: isi nama, mata pelajaran, tanggal, lama ujian,
      lalu klik "Buat Kode Acak" — kode baru harus berawalan `UJIAN`
      (bukan `CBT`)
- [ ] Simpan — jadwal baru tampil di daftar
- [ ] Coba simpan jadwal tanpa tanggal — harus ditolak dengan pesan yang jelas
- [ ] Masukkan peserta ke jadwal ujian — peserta yang sudah dimasukkan tampil
      di daftar peserta sesi itu

---

## 7. Alur guru — Kumpulan Soal (`/guru/bank-soal`)

- [ ] Login sebagai guru, buka Kumpulan Soal — 12 soal contoh tampil
- [ ] Saring berdasarkan mata pelajaran (mis. Matematika) — hanya soal
      Matematika yang tampil
- [ ] Tambah soal Pilihan Ganda baru: isi mata pelajaran, pertanyaan,
      4 pilihan jawaban, dan kunci jawaban — simpan, soal baru tampil
- [ ] Tambah soal Uraian baru: isi pertanyaan dan jawaban acuan — simpan
- [ ] Tambah soal Pasangkan baru: isi pasangan soal–jawaban — simpan
- [ ] Ubah satu soal yang sudah ada, simpan — perubahan tampil setelah
      halaman dimuat ulang
- [ ] Hapus soal yang baru dibuat pada langkah di atas — soal hilang dari
      daftar (jangan hapus soal contoh)

---

## 8. Alur ujian online (Calon Siswa) — WAJIB klik di browser

Ini bagian yang **belum pernah** diuji klik demi klik. Lakukan semuanya di
browser sungguhan, bukan lewat `curl`.

### 8.1 Masuk ruang ujian

- [ ] Buka `/ujian`, masukkan nomor `PPDB-2026-0001` dan kode `CBT2026`,
      klik masuk — ruang ujian terbuka dengan 12 soal
- [ ] Masuk dengan kode ujian salah — harus ditolak dengan pesan yang jelas
- [ ] Masuk dengan nomor pendaftaran yang tidak terdaftar di sesi — harus
      ditolak

### 8.2 Mengerjakan ujian

- [ ] Timer berjalan mundur dari 90 menit dan tampil sisa waktu
- [ ] Jawab semua 10 soal Pilihan Ganda dengan jawaban yang benar, isi soal
      Uraian, dan selesaikan soal Pasangkan
- [ ] Klik nomor soal di grid samping — berpindah ke soal tersebut
- [ ] Tandai satu soal sebagai "ragu-ragu" — warnanya berubah menjadi kuning
- [ ] Muat ulang halaman di tengah ujian — jawaban yang sudah diisi **tetap
      ada** (tersimpan di perangkat)
- [ ] Periksa indikator internet di halaman: saat online tampil
      "Internet menyala", saat offline (matikan internet di DevTools →
      Network → Offline) tampil "Internet mati — jawaban tersimpan di
      perangkat ini"

### 8.3 Selesai dan nilai

- [ ] Klik "Kirim Jawaban" — konfirmasi tampil, lalu halaman hasil terbuka
- [ ] Nilai Pilihan Ganda tampil benar: 10 dari 10 benar = **100**
- [ ] Soal Uraian dan Pasangkan ditandai "perlu dinilai guru", bukan dinilai 0
- [ ] Buka `/hasil/PPDB-2026-0001` — hasil yang sama tampil
- [ ] Cek sebagai panitia: peserta `PPDB-2026-0001` di sesi 1 sekarang
      berstatus "sudah ujian" dengan nilai yang sama

### 8.4 Mode offline (sinkronisasi jawaban)

- [ ] Mulai ujian baru dengan peserta lain, matikan internet di tengah
      mengerjakan, jawab 3 soal, lalu nyalakan internet lagi
- [ ] Klik "Kirim Jawaban" — jawaban terkirim dan nilai tampil
- [ ] Periksa di API `GET /api/answers?nomor=<nomor>&sessionId=1` — 3 jawaban
      tersimpan di server
- [ ] Kalau langkah ini gagal, tulis di bagian "Temuan" — jangan klaim
      fitur offline bekerja tanpa bukti ini

---

## 9. Uji API (untuk agent yang menguji lewat terminal)

Jalankan dengan server menyala di http://localhost:3000. Hasil yang
diharapkan sudah ditulis di setiap baris.

- [ ] `GET /api/registrations` → 6 pendaftar (7 setelah bagian 3)
- [ ] `GET /api/questions` → 12 soal
- [ ] `GET /api/sessions` → 2 sesi, token `CBT2026` dan `PAS2026`
- [ ] `GET /api/participants?sessionId=1` → 4 peserta
- [ ] `GET /api/announcement?nomor=PPDB-2026-0001` → Ahmad Fauzi, Lulus
- [ ] `GET /api/announcement?nomor=PPDB-2026-9999` → 404
- [ ] `GET /api/announcement` (tanpa nomor) → 400
- [ ] `POST /api/registrations` dengan data tidak lengkap → 400
- [ ] `POST /api/registrations` (multipart) dengan file KK PDF + rapor JPG →
      201 dan nomor baru; lalu `GET /api/documents?nomor=<nomor baru>` →
      tiap dokumen punya `path` dan `url`
- [ ] `GET /api/documents/<id>/file` (id dari langkah di atas) → 200,
      `Content-Type` sesuai berkas (`application/pdf` / `image/jpeg`),
      isi file sama dengan file yang diunggah
- [ ] `GET /api/documents/999999/file` → 404
- [ ] `POST /api/registrations` (multipart) dengan file `.txt` → 400
- [ ] `POST /api/registrations` (multipart) dengan file lebih dari 5 MB → 400
- [ ] `POST /api/answers` dengan body kosong `{}` → 400
- [ ] `POST /api/answers` dengan 2 jawaban PG benar → `benarPG: 2`,
      `nilaiPG` sesuai rumus (benar / total PG × 100)
- [ ] `POST /api/answers` dengan jawaban Uraian saja →
      `perluKoreksiManual: true`

Contoh perintah (ganti isi sesuai kebutuhan):

```bash
curl -s http://localhost:3000/api/registrations | python3 -m json.tool
curl -s "http://localhost:3000/api/announcement?nomor=PPDB-2026-0001"
# Daftar baru dengan berkas asli (ganti isi field sesuai kebutuhan):
curl -s -X POST http://localhost:3000/api/registrations \
  -F "nama=Uji Coba" -F "nisn=0012345699" -F "tempatLahir=Jakarta" \
  -F "tanggalLahir=2012-01-01" -F "jenisKelamin=Laki-laki" \
  -F "alamat=Jl. Uji No. 1" -F "asalSekolah=SDN Uji" -F "noHp=081234567899" \
  -F "email=uji@example.com" -F "jalur=Reguler" -F "nilaiRapor=88" \
  -F "kk=@kk.pdf;type=application/pdf" -F "rapor=@rapor.jpg;type=image/jpeg"
curl -s "http://localhost:3000/api/documents?nomor=PPDB-2026-0007" | python3 -m json.tool
curl -s -o /tmp/kk-uji.pdf -w "%{http_code} %{content_type}\n" http://localhost:3000/api/documents/13/file
curl -s -X POST http://localhost:3000/api/answers \
  -H 'Content-Type: application/json' \
  -d '{"sessionId":1,"nomorPendaftaran":"PPDB-2026-0001","answers":[{"questionId":1,"jawaban":"B"}]}'
```

> Perhatian: `POST /api/answers` untuk `PPDB-2026-0001` akan mengubah status
> peserta itu menjadi "sudah ujian" dan menyimpan nilai. Lakukan hanya di
> bagian 8, lalu reset database (bagian 10).

---

## 10. Reset database ke data contoh (wajib setelah uji tulis)

Uji tulis (bagian 3, 6, 7, 8) mengubah database. Sebelum menyerahkan hasil,
kembalikan ke data contoh:

```bash
# 1. Matikan server
# 2. Hapus file database dan berkas hasil uji
rm -f data/ppdb.db
rm -rf data/uploads
# 3. Jalankan lagi server (data contoh dibuat otomatis saat server pertama
#    kali membaca database kosong)
npm run dev
```

Lalu verifikasi:

- [ ] `GET /api/registrations` → 6 pendaftar
- [ ] `GET /api/questions` → 12 soal
- [ ] `GET /api/sessions` → 2 sesi
- [ ] `GET /api/participants?sessionId=1` → 4 peserta, semuanya
      `sudahUjian: 0` dan `nilai: null`
- [ ] `GET /api/answers?nomor=PPDB-2026-0001` → 0 jawaban

---

## 11. Temuan

Tulis setiap kegagalan di sini dengan format: nomor uji, yang terjadi,
yang seharusnya terjadi, dan bukti (pesan error / tangkapan layar).

| No. uji | Yang terjadi | Yang seharusnya | Bukti |
| --- | --- | --- | --- |
| | | | |

---

## 12. Tanda selesai

- [ ] Semua kotak di bagian 1–10 tercentang, atau kegagalannya tercatat di
      bagian 11
- [ ] Database sudah direset ke data contoh (bagian 10 terverifikasi)
- [ ] Tidak ada file uji, data uji, `data/ppdb.db`, atau `data/uploads/`
      yang ikut di dalam zip
- [ ] Zip dibuat tanpa `node_modules`, `.next`, `data/*.db`, dan `data/uploads/`
