import type { QuoteItem } from "@/lib/types";

/**
 * Cálculo de cotizaciones. Es puro para poder mostrarlo en pantalla mientras se arma,
 * pero el total que se cobra siempre se recalcula en el servidor (Fase 1).
 */
export function quoteTotals(items: QuoteItem[], depositPercent: number) {
  const subtotal = items.reduce(
    (sum, i) => sum + Math.max(0, Math.round(i.quantity)) * Math.max(0, Math.round(i.unitPrice)),
    0,
  );
  const deposit = Math.round((subtotal * Math.min(100, Math.max(0, depositPercent))) / 100);
  return { subtotal, deposit, total: subtotal, balance: subtotal - deposit };
}
