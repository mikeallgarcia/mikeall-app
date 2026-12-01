import "server-only";
import { notFound } from "next/navigation";
import { getDict, isLocale } from "./index";

/** Idioma y diccionario de una página a partir de params. */
export async function pageI18n(params: Promise<{ lang: string }>) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return { lang, t: getDict(lang) };
}
