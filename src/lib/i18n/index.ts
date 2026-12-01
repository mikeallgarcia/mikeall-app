import { en } from "./en";
import { es, type Dict } from "./es";
import type { Locale } from "./config";
import type { Localized } from "@/lib/types";

export type { Dict };
export * from "./config";

export function getDict(lang: Locale): Dict {
  return lang === "en" ? en : es;
}

/** Elige el texto del idioma en un campo de contenido { es, en }. */
export function loc<T>(value: { es: T; en: T }, lang: Locale): T {
  return value[lang];
}

export type { Localized };
