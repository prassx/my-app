"use client";

import Link from "next/link";
import {
  ArrowRight,
  Camera,
  ClipboardCheck,
  ExternalLink,
  MapPin,
  Phone,
  Route,
  Search,
  Siren,
} from "lucide-react";
import { formatDuration, timeAgo } from "@/lib/i18n";
import { placeLabel } from "@/lib/labels";
import type { ReportPublic } from "@/lib/reports";
import type { Stats } from "@/lib/reports";
import { CATEGORIES } from "@/lib/taxonomy";
import { StatusStamp } from "./badges";
import { CategoryIcon } from "./CategoryIcon";
import { useI18n } from "./LanguageProvider";
import { ReportCard } from "./ReportCard";

const HELPLINES = [
  { number: "1076", en: "CM Helpline (Jansunwai)", hi: "मुख्यमंत्री हेल्पलाइन (जनसुनवाई)" },
  { number: "1533", en: "e-NagarSewa — town bodies", hi: "ई-नगरसेवा — नगर निकाय" },
  { number: "1800-121-2164", en: "Jal Samadhan — water", hi: "जल समाधान — पानी" },
  { number: "1912", en: "Electricity (MVVNL)", hi: "बिजली (MVVNL)" },
  { number: "1033", en: "NHAI — national highways", hi: "NHAI — राष्ट्रीय राजमार्ग" },
  { number: "112", en: "Police / fire emergency", hi: "पुलिस / आग — आपातकाल" },
];

const PORTALS = [
  { en: "Jansunwai (Samadhan) UP", hi: "जनसुनवाई (समाधान) उ.प्र.", url: "https://jansunwai.up.nic.in" },
  { en: "e-NagarSewa UP", hi: "ई-नगरसेवा उ.प्र.", url: "https://e-nagarsewaup.gov.in" },
  { en: "District Sitapur — official website", hi: "ज़िला सीतापुर — आधिकारिक वेबसाइट", url: "https://sitapur.nic.in" },
];

