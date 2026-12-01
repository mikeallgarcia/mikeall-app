import "server-only";
import { cookies } from "next/headers";
import { clients, DEMO_CLIENT_ID } from "@/lib/demo/seed";
import { liveState } from "@/lib/live/data";
import type { Client } from "@/lib/types";

export async function listClients(): Promise<Client[]> {
  const live = await liveState();
  return [...clients, ...live.clients.map(({ id, name, email, city }) => ({ id, name, email, city: city || "" }))];
}

export async function getClient(id: string) {
  return (await listClients()).find((c) => c.id === id) ?? null;
}

/**
 * Demo: si la persona pagó en el cotizador de la web, la cookie mg_client abre su cuenta recién creada.
 * Si no, se muestra la clienta de ejemplo. Fase 1: el usuario de la sesión de Supabase Auth.
 */
export async function currentClient(): Promise<Client> {
  const id = (await cookies()).get("mg_client")?.value;
  if (id) {
    const found = await getClient(id);
    if (found) return found;
  }
  return clients.find((c) => c.id === DEMO_CLIENT_ID)!;
}
