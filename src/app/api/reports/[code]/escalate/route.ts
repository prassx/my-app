import { NextResponse, type NextRequest } from "next/server";
import { ensureDb } from "@/db/bootstrap";
import { OPEN_STATUSES } from "@/lib/taxonomy";
import { clientIp, rateLimit } from "@/server/http";
import { escalateReport, getReportByCode, serializeReport } from "@/server/report-service";

export const dynamic = "force-dynamic";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ code: string }> },
) {
  try {
    await ensureDb();
    if (!rateLimit(`escalate:${clientIp(req)}`, 20, 3_600_000)) {
      return NextResponse.json({ error: "rate" }, { status: 429 });
    }
    const { code } = await params;
    const row = await getReportByCode(code);
    if (!row) return NextResponse.json({ error: "not_found" }, { status: 404 });
    if (!(OPEN_STATUSES as string[]).includes(row.status)) {
      return NextResponse.json({ error: "closed" }, { status: 400 });
    }
    if (row.escalatedAt) return NextResponse.json({ error: "already" }, { status: 400 });

    const ageHours = (Date.now() - new Date(row.createdAt).getTime()) / 3_600_000;
    if (ageHours < 24 && new Date(row.dueAt).getTime() > Date.now()) {
      return NextResponse.json({ error: "early" }, { status: 400 });
    }

    let note = "";
    try {
      const body = (await req.json()) as { note?: unknown };
      if (typeof body.note === "string") note = body.note.replace(/\s+/g, " ").trim().slice(0, 400);
    } catch {
      // no body is fine
    }
    const updated = await escalateReport(code, note);
    return NextResponse.json({ report: updated ? serializeReport(updated) : null });
  } catch (err) {
    console.error("POST /api/reports/[code]/escalate failed", err);
    return NextResponse.json({ error: "server" }, { status: 500 });
  }
}
