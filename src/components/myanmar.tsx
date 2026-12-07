"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  MapPin,
  AlertTriangle,
  Wallet,
  Clock,
  GraduationCap,
  Cpu,
  Target,
  ArrowUpRight,
  Info,
  Scale,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardHeader, Badge, Button, InfoNote, SectionHeading, Progress, Tabs } from "@/components/ui";
import { myanmarOpportunities, MYANMAR_THEMES } from "@/lib/myanmar-data";
import { corpus } from "@/lib/corpus";
import { cn } from "@/lib/utils";

export function MyanmarOpportunities() {
  const [theme, setTheme] = useState("all");
  const [tab, setTab] = useState<"opportunities" | "matrix" | "guidance">("opportunities");
  const [openId, setOpenId] = useState<string | null>(myanmarOpportunities[0]?.id ?? null);

  const filtered = useMemo(
    () => (theme === "all" ? myanmarOpportunities : myanmarOpportunities.filter((m) => m.theme === theme)),
    [theme],
  );

  const scatter = useMemo(
    () =>
      myanmarOpportunities.map((m) => ({
        name: m.title.split(":")[0].slice(0, 26),
        feasibility: m.feasibility,
        impact: m.impact,
        cost: m.costUsd,
        months: m.months,
      })),
    [],
  );

  const open = myanmarOpportunities.find((m) => m.id === openId);

  return (
    <div className="space-y-5">
      <SectionHeading
        eyebrow="Local Context"
        title="Myanmar Research Opportunities"
        description="Research problems framed by real infrastructure constraints — bandwidth, power, device class, connectivity and institutional capacity — filtered so that each one can actually be implemented and evaluated with affordable hardware and software."
        actions={
          <Badge tone="brand">
            {myanmarOpportunities.length} opportunities
          </Badge>
        }
      />

      <InfoNote tone="warn" icon={<AlertTriangle size={13} />} title="On claiming a problem is local">
        A problem is not Myanmar-specific merely because it is encountered here. Several constraints below — intermittent
        connectivity, agent-based payments, low-literacy users — are documented across developing regions. Each entry states
        its evidence basis and flags where the evidence is protocol-level or region-general rather than a local measurement.
        Do not claim uniqueness without your own evidence.
      </InfoNote>

      <Tabs
        value={tab}
        onChange={setTab}
        tabs={[
          { value: "opportunities", label: "Opportunity catalogue" },
          { value: "matrix", label: "Feasibility × impact" },
          { value: "guidance", label: "Sourcing & ethics" },
        ]}
      />

      {tab === "opportunities" && (
        <div className="space-y-4">
          <Card>
            <div className="flex flex-wrap items-center gap-2 p-4">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">Theme</span>
              <button className="chip" data-active={theme === "all"} onClick={() => setTheme("all")}>
                All
              </button>
              {MYANMAR_THEMES.filter((t) => myanmarOpportunities.some((m) => m.theme === t)).map((t) => (
                <button key={t} className="chip" data-active={theme === t} onClick={() => setTheme(t)}>
                  {t}
                </button>
              ))}
            </div>
          </Card>

          <div className="space-y-3">
            {filtered.map((m) => {
              const isOpen = openId === m.id;
              return (
                <Card key={m.id}>
                  <div className="px-5 py-4">
                    <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                      <div className="min-w-0 flex-1">
                        <div className="mb-2 flex flex-wrap items-center gap-1.5">
                          <Badge tone="brand">{m.theme}</Badge>
                          <Badge tone={m.difficulty === "undergraduate" ? "ok" : m.difficulty === "masters" ? "brand" : "violet"}>
                            {m.difficulty}
                          </Badge>
                          <span className="text-[11px] text-[var(--text-muted)]">
                            ${m.costUsd} · {m.months} months
                          </span>
                        </div>
                        <h3 className="text-[14.5px] font-semibold leading-snug text-[var(--text)]">{m.title}</h3>
                        <p className="mt-2 text-[12.5px] leading-relaxed text-[var(--text-secondary)]">{m.problem}</p>
                      </div>
                      <div className="flex shrink-0 gap-5 lg:flex-col lg:gap-3 lg:w-[150px]">
                        <div>
                          <div className="mb-1 flex items-center justify-between text-[10.5px] text-[var(--text-muted)]">
                            <span>Feasibility</span>
                            <span className="font-semibold text-[var(--text-secondary)]">{m.feasibility}</span>
                          </div>
                          <Progress value={m.feasibility} tone="brand" />
                        </div>
                        <div>
                          <div className="mb-1 flex items-center justify-between text-[10.5px] text-[var(--text-muted)]">
                            <span>Impact</span>
                            <span className="font-semibold text-[var(--text-secondary)]">{m.impact}</span>
                          </div>
                          <Progress value={m.impact} tone="violet" />
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => setOpenId(isOpen ? null : m.id)}
                      className="mt-3 text-[11.5px] font-semibold text-[var(--brand-600)] hover:underline dark:text-[var(--info)]"
                    >
                      {isOpen ? "Hide detail" : "Show constraint, approach and evidence"}
                    </button>

                    {isOpen && (
                      <div className="mt-3 grid animate-fade gap-3 md:grid-cols-2">
                        <div className="rounded-[9px] border border-[var(--border)] bg-[var(--surface-2)] p-3">
                          <p className="mb-1.5 flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                            <Cpu size={11} /> Constraint
                          </p>
                          <p className="text-[12px] leading-relaxed text-[var(--text-secondary)]">{m.constraint}</p>
                        </div>
                        <div className="rounded-[9px] border border-[var(--border)] bg-[var(--surface-2)] p-3">
                          <p className="mb-1.5 flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                            <Target size={11} /> Proposed approach
                          </p>
                          <p className="text-[12px] leading-relaxed text-[var(--text-secondary)]">{m.idea}</p>
                        </div>
                        <div className="rounded-[9px] border border-[var(--border)] bg-[var(--surface-2)] p-3">
                          <p className="mb-1.5 flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                            <Info size={11} /> Evidence basis
                          </p>
                          <p className="text-[12px] leading-relaxed text-[var(--text-secondary)]">{m.evidence}</p>
                        </div>
                        <div className="rounded-[9px] border border-[color-mix(in_oklab,var(--warning)_28%,transparent)] bg-[var(--warning-bg)] p-3">
                          <p className="mb-1.5 flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wider text-[var(--warning)]">
                            <AlertTriangle size={11} /> Caveat
                          </p>
                          <p className="text-[12px] leading-relaxed text-[var(--text-secondary)]">{m.evidenceCaveat}</p>
                        </div>
                        <div className="rounded-[9px] border border-[var(--border)] bg-[var(--surface-2)] p-3 md:col-span-2">
                          <p className="mb-1.5 text-[10.5px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                            Hardware and metrics
                          </p>
                          <div className="mb-2 flex flex-wrap gap-1.5">
                            {m.hardware.map((h) => (
                              <Badge key={h} tone="neutral">
                                {h}
                              </Badge>
                            ))}
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {m.metrics.map((mt) => (
                              <Badge key={mt} tone="brand">
                                {mt}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        {m.corpusIds.length > 0 && (
                          <div className="md:col-span-2">
                            <p className="mb-1.5 text-[10.5px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                              Supporting literature
                            </p>
                            <ul className="space-y-1">
                              {m.corpusIds.map((cid) => {
                                const p = corpus.find((c) => c.id === cid);
                                if (!p) return null;
                                return (
                                  <li key={cid}>
                                    <a
                                      href={p.url}
                                      target="_blank"
                                      rel="noreferrer noopener"
                                      className="flex items-center gap-1.5 text-[11.5px] text-[var(--text-secondary)] hover:text-[var(--brand-600)] hover:underline dark:hover:text-[var(--info)]"
                                    >
                                      <ArrowUpRight size={11} className="shrink-0" />
                                      {p.title}
                                      <span className="font-mono text-[10px] text-[var(--text-muted)]">({p.year})</span>
                                    </a>
                                  </li>
                                );
                              })}
                            </ul>
                          </div>
                        )}
                        <div className="flex flex-wrap gap-2 md:col-span-2">
                          <Link href="/idea-generator" className="btn btn-primary btn-sm">
                            Turn into a research idea
                          </Link>
                          <Link href="/methodology" className="btn btn-secondary btn-sm">
                            Design the evaluation
                          </Link>
                        </div>
                      </div>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {tab === "matrix" && (
        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader
              title="Feasibility against impact"
              subtitle="Every opportunity, positioned by its own assessment"
              icon={Scale}
            />
            <div className="px-3 pb-3">
              <ResponsiveContainer width="100%" height={320}>
                <BarChart data={scatter} layout="vertical" margin={{ top: 4, right: 20, left: 40, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
                  <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 10, fill: "var(--text-muted)" }} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="name" width={128} tick={{ fontSize: 9.5, fill: "var(--text-muted)" }} axisLine={false} tickLine={false} />
                  <Tooltip
                    content={({ active, payload }: any) =>
                      active && payload?.length ? (
                        <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] px-2.5 py-2 shadow-[var(--shadow-md)]">
                          <p className="text-[11.5px] font-semibold text-[var(--text)]">{payload[0].payload.name}</p>
                          <p className="text-[11px] text-[var(--text-secondary)]">Feasibility: {payload[0].payload.feasibility}</p>
                          <p className="text-[11px] text-[var(--text-secondary)]">Impact: {payload[0].payload.impact}</p>
                          <p className="text-[11px] text-[var(--text-muted)]">
                            ${payload[0].payload.cost} · {payload[0].payload.months} months
                          </p>
                        </div>
                      ) : null
                    }
                    cursor={{ fill: "var(--surface-3)" }}
                  />
                  <Bar dataKey="feasibility" name="Feasibility" fill="var(--chart-1)" radius={[0, 4, 4, 0]} maxBarSize={11} />
                  <Bar dataKey="impact" name="Impact" fill="var(--chart-3)" radius={[0, 4, 4, 0]} maxBarSize={11} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card>
            <CardHeader title="Cost and duration" subtitle="Budget envelope per opportunity" icon={Wallet} />
            <div className="divide-y divide-[var(--border)] border-t border-[var(--border)]">
              {[...myanmarOpportunities]
                .sort((a, b) => a.costUsd - b.costUsd)
                .map((m) => (
                  <div key={m.id} className="px-5 py-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-[12.5px] font-medium text-[var(--text)]">{m.title}</p>
                        <p className="mt-0.5 flex items-center gap-2 text-[11px] text-[var(--text-muted)]">
                          <span className="inline-flex items-center gap-1">
                            <Wallet size={10} /> ${m.costUsd}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Clock size={10} /> {m.months} months
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <GraduationCap size={10} /> {m.difficulty}
                          </span>
                        </p>
                      </div>
                      <div className="w-[84px] shrink-0">
                        <Progress
                          value={(m.costUsd / 130) * 100}
                          tone={m.costUsd <= 50 ? "ok" : m.costUsd <= 90 ? "warn" : "violet"}
                        />
                      </div>
                    </div>
                  </div>
                ))}
            </div>
            <div className="border-t border-[var(--border)] px-5 py-3">
              <InfoNote tone="brand" icon={<Info size={13} />}>
                Costs cover consumables and a single hardware board. They exclude labour, tuition and travel. Keep the bill
                of materials in the paper so the result can be reproduced by a reader with a similar budget.
              </InfoNote>
            </div>
          </Card>
        </div>
      )}

      {tab === "guidance" && (
        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader title="Affordable sourcing" subtitle="How to obtain hardware and software locally" icon={Wallet} />
            <ul className="space-y-2.5 px-5 pb-5">
              {[
                "ESP32 development boards are the single best value in embedded security research — Wi-Fi, BLE and multiple UARTs at a price that fits a student budget.",
                "The SX1276 LoRa module pairs with the ESP32 for LPWA work and can be sourced as a breakout board rather than a bare module.",
                "A Raspberry Pi 4 is sufficient for the SBC-budget work in this platform; a used or refurbished unit is adequate for a reproducible experiment and should be recorded in the paper.",
                "The INA219 current sensor is the cheapest reliable way to turn energy from a modelled number into a measured one.",
                "All software in the recommended stack is open source and runs on Ubuntu or Kali — no licence cost to disclose.",
                "Where a device is unavailable, substitute it and document the substitution. A labelled emulation is acceptable; an unrunnable setup described as if it were run is not.",
              ].map((s, i) => (
                <li key={i} className="flex gap-2.5">
                  <span className="mt-px grid size-4 shrink-0 place-items-center rounded-[4px] bg-[var(--success-bg)] text-[9.5px] font-bold text-[var(--success)]">
                    ✓
                  </span>
                  <p className="text-[12.5px] leading-relaxed text-[var(--text-secondary)]">{s}</p>
                </li>
              ))}
            </ul>
          </Card>

          <div className="space-y-4">
            <Card>
              <CardHeader title="Ethical and legal constraints" icon={AlertTriangle} />
              <ul className="space-y-2.5 px-5 pb-5">
                {[
                  "Radio testing requires authorisation for the frequency and location — obtain it in writing before the first transmission.",
                  "Never test against live banking, mobile-money or university production systems.",
                  "Transaction, keystroke and network data can all be personal data; anonymise, minimise, and obtain ethics approval before collecting from people.",
                  "Phishing simulations without informed consent and debriefing are unethical and, in many jurisdictions, unlawful.",
                  "Use isolated test environments — a local LoRaWAN stack, a shielded radio box, a Mininet topology — rather than production infrastructure.",
                  "Publish defensively: release mechanisms and evaluation harnesses, not working attack tooling against live third-party systems.",
                ].map((s, i) => (
                  <li key={i} className="flex gap-2.5">
                    <span className="mt-px grid size-4 shrink-0 place-items-center rounded-[4px] bg-[var(--warning-bg)] text-[9.5px] font-bold text-[var(--warning)]">
                      !
                    </span>
                    <p className="text-[12.5px] leading-relaxed text-[var(--text-secondary)]">{s}</p>
                  </li>
                ))}
              </ul>
            </Card>

            <InfoNote tone="brand" icon={<Info size={13} />} title="Build your own evidence">
              The most valuable thing you can contribute for this context is a local measurement that does not currently exist.
              A documented, reproducible dataset of real loss rates, delivery failures or device energy profiles in your own
              setting is worth more than another simulation.
            </InfoNote>
          </div>
        </div>
      )}
    </div>
  );
}
