"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, LogIn } from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { DEMO_CREDENTIALS } from "@/lib/demo-credentials";

export default function AutoSignIn() {
  const router = useRouter();
  const { login, loading } = useAuth();
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (loading || done) return;
    let cancelled = false;
    (async () => {
      const res = await login(DEMO_CREDENTIALS.email, DEMO_CREDENTIALS.password);
      if (cancelled) return;
      if (res.ok) router.replace("/");
      else router.replace("/signin");
      setDone(true);
    })();
    return () => {
      cancelled = true;
    };
  }, [loading, done, login, router]);

  return (
    <div className="grid min-h-screen place-items-center bg-[var(--bg)]">
      <div className="flex flex-col items-center gap-3 text-center">
        <Loader2 size={22} className="animate-spin text-[var(--brand-600)] dark:text-[var(--info)]" />
        <p className="text-[13px] text-[var(--text-secondary)]">Preparing the demo workspace…</p>
        <p className="text-[11.5px] text-[var(--text-muted)]">
          <LogIn size={11} className="mr-1 inline" />
          signing in as {DEMO_CREDENTIALS.email}
        </p>
      </div>
    </div>
  );
}
