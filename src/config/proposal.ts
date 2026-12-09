/**
 * Propuesta comercial que se muestra en el modal de bienvenida del demo.
 * Montos en dólares. videoUrl acepta un .mp4 en /public o un enlace de YouTube, Vimeo o Loom.
 */
export const proposal = {
  pdfUrl: "/propuesta-mikeall-garcia.pdf",
  /** Cotización tradicional (carta, partidas y firma). Fuente en docs/cotizacion/cotizacion.html de la web. */
  quoteUrl: "/cotizacion-mikeall-garcia.pdf",
  videoUrl: "/video/propuesta.mp4",
  videoPoster: "/images/propuesta-poster.jpg",
  currency: "USD",
  developmentRegular: 550,
  developmentPrice: 320,
  annual: 480,
  monthlyOptional: 320,
} as const;

export const firstPayment = proposal.developmentPrice + proposal.annual;
