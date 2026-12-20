"use client";

import { Clock, TriangleAlert } from "lucide-react";
import { formatDuration, formatSla } from "@/lib/i18n";
import type { ReportPublic } from "@/lib/reports";
import { SEVERITY_BY_ID, STATUS_BY_ID, type SeverityId, type StatusId } from "@/lib/taxonomy";
import { useI18n } from "./LanguageProvider";

const STATUS_STYLE: Record<StatusId, string> = {
  pending: "text-sindoor",
  acknowledged: "text-haldi",
  in_progress: "text-neel",
  resolved: "text-neem",
  rejected: "text-ink-3",
};

const SEVERITY_STYLE: Record<SeverityId, string> = {
  low: "bg-paper-2 text-ink-2 border-line",
  medium: "bg-haldi-soft text-haldi border-haldi/30",
  high: "bg-kesar-soft text-kesar-dark border-kesar/30",
  critical: "bg-sindoor-soft text-sindoor border-sindoor/30",
};

export function StatusStamp({ status, className = "" }: { status: StatusId; className?: string }) {
  const { tr } = useI18n();
  const info = STATUS_BY_ID[status];
  return (
    <span className={`stamp ${STATUS_STYLE[status]} ${className}`}>{tr(info.stamp)}</span>
  );
}

export function SeverityBadge({ severity }: { severity: SeverityId }) {
  const { tr } = useI18n();
  const info = SEVERITY_BY_ID[severity];
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${SEVERITY_STYLE[severity]}`}
    >
      {severity === "critical" && <TriangleAlert className="h-3 w-3" />}
      {tr(info.label)}
    </span>
  );
}

/** Deadline chip: time left, time overdue, or how long the fix took. */
export function DeadlineChip({ report, className = "" }: { report: ReportPublic; className?: string }) {
  const { lang, t } = useI18n();

  if (report.status === "resolved") {
    const took = report.resolvedAt
      ? (new Date(report.resolvedAt).getTime() - new Date(report.createdAt).getTime()) / 3_600_000
      : null;
    return (
      <span className={`inline-flex items-center gap-1 text-xs font-medium text-neem ${className}`}>
        <Clock className="h-3.5 w-3.5" />
        {took != null ? `${t("common.resolved")} ${formatDuration(took, lang)}` : t("common.resolved")}
      </span>
    );
  }
  if (report.status === "rejected") {
    return <span className={`text-xs font-medium text-ink-3 ${className}`}>{t("common.close")}</span>;
  }
  if (report.isOverdue) {
    return (
      <span
        className={`inline-flex items-center gap-1 rounded-md bg-sindoor-soft px-2 py-0.5 text-xs font-semibold text-sindoor ${className}`}
      >
        <TriangleAlert className="h-3.5 w-3.5" />
        {t("common.overdueBy")} {formatDuration(report.hoursLeft, lang)}
      </span>
    );
  }
  const urgent = report.hoursLeft < 6;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-semibold ${
        urgent ? "bg-haldi-soft text-haldi" : "bg-paper-2 text-ink-2"
      } ${className}`}
    >
      <Clock className="h-3.5 w-3.5" />
      {t("common.dueIn")} {formatDuration(report.hoursLeft, lang)}
    </span>
  );
}

export function SlaText({ hours }: { hours: number }) {
  const { lang } = useI18n();
  return <>{formatSla(hours, lang)}</>;
}
