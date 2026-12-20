import { sql } from "drizzle-orm";
import { db } from "@/db";
import { ensureDb } from "@/db/bootstrap";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    // Creates the tables and loads the demo complaints on a fresh database.
    await ensureDb();
    await db.execute(sql`select 1`);
    return Response.json({ ok: true });
  } catch (err) {
    console.error("health check failed", err);
    return Response.json({ ok: false }, { status: 500 });
  }
}
