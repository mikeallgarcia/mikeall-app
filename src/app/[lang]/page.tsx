import { redirect } from "next/navigation";
import { href, isLocale } from "@/lib/i18n";

/** app.mikeallgarcia.com abre directo en el área del cliente. */
export default async function AppHome({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  redirect(href(isLocale(lang) ? lang : "es", "/cuenta"));
}
