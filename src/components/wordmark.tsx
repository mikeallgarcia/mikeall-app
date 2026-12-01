import { cx } from "./ui";

export function Wordmark({ className }: { className?: string }) {
  return (
    <span
      className={cx(
        "font-display text-[20px] leading-none font-black tracking-[-0.02em] uppercase [font-stretch:75%]",
        className,
      )}
    >
      Mikeall<span className="text-accent-ink">.</span>García
    </span>
  );
}
