import type { Metadata } from "next";
import { FeedClient } from "@/components/FeedClient";
import { ensureDb } from "@/db/bootstrap";
import { isCategory, isDepartment, isStatus } from "@/lib/taxonomy";
import { TEHSIL_BY_NAME } from "@/lib/sitapur";
import { listReports } from "@/server/report-service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Complaints",
  description: "Public register of civic complaints in Sitapur district with status and deadlines.",
};

export default async function IssuesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; tehsil?: string; status?: string; department?: string }>;
}) {
  await ensureDb();
  const sp = await searchParams;
  const initialFilters = {
    category: sp.category && isCategory(sp.category) ? sp.category : undefined,
    tehsil: sp.tehsil && sp.tehsil in TEHSIL_BY_NAME ? sp.tehsil : undefined,
    status: sp.status && (isStatus(sp.status) || sp.status === "open") ? sp.status : undefined,
    department: sp.department && isDepartment(sp.department) ? sp.department : undefined,
  };
  const { items, total } = await listReports({
    category: initialFilters.category,
    tehsil: initialFilters.tehsil,
    status: initialFilters.status,
    department: initialFilters.department,
    sort: "newest",
    limit: 24,
  });
  return <FeedClient initial={items} initialTotal={total} initialFilters={initialFilters} />;
}
