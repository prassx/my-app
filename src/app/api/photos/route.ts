import { NextResponse, type NextRequest } from "next/server";
import { ensureDb } from "@/db/bootstrap";
import { db } from "@/db";
import { photos } from "@/db/schema";
import { clientIp, rateLimit } from "@/server/http";

export const dynamic = "force-dynamic";

const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_BYTES = 8 * 1024 * 1024;

export async function POST(req: NextRequest) {
  try {
    await ensureDb();
    if (!rateLimit(`photo:${clientIp(req)}`, 40, 3_600_000)) {
      return NextResponse.json({ error: "rate" }, { status: 429 });
    }
    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File)) return NextResponse.json({ error: "file" }, { status: 400 });
    if (!ALLOWED.has(file.type)) return NextResponse.json({ error: "type" }, { status: 400 });
    if (file.size > MAX_BYTES || file.size === 0) {
      return NextResponse.json({ error: "size" }, { status: 400 });
    }
    const data = Buffer.from(await file.arrayBuffer());
    const [row] = await db
      .insert(photos)
      .values({ mimeType: file.type, size: data.length, data })
      .returning({ id: photos.id });
    return NextResponse.json({ id: row.id, url: `/api/photos/${row.id}` }, { status: 201 });
  } catch (err) {
    console.error("POST /api/photos failed", err);
    return NextResponse.json({ error: "server" }, { status: 500 });
  }
}
