import { NextResponse } from "next/server";
import { ensureDb, getDb } from "@/db";
import { examParticipants, registrations } from "@/db/schema";
import { eq, and } from "drizzle-orm";
export async function GET(req: Request) {
  await ensureDb();
  const p = new URL(req.url).searchParams;
  const d = getDb();
  let rows: any[];
  if (p.get("sessionId")) rows = await d.select().from(examParticipants).where(eq(examParticipants.sessionId, Number(p.get("sessionId"))));
  else if (p.get("nomor")) rows = await d.select().from(examParticipants).where(eq(examParticipants.nomorPendaftaran, p.get("nomor")!));
  else rows = await d.select().from(examParticipants);
  return NextResponse.json(rows);
}
export async function POST(req: Request) {
  await ensureDb();
  const b = await req.json();
  if (!b.sessionId || !b.nomorPendaftaran) return NextResponse.json({ error: "sessionId dan nomorPendaftaran wajib" }, { status: 400 });
  const d = getDb();
  const reg: any[] = await d.select().from(registrations).where(eq(registrations.nomor, b.nomorPendaftaran));
  if (!reg.length) return NextResponse.json({ error: "Pendaftar tidak ditemukan" }, { status: 404 });
  if (reg[0].status !== "Diverifikasi") return NextResponse.json({ error: "Hanya pendaftar yang berkasnya sudah diperiksa yang bisa dimasukkan ke jadwal ujian" }, { status: 400 });
  const dup: any[] = await d.select().from(examParticipants).where(and(eq(examParticipants.sessionId, Number(b.sessionId)), eq(examParticipants.nomorPendaftaran, b.nomorPendaftaran)));
  if (dup.length) return NextResponse.json({ error: "Peserta sudah terdaftar di sesi ini" }, { status: 400 });
  const row = { sessionId: Number(b.sessionId), nomorPendaftaran: b.nomorPendaftaran, nama: reg[0].nama, sudahUjian: 0, nilai: null, createdAt: new Date().toISOString() };
  await d.insert(examParticipants).values(row);
  return NextResponse.json(row, { status: 201 });
}
