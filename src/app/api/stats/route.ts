import { NextResponse } from "next/server";
import { ensureDb } from "@/db/bootstrap";
import { getStats } from "@/server/report-service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await ensureDb();
    return NextResponse.json(await getStats());
  } catch (err) {
    console.error("GET /api/stats failed", err);
    return NextResponse.json({ error: "server" }, { status: 500 });
  }
}
