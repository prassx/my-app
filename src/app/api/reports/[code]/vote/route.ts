import { NextResponse, type NextRequest } from "next/server";
import { ensureDb } from "@/db/bootstrap";
import { clientIp, rateLimit, voterKey } from "@/server/http";
import { toggleVote } from "@/server/report-service";

export const dynamic = "force-dynamic";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ code: string }> },
) {
  try {
    await ensureDb();
    if (!rateLimit(`vote:${clientIp(req)}`, 60, 3_600_000)) {
      return NextResponse.json({ error: "rate" }, { status: 429 });
    }
    const { code } = await params;
    const result = await toggleVote(code, voterKey(req));
    if (!result) return NextResponse.json({ error: "not_found" }, { status: 404 });
    return NextResponse.json(result);
  } catch (err) {
    console.error("POST /api/reports/[code]/vote failed", err);
    return NextResponse.json({ error: "server" }, { status: 500 });
  }
}