export function HomeClient({ stats, recent }: { stats: Stats; recent: ReportPublic[] }) {
  const { lang, t, tr } = useI18n();
  const latest = recent.slice(0, 4);

  return (
    <div>
      {/* Hero */}
      <section className="paper-grid border-b border-line">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:py-16">
          <div className="lg:col-span-7">
            <p className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1 text-xs font-semibold text-ink-2">
              <MapPin className="h-3.5 w-3.5 text-kesar" />
              {t("hero.kicker")}
            </p>
            <h1 className="mt-4 font-display text-4xl leading-[1.08] tracking-tight text-ink sm:text-5xl lg:text-[3.35rem]">
              {t("hero.title")}
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink-2 sm:text-lg">
              {t("hero.sub")}
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/report"
                className="inline-flex items-center gap-2 rounded-xl bg-kesar px-6 py-3.5 text-base font-semibold text-white shadow-sm transition hover:bg-kesar-dark"
              >
                <Camera className="h-5 w-5" />
                {t("hero.cta")}
              </Link>
              <Link
                href="/track"
                className="inline-flex items-center gap-2 rounded-xl border border-ink/20 bg-white px-5 py-3.5 text-base font-semibold text-ink transition hover:border-ink"
              >
                <Search className="h-5 w-5 text-ink-3" />
                {t("hero.track")}
              </Link>
            </div>

            <ul className="mt-6 flex flex-wrap gap-2 text-xs font-medium text-ink-2">
              {[t("hero.chip1"), t("hero.chip2"), t("hero.chip3")].map((chip) => (
                <li key={chip} className="rounded-md bg-paper-2 px-2.5 py-1.5">
                  {chip}
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-sm">
              <div className="flex items-center justify-between border-b border-line bg-ink px-4 py-3 text-paper">
                <span className="flex items-center gap-2 text-sm font-semibold">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-kesar" />
                  {t("hero.latest")}
                </span>
                <Link href="/issues" className="text-xs font-medium text-paper/80 hover:text-white">
                  {t("hero.viewAll")} →
                </Link>
              </div>
              <ul className="divide-y divide-line">
                {latest.map((r) => (
                  <li key={r.code}>
                    <Link
                      href={`/issues/${r.code}`}
                      className="flex gap-3 p-3 transition hover:bg-paper-2/50"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={r.photoUrl}
                        alt=""
                        className="h-16 w-20 shrink-0 rounded-lg bg-paper-2 object-cover"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="line-clamp-1 block text-sm font-semibold text-ink">
                          {r.title}
                        </span>
                        <span className="line-clamp-1 block text-xs text-ink-3">
                          {r.locality} · {placeLabel(r, lang)}
                        </span>
                        <span className="mt-1 flex items-center gap-2">
                          <StatusStamp status={r.status} />
                          <span className="text-[11px] text-ink-3">{timeAgo(r.createdAt, lang)}</span>
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <Stat label={t("stats.total")} value={stats.total} />
          <Stat label={t("stats.open")} value={stats.open} />
          <Stat
            label={t("stats.resolved")}
            value={stats.resolved}
            sub={stats.onTimeRate != null ? `${stats.onTimeRate}% ${t("stats.withinSla")}` : undefined}
            tone="good"
          />
          <Stat label={t("stats.overdue")} value={stats.overdue} tone="bad" />
          <Stat
            label={t("stats.avg")}
            value={stats.avgResolutionHours != null ? formatDuration(stats.avgResolutionHours, lang) : "—"}
          />
          <Stat label={t("stats.departments")} value={stats.departmentsAlerted} />
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <h2 className="font-display text-3xl text-ink">{t("home.categories.title")}</h2>
        <p className="mt-1 text-ink-2">{t("home.categories.sub")}</p>
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7">
          {CATEGORIES.map((c) => (
            <Link
              key={c.id}
              href={`/report?category=${c.id}`}
              className="group flex flex-col items-start gap-2 rounded-xl border border-line bg-white p-3.5 shadow-sm transition hover:-translate-y-0.5 hover:border-kesar hover:shadow-md"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-kesar-soft text-kesar transition group-hover:bg-kesar group-hover:text-white">
                <CategoryIcon icon={c.icon} className="h-5 w-5" />
              </span>
              <span className="text-sm leading-snug font-semibold text-ink">{tr(c.label)}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Recent */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-3xl text-ink">{t("home.recent.title")}</h2>
            <p className="mt-1 text-ink-2">{t("home.recent.sub")}</p>
          </div>
          <Link
            href="/issues"
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-4 py-2 text-sm font-semibold text-ink hover:border-kesar hover:text-kesar"
          >
            {t("hero.viewAll")}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {recent.slice(0, 6).map((r) => (
            <ReportCard key={r.code} report={r} />
          ))}
        </div>
      </section>

      {/* How */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="rounded-2xl border border-line bg-ink p-6 text-paper sm:p-10">
          <h2 className="font-display text-3xl">{t("home.how.title")}</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: Camera, n: 1 },
              { icon: Route, n: 2 },
              { icon: ClipboardCheck, n: 3 },
              { icon: Siren, n: 4 },
            ].map(({ icon: Icon, n }) => (
              <div key={n} className="rounded-xl border border-paper/15 bg-white/5 p-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-kesar text-white">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="font-display text-2xl text-paper/50">0{n}</span>
                </div>
                <h3 className="mt-3 text-base font-semibold">
                  {t(`home.how.${n}.t` as "home.how.1.t")}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-paper/80">
                  {t(`home.how.${n}.d` as "home.how.1.d")}
                </p>
              </div>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-paper/15 pt-5">
            <p className="text-sm text-paper/80">
              {lang === "hi"
                ? "अधिकारी हैं? अपने विभाग की शिकायतें, समय-सीमा के साथ देखें।"
                : "Are you an officer? See your department's queue with deadlines."}
            </p>
            <Link
              href="/officials"
              className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-ink hover:bg-paper"
            >
              {t("nav.officials")}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Official channels */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <h2 className="font-display text-3xl text-ink">{t("home.channels.title")}</h2>
        <p className="mt-1 max-w-3xl text-ink-2">{t("home.channels.sub")}</p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {HELPLINES.map((h) => (
            <a
              key={h.number}
              href={`tel:${h.number}`}
              className="flex items-center gap-3 rounded-xl border border-line bg-white p-4 shadow-sm transition hover:border-kesar"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-kesar-soft text-kesar">
                <Phone className="h-5 w-5" />
              </span>
              <span>
                <span className="block text-lg font-bold text-ink">{h.number}</span>
                <span className="block text-xs text-ink-3">{lang === "hi" ? h.hi : h.en}</span>
              </span>
            </a>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-3">
          {PORTALS.map((p) => (
            <a
              key={p.url}
              href={p.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-3 py-2 text-sm font-medium text-ink-2 hover:border-kesar hover:text-kesar"
            >
              {lang === "hi" ? p.hi : p.en}
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}

function Stat({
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

