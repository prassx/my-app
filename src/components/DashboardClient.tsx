"use client";

import Link from "next/link";
import { formatDuration } from "@/lib/i18n";
import type { Stats } from "@/lib/reports";
import { tehsilLabel } from "@/lib/sitapur";
import { CATEGORY_BY_ID, DEPARTMENT_BY_ID, type StatusId } from "@/lib/taxonomy";
import { CategoryIcon } from "./CategoryIcon";
import { useI18n } from "./LanguageProvider";

const STATUS_COLOR: Record<StatusId, string> = {
  pending: "#c02626",
  acknowledged: "#a8700a",
  in_progress: "#1d4e89",
  resolved: "#1f7a4d",
  rejected: "#6b7590",
};

export function DashboardClient({ stats }: { stats: Stats }) {
  const { lang, t, tr } = useI18n();

  const segments = [
    { id: "pending" as StatusId, value: stats.pending },
    { id: "acknowledged" as StatusId, value: stats.acknowledged },
    { id: "in_progress" as StatusId, value: stats.inProgress },
    { id: "resolved" as StatusId, value: stats.resolved },
    { id: "rejected" as StatusId, value: stats.rejected },
  ].filter((s) => s.value > 0);

  const maxCat = Math.max(1, ...stats.byCategory.map((c) => c.count));
  const maxTeh = Math.max(1, ...stats.byTehsil.map((x) => x.count));

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <header>
        <h1 className="font-display text-3xl text-ink sm:text-4xl">{t("dash.title")}</h1>
        <p className="mt-1 max-w-2xl text-ink-2">{t("dash.sub")}</p>
      </header>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <Kpi label={t("stats.total")} value={stats.total} />
        <Kpi label={t("stats.open")} value={stats.open} />
        <Kpi
          label={t("stats.resolved")}
          value={stats.resolved}
          sub={stats.onTimeRate != null ? `${stats.onTimeRate}% ${t("stats.withinSla")}` : undefined}
          tone="good"
        />
        <Kpi label={t("stats.overdue")} value={stats.overdue} tone="bad" />
        <Kpi
          label={t("stats.avg")}
          value={stats.avgResolutionHours != null ? formatDuration(stats.avgResolutionHours, lang) : "—"}
        />
        <Kpi label={t("stats.departments")} value={stats.departmentsAlerted} />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        <section className="rounded-2xl border border-line bg-white p-5 shadow-sm lg:col-span-5">
          <h2 className="font-display text-2xl text-ink">{t("dash.byStatus")}</h2>
          <div className="mt-4 flex flex-col items-center gap-6 sm:flex-row">
            <Donut segments={segments} total={stats.total} />
            <ul className="flex-1 space-y-2 text-sm">
              {segments.map((s) => (
                <li key={s.id} className="flex items-center justify-between gap-3">
                  <Link
                    href={`/issues?status=${s.id}`}
                    className="flex items-center gap-2 text-ink-2 hover:text-kesar"
                  >
                    <span className="h-3 w-3 rounded-sm" style={{ background: STATUS_COLOR[s.id] }} />
                    {statusLabel(s.id, lang)}
                  </Link>
                  <span className="font-semibold text-ink">{s.value}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="rounded-2xl border border-line bg-white p-5 shadow-sm lg:col-span-7">
          <h2 className="font-display text-2xl text-ink">{t("dash.byCategory")}</h2>
          <ul className="mt-4 space-y-2.5">
            {stats.byCategory.map((c) => {
              const info = CATEGORY_BY_ID[c.id];
              return (
                <li key={c.id} className="grid grid-cols-12 items-center gap-3 text-sm">
                  <Link
                    href={`/issues?category=${c.id}`}
                    className="col-span-6 flex items-center gap-2 text-ink-2 hover:text-kesar sm:col-span-5"
                  >
                    <CategoryIcon icon={info.icon} className="h-4 w-4 shrink-0 text-kesar" />
                    <span className="truncate">{tr(info.label)}</span>
                  </Link>
                  <div className="col-span-4 h-2.5 overflow-hidden rounded-full bg-paper-2 sm:col-span-5">
                    <div
                      className="h-full rounded-full bg-ink"
                      style={{ width: `${(c.count / maxCat) * 100}%` }}
                    />
                  </div>
                  <span className="col-span-2 text-right text-ink-3">
                    <span className="font-semibold text-ink">{c.count}</span>
                    <span className="hidden sm:inline"> · {c.open} {t("common.open").toLowerCase()}</span>
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      <section className="mt-6 rounded-2xl border border-line bg-white p-5 shadow-sm">
        <h2 className="font-display text-2xl text-ink">{t("dash.byTehsil")}</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {stats.byTehsil.map((x) => (
            <Link
              key={x.name}
              href={`/issues?tehsil=${encodeURIComponent(x.name)}`}
              className="rounded-xl border border-line p-3 transition hover:border-kesar"
            >
              <div className="flex items-baseline justify-between">
                <span className="font-semibold text-ink">{tr(tehsilLabel(x.name))}</span>
                <span className="font-display text-2xl text-ink">{x.count}</span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-paper-2">
                <div className="h-full rounded-full bg-kesar" style={{ width: `${(x.count / maxTeh) * 100}%` }} />
              </div>
              <p className="mt-1.5 text-xs text-ink-3">
                {x.open} {t("common.open").toLowerCase()}
              </p>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-6 overflow-hidden rounded-2xl border border-line bg-white shadow-sm">
        <div className="p-5">
          <h2 className="font-display text-2xl text-ink">{t("dash.dept.title")}</h2>
          <p className="mt-1 text-sm text-ink-2">{t("dash.dept.sub")}</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead>
              <tr className="border-y border-line bg-paper-2 text-left text-xs font-semibold tracking-wider text-ink-3 uppercase">
                <th className="px-5 py-3">{t("dash.col.dept")}</th>
                <th className="px-3 py-3 text-right">{t("dash.col.total")}</th>
                <th className="px-3 py-3 text-right">{t("dash.col.open")}</th>
                <th className="px-3 py-3 text-right">{t("dash.col.resolved")}</th>
                <th className="px-3 py-3 text-right">{t("dash.col.overdue")}</th>
                <th className="px-3 py-3 text-right">{t("dash.col.avg")}</th>
                <th className="px-5 py-3 text-right">{t("dash.col.ontime")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {stats.byDepartment.map((d) => (
                <tr key={d.id} className="hover:bg-paper/60">
                  <td className="px-5 py-3">
                    <Link
                      href={`/issues?department=${d.id}`}
                      className="font-medium text-ink hover:text-kesar"
                    >
                      {tr(DEPARTMENT_BY_ID[d.id].name)}
                    </Link>
                  </td>
                  <td className="px-3 py-3 text-right font-semibold text-ink">{d.total}</td>
                  <td className="px-3 py-3 text-right text-ink-2">{d.open}</td>
                  <td className="px-3 py-3 text-right text-neem">{d.resolved}</td>
                  <td className="px-3 py-3 text-right">
                    {d.overdue > 0 ? (
                      <span className="rounded-md bg-sindoor-soft px-2 py-0.5 font-semibold text-sindoor">
                        {d.overdue}
                      </span>
                    ) : (
                      <span className="text-ink-3">0</span>
                    )}
                  </td>
                  <td className="px-3 py-3 text-right text-ink-2">
                    {d.avgResolutionHours != null ? d.avgResolutionHours : "—"}
                  </td>
                  <td className="px-5 py-3 text-right">
                    {d.onTimeRate != null ? (
                      <span
                        className={`font-semibold ${
                          d.onTimeRate >= 80 ? "text-neem" : d.onTimeRate >= 50 ? "text-haldi" : "text-sindoor"
                        }`}
                      >
                        {d.onTimeRate}%
                      </span>
                    ) : (
                      <span className="text-ink-3">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function statusLabel(id: StatusId, lang: "en" | "hi"): string {
  const names: Record<StatusId, [string, string]> = {
    pending: ["Waiting for action", "कार्यवाही की प्रतीक्षा"],
    acknowledged: ["Acknowledged", "स्वीकार"],
    in_progress: ["In progress", "प्रगति पर"],
    resolved: ["Resolved", "निस्तारित"],
    rejected: ["Closed", "बंद"],
  };
  return names[id][lang === "hi" ? 1 : 0];
}

function Kpi({
  label,
  value,
  sub,
  tone,
}: {
  label: string;
  value: number | string;
  sub?: string;
  tone?: "good" | "bad";
}) {
  return (
    <div className="rounded-xl border border-line bg-white p-4 shadow-sm">
      <p className="text-xs font-medium text-ink-3">{label}</p>
      <p
        className={`mt-1 font-display text-3xl leading-none ${
          tone === "bad" ? "text-sindoor" : tone === "good" ? "text-neem" : "text-ink"
        }`}
      >
        {value}
      </p>
      {sub && <p className="mt-1 text-[11px] text-ink-3">{sub}</p>}
    </div>
  );
}

function Donut({
  segments,
  total,
}: {
  segments: { id: StatusId; value: number }[];
  total: number;
}) {
  const r = 58;
  const c = 2 * Math.PI * r;
  const lengths = segments.map((s) => (total ? (s.value / total) * c : 0));
  const offsets = lengths.map((_, i) => lengths.slice(0, i).reduce((a, b) => a + b, 0));
  return (
    <svg viewBox="0 0 160 160" className="h-44 w-44 shrink-0" role="img" aria-label="Complaints by status">
      <circle cx="80" cy="80" r={r} fill="none" stroke="#f3ead8" strokeWidth="22" />
      {segments.map((s, i) => (
        <circle
          key={s.id}
          cx="80"
          cy="80"
          r={r}
          fill="none"
          stroke={STATUS_COLOR[s.id]}
          strokeWidth="22"
          strokeDasharray={`${lengths[i]} ${c - lengths[i]}`}
          strokeDashoffset={-offsets[i]}
          transform="rotate(-90 80 80)"
        />
      ))}
      <text x="80" y="78" textAnchor="middle" className="fill-[#17233f] text-3xl font-bold">
        {total}
      </text>
      <text x="80" y="96" textAnchor="middle" className="fill-[#6b7590] text-[10px]">
        total
      </text>
    </svg>
  );
}
