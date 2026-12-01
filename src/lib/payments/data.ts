import "server-only";
import { payments } from "@/lib/demo/seed";
import { liveState } from "@/lib/live/data";

export async function listPayments() {
  const live = await liveState();
  return [...live.payments, ...payments].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
