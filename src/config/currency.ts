/**
 * Moneda en la que el cliente ve los precios. Los precios viven en dólares (centavos) y el cobro se hace en US$;
 * en pesos solo se muestra la conversión con una tasa de referencia.
 * Demo: la elección se guarda en una cookie de este navegador (vale para la web y el app).
 */
export const CURRENCIES = ["USD", "DOP"] as const;
export type DisplayCurrency = (typeof CURRENCIES)[number];
export const DEFAULT_CURRENCY: DisplayCurrency = "USD";
export const CURRENCY_COOKIE = "mg_cur";
export const CURRENCY_EVENT = "mg-currency";

/** Tasa de referencia del demo, en pesos por dólar. En producción se actualiza cada día con la tasa del Banco Central. */
export const DOP_PER_USD = 63;

export const isCurrency = (v: unknown): v is DisplayCurrency => CURRENCIES.includes(v as DisplayCurrency);

/** Centavos de dólar a pesos enteros. */
export const toPesos = (cents: number) => Math.round((cents / 100) * DOP_PER_USD);

/** Dominio de la cookie: el padre en producción (web y app la comparten); en localhost no hace falta. */
function cookieDomain(host: string) {
  return host === "mikeallgarcia.com" || host.endsWith(".mikeallgarcia.com") ? ".mikeallgarcia.com" : undefined;
}

export function readCurrency(cookie: string): DisplayCurrency {
  const m = cookie.match(new RegExp(`(?:^|; )${CURRENCY_COOKIE}=([A-Z]+)`));
  return m && isCurrency(m[1]) ? m[1] : DEFAULT_CURRENCY;
}

export function applyCurrency(cur: DisplayCurrency) {
  const domain = cookieDomain(location.hostname);
  document.cookie = `${CURRENCY_COOKIE}=${cur}; path=/; max-age=31536000; samesite=lax${domain ? `; domain=${domain}` : ""}${location.protocol === "https:" ? "; secure" : ""}`;
  window.dispatchEvent(new Event(CURRENCY_EVENT));
}
