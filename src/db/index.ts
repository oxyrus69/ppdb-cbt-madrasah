import { drizzle as drizzleLib } from "drizzle-orm/libsql";
import { drizzle as drizzlePg } from "drizzle-orm/node-postgres";
import { createClient } from "@libsql/client";
import { Pool } from "pg";
import { sql } from "drizzle-orm";
import path from "path";
import fs from "fs";
import * as schema from "./schema";

const rawUrl = process.env.DATABASE_URL || "file:./data/ppdb.db";
export const isPostgres = rawUrl.startsWith("postgres://") || rawUrl.startsWith("postgresql://");

let dbInstance: any = null;
export function getDb(): any {
  if (dbInstance) return dbInstance;
  if (isPostgres) {
    const pool = new Pool({ connectionString: rawUrl });
    dbInstance = drizzlePg(pool, { schema: schema as any });
  } else {
    const filePart = rawUrl.replace(/^file:/, "");
    const abs = path.isAbsolute(filePart) ? filePart : path.join(process.cwd(), filePart);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    const client = createClient({ url: `file:${abs}` });
    dbInstance = drizzleLib(client, { schema });
  }
  return dbInstance;
}
export const db = new Proxy({} as any, { get: (_t, p) => getDb()[p] });

let ensured = false;
export async function ensureDb() {
  if (ensured) return;
  ensured = true;
  const d = getDb();
  if (isPostgres) return; // Postgres: jalankan `npm run db:push` (drizzle-kit) sekali.
  const stmts = [
    `CREATE TABLE IF NOT EXISTS registrations (id INTEGER PRIMARY KEY AUTOINCREMENT, nomor TEXT NOT NULL UNIQUE, nama TEXT NOT NULL, nisn TEXT NOT NULL, tempat_lahir TEXT NOT NULL, tanggal_lahir TEXT NOT NULL, jenis_kelamin TEXT NOT NULL, alamat TEXT NOT NULL, asal_sekolah TEXT NOT NULL, no_hp TEXT NOT NULL, email TEXT NOT NULL, jalur TEXT NOT NULL, nilai_rapor REAL NOT NULL DEFAULT 0, status TEXT NOT NULL DEFAULT 'Menunggu', hasil TEXT NOT NULL DEFAULT 'Menunggu', alasan TEXT, created_at TEXT NOT NULL DEFAULT '')`,
    `CREATE TABLE IF NOT EXISTS documents (id INTEGER PRIMARY KEY AUTOINCREMENT, registration_nomor TEXT NOT NULL, jenis TEXT NOT NULL, nama_file TEXT NOT NULL, ukuran INTEGER NOT NULL DEFAULT 0, path TEXT, tipe_file TEXT, created_at TEXT NOT NULL DEFAULT '')`,
    `CREATE TABLE IF NOT EXISTS question_banks (id INTEGER PRIMARY KEY AUTOINCREMENT, mapel TEXT NOT NULL, tipe TEXT NOT NULL, pertanyaan TEXT NOT NULL, opsi TEXT NOT NULL DEFAULT '[]', kunci TEXT NOT NULL DEFAULT '', pasangan TEXT NOT NULL DEFAULT '[]', kesulitan TEXT NOT NULL DEFAULT 'Sedang', kisi_kisi TEXT NOT NULL DEFAULT '', media_url TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL DEFAULT '')`,
    `CREATE TABLE IF NOT EXISTS exam_sessions (id INTEGER PRIMARY KEY AUTOINCREMENT, nama TEXT NOT NULL, mapel TEXT NOT NULL, tanggal TEXT NOT NULL, durasi_menit INTEGER NOT NULL DEFAULT 90, token TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'Aktif', created_at TEXT NOT NULL DEFAULT '')`,
    `CREATE TABLE IF NOT EXISTS exam_participants (id INTEGER PRIMARY KEY AUTOINCREMENT, session_id INTEGER NOT NULL, nomor_pendaftaran TEXT NOT NULL, nama TEXT NOT NULL DEFAULT '', sudah_ujian INTEGER NOT NULL DEFAULT 0, nilai REAL, created_at TEXT NOT NULL DEFAULT '')`,
    `CREATE TABLE IF NOT EXISTS student_answers (id INTEGER PRIMARY KEY AUTOINCREMENT, session_id INTEGER NOT NULL, nomor_pendaftaran TEXT NOT NULL, question_id INTEGER NOT NULL, jawaban TEXT NOT NULL DEFAULT '', benar INTEGER NOT NULL DEFAULT 0, nilai REAL, created_at TEXT NOT NULL DEFAULT '')`,
  ];
  for (const s of stmts) await d.run(sql.raw(s));
  // Migrasi aman untuk database lama: tambah kolom path / tipe_file kalau belum ada.
  // Data lama tidak dihapus; kolom baru dibiarkan kosong untuk dokumen contoh.
  for (const col of ["ALTER TABLE documents ADD COLUMN path TEXT", "ALTER TABLE documents ADD COLUMN tipe_file TEXT"]) {
    try {
      await d.run(sql.raw(col));
    } catch {
      // Kolom sudah ada — abaikan.
    }
  }
  // Seed otomatis saat DB kosong
  const { seedIfEmpty } = await import("../lib/seed");
  await seedIfEmpty();
}
