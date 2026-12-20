import type { Metadata } from "next";
import { OfficialsClient } from "@/components/OfficialsClient";
import { ensureDb } from "@/db/bootstrap";
import { ALL_DEPARTMENTS, getOfficialSession } from "@/lib/auth";
import { listReports } from "@/server/report-service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Officials' desk",
};

export default async function OfficialsPage() {
  await ensureDb();
  const session = await getOfficialSession();
  const initial = session
    ? (
        await listReports({
          department: session.department === ALL_DEPARTMENTS ? undefined : session.department,
          sort: "urgent",
          limit: 100,
        })
      ).items
    : [];
  // The key remounts the desk when the signed-in office changes, so it starts from the new queue.
  return (
    <OfficialsClient
      key={session?.department ?? "signed-out"}
      session={session}
      initial={initial}
    />
  );
}
