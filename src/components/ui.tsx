"use client";

import { cn } from "@/lib/utils";
import { type LucideIcon, Inbox } from "lucide-react";

export function Card({
  className,
  children,
  hover,
  ...rest
}: React.HTMLAttributes<HTMLDivElement> & { hover?: boolean }) {
  return (
    <div className={cn("card", hover && "card-hover", className)} {...rest}>
      {children}
    </div>
  );
}

export function CardHeader({
  title,
  subtitle,
  action,
  icon: Icon,
  className,
}: {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  action?: React.ReactNode;
  icon?: LucideIcon;
  className?: string;
}) {
  return (
    <div className={cn("flex items-start justify-between gap-3 px-5 pt-4 pb-3", className)}>
      <div className="flex items-start gap-2.5 min-w-0">
        {Icon && (
          <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-md bg-[var(--surface-3)] text-[var(--text-secondary)]">
            <Icon size={15} strokeWidth={2} />
          </span>
        )}
        <div className="min-w-0">
          <h3 className="section-title truncate">{title}</h3>
          {subtitle && <p className="section-sub">{subtitle}</p>}
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

const TONES: Record<string, string> = {
  neutral: "badge-neutral",
  brand: "badge-brand",
  ok: "badge-ok",
  warn: "badge-warn",
  bad: "badge-bad",
  violet: "badge-violet",
};

export function Badge({
  children,
  tone = "neutral",
  className,
  dot,
}: {
  children: React.ReactNode;
  tone?: keyof typeof TONES | string;
  className?: string;
  dot?: boolean;
}) {
  return (
    <span className={cn("badge", TONES[tone] ?? TONES.neutral, className)}>
      {dot && <span className="size-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}

export function Button({
  children,
  variant = "secondary",
  size,
  className,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost";
  size?: "sm" | "lg";
}) {
  return (
    <button
      className={cn("btn", `btn-${variant}`, size === "sm" && "btn-sm", size === "lg" && "btn-lg", className)}
      {...rest}
    >
      {children}
    </button>
  );
}

export function Progress({ value, tone = "brand", className }: { value: number; tone?: string; className?: string }) {
  const colors: Record<string, string> = {
    brand: "linear-gradient(90deg, var(--brand-500), #6d47d9)",
    ok: "linear-gradient(90deg, var(--success), #3ec9a0)",
    warn: "linear-gradient(90deg, var(--warning), #e0a63a)",
    violet: "linear-gradient(90deg, var(--purple), #9b7bf0)",
  };
  return (
    <div
      className={cn("h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-3)]", className)}
      role="progressbar"
      aria-valuenow={Math.round(value)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className="h-full rounded-full transition-[width] duration-500 ease-out"
        style={{ width: `${Math.min(100, Math.max(0, value))}%`, background: colors[tone] ?? colors.brand }}
      />
    </div>
  );
}

export function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  action,
}: {
  icon?: LucideIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 px-6 py-14 text-center">
      <div className="grid size-11 place-items-center rounded-xl border border-[var(--border)] bg-[var(--surface-2)] text-[var(--text-muted)]">
        <Icon size={20} strokeWidth={1.8} />
      </div>
      <div>
        <p className="text-[14px] font-semibold text-[var(--text)]">{title}</p>
        <p className="mx-auto mt-1 max-w-sm text-[12.5px] leading-relaxed text-[var(--text-muted)]">{description}</p>
      </div>
      {action}
    </div>
  );
}

export function Stat({
  label,
  value,
  delta,
  hint,
  icon: Icon,
}: {
  label: string;
  value: string;
  delta?: { value: string; up?: boolean };
  hint?: string;
  icon?: LucideIcon;
}) {
  return (
    <div className="card card-hover p-4">
      <div className="flex items-center justify-between">
        <p className="text-[11.5px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">{label}</p>
        {Icon && <Icon size={15} className="text-[var(--text-muted)]" strokeWidth={2} />}
      </div>
      <div className="mt-2 flex items-end gap-2">
        <span className="text-[26px] font-semibold leading-none tracking-tight text-[var(--text)]">{value}</span>
        {delta && (
          <span
            className={cn(
              "mb-0.5 text-[11.5px] font-semibold",
              delta.up === false ? "text-[var(--danger)]" : "text-[var(--success)]",
            )}
          >
            {delta.value}
          </span>
        )}
      </div>
      {hint && <p className="mt-1.5 text-[11.5px] text-[var(--text-muted)]">{hint}</p>}
    </div>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && (
          <p className="mb-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--brand-600)] dark:text-[var(--info)]">
            {eyebrow}
          </p>
        )}
        <h1 className="text-[22px] font-semibold tracking-[-0.02em] text-[var(--text)] sm:text-[26px]">{title}</h1>
        {description && (
          <p className="mt-1.5 max-w-3xl text-[13.5px] leading-relaxed text-[var(--text-secondary)]">{description}</p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function InfoNote({
  children,
  tone = "brand",
  title,
  icon,
}: {
  children: React.ReactNode;
  tone?: "brand" | "warn" | "ok" | "bad";
  title?: string;
  icon?: React.ReactNode;
}) {
  const map = {
    brand: "border-[color-mix(in_oklab,var(--info)_28%,transparent)] bg-[var(--info-bg)] text-[var(--info)]",
    warn: "border-[color-mix(in_oklab,var(--warning)_28%,transparent)] bg-[var(--warning-bg)] text-[var(--warning)]",
    ok: "border-[color-mix(in_oklab,var(--success)_28%,transparent)] bg-[var(--success-bg)] text-[var(--success)]",
    bad: "border-[color-mix(in_oklab,var(--danger)_28%,transparent)] bg-[var(--danger-bg)] text-[var(--danger)]",
  };
  return (
    <div className={cn("rounded-[10px] border px-3.5 py-2.5 text-[12.5px] leading-relaxed", map[tone])}>
      <div className="flex gap-2">
        {icon && <span className="mt-px shrink-0">{icon}</span>}
        <div>
          {title && <p className="mb-0.5 font-semibold">{title}</p>}
          <div className="text-[var(--text-secondary)]">{children}</div>
        </div>
      </div>
    </div>
  );
}

export function Field({
  label,
  hint,
  children,
  className,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("block", className)}>
      <span className="label">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-[11.5px] text-[var(--text-muted)]">{hint}</span>}
    </label>
  );
}

export function Tabs<T extends string>({
  tabs,
  value,
  onChange,
  className,
}: {
  tabs: { value: T; label: string; count?: number }[];
  value: T;
  onChange: (v: T) => void;
  className?: string;
}) {
  return (
    <div className={cn("flex items-center gap-1 overflow-x-auto rounded-[10px] border border-[var(--border)] bg-[var(--surface-2)] p-1 scroll-thin", className)}>
      {tabs.map((t) => (
        <button
          key={t.value}
          onClick={() => onChange(t.value)}
          className={cn(
            "flex shrink-0 items-center gap-1.5 rounded-[7px] px-3 py-1.5 text-[12.5px] font-medium transition-colors",
            value === t.value
              ? "bg-[var(--surface)] text-[var(--text)] shadow-[var(--shadow-xs)]"
              : "text-[var(--text-muted)] hover:text-[var(--text)]",
          )}
        >
          {t.label}
          {t.count !== undefined && (
            <span className="rounded-full bg-[var(--surface-3)] px-1.5 py-px text-[10.5px] font-semibold text-[var(--text-muted)]">
              {t.count}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}
