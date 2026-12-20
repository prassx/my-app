"use client";

import { Building2, Clock, Phone, ShieldCheck, Users } from "lucide-react";
import { formatSla } from "@/lib/i18n";
import type { Assignment } from "@/lib/routing";
import { DEPARTMENT_BY_ID } from "@/lib/taxonomy";
import { useI18n } from "./LanguageProvider";

/**
 * Shows exactly which government office owns a complaint, the deadline and the
 * escalation ladder. Used as a live preview in the report form and on the
 * complaint page (where the level currently responsible is highlighted).
 */
export function RoutingCard({
  assignment,
  currentLevel = 0,
  compact = false,
}: {
  assignment: Assignment;
  currentLevel?: number;
  compact?: boolean;
}) {
  const { lang, t, tr } = useI18n();
  const dept = DEPARTMENT_BY_ID[assignment.department];
  const active = Math.min(currentLevel, assignment.ladder.length - 1);

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-white shadow-sm">
      <div className="flex items-center gap-2 border-b border-line bg-ink px-4 py-3 text-paper">
        <Building2 className="h-4 w-4 text-kesar" />
        <p className="text-sm font-semibold">{t("form.routing.title")}</p>
      </div>

      <div className="space-y-4 p-4">
        <div>
          <p className="text-[11px] font-semibold tracking-wider text-ink-3 uppercase">
            {t("common.department")}
          </p>
          <p className="mt-0.5 text-base leading-snug font-semibold text-ink">{tr(dept.name)}</p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
          <div>
            <p className="text-[11px] font-semibold tracking-wider text-ink-3 uppercase">
              {t("form.routing.office")}
            </p>
            <p className="text-sm font-medium text-ink">{tr(assignment.office)}</p>
          </div>
          <div>
            <p className="text-[11px] font-semibold tracking-wider text-ink-3 uppercase">
              {t("form.routing.officer")}
            </p>
            <p className="text-sm font-medium text-ink">{tr(assignment.firstOfficer)}</p>
          </div>
        </div>

        <div className="flex items-start gap-3 rounded-lg bg-kesar-soft p-3">
          <Clock className="mt-0.5 h-5 w-5 shrink-0 text-kesar" />
          <div>
            <p className="text-xs font-medium text-kesar-dark">{t("form.routing.deadline")}</p>
            <p className="font-display text-2xl leading-tight text-kesar-dark">
              {formatSla(assignment.slaHours, lang)}
            </p>
          </div>
        </div>

        <div>
          <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-ink-3 uppercase">
            <ShieldCheck className="h-3.5 w-3.5 text-neem" />
            {t("form.routing.ladder")}
          </p>
          <ol className="mt-2 space-y-1.5">
            {assignment.ladder.map((step, i) => {
              const isActive = i === active;
              const passed = i < active;
              return (
                <li
                  key={`${step.role.en}-${i}`}
                  className={`flex gap-3 rounded-lg border px-3 py-2 text-sm ${
                    isActive
                      ? "border-kesar bg-kesar-soft/60"
                      : passed
                        ? "border-line bg-paper-2/60 text-ink-3"
                        : "border-line bg-white"
                  }`}
                >
                  <span
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                      isActive
                        ? "bg-kesar text-white"
                        : passed
                          ? "bg-ink-3 text-white"
                          : "bg-paper-2 text-ink-2"
                    }`}
                  >
                    {i + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block leading-snug font-semibold text-ink">{tr(step.role)}</span>
                    <span className="block text-xs text-ink-3">{tr(step.office)}</span>
                    <span className="mt-0.5 block text-[11px] font-medium text-ink-2">
                      {i === 0
                        ? t("detail.ladder.now")
                        : `${t("detail.ladder.after")} ${formatSla(step.afterHours, lang)}`}
                    </span>
                  </span>
                </li>
              );
            })}
          </ol>
        </div>

        {assignment.cc.length > 0 && (
          <div>
            <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-ink-3 uppercase">
              <Users className="h-3.5 w-3.5" />
              {t("common.copiedTo")}
            </p>
            <ul className="mt-1.5 flex flex-wrap gap-1.5">
              {assignment.cc.map((c) => (
                <li key={c.en} className="rounded-md bg-paper-2 px-2 py-1 text-xs text-ink-2">
                  {tr(c)}
                </li>
              ))}
            </ul>
          </div>
        )}

        {!compact && (
          <>
            <div className="flex flex-wrap gap-2">
              {assignment.helplines.map((h) => (
                <a
                  key={h.number}
                  href={`tel:${h.number}`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-line px-2.5 py-1.5 text-xs font-medium text-ink-2 hover:border-kesar hover:text-kesar"
                >
                  <Phone className="h-3.5 w-3.5 text-kesar" />
                  <span className="font-semibold text-ink">{h.number}</span>
                  {tr(h.label)}
                </a>
              ))}
            </div>
            <p className="border-t border-line pt-3 text-xs leading-relaxed text-ink-3">
              {tr(assignment.note)}
            </p>
          </>
        )}
      </div>
    </div>
  );
}
