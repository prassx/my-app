"use client";

import { useEffect } from "react";
import { useI18n } from "@/components/LanguageProvider";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { t } = useI18n();
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <h1 className="font-display text-3xl text-ink">{t("common.error")}</h1>
      <button
        type="button"
        onClick={reset}
        className="mt-6 rounded-lg bg-kesar px-5 py-2.5 text-sm font-semibold text-white hover:bg-kesar-dark"
      >
        {t("common.retry")}
      </button>
    </div>
  );
}
