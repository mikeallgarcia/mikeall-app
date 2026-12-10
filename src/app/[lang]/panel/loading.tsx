import { LogoMark } from "@/components/wordmark";

/** Mientras carga una sección: la cara del logo con un pulso suave, en el espacio del contenido. */
export default function Loading() {
  return (
    <div role="status" className="flex min-h-[50dvh] flex-col items-center justify-center gap-4 text-faint">
      <LogoMark className="mg-pulse h-14 text-ink" />
      <span className="sr-only">Cargando…</span>
    </div>
  );
}
