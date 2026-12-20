import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { DEPARTMENT_BY_ID, isDepartment, type DepartmentId } from "./taxonomy";

export const OFFICIAL_COOKIE = "sitapur_official";
export const ALL_DEPARTMENTS = "all";

function secret(): string {
  return process.env.SESSION_SECRET || process.env.DATABASE_URL || "sitapur-samadhan-dev-secret";
}

/** Shared access code for the officials' desk. Override with OFFICIAL_ACCESS_CODE. */
export function accessCode(): string {
  return process.env.OFFICIAL_ACCESS_CODE || "1076";
}

export function signSession(department: string): string {
  const payload = `${department}.${Date.now().toString(36)}`;
  const sig = createHmac("sha256", secret()).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

export type OfficialSession = { department: DepartmentId | typeof ALL_DEPARTMENTS };

export function verifySession(token: string | undefined | null): OfficialSession | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [department, issued, sig] = parts;
  const expected = createHmac("sha256", secret()).update(`${department}.${issued}`).digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  if (department !== ALL_DEPARTMENTS && !(department in DEPARTMENT_BY_ID)) return null;
  return { department: department as OfficialSession["department"] };
}

export async function getOfficialSession(): Promise<OfficialSession | null> {
  const store = await cookies();
  return verifySession(store.get(OFFICIAL_COOKIE)?.value);
}
