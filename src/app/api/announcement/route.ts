import { NextResponse } from "next/server";
import { ensureDb, getDb } from "@/db";
import { registrations, documents } from "@/db/schema";
import { eq } from "drizzle-orm";
export async function GET(req: Request) {
  await ensureDb();
  const nomor = new URL(req.url).searchParams.get("nomor");
  if (!nomor) return NextResponse.json({ error: "Parameter nomor wajib" }, { status: 400 });
  const d = getDb();
  const rows: any[] = await d.select().from(registrations).where(eq(registrations.nomor, nomor));
  if (!rows.length) return NextResponse.json({ error: "Nomor pendaftaran tidak ditemukan" }, { status: 404 });
  const docs: any[] = await d.select().from(documents).where(eq(documents.registrationNomor, nomor));
  return NextResponse.json({ ...rows[0], documents: docs });
}
