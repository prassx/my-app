"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowRight, LoaderCircle, Search, Trash2 } from "lucide-react";
import { clearMyReports, getMyReports } from "@/lib/my-reports";
import type { ReportPublic } from "@/lib/reports";
import { DeadlineChip, StatusStamp } from "./badges";
import { useI18n } from "./LanguageProvider";

export function TrackClient({ examples }: { examples: string[] }) {
  const { t } = useI18n();
  const router = useRouter();
  const [code, setCode] = useState("");
  const [mine, setMine] = useState<ReportPublic[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const finish = (list: ReportPublic[]) => {
      if (cancelled) return;
      setMine(list);
      setLoading(false);
    };
    const codes = getMyReports();
    if (!codes.length) {
      const id = window.setTimeout(() => finish([]), 0);
      return () => {
        cancelled = true;
        window.clearTimeout(id);
      };
    }
    fetch(`/api/reports?codes=${codes.join(",")}&limit=50`)
      .then((res) => res.json())
      .then((data: { reports?: ReportPublic[] }) => finish(data.reports ?? []))
      .catch(() => finish([]));
    return () => {
      cancelled = true;
    };
  }, []);

  function go(e: React.FormEvent) {
    e.preventDefault();
    const c = code.trim().toUpperCase();
    if (c) router.push(`/issues/${encodeURIComponent(c)}`);
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl text-ink sm:text-4xl">{t("track.title")}</h1>
      <p className="mt-1 text-ink-2">{t("track.sub")}</p>

      <form onSubmit={go} className="mt-6 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-ink-3" />
          <input
            className="w-full rounded-xl border border-line bg-white py-3 pr-3 pl-10 font-mono text-base uppercase outline-none focus:border-kesar focus:ring-2 focus:ring-kesar/20"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder={t("track.ph")}
            aria-label={t("track.title")}
          />
        </div>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-kesar px-6 py-3 text-base font-semibold text-white hover:bg-kesar-dark"
        >
          {t("track.button")}
          <ArrowRight className="h-4 w-4" />
        </button>
      </form>

      {examples.length > 0 && (
        <p className="mt-3 flex flex-wrap items-center gap-2 text-xs text-ink-3">
          {t("track.example")}
          {examples.map((ex) => (
            <Link
              key={ex}
              href={`/issues/${ex}`}
              className="rounded-md border border-line bg-white px-2 py-1 font-mono font-semibold text-ink hover:border-kesar hover:text-kesar"
            >
              {ex}
            </Link>
          ))}
        </p>
      )}

      <section className="mt-10">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-2xl text-ink">{t("track.mine.title")}</h2>
          {mine.length > 0 && (
            <button
              type="button"
              onClick={() => {
                clearMyReports();
                setMine([]);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-3 hover:text-sindoor"
            >
              <Trash2 className="h-3.5 w-3.5" />
              {t("track.mine.clear")}
            </button>
          )}
        </div>

        {loading ? (
          <p className="mt-4 flex items-center gap-2 text-sm text-ink-3">
            <LoaderCircle className="h-4 w-4 animate-spin text-kesar" />
            {t("common.loading")}
          </p>
        ) : mine.length === 0 ? (
          <p className="mt-4 rounded-xl border border-dashed border-line bg-white p-8 text-center text-sm text-ink-3">
            {t("track.mine.empty")}
          </p>
        ) : (
          <ul className="mt-4 space-y-3">
            {mine.map((r) => (
              <li key={r.code}>
                <Link
                  href={`/issues/${r.code}`}
                  className="flex gap-3 rounded-xl border border-line bg-white p-3 shadow-sm transition hover:border-kesar"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={r.photoUrl}
                    alt=""
                    className="h-20 w-28 shrink-0 rounded-lg bg-paper-2 object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-xs text-ink-3">{r.code}</p>
                    <p className="line-clamp-1 font-semibold text-ink">{r.title}</p>
                    <p className="line-clamp-1 text-xs text-ink-3">{r.locality}</p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2">
                      <StatusStamp status={r.status} />
                      <DeadlineChip report={r} />
                    </div>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
