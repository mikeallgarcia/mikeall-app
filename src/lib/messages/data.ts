import "server-only";
import { threads } from "@/lib/demo/seed";

/** Capa de datos de mensajes (módulo Messaging). */
export async function listThreads() {
  return threads;
}

export async function threadsForClient(clientName: string) {
  return threads.filter((t) => t.clientName === clientName);
}
