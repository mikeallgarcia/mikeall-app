import { archivo, instrument } from "@/app/fonts";
import "@/app/globals.css";
import Script from "next/script";
import { SKIN_SCRIPT } from "@/config/skins";
import { SPLASH_SCRIPT, Splash } from "./splash";

/** Antes de pintar: aplica el tema (claro u oscuro) y el skin guardados para que no parpadee. Oscuro y fuego por defecto. */
const themeScript = `try{var t=localStorage.getItem("mg_theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t;}catch(e){}${SKIN_SCRIPT}${SPLASH_SCRIPT}`;

export function RootHtml({ lang, children }: { lang: string; children: React.ReactNode }) {
  return (
    <html
      lang={lang}
      data-theme="dark"
      className={`${archivo.variable} ${instrument.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-dvh bg-canvas text-ink">
        {/* eslint-disable-next-line @next/next/no-before-interactive-script-outside-document -- en App Router va en el layout raíz */}
        <Script id="mg-theme" strategy="beforeInteractive">
          {themeScript}
        </Script>
        <Splash />
        {children}
      </body>
    </html>
  );
}
