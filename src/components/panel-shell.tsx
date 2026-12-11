"use client";

import { webHref } from "@/config/urls";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarDays,
  Disc3,
  Inbox,
  LayoutDashboard,
  Menu,
  MessagesSquare,
  Package,
  Settings,
  Tags,
  UserRound,
  Wallet,
  X,
} from "lucide-react";
import { href, stripLocale } from "@/lib/i18n/config";
import { useI18n } from "./i18n-provider";
import { LangSwitch } from "./lang-switch";
import { ThemeToggle } from "./theme-toggle";
import { cx } from "./ui";
import { LogoMark } from "./wordmark";

/** Panel de Mikeall (Project Dashboard). Misma estructura que el panel de dB Studios: barra lateral por áreas y barra inferior en móvil. */
export function PanelShell({
  newRequests,
  unread = 0,
  children,
}: {
  newRequests: number;
  unread?: number;
  children: React.ReactNode;
}) {
  const { lang, t } = useI18n();
  const path = stripLocale(usePathname());
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const id = window.setTimeout(() => setOpen(false), 0);
    return () => window.clearTimeout(id);
  }, [path]);

  const groups = [
    {
      label: t.panel.groups.work,
      items: [
        { to: "/panel", label: t.panel.nav.today, icon: LayoutDashboard, exact: true },
        { to: "/panel/solicitudes", label: t.panel.nav.requests, icon: Inbox, badge: newRequests },
        { to: "/panel/pedidos", label: t.panel.nav.orders, icon: Package },
        { to: "/panel/mensajes", label: t.panel.nav.messages, icon: MessagesSquare, badge: unread },
        { to: "/panel/agenda", label: t.panel.nav.agenda, icon: CalendarDays },
      ],
    },
    {
      label: t.panel.groups.catalog,
      items: [
        { to: "/panel/portafolio", label: t.panel.nav.portfolio, icon: Disc3 },
        { to: "/panel/servicios", label: t.panel.nav.services, icon: Tags },
      ],
    },
    { label: t.panel.groups.money, items: [{ to: "/panel/finanzas", label: t.panel.nav.finance, icon: Wallet }] },
    {
      label: lang === "en" ? "System" : "Sistema",
      items: [{ to: "/panel/ajustes", label: lang === "en" ? "Settings" : "Ajustes", icon: Settings }],
    },
  ];
  const all = groups.flatMap((g) => g.items);
  const isActive = (to: string, exact?: boolean) => (exact ? path === to : path.startsWith(to));
  const bottom = ["/panel", "/panel/solicitudes", "/panel/pedidos", "/panel/agenda", "/panel/finanzas"].map((to) =>
    all.find((i) => i.to === to)!,
  );

  const nav = (
    <nav aria-label={t.nav.panel} className="flex flex-col gap-5">
      {groups.map((g) => (
        <div key={g.label} className="flex flex-col gap-0.5">
          <span className="px-3 pb-1 text-[11px] tracking-[0.14em] text-faint uppercase">{g.label}</span>
          {g.items.map(({ to, label, icon: Icon, exact, ...rest }) => {
            const badge = "badge" in rest ? rest.badge : 0;
            const on = isActive(to, exact);
            return (
              <Link
                key={to}
                href={href(lang, to)}
                aria-current={on ? "page" : undefined}
                className={cx(
                  "flex h-11 items-center gap-3 rounded-xl border px-3 text-[15px] transition",
                  on
                    ? "border-line bg-surface-2 text-ink shadow-[inset_3px_0_0_var(--accent)]"
                    : "border-transparent text-soft hover:bg-surface-2",
                )}
              >
                <Icon size={19} aria-hidden className={on ? "text-accent-ink" : "text-faint"} />
                <span className="flex-1">{label}</span>
                {badge ? (
                  <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-accent px-1.5 text-[12px] font-bold text-on-accent tabular-nums">
                    {badge}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );

  return (
    <div className="flex min-h-dvh flex-col lg:flex-row">
      <aside className="sticky top-0 hidden h-dvh w-64 flex-none flex-col gap-7 overflow-y-auto border-r border-line bg-surface px-3 py-6 lg:flex">
        <Link href={href(lang, "/panel")} className="flex items-center gap-3 px-2">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent text-on-accent">
            <LogoMark className="h-8" />
          </span>
          <span className="flex flex-col">
            <span className="text-[15px] font-bold">Mikeall García</span>
            <span className="text-[12px] text-faint">Millstone Core</span>
          </span>
        </Link>
        {nav}
        <Link
          href={href(lang, "/cuenta")}
          className="mt-auto flex min-h-11 items-center gap-2.5 rounded-xl border border-line-strong px-3 text-[13px] font-semibold transition hover:border-accent hover:text-accent-ink"
        >
          <UserRound size={16} aria-hidden />
          {lang === "en" ? "View as client" : "Ver como cliente"}
        </Link>
        <div className="flex items-center gap-1 px-1">
          <LangSwitch />
          <ThemeToggle />
          <Link href={webHref(lang, "/")} className="ml-auto text-[12px] text-muted hover:text-ink">
            {t.demo.site} ↗
          </Link>
        </div>
      </aside>

      <header className="flex h-14 items-center gap-2 border-b border-line px-4 lg:hidden">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent font-display text-[16px] font-black text-on-accent">
          M
        </span>
        <span className="mr-auto text-[14px] font-bold">{t.nav.panel}</span>
        <Link
          href={href(lang, "/cuenta")}
          aria-label={lang === "en" ? "View as client" : "Ver como cliente"}
          title={lang === "en" ? "View as client" : "Ver como cliente"}
          className="flex h-10 items-center gap-1.5 rounded-full border border-line-strong px-3 text-[12px] font-semibold"
        >
          <UserRound size={15} aria-hidden /> {lang === "en" ? "Client" : "Cliente"}
        </Link>
        <LangSwitch />
        <ThemeToggle />
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="panel-menu"
          aria-label={t.common.menu}
          className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full hover:bg-surface-2"
        >
          {open ? <X size={20} aria-hidden /> : <Menu size={20} aria-hidden />}
        </button>
      </header>
      {open && (
        <div id="panel-menu" className="border-b border-line bg-surface px-3 py-4 lg:hidden">
          {nav}
        </div>
      )}

      <main id="contenido" className="min-w-0 flex-1 px-4 py-6 pb-24 sm:px-6 lg:px-8 lg:py-8 lg:pb-8">
        {children}
      </main>

      <nav
        aria-label={t.nav.panel}
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-line bg-surface/95 px-1 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur lg:hidden"
      >
        {bottom.map(({ to, label, icon: Icon, exact }) => (
          <Link
            key={to}
            href={href(lang, to)}
            aria-current={isActive(to, exact) ? "page" : undefined}
            className={cx(
              "flex flex-col items-center gap-1 py-1 text-[10px]",
              isActive(to, exact) ? "text-accent-ink" : "text-faint",
            )}
          >
            <Icon size={21} aria-hidden />
            <span className="max-w-full truncate px-0.5">{label.split(" ")[0]}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}
