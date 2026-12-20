"use client";

import { createContext, useContext, useEffect, useSyncExternalStore, type ReactNode } from "react";
import { t as translate, tr as pick, type DictKey } from "@/lib/i18n";
import type { Localized } from "@/lib/sitapur";
import type { Lang } from "@/lib/taxonomy";

interface I18nContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  toggle: () => void;
  t: (key: DictKey) => string;
  tr: (value: Localized) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

// The chosen language lives in localStorage and is read through useSyncExternalStore,
// so the server render ("en") and the browser stay in sync without a hydration mismatch.
const KEY = "sitapur-lang";
const listeners = new Set<() => void>();

function subscribe(cb: () => void): () => void {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

function getSnapshot(): Lang {
  try {
    return window.localStorage.getItem(KEY) === "hi" ? "hi" : "en";
  } catch {
    return "en";
  }
}

function getServerSnapshot(): Lang {
  return "en";
}

function storeLang(next: Lang): void {
  try {
    window.localStorage.setItem(KEY, next);
  } catch {
    // storage unavailable
  }
  listeners.forEach((cb) => cb());
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const lang = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  return (
    <I18nContext.Provider
      value={{
        lang,
        setLang: storeLang,
        toggle: () => storeLang(lang === "en" ? "hi" : "en"),
        t: (key) => translate(key, lang),
        tr: (value) => pick(value, lang),
      }}
    >
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside LanguageProvider");
  return ctx;
}
