"use client";

import Link from "next/link";
import { ExternalLink, Phone } from "lucide-react";
import { useI18n } from "./LanguageProvider";
import { Logo } from "./Header";

const PORTALS = [
  { label: "Jansunwai (Samadhan) UP", url: "https://jansunwai.up.nic.in" },
  { label: "e-NagarSewa UP", url: "https://e-nagarsewaup.gov.in" },
  { label: "District Sitapur (official)", url: "https://sitapur.nic.in" },
  { label: "UP Jal Nigam", url: "http://jn.upsdc.gov.in" },
];

export function Footer() {
  const { t } = useI18n();
  return (
    <footer className="no-print mt-16 border-t border-line bg-ink text-paper">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="flex items-center gap-3">
            <Logo className="h-11 w-11" />
            <div>
              <p className="font-display text-2xl">{t("brand.name")}</p>
              <p className="text-xs text-paper/70">सीतापुर · उत्तर प्रदेश</p>
            </div>
          </div>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-paper/80">{t("footer.about")}</p>
          <p className="mt-4 inline-flex items-center gap-2 rounded-lg bg-kesar px-3 py-2 text-sm font-semibold text-white">
            <Phone className="h-4 w-4" />
            {t("footer.emergency")}
          </p>
        </div>

        <div className="lg:col-span-3">
          <p className="text-xs font-semibold tracking-wider text-paper/60 uppercase">
            {t("footer.links")}
          </p>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link href="/report" className="text-paper/85 hover:text-white">
                {t("nav.report")}
              </Link>
            </li>
            <li>
              <Link href="/issues" className="text-paper/85 hover:text-white">
                {t("nav.issues")}
              </Link>
            </li>
            <li>
              <Link href="/track" className="text-paper/85 hover:text-white">
                {t("nav.track")}
              </Link>
            </li>
            <li>
              <Link href="/dashboard" className="text-paper/85 hover:text-white">
                {t("nav.dashboard")}
              </Link>
            </li>
            <li>
              <Link href="/officials" className="text-paper/85 hover:text-white">
                {t("nav.officials")}
              </Link>
            </li>
            <li>
              <Link href="/about" className="text-paper/85 hover:text-white">
                {t("nav.about")}
              </Link>
            </li>
          </ul>
        </div>

        <div className="lg:col-span-4">
          <p className="text-xs font-semibold tracking-wider text-paper/60 uppercase">
            {t("footer.official")}
          </p>
          <ul className="mt-3 space-y-2 text-sm">
            {PORTALS.map((p) => (
              <li key={p.url}>
                <a
                  href={p.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-paper/85 hover:text-white"
                >
                  {p.label}
                  <ExternalLink className="h-3.5 w-3.5 opacity-60" />
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-wrap gap-2 text-xs">
            {[
              ["112", "Police / Fire"],
              ["1076", "CM Helpline"],
              ["1533", "e-NagarSewa"],
              ["1912", "Electricity"],
              ["104", "Health"],
            ].map(([num, label]) => (
              <a
                key={num}
                href={`tel:${num}`}
                className="rounded-md border border-paper/20 px-2 py-1 text-paper/85 hover:border-paper/50"
              >
                <span className="font-semibold text-white">{num}</span> {label}
              </a>
            ))}
          </div>
        </div>
      </div>
      <div className="border-t border-paper/10">
        <p className="mx-auto max-w-7xl px-4 py-4 text-xs text-paper/60 sm:px-6">
          {t("footer.disclaimer")}
        </p>
      </div>
    </footer>
  );
}
