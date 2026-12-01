/** Datos de marca y contacto. Todo lo que dependa del cliente vive aquí, no en las pantallas. */
export const site = {
  name: "Mikeall García",
  shortName: "Mikeall",
  domain: "mikeallgarcia.com",
  city: "Punta Cana, República Dominicana",
  /** Moneda de cobro: por confirmar con el cliente (define el proveedor de pagos). */
  currency: "USD",
  bookingPhone: "+1 829 843 8734",
  whatsapp: "18298438734",
  email: "booking@mikeallgarcia.com",
  social: {
    instagram: "https://www.instagram.com/mikeall_garcia",
    soundcloud: "https://soundcloud.com/mikeallgarciaofficial",
    facebook: "https://www.facebook.com/MikeallGarciaofficial/",
  },
} as const;

/** Archivos del cliente: formatos y tamaño (a confirmar con Mikeall). */
export const files = {
  accepted: [".wav", ".aiff", ".flac", ".zip"],
  maxSizeMb: 2048,
  retentionDays: 90,
} as const;
