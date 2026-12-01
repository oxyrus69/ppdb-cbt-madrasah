import { NextResponse } from "next/server";
import { ensureDb, getDb } from "@/db";
import { examSessions } from "@/db/schema";
import { eq } from "drizzle-orm";
export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  await ensureDb();
  const { id } = await params; const b = await req.json(); const d = getDb();
  const patch: any = {};
  for (const k of ["nama", "mapel", "tanggal", "token", "status"]) if (b[k] !== undefined) patch[k] = b[k];
  if (b.durasiMenit !== undefined) patch.durasiMenit = Number(b.durasiMenit);
  await d.update(examSessions).set(patch).where(eq(examSessions.id, Number(id)));
  return NextResponse.json({ ok: true });
}
export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  await ensureDb();
  const { id } = await params; const d = getDb();
  await d.delete(examSessions).where(eq(examSessions.id, Number(id)));
  return NextResponse.json({ ok: true });
}
