import type { Metadata } from "next";
import { ReportForm } from "@/components/ReportForm";

export const metadata: Metadata = {
  title: "Report an issue",
  description: "Report a civic problem in Sitapur district with a photo and location.",
};

export default async function ReportPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const sp = await searchParams;
  return <ReportForm initialCategory={sp.category} />;
}
