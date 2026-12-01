import { NextResponse } from "next/server";
import { ensureDb, getDb } from "@/db";
import { questionBanks } from "@/db/schema";
import { eq } from "drizzle-orm";
export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  await ensureDb();
  const { id } = await params; const b = await req.json(); const d = getDb();
  const patch: any = {};
  for (const k of ["mapel", "tipe", "pertanyaan", "kunci", "kesulitan", "kisiKisi", "mediaUrl"]) if (b[k] !== undefined) patch[k] = b[k];
  if (b.opsi !== undefined) patch.opsi = JSON.stringify(b.opsi);
  if (b.pasangan !== undefined) patch.pasangan = JSON.stringify(b.pasangan);
  await d.update(questionBanks).set(patch).where(eq(questionBanks.id, Number(id)));
  return NextResponse.json({ ok: true });
}
export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  await ensureDb();
  const { id } = await params; const d = getDb();
  await d.delete(questionBanks).where(eq(questionBanks.id, Number(id)));
  return NextResponse.json({ ok: true });
}
