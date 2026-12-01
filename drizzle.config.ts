import { defineConfig } from "drizzle-kit";
const url = process.env.DATABASE_URL || "file:./data/ppdb.db";
const isPg = url.startsWith("postgres://") || url.startsWith("postgresql://");
export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dialect: isPg ? "postgresql" : "sqlite",
  dbCredentials: isPg ? { url } : { url },
});
