import { integer, real, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const registrations = sqliteTable("registrations", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  nomor: text("nomor").notNull().unique(),
  nama: text("nama").notNull(),
  nisn: text("nisn").notNull(),
  tempatLahir: text("tempat_lahir").notNull(),
  tanggalLahir: text("tanggal_lahir").notNull(),
  jenisKelamin: text("jenis_kelamin").notNull(),
  alamat: text("alamat").notNull(),
  asalSekolah: text("asal_sekolah").notNull(),
  noHp: text("no_hp").notNull(),
  email: text("email").notNull(),
  jalur: text("jalur").notNull(), // Prestasi | Reguler | Afirmasi
  nilaiRapor: real("nilai_rapor").notNull().default(0),
  status: text("status").notNull().default("Menunggu"), // Menunggu | Diverifikasi | Ditolak
  hasil: text("hasil").notNull().default("Menunggu"), // Menunggu | Lulus | Tidak Lulus
  alasan: text("alasan"),
  createdAt: text("created_at").notNull().default(""),
});

export const documents = sqliteTable("documents", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  registrationNomor: text("registration_nomor").notNull(),
  jenis: text("jenis").notNull(), // KK | Rapor
  namaFile: text("nama_file").notNull(),
  ukuran: integer("ukuran").notNull().default(0),
  // Path relatif file asli di disk, contoh: data/uploads/PPDB-2026-0007/KK_abc123_kk.pdf
  // Kosong (null) untuk dokumen contoh / dokumen lama yang hanya mencatat nama file.
  path: text("path"),
  // Tipe file asli, contoh: application/pdf, image/jpeg, image/png
  tipeFile: text("tipe_file"),
  createdAt: text("created_at").notNull().default(""),
});

export const questionBanks = sqliteTable("question_banks", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  mapel: text("mapel").notNull(),
  tipe: text("tipe").notNull(), // PG | Essay | Menjodohkan
  pertanyaan: text("pertanyaan").notNull(),
  opsi: text("opsi").notNull().default("[]"), // JSON ["A..","B..",...]
  kunci: text("kunci").notNull().default(""),
  pasangan: text("pasangan").notNull().default("[]"), // JSON [{kiri,kanan}]
  kesulitan: text("kesulitan").notNull().default("Sedang"),
  kisiKisi: text("kisi_kisi").notNull().default(""),
  mediaUrl: text("media_url").notNull().default(""),
  createdAt: text("created_at").notNull().default(""),
});

export const examSessions = sqliteTable("exam_sessions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  nama: text("nama").notNull(),
  mapel: text("mapel").notNull(),
  tanggal: text("tanggal").notNull(),
  durasiMenit: integer("durasi_menit").notNull().default(90),
  token: text("token").notNull(),
  status: text("status").notNull().default("Aktif"), // Aktif | Selesai
  createdAt: text("created_at").notNull().default(""),
});

export const examParticipants = sqliteTable("exam_participants", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  sessionId: integer("session_id").notNull(),
  nomorPendaftaran: text("nomor_pendaftaran").notNull(),
  nama: text("nama").notNull().default(""),
  sudahUjian: integer("sudah_ujian").notNull().default(0),
  nilai: real("nilai"),
  createdAt: text("created_at").notNull().default(""),
});

export const studentAnswers = sqliteTable("student_answers", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  sessionId: integer("session_id").notNull(),
  nomorPendaftaran: text("nomor_pendaftaran").notNull(),
  questionId: integer("question_id").notNull(),
  jawaban: text("jawaban").notNull().default(""),
  benar: integer("benar").notNull().default(0),
  nilai: real("nilai"),
  createdAt: text("created_at").notNull().default(""),
});
