import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RootHtml } from "@/components/root-html";
import { I18nProvider } from "@/components/i18n-provider";
import { DemoProvider } from "@/components/demo";
import { getDict, isLocale, locales } from "@/lib/i18n";
import { demoCredentials } from "@/lib/demo-gate";

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const t = getDict(isLocale(lang) ? lang : "es");
  return {
    title: { default: t.meta.title, template: "%s · Mikeall García" },
    description: t.meta.description,
    // Demo privado: sin indexar (además del encabezado X-Robots-Tag y robots.txt).
    robots: { index: false, follow: false },
    alternates: { languages: { es: "/", en: "/en" } },
  };
}

export default async function LangLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDict(lang);
  return (
    <RootHtml lang={lang}>
      <I18nProvider lang={lang} t={t}>
        <a
          href="#contenido"
          className="sr-only z-[60] rounded-full bg-accent px-4 py-2 font-semibold text-on-accent focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          {t.common.skip}
        </a>
        <DemoProvider gated={demoCredentials() !== null} surface="app">
          {children}
        </DemoProvider>
      </I18nProvider>
    </RootHtml>
  );
}
