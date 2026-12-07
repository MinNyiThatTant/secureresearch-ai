"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ShieldCheck, Loader2, ArrowRight, Sparkles, BookMarked, FlaskConical, MapPin, AlertTriangle } from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { Button, InfoNote } from "@/components/ui";
import { DEMO_CREDENTIALS } from "@/lib/demo-credentials";

export default function SignInPage() {
  const router = useRouter();
  const { user, login, register, loading } = useAuth();
  const [mode, setMode] = useState<"signin" | "register">("signin");
  const [email, setEmail] = useState(DEMO_CREDENTIALS.email);
  const [password, setPassword] = useState(DEMO_CREDENTIALS.password);
  const [name, setName] = useState("");
  const [affiliation, setAffiliation] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!loading && user) router.replace("/");
  }, [user, loading, router]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res =
      mode === "signin"
        ? await login(email, password)
        : await register({ name, email, password, affiliation });
    setBusy(false);
    if (res.ok) router.push("/");
    else setError(res.error ?? "Something went wrong.");
  }

  return (
    <div className="flex min-h-screen">
      {/* Left: brand panel */}
      <div className="relative hidden w-[46%] overflow-hidden bg-[#0b1330] lg:block">
        <div className="absolute inset-0 grid-dots opacity-[0.18]" />
        <div className="absolute -left-24 top-[-15%] size-[420px] rounded-full bg-[#3b66f5] opacity-25 blur-[110px]" />
        <div className="absolute bottom-[-20%] right-[-10%] size-[380px] rounded-full bg-[#6d47d9] opacity-20 blur-[110px]" />
        <div className="relative flex h-full flex-col justify-between p-10">
          <div className="flex items-center gap-2.5">
            <span className="grid size-9 place-items-center rounded-[10px] gradient-brand shadow-[0_4px_16px_rgb(39_73_232_/_0.4)]">
              <ShieldCheck size={19} className="text-white" strokeWidth={2.2} />
            </span>
            <div>
              <p className="text-[14px] font-semibold tracking-[-0.01em] text-white">
                SecureResearch<span className="text-[#7d9bff]"> AI</span>
              </p>
              <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-white/45">Research Platform</p>
            </div>
          </div>

          <div className="max-w-[440px]">
            <h1 className="text-[34px] font-semibold leading-[1.15] tracking-[-0.03em] text-white">
              From research interest to a defensible paper.
            </h1>
            <p className="mt-3.5 text-[14px] leading-relaxed text-white/65">
              An end-to-end companion for information security researchers — idea discovery, evidence-backed gap analysis,
              contribution development, reproducible experimentation and academic writing, with evidence and hypotheses kept
              clearly separated.
            </p>
            <ul className="mt-7 space-y-3">
              {[
                { i: Sparkles, t: "Constraint-aware idea synthesis", s: "Ideas scored against your stack, budget and timeline" },
                { i: BookMarked, t: "Verified literature only", s: "Every citation carries a resolvable DOI — nothing fabricated" },
                { i: FlaskConical, t: "Measured, not assumed", s: "Experiment records label measured vs. simulated data" },
                { i: MapPin, t: "Myanmar context", s: "Problems framed by real local infrastructure constraints" },
              ].map((f) => (
                <li key={f.t} className="flex gap-3">
                  <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-[8px] border border-white/10 bg-white/[0.06]">
                    <f.i size={15} className="text-[#7d9bff]" />
                  </span>
                  <div>
                    <p className="text-[13px] font-semibold text-white">{f.t}</p>
                    <p className="text-[12px] text-white/55">{f.s}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <p className="text-[11px] text-white/35">
            SecureResearch AI · Academic research assistance · Not a substitute for supervisor review.
          </p>
        </div>
      </div>

      {/* Right: form */}
      <div className="flex flex-1 items-center justify-center bg-[var(--bg)] px-5 py-10">
        <div className="w-full max-w-[400px]">
          <div className="mb-6 lg:hidden">
            <span className="grid size-10 place-items-center rounded-[11px] gradient-brand">
              <ShieldCheck size={20} className="text-white" />
            </span>
          </div>

          <h2 className="text-[24px] font-semibold tracking-[-0.02em] text-[var(--text)]">
            {mode === "signin" ? "Sign in to your workspace" : "Create a research account"}
          </h2>
          <p className="mt-1.5 text-[13px] text-[var(--text-secondary)]">
            {mode === "signin"
              ? "Your projects, drafts and experiment runs are stored against your account."
              : "Set up a workspace for your projects, drafts and evidence trail."}
          </p>

          <form onSubmit={submit} className="mt-6 space-y-3.5">
            {mode === "register" && (
              <>
                <label className="block">
                  <span className="label">Full name</span>
                  <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Aye Chan Moe" required />
                </label>
                <label className="block">
                  <span className="label">Affiliation</span>
                  <input
                    className="input"
                    value={affiliation}
                    onChange={(e) => setAffiliation(e.target.value)}
                    placeholder="University — Information Security Lab"
                  />
                </label>
              </>
            )}

            <label className="block">
              <span className="label">Email</span>
              <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </label>

            <label className="block">
              <span className="label">Password</span>
              <input
                className="input"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={8}
              />
            </label>

            {error && (
              <InfoNote tone="bad" icon={<AlertTriangle size={13} />}>
                {error}
              </InfoNote>
            )}

            <Button type="submit" variant="primary" className="w-full" disabled={busy}>
              {busy ? <Loader2 size={15} className="animate-spin" /> : <ArrowRight size={15} />}
              {mode === "signin" ? "Sign in" : "Create account"}
            </Button>
          </form>

          <div className="mt-4 rounded-[10px] border border-[var(--border)] bg-[var(--surface)] p-3.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">Demo workspace</p>
            <p className="mt-1.5 text-[12px] leading-relaxed text-[var(--text-secondary)]">
              The account is pre-filled. It contains three seeded projects with measured experiment runs, a saved reference
              library and a partially written paper.
            </p>
            <button
              onClick={() => {
                setEmail(DEMO_CREDENTIALS.email);
                setPassword(DEMO_CREDENTIALS.password);
                setMode("signin");
              }}
              className="mt-2 text-[11.5px] font-semibold text-[var(--brand-600)] hover:underline dark:text-[var(--info)]"
            >
              Reset to demo credentials
            </button>
          </div>

          <p className="mt-5 text-center text-[12.5px] text-[var(--text-secondary)]">
            {mode === "signin" ? "No account yet?" : "Already registered?"}{" "}
            <button
              onClick={() => {
                setMode(mode === "signin" ? "register" : "signin");
                setError("");
              }}
              className="font-semibold text-[var(--brand-600)] hover:underline dark:text-[var(--info)]"
            >
              {mode === "signin" ? "Create one" : "Sign in"}
            </button>
          </p>

          <p className="mt-6 text-center text-[11px] text-[var(--text-muted)]">
            <Link href="/" className="hover:text-[var(--text)]">
              Continue in read-only mode
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
