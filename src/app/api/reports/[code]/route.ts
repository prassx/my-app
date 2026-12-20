import { NextResponse, type NextRequest } from "next/server";
import { ensureDb } from "@/db/bootstrap";
import { voterKey } from "@/server/http";
import { getReportDetail } from "@/server/report-service";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ code: string }> },
) {
  try {
    await ensureDb();
    const { code } = await params;
    const detail = await getReportDetail(code, voterKey(req));
    if (!detail) return NextResponse.json({ error: "not_found" }, { status: 404 });
    return NextResponse.json(detail);
  } catch (err) {
    console.error("GET /api/reports/[code] failed", err);
    return NextResponse.json({ error: "server" }, { status: 500 });
  }
}
