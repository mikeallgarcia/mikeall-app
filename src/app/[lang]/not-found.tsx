import Link from "next/link";

export default function NotFound() {
  return (
    <main id="contenido" className="mx-auto flex min-h-[60dvh] max-w-xl flex-col items-start justify-center gap-4 px-4">
      <p className="font-display text-[80px] leading-none font-black text-accent-ink">404</p>
      <h1 className="font-display text-[32px] font-extrabold">Esta página no existe</h1>
      <p className="text-muted">Puede que el enlace esté mal o que la página se haya movido.</p>
      <Link
        href="/"
        className="inline-flex min-h-11 items-center rounded-full bg-accent px-5 font-semibold text-on-accent"
      >
        Volver al inicio
      </Link>
    </main>
  );
}
