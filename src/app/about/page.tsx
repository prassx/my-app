import type { Metadata } from "next";
import { AboutClient } from "@/components/AboutClient";

export const metadata: Metadata = {
  title: "How it works",
  description: "Which office handles what in Sitapur district, deadlines and helplines.",
};

export default function AboutPage() {
  return <AboutClient />;
}
