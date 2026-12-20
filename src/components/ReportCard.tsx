"use client";

import Link from "next/link";
import { useState } from "react";
import { Building2, MapPin, ThumbsUp } from "lucide-react";
import { timeAgo } from "@/lib/i18n";
import { placeLabel } from "@/lib/labels";
import type { ReportPublic } from "@/lib/reports";
import { CATEGORY_BY_ID, DEPARTMENT_BY_ID } from "@/lib/taxonomy";
import { DeadlineChip, SeverityBadge, StatusStamp } from "./badges";
import { CategoryIcon } from "./CategoryIcon";
import { useI18n } from "./LanguageProvider";

export function ReportCard({
  report,
  onVoted,
}: {
  report: ReportPublic;
  onVoted?: (code: string, votes: number, voted: boolean) => void;
}) {
  const { lang, t, tr } = useI18n();
  const [votes, setVotes] = useState(report.votes);
  const [voted, setVoted] = useState(false);
  const [busy, setBusy] = useState(false);
  const cat = CATEGORY_BY_ID[report.category];
  const dept = DEPARTMENT_BY_ID[report.department];

  async function vote() {
    if (busy) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/reports/${report.code}/vote`, { method: "POST" });
      if (res.ok) {
        const data = (await res.json()) as { votes: number; voted: boolean };
        setVotes(data.votes);
        setVoted(data.voted);
        onVoted?.(report.code, data.votes, data.voted);
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-line bg-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <Link href={`/issues/${report.code}`} className="relative block aspect-[4/3] overflow-hidden bg-paper-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={report.photoUrl}
          alt={report.title}
          loading="lazy"
          className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
        />
        <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-ink shadow-sm">
          <CategoryIcon icon={cat.icon} className="h-3.5 w-3.5 text-kesar" />
          {tr(cat.label)}
        </span>
        <span className="absolute right-3 bottom-3">
          <StatusStamp status={report.status} />
        </span>
      </Link>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <p className="font-mono text-[11px] text-ink-3">
          {report.code} · {timeAgo(report.createdAt, lang)}
        </p>
        <h3 className="line-clamp-2 text-base leading-snug font-semibold text-ink">
          <Link href={`/issues/${report.code}`} className="hover:text-kesar">
            {report.title}
          </Link>
        </h3>
        <p className="flex items-start gap-1.5 text-sm text-ink-2">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-kesar" />
          <span className="line-clamp-2">
            {report.locality} · {placeLabel(report, lang)}
          </span>
        </p>

        <div className="mt-auto flex flex-wrap items-center gap-2 pt-2">
          <DeadlineChip report={report} />
          <SeverityBadge severity={report.severity} />
        </div>

        <div className="mt-1 flex items-center justify-between border-t border-line pt-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-2">
            <Building2 className="h-3.5 w-3.5 text-ink-3" />
            {dept.short}
          </span>
          <button
            type="button"
            onClick={vote}
            disabled={busy}
            title={t("common.support")}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition ${
              voted
                ? "border-kesar bg-kesar text-white"
                : "border-line bg-paper text-ink-2 hover:border-kesar hover:text-kesar"
            } disabled:opacity-60`}
          >
            <ThumbsUp className="h-3.5 w-3.5" />
            {votes}
          </button>
        </div>
      </div>
    </article>
  );
}
