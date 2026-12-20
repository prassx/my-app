"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { List, LoaderCircle, Map as MapIcon, RotateCcw, Search } from "lucide-react";
import { placeLabel } from "@/lib/labels";
import type { ReportPublic } from "@/lib/reports";
import { TEHSILS, tehsilLabel } from "@/lib/sitapur";
import { CATEGORIES, DEPARTMENTS, STATUSES, type StatusId } from "@/lib/taxonomy";
import { useI18n } from "./LanguageProvider";
import MapView from "./MapView";
import { ReportCard } from "./ReportCard";

const INPUT =
  "w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink outline-none transition focus:border-kesar focus:ring-2 focus:ring-kesar/20";

export const STATUS_COLOR: Record<StatusId, string> = {
  pending: "#c02626",
  acknowledged: "#a8700a",
  in_progress: "#1d4e89",
  resolved: "#1f7a4d",
  rejected: "#6b7590",
};

const PAGE = 24;

export interface InitialFilters {
  category?: string;
  tehsil?: string;
  status?: string;
  department?: string;
}

export function FeedClient({
  initial,
  initialTotal,
  initialFilters = {},
}: {
  initial: ReportPublic[];
  initialTotal: number;
  initialFilters?: InitialFilters;
}) {
  const { lang, t, tr } = useI18n();
  const [items, setItems] = useState(initial);
  const [total, setTotal] = useState(initialTotal);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [view, setView] = useState<"list" | "map">("list");

  const [q, setQ] = useState("");
  const [debouncedQ, setDebouncedQ] = useState("");
  const [category, setCategory] = useState(initialFilters.category ?? "all");
  const [tehsil, setTehsil] = useState(initialFilters.tehsil ?? "all");
  const [status, setStatus] = useState(initialFilters.status ?? "all");
  const [area, setArea] = useState("all");
  const [department, setDepartment] = useState(initialFilters.department ?? "all");
  const [sort, setSort] = useState("newest");

  const first = useRef(true);

  useEffect(() => {
    const id = window.setTimeout(() => setDebouncedQ(q), 350);
    return () => window.clearTimeout(id);
  }, [q]);

  const query = useMemo(() => {
    const p = new URLSearchParams();
    if (category !== "all") p.set("category", category);
    if (tehsil !== "all") p.set("tehsil", tehsil);
    if (status !== "all") p.set("status", status);
    if (area !== "all") p.set("area", area);
    if (department !== "all") p.set("department", department);
    if (sort !== "newest") p.set("sort", sort);
    if (debouncedQ.trim()) p.set("q", debouncedQ.trim());
    p.set("limit", String(PAGE));
    return p.toString();
  }, [category, tehsil, status, area, department, sort, debouncedQ]);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    let cancelled = false;
    setLoading(true);
    fetch(`/api/reports?${query}`)
      .then((res) => res.json())
      .then((data: { reports?: ReportPublic[]; total?: number }) => {
        if (cancelled) return;
        setItems(data.reports ?? []);
        setTotal(data.total ?? 0);
      })
      .catch(() => undefined)
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [query]);

  async function loadMore() {
    setLoadingMore(true);
    try {
      const res = await fetch(`/api/reports?${query}&offset=${items.length}`);
      const data = (await res.json()) as { reports?: ReportPublic[] };
      setItems((prev) => [...prev, ...(data.reports ?? [])]);
    } finally {
      setLoadingMore(false);
    }
  }

  function reset() {
    setQ("");
    setCategory("all");
    setTehsil("all");
    setStatus("all");
    setArea("all");
    setDepartment("all");
    setSort("newest");
  }

  const hasFilters =
    q !== "" ||
    category !== "all" ||
    tehsil !== "all" ||
    status !== "all" ||
    area !== "all" ||
    department !== "all" ||
    sort !== "newest";

  const markers = useMemo(
    () =>
      items
        .filter((r) => r.lat != null && r.lng != null)
        .map((r) => ({
          id: r.code,
          lat: r.lat as number,
          lng: r.lng as number,
          color: STATUS_COLOR[r.status],
          title: r.title,
          sub: `${r.locality} · ${placeLabel(r, lang)}`,
          href: `/issues/${r.code}`,
          critical: r.severity === "critical" && r.status !== "resolved",
        })),
    [items, lang],
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl text-ink sm:text-4xl">{t("feed.title")}</h1>
          <p className="mt-1 max-w-2xl text-ink-2">{t("feed.sub")}</p>
        </div>
        <div className="inline-flex rounded-lg border border-line bg-white p-1">
          <button
            type="button"
            onClick={() => setView("list")}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-semibold ${
              view === "list" ? "bg-ink text-paper" : "text-ink-2"
            }`}
          >
            <List className="h-4 w-4" />
            {t("feed.view.list")}
          </button>
          <button
            type="button"
            onClick={() => setView("map")}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-semibold ${
              view === "map" ? "bg-ink text-paper" : "text-ink-2"
            }`}
          >
            <MapIcon className="h-4 w-4" />
            {t("feed.view.map")}
          </button>
        </div>
      </header>

      {/* Filters */}
      <div className="mt-6 rounded-xl border border-line bg-white p-4 shadow-sm">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative sm:col-span-2">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-ink-3" />
            <input
              className={`${INPUT} pl-9`}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t("feed.search")}
              aria-label={t("feed.search")}
            />
          </div>
          <select className={INPUT} value={category} onChange={(e) => setCategory(e.target.value)} aria-label={t("feed.category")}>
            <option value="all">{t("feed.category")}: {t("common.all")}</option>
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {tr(c.label)}
              </option>
            ))}
          </select>
          <select className={INPUT} value={tehsil} onChange={(e) => setTehsil(e.target.value)} aria-label={t("feed.tehsil")}>
            <option value="all">{t("feed.tehsil")}: {t("common.all")}</option>
            {TEHSILS.map((th) => (
              <option key={th.name} value={th.name}>
                {tr(tehsilLabel(th.name))}
              </option>
            ))}
          </select>
          <select className={INPUT} value={status} onChange={(e) => setStatus(e.target.value)} aria-label={t("feed.status")}>
            <option value="all">{t("feed.status")}: {t("common.all")}</option>
            <option value="open">{t("feed.status.open")}</option>
            {STATUSES.map((s) => (
              <option key={s.id} value={s.id}>
                {tr(s.stamp)}
              </option>
            ))}
          </select>
          <select className={INPUT} value={area} onChange={(e) => setArea(e.target.value)} aria-label={t("feed.area")}>
            <option value="all">{t("feed.area")}: {t("common.all")}</option>
            <option value="urban">{t("common.urban")}</option>
            <option value="rural">{t("common.rural")}</option>
          </select>
          <select className={INPUT} value={department} onChange={(e) => setDepartment(e.target.value)} aria-label={t("feed.department")}>
            <option value="all">{t("feed.department")}: {t("common.all")}</option>
            {DEPARTMENTS.map((d) => (
              <option key={d.id} value={d.id}>
                {tr(d.name)}
              </option>
            ))}
          </select>
          <select className={INPUT} value={sort} onChange={(e) => setSort(e.target.value)} aria-label={t("feed.sort")}>
            <option value="newest">{t("feed.sort.newest")}</option>
            <option value="urgent">{t("feed.sort.urgent")}</option>
            <option value="supported">{t("feed.sort.supported")}</option>
            <option value="overdue">{t("feed.sort.overdue")}</option>
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm">
          <p className="text-ink-2">
            <span className="font-semibold text-ink">{total}</span> {t("feed.results")}
          </p>
          <div className="flex items-center gap-3">
            {loading && <LoaderCircle className="h-4 w-4 animate-spin text-kesar" />}
            {hasFilters && (
              <button
                type="button"
                onClick={reset}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-kesar hover:underline"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                {t("feed.reset")}
              </button>
            )}
          </div>
        </div>
      </div>

      {view === "map" ? (
        <div className="mt-6">
          <div className="overflow-hidden rounded-xl border border-line bg-white shadow-sm">
            <MapView
              center={{ lat: 27.5, lng: 80.8 }}
              zoom={10}
              markers={markers}
              fit
              className="h-[70vh] min-h-[420px] w-full"
            />
          </div>
          <p className="mt-2 text-xs text-ink-3">{t("feed.map.hint")}</p>
        </div>
      ) : items.length === 0 ? (
        <div className="mt-8 rounded-xl border border-dashed border-line bg-white p-12 text-center text-ink-3">
          {t("common.noResults")}
        </div>
      ) : (
        <>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((r) => (
              <ReportCard key={r.code} report={r} />
            ))}
          </div>
          {items.length < total && (
            <div className="mt-8 flex justify-center">
              <button
                type="button"
                onClick={loadMore}
                disabled={loadingMore}
                className="inline-flex items-center gap-2 rounded-lg border border-line bg-white px-5 py-2.5 text-sm font-semibold text-ink hover:border-kesar hover:text-kesar disabled:opacity-60"
              >
                {loadingMore && <LoaderCircle className="h-4 w-4 animate-spin" />}
                {lang === "hi" ? "और देखें" : "Load more"}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
