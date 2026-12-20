"use client";

import Link from "next/link";
import { useI18n } from "@/components/LanguageProvider";

export default function NotFound() {
  const { t } = useI18n();
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <p className="font-display text-6xl text-kesar">404</p>
      <h1 className="mt-3 font-display text-3xl text-ink">{t("detail.notFound")}</h1>
      <div className="mt-6 flex justify-center gap-3">
        <Link
          href="/issues"
          className="rounded-lg bg-kesar px-5 py-2.5 text-sm font-semibold text-white hover:bg-kesar-dark"
        >
          {t("nav.issues")}
        </Link>
        <Link
          href="/"
          className="rounded-lg border border-line bg-white px-5 py-2.5 text-sm font-semibold text-ink"
        >
          {t("nav.home")}
        </Link>
      </div>
    </div>
  );
}
