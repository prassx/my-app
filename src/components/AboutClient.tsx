"use client";

import { Building2, ExternalLink, MapPin, Phone, TriangleAlert } from "lucide-react";
import { formatSla } from "@/lib/i18n";
import { TEHSILS, TOWNS, blockLabel } from "@/lib/sitapur";
import { CATEGORIES, DEPARTMENTS } from "@/lib/taxonomy";
import { CategoryIcon } from "./CategoryIcon";
import { useI18n } from "./LanguageProvider";

const FAQ = [1, 2, 3, 4, 5] as const;

export function AboutClient() {
  const { lang, t, tr } = useI18n();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <header className="max-w-3xl">
        <h1 className="font-display text-3xl text-ink sm:text-5xl">{t("about.title")}</h1>
        <p className="mt-3 text-base leading-relaxed text-ink-2 sm:text-lg">{t("about.sub")}</p>
      </header>

      <div className="mt-6 flex items-start gap-3 rounded-xl border border-haldi/30 bg-haldi-soft p-4">
        <TriangleAlert className="mt-0.5 h-5 w-5 shrink-0 text-haldi" />
        <div>
          <p className="text-sm font-semibold text-ink">{t("about.disclaimer.title")}</p>
          <p className="mt-0.5 text-sm leading-relaxed text-ink-2">{t("about.disclaimer")}</p>
        </div>
      </div>

      {/* Departments */}
      <section className="mt-12">
        <h2 className="font-display text-3xl text-ink">{t("about.depts.title")}</h2>
        <p className="mt-1 max-w-2xl text-ink-2">{t("about.depts.sub")}</p>
        <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {DEPARTMENTS.map((d) => (
            <div key={d.id} className="flex flex-col rounded-xl border border-line bg-white p-5 shadow-sm">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-ink text-paper">
                  <Building2 className="h-5 w-5" />
                </span>
                <h3 className="text-base leading-snug font-semibold text-ink">{tr(d.name)}</h3>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-ink-2">
                <span className="font-semibold text-ink">{t("about.handles")}:</span> {tr(d.scope)}
              </p>
              <div className="mt-auto flex flex-wrap gap-2 pt-4">
                {d.helplines.map((h) => (
                  <a
                    key={h.number}
                    href={`tel:${h.number}`}
                    className="inline-flex items-center gap-1 rounded-md bg-kesar-soft px-2 py-1 text-xs font-semibold text-kesar-dark hover:bg-kesar hover:text-white"
                  >
                    <Phone className="h-3 w-3" />
                    {h.number}
                  </a>
                ))}
                {d.portals.map((p) => (
                  <a
                    key={p.url}
                    href={p.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-md border border-line px-2 py-1 text-xs font-medium text-ink-2 hover:border-kesar hover:text-kesar"
                  >
                    {tr(p.label)}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Geography */}
      <section className="mt-12">
        <h2 className="font-display text-3xl text-ink">{t("about.geo.title")}</h2>
        <p className="mt-1 max-w-2xl text-ink-2">{t("about.geo.sub")}</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {TEHSILS.map((th) => {
            const towns = TOWNS.filter((x) => x.tehsil === th.name);
            return (
              <div key={th.name} className="rounded-xl border border-line bg-white p-4 shadow-sm">
                <div className="flex items-baseline justify-between">
                  <h3 className="font-display text-2xl text-ink">{lang === "hi" ? th.hi : th.name}</h3>
                  <span className="text-xs text-ink-3">{lang === "hi" ? th.name : th.hi}</span>
                </div>
                <p className="mt-1 flex items-center gap-1 text-xs text-ink-3">
                  <MapPin className="h-3.5 w-3.5 text-kesar" />
                  {t("about.constituency")}: {tr(th.constituency)}
                </p>
                <p className="mt-3 text-xs font-semibold tracking-wider text-ink-3 uppercase">
                  {t("about.blocks")} ({th.blocks.length})
                </p>
                <ul className="mt-1.5 flex flex-wrap gap-1">
                  {th.blocks.map((b) => (
                    <li key={b} className="rounded bg-paper-2 px-2 py-0.5 text-xs text-ink-2">
                      {tr(blockLabel(b))}
                    </li>
                  ))}
                </ul>
                {towns.length > 0 && (
                  <>
                    <p className="mt-3 text-xs font-semibold tracking-wider text-ink-3 uppercase">
                      {t("about.towns")}
                    </p>
                    <ul className="mt-1.5 space-y-1 text-xs text-ink-2">
                      {towns.map((tw) => (
                        <li key={tw.name}>
                          {lang === "hi" ? tw.hi : tw.name}{" "}
                          <span className="text-ink-3">
                            ({tw.body === "NPP" ? "Nagar Palika Parishad" : "Nagar Panchayat"})
                          </span>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* SLA */}
      <section className="mt-12">
        <h2 className="font-display text-3xl text-ink">{t("about.sla.title")}</h2>
        <p className="mt-1 max-w-2xl text-ink-2">{t("about.sla.sub")}</p>
        <div className="mt-6 overflow-hidden rounded-xl border border-line bg-white shadow-sm">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line bg-paper-2 text-left text-xs font-semibold tracking-wider text-ink-3 uppercase">
                <th className="px-4 py-3">{t("form.category")}</th>
                <th className="px-4 py-3">{t("about.sla.town")}</th>
                <th className="px-4 py-3">{t("about.sla.village")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {CATEGORIES.map((c) => (
                <tr key={c.id}>
                  <td className="px-4 py-2.5">
                    <span className="flex items-center gap-2 font-medium text-ink">
                      <CategoryIcon icon={c.icon} className="h-4 w-4 text-kesar" />
                      {tr(c.label)}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-ink-2">{formatSla(c.sla.urban, lang)}</td>
                  <td className="px-4 py-2.5 text-ink-2">{formatSla(c.sla.rural, lang)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* FAQ */}
      <section className="mt-12 max-w-3xl">
        <h2 className="font-display text-3xl text-ink">{t("about.faq.title")}</h2>
        <div className="mt-4 space-y-2">
          {FAQ.map((n) => (
            <details
              key={n}
              className="group rounded-xl border border-line bg-white p-4 shadow-sm"
              open={n === 1}
            >
              <summary className="cursor-pointer list-none font-semibold text-ink">
                {t(`about.faq${n}.q` as "about.faq1.q")}
              </summary>
              <p className="mt-2 text-sm leading-relaxed text-ink-2">
                {t(`about.faq${n}.a` as "about.faq1.a")}
              </p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
