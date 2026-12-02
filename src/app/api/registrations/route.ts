import { NextResponse } from "next/server";
import { ensureDb, getDb } from "@/db";
import { registrations, documents } from "@/db/schema";
import { eq, like, or } from "drizzle-orm";
import { saveUploadedFile, validateFile } from "@/lib/upload";

export async function GET(req: Request) {
  await ensureDb();
  const { searchParams } = new URL(req.url);
  const nomor = searchParams.get("nomor"), status = searchParams.get("status"), search = searchParams.get("search");
  const d = getDb();
  let rows: any[];
  if (nomor) rows = await d.select().from(registrations).where(eq(registrations.nomor, nomor));
  else if (status) rows = await d.select().from(registrations).where(eq(registrations.status, status));
  else if (search) rows = await d.select().from(registrations).where(or(like(registrations.nama, `%${search}%`), like(registrations.nomor, `%${search}%`)));
  else rows = await d.select().from(registrations);
  return NextResponse.json(rows);
}

/** Validasi data pendaftaran. Kembalikan pesan error sederhana, atau null kalau valid. */
function validasiData(body: Record<string, any>): string | null {
  const required = ["nama", "nisn", "tempatLahir", "tanggalLahir", "jenisKelamin", "alamat", "asalSekolah", "noHp", "email", "jalur"];
  for (const f of required) if (!body[f]) return "Ada data yang belum diisi.";
  if (!/^\d{10}$/.test(String(body.nisn))) return "NISN harus 10 angka. Periksa lagi nomornya.";
  if (!/^\S+@\S+\.\S+$/.test(String(body.email))) return "Alamat email tidak benar. Periksa lagi penulisannya.";
  if (!/^08\d{8,11}$/.test(String(body.noHp))) return "Nomor HP harus diawali 08 dan berisi 10–13 angka.";
  if (isNaN(Number(body.nilaiRapor)) || Number(body.nilaiRapor) < 0 || Number(body.nilaiRapor) > 100) return "Nilai rapor harus 0-100";
  return null;
}

export async function POST(req: Request) {
  await ensureDb();
  const contentType = req.headers.get("content-type") || "";

  // ---- Jalur baru: multipart FormData dengan file asli ----
  if (contentType.includes("multipart/form-data")) {
    const form = await req.formData();
    const body: Record<string, any> = {};
    for (const key of ["nama", "nisn", "tempatLahir", "tanggalLahir", "jenisKelamin", "alamat", "asalSekolah", "noHp", "email", "jalur", "nilaiRapor"]) {
      const v = form.get(key);
      if (typeof v === "string") body[key] = v;
    }
    const err = validasiData(body);
    if (err) return NextResponse.json({ error: err }, { status: 400 });

    // Ambil file KK dan Rapor. Terima nama field "kk"/"rapor" (dari formulir)
    // maupun "KK"/"Rapor" (dari API lain).
    const fileKK = form.get("kk") || form.get("KK");
    const fileRapor = form.get("rapor") || form.get("Rapor");
    const files: { jenis: string; file: File }[] = [];
    if (fileKK instanceof File && fileKK.size > 0) files.push({ jenis: "KK", file: fileKK });
    if (fileRapor instanceof File && fileRapor.size > 0) files.push({ jenis: "Rapor", file: fileRapor });
    for (const { file } of files) {
      const fileErr = validateFile(file);
      if (fileErr) return NextResponse.json({ error: fileErr }, { status: 400 });
    }

    const d = getDb();
    const all: any[] = await d.select().from(registrations);
    const nomor = `PPDB-2026-${String(all.length + 1).padStart(4, "0")}`;
    const row = { nomor, nama: body.nama, nisn: body.nisn, tempatLahir: body.tempatLahir, tanggalLahir: body.tanggalLahir, jenisKelamin: body.jenisKelamin, alamat: body.alamat, asalSekolah: body.asalSekolah, noHp: body.noHp, email: body.email, jalur: body.jalur, nilaiRapor: Number(body.nilaiRapor), status: "Menunggu", hasil: "Menunggu", alasan: "", createdAt: new Date().toISOString() };
    await d.insert(registrations).values(row);
    for (const { jenis, file } of files) {
      const saved = await saveUploadedFile(nomor, jenis, file);
      await d.insert(documents).values({
        registrationNomor: nomor,
        jenis,
        namaFile: file.name,
        ukuran: saved.ukuran,
        path: saved.pathRelatif,
        tipeFile: saved.tipeFile,
        createdAt: new Date().toISOString(),
      });
    }
    return NextResponse.json(row, { status: 201 });
  }

  // ---- Jalur lama: JSON (tetap didukung untuk uji API lama) ----
  const body = await req.json();
  const err = validasiData(body);
  if (err) return NextResponse.json({ error: err }, { status: 400 });
  const d = getDb();
  const all: any[] = await d.select().from(registrations);
  const nomor = `PPDB-2026-${String(all.length + 1).padStart(4, "0")}`;
  const row = { nomor, nama: body.nama, nisn: body.nisn, tempatLahir: body.tempatLahir, tanggalLahir: body.tanggalLahir, jenisKelamin: body.jenisKelamin, alamat: body.alamat, asalSekolah: body.asalSekolah, noHp: body.noHp, email: body.email, jalur: body.jalur, nilaiRapor: Number(body.nilaiRapor), status: "Menunggu", hasil: "Menunggu", alasan: "", createdAt: new Date().toISOString() };
  await d.insert(registrations).values(row);
  const docs: any[] = Array.isArray(body.documents) ? body.documents : [];
  for (const doc of docs) await d.insert(documents).values({ registrationNomor: nomor, jenis: doc.jenis, namaFile: doc.namaFile || "berkas.pdf", ukuran: Number(doc.ukuran || 0), path: doc.path || null, tipeFile: doc.tipeFile || null, createdAt: new Date().toISOString() });
  return NextResponse.json(row, { status: 201 });
}
export async function PATCH(req: Request) {
  await ensureDb();
  const body = await req.json();
  if (!body.nomor) return NextResponse.json({ error: "nomor wajib" }, { status: 400 });
  const d = getDb();
  const patch: any = {};
  if (body.status) patch.status = body.status;
  if (body.hasil) patch.hasil = body.hasil;
  if (body.alasan !== undefined) patch.alasan = body.alasan;
  await d.update(registrations).set(patch).where(eq(registrations.nomor, body.nomor));
  const rows: any[] = await d.select().from(registrations).where(eq(registrations.nomor, body.nomor));
  return NextResponse.json(rows[0] || null);
}
