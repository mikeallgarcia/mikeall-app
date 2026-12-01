"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowUpRight,
  CalendarDays,
  FolderOpen,
  LayoutGrid,
  LogOut,
  MessageSquare,
  Plus,
  ShieldCheck,
  Wallet,
  X,
} from "lucide-react";
import { webHref } from "@/config/urls";
import { href, stripLocale } from "@/lib/i18n/config";
import { CurrencySwitch, usePrice } from "./currency-switch";
import { useI18n } from "./i18n-provider";
import { LangSwitch } from "./lang-switch";
import { ThemeToggle } from "./theme-toggle";
import { Wordmark } from "./wordmark";
import { cx } from "./ui";

/**
 * Área del cliente. En escritorio, barra lateral izquierda (como el app de dB Studios): logo, secciones,
 * saldo pendiente y la persona abajo. En el teléfono, barra de abajo con las cuatro secciones.
 */
export function AccountShell({
  clientName,
  clientEmail,
  balanceDue,
  payHref,
  children,
}: {
  clientName: string;
  clientEmail: string;
  balanceDue: number;
  /** Pedido con saldo pendiente, para el botón de pagar. */
  payHref?: string;
  children: React.ReactNode;
}) {
  const { lang, t } = useI18n();
  const price = usePrice();
  const path = stripLocale(usePathname());
  const [menu, setMenu] = useState(false);
  const en = lang === "en";
  const items = [
    { to: "/cuenta", label: t.account.nav.projects, icon: LayoutGrid, exact: true },
    { to: "/cuenta/archivos", label: t.account.nav.files, icon: FolderOpen },
    { to: "/cuenta/sesiones", label: t.account.nav.sessions, icon: CalendarDays },
    { to: "/cuenta/mensajes", label: t.account.nav.messages, icon: MessageSquare },
  ];
  const active = (to: string, exact?: boolean) =>
    exact
      ? path === to || path.startsWith("/cuenta/pedidos") || path.startsWith("/cuenta/cotizaciones")
      : path.startsWith(to);
  const current = items.find((i) => active(i.to, i.exact));
  const initials = clientName
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const avatar = (
    <span className="flex h-9 w-9 flex-none items-center justify-center rounded-full bg-accent text-[13px] font-bold text-on-accent">
      {initials}
    </span>
  );

  return (
    <div className="flex min-h-dvh">
      {/* Barra lateral (escritorio) */}
      <aside className="sticky top-0 hidden h-dvh w-64 flex-none flex-col border-r border-line bg-surface lg:flex">
        <Link href={webHref(lang, "/")} aria-label="Mikeall García" className="flex h-16 items-center px-5">
          <Wordmark className="h-10" />
        </Link>
        <a
          href={webHref(lang, "/#cotizar")}
          className="mx-4 mt-2 flex min-h-11 items-center justify-center gap-2 rounded-xl bg-accent text-[14px] font-bold text-on-accent transition hover:brightness-110"
        >
          <Plus size={17} aria-hidden /> {t.account.newRequest}
        </a>
        <nav aria-label={t.account.title} className="mt-6 flex flex-col gap-0.5 px-3">
          <span className="px-3 pb-2 text-[11px] tracking-[0.14em] text-faint uppercase">{t.account.title}</span>
          {items.map(({ to, label, icon: Icon, exact }) => {
            const on = active(to, exact);
            return (
              <Link
                key={to}
                href={href(lang, to)}
                aria-current={on ? "page" : undefined}
                className={cx(
                  "flex min-h-11 items-center gap-3 rounded-xl px-3 text-[14px] font-medium transition",
                  on
                    ? "bg-linear-to-r from-accent-tint to-transparent text-ink shadow-[inset_3px_0_0_var(--accent)]"
                    : "text-muted hover:bg-surface-2 hover:text-ink",
                )}
              >
                <Icon size={18} aria-hidden className={on ? "text-accent-ink" : undefined} />
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto flex flex-col gap-3 p-4">
          <div
            className={cx(
              "relative flex flex-col gap-1.5 overflow-hidden rounded-2xl border p-4",
              balanceDue > 0
                ? "border-accent/40 bg-linear-to-br from-accent/25 via-surface to-surface"
                : "border-line bg-canvas",
            )}
          >
            {balanceDue > 0 && (
              <span
                aria-hidden
                className="pointer-events-none absolute -top-10 -left-8 h-28 w-28 rounded-full bg-accent/25 blur-2xl"
              />
            )}
            <span className="relative text-[11px] tracking-[0.14em] text-soft uppercase">{t.account.balanceDue}</span>
            <span className="relative font-display text-[28px] leading-none font-extrabold tabular-nums">
              {price(balanceDue)}
            </span>
            <span className="relative text-[12px] text-muted">
              {balanceDue > 0
                ? en
                  ? "Paid before final delivery"
                  : "Se paga antes de la entrega final"
                : en
                  ? "You're all set"
                  : "Estás al día"}
            </span>
            {balanceDue > 0 && payHref && (
              <Link
                href={href(lang, payHref)}
                className="relative mt-2 inline-flex min-h-10 items-center gap-2 rounded-xl border border-line-strong bg-canvas/40 px-3 text-[13px] font-semibold transition hover:border-ink"
              >
                <Wallet size={15} aria-hidden /> {en ? "Pay balance" : "Pagar saldo"}
              </Link>
            )}
          </div>
          <div className="flex items-center gap-3 rounded-2xl px-1">
            {avatar}
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-[14px] font-semibold">{clientName}</span>
              <span className="truncate text-[12px] text-faint">{clientEmail}</span>
            </span>
            <a
              href={webHref(lang, "/")}
              aria-label={en ? "Sign out" : "Salir"}
              title={en ? "Sign out" : "Salir"}
              className="flex h-9 w-9 items-center justify-center rounded-full text-muted hover:bg-surface-2 hover:text-ink"
            >
              <LogOut size={16} aria-hidden />
            </a>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col pb-[calc(4.75rem+env(safe-area-inset-bottom))] lg:pb-0">
        {/* Barra de arriba */}
        <header className="sticky top-0 z-30 border-b border-line bg-canvas/85 backdrop-blur-xl">
          <div className="mx-auto flex h-16 max-w-6xl items-center gap-2 px-4 sm:px-6 lg:px-8">
            <Link href={webHref(lang, "/")} aria-label="Mikeall García" className="mr-auto lg:hidden">
              <Wordmark className="h-8" />
            </Link>
            <span className="mr-auto hidden text-[15px] font-semibold lg:block">
              {current?.label ?? t.account.title}
            </span>
            <a
              href={webHref(lang, "/")}
              className="hidden h-10 items-center gap-1.5 rounded-full px-3 text-[13px] font-medium text-muted hover:bg-surface-2 hover:text-ink sm:flex"
            >
              {en ? "View the site" : "Ver la web"} <ArrowUpRight size={15} aria-hidden />
            </a>
            {/* Solo en el demo: pasar de la vista del cliente al panel de Mikeall. En Fase 1 lo decide el rol de la sesión. */}
            <Link
              href={href(lang, "/panel")}
              title={en ? "Switch to Mikeall's admin panel" : "Cambiar al panel de admin de Mikeall"}
              className="flex h-10 items-center gap-1.5 rounded-full border border-line-strong px-3 text-[13px] font-semibold transition hover:border-accent hover:text-accent-ink"
            >
              <ShieldCheck size={15} aria-hidden />
              <span className="hidden sm:inline">{en ? "Admin panel" : "Panel de admin"}</span>
              <span className="sm:hidden">Admin</span>
            </Link>
            <LangSwitch />
            <CurrencySwitch />
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setMenu((v) => !v)}
              aria-expanded={menu}
              aria-label={clientName}
              className="cursor-pointer rounded-full lg:hidden"
            >
              {avatar}
            </button>
          </div>
          {menu && (
            <div className="border-t border-line px-4 py-4 lg:hidden">
              <div className="flex items-center justify-between gap-3">
                <span className="flex min-w-0 flex-col">
                  <span className="truncate text-[15px] font-semibold">{clientName}</span>
                  <span className="truncate text-[12px] text-faint">{clientEmail}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setMenu(false)}
                  aria-label={en ? "Close" : "Cerrar"}
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full hover:bg-surface-2"
                >
                  <X size={16} aria-hidden />
                </button>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <a
                  href={webHref(lang, "/#cotizar")}
                  className="flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-accent text-[13px] font-bold text-on-accent"
                >
                  <Plus size={15} aria-hidden /> {t.account.newRequest}
                </a>
                <a
                  href={webHref(lang, "/")}
                  className="flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-line-strong text-[13px] font-semibold"
                >
                  <LogOut size={15} aria-hidden /> {en ? "Sign out" : "Salir"}
                </a>
              </div>
            </div>
          )}
        </header>

        <main id="contenido" className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
          {children}
        </main>
      </div>

      {/* Barra de abajo (teléfono) */}
      <nav
        aria-label={t.account.title}
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-line bg-surface/95 px-1 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur lg:hidden"
      >
        {items.map(({ to, label, icon: Icon, exact }) => (
          <Link
            key={to}
            href={href(lang, to)}
            aria-current={active(to, exact) ? "page" : undefined}
            className={cx(
              "flex flex-col items-center gap-1 py-1 text-[11px] font-medium",
              active(to, exact) ? "text-accent-ink" : "text-faint",
            )}
          >
            <Icon size={22} aria-hidden />
            <span className="truncate">{label}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}
