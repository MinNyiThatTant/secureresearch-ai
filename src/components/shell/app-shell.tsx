"use client";

import { usePathname } from "next/navigation";
import { useState } from "react";
import { Sidebar, MobileNav } from "./sidebar";
import { Topbar } from "./topbar";

export function AppShell({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const bare = pathname.startsWith("/signin");

  if (bare) return <>{children}</>;

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <MobileNav open={mobileOpen} onClose={() => setMobileOpen(false)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onMenu={() => setMobileOpen(true)} />
        <main className="mx-auto w-full max-w-[1440px] flex-1 px-3 py-5 sm:px-5 sm:py-6 lg:px-7">{children}</main>
        <footer className="mx-auto w-full max-w-[1440px] px-5 pb-6 pt-2">
          <div className="flex flex-col gap-1 border-t border-[var(--border)] pt-4 text-[11px] text-[var(--text-muted)] sm:flex-row sm:items-center sm:justify-between">
            <p>SecureResearch AI · Evidence-grounded research assistance for information security.</p>
            <p className="flex items-center gap-1.5">
              <span className="size-1.5 rounded-full bg-[var(--success)]" />
              AI output is labelled as hypothesis; citations resolve to verified DOIs.
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}
