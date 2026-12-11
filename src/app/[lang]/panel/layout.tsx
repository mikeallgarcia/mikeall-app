import type { Metadata } from "next";
import { PanelShell } from "@/components/panel-shell";
import { listRequests } from "@/lib/requests/data";
import { listThreads } from "@/lib/messages/data";

// Las fechas del demo son relativas a hoy: se calculan en cada visita.
export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Panel" };

/** Fase 1: aquí se exige sesión con rol de equipo o admin (en el servidor y en RLS), no solo en la interfaz. */
export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const [requests, threads] = await Promise.all([listRequests(), listThreads()]);
  // Conversaciones donde el último mensaje es del cliente: esperan respuesta de Mikeall.
  const unread = threads.filter((th) => th.messages[th.messages.length - 1]?.from === "client").length;
  return (
    <PanelShell newRequests={requests.filter((r) => r.status === "new").length} unread={unread}>
      {children}
    </PanelShell>
  );
}
