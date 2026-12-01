import { NextResponse } from "next/server";
import { ensureDb, getDb } from "@/db";
import { questionBanks } from "@/db/schema";
import { eq, and } from "drizzle-orm";
export async function GET(req: Request) {
  await ensureDb();
  const p = new URL(req.url).searchParams;
  const d = getDb();
  let rows: any[];
  if (p.get("mapel") && p.get("tipe")) rows = await d.select().from(questionBanks).where(and(eq(questionBanks.mapel, p.get("mapel")!), eq(questionBanks.tipe, p.get("tipe")!)));
  else if (p.get("mapel")) rows = await d.select().from(questionBanks).where(eq(questionBanks.mapel, p.get("mapel")!));
  else if (p.get("tipe")) rows = await d.select().from(questionBanks).where(eq(questionBanks.tipe, p.get("tipe")!));
  else rows = await d.select().from(questionBanks);
  return NextResponse.json(rows.map((r: any) => ({ ...r, opsi: JSON.parse(r.opsi || "[]"), pasangan: JSON.parse(r.pasangan || "[]") })));
}
export async function POST(req: Request) {
  await ensureDb();
  const b = await req.json();
  if (!b.mapel || !b.tipe || !b.pertanyaan) return NextResponse.json({ error: "Mata pelajaran, jenis soal, dan pertanyaan wajib diisi." }, { status: 400 });
  const d = getDb();
  const row = { mapel: b.mapel, tipe: b.tipe, pertanyaan: b.pertanyaan, opsi: JSON.stringify(b.opsi || []), kunci: b.kunci || "", pasangan: JSON.stringify(b.pasangan || []), kesulitan: b.kesulitan || "Sedang", kisiKisi: b.kisiKisi || "", mediaUrl: b.mediaUrl || "", createdAt: new Date().toISOString() };
  const res: any = await d.insert(questionBanks).values(row).returning();
  return NextResponse.json(res[0] || row, { status: 201 });
}
