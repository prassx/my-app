import { HomeClient } from "@/components/HomeClient";
import { ensureDb } from "@/db/bootstrap";
import { getStats, listReports } from "@/server/report-service";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  await ensureDb();
  const [stats, recent] = await Promise.all([
    getStats(),
    listReports({ sort: "newest", limit: 6 }),
  ]);
  return <HomeClient stats={stats} recent={recent.items} />;
}
