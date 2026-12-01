export const locales = ["es", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "es";

export function isLocale(value: string | undefined | null): value is Locale {
  return value === "es" || value === "en";
}

/** Español vive en la raíz (/servicios) e inglés con prefijo (/en/servicios). */
export function href(lang: Locale, path: string = "/") {
  const clean = path.startsWith("/") ? path : `/${path}`;
  if (lang === "es") return clean;
  return clean === "/" ? "/en" : `/en${clean}`;
}

/** Quita el prefijo de idioma para poder cambiar de idioma en la misma página. */
export function stripLocale(pathname: string) {
  if (pathname === "/en") return "/";
  if (pathname.startsWith("/en/")) return pathname.slice(3);
  return pathname || "/";
}

export const intlLocale = (lang: Locale) => (lang === "es" ? "es-DO" : "en-US");

/** Sustituye {variables} en un texto del diccionario. */
export function fmt(text: string, vars: Record<string, string | number>) {
  return text.replace(/\{(\w+)\}/g, (_, key: string) => String(vars[key] ?? `{${key}}`));
}
