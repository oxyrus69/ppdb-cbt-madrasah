import { NextResponse } from "next/server";
import { ensureDb, getDb } from "@/db";
import { registrations, documents } from "@/db/schema";
import { eq, like, or } from "drizzle-orm";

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
export async function POST(req: Request) {
  await ensureDb();
  const body = await req.json();
  const required = ["nama", "nisn", "tempatLahir", "tanggalLahir", "jenisKelamin", "alamat", "asalSekolah", "noHp", "email", "jalur"];
  for (const f of required) if (!body[f]) return NextResponse.json({ error: "Ada data yang belum diisi." }, { status: 400 });
  if (isNaN(Number(body.nilaiRapor)) || Number(body.nilaiRapor) < 0 || Number(body.nilaiRapor) > 100) return NextResponse.json({ error: "Nilai rapor harus 0-100" }, { status: 400 });
  const d = getDb();
  const all: any[] = await d.select().from(registrations);
  const nomor = `PPDB-2026-${String(all.length + 1).padStart(4, "0")}`;
  const row = { nomor, nama: body.nama, nisn: body.nisn, tempatLahir: body.tempatLahir, tanggalLahir: body.tanggalLahir, jenisKelamin: body.jenisKelamin, alamat: body.alamat, asalSekolah: body.asalSekolah, noHp: body.noHp, email: body.email, jalur: body.jalur, nilaiRapor: Number(body.nilaiRapor), status: "Menunggu", hasil: "Menunggu", alasan: "", createdAt: new Date().toISOString() };
  await d.insert(registrations).values(row);
  const docs: any[] = Array.isArray(body.documents) ? body.documents : [];
  for (const doc of docs) await d.insert(documents).values({ registrationNomor: nomor, jenis: doc.jenis, namaFile: doc.namaFile || "berkas.pdf", ukuran: Number(doc.ukuran || 0), createdAt: new Date().toISOString() });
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
