"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronRight, Command, PanelLeftClose, PanelLeftOpen, X, ShieldCheck, Menu } from "lucide-react";
import { NAV, NAV_GROUPS } from "./nav";
import { cn } from "@/lib/utils";
import { useAuth } from "@/components/auth-provider";

function Logo({ compact }: { compact?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5 px-3 py-1">
      <span className="relative grid size-8 shrink-0 place-items-center rounded-[9px] gradient-brand shadow-[0_2px_8px_rgb(32_56_212_/_0.35)]">
        <ShieldCheck size={17} className="text-white" strokeWidth={2.2} />
      </span>
      {!compact && (
        <span className="min-w-0">
          <span className="block truncate text-[13.5px] font-semibold leading-tight tracking-[-0.01em] text-[var(--text)]">
            SecureResearch<span className="text-[var(--brand-600)] dark:text-[var(--info)]"> AI</span>
          </span>
          <span className="block truncate text-[10.5px] font-medium uppercase tracking-[0.1em] text-[var(--text-muted)]">
            Research Platform
          </span>
        </span>
      )}
    </Link>
  );
}

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    setCollapsed(localStorage.getItem("srai-sidebar") === "1");
  }, []);

  const toggle = () => {
    setCollapsed((c) => {
      localStorage.setItem("srai-sidebar", c ? "0" : "1");
      return !c;
    });
  };

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <aside
      className={cn(
        "hidden shrink-0 flex-col border-r border-[var(--border)] bg-[var(--bg-elevated)] transition-[width] duration-200 lg:flex",
        collapsed ? "w-[68px]" : "w-[var(--sidebar-w)]",
      )}
    >
      <div className="flex h-[var(--topbar-h)] items-center justify-between pr-2">
        <Logo compact={collapsed} />
        <button
          onClick={toggle}
          className="grid size-7 place-items-center rounded-md text-[var(--text-muted)] hover:bg-[var(--surface-3)] hover:text-[var(--text)]"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <PanelLeftOpen size={15} /> : <PanelLeftClose size={15} />}
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-2 pb-4 scroll-thin">
        {NAV_GROUPS.map((group) => {
          const items = NAV.filter((n) => n.group === group);
          if (!items.length) return null;
          return (
            <div key={group} className="mb-4">
              {!collapsed && (
                <p className="mb-1 px-2.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--text-muted)]">
                  {group}
                </p>
              )}
              <ul className="space-y-0.5">
                {items.map((item) => {
                  const active = isActive(item.href);
                  const Icon = item.icon;
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={onNavigate}
                        title={collapsed ? item.label : undefined}
                        className={cn(
                          "group relative flex items-center gap-2.5 rounded-[8px] px-2.5 py-[7px] text-[12.8px] font-medium transition-colors",
                          active
                            ? "bg-[var(--info-bg)] text-[var(--info)]"
                            : "text-[var(--text-secondary)] hover:bg-[var(--surface-3)] hover:text-[var(--text)]",
                          collapsed && "justify-center px-0",
                        )}
                      >
                        {active && !collapsed && (
                          <span className="absolute left-0 top-1/2 h-4 w-[2.5px] -translate-y-1/2 rounded-r-full bg-[var(--brand-600)] dark:bg-[var(--info)]" />
                        )}
                        <Icon size={16} strokeWidth={active ? 2.2 : 1.9} className="shrink-0" />
                        {!collapsed && <span className="truncate">{item.label}</span>}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>

      {!collapsed && (
        <div className="border-t border-[var(--border)] p-3">
          <div className="rounded-[10px] border border-[var(--border)] bg-[var(--surface-2)] p-2.5">
            <div className="flex items-center gap-1.5">
              <span className="size-1.5 rounded-full bg-[var(--success)]" />
              <p className="text-[11px] font-semibold text-[var(--text)]">
                {user ? "Workspace synced" : "Demo workspace"}
              </p>
            </div>
            <p className="mt-1 text-[10.5px] leading-snug text-[var(--text-muted)]">
              {user ? `${user.name} · ${user.role}` : "Sign in to save projects and drafts."}
            </p>
          </div>
        </div>
      )}
    </aside>
  );
}

export function MobileNav({ open, onClose }: { open: boolean; onClose: () => void }) {
  const pathname = usePathname();
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <div className="absolute inset-0 bg-black/45 backdrop-blur-[2px]" onClick={onClose} />
      <div className="absolute inset-y-0 left-0 flex w-[290px] flex-col border-r border-[var(--border)] bg-[var(--bg-elevated)] animate-rise">
        <div className="flex h-[var(--topbar-h)] items-center justify-between px-3">
          <Logo />
          <button onClick={onClose} className="grid size-8 place-items-center rounded-md text-[var(--text-muted)] hover:bg-[var(--surface-3)]">
            <X size={17} />
          </button>
        </div>
        <nav className="flex-1 overflow-y-auto px-2 pb-6 scroll-thin">
          {NAV_GROUPS.map((group) => (
            <div key={group} className="mb-3">
              <p className="mb-1 px-2.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--text-muted)]">{group}</p>
              <ul className="space-y-0.5">
                {NAV.filter((n) => n.group === group).map((item) => {
                  const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
                  const Icon = item.icon;
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={onClose}
                        className={cn(
                          "flex items-center gap-2.5 rounded-[8px] px-2.5 py-2 text-[13px] font-medium",
                          active ? "bg-[var(--info-bg)] text-[var(--info)]" : "text-[var(--text-secondary)]",
                        )}
                      >
                        <Icon size={16} strokeWidth={active ? 2.2 : 1.9} />
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      </div>
    </div>
  );
}

export function MenuButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="grid size-9 place-items-center rounded-[8px] border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] lg:hidden"
      aria-label="Open navigation"
    >
      <Menu size={17} />
    </button>
  );
}

export function Breadcrumb({ pathname }: { pathname: string }) {
  const match = NAV.find((n) => (n.href === "/" ? pathname === "/" : pathname.startsWith(n.href)));
  if (!match || pathname === "/") return null;
  return (
    <div className="flex items-center gap-1.5 text-[12px] text-[var(--text-muted)]">
      <span>Workspace</span>
      <ChevronRight size={12} />
      <span className="font-medium text-[var(--text-secondary)]">{match.label}</span>
    </div>
  );
}

export function CommandHint() {
  return (
    <span className="hidden items-center gap-1 text-[11px] text-[var(--text-muted)] md:flex">
      <Command size={11} />
      <span className="kbd">K</span>
    </span>
  );
}
