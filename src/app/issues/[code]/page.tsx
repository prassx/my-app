import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { IssueDetailClient } from "@/components/IssueDetailClient";
import { ensureDb } from "@/db/bootstrap";
import { getReportDetail } from "@/server/report-service";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ code: string }>;
}): Promise<Metadata> {
  const { code } = await params;
  return { title: `Complaint ${decodeURIComponent(code).toUpperCase()}` };
}

export default async function IssuePage({ params }: { params: Promise<{ code: string }> }) {
  await ensureDb();
  const { code } = await params;
  const detail = await getReportDetail(decodeURIComponent(code));
  if (!detail) notFound();
  return <IssueDetailClient initial={detail} now={new Date().toISOString()} />;
}
