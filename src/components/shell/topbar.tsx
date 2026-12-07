"use client";

import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { useEffect, useState, useCallback } from "react";
import { Search, Moon, Sun, Bell, LogOut, User, Plus, CornerDownLeft, ArrowRight } from "lucide-react";
import { useTheme } from "@/components/theme-provider";
import { useAuth } from "@/components/auth-provider";
import { NAV } from "./nav";
import { cn } from "@/lib/utils";
import { MenuButton, Breadcrumb } from "./sidebar";

export function Topbar({ onMenu }: { onMenu: () => void }) {
  const { theme, toggle } = useTheme();
  const { user, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  const results = q.trim()
    ? NAV.filter((n) => `${n.label} ${n.description}`.toLowerCase().includes(q.toLowerCase())).slice(0, 6)
    : NAV.slice(0, 5);

  const go = useCallback(
    (href: string) => {
      setOpen(false);
      setQ("");
      router.push(href);
    },
    [router],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      }
      if (e.key === "Escape") {
        setOpen(false);
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <header className="sticky top-0 z-30 flex h-[var(--topbar-h)] items-center gap-3 border-b border-[var(--border)] bg-[color-mix(in_oklab,var(--bg-elevated)_88%,transparent)] px-3 backdrop-blur-xl sm:px-5">
        <MenuButton onClick={onMenu} />
        <div className="hidden min-w-0 md:block">
          <Breadcrumb pathname={pathname} />
        </div>

        <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
          <button
            onClick={() => setOpen(true)}
            className="flex h-9 items-center gap-2 rounded-[8px] border border-[var(--border)] bg-[var(--surface)] px-2.5 text-[12.5px] text-[var(--text-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-secondary)] sm:w-[260px]"
          >
            <Search size={14} />
            <span className="hidden sm:inline">Search modules, papers, tasks…</span>
            <span className="ml-auto hidden items-center gap-1 sm:flex">
              <span className="kbd">⌘</span>
              <span className="kbd">K</span>
            </span>
          </button>

          <Link
            href="/idea-generator"
            className="btn btn-primary btn-sm hidden sm:inline-flex"
            aria-label="Create new research"
          >
            <Plus size={14} strokeWidth={2.6} />
            New Research
          </Link>

          <button
            onClick={toggle}
            className="grid size-9 place-items-center rounded-[8px] border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:text-[var(--text)]"
            aria-label="Toggle colour theme"
          >
            {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
          </button>

          <Link
            href="/experiments"
            className="relative hidden size-9 place-items-center rounded-[8px] border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:text-[var(--text)] sm:grid"
            aria-label="Notifications"
          >
            <Bell size={15} />
            <span className="absolute right-2 top-2 size-1.5 rounded-full bg-[var(--brand-600)] ring-2 ring-[var(--surface)]" />
          </Link>

          <div className="relative">
            <button
              onClick={() => setMenuOpen((m) => !m)}
              className="flex h-9 items-center gap-2 rounded-[8px] border border-[var(--border)] bg-[var(--surface)] pl-1 pr-2 hover:border-[var(--border-strong)]"
            >
              <span className="grid size-7 place-items-center rounded-[6px] bg-[var(--info-bg)] text-[11px] font-bold text-[var(--info)]">
                {user ? user.name.slice(0, 2).toUpperCase() : "AC"}
              </span>
              <span className="hidden max-w-[110px] truncate text-[12.5px] font-medium text-[var(--text)] lg:inline">
                {user?.name ?? "Guest researcher"}
              </span>
            </button>
            {menuOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />
                <div className="absolute right-0 top-11 z-50 w-[248px] overflow-hidden rounded-[12px] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-lg)] animate-rise">
                  <div className="border-b border-[var(--border)] px-3.5 py-3">
                    <p className="text-[13px] font-semibold text-[var(--text)]">{user?.name ?? "Guest researcher"}</p>
                    <p className="truncate text-[11.5px] text-[var(--text-muted)]">{user?.email ?? "Not signed in"}</p>
                    {user && (
                      <p className="mt-1.5 truncate text-[11px] text-[var(--text-muted)]">{user.affiliation}</p>
                    )}
                  </div>
                  <div className="p-1">
                    <Link
                      href="/settings"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2 rounded-[7px] px-2.5 py-2 text-[12.5px] text-[var(--text-secondary)] hover:bg-[var(--surface-3)] hover:text-[var(--text)]"
                    >
                      <User size={14} /> Account & preferences
                    </Link>
                    {user ? (
                      <button
                        onClick={async () => {
                          setMenuOpen(false);
                          await logout();
                          router.push("/");
                        }}
                        className="flex w-full items-center gap-2 rounded-[7px] px-2.5 py-2 text-[12.5px] text-[var(--danger)] hover:bg-[var(--danger-bg)]"
                      >
                        <LogOut size={14} /> Sign out
                      </button>
                    ) : (
                      <Link
                        href="/signin"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2 rounded-[7px] px-2.5 py-2 text-[12.5px] text-[var(--brand-600)] dark:text-[var(--info)] hover:bg-[var(--surface-3)]"
                      >
                        <ArrowRight size={14} /> Sign in to save work
                      </Link>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      {open && (
        <div className="fixed inset-0 z-[60] flex items-start justify-center bg-black/40 px-4 pt-[12vh] backdrop-blur-[3px]">
          <div className="w-full max-w-[560px] overflow-hidden rounded-[14px] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-lg)] animate-rise">
            <div className="flex items-center gap-2.5 border-b border-[var(--border)] px-4 py-3">
              <Search size={16} className="text-[var(--text-muted)]" />
              <input
                autoFocus
                value={q}
                onChange={(e) => setQ(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && results[0]) go(results[0].href);
                }}
                placeholder="Jump to a module…"
                className="flex-1 bg-transparent text-[14px] text-[var(--text)] outline-none placeholder:text-[var(--text-muted)]"
              />
              <span className="kbd">esc</span>
            </div>
            <ul className="max-h-[340px] overflow-y-auto p-1.5 scroll-thin">
              {results.map((r) => {
                const Icon = r.icon;
                return (
                  <li key={r.href}>
                    <button
                      onClick={() => go(r.href)}
                      className="flex w-full items-center gap-3 rounded-[8px] px-2.5 py-2 text-left hover:bg-[var(--surface-3)]"
                    >
                      <span className="grid size-7 place-items-center rounded-[6px] bg-[var(--surface-2)] text-[var(--text-secondary)]">
                        <Icon size={14} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13px] font-medium text-[var(--text)]">{r.label}</span>
                        <span className="block truncate text-[11.5px] text-[var(--text-muted)]">{r.description}</span>
                      </span>
                      <CornerDownLeft size={13} className="text-[var(--text-muted)]" />
                    </button>
                  </li>
                );
              })}
              {!results.length && (
                <li className="px-3 py-6 text-center text-[12.5px] text-[var(--text-muted)]">No module matches “{q}”.</li>
              )}
            </ul>
          </div>
          <button className="absolute inset-0 -z-10" onClick={() => setOpen(false)} aria-label="Close search" />
        </div>
      )}
    </>
  );
}
