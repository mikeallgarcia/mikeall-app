import type { Metadata } from "next";
import { AccountShell } from "@/components/account-shell";
import { currentClient } from "@/lib/clients/data";
import { listOrdersForClient } from "@/lib/orders/data";

// Las fechas del demo son relativas a hoy y los pedidos pueden venir de la web: se calcula en cada visita.
export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Mi cuenta" };

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const client = await currentClient();
  const orders = await listOrdersForClient(client.id);
  const nextToPay = orders.find((o) => o.status !== "canceled" && o.total > o.paid);
  const balanceDue = orders
    .filter((o) => o.status !== "canceled")
    .reduce((s, o) => s + Math.max(0, o.total - o.paid), 0);
  return (
    <AccountShell
      clientName={client.name}
      clientEmail={client.email}
      balanceDue={balanceDue}
      payHref={nextToPay ? `/cuenta/pedidos/${nextToPay.id}` : undefined}
    >
      {children}
    </AccountShell>
  );
}
