import { NextResponse, type NextRequest } from "next/server";
import { ensureDb } from "@/db/bootstrap";
import { ALL_DEPARTMENTS, OFFICIAL_COOKIE, accessCode, signSession } from "@/lib/auth";
import { isDepartment } from "@/lib/taxonomy";
import { clientIp, rateLimit } from "@/server/http";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    await ensureDb();
    if (!rateLimit(`login:${clientIp(req)}`, 20, 600_000)) {
      return NextResponse.json({ error: "rate" }, { status: 429 });
    }
    let body: { department?: unknown; code?: unknown };
    try {
      body = (await req.json()) as { department?: unknown; code?: unknown };
    } catch {
      return NextResponse.json({ error: "body" }, { status: 400 });
    }
    const department = body.department;
    const code = typeof body.code === "string" ? body.code.trim() : "";
    if (department !== ALL_DEPARTMENTS && !isDepartment(department)) {
      return NextResponse.json({ error: "department" }, { status: 400 });
    }
    if (code !== accessCode()) {
      return NextResponse.json({ error: "code" }, { status: 401 });
    }
    const res = NextResponse.json({ ok: true, department });
    res.cookies.set(OFFICIAL_COOKIE, signSession(department), {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 12,
      secure: process.env.NODE_ENV === "production",
    });
    return res;
  } catch (err) {
    console.error("POST /api/official/login failed", err);
    return NextResponse.json({ error: "server" }, { status: 500 });
  }
}
