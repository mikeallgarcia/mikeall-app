"use client";

import { useState } from "react";
import { CheckCircle2, Plus, Send, Trash2 } from "lucide-react";
import { money } from "@/lib/format";
import { quoteTotals } from "@/lib/requests/quote-math";
import type { QuoteItem } from "@/lib/types";
import { useI18n } from "./i18n-provider";
import { Button, inputClass, cx } from "./ui";

type Row = { id: number; description: string; quantity: number; unitPrice: number };

/** Armar una cotización en minutos. Montos en centavos; los totales los vuelve a calcular el servidor al guardar (Fase 1). */
export function QuoteBuilder({ initial, depositPercent }: { initial: QuoteItem[]; depositPercent: number }) {
  const { lang, t } = useI18n();
  const [rows, setRows] = useState<Row[]>(initial.map((i, n) => ({ ...i, id: n })));
  const [deposit, setDeposit] = useState(depositPercent);
  const [days, setDays] = useState(7);
  const [sent, setSent] = useState(false);
  const totals = quoteTotals(rows, deposit);
  const update = (id: number, patch: Partial<Row>) =>
    setRows((r) => r.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  const small = cx(inputClass, "min-h-11 px-3 text-[14px]");

  if (sent)
    return (
      <p role="status" className="flex items-center gap-2 rounded-2xl bg-good-bg p-5 text-[15px] text-good">
        <CheckCircle2 size={20} aria-hidden />
        {t.panel.quoteSent}
      </p>
    );

  return (
    <div className="flex flex-col gap-4">
      <ul className="flex flex-col gap-3">
        {rows.map((row, i) => (
          <li
            key={row.id}
            className="grid grid-cols-[1fr_auto] gap-2 rounded-xl border border-line p-3 sm:grid-cols-[1fr_70px_110px_auto] sm:items-end sm:border-0 sm:p-0"
          >
            <label className="col-span-2 flex flex-col gap-1 text-[12px] text-muted sm:col-span-1">
              <span className={cx(i > 0 && "sm:sr-only")}>{t.panel.description}</span>
              <input
                value={row.description}
                onChange={(e) => update(row.id, { description: e.target.value })}
                className={small}
              />
            </label>
            <label className="flex flex-col gap-1 text-[12px] text-muted">
              <span className={cx(i > 0 && "sm:sr-only")}>{t.panel.qty}</span>
              <input
                type="number"
                min={1}
                inputMode="numeric"
                value={row.quantity}
                onChange={(e) => update(row.id, { quantity: Math.max(1, Number(e.target.value) || 1) })}
                className={small}
              />
            </label>
            <label className="flex flex-col gap-1 text-[12px] text-muted">
              <span className={cx(i > 0 && "sm:sr-only")}>{t.panel.unitPrice} (USD)</span>
              <input
                type="number"
                min={0}
                step={5}
                inputMode="decimal"
                value={row.unitPrice / 100}
                onChange={(e) =>
                  update(row.id, { unitPrice: Math.max(0, Math.round((Number(e.target.value) || 0) * 100)) })
                }
                className={small}
              />
            </label>
            <button
              type="button"
              onClick={() => setRows((r) => r.filter((x) => x.id !== row.id))}
              aria-label={`${t.common.cancel}: ${row.description}`}
              disabled={rows.length === 1}
              className="flex h-11 w-11 cursor-pointer items-center justify-center self-end rounded-full text-muted hover:bg-surface-2 hover:text-bad disabled:opacity-30"
            >
              <Trash2 size={17} aria-hidden />
            </button>
          </li>
        ))}
      </ul>
      <Button
        variant="secondary"
        className="self-start"
        onClick={() => setRows((r) => [...r, { id: Date.now(), description: "", quantity: 1, unitPrice: 0 }])}
      >
        <Plus size={16} aria-hidden />
        {t.panel.addItem}
      </Button>

      <div className="grid grid-cols-2 gap-3 border-t border-line pt-4 sm:max-w-sm">
        <label className="flex flex-col gap-1 text-[12px] text-muted">
          {t.panel.depositPercent}
          <input
            type="number"
            min={0}
            max={100}
            value={deposit}
            onChange={(e) => setDeposit(Math.min(100, Math.max(0, Number(e.target.value) || 0)))}
            className={small}
          />
        </label>
        <label className="flex flex-col gap-1 text-[12px] text-muted">
          {t.panel.validDays}
          <input
            type="number"
            min={1}
            max={60}
            value={days}
            onChange={(e) => setDays(Math.max(1, Number(e.target.value) || 1))}
            className={small}
          />
        </label>
      </div>

      <dl className="flex flex-col gap-1 text-[14px] sm:max-w-sm">
        <div className="flex justify-between">
          <dt className="text-muted">{t.common.subtotal}</dt>
          <dd className="tabular-nums">{money(totals.subtotal, lang)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-muted">{t.common.deposit}</dt>
          <dd className="tabular-nums">{money(totals.deposit, lang)}</dd>
        </div>
        <div className="flex justify-between border-t border-line pt-2 text-[16px] font-semibold">
          <dt>{t.common.total}</dt>
          <dd className="font-display text-[22px] font-extrabold tabular-nums">{money(totals.total, lang)}</dd>
        </div>
      </dl>

      <Button
        onClick={() => setSent(true)}
        disabled={totals.total <= 0 || rows.some((r) => !r.description.trim())}
        className="self-start"
      >
        <Send size={16} aria-hidden />
        {t.panel.sendQuote}
      </Button>
    </div>
  );
}
