import "server-only";
import { quotes, requests } from "@/lib/demo/seed";

/** Capa de datos de solicitudes y cotizaciones (módulo Requests & Quotes). */
export async function listRequests() {
  return [...requests].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getRequest(id: string) {
  return requests.find((r) => r.id === id) ?? null;
}

export async function listRequestsForClient(clientId: string) {
  return requests.filter((r) => r.clientId === clientId);
}

export async function listQuotes() {
  return quotes;
}

export async function getQuote(id: string) {
  return quotes.find((q) => q.id === id) ?? null;
}

export async function quoteForRequest(requestId: string) {
  return quotes.find((q) => q.requestId === requestId) ?? null;
}
