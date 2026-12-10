"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import {
  Ban,
  CalendarClock,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Disc3,
  GripVertical,
  Mic2,
  Minus,
  Package,
  PhoneCall,
  Plus,
  Undo2,
  X,
} from "lucide-react";
import { blockHours, moveBooking, setBookingStatus, type AgendaResult } from "@/app/[lang]/panel/agenda/actions";
import type { Booking, BookingKind } from "@/lib/live/data";
import { useI18n } from "./i18n-provider";
import { cx } from "./ui";

/**
 * Agenda de Mikeall con forma de línea de tiempo de estudio (como las pistas de un DAW), no de grilla de salas:
 * cada día es una pista, las horas corren de izquierda a derecha y cada compromiso es una región.
 * Se arrastra para cambiar la hora (y hacia arriba o abajo para cambiar el día); también con botones y teclado.
 * Muestra sesiones, llamadas, shows, bloqueos y, como marcas, las entregas que vencen ese día.
 */

export type Delivery = { id: string; number: string; title: string; client: string; dueAt: string };
export type DayHours = Record<number, { open: number; close: number } | null>;

const TZ_OFFSET_H = 4; // República Dominicana, UTC-4 todo el año
const FROM = 8;
const TO = 24;
const SPAN = TO - FROM;
const SNAP = 0.5;

const KIND: Record<BookingKind, { es: string; en: string; Icon: typeof Mic2; region: string; dot: string }> = {
  session: {
    es: "Sesión",
    en: "Session",
    Icon: Disc3,
    region: "border-accent/60 bg-accent/20 text-ink",
    dot: "bg-accent",
  },
  meeting: {
    es: "Llamada",
    en: "Call",
    Icon: PhoneCall,
    region: "border-sky-400/60 bg-sky-400/15 text-ink",
    dot: "bg-sky-400",
  },
  live: {
    es: "Show",
    en: "Show",
    Icon: Mic2,
    region: "border-amber-400/70 bg-amber-400/20 text-ink",
    dot: "bg-amber-400",
  },
  block: {
    es: "Bloqueo",
    en: "Blocked",
    Icon: Ban,
    region:
      "border-line-strong bg-[repeating-linear-gradient(135deg,var(--surface-2)_0_6px,transparent_6px_12px)] text-muted",
    dot: "bg-faint",
  },
};

