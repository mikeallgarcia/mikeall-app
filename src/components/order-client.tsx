"use client";

import { useState } from "react";
import { CheckCircle2, CreditCard, Download, Lock, Send, Upload } from "lucide-react";
import { fileSize } from "@/lib/format";
import { fmt } from "@/lib/i18n/config";
import { mockPaymentProvider } from "@/lib/payments/provider";
import type { ClientFile } from "@/lib/types";
import { usePrice } from "./currency-switch";
import { useI18n } from "./i18n-provider";
import { Button, inputClass, cx } from "./ui";

/**
 * Entrega final: bloqueada hasta pagar el saldo. Fase 1: el servidor genera un enlace firmado
 * que vence (Client Files) solo si balance_due es 0.
 */
export function DeliveryBox({ file, balance }: { file: ClientFile; balance: number }) {
  const { t } = useI18n();
  const price = usePrice();
  const [due, setDue] = useState(balance);
  const [paying, setPaying] = useState(false);
  const [downloaded, setDownloaded] = useState(false);

  async function pay() {
    setPaying(true);
    const r = await mockPaymentProvider.createCheckout({
      orderId: file.orderId,
      kind: "balance",
      amount: due,
      currency: "USD",
      description: "Saldo",
    });
    setPaying(false);
    if (r.ok) setDue(0);
  }

  const locked = due > 0;
  return (
    <div
      className={cx(
        "flex flex-col gap-4 rounded-2xl border p-4",
        locked ? "border-line" : "border-good/40 bg-good-bg/40",
      )}
    >
      <div className="flex flex-wrap items-center gap-3">
        {locked ? (
          <Lock size={18} aria-hidden className="text-muted" />
        ) : (
          <CheckCircle2 size={18} aria-hidden className="text-good" />
        )}
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-[15px] font-semibold">{file.filename}</span>
          <span className="text-[12px] text-muted">
            {t.status.fileRole.delivery} · v{file.version} · {fileSize(file.sizeBytes)}
          </span>
        </div>
        {locked ? (
          <span className="text-[13px] text-muted">{t.account.lockedDelivery}</span>
        ) : (
          <Button variant="secondary" onClick={() => setDownloaded(true)}>
            <Download size={16} aria-hidden />
            {t.common.download}
          </Button>
        )}
      </div>
      {locked && (
        <Button onClick={pay} disabled={paying} className="self-start">
          <CreditCard size={16} aria-hidden />
          {paying ? t.master.paying : fmt(t.account.payBalance, { amount: price(due) })}
        </Button>
      )}
      {!locked && (
        <p role="status" className="text-[13px] text-good">
          {downloaded
            ? `${t.account.downloadLink} ${t.common.demoNotice}`
            : balance > 0
              ? t.account.balancePaid
              : t.account.downloadLink}
        </p>
      )}
    </div>
  );
}

export function RevisionForm({ left }: { left: number }) {
  const { t } = useI18n();
  const [sent, setSent] = useState(false);
  const [text, setText] = useState("");
  if (sent)
    return (
      <p role="status" className="flex items-center gap-2 rounded-xl bg-good-bg px-4 py-3 text-[14px] text-good">
        <CheckCircle2 size={17} aria-hidden />
        {t.account.revisionSent}
      </p>
    );
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (text.trim().length > 2) setSent(true);
      }}
      className="flex flex-col gap-3"
    >
      <label className="flex flex-col gap-1.5 text-[13px] text-soft">
        {fmt(t.account.revisionsLeft, { n: left })}
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={3}
          placeholder={t.account.revisionPlaceholder}
          disabled={left <= 0}
          className={cx(inputClass, "py-3")}
        />
      </label>
      <Button type="submit" variant="secondary" disabled={left <= 0 || text.trim().length < 3} className="self-start">
        <Send size={16} aria-hidden />
        {t.account.requestRevision}
      </Button>
    </form>
  );
}

/** Subida de material adicional (simulada). */
export function UploadMore() {
  const { t } = useI18n();
  const [names, setNames] = useState<string[]>([]);
  return (
    <div className="flex flex-col gap-2">
      <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 self-start rounded-full border border-line-strong px-4 text-[14px] font-semibold hover:border-ink has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent">
        <Upload size={16} aria-hidden />
        {t.account.upload}
        <input
          type="file"
          multiple
          className="sr-only"
          onChange={(e) => setNames(Array.from(e.target.files ?? []).map((f) => f.name))}
        />
      </label>
      {names.length > 0 && (
        <p role="status" className="text-[13px] text-good">
          {names.join(", ")} · {t.master.uploaded} ({t.common.demoNotice})
        </p>
      )}
    </div>
  );
}
