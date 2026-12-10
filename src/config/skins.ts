/**
 * Skins del portal: la misma web y el mismo app con otra paleta de acento.
 * Los elige Mikeall en Panel → Ajustes y se ven en la web y en el app.
 * Demo: se guarda en una cookie de este navegador (vale para la web y el app).
 * Fase 1: se guarda en la base (tenants.skin) y lo ven todos los visitantes.
 * Los colores de cada skin están en src/app/globals.css.
 */
export const SKINS = [
  {
    id: "fuego",
    label: { es: "Fuego", en: "Fire" },
    hint: { es: "Rojo y naranja, con la energía de la tarima", en: "Red and orange, with stage energy" },
    swatch: ["#0b0a0c", "#d9360f", "#ff8a3d"],
  },
  {
    id: "magenta",
    label: { es: "Magenta", en: "Magenta" },
    hint: { es: "La paleta original, sacada de su Instagram", en: "The original palette, taken from his Instagram" },
    swatch: ["#0b0a0c", "#e0177c", "#ff6fb3"],
  },
  {
    id: "oro",
    label: { es: "Oro", en: "Gold" },
    hint: { es: "Sobrio y elegante, para eventos de gala", en: "Sober and elegant, for gala events" },
    swatch: ["#0b0a0c", "#d4a84f", "#ecd08f"],
  },
  {
    id: "cobalto",
    label: { es: "Cobalto", en: "Cobalt" },
    hint: { es: "Azul de tarima y luces de estudio", en: "Stage blue and studio lights" },
    swatch: ["#0b0a0c", "#3b5cf0", "#a3b5ff"],
  },
  {
    id: "plata",
    label: { es: "Plata", en: "Silver" },
    hint: { es: "Blanco y negro, sin color", en: "Black and white, no color" },
    swatch: ["#0b0a0c", "#ece8e4", "#5f5a55"],
  },
] as const;

export type Skin = (typeof SKINS)[number]["id"];
export const DEFAULT_SKIN: Skin = "fuego";
export const SKIN_COOKIE = "mg_skin";

export const isSkin = (v: unknown): v is Skin => SKINS.some((s) => s.id === v);

/** Dominio de la cookie: el padre en producción (web y app la comparten); en localhost no hace falta. */
function cookieDomain(host: string) {
  return host === "mikeallgarcia.com" || host.endsWith(".mikeallgarcia.com") ? ".mikeallgarcia.com" : undefined;
}

/** Guarda el skin y lo aplica al momento. Solo en el navegador. */
export function applySkin(skin: Skin) {
  document.documentElement.dataset.skin = skin;
  const domain = cookieDomain(location.hostname);
  document.cookie = `${SKIN_COOKIE}=${skin}; path=/; max-age=31536000; samesite=lax${domain ? `; domain=${domain}` : ""}${location.protocol === "https:" ? "; secure" : ""}`;
}

/** Para el <head>: aplica el skin guardado antes de pintar, sin parpadeo. */
export const SKIN_SCRIPT = `try{var s=document.cookie.match(/(?:^|; )${SKIN_COOKIE}=(${SKINS.map((s) => s.id).join("|")})/);if(s)document.documentElement.dataset.skin=s[1];}catch(e){}`;
