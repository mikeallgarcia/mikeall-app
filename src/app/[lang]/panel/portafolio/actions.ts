"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { liveWrite } from "@/lib/live/data";
import type { Work } from "@/lib/types";

/**
 * Acciones del portafolio. En el demo escriben en el backend de la web, así el cambio sale en mikeallgarcia.com
 * al instante. Fase 1: tabla works en Supabase (solo equipo y admin pueden escribir, por RLS).
 */
export type WorkForm = {
  title: string;
  category: Work["category"];
  year: number;
  role: string;
  description: string;
  clientName: string;
  soundcloudUrl: string;
  cover: string;
  featured: boolean;
  published: boolean;
};
export type WorkResult = { ok: true; work?: Work } | { ok: false; error: string };

const form = z.object({
  title: z.string().trim().min(2).max(140),
  category: z.enum(["custom_song", "jingle", "live", "production", "mix_master"]),
  year: z.number().int().min(1990).max(2100),
  role: z.string().trim().max(120),
  description: z.string().trim().max(600),
  clientName: z.string().trim().max(120),
  soundcloudUrl: z.string().trim().max(400),
  cover: z.string().trim().max(400),
  featured: z.boolean(),
  published: z.boolean(),
});
const slug = z.string().min(1).max(80);

const done = (status: number, data: { error?: string; work?: Work }): WorkResult => {
  revalidatePath("/[lang]/panel", "layout");
  return status === 200 ? { ok: true, work: data.work } : { ok: false, error: data.error ?? "invalid" };
};

export async function createWork(input: WorkForm): Promise<WorkResult> {
  const p = form.safeParse(input);
  if (!p.success) return { ok: false, error: "invalid" };
  const r = await liveWrite<{ work?: Work }>("/works", "POST", p.data);
  return done(r.status, r.data);
}

export async function updateWork(id: string, input: Partial<WorkForm>): Promise<WorkResult> {
  const p = form.partial().safeParse(input);
  if (!p.success || !slug.safeParse(id).success) return { ok: false, error: "invalid" };
  const r = await liveWrite<{ work?: Work }>(`/works/${encodeURIComponent(id)}`, "PATCH", p.data);
  return done(r.status, r.data);
}

export async function deleteWork(id: string): Promise<WorkResult> {
  if (!slug.safeParse(id).success) return { ok: false, error: "invalid" };
  const r = await liveWrite(`/works/${encodeURIComponent(id)}`, "DELETE");
  return done(r.status, r.data);
}

export async function reorderWorks(order: string[]): Promise<WorkResult> {
  const p = z.array(slug).max(200).safeParse(order);
  if (!p.success) return { ok: false, error: "invalid" };
  const r = await liveWrite("/works", "PUT", { order: p.data });
  return done(r.status, r.data);
}
