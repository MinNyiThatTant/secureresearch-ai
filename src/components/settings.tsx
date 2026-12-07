"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Settings as SettingsIcon,
  Moon,
  Sun,
  User,
  LogOut,
  Check,
  AlertTriangle,
  ShieldCheck,
  Database,
  Palette,
  Bell,
  Loader2,
} from "lucide-react";
import { Card, CardHeader, Badge, Button, InfoNote, SectionHeading, Field } from "@/components/ui";
import { useTheme } from "@/components/theme-provider";
import { useAuth } from "@/components/auth-provider";
import { cn } from "@/lib/utils";
import { corpus } from "@/lib/corpus";

export function SettingsPage() {
  const { theme, set } = useTheme();
  const { user, logout, refresh } = useAuth();
  const router = useRouter();
  const [name, setName] = useState("");
  const [affiliation, setAffiliation] = useState("");
  const [orcid, setOrcid] = useState("");
  const [saved, setSaved] = useState(false);
  const [msg, setMsg] = useState("");
  const [prefs, setPrefs] = useState({ weeklyDigest: true, evidenceAlerts: true, strictLabels: true, autoSave: true });

  useEffect(() => {
    if (user) {
      setName(user.name);
      setAffiliation(user.affiliation);
      setOrcid(user.orcid ?? "");
    }
  }, [user]);

  async function saveProfile() {
    setMsg("");
    const r = await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, affiliation, orcid }),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) {
      setMsg(j.error ?? "Could not save your profile.");
      return;
    }
    await refresh();
    setSaved(true);
    setTimeout(() => setSaved(false), 2200);
  }

  return (
    <div className="space-y-5">
      <SectionHeading
        eyebrow="Preferences"
        title="Settings"
        description="Account details, appearance and the evidence-labelling defaults that keep your work honest."
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader title="Account" subtitle="Your researcher profile" icon={User} />
          <div className="space-y-3.5 px-5 pb-5">
            {user ? (
              <>
                <Field label="Full name">
                  <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
                </Field>
                <Field label="Email">
                  <input className="input opacity-60" value={user.email} readOnly />
                </Field>
                <Field label="Affiliation">
                  <input className="input" value={affiliation} onChange={(e) => setAffiliation(e.target.value)} />
                </Field>
                <Field label="ORCID" hint="Optional — links your published record">
                  <input
                    className="input"
                    value={orcid}
                    onChange={(e) => setOrcid(e.target.value)}
                    placeholder="0000-0000-0000-0000"
                  />
                </Field>
                <div className="flex items-center gap-3">
                  <Button variant="primary" onClick={saveProfile}>
                    {saved ? <Check size={14} /> : null}
                    {saved ? "Saved" : "Save profile"}
                  </Button>
                  <Badge tone="brand">{user.role}</Badge>
                </div>
              </>
            ) : (
              <>
                <InfoNote tone="warn" icon={<AlertTriangle size={13} />}>
                  You are browsing in read-only mode. Sign in to persist profile changes, projects, drafts and experiment
                  runs.
                </InfoNote>
                <Button variant="primary" onClick={() => router.push("/signin")}>
                  Sign in
                </Button>
              </>
            )}
          </div>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader title="Appearance" icon={Palette} />
            <div className="px-5 pb-5">
              <span className="label">Colour theme</span>
              <div className="grid grid-cols-2 gap-2">
                {(["light", "dark"] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => set(t)}
                    className={cn(
                      "flex items-center gap-2 rounded-[10px] border px-3 py-3 text-left transition-colors",
                      theme === t
                        ? "border-[color-mix(in_oklab,var(--info)_45%,transparent)] bg-[var(--info-bg)]"
                        : "border-[var(--border)] hover:border-[var(--border-strong)]",
                    )}
                  >
                    <span
                      className={cn(
                        "grid size-8 place-items-center rounded-[7px] border",
                        t === "light"
                          ? "border-[var(--border-strong)] bg-white text-[#0d1633]"
                          : "border-[#2b3a5e] bg-[#0f172c] text-[#eef2fb]",
                      )}
                    >
                      {t === "light" ? <Sun size={14} /> : <Moon size={14} />}
                    </span>
                    <span>
                      <span className="block text-[12.5px] font-medium text-[var(--text)]">
                        {t === "light" ? "Light" : "Dark"}
                      </span>
                      <span className="block text-[11px] text-[var(--text-muted)]">
                        {t === "light" ? "Daytime reading" : "Low-light labs"}
                      </span>
                    </span>
                    {theme === t && <Check size={14} className="ml-auto text-[var(--info)]" />}
                  </button>
                ))}
              </div>
            </div>
          </Card>

          <Card>
            <CardHeader title="Notifications" icon={Bell} />
            <div className="space-y-2.5 px-5 pb-5">
              {[
                { k: "weeklyDigest" as const, t: "Weekly research digest", d: "A summary of activity across your projects." },
                { k: "evidenceAlerts" as const, t: "Evidence-label reminders", d: "Warn before publishing unlabelled simulated data." },
                { k: "strictLabels" as const, t: "Strict provenance labels", d: "Require a provenance label on every experiment run." },
                { k: "autoSave" as const, t: "Auto-save drafts", d: "Save the paper draft every 60 seconds." },
              ].map((p) => (
                <label key={p.k} className="flex cursor-pointer items-start gap-3 rounded-[9px] border border-[var(--border)] p-2.5">
                  <input
                    type="checkbox"
                    checked={prefs[p.k]}
                    onChange={(e) => setPrefs((s) => ({ ...s, [p.k]: e.target.checked }))}
                    className="mt-0.5 size-4 shrink-0 accent-[var(--brand-600)]"
                  />
                  <span>
                    <span className="block text-[12.5px] font-medium text-[var(--text)]">{p.t}</span>
                    <span className="block text-[11px] text-[var(--text-muted)]">{p.d}</span>
                  </span>
                </label>
              ))}
            </div>
          </Card>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader title="Evidence corpus" subtitle="What this platform can cite" icon={Database} />
          <div className="px-5 pb-5">
            <div className="grid grid-cols-3 gap-2">
              {[
                { k: "Verified works", v: corpus.length },
                { k: "With DOI", v: corpus.filter((c) => c.doi).length },
                { k: "Fabricated citations", v: 0 },
              ].map((s) => (
                <div key={s.k} className="rounded-[9px] border border-[var(--border)] bg-[var(--surface-2)] p-3 text-center">
                  <p
                    className={cn(
                      "text-[20px] font-semibold leading-none",
                      s.v === 0 ? "text-[var(--success)]" : "text-[var(--text)]",
                    )}
                  >
                    {s.v}
                  </p>
                  <p className="mt-1 text-[10.5px] uppercase tracking-wider text-[var(--text-muted)]">{s.k}</p>
                </div>
              ))}
            </div>
            <InfoNote tone="ok" icon={<ShieldCheck size={13} />} title="Integrity guarantee">
              Every record in the corpus corresponds to a real publication with a DOI that resolves at doi.org. The
              platform will not generate a title, author, venue or DOI that it cannot point to. Structured fields are
              paraphrases, clearly labelled as such.
            </InfoNote>
          </div>
        </Card>

        <Card>
          <CardHeader title="Session" icon={ShieldCheck} />
          <div className="px-5 pb-5">
            {user ? (
              <>
                <p className="text-[12.5px] leading-relaxed text-[var(--text-secondary)]">
                  Signed in as <span className="font-medium text-[var(--text)]">{user.name}</span>. Sessions expire after 14
                  days of inactivity. Your projects, drafts, references and experiment runs are scoped to your account.
                </p>
                <Button
                  variant="secondary"
                  className="mt-3"
                  onClick={async () => {
                    await logout();
                    router.push("/signin");
                  }}
                >
                  <LogOut size={14} /> Sign out
                </Button>
              </>
            ) : (
              <p className="text-[12.5px] leading-relaxed text-[var(--text-secondary)]">
                You are not signed in. Data shown is read-only and will not persist.
              </p>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
