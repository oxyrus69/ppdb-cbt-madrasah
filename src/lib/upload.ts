import path from "path";
import fs from "fs/promises";

/** Batas ukuran satu berkas: 5 MB. */
export const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED: Record<string, string> = {
  ".pdf": "application/pdf",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
};

export function getUploadsDir() {
  return path.join(process.cwd(), "data", "uploads");
}

/** Cek berkas: hanya PDF/JPG/PNG, maks 5 MB. Kembalikan pesan error sederhana, atau null kalau boleh. */
export function validateFile(file: File): string | null {
  const ext = path.extname(file.name || "").toLowerCase();
  if (!ALLOWED[ext]) {
    return "Berkas harus PDF, JPG, atau PNG.";
  }
  if (file.type && file.type !== ALLOWED[ext]) {
    return "Berkas harus PDF, JPG, atau PNG.";
  }
  if (file.size > MAX_FILE_SIZE) {
    return "Ukuran berkas maksimal 5 MB.";
  }
  if (file.size === 0) {
    return "Berkas yang dipilih kosong.";
  }
  return null;
}

export function contentTypeFor(ext: string, storedType?: string | null): string {
  const fromExt = ALLOWED[ext.toLowerCase()];
  if (fromExt) return fromExt;
  return storedType || "application/octet-stream";
}

/** Buat nama file yang aman: buang karakter berbahaya, awali jenis + angka acak. */
export function safeStoredName(jenis: string, originalName: string): string {
  const ext = path.extname(originalName || "").toLowerCase();
  const base = path
    .basename(originalName || "berkas", ext)
    .replace(/[^a-zA-Z0-9._-]/g, "_")
    .replace(/_+/g, "_")
    .slice(0, 60) || "berkas";
  const acak = Math.random().toString(36).slice(2, 8);
  return `${jenis}_${acak}_${base}${ext}`;
}

/** Simpan berkas asli ke data/uploads/<nomor>/, kembalikan path relatif yang disimpan di database. */
export async function saveUploadedFile(
  nomor: string,
  jenis: string,
  file: File
): Promise<{ pathRelatif: string; namaSimpan: string; ukuran: number; tipeFile: string }> {
  const folder = path.join(getUploadsDir(), nomor);
  await fs.mkdir(folder, { recursive: true });
  const namaSimpan = safeStoredName(jenis, file.name);
  const buffer = Buffer.from(await file.arrayBuffer());
  await fs.writeFile(path.join(folder, namaSimpan), buffer);
  return {
    pathRelatif: `data/uploads/${nomor}/${namaSimpan}`,
    namaSimpan,
    ukuran: buffer.length,
    tipeFile: file.type || contentTypeFor(path.extname(file.name)),
  };
}

/**
 * Ubah path relatif dari database menjadi path absolut, dengan aman.
 * Kembalikan null kalau path keluar dari folder data/uploads (path traversal).
 */
export function resolveStoredPath(storedPath: string): string | null {
  const uploadsDir = getUploadsDir();
  const abs = path.resolve(process.cwd(), storedPath);
  if (abs !== uploadsDir && !abs.startsWith(uploadsDir + path.sep)) return null;
  return abs;
}
