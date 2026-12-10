import { site } from "@/config/site";
import { toPesos, type DisplayCurrency } from "@/config/currency";
import { intlLocale, type Locale } from "@/lib/i18n/config";

/** Montos en centavos → texto con moneda. */
export function money(cents: number, lang: Locale, currency: string = site.currency) {
  return new Intl.NumberFormat(intlLocale(lang), {
    style: "currency",
    currency,
    maximumFractionDigits: cents % 100 === 0 ? 0 : 2,
  }).format(cents / 100);
}

/** Precio para el cliente en la moneda que eligió. Los montos siempre están en centavos de dólar. */
export function price(cents: number, lang: Locale, cur: DisplayCurrency = "USD") {
  if (cur === "DOP")
    return `RD$${new Intl.NumberFormat(intlLocale(lang), { maximumFractionDigits: 0 }).format(toPesos(cents))}`;
  return money(cents, lang);
}

export function shortDate(iso: string, lang: Locale) {
  return new Intl.DateTimeFormat(intlLocale(lang), {
    day: "numeric",
    month: "short",
    timeZone: "America/Santo_Domingo",
  }).format(new Date(iso));
}

export function longDate(iso: string, lang: Locale) {
  return new Intl.DateTimeFormat(intlLocale(lang), {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "America/Santo_Domingo",
  }).format(new Date(iso));
}

export function time(iso: string, lang: Locale) {
  return new Intl.DateTimeFormat(intlLocale(lang), {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "America/Santo_Domingo",
  }).format(new Date(iso));
}

export function fileSize(bytes: number) {
  if (bytes >= 1024 ** 3) return `${(bytes / 1024 ** 3).toFixed(1)} GB`;
  if (bytes >= 1024 ** 2) return `${Math.round(bytes / 1024 ** 2)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

/**
 * Fechas del demo relativas a hoy, para que la agenda y el panel siempre se vean al día.
 * hour en hora de República Dominicana (UTC-4, sin horario de verano).
 */
export function demoDate(daysFromToday: number, hour = 12, minute = 0) {
  const now = new Date();
  const local = new Date(now.getTime() - 4 * 3600 * 1000);
  const d = new Date(
    Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate() + daysFromToday, hour + 4, minute),
  );
  return d.toISOString();
}

/** Hora actual en milisegundos. Separada para que los componentes de servidor la pidan de forma explícita. */
export const nowMs = () => Date.now();

/** Número de solicitud de ejemplo para el demo. */
export const demoRequestNumber = () => `MG-0${149 + Math.floor(Math.random() * 40)}`;
