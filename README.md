# Portal PPDB & CBT Madrasah

Sistem Penerimaan Peserta Didik Baru (PPDB) terpadu dengan mesin Ujian Berbasis Komputer (CBT) untuk Madrasah. Dibangun dengan **Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, dan Drizzle ORM**.

## Fitur

- **Landing page publik** — hero, 3 jalur (Prestasi / Reguler / Afirmasi) dengan syarat & kuota, jadwal PPDB, statistik.
- **Pendaftaran calon siswa** (`/daftar`) — biodata lengkap, validasi NISN/email/HP/nilai rapor, upload KK & Rapor asli (PDF/JPG/PNG, maks 5 MB per berkas; file tersimpan di `data/uploads/<nomor-pendaftaran>/` dan dicatat di tabel `documents`), nomor pendaftaran otomatis `PPDB-2026-XXXX`, kartu peserta (`/kartu/[nomor]`) yang bisa dicetak.
- **Verifikasi berkas panitia** (`/panitia/verifikasi`) — tabel, filter status, pencarian, detail + dokumen dengan tombol **Lihat berkas** untuk membuka berkas asli, Setujui / Tolak + alasan.
- **Bank soal guru** (`/guru/bank-soal`) — CRUD soal Pilihan Ganda (A–D + kunci), Essay, Menjodohkan, mapel, kesulitan, kisi-kisi, media via URL.
- **Manajemen sesi ujian** (`/panitia/sesi-ujian`) — CRUD sesi, token ujian (generate acak), durasi, status Aktif/Selesai, pemetaan peserta terverifikasi ke sesi.
- **Terminal CBT** (`/ujian`, `/ujian/[id]`) — login nomor + token, timer countdown, navigasi soal, tandai ragu-ragu, auto-submit saat waktu habis.
- **Ujian offline-resilient** — setiap perubahan jawaban disimpan ke **IndexedDB native** (tanpa library berat) dengan fallback `localStorage`. Indikator Online/Offline (`navigator.onLine` + event listener) dan tombol **Sinkronkan** saat online.
- **Koreksi otomatis** — nilai PG dihitung saat submit (`benar = 100 / jumlah PG` per soal). Essay & Menjodohkan ditandai perlu koreksi manual, tampil di `/hasil/[nomor]`.
- **Pengumuman kelulusan publik** (`/pengumuman`) — cek dengan nomor pendaftaran.
- **Login demo & RBAC** (`/login`) — session di `localStorage`, guard per halaman, navbar berubah sesuai peran.
- **Dashboard per peran** (`/dashboard`, `/admin`, `/panitia`, `/guru`).

## Akun Demo

| Peran | Email / Nomor | Password |
|---|---|---|
| Admin | admin@madrasah.id | admin123 |
| Panitia PPDB | panitia@madrasah.id | panitia123 |
| Guru | guru@madrasah.id | guru123 |
| Calon Siswa | PPDB-2026-0001 (nomor pendaftaran) | — |

**Token ujian demo:** `CBT2026` (Seleksi Masuk Gelombang 1, 90 menit, aktif), `PAS2026` (PAS Semester Ganjil, 120 menit).
**Cek kelulusan demo:** `PPDB-2026-0001` atas nama Ahmad Fauzi — Lulus, jalur Reguler.

## Cara Menjalankan

```bash
npm install
npm run seed   # opsional — seed juga berjalan otomatis saat DB kosong
npm run dev    # http://localhost:3000
npm run build
npm start
```

## Arsitektur Dual-Mode Database

Skema Drizzle asli ada di `src/db/schema.ts` untuk 6 tabel: `registrations`, `documents`, `question_banks`, `exam_sessions`, `exam_participants`, `student_answers`.

`src/db/index.ts` memilih driver berdasarkan `DATABASE_URL`:

