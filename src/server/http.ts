import { createHash } from "crypto";
import type { NextRequest } from "next/server";

export function clientIp(req: NextRequest): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return req.headers.get("x-real-ip") ?? "127.0.0.1";
}

/** Pseudonymous key used to stop the same device voting twice. No personal data is stored. */
export function voterKey(req: NextRequest): string {
  const ua = req.headers.get("user-agent") ?? "";
  return createHash("sha256").update(`${clientIp(req)}|${ua}`).digest("hex").slice(0, 40);
}

const buckets = new Map<string, number[]>();

/** Simple in-memory rate limiter. Returns true when the request is allowed. */
export function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const hits = (buckets.get(key) ?? []).filter((t) => now - t < windowMs);
  if (hits.length >= limit) {
    buckets.set(key, hits);
    return false;
  }
  hits.push(now);
  buckets.set(key, hits);
  if (buckets.size > 5000) {
    for (const [k, v] of buckets) {
      if (!v.some((t) => now - t < windowMs)) buckets.delete(k);
    }
  }
  return true;
}
