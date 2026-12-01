"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, CreditCard } from "lucide-react";
import { fmt, href } from "@/lib/i18n/config";
import { mockPaymentProvider } from "@/lib/payments/provider";
import { usePrice } from "./currency-switch";
import { useI18n } from "./i18n-provider";
import { Button } from "./ui";

/** Aceptar una cotización y pagar el depósito (simulado). Fase 1: server action que crea el pedido y abre el checkout. */
export function QuoteActions({ quoteId, deposit, disabled }: { quoteId: string; deposit: number; disabled: boolean }) {
  const { lang, t } = useI18n();
  const price = usePrice();
  const [state, setState] = useState<"idle" | "paying" | "accepted" | "declined">("idle");

  async function accept() {
    setState("paying");
    const r = await mockPaymentProvider.createCheckout({
      orderId: quoteId,
      kind: "deposit",
      amount: deposit,
      currency: "USD",
      description: "Depósito",
    });
    setState(r.ok ? "accepted" : "idle");
  }

  if (state === "accepted")
    return (
      <div role="status" className="flex flex-col items-start gap-3 rounded-2xl bg-good-bg p-5 text-good">
        <span className="flex items-center gap-2 text-[15px] font-semibold">
          <CheckCircle2 size={20} aria-hidden />
          {t.account.accepted}
        </span>
        <Link href={href(lang, "/cuenta")} className="text-[14px] font-semibold underline underline-offset-4">
          {t.account.nav.projects}
        </Link>
      </div>
    );
  if (state === "declined")
    return (
      <p role="status" className="rounded-2xl bg-surface-2 p-5 text-[15px] text-soft">
        {t.account.declined}
      </p>
    );

  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <Button onClick={accept} disabled={disabled || state === "paying"} className="min-h-12 flex-1">
        <CreditCard size={16} aria-hidden />
        {state === "paying" ? t.master.paying : fmt(t.account.accept, { amount: price(deposit) })}
      </Button>
      <Button
        variant="ghost"
        onClick={() => setState("declined")}
        disabled={disabled || state === "paying"}
        className="min-h-12"
      >
        {t.account.decline}
      </Button>
    </div>
  );
}
