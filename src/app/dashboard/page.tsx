import type { Metadata } from "next";
import { DashboardClient } from "@/components/DashboardClient";
import { ensureDb } from "@/db/bootstrap";
import { getStats } from "@/server/report-service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "District dashboard",
  description: "Live performance of Sitapur district offices on citizen complaints.",
};

export default async function DashboardPage() {
  await ensureDb();
  const stats = await getStats();
  return <DashboardClient stats={stats} />;
}
