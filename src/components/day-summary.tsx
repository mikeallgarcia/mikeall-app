"use client";

import { useState } from "react";
import { AlertTriangle, LoaderCircle, Sparkles } from "lucide-react";
import type { DaySummary as Summary } from "@/lib/ai/assistant";
import { aiDaySummary } from "@/app/[lang]/panel/actions";
import { useI18n } from "./i18n-provider";
import { Button } from "./ui";

/** Resumen del día con AI en la pantalla Hoy. Se pide con un botón, para no gastar una llamada en cada visita. */
export function DaySummary() {
  const { lang, t } = useI18n();
  const [summary, setSummary] = useState<Summary | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const make = async () => {
    setBusy(true);
    setError(null);
    const res = await aiDaySummary(lang);
    setBusy(false);
    if (res.ok) setSummary(res.summary);
    else setError(t.panel.ai.errors[res.error]);
  };

  return (
    <section
      aria-labelledby="ai-today"
      className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-5 sm:flex-row sm:items-start sm:gap-5 sm:p-6"
    >
      <span className="flex h-11 w-11 flex-none items-center justify-center rounded-xl bg-accent/15 text-accent-ink">
        <Sparkles size={19} aria-hidden />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="ai-today" className="text-[18px] font-semibold">
              {t.panel.ai.todayTitle}
            </h2>
            {!summary && <p className="text-[14px] text-muted">{t.panel.ai.todayLead}</p>}
          </div>
          <Button variant={summary ? "ghost" : "primary"} onClick={make} disabled={busy}>
            {busy ? (
              <LoaderCircle size={16} aria-hidden className="animate-spin" />
            ) : (
              <Sparkles size={16} aria-hidden />
            )}
            {busy ? t.panel.ai.drafting : summary ? t.panel.ai.todayRedo : t.panel.ai.todayMake}
          </Button>
        </div>
        {error && (
          <p role="alert" className="flex items-center gap-2 text-[13px] text-bad">
            <AlertTriangle size={15} aria-hidden />
            {error}
          </p>
        )}
        {summary && !busy && (
          <div className="flex flex-col gap-3" aria-live="polite">
            <p className="text-[16px] leading-relaxed">{summary.summary}</p>
            {summary.priorities.length > 0 && (
              <div>
                <h3 className="text-[12px] text-muted">{t.panel.ai.priorities}</h3>
                <ol className="mt-1.5 flex flex-col gap-1.5 text-[15px]">
                  {summary.priorities.map((p, i) => (
                    <li key={p} className="flex gap-3">
                      <span className="flex h-6 w-6 flex-none items-center justify-center rounded-full bg-surface-2 text-[12px] font-semibold tabular-nums">
                        {i + 1}
                      </span>
                      <span className="pt-0.5">{p}</span>
                    </li>
                  ))}
                </ol>
              </div>
            )}
            {summary.engine === "mock" && <p className="text-[12px] text-muted">{t.panel.ai.sample}</p>}
          </div>
        )}
      </div>
    </section>
  );
}
