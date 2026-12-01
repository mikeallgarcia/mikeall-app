"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { href, stripLocale } from "@/lib/i18n/config";
import { useI18n } from "./i18n-provider";

/** Cambia de idioma quedándose en la misma página. */
export function LangSwitch({ className }: { className?: string }) {
  const { lang, t } = useI18n();
  const path = usePathname();
  const other = lang === "es" ? "en" : "es";
  return (
    <Link
      href={href(other, stripLocale(path))}
      hrefLang={other}
      aria-label={t.common.languageLabel}
      className={
        className ??
        "flex h-10 items-center rounded-full px-3 text-[13px] font-semibold text-muted uppercase transition hover:bg-surface-2 hover:text-ink"
      }
    >
      {other}
    </Link>
  );
}
