import type { Metadata } from "next";
import { TrackClient } from "@/components/TrackClient";
import { ensureDb } from "@/db/bootstrap";
import { listReports } from "@/server/report-service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Track a complaint",
};

export default async function TrackPage() {
  await ensureDb();
  const { items } = await listReports({ sort: "newest", limit: 3 });
  return <TrackClient examples={items.map((r) => r.code)} />;
}
