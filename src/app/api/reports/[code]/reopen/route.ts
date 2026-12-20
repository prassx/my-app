import { NextResponse, type NextRequest } from "next/server";
import { ensureDb } from "@/db/bootstrap";
import { clientIp, rateLimit } from "@/server/http";
import { getReportByCode, reopenReport, serializeReport } from "@/server/report-service";

export const dynamic = "force-dynamic";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ code: string }> },
) {
  try {
    await ensureDb();
    if (!rateLimit(`reopen:${clientIp(req)}`, 10, 3_600_000)) {
      return NextResponse.json({ error: "rate" }, { status: 429 });
    }
    const { code } = await params;
    const row = await getReportByCode(code);
    if (!row) return NextResponse.json({ error: "not_found" }, { status: 404 });
    if (row.status !== "resolved") return NextResponse.json({ error: "not_resolved" }, { status: 400 });

    let note = "";
    try {
      const body = (await req.json()) as { note?: unknown };
      if (typeof body.note === "string") note = body.note.replace(/\s+/g, " ").trim().slice(0, 400);
    } catch {
      // no body is fine
    }
    const updated = await reopenReport(code, note);
    return NextResponse.json({ report: updated ? serializeReport(updated) : null });
  } catch (err) {
    console.error("POST /api/reports/[code]/reopen failed", err);
    return NextResponse.json({ error: "server" }, { status: 500 });
  }
}
