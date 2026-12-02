import { NextResponse } from "next/server";
import { ensureDb, getDb } from "@/db";
import { documents } from "@/db/schema";
import { eq } from "drizzle-orm";
import path from "path";
import fs from "fs/promises";
import { contentTypeFor, resolveStoredPath } from "@/lib/upload";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  await ensureDb();
  const { id } = await params;
  const docId = Number(id);
  if (!Number.isInteger(docId)) {
    return NextResponse.json({ error: "Berkas tidak ditemukan." }, { status: 404 });
  }
  const d = getDb();
  const rows: any[] = await d.select().from(documents).where(eq(documents.id, docId));
  const doc = rows[0];
  if (!doc || !doc.path) {
    return NextResponse.json({ error: "Berkas tidak ditemukan." }, { status: 404 });
  }
  // Cegah path traversal: path hasil resolve harus tetap di dalam data/uploads.
  const abs = resolveStoredPath(doc.path);
  if (!abs) {
    return NextResponse.json({ error: "Berkas tidak ditemukan." }, { status: 404 });
  }
  let buffer: Buffer;
  try {
    buffer = await fs.readFile(abs);
  } catch {
    return NextResponse.json({ error: "Berkas tidak ditemukan." }, { status: 404 });
  }
  const namaAman = String(doc.namaFile || "berkas").replace(/["\r\n]/g, "_");
  return new NextResponse(buffer as any, {
    status: 200,
    headers: {
      "Content-Type": contentTypeFor(path.extname(doc.namaFile || ""), doc.tipeFile),
      "Content-Disposition": `inline; filename="${namaAman}"`,
      "Cache-Control": "no-store",
      "Content-Length": String(buffer.length),
    },
  });
}
