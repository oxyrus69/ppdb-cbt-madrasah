import { NextResponse } from "next/server";
import { ensureDb, getDb } from "@/db";
import { documents } from "@/db/schema";
import { eq } from "drizzle-orm";
export async function GET(req: Request) {
  await ensureDb();
  const nomor = new URL(req.url).searchParams.get("nomor");
  const d = getDb();
  const rows = nomor ? await d.select().from(documents).where(eq(documents.registrationNomor, nomor)) : await d.select().from(documents);
  return NextResponse.json(rows);
}
export async function POST(req: Request) {
  await ensureDb();
  const b = await req.json();
  if (!b.registrationNomor || !b.jenis || !b.namaFile) return NextResponse.json({ error: "registrationNomor, jenis, namaFile wajib" }, { status: 400 });
  const d = getDb();
  await d.insert(documents).values({ registrationNomor: b.registrationNomor, jenis: b.jenis, namaFile: b.namaFile, ukuran: Number(b.ukuran || 0), createdAt: new Date().toISOString() });
  return NextResponse.json({ ok: true }, { status: 201 });
}
