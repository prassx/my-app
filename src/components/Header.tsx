"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Camera, Globe, Menu, Phone, X } from "lucide-react";
import { useI18n } from "./LanguageProvider";

const NAV = [
  { href: "/", key: "nav.home" },
  { href: "/issues", key: "nav.issues" },
  { href: "/track", key: "nav.track" },
  { href: "/dashboard", key: "nav.dashboard" },
  { href: "/officials", key: "nav.officials" },
  { href: "/about", key: "nav.about" },
] as const;

const HELPLINES = [
  { label: "strip.emergency", number: "112" },
  { label: "strip.cm", number: "1076" },
  { label: "strip.nagar", number: "1533" },
  { label: "strip.power", number: "1912" },
] as const;

export function Logo({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <rect width="40" height="40" rx="11" fill="#17233f" />
      <path
        d="M20 6.5c-5.2 0-9.4 4.2-9.4 9.4 0 6.6 9.4 17.6 9.4 17.6s9.4-11 9.4-17.6c0-5.2-4.2-9.4-9.4-9.4z"
        fill="#d9541e"
      />
      <path
        d="M15.2 16.2l3.3 3.3 6.4-6.8"
        fill="none"
        stroke="#fff"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Header() {
  const { t, lang, toggle } = useI18n();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="no-print sticky top-0 z-40">
      <div className="bg-ink text-paper">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-1.5 text-xs sm:px-6">
          <div className="flex items-center gap-3 overflow-x-auto whitespace-nowrap">
            {HELPLINES.map((h) => (
              <a
                key={h.number}
                href={`tel:${h.number}`}
                className="inline-flex items-center gap-1 text-paper/85 transition hover:text-white"
              >
                <Phone className="h-3 w-3 text-kesar" />
                <span className="font-semibold text-white">{h.number}</span>
                <span className="hidden sm:inline">{t(h.label)}</span>
              </a>
            ))}
          </div>
          <span className="hidden shrink-0 text-paper/70 lg:inline">{t("strip.district")}</span>
        </div>
      </div>

      <div className="border-b border-line bg-paper/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link href="/" className="flex items-center gap-3">
            <Logo />
            <span className="leading-tight">
              <span className="block font-display text-xl tracking-tight text-ink sm:text-2xl">
                {t("brand.name")}
              </span>
              <span className="block text-[11px] font-medium text-ink-3">
                {lang === "en" ? "सीतापुर समाधान" : "Sitapur Samadhan"}
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                  isActive(item.href)
                    ? "bg-ink text-paper"
                    : "text-ink-2 hover:bg-paper-2 hover:text-ink"
                }`}
              >
                {t(item.key)}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggle}
              title={t("lang.to")}
              className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-2.5 py-2 text-sm font-semibold text-ink transition hover:border-ink-3"
            >
              <Globe className="h-4 w-4 text-kesar" />
              <span>{t("lang.toggle")}</span>
            </button>
            <Link
              href="/report"
              className="hidden items-center gap-2 rounded-lg bg-kesar px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-kesar-dark sm:inline-flex"
            >
              <Camera className="h-4 w-4" />
              {t("nav.report")}
            </Link>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-label={t("nav.menu")}
              aria-expanded={open}
              className="inline-flex rounded-lg border border-line bg-white p-2 text-ink lg:hidden"
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {open && (
          <nav className="border-t border-line bg-white px-4 py-3 lg:hidden">
            <div className="grid gap-1">
              {NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`rounded-lg px-3 py-2.5 text-sm font-medium ${
                    isActive(item.href) ? "bg-ink text-paper" : "text-ink-2 hover:bg-paper-2"
                  }`}
                >
                  {t(item.key)}
                </Link>
              ))}
              <Link
                href="/report"
                onClick={() => setOpen(false)}
                className="mt-2 inline-flex items-center justify-center gap-2 rounded-lg bg-kesar px-4 py-2.5 text-sm font-semibold text-white"
              >
                <Camera className="h-4 w-4" />
                {t("nav.report")}
              </Link>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}
