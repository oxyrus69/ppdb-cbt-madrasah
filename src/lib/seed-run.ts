import { ensureDb } from "../db";
async function main() { await ensureDb(); console.log("Seed selesai. DB siap di data/ppdb.db (atau DATABASE_URL)."); process.exit(0); }
main().catch((e) => { console.error(e); process.exit(1); });
