"use client";

import { createContext, useContext } from "react";
import type { Dict } from "@/lib/i18n/es";
import type { Locale } from "@/lib/i18n/config";

const I18nContext = createContext<{ lang: Locale; t: Dict } | null>(null);

export function I18nProvider({ lang, t, children }: { lang: Locale; t: Dict; children: React.ReactNode }) {
  return <I18nContext.Provider value={{ lang, t }}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n fuera de I18nProvider");
  return ctx;
}
