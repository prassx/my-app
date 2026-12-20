"use client";

import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import {
  ArrowLeft,
  Check,
  Copy,
  ExternalLink,
  Flag,
  MapPin,
  MessageSquare,
  Phone,
  Printer,
  RotateCcw,
  Route as RouteIcon,
  Share2,
  ShieldCheck,
  Siren,
  ThumbsUp,
  TriangleAlert,
  User,
  Wrench,
  X,
  type LucideIcon,
} from "lucide-react";
import { formatDateTime, formatDuration, formatSla, timeAgo, type DictKey } from "@/lib/i18n";
import { buildLetter } from "@/lib/letter";
import { placeLabel } from "@/lib/labels";
import type { ReportDetail } from "@/lib/reports";
import { CATEGORY_BY_ID, DEPARTMENT_BY_ID } from "@/lib/taxonomy";
import { DeadlineChip, SeverityBadge, StatusStamp } from "./badges";
import { CategoryIcon } from "./CategoryIcon";
import { STATUS_COLOR } from "./FeedClient";
import { useI18n } from "./LanguageProvider";
import MapView from "./MapView";
import { RoutingCard } from "./RoutingCard";

const TIMELINE_ICON: Record<string, LucideIcon> = {
  created: Flag,
  acknowledged: Check,
  in_progress: Wrench,
  resolved: ShieldCheck,
  escalated: Siren,
  reassigned: RouteIcon,
  rejected: X,
  comment: MessageSquare,
  reopened: RotateCcw,
};

const TIMELINE_TONE: Record<string, string> = {
  created: "bg-ink text-paper",
  acknowledged: "bg-haldi text-white",
  in_progress: "bg-neel text-white",
  resolved: "bg-neem text-white",
  escalated: "bg-sindoor text-white",
  reassigned: "bg-ink-2 text-white",
  rejected: "bg-ink-3 text-white",
  comment: "bg-paper-2 text-ink",
  reopened: "bg-kesar text-white",
};

