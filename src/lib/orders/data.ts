import "server-only";
import { files, orders, revisions } from "@/lib/demo/seed";
import { liveState, type LiveOrder } from "@/lib/live/data";
import type { Order } from "@/lib/types";

/** Capa de datos de pedidos y archivos (módulos Requests & Quotes y Client Files). */
export async function listOrders(): Promise<(Order & Partial<Pick<LiveOrder, "summary" | "source">>)[]> {
  const live = await liveState();
  return [...live.orders, ...orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function listOrdersForClient(clientId: string) {
  return (await listOrders()).filter((o) => o.clientId === clientId);
}

export async function getOrder(id: string) {
  return (await listOrders()).find((o) => o.id === id) ?? null;
}

export async function filesForOrder(orderId: string) {
  return files.filter((f) => f.orderId === orderId);
}

export async function filesForClient(clientId: string) {
  const ids = new Set(orders.filter((o) => o.clientId === clientId).map((o) => o.id));
  return files.filter((f) => ids.has(f.orderId));
}

export async function revisionsForOrder(orderId: string) {
  return revisions.filter((r) => r.orderId === orderId);
}
