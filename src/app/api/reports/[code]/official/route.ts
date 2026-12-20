import { NextResponse, type NextRequest } from "next/server";
import { ensureDb } from "@/db/bootstrap";
import { ALL_DEPARTMENTS, getOfficialSession } from "@/lib/auth";
import { DEPARTMENT_BY_ID, isDepartment } from "@/lib/taxonomy";
import { applyOfficialAction, getReportByCode, serializeReport, type OfficialAction } from "@/server/report-service";

export const dynamic = "force-dynamic";

const clean = (v: unknown, max: number): string =>
  typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ code: string }> },
) {
  try {
    await ensureDb();
    const session = await getOfficialSession();
    if (!session) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

    const { code } = await params;
    const row = await getReportByCode(code);
    if (!row) return NextResponse.json({ error: "not_found" }, { status: 404 });
    if (session.department !== ALL_DEPARTMENTS && row.department !== session.department) {
      return NextResponse.json({ error: "forbidden" }, { status: 403 });
    }

    let body: Record<string, unknown>;
    try {
      body = (await req.json()) as Record<string, unknown>;
    } catch {
      return NextResponse.json({ error: "body" }, { status: 400 });
    }

    const type = body.type;
    const note = clean(body.note, 800);
    const assignedTo = clean(body.assignedTo, 120);
    let action: OfficialAction;

    switch (type) {
      case "acknowledge":
        action = { type, note, assignedTo };
        break;
      case "start":
        action = { type, note, assignedTo };
        break;
      case "resolve": {
        if (note.length < 5) return NextResponse.json({ error: "note" }, { status: 400 });
        const photoUrl = typeof body.photoUrl === "string" ? body.photoUrl : "";
        action = { type, note, photoUrl: /^\/api\/photos\/\d+$/.test(photoUrl) ? photoUrl : null };
        break;
      }
      case "reject":
        if (note.length < 5) return NextResponse.json({ error: "note" }, { status: 400 });
        action = { type, note };
        break;
      case "reassign":
        if (!isDepartment(body.department)) return NextResponse.json({ error: "department" }, { status: 400 });
        action = { type, department: body.department, note: note || "Transferred for jurisdiction." };
        break;
      case "comment":
        if (!note) return NextResponse.json({ error: "note" }, { status: 400 });
        action = { type, note };
        break;
      default:
        return NextResponse.json({ error: "type" }, { status: 400 });
    }

    const actor =
      session.department === ALL_DEPARTMENTS
        ? "District control room"
        : `${DEPARTMENT_BY_ID[session.department].short} desk`;

    const updated = await applyOfficialAction(code, action, actor);
    return NextResponse.json({ report: updated ? serializeReport(updated) : null });
  } catch (err) {
    console.error("PATCH /api/reports/[code]/official failed", err);
    return NextResponse.json({ error: "server" }, { status: 500 });
  }
}
