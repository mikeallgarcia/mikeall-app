import "server-only";
import { works } from "@/lib/demo/seed";
import { liveState } from "@/lib/live/data";
import type { WorkCategory } from "@/lib/types";

/**
 * Capa de datos del portafolio. Demo: los trabajos viven en el backend del demo de la web,
 * así lo que Mikeall edita aquí sale en la web. Fase 1: tabla works en Supabase.
 */
export async function listWorks(category?: WorkCategory) {
  const live = await liveState();
  const all = live.ok ? live.works : works;
  return category ? all.filter((w) => w.category === category) : all;
}

export async function getWork(slug: string) {
  return (await listWorks()).find((w) => w.slug === slug) ?? null;
}
