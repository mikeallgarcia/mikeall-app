import type { Localized } from "@/lib/types";

/**
 * Lista de precios por servicio que usa el borrador de cotización con AI.
 * La AI solo escoge partidas de esta lista y cuántas van; el precio de cada una sale de aquí
 * y el total lo calcula el servidor. Así la AI nunca inventa un precio.
 * Demo: los mismos montos de ejemplo del cotizador de la web, en centavos de dólar.
 * En Fase 1 salen de la tabla services y los cambia Mikeall en Servicios y precios.
 */
export type PriceItem = {
  key: string;
  label: Localized;
  unitPrice: number;
  /** Qué cuenta la cantidad: una vez, horas, canciones o músicos. */
  per: "once" | "hour" | "song" | "musician";
};

export const priceList: Record<string, PriceItem[]> = {
  "cancion-a-la-medida": [
    {
      key: "cancion",
      label: { es: "Canción a la medida: letra, música y producción", en: "Custom song: lyrics, music and production" },
      unitPrice: 35000,
      per: "once",
    },
    { key: "artista", label: { es: "Tema para un artista", en: "Song for an artist" }, unitPrice: 10000, per: "once" },
    { key: "video", label: { es: "Video con la letra", en: "Lyric video" }, unitPrice: 4000, per: "once" },
    {
      key: "instrumental",
      label: { es: "Versión instrumental", en: "Instrumental version" },
      unitPrice: 3000,
      per: "once",
    },
    { key: "express", label: { es: "Entrega express", en: "Express delivery" }, unitPrice: 8000, per: "once" },
    {
      key: "vivo",
      label: { es: "Mikeall la canta en vivo en el evento", en: "Mikeall sings it live at the event" },
      unitPrice: 25000,
      per: "once",
    },
  ],
  jingles: [
    { key: "j15", label: { es: "Jingle de 15 segundos", en: "15-second jingle" }, unitPrice: 20000, per: "once" },
    { key: "j30", label: { es: "Jingle de 30 segundos", en: "30-second jingle" }, unitPrice: 30000, per: "once" },
    { key: "j60", label: { es: "Jingle de 60 segundos", en: "60-second jingle" }, unitPrice: 45000, per: "once" },
    {
      key: "lic_redes",
      label: { es: "Licencia de uso: redes sociales", en: "Usage license: social media" },
      unitPrice: 8000,
      per: "once",
    },
    {
      key: "lic_radio",
      label: { es: "Licencia de uso: radio y redes", en: "Usage license: radio and social" },
      unitPrice: 15000,
      per: "once",
    },
    {
      key: "lic_todo",
      label: { es: "Licencia de uso: todos los medios", en: "Usage license: all media" },
      unitPrice: 25000,
      per: "once",
    },
    { key: "cortes", label: { es: "Versiones cortas extra", en: "Extra cut-downs" }, unitPrice: 5000, per: "once" },
    { key: "locucion", label: { es: "Locución hablada", en: "Spoken voice-over" }, unitPrice: 4000, per: "once" },
    { key: "express", label: { es: "Entrega express", en: "Express delivery" }, unitPrice: 8000, per: "once" },
  ],
  "en-vivo": [
    {
      key: "solo",
      label: { es: "Show en vivo: Mikeall solo", en: "Live show: Mikeall solo" },
      unitPrice: 25000,
      per: "hour",
    },
    { key: "duo", label: { es: "Show en vivo: dúo", en: "Live show: duo" }, unitPrice: 40000, per: "hour" },
    {
      key: "banda",
      label: { es: "Show en vivo: banda completa", en: "Live show: full band" },
      unitPrice: 90000,
      per: "hour",
    },
    {
      key: "sonido",
      label: { es: "Sonido profesional (hasta 300 personas)", en: "Pro sound system (up to 300 people)" },
      unitPrice: 20000,
      per: "once",
    },
    { key: "luces", label: { es: "Iluminación de tarima", en: "Stage lighting" }, unitPrice: 15000, per: "once" },
    {
      key: "traslado_interior",
      label: { es: "Traslado: interior del país", en: "Travel: elsewhere in the Dominican Republic" },
      unitPrice: 15000,
      per: "once",
    },
    {
      key: "traslado_exterior",
      label: {
        es: "Traslado fuera de República Dominicana (por músico)",
        en: "Travel outside the Dominican Republic (per musician)",
      },
      unitPrice: 50000,
      per: "musician",
    },
  ],
  "mezcla-y-masterizacion": [
    { key: "master", label: { es: "Masterización", en: "Mastering" }, unitPrice: 4000, per: "song" },
    { key: "mezcla", label: { es: "Mezcla", en: "Mixing" }, unitPrice: 8000, per: "song" },
    { key: "stems", label: { es: "Stems por grupo", en: "Grouped stems" }, unitPrice: 2000, per: "song" },
  ],
  "sesiones-de-grabacion": [
    {
      key: "hora",
      label: { es: "Sesión de grabación con Mikeall", en: "Recording session with Mikeall" },
      unitPrice: 4500,
      per: "hour",
    },
    { key: "video", label: { es: "Video de la sesión", en: "Session video" }, unitPrice: 3000, per: "once" },
    { key: "edicion", label: { es: "Edición y afinación", en: "Editing and tuning" }, unitPrice: 2500, per: "once" },
  ],
};

/** Tope de cantidad por partida, para que un borrador raro no dispare el total. */
export const MAX_QUANTITY: Record<PriceItem["per"], number> = { once: 3, hour: 12, song: 30, musician: 8 };
