import { href, type Locale } from "@/lib/i18n/config";

/**
 * El proyecto vive en dos apps, igual que dB Studios BCN:
 * la web (mikeallgarcia.com, puerto 8000) y el app de clientes y panel (app.mikeallgarcia.com, puerto 8001).
 * No son secretos: solo direcciones públicas para enlazar de una a la otra.
 */
export const WEB_URL = (process.env.NEXT_PUBLIC_WEB_URL ?? "http://localhost:8000").replace(/\/$/, "");
export const APP_URL = (process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:8001").replace(/\/$/, "");

export const webHref = (lang: Locale, path: string = "/") => `${WEB_URL}${href(lang, path)}`;
export const appHref = (lang: Locale, path: string = "/") => `${APP_URL}${href(lang, path)}`;