- **Default (lokal):** `DATABASE_URL=file:./data/ppdb.db` → `drizzle-orm/libsql` + `@libsql/client` (SQLite). Tabel dibuat otomatis (`CREATE TABLE IF NOT EXISTS`) dan seed berjalan otomatis saat DB kosong.
- **PostgreSQL:** `DATABASE_URL=postgres://user:pass@host:5432/ppdb_cbt` → `drizzle-orm/node-postgres` + `pg` (Pool). Untuk mode ini jalankan sekali `npm run db:push` (drizzle-kit) untuk membuat tabel, lalu seed dengan `npm run seed`.

Semua API route di `src/app/api/` membaca/menulis ke database via Drizzle — bukan array in-memory. File DB SQLite tersimpan di `data/ppdb.db` (di-`.gitignore`).

## Cara Kerja IndexedDB Offline

1. Saat mengerjakan soal, setiap perubahan jawaban ditulis ke IndexedDB (`ppdb_cbt` / store `answers`, kunci `ujian_<sessionId>_<nomor>`) — lihat `src/lib/idb.ts`.
2. Jika koneksi putus (`offline` event), banner berubah menjadi Offline dan siswa tetap bisa menjawab.
3. Saat online kembali, tekan **Sinkronkan** (atau Kumpulkan Jawaban) — jawaban dikirim ke `POST /api/answers`, dinilai otomatis, lalu entri IndexedDB dihapus.
4. Jika halaman di-refresh di tengah ujian, jawaban dipulihkan dari IndexedDB.

## Alur End-to-End

1. Calon siswa daftar di `/daftar` → dapat nomor `PPDB-2026-XXXX` → cetak kartu di `/kartu/[nomor]`.
2. Panitia login → `/panitia/verifikasi` → Setujui pendaftar.
3. Panitia → `/panitia/sesi-ujian` → petakan pendaftar terverifikasi ke sesi (token `CBT2026`).
4. Siswa → `/ujian` → masukkan nomor + token → kerjakan soal (bisa offline) → submit / auto-submit.
5. Nilai PG otomatis → lihat di `/hasil/[nomor]`; Essay/Menjodohkan menunggu koreksi manual guru.
6. Publik cek kelulusan di `/pengumuman` dengan nomor pendaftaran.

## API

- `GET/POST/PATCH /api/registrations` — daftar, buat, ubah status/hasil. POST menerima formulir berkas (multipart) maupun JSON lama.
- `GET/POST /api/documents` — dokumen per nomor pendaftaran, lengkap dengan tautan berkas (`url`)
- `GET /api/documents/[id]/file` — buka berkas asli (PDF/JPG/PNG)
- `GET/POST /api/questions`, `PUT/DELETE /api/questions/[id]`
- `GET/POST /api/sessions`, `PUT/DELETE /api/sessions/[id]`
- `GET/POST /api/participants`
- `POST/GET /api/answers` — submit jawaban + koreksi otomatis PG
- `GET /api/announcement?nomor=PPDB-2026-0001`

## Penyimpanan Berkas

Berkas KK dan rapor yang diunggah disimpan sebagai file asli di folder
`data/uploads/<nomor-pendaftaran>/` di server, dan path-nya dicatat di tabel
`documents`. Folder ini tidak ikut ke Git maupun ke zip (lihat `.gitignore`).

Catatan jujur: penyimpanan di disk lokal ini cocok untuk jalan di laptop atau
server sendiri. Kalau nanti deploy ke Railway, upload sebaiknya pindah ke
penyimpanan objek — itu langkah berikut, bukan bagian perbaikan ini.

## Struktur Folder

```
src/
  app/            # App Router: landing, daftar, kartu, pengumuman, login,
                  # dashboard, panitia/, guru/, ujian/, hasil/, api/
  components/     # Navbar, StatCard, Timer
  db/             # schema.ts (Drizzle), index.ts (dual-mode + ensureDb)
  lib/            # seed.ts, seed-run.ts, auth.ts, idb.ts
data/ppdb.db      # SQLite lokal (dibuat otomatis + seed)
```
