import { NextResponse } from "next/server";
import { ensureDb, getDb } from "@/db";
import { documents } from "@/db/schema";
import { eq } from "drizzle-orm";

/** Tambah tautan "url" ke berkas, kalau file aslinya memang tersimpan. */
function withUrl(row: any) {
  return {
    ...row,
    url: row.path ? `/api/documents/${row.id}/file` : null,
  };
}

export async function GET(req: Request) {
  await ensureDb();
  const nomor = new URL(req.url).searchParams.get("nomor");
  const d = getDb();
  const rows = nomor ? await d.select().from(documents).where(eq(documents.registrationNomor, nomor)) : await d.select().from(documents);
  return NextResponse.json(rows.map(withUrl));
}
export async function POST(req: Request) {
  await ensureDb();
  const b = await req.json();
  if (!b.registrationNomor || !b.jenis || !b.namaFile) return NextResponse.json({ error: "registrationNomor, jenis, namaFile wajib" }, { status: 400 });
  const d = getDb();
  await d.insert(documents).values({ registrationNomor: b.registrationNomor, jenis: b.jenis, namaFile: b.namaFile, ukuran: Number(b.ukuran || 0), path: b.path || null, tipeFile: b.tipeFile || null, createdAt: new Date().toISOString() });
  return NextResponse.json({ ok: true }, { status: 201 });
}
