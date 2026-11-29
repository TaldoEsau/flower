/**
 * Aplica supabase/migrations/001_gift_deliveries.sql
 * Requer DATABASE_URL (URI do Postgres do Supabase).
 *
 * Project Settings → Database → Connection string (URI)
 * npm run db:setup
 */
import { readFileSync } from "node:fs";
import postgres from "postgres";

const url = process.env.DATABASE_URL?.trim();
if (!url) {
  console.error("Defina DATABASE_URL no .env.local (connection string do Supabase).");
  console.error("Ou cole o SQL em: supabase/migrations/001_gift_deliveries.sql");
  process.exit(1);
}

const sqlFile = new URL("../supabase/migrations/001_gift_deliveries.sql", import.meta.url);
const body = readFileSync(sqlFile, "utf8");
const sql = postgres(url, { max: 1, ssl: "require" });

try {
  await sql.unsafe(body);
  console.log("Migration aplicada com sucesso.");
} finally {
  await sql.end({ timeout: 5 });
}
