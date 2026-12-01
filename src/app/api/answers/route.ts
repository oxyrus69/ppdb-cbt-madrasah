import { NextResponse } from "next/server";
import { ensureDb, getDb } from "@/db";
import { studentAnswers, questionBanks, examParticipants } from "@/db/schema";
import { eq, and } from "drizzle-orm";

// POST: simpan jawaban + koreksi otomatis PG. Body: {sessionId, nomorPendaftaran, answers:[{questionId, jawaban}]}
export async function POST(req: Request) {
  await ensureDb();
  const b = await req.json();
  if (!b.sessionId || !b.nomorPendaftaran || !Array.isArray(b.answers)) return NextResponse.json({ error: "sessionId, nomorPendaftaran, answers wajib" }, { status: 400 });
  const d = getDb();
  const qs: any[] = await d.select().from(questionBanks);
  const pg = qs.filter((q: any) => q.tipe === "PG");
  const perPg = pg.length ? 100 / pg.length : 0;
  let benar = 0, perluManual = 0;
  for (const a of b.answers) {
    const q = qs.find((x: any) => x.id === Number(a.questionId));
    if (!q) continue;
    let isBenar = 0, nilai: number | null = null;
    if (q.tipe === "PG") { isBenar = String(a.jawaban).trim().toUpperCase() === String(q.kunci).trim().toUpperCase() ? 1 : 0; if (isBenar) benar++; nilai = isBenar ? perPg : 0; }
    else { perluManual = 1; nilai = null; }
    const ex: any[] = await d.select().from(studentAnswers).where(and(eq(studentAnswers.sessionId, Number(b.sessionId)), eq(studentAnswers.nomorPendaftaran, b.nomorPendaftaran), eq(studentAnswers.questionId, Number(a.questionId))));
    if (ex.length) await d.update(studentAnswers).set({ jawaban: String(a.jawaban), benar: isBenar, nilai }).where(eq(studentAnswers.id, ex[0].id));
    else await d.insert(studentAnswers).values({ sessionId: Number(b.sessionId), nomorPendaftaran: b.nomorPendaftaran, questionId: Number(a.questionId), jawaban: String(a.jawaban), benar: isBenar, nilai, createdAt: new Date().toISOString() });
  }
  const nilaiAkhir = pg.length ? Math.round((benar / pg.length) * 100 * 100) / 100 : 0;
  const part: any[] = await d.select().from(examParticipants).where(and(eq(examParticipants.sessionId, Number(b.sessionId)), eq(examParticipants.nomorPendaftaran, b.nomorPendaftaran)));
  if (part.length) await d.update(examParticipants).set({ sudahUjian: 1, nilai: nilaiAkhir }).where(eq(examParticipants.id, part[0].id));
  return NextResponse.json({ ok: true, nilaiPG: nilaiAkhir, benarPG: benar, totalPG: pg.length, perluKoreksiManual: perluManual === 1 });
}
export async function GET(req: Request) {
  await ensureDb();
  const p = new URL(req.url).searchParams;
  const d = getDb();
  let rows: any[];
  if (p.get("nomor") && p.get("sessionId")) rows = await d.select().from(studentAnswers).where(and(eq(studentAnswers.nomorPendaftaran, p.get("nomor")!), eq(studentAnswers.sessionId, Number(p.get("sessionId")))));
  else if (p.get("nomor")) rows = await d.select().from(studentAnswers).where(eq(studentAnswers.nomorPendaftaran, p.get("nomor")!));
  else if (p.get("sessionId")) rows = await d.select().from(studentAnswers).where(eq(studentAnswers.sessionId, Number(p.get("sessionId"))));
  else rows = await d.select().from(studentAnswers);
  return NextResponse.json(rows);
}
