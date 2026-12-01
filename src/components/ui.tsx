import Link from "next/link";
import { AlertTriangle, CheckCircle2, Circle, Clock, XCircle } from "lucide-react";

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

const buttonStyles = {
  primary: "bg-accent text-on-accent hover:brightness-110 font-semibold",
  secondary: "border border-line-strong text-ink hover:border-ink",
  ghost: "text-soft hover:text-ink hover:bg-surface-2",
  danger: "border border-bad/40 text-bad hover:border-bad",
};

type ButtonVariant = keyof typeof buttonStyles;

const base =
  "inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full px-5 text-[14px] whitespace-nowrap transition disabled:cursor-not-allowed disabled:opacity-50";

export function ButtonLink({
  href,
  variant = "primary",
  className,
  children,
  ...rest
}: { href: string; variant?: ButtonVariant; className?: string; children: React.ReactNode } & Omit<
  React.ComponentProps<typeof Link>,
  "href" | "className"
>) {
  return (
    <Link href={href} className={cx(base, buttonStyles[variant], className)} {...rest}>
      {children}
    </Link>
  );
}

export function Button({
  variant = "primary",
  className,
  children,
  type = "button",
  ...rest
}: { variant?: ButtonVariant } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type={type} className={cx(base, buttonStyles[variant], className)} {...rest}>
      {children}
    </button>
  );
}

export type Tone = "good" | "warn" | "bad" | "accent" | "mute";

const toneStyles: Record<Tone, string> = {
  good: "bg-good-bg text-good",
  warn: "bg-warn-bg text-warn",
  bad: "bg-bad-bg text-bad",
  accent: "bg-accent-tint text-accent-ink",
  mute: "bg-surface-2 text-muted",
};

const toneIcon: Record<Tone, typeof Circle> = {
  good: CheckCircle2,
  warn: Clock,
  bad: XCircle,
  accent: Circle,
  mute: Circle,
};

/** Estado con ícono y texto (nunca solo color). */
export function Badge({
  tone = "mute",
  children,
  icon = true,
}: {
  tone?: Tone;
  children: React.ReactNode;
  icon?: boolean;
}) {
  const Icon = toneIcon[tone];
  return (
    <span
      className={cx(
        "inline-flex flex-none items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-medium whitespace-nowrap",
        toneStyles[tone],
      )}
    >
      {icon && <Icon size={13} aria-hidden />}
      {children}
    </span>
  );
}

export function ExampleTag({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-warn/40 px-2 py-0.5 text-[11px] font-medium text-warn">
      <AlertTriangle size={11} aria-hidden />
      {children}
    </span>
  );
}

export function Eyebrow({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={cx("text-[12px] font-semibold tracking-[0.16em] text-accent-ink uppercase", className)}>{children}</p>
  );
}

export function PageTitle({
  eyebrow,
  title,
  lead,
  children,
}: {
  eyebrow?: string;
  title: string;
  lead?: string;
  children?: React.ReactNode;
}) {
  return (
    <header className="flex flex-col gap-4">
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <h1 className="font-display text-[clamp(2.4rem,7vw,4.8rem)] leading-[0.95] font-extrabold tracking-[-0.03em] [font-stretch:85%]">
        {title}
      </h1>
      {lead && <p className="max-w-2xl text-[17px] leading-relaxed text-muted">{lead}</p>}
      {children}
    </header>
  );
}

export function SectionTitle({ title, lead, action }: { title: string; lead?: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="flex max-w-2xl flex-col gap-2">
        <h2 className="font-display text-[clamp(1.8rem,4vw,2.8rem)] leading-none font-extrabold tracking-[-0.02em] [font-stretch:85%]">
          {title}
        </h2>
        {lead && <p className="text-[15px] leading-relaxed text-muted">{lead}</p>}
      </div>
      {action}
    </div>
  );
}

/** Panel con borde, para agrupar contenido del área del cliente y del panel. */
export function Panel({
  title,
  action,
  children,
  className,
}: {
  title?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cx("flex min-w-0 flex-col gap-4 rounded-2xl border border-line bg-surface p-5", className)}>
      {(title || action) && (
        <div className="flex items-center justify-between gap-3">
          {title && <h2 className="font-display text-[18px] font-bold">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-1 rounded-2xl border border-line bg-surface p-5">
      <span className="text-[12px] text-muted">{label}</span>
      <span className="font-display text-[30px] leading-tight font-extrabold whitespace-nowrap tabular-nums">
        {value}
      </span>
      {hint && <span className="text-[12px] text-faint">{hint}</span>}
    </div>
  );
}

export function EmptyState({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded-xl border border-dashed border-line-strong px-4 py-8 text-center text-[14px] text-muted">
      {children}
    </p>
  );
}

export const inputClass =
  "min-h-12 w-full rounded-xl border border-line-strong bg-surface-2 px-4 text-[15px] text-ink outline-none placeholder:text-faint focus:border-accent aria-[invalid=true]:border-bad";

export const labelClass = "flex flex-col gap-1.5 text-[13px] font-medium text-soft";

/** Encabezado de las pantallas del panel y del área del cliente. */
export function ScreenHeader({ title, lead, children }: { title: string; lead?: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="flex flex-col gap-1">
        <h1 className="font-display text-[clamp(1.9rem,4vw,2.6rem)] leading-none font-extrabold tracking-[-0.02em]">
          {title}
        </h1>
        {lead && <p className="text-[14px] text-muted">{lead}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}
