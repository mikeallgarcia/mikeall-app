"use client";

import { useRef, useState, useTransition } from "react";
import { Check, Landmark, Loader2, X, ZoomIn } from "lucide-react";
import { reviewTransfer } from "@/app/[lang]/panel/pagos/actions";
import { useI18n } from "./i18n-provider";

export type PendingTransfer = {
  id: string;
  clientName: string;
  orderNumber: string;
  orderTitle: string;
  kindLabel: string;
  amount: string;
  date: string;
  receipt: string;
};

const COPY = {
  es: {
    title: "Transferencias por confirmar",
    lead: "Revisa el comprobante y confirma cuando veas el dinero en tu cuenta.",
    view: "Ver comprobante",
    confirm: "Confirmar pago",
    reject: "Rechazar",
    confirmed: "Pago confirmado. El pedido ya arrancó.",
    rejected: "Pago rechazado. El cliente sigue con el depósito pendiente.",
    error: "No se pudo guardar. Inténtalo otra vez.",
    close: "Cerrar",
    receiptOf: "Comprobante de {name}",
  },
  en: {
    title: "Transfers to confirm",
    lead: "Check the receipt and confirm once you see the money in your account.",
    view: "View receipt",
    confirm: "Confirm payment",
    reject: "Reject",
    confirmed: "Payment confirmed. The order has started.",
    rejected: "Payment rejected. The deposit is still pending.",
    error: "Couldn't save. Please try again.",
    close: "Close",
    receiptOf: "Receipt from {name}",
  },
};

/** Lista de transferencias con comprobante que Mikeall tiene que revisar, en "Hoy". */
export function TransferReview({ items }: { items: PendingTransfer[] }) {
  const { lang } = useI18n();
  const c = COPY[lang];
  const [pending, start] = useTransition();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [note, setNote] = useState<{ tone: "good" | "bad"; text: string } | null>(null);
  const [viewing, setViewing] = useState<PendingTransfer | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  const act = (id: string, action: "confirm" | "reject") => {
    setBusyId(id);
    start(async () => {
      const r = await reviewTransfer(id, action);
      setBusyId(null);
      setNote(
        r.ok ? { tone: "good", text: action === "confirm" ? c.confirmed : c.rejected } : { tone: "bad", text: c.error },
      );
      if (viewing?.id === id) dialog.current?.close();
    });
  };

  const open = (item: PendingTransfer) => {
    setViewing(item);
    dialog.current?.showModal();
  };

  if (items.length === 0 && !note) return null;

  return (
    <section className="relative overflow-hidden rounded-[1.6rem] border border-warn/40 bg-gradient-to-br from-warn/10 via-surface to-surface p-5 sm:p-6">
      <div className="flex items-start gap-3">
        <span className="flex h-11 w-11 flex-none items-center justify-center rounded-full bg-warn/15 text-warn">
          <Landmark size={20} aria-hidden />
        </span>
        <div className="flex flex-col gap-0.5">
          <h2 className="font-display text-[19px] font-bold">
            {c.title} {items.length > 0 && <span className="text-warn">· {items.length}</span>}
          </h2>
          <p className="text-[14px] text-muted">{c.lead}</p>
        </div>
      </div>

      {note && (
        <p
          role="status"
          className={`mt-4 flex items-center gap-2 rounded-xl px-3 py-2 text-[14px] font-semibold ${
            note.tone === "good" ? "bg-good/15 text-good" : "bg-bad/15 text-bad"
          }`}
        >
          {note.tone === "good" ? <Check size={16} aria-hidden /> : <X size={16} aria-hidden />} {note.text}
        </p>
      )}

      {items.length > 0 && (
        <ul className="mt-4 flex flex-col gap-3">
          {items.map((it) => (
            <li
              key={it.id}
              className="flex flex-col gap-4 rounded-2xl border border-line bg-canvas/40 p-3 sm:flex-row sm:items-center"
            >
              <button
                type="button"
                onClick={() => open(it)}
                aria-label={c.view}
                className="group relative h-20 w-full flex-none cursor-pointer overflow-hidden rounded-xl border border-line sm:w-20"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={it.receipt} alt="" className="h-full w-full object-cover" />
                <span className="absolute inset-0 flex items-center justify-center bg-black/40 text-white opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100">
                  <ZoomIn size={20} aria-hidden />
                </span>
              </button>
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-[16px] font-semibold">
                  {it.clientName} <span className="font-normal text-muted">· {it.kindLabel}</span>
                </span>
                <span className="truncate text-[13px] text-muted">
                  {it.orderNumber} · {it.orderTitle}
                </span>
                <span className="text-[13px] text-faint">{it.date}</span>
              </div>
              <span className="font-display text-[22px] font-bold tabular-nums">{it.amount}</span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => act(it.id, "reject")}
                  className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border border-line-strong px-4 text-[14px] font-semibold hover:border-bad hover:text-bad disabled:opacity-50"
                >
                  <X size={15} aria-hidden /> {c.reject}
                </button>
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => act(it.id, "confirm")}
                  className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full bg-accent px-4 text-[14px] font-semibold text-on-accent hover:brightness-110 disabled:opacity-50"
                >
                  {busyId === it.id ? (
                    <Loader2 size={15} className="animate-spin" aria-hidden />
                  ) : (
                    <Check size={15} aria-hidden />
                  )}
                  {c.confirm}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <dialog
        ref={dialog}
        onClick={(e) => e.target === dialog.current && dialog.current?.close()}
        onClose={() => setViewing(null)}
        aria-label={viewing ? c.receiptOf.replace("{name}", viewing.clientName) : c.view}
        className="m-auto max-h-[92dvh] w-[min(100%-2rem,560px)] max-w-none overflow-hidden rounded-3xl border border-line bg-surface p-0 text-ink shadow-2xl backdrop:bg-black/80"
      >
        {viewing && (
          <div className="flex max-h-[92dvh] flex-col">
            <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3">
              <span className="flex min-w-0 flex-col">
                <span className="truncate font-semibold">{c.receiptOf.replace("{name}", viewing.clientName)}</span>
                <span className="text-[13px] text-muted">
                  {viewing.orderNumber} · {viewing.amount}
                </span>
              </span>
              <button
                type="button"
                onClick={() => dialog.current?.close()}
                aria-label={c.close}
                className="flex h-10 w-10 flex-none cursor-pointer items-center justify-center rounded-full hover:bg-surface-2"
              >
                <X size={18} aria-hidden />
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-auto bg-black/40 p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={viewing.receipt}
                alt={c.receiptOf.replace("{name}", viewing.clientName)}
                className="mx-auto max-w-full rounded-xl"
              />
            </div>
            <div className="flex justify-end gap-2 border-t border-line px-5 py-3">
              <button
                type="button"
                disabled={pending}
                onClick={() => act(viewing.id, "reject")}
                className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border border-line-strong px-4 text-[14px] font-semibold hover:border-bad hover:text-bad disabled:opacity-50"
              >
                <X size={15} aria-hidden /> {c.reject}
              </button>
              <button
                type="button"
                disabled={pending}
                onClick={() => act(viewing.id, "confirm")}
                className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full bg-accent px-4 text-[14px] font-semibold text-on-accent hover:brightness-110 disabled:opacity-50"
              >
                <Check size={15} aria-hidden /> {c.confirm}
              </button>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
