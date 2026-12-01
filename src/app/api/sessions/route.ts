import { NextResponse } from "next/server";
import { ensureDb, getDb } from "@/db";
import { examSessions } from "@/db/schema";
import { eq } from "drizzle-orm";
export async function GET(req: Request) {
  await ensureDb();
  const id = new URL(req.url).searchParams.get("id");
  const d = getDb();
  const rows = id ? await d.select().from(examSessions).where(eq(examSessions.id, Number(id))) : await d.select().from(examSessions);
  return NextResponse.json(rows);
}
export async function POST(req: Request) {
  await ensureDb();
  const b = await req.json();
  if (!b.nama || !b.mapel || !b.tanggal || !b.token) return NextResponse.json({ error: "Nama, jenis ujian, tanggal, dan kode ujian wajib diisi." }, { status: 400 });
  const d = getDb();
  const row = { nama: b.nama, mapel: b.mapel, tanggal: b.tanggal, durasiMenit: Number(b.durasiMenit || 90), token: b.token, status: b.status || "Aktif", createdAt: new Date().toISOString() };
  const res: any = await d.insert(examSessions).values(row).returning();
  return NextResponse.json(res[0] || row, { status: 201 });
}
