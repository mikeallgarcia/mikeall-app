"use client";

import { useCallback, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { CURRENCY_EVENT, DEFAULT_CURRENCY, applyCurrency, readCurrency, type DisplayCurrency } from "@/config/currency";
import { price } from "@/lib/format";
import { useI18n } from "./i18n-provider";

function subscribe(onChange: () => void) {
  window.addEventListener(CURRENCY_EVENT, onChange);
  return () => window.removeEventListener(CURRENCY_EVENT, onChange);
}

/** Moneda elegida, en componentes de cliente. Se actualiza al momento cuando el visitante la cambia. */
export function useCurrency(): DisplayCurrency {
  return useSyncExternalStore(
    subscribe,
    () => readCurrency(document.cookie),
    () => DEFAULT_CURRENCY,
  );
}

/** Función de precio lista para usar en componentes de cliente. */
export function usePrice() {
  const { lang } = useI18n();
  const cur = useCurrency();
  return useCallback((cents: number) => price(cents, lang, cur), [lang, cur]);
}

/** Botón para ver los precios en dólares o en pesos. Muestra la otra moneda, como el cambio de idioma. */
export function CurrencySwitch({ className }: { className?: string }) {
  const { lang } = useI18n();
  const cur = useCurrency();
  const router = useRouter();
  const next: DisplayCurrency = cur === "USD" ? "DOP" : "USD";
  const label =
    next === "DOP"
      ? lang === "en"
        ? "Show prices in Dominican pesos"
        : "Ver precios en pesos dominicanos"
      : lang === "en"
        ? "Show prices in US dollars"
        : "Ver precios en dólares";
  return (
    <button
      type="button"
      onClick={() => {
        applyCurrency(next);
        router.refresh();
      }}
      aria-label={label}
      title={label}
      className={
        className ??
        "flex h-10 cursor-pointer items-center rounded-full px-3 text-[13px] font-semibold text-muted transition hover:bg-surface-2 hover:text-ink"
      }
    >
      {next === "DOP" ? "RD$" : "US$"}
    </button>
  );
}

/** Selector pequeño US$ | RD$ con las dos opciones a la vista. Para espacios como el resumen del cotizador. */
export function CurrencyToggle({ className }: { className?: string }) {
  const { lang } = useI18n();
  const cur = useCurrency();
  const router = useRouter();
  return (
    <div
      role="group"
      aria-label={lang === "en" ? "Currency" : "Moneda"}
      className={
        className ??
        "inline-flex flex-none items-center rounded-full border border-line p-0.5 text-[11px] font-semibold"
      }
    >
      {(["USD", "DOP"] as const).map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={cur === option}
          onClick={() => {
            if (cur === option) return;
            applyCurrency(option);
            router.refresh();
          }}
          className={
            cur === option
              ? "cursor-default rounded-full bg-surface-2 px-2.5 py-1 text-ink"
              : "cursor-pointer rounded-full px-2.5 py-1 text-faint transition hover:text-ink"
          }
        >
          {option === "USD" ? "US$" : "RD$"}
        </button>
      ))}
    </div>
  );
}
