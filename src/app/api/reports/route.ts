import { NextResponse, type NextRequest } from "next/server";
import { ensureDb } from "@/db/bootstrap";
import { DISTRICT, TEHSIL_BY_NAME, TOWN_BY_NAME } from "@/lib/sitapur";
import { isCategory, isSeverity, type RoadKind } from "@/lib/taxonomy";
import { clientIp, rateLimit } from "@/server/http";
import { createReport, listReports, serializeReport } from "@/server/report-service";

export const dynamic = "force-dynamic";

const HOUR = 3_600_000;

function fail(field: string, status = 400) {
  return NextResponse.json({ error: field }, { status });
}

const clean = (v: unknown, max: number): string =>
  typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "";

export async function GET(req: NextRequest) {
  try {
    await ensureDb();
    const sp = req.nextUrl.searchParams;
    const codes = (sp.get("codes") ?? "")
      .split(",")
      .map((c) => c.trim().toUpperCase())
      .filter((c) => /^STP-\d{4}-\d{5}$/.test(c))
      .slice(0, 50);
    const { items, total } = await listReports({
      category: sp.get("category") ?? undefined,
      tehsil: sp.get("tehsil") ?? undefined,
      status: sp.get("status") ?? undefined,
      areaType: sp.get("area") ?? undefined,
      department: sp.get("department") ?? undefined,
      q: (sp.get("q") ?? "").slice(0, 80) || undefined,
      sort: sp.get("sort") ?? undefined,
      codes: codes.length ? codes : undefined,
      limit: Number(sp.get("limit") ?? 24) || 24,
      offset: Number(sp.get("offset") ?? 0) || 0,
    });
    return NextResponse.json({ reports: items, total });
  } catch (err) {
    console.error("GET /api/reports failed", err);
    return NextResponse.json({ error: "server" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await ensureDb();
    if (!rateLimit(`report:${clientIp(req)}`, 10, HOUR)) {
      return NextResponse.json({ error: "rate" }, { status: 429 });
    }

    let body: Record<string, unknown>;
    try {
      body = (await req.json()) as Record<string, unknown>;
    } catch {
      return fail("body");
    }

    // Honeypot: real people never fill this hidden field.
    if (clean(body.website, 50)) return fail("body");

    const title = clean(body.title, 140);
    const description = clean(body.description, 1500);
    const locality = clean(body.locality, 300);
    const category = body.category;
    const severity = body.severity ?? "medium";
    const areaType = body.areaType === "rural" ? "rural" : body.areaType === "urban" ? "urban" : null;
    const tehsil = clean(body.tehsil, 40);
    const town = clean(body.town, 60) || null;
    const block = clean(body.block, 40) || null;
    const roadKindRaw = body.roadKind;
    const roadKind: RoadKind =
      roadKindRaw === "district" || roadKindRaw === "national" ? roadKindRaw : "local";

    if (!isCategory(category)) return fail("category");
    if (!isSeverity(severity)) return fail("severity");
    if (!areaType) return fail("areaType");
    if (title.length < 5) return fail("title");
    if (description.length < 10) return fail("description");
    if (!(tehsil in TEHSIL_BY_NAME)) return fail("tehsil");
    if (areaType === "urban") {
      if (!town || !(town in TOWN_BY_NAME) || TOWN_BY_NAME[town].tehsil !== tehsil) return fail("place");
    } else if (!block || !TEHSIL_BY_NAME[tehsil].blocks.includes(block)) {
      return fail("place");
    }
    if (locality.length < 3) return fail("locality");

    const photoUrl = typeof body.photoUrl === "string" ? body.photoUrl : "";
    if (!/^\/api\/photos\/\d+$/.test(photoUrl)) return fail("photo");

    let lat: number | null = null;
    let lng: number | null = null;
    if (typeof body.lat === "number" && typeof body.lng === "number" && Number.isFinite(body.lat) && Number.isFinite(body.lng)) {
      const b = DISTRICT.bounds;
      if (body.lat < b.minLat || body.lat > b.maxLat || body.lng < b.minLng || body.lng > b.maxLng) {
        return fail("location");
      }
      lat = body.lat;
      lng = body.lng;
    }

    const isAnonymous = body.isAnonymous === true;
    const reporterName = isAnonymous ? null : clean(body.reporterName, 80) || null;
    let reporterPhone: string | null = null;
    if (typeof body.reporterPhone === "string" && body.reporterPhone.trim()) {
      const digits = body.reporterPhone.replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "");
      if (!/^[6-9]\d{9}$/.test(digits)) return fail("phone");
      reporterPhone = digits;
    }

    const row = await createReport({
      title,
      description,
      category,
      severity,
      areaType,
      tehsil,
      block: areaType === "rural" ? block : null,
      town: areaType === "urban" ? town : null,
      locality,
      lat,
      lng,
      photoUrl,
      reporterName,
      reporterPhone,
      isAnonymous,
      roadKind: category === "road" ? roadKind : undefined,
    });

    return NextResponse.json({ report: serializeReport(row) }, { status: 201 });
  } catch (err) {
    console.error("POST /api/reports failed", err);
    return NextResponse.json({ error: "server" }, { status: 500 });
  }
}