export function IssueDetailClient({ initial, now }: { initial: ReportDetail; now: string }) {
  const { lang, t, tr } = useI18n();
  const [detail, setDetail] = useState<ReportDetail>(initial);
  const [busy, setBusy] = useState<string | null>(null);
  const [flash, setFlash] = useState<DictKey | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [reopenNote, setReopenNote] = useState("");
  const [showReopen, setShowReopen] = useState(false);

  const { report, timeline, assignment, voted } = detail;
  const cat = CATEGORY_BY_ID[report.category];
  const dept = DEPARTMENT_BY_ID[report.department];
  const nowDate = useMemo(() => new Date(now), [now]);
  const isOpen = report.status !== "resolved" && report.status !== "rejected";
  const ageHours = (nowDate.getTime() - new Date(report.createdAt).getTime()) / 3_600_000;
  const canEscalate = isOpen && !report.escalatedAt && (report.isOverdue || ageHours >= 24);
  const letter = useMemo(() => buildLetter(report, assignment, lang), [report, assignment, lang]);

  const progress = useMemo(() => {
    const start = new Date(report.createdAt).getTime();
    const end = new Date(report.dueAt).getTime();
    if (end <= start) return 100;
    return Math.min(100, Math.max(0, ((nowDate.getTime() - start) / (end - start)) * 100));
  }, [report.createdAt, report.dueAt, nowDate]);

  const refresh = useCallback(async () => {
    const res = await fetch(`/api/reports/${report.code}`);
    if (res.ok) setDetail((await res.json()) as ReportDetail);
  }, [report.code]);

  async function copy(text: string, key: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      window.setTimeout(() => setCopied(null), 2000);
    } catch {
      // clipboard unavailable
    }
  }

  async function share() {
    const url = window.location.href;
    const text = `${t("detail.shareText")}: ${report.title} (${report.code})`;
    if (navigator.share) {
      try {
        await navigator.share({ title: report.title, text, url });
        return;
      } catch {
        // user cancelled
      }
    }
    await copy(`${text} ${url}`, "share");
  }

  async function vote() {
    if (busy) return;
    setBusy("vote");
    try {
      const res = await fetch(`/api/reports/${report.code}/vote`, { method: "POST" });
      if (res.ok) {
        const data = (await res.json()) as { votes: number; voted: boolean };
        setDetail((prev) => ({
          ...prev,
          voted: data.voted,
          report: { ...prev.report, votes: data.votes },
        }));
      }
    } finally {
      setBusy(null);
    }
  }

  async function escalate() {
    setBusy("escalate");
    setFlash(null);
    try {
      const res = await fetch(`/api/reports/${report.code}/escalate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ note: "" }),
      });
      if (res.ok) {
        await refresh();
        setFlash("detail.escalate.done");
      } else {
        const data = (await res.json()) as { error?: string };
        setFlash(data.error === "early" ? "detail.escalate.early" : "common.error");
      }
    } finally {
      setBusy(null);
    }
  }

  async function reopen() {
    setBusy("reopen");
    setFlash(null);
    try {
      const res = await fetch(`/api/reports/${report.code}/reopen`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ note: reopenNote }),
      });
      if (res.ok) {
        await refresh();
        setShowReopen(false);
        setReopenNote("");
      } else {
        setFlash("common.error");
      }
    } finally {
      setBusy(null);
    }
  }

  const markers = useMemo(
    () =>
      report.lat != null && report.lng != null
        ? [
            {
              id: report.code,
              lat: report.lat,
              lng: report.lng,
              color: STATUS_COLOR[report.status],
              title: report.title,
              sub: report.locality,
            },
          ]
        : [],
    [report],
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="no-print">
        <Link
          href="/issues"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-2 hover:text-kesar"
        >
          <ArrowLeft className="h-4 w-4" />
          {t("detail.back")}
        </Link>

        <div className="mt-4 grid gap-8 lg:grid-cols-12">
          {/* LEFT */}
          <div className="space-y-6 lg:col-span-7">
            <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-sm">
              <div className={report.resolutionPhotoUrl ? "grid gap-1 sm:grid-cols-2" : ""}>
                <figure className="relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={report.photoUrl}
                    alt={report.title}
                    className={`w-full bg-paper-2 object-cover ${
                      report.resolutionPhotoUrl ? "h-56 sm:h-72" : "h-72 sm:h-[400px] lg:h-[440px]"
                    }`}
                  />
                  <figcaption className="absolute top-3 left-3 rounded-full bg-ink/85 px-2.5 py-1 text-xs font-semibold text-white">
                    {t("detail.before")} · {formatDateTime(report.createdAt, lang)}
                  </figcaption>
                </figure>
                {report.resolutionPhotoUrl && (
                  <figure className="relative">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={report.resolutionPhotoUrl}
                      alt={t("detail.after")}
                      className="h-56 w-full bg-paper-2 object-cover sm:h-72"
                    />
                    <figcaption className="absolute top-3 left-3 rounded-full bg-neem px-2.5 py-1 text-xs font-semibold text-white">
                      {t("detail.after")}
                      {report.resolvedAt ? ` · ${formatDateTime(report.resolvedAt, lang)}` : ""}
                    </figcaption>
                  </figure>
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-line bg-white p-5 shadow-sm sm:p-6">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-paper-2 px-2.5 py-1 text-xs font-semibold text-ink">
                  <CategoryIcon icon={cat.icon} className="h-3.5 w-3.5 text-kesar" />
                  {tr(cat.label)}
                </span>
                <SeverityBadge severity={report.severity} />
                <StatusStamp status={report.status} />
              </div>

              <h1 className="mt-3 font-display text-2xl leading-tight text-ink sm:text-3xl">
                {report.title}
              </h1>

              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-3">
                <button
                  type="button"
                  onClick={() => copy(report.code, "code")}
                  className="inline-flex items-center gap-1 font-mono font-semibold text-ink hover:text-kesar"
                >
                  {report.code}
                  {copied === "code" ? (
                    <Check className="h-3.5 w-3.5 text-neem" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
                <span>
                  {t("detail.reported")} {timeAgo(report.createdAt, lang, nowDate)}
                </span>
                <span className="inline-flex items-center gap-1">
                  <User className="h-3.5 w-3.5" />
                  {report.reporter || t("common.anonymous")}
                </span>
              </div>

              <p className="mt-4 leading-relaxed whitespace-pre-line text-ink-2">
                {report.description}
              </p>

              <div className="mt-4 flex items-start gap-2 rounded-lg bg-paper p-3 text-sm">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-kesar" />
                <span>
                  <span className="font-semibold text-ink">{report.locality}</span>
                  <span className="text-ink-2"> · {placeLabel(report, lang)}</span>
                </span>
              </div>

              {report.assignedTo && (
                <p className="mt-3 text-sm text-ink-2">
                  <span className="font-semibold text-ink">{t("detail.assignedTo")}:</span>{" "}
                  {report.assignedTo}
                </p>
              )}

              {report.status === "resolved" && report.resolutionNote && (
                <div className="mt-4 rounded-lg border border-neem/30 bg-neem-soft p-4">
                  <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-neem uppercase">
                    <ShieldCheck className="h-4 w-4" />
                    {t("detail.resolution")}
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink">{report.resolutionNote}</p>
                  <button
                    type="button"
                    onClick={() => setShowReopen((v) => !v)}
                    className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-ink-2 underline hover:text-kesar"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    {lang === "hi" ? "समस्या अभी भी है? फिर से खोलें" : "Problem not fixed? Reopen"}
                  </button>
                  {showReopen && (
                    <div className="mt-3 space-y-2">
                      <textarea
                        className="w-full rounded-lg border border-line bg-white px-3 py-2 text-sm outline-none focus:border-kesar"
                        rows={2}
                        value={reopenNote}
                        onChange={(e) => setReopenNote(e.target.value)}
                        placeholder={
                          lang === "hi" ? "क्या अभी भी ठीक नहीं हुआ?" : "What is still not fixed?"
                        }
                      />
                      <button
                        type="button"
                        onClick={reopen}
                        disabled={busy === "reopen"}
                        className="rounded-lg bg-kesar px-4 py-2 text-sm font-semibold text-white hover:bg-kesar-dark disabled:opacity-60"
                      >
                        {lang === "hi" ? "फिर से खोलें" : "Reopen complaint"}
                      </button>
                    </div>
                  )}
                </div>
              )}

              {report.status === "rejected" && report.rejectionReason && (
                <div className="mt-4 rounded-lg border border-line bg-paper-2 p-4">
                  <p className="text-xs font-semibold tracking-wider text-ink-3 uppercase">
                    {t("off.reject.reason")}
                  </p>
                  <p className="mt-1 text-sm text-ink">{report.rejectionReason}</p>
                </div>
              )}
            </div>

            {report.lat != null && report.lng != null && (
              <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-sm">
                <p className="border-b border-line px-4 py-3 text-sm font-semibold text-ink">
                  {t("detail.location")}
                </p>
                <MapView
                  center={{ lat: report.lat, lng: report.lng }}
                  zoom={15}
                  markers={markers}
                  className="h-64 w-full"
                />
              </div>
            )}

            <div className="rounded-2xl border border-line bg-white p-5 shadow-sm sm:p-6">
              <h2 className="font-display text-2xl text-ink">{t("detail.timeline")}</h2>
              {timeline.length === 0 ? (
                <p className="mt-3 text-sm text-ink-3">{t("detail.timeline.empty")}</p>
              ) : (
                <ol className="mt-5 space-y-5">
                  {timeline.map((u, i) => {
                    const Icon = TIMELINE_ICON[u.kind] ?? MessageSquare;
                    const last = i === timeline.length - 1;
                    return (
                      <li key={u.id} className="relative flex gap-3">
                        {!last && (
                          <span
                            className="absolute top-8 left-4 h-[calc(100%-0.5rem)] w-px bg-line"
                            aria-hidden="true"
                          />
                        )}
                        <span
                          className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                            TIMELINE_TONE[u.kind] ?? "bg-paper-2 text-ink"
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                        </span>
                        <div className="min-w-0 flex-1 pb-1">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span className="text-sm font-semibold text-ink">{u.actor}</span>
                            <span className="rounded bg-paper-2 px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-ink-3 uppercase">
                              {u.actorRole === "official"
                                ? lang === "hi"
                                  ? "अधिकारी"
                                  : "Official"
                                : u.actorRole === "system"
                                  ? lang === "hi"
                                    ? "सिस्टम"
                                    : "System"
                                  : lang === "hi"
                                    ? "नागरिक"
                                    : "Citizen"}
                            </span>
                            <span className="text-xs text-ink-3">
                              {formatDateTime(u.createdAt, lang)}
                            </span>
                          </div>
                          {u.note && (
                            <p className="mt-1 text-sm leading-relaxed text-ink-2">{u.note}</p>
                          )}
                          {u.photoUrl && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={u.photoUrl}
                              alt=""
                              className="mt-2 h-32 w-44 rounded-lg border border-line object-cover"
                            />
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ol>
              )}
            </div>
          </div>

          {/* RIGHT */}
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-xl border border-line bg-white p-5 shadow-sm">
              <p className="text-xs font-semibold tracking-wider text-ink-3 uppercase">
                {t("detail.deadline")}
              </p>
              {isOpen ? (
                <>
                  <p
                    className={`mt-1 font-display text-3xl leading-tight ${
                      report.isOverdue ? "text-sindoor" : "text-ink"
                    }`}
                  >
                    {report.isOverdue
                      ? `${t("common.overdueBy")} ${formatDuration(report.hoursLeft, lang)}`
                      : `${t("common.dueIn")} ${formatDuration(report.hoursLeft, lang)}`}
                  </p>
                  <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-paper-2">
                    <div
                      className={`h-full rounded-full ${report.isOverdue ? "bg-sindoor" : "bg-neem"}`}
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <p className="mt-2 text-xs text-ink-3">{formatDateTime(report.dueAt, lang)}</p>
                </>
              ) : (
                <div className="mt-1">
                  <DeadlineChip report={report} className="text-base" />
                  {report.resolvedAt && (
                    <p className="mt-1 text-xs text-ink-3">{formatDateTime(report.resolvedAt, lang)}</p>
                  )}
                </div>
              )}

              <dl className="mt-4 grid grid-cols-3 gap-2 border-t border-line pt-3 text-center">
                <div>
                  <dt className="text-[11px] text-ink-3">{t("detail.allowed")}</dt>
                  <dd className="text-sm font-semibold text-ink">{formatSla(report.slaHours, lang)}</dd>
                </div>
                <div>
                  <dt className="text-[11px] text-ink-3">{t("detail.priority")}</dt>
                  <dd className="text-sm font-semibold text-ink">{report.priority}</dd>
                </div>
                <div>
                  <dt className="text-[11px] text-ink-3">{t("common.department")}</dt>
                  <dd className="text-sm font-semibold text-ink">{dept.short}</dd>
                </div>
              </dl>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={vote}
                disabled={busy === "vote"}
                className={`flex flex-1 items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                  voted
                    ? "border-kesar bg-kesar text-white"
                    : "border-line bg-white text-ink hover:border-kesar hover:text-kesar"
                }`}
              >
                <ThumbsUp className="h-4 w-4" />
                {voted ? t("common.supported") : t("common.support")} · {report.votes}
              </button>
              <button
                type="button"
                onClick={share}
                className="inline-flex items-center gap-2 rounded-xl border border-line bg-white px-4 py-3 text-sm font-semibold text-ink hover:border-ink-3"
              >
                {copied === "share" ? <Check className="h-4 w-4 text-neem" /> : <Share2 className="h-4 w-4" />}
                {copied === "share" ? t("common.copied") : t("common.share")}
              </button>
            </div>
            <p className="-mt-3 text-xs text-ink-3">
              {report.votes} {t("common.supporters")}
            </p>

            {isOpen && (
              <div className="rounded-xl border border-line bg-white p-5 shadow-sm">
                <p className="text-sm font-semibold text-ink">{t("detail.escalate.hint")}</p>
                {report.escalatedAt ? (
                  <p className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-sindoor">
                    <Siren className="h-4 w-4" />
                    {t("common.escalated")} · {formatDateTime(report.escalatedAt, lang)}
                  </p>
                ) : canEscalate ? (
                  <button
                    type="button"
                    onClick={escalate}
                    disabled={busy === "escalate"}
                    className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-sindoor px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60"
                  >
                    <Siren className="h-4 w-4" />
                    {t("common.escalate")}
                  </button>
                ) : (
                  <p className="mt-2 text-xs text-ink-3">{t("detail.escalate.early")}</p>
                )}
                {flash && (
                  <p className="mt-2 flex items-start gap-1.5 text-xs font-medium text-ink-2">
                    <TriangleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-kesar" />
                    {t(flash)}
                  </p>
                )}
              </div>
            )}

            <RoutingCard assignment={assignment} currentLevel={report.escalationLevel} />

            <div className="rounded-xl border border-line bg-white p-5 shadow-sm">
              <h2 className="font-display text-2xl text-ink">{t("detail.forward")}</h2>
              <p className="mt-1 text-sm leading-relaxed text-ink-2">{t("detail.forward.sub")}</p>

              <div className="mt-4 flex flex-wrap gap-2">
                {assignment.helplines.map((h) => (
                  <a
                    key={h.number}
                    href={`tel:${h.number}`}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-kesar-soft px-3 py-2 text-sm font-semibold text-kesar-dark hover:bg-kesar hover:text-white"
                  >
                    <Phone className="h-4 w-4" />
                    {h.number}
                    <span className="text-xs font-normal">{tr(h.label)}</span>
                  </a>
                ))}
                {assignment.portals.map((p) => (
                  <a
                    key={p.url}
                    href={p.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-2 text-sm font-medium text-ink-2 hover:border-kesar hover:text-kesar"
                  >
                    {tr(p.label)}
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                ))}
              </div>

              <p className="mt-5 text-xs font-semibold tracking-wider text-ink-3 uppercase">
                {t("detail.letter")}
              </p>
              <pre className="mt-2 max-h-72 overflow-auto rounded-lg border border-line bg-paper p-3 font-sans text-xs leading-relaxed whitespace-pre-wrap text-ink-2">
                {letter}
              </pre>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => copy(letter, "letter")}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-2 text-sm font-semibold text-ink hover:border-kesar hover:text-kesar"
                >
                  {copied === "letter" ? (
                    <Check className="h-4 w-4 text-neem" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                  {copied === "letter" ? t("common.copied") : t("common.copy")}
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-ink px-3 py-2 text-sm font-semibold text-paper hover:opacity-90"
                >
                  <Printer className="h-4 w-4" />
                  {t("common.print")}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Print-only complaint letter */}
      <div className="print-only hidden">
        <div className="border-b-2 border-black pb-3">
          <p className="text-xl font-bold">Sitapur Samadhan · सीतापुर समाधान</p>
          <p className="text-xs">{t("footer.about")}</p>
        </div>
        <div className="mt-4 flex gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={report.photoUrl} alt="" className="h-36 w-48 border object-cover" />
          <div className="text-sm">
            <p className="font-mono font-bold">{report.code}</p>
            <p>{formatDateTime(report.createdAt, lang)}</p>
            <p>
              {report.locality} · {placeLabel(report, lang)}
            </p>
            <p>{tr(cat.label)}</p>
          </div>
        </div>
        <pre className="mt-6 font-sans text-sm leading-relaxed whitespace-pre-wrap">{letter}</pre>
      </div>
    </div>
  );
}