const localOf = (iso: string) => {
  const d = new Date(Date.parse(iso) - TZ_OFFSET_H * 3600_000);
  return { key: d.toISOString().slice(0, 10), hour: d.getUTCHours() + d.getUTCMinutes() / 60 };
};
const isoFrom = (key: string, hour: number) => {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d, 0, 0) + (hour + TZ_OFFSET_H) * 3600_000).toISOString();
};
const addDays = (key: string, n: number) => {
  const d = new Date(`${key}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
const clock = (h: number) => `${String(Math.floor(h) % 24).padStart(2, "0")}:${h % 1 ? "30" : "00"}`;

export function AgendaTimeline({
  bookings: initial,
  deliveries,
  hours,
  today,
  nowHour,
  offline,
}: {
  bookings: Booking[];
  deliveries: Delivery[];
  hours: DayHours;
  today: string;
  nowHour: number;
  offline: boolean;
}) {
  const { lang } = useI18n();
  const en = lang === "en";
  const L = en ? "en-US" : "es-DO";
  const [items, setItems] = useState(initial);
  const [start, setStart] = useState(today);
  const [selected, setSelected] = useState<string | null>(null);
  const [toast, setToast] = useState<{ text: string; undo?: () => void; bad?: boolean } | null>(null);
  const [blockAt, setBlockAt] = useState<{ day: string; hour: number } | null>(null);
  const [pending, startTransition] = useTransition();
  const [drag, setDrag] = useState<{ id: string; dx: number; dy: number } | null>(null);
  const track = useRef<HTMLDivElement>(null);
  const dragStart = useRef<{ id: string; x: number; y: number; moved: boolean } | null>(null);

  // Si el servidor manda datos nuevos (por ejemplo, otra reserva desde la web), se toman.
  const [seen, setSeen] = useState(initial);
  if (seen !== initial) {
    setSeen(initial);
    setItems(initial);
  }
  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 6000);
    return () => window.clearTimeout(id);
  }, [toast]);

  const days = useMemo(() => Array.from({ length: 7 }, (_, i) => addDays(start, i)), [start]);
  const visible = items.filter((b) => b.status !== "canceled");
  const byDay = (key: string) =>
    visible.filter((b) => localOf(b.startsAt).key === key).sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  const sel = items.find((b) => b.id === selected) ?? null;
  const upcoming = visible
    .filter(
      (b) => b.kind !== "block" && Date.parse(b.startsAt) + b.minutes * 60_000 > Date.parse(isoFrom(today, nowHour)),
    )
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt))[0];

  const dayName = (key: string, o: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(L, { ...o, timeZone: "UTC" }).format(new Date(`${key}T12:00:00Z`));
  const label = (b: Booking) => KIND[b.kind][lang];
  const errText = (e: Extract<AgendaResult, { ok: false }>["error"]) =>
    e === "taken"
      ? en
        ? "That time overlaps with something else."
        : "A esa hora ya hay otra cosa."
      : e === "offline"
        ? en
          ? "Couldn't reach the server."
          : "No se pudo conectar."
        : en
          ? "Couldn't save the change."
          : "No se pudo guardar el cambio.";

  /** Mueve con cambio optimista; si el servidor dice que no, vuelve atrás. */
  function move(b: Booking, day: string, hour: number, minutes = b.minutes, silent = false) {
    const startsAt = isoFrom(day, hour);
    if (startsAt === b.startsAt && minutes === b.minutes) return;
    const prev = { startsAt: b.startsAt, minutes: b.minutes };
    setItems((xs) => xs.map((x) => (x.id === b.id ? { ...x, startsAt, minutes } : x)));
    startTransition(async () => {
      const r = await moveBooking(b.id, startsAt, minutes);
      if (!r.ok) {
        setItems((xs) => xs.map((x) => (x.id === b.id ? { ...x, ...prev } : x)));
        setToast({ text: errText(r.error), bad: true });
        return;
      }
      if (silent) return;
      const when = `${dayName(day, { weekday: "short", day: "numeric" })} ${clock(hour)}`;
      setToast({
        text: en ? `${b.clientName} moved to ${when}.` : `${b.clientName} pasó al ${when}.`,
        undo: () => {
          const p = localOf(prev.startsAt);
          move({ ...b, startsAt, minutes }, p.key, p.hour, prev.minutes, true);
          setToast(null);
        },
      });
    });
  }

  function status(b: Booking, s: "completed" | "canceled" | "confirmed") {
    const before = b.status;
    setItems((xs) => xs.map((x) => (x.id === b.id ? { ...x, status: s } : x)));
    if (s === "canceled") setSelected(null);
    startTransition(async () => {
      const r = await setBookingStatus(b.id, s);
      if (!r.ok) {
        setItems((xs) => xs.map((x) => (x.id === b.id ? { ...x, status: before } : x)));
        setToast({ text: errText(r.error), bad: true });
        return;
      }
      setToast({
        text:
          s === "canceled"
            ? en
              ? "Canceled."
              : "Cancelada."
            : s === "completed"
              ? en
                ? "Marked as done."
                : "Marcada como hecha."
              : en
                ? "Restored."
                : "Restaurada.",
        undo: s === "confirmed" ? undefined : () => status({ ...b, status: s }, "confirmed"),
      });
    });
  }

  /* Arrastre: el desplazamiento horizontal cambia la hora (de 30 en 30 min) y el vertical cambia de día. */
  const geometry = () => {
    const el = track.current;
    if (!el) return { hourPx: 60, rowPx: 76 };
    const lane = el.querySelector<HTMLElement>("[data-lane]");
    return { hourPx: (lane?.clientWidth ?? 960) / SPAN, rowPx: (lane?.parentElement?.offsetHeight ?? 76) + 0 };
  };
  const snapped = (b: Booking, dx: number, dy: number) => {
    const { hourPx, rowPx } = geometry();
    const p = localOf(b.startsAt);
    let hour = Math.round((p.hour + dx / hourPx) / SNAP) * SNAP;
    hour = Math.max(FROM, Math.min(TO - b.minutes / 60, hour));
    const dayIdx = Math.max(0, Math.min(6, days.indexOf(p.key) + Math.round(dy / rowPx)));
    return { day: days[dayIdx] ?? p.key, hour };
  };
  const onDown = (e: React.PointerEvent, b: Booking) => {
    if (e.button !== 0) return;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    dragStart.current = { id: b.id, x: e.clientX, y: e.clientY, moved: false };
  };
  const onMove = (e: React.PointerEvent) => {
    const s = dragStart.current;
    if (!s) return;
    const dx = e.clientX - s.x;
    const dy = e.clientY - s.y;
    if (!s.moved && Math.hypot(dx, dy) < 5) return;
    s.moved = true;
    setDrag({ id: s.id, dx, dy });
  };
  const onUp = (b: Booking) => {
    const s = dragStart.current;
    dragStart.current = null;
    if (!s) return;
    if (!s.moved) {
      setSelected((v) => (v === b.id ? null : b.id));
      return;
    }
    const d = drag;
    setDrag(null);
    if (!d) return;
    const to = snapped(b, d.dx, d.dy);
    move(b, to.day, to.hour);
    setSelected(b.id);
  };
  const onKey = (e: React.KeyboardEvent, b: Booking) => {
    const p = localOf(b.startsAt);
    const map: Record<string, [number, number]> = {
      ArrowLeft: [0, -SNAP],
      ArrowRight: [0, SNAP],
      ArrowUp: [-1, 0],
      ArrowDown: [1, 0],
    };
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setSelected(b.id);
      return;
    }
    const m = map[e.key];
    if (!m || !e.altKey) return;
    e.preventDefault();
    const hour = Math.max(FROM, Math.min(TO - b.minutes / 60, p.hour + m[1]));
    move(b, addDays(p.key, m[0]), hour);
  };

  const hourMarks = Array.from({ length: SPAN + 1 }, (_, i) => FROM + i);
  const weekLabel = `${dayName(days[0], { day: "numeric", month: "short" })} – ${dayName(days[6], { day: "numeric", month: "short" })}`;

  return (
    <div className="flex flex-col gap-5">
      {/* Lo próximo, grande: lo primero que Mikeall necesita saber al abrir la agenda. */}
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1.3fr_1fr]">
        {upcoming ? (
          <button
            type="button"
            onClick={() => {
              setStart(localOf(upcoming.startsAt).key < start ? localOf(upcoming.startsAt).key : start);
              setSelected(upcoming.id);
            }}
            className="group flex min-w-0 cursor-pointer items-center gap-4 rounded-2xl border border-line bg-surface p-4 text-left transition hover:border-accent sm:p-5"
          >
            <span
              className={cx(
                "flex h-14 w-14 flex-none items-center justify-center rounded-2xl text-canvas",
                KIND[upcoming.kind].dot,
              )}
            >
              {(() => {
                const I = KIND[upcoming.kind].Icon;
                return <I size={24} aria-hidden />;
              })()}
            </span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="text-[11px] tracking-[0.14em] text-muted uppercase">
                {en ? "Up next" : "Lo próximo"} · {label(upcoming)}
              </span>
              <span className="truncate font-display text-[22px] font-extrabold">{upcoming.clientName}</span>
              <span className="truncate text-[13px] text-muted">{upcoming.notes}</span>
            </span>
            <span className="flex flex-col items-end text-right">
              <span className="font-display text-[26px] leading-none font-extrabold tabular-nums">
                {clock(localOf(upcoming.startsAt).hour)}
              </span>
              <span className="text-[12px] text-muted first-letter:uppercase">
                {localOf(upcoming.startsAt).key === today
                  ? en
                    ? "today"
                    : "hoy"
                  : dayName(localOf(upcoming.startsAt).key, { weekday: "long", day: "numeric" })}
              </span>
            </span>
          </button>
        ) : (
          <div className="rounded-2xl border border-line bg-surface p-5 text-[14px] text-muted">
            {en ? "Nothing coming up this week." : "No hay nada próximo esta semana."}
          </div>
        )}
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-line bg-surface p-5">
          <div className="flex flex-wrap gap-x-4 gap-y-2 text-[12px] text-soft">
            {(Object.keys(KIND) as BookingKind[]).map((k) => (
              <span key={k} className="flex items-center gap-1.5">
                <span aria-hidden className={cx("h-2.5 w-2.5 rounded-full", KIND[k].dot)} /> {KIND[k][lang]}
              </span>
            ))}
            <span className="flex items-center gap-1.5">
              <Package size={13} aria-hidden className="text-good" /> {en ? "Delivery due" : "Entrega"}
            </span>
          </div>
          <p className="text-[12px] text-faint">
            {en
              ? "Drag a block to move it. Click it for options. Keyboard: Alt + arrows."
              : "Arrastra un bloque para moverlo. Tócalo para ver opciones. Teclado: Alt + flechas."}
          </p>
        </div>
      </div>

      {offline && (
        <p role="status" className="rounded-xl border border-warn/40 bg-warn-bg px-4 py-3 text-[13px] text-warn">
          {en
            ? "The website (port 8000) isn't responding, so changes can't be saved right now."
            : "La web (puerto 8000) no responde, así que ahora mismo no se pueden guardar cambios."}
        </p>
      )}

      {/* Controles de la semana */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center rounded-full border border-line bg-surface">
          <button
            type="button"
            onClick={() => setStart(addDays(start, -7))}
            aria-label={en ? "Previous week" : "Semana anterior"}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full hover:bg-surface-2"
          >
            <ChevronLeft size={18} aria-hidden />
          </button>
          <span className="min-w-36 text-center text-[14px] font-semibold tabular-nums">{weekLabel}</span>
          <button
            type="button"
            onClick={() => setStart(addDays(start, 7))}
            aria-label={en ? "Next week" : "Semana siguiente"}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full hover:bg-surface-2"
          >
            <ChevronRight size={18} aria-hidden />
          </button>
        </div>
        {start !== today && (
          <button
            type="button"
            onClick={() => setStart(today)}
            className="h-10 cursor-pointer rounded-full border border-line px-4 text-[13px] font-semibold hover:border-ink"
          >
            {en ? "Today" : "Hoy"}
          </button>
        )}
        <button
          type="button"
          onClick={() => setBlockAt({ day: today, hour: Math.min(22, Math.max(FROM, Math.ceil(nowHour))) })}
          className="ml-auto inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-ink px-4 text-[13px] font-bold text-canvas hover:opacity-90"
        >
          <Ban size={15} aria-hidden /> {en ? "Block hours" : "Bloquear horas"}
        </button>
      </div>

      {/* Línea de tiempo (tablet y escritorio) */}
      <div className="hidden overflow-x-auto rounded-2xl border border-line bg-surface md:block" ref={track}>
        <div className="min-w-[980px]">
          <div className="sticky top-0 z-10 grid grid-cols-[132px_1fr] border-b border-line bg-surface">
            <span className="px-4 py-2.5 text-[11px] tracking-[0.12em] text-faint uppercase">{en ? "Day" : "Día"}</span>
            <div className="relative h-9">
              {hourMarks.map((h) => (
                <span
                  key={h}
                  className="absolute top-2.5 -translate-x-1/2 text-[11px] text-faint tabular-nums first:translate-x-0 last:-translate-x-full"
                  style={{ left: `${((h - FROM) / SPAN) * 100}%` }}
                >
                  {clock(h)}
                </span>
              ))}
            </div>
          </div>
          {days.map((key) => {
            const wd = new Date(`${key}T12:00:00Z`).getUTCDay();
            const open = hours[wd];
            const dueToday = deliveries.filter((d) => localOf(d.dueAt).key === key);
            const isToday = key === today;
            return (
              <div
                key={key}
                className={cx(
                  "grid h-[84px] grid-cols-[132px_1fr] border-b border-line last:border-b-0",
                  isToday && "bg-accent-tint/40",
                )}
              >
                <div className="flex flex-col justify-center gap-0.5 border-r border-line px-4 py-3">
                  <span
                    className={cx("text-[12px] font-semibold uppercase", isToday ? "text-accent-ink" : "text-muted")}
                  >
                    {isToday ? (en ? "Today" : "Hoy") : dayName(key, { weekday: "short" })}
                  </span>
                  <span className="font-display text-[22px] leading-none font-extrabold tabular-nums">
                    {dayName(key, { day: "numeric" })}{" "}
                    <span className="text-[12px] font-medium text-faint">{dayName(key, { month: "short" })}</span>
                  </span>
                  {dueToday.length > 0 && (
                    <span
                      title={dueToday.map((d) => `${d.number} · ${d.title}`).join("\n")}
                      className="mt-1 flex items-center gap-1 truncate text-[11px] text-good"
                    >
                      <Package size={11} aria-hidden className="flex-none" />
                      {dueToday.length === 1
                        ? dueToday[0].client
                        : en
                          ? `${dueToday.length} deliveries`
                          : `${dueToday.length} entregas`}
                    </span>
                  )}
                </div>
                <div
                  data-lane
                  className="relative h-full cursor-copy"
                  onClick={(e) => {
                    if (e.target !== e.currentTarget) return;
                    const r = e.currentTarget.getBoundingClientRect();
                    const hour = Math.floor((FROM + ((e.clientX - r.left) / r.width) * SPAN) / SNAP) * SNAP;
                    setBlockAt({ day: key, hour: Math.min(TO - 1, hour) });
                  }}
                >
                  {/* horas fuera del horario de trabajo, más oscuras */}
                  {open ? (
                    <>
                      <span
                        aria-hidden
                        className="pointer-events-none absolute inset-y-0 left-0 bg-canvas/60"
                        style={{ width: `${((open.open - FROM) / SPAN) * 100}%` }}
                      />
                      <span
                        aria-hidden
                        className="pointer-events-none absolute inset-y-0 right-0 bg-canvas/60"
                        style={{ width: `${((TO - open.close) / SPAN) * 100}%` }}
                      />
                    </>
                  ) : (
                    <span aria-hidden className="pointer-events-none absolute inset-0 bg-canvas/60" />
                  )}
                  {hourMarks.slice(1, -1).map((h) => (
                    <span
                      key={h}
                      aria-hidden
                      className="pointer-events-none absolute inset-y-0 w-px bg-line/70"
                      style={{ left: `${((h - FROM) / SPAN) * 100}%` }}
                    />
                  ))}
                  {isToday && nowHour >= FROM && nowHour <= TO && (
                    <span
                      aria-hidden
                      className="pointer-events-none absolute inset-y-0 z-20 w-0.5 bg-accent"
                      style={{ left: `${((nowHour - FROM) / SPAN) * 100}%` }}
                    >
                      <span className="absolute -top-1 -left-[5px] h-3 w-3 rounded-full bg-accent" />
                    </span>
                  )}
                  {byDay(key).map((b) => {
                    const p = localOf(b.startsAt);
                    const k = KIND[b.kind];
                    const moving = drag?.id === b.id;
                    const ghost = moving ? snapped(b, drag.dx, drag.dy) : null;
                    const left = ((Math.max(p.hour, FROM) - FROM) / SPAN) * 100;
                    const width = (Math.min(b.minutes / 60, TO - p.hour) / SPAN) * 100;
                    const end = p.hour + b.minutes / 60;
                    return (
                      <div key={b.id} className="contents">
                        {moving && ghost && (
                          <span
                            aria-hidden
                            className="pointer-events-none absolute top-2 bottom-2 z-30 rounded-lg border-2 border-dashed border-accent bg-accent/10"
                            style={{
                              left: `${((ghost.hour - FROM) / SPAN) * 100}%`,
                              width: `${width}%`,
                              transform: `translateY(${(days.indexOf(ghost.day) - days.indexOf(key)) * geometry().rowPx}px)`,
                            }}
                          >
                            <span className="absolute -top-6 left-0 rounded bg-accent px-1.5 py-0.5 text-[11px] font-bold text-on-accent tabular-nums">
                              {dayName(ghost.day, { weekday: "short" })} {clock(ghost.hour)}
                            </span>
                          </span>
                        )}
                        <button
                          type="button"
                          onPointerDown={(e) => onDown(e, b)}
                          onPointerMove={onMove}
                          onPointerUp={() => onUp(b)}
                          onPointerCancel={() => {
                            dragStart.current = null;
                            setDrag(null);
                          }}
                          onKeyDown={(e) => onKey(e, b)}
                          aria-pressed={selected === b.id}
                          aria-label={`${label(b)}: ${b.clientName}, ${clock(p.hour)} a ${clock(end)}`}
                          className={cx(
                            "absolute top-2 bottom-2 z-10 flex cursor-grab touch-none items-stretch overflow-hidden rounded-lg border text-left transition-shadow select-none active:cursor-grabbing",
                            k.region,
                            selected === b.id && "ring-2 ring-ink",
                            b.status === "completed" && "opacity-55",
                            moving && "z-40 opacity-60 shadow-2xl",
                          )}
                          style={{
                            left: `${left}%`,
                            width: `calc(${width}% - 2px)`,
                            transform: moving ? `translate(${drag.dx}px, ${drag.dy}px)` : undefined,
                          }}
                        >
                          <span aria-hidden className={cx("w-1 flex-none", k.dot)} />
                          {b.minutes < 60 ? (
                            <span className="flex flex-1 items-center justify-center">
                              <k.Icon size={14} aria-hidden />
                            </span>
                          ) : (
                            <>
                              <span className="flex min-w-0 flex-1 flex-col justify-center px-2">
                                <span className="flex items-center gap-1 truncate text-[12px] font-bold">
                                  <k.Icon size={12} aria-hidden className="flex-none" />
                                  <span className="truncate">{b.clientName}</span>
                                  {b.status === "completed" && (
                                    <Check size={12} aria-hidden className="flex-none text-good" />
                                  )}
                                </span>
                                <span className="truncate text-[11px] text-muted tabular-nums">
                                  {clock(p.hour)}–{clock(end)} · {b.notes}
                                </span>
                              </span>
                              <GripVertical size={14} aria-hidden className="mr-0.5 flex-none self-center text-faint" />
                            </>
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Lista por día (teléfono) */}
      <ol className="flex flex-col gap-4 md:hidden">
        {days.map((key) => {
          const list = byDay(key);
          const dueToday = deliveries.filter((d) => localOf(d.dueAt).key === key);
          return (
            <li key={key} className="flex flex-col gap-2">
              <span
                className={cx(
                  "text-[12px] font-bold tracking-[0.1em] uppercase",
                  key === today ? "text-accent-ink" : "text-muted",
                )}
              >
                {key === today ? (en ? "Today" : "Hoy") + " · " : ""}
                {dayName(key, { weekday: "long", day: "numeric", month: "short" })}
              </span>
              {dueToday.map((d) => (
                <span
                  key={d.id}
                  className="flex items-center gap-2 rounded-xl border border-good/30 bg-good-bg px-3 py-2 text-[13px] text-good"
                >
                  <Package size={14} aria-hidden /> {en ? "Delivery" : "Entrega"}: {d.title}
                </span>
              ))}
              {list.length === 0 && dueToday.length === 0 && (
                <span className="text-[13px] text-faint">{en ? "Free" : "Libre"}</span>
              )}
              {list.map((b) => {
                const p = localOf(b.startsAt);
                const k = KIND[b.kind];
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setSelected(b.id)}
                    className={cx(
                      "flex cursor-pointer items-center gap-3 rounded-xl border p-3 text-left",
                      k.region,
                      selected === b.id && "ring-2 ring-ink",
                    )}
                  >
                    <span className="w-14 flex-none font-display text-[17px] font-extrabold tabular-nums">
                      {clock(p.hour)}
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="flex items-center gap-1.5 truncate text-[14px] font-bold">
                        <k.Icon size={14} aria-hidden /> {b.clientName}
                      </span>
                      <span className="truncate text-[12px] text-muted">
                        {label(b)} · {b.minutes >= 60 ? `${b.minutes / 60} h` : `${b.minutes} min`} · {b.notes}
                      </span>
                    </span>
                  </button>
                );
              })}
            </li>
          );
        })}
      </ol>

      {/* Detalle del bloque elegido: alternativa al arrastre con botones */}
      {sel && (
        <Sheet onClose={() => setSelected(null)} title={`${label(sel)} · ${sel.clientName}`}>
          {(() => {
            const p = localOf(sel.startsAt);
            const end = p.hour + sel.minutes / 60;
            const btn =
              "inline-flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-line-strong px-3 text-[13px] font-semibold hover:border-ink disabled:opacity-40";
            return (
              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-3 text-[15px]">
                  <CalendarClock size={18} aria-hidden className="text-muted" />
                  <span className="font-semibold first-letter:uppercase">
                    {dayName(p.key, { weekday: "long", day: "numeric", month: "long" })}
                  </span>
                  <span className="ml-auto font-display text-[20px] font-extrabold tabular-nums">
                    {clock(p.hour)}–{clock(end)}
                  </span>
                </div>
                {sel.notes && <p className="text-[14px] text-muted">{sel.notes}</p>}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    className={btn}
                    disabled={pending || p.hour <= FROM}
                    onClick={() => move(sel, p.key, p.hour - SNAP)}
                  >
                    <ChevronLeft size={15} aria-hidden /> 30 min
                  </button>
                  <button
                    type="button"
                    className={btn}
                    disabled={pending || end >= TO}
                    onClick={() => move(sel, p.key, p.hour + SNAP)}
                  >
                    30 min <ChevronRight size={15} aria-hidden />
                  </button>
                  <button
                    type="button"
                    className={btn}
                    disabled={pending}
                    onClick={() => move(sel, addDays(p.key, -1), p.hour)}
                  >
                    <ChevronLeft size={15} aria-hidden /> {en ? "Day before" : "Día antes"}
                  </button>
                  <button
                    type="button"
                    className={btn}
                    disabled={pending}
                    onClick={() => move(sel, addDays(p.key, 1), p.hour)}
                  >
                    {en ? "Day after" : "Día después"} <ChevronRight size={15} aria-hidden />
                  </button>
                </div>
                <div className="flex items-center justify-between rounded-xl border border-line px-3 py-2">
                  <span className="flex items-center gap-2 text-[13px] text-muted">
                    <Clock size={15} aria-hidden /> {en ? "Length" : "Duración"}
                  </span>
                  <span className="flex items-center gap-2">
                    <button
                      type="button"
                      aria-label="−30 min"
                      disabled={pending || sel.minutes <= 30}
                      onClick={() => move(sel, p.key, p.hour, sel.minutes - 30)}
                      className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-line-strong disabled:opacity-40"
                    >
                      <Minus size={15} aria-hidden />
                    </button>
                    <span className="w-16 text-center text-[14px] font-bold tabular-nums">
                      {sel.minutes >= 60 ? `${sel.minutes / 60} h` : `${sel.minutes} min`}
                    </span>
                    <button
                      type="button"
                      aria-label="+30 min"
                      disabled={pending || end + 0.5 > TO}
                      onClick={() => move(sel, p.key, p.hour, sel.minutes + 30)}
                      className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-line-strong disabled:opacity-40"
                    >
                      <Plus size={15} aria-hidden />
                    </button>
                  </span>
                </div>
                <div className="flex flex-col gap-2 border-t border-line pt-4 sm:flex-row">
                  {sel.kind !== "block" && sel.status !== "completed" && (
                    <button
                      type="button"
                      disabled={pending}
                      onClick={() => status(sel, "completed")}
                      className="inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-accent px-4 text-[14px] font-bold text-on-accent disabled:opacity-50"
                    >
                      <Check size={16} aria-hidden /> {en ? "Mark as done" : "Marcar como hecha"}
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => status(sel, "canceled")}
                    className="inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-bad/40 px-4 text-[14px] font-semibold text-bad hover:bg-bad-bg disabled:opacity-50"
                  >
                    <X size={16} aria-hidden />{" "}
                    {sel.kind === "block" ? (en ? "Remove block" : "Quitar bloqueo") : en ? "Cancel" : "Cancelar"}
                  </button>
                </div>
              </div>
            );
          })()}
        </Sheet>
      )}

      {blockAt && (
        <BlockForm
          at={blockAt}
          days={days.includes(blockAt.day) ? days : [blockAt.day, ...days.slice(0, 6)]}
          dayName={dayName}
          onClose={() => setBlockAt(null)}
          onDone={(b) => {
            setItems((xs) => [...xs, b]);
            setBlockAt(null);
            setToast({ text: en ? "Hours blocked." : "Horas bloqueadas.", undo: () => status(b, "canceled") });
          }}
          onError={(e) => setToast({ text: errText(e), bad: true })}
        />
      )}

      {toast && (
        <div
          role="status"
          className={cx(
            "fixed inset-x-4 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-50 mx-auto flex max-w-md items-center gap-3 rounded-2xl border px-4 py-3 text-[14px] shadow-2xl lg:bottom-6",
            toast.bad ? "border-bad/40 bg-bad-bg text-bad" : "border-line-strong bg-surface text-ink",
          )}
        >
          <span className="flex-1">{toast.text}</span>
          {toast.undo && (
            <button
              type="button"
              onClick={toast.undo}
              className="inline-flex cursor-pointer items-center gap-1 font-bold text-accent-ink hover:underline"
            >
              <Undo2 size={15} aria-hidden /> {en ? "Undo" : "Deshacer"}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  const { lang } = useI18n();
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  return (
    <div
      role="dialog"
      aria-label={title}
      className="fixed inset-x-0 bottom-0 z-50 max-h-[85dvh] overflow-y-auto rounded-t-3xl border border-line-strong bg-surface p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-2xl sm:inset-x-auto sm:right-6 sm:bottom-6 sm:w-[380px] sm:rounded-3xl"
    >
      <div className="mb-4 flex items-center gap-3">
        <span className="flex-1 font-display text-[19px] font-extrabold">{title}</span>
        <button
          type="button"
          onClick={onClose}
          aria-label={lang === "en" ? "Close" : "Cerrar"}
          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full hover:bg-surface-2"
        >
          <X size={17} aria-hidden />
        </button>
      </div>
      {children}
    </div>
  );
}

function BlockForm({
  at,
  days,
  dayName,
  onClose,
  onDone,
  onError,
}: {
  at: { day: string; hour: number };
  days: string[];
  dayName: (key: string, o: Intl.DateTimeFormatOptions) => string;
  onClose: () => void;
  onDone: (b: Booking) => void;
  onError: (e: Extract<AgendaResult, { ok: false }>["error"]) => void;
}) {
  const { lang } = useI18n();
  const en = lang === "en";
  const [day, setDay] = useState(at.day);
  const [hour, setHour] = useState(at.hour);
  const [len, setLen] = useState(2);
  const [notes, setNotes] = useState("");
  const [pending, startTransition] = useTransition();
  const field =
    "min-h-11 w-full rounded-xl border border-line-strong bg-canvas px-3 text-[15px] outline-none focus:border-accent";
  return (
    <Sheet title={en ? "Block hours" : "Bloquear horas"} onClose={onClose}>
      <form
        className="flex flex-col gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          startTransition(async () => {
            const r = await blockHours(isoFrom(day, hour), len * 60, notes);
            if (r.ok) onDone(r.booking);
            else onError(r.error);
          });
        }}
      >
        <label className="flex flex-col gap-1.5 text-[13px] font-medium text-soft">
          {en ? "Day" : "Día"}
          <select value={day} onChange={(e) => setDay(e.target.value)} className={field}>
            {days.map((d) => (
              <option key={d} value={d}>
                {dayName(d, { weekday: "long", day: "numeric", month: "short" })}
              </option>
            ))}
          </select>
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="flex flex-col gap-1.5 text-[13px] font-medium text-soft">
            {en ? "From" : "Desde"}
            <select value={hour} onChange={(e) => setHour(Number(e.target.value))} className={field}>
              {Array.from({ length: (TO - FROM) / SNAP }, (_, i) => FROM + i * SNAP).map((h) => (
                <option key={h} value={h}>
                  {clock(h)}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1.5 text-[13px] font-medium text-soft">
            {en ? "Hours" : "Horas"}
            <select value={len} onChange={(e) => setLen(Number(e.target.value))} className={field}>
              {[0.5, 1, 1.5, 2, 3, 4, 6, 8]
                .filter((x) => hour + x <= TO)
                .map((x) => (
                  <option key={x} value={x}>
                    {x} h
                  </option>
                ))}
            </select>
          </label>
        </div>
        <label className="flex flex-col gap-1.5 text-[13px] font-medium text-soft">
          {en ? "Reason (only you see it)" : "Motivo (solo lo ves tú)"}
          <input
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            maxLength={200}
            placeholder={en ? "E.g.: rehearsal" : "Ej.: ensayo con la banda"}
            className={field}
          />
        </label>
        <button
          type="submit"
          disabled={pending}
          className="mt-1 inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl bg-ink text-[14px] font-bold text-canvas disabled:opacity-50"
        >
          <Ban size={16} aria-hidden /> {en ? "Block" : "Bloquear"} {clock(hour)}–{clock(hour + len)}
        </button>
      </form>
    </Sheet>
  );
}
