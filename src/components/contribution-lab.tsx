"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  FlaskConical,
  Plus,
  Trash2,
  ShieldCheck,
  ShieldAlert,
  Lightbulb,
  Wrench,
  BarChart3,
  Check,
  X,
  ClipboardCheck,
  ArrowRight,
  Scale,
  Info,
} from "lucide-react";
import { Card, CardHeader, Badge, Button, InfoNote, SectionHeading, Field, Progress } from "@/components/ui";
import { corpus } from "@/lib/corpus";
import { rankPapers, validateNovelty } from "@/lib/gap-engine";
import { cn } from "@/lib/utils";

const KINDS = [
  { value: "New Authentication Mechanism", hint: "A new way to prove identity, with its own construction" },
  { value: "Improved Security Architecture", hint: "A restructured system that removes a structural weakness" },
  { value: "Lightweight Cryptographic Method", hint: "A primitive or protocol step with a measured cost advantage" },
  { value: "Improved Vulnerability Detection", hint: "Higher recall or lower false positives at the same cost" },
  { value: "Novel Detection Algorithm", hint: "A new model or heuristic with a stated advantage" },
  { value: "Performance Optimization", hint: "Same guarantees, materially better resource cost" },
  { value: "Security Evaluation Framework", hint: "A protocol or harness others can adopt" },
  { value: "New Dataset or Benchmark", hint: "A released artefact that changes what the field can measure" },
  { value: "Comparative Experimental Study", hint: "A controlled comparison that resolves an open disagreement" },
  { value: "Context-Aware Security Model", hint: "A model that adapts to deployment conditions" },
];

type Contribution = {
  id: string;
  kind: string;
  what: string;
  limitation: string;
  importance: string;
  difference: string;
  implementation: string;
  evaluation: string;
  evidence: string;
};

const BLANK: Contribution = {
  id: "",
  kind: "New Authentication Mechanism",
  what: "",
  limitation: "",
  importance: "",
  difference: "",
  implementation: "",
  evaluation: "",
  evidence: "",
};

export function ContributionLab() {
  const [items, setItems] = useState<Contribution[]>([
    {
      ...BLANK,
      id: "c1",
      kind: "New Authentication Mechanism",
      what: "An uplink-carried resumption ticket: the server issues a time-boxed ticket bound to the device key and the nonce counter, which the device presents inside its next uplink payload.",
      limitation:
        "Existing lightweight schemes depend on a server-initiated downlink for challenge-response, so they fail or consume extra uplinks when downlinks are lost.",
      importance:
        "In rural deployments 10–30% downlink loss is routine, and repeated re-joins consume the battery budget of the device rather than protecting it.",
      difference:
        "The mechanism removes downlink dependence in the resumption path rather than optimising the cryptography. The novelty is structural (where the ticket travels), not a new primitive.",
      implementation:
        "Add a 12-byte MAC to the uplink frame; server verifies statelessly against a key derived from the device secret. Target ESP32 with the Arduino LoRa library.",
      evaluation:
        "Inject 0/10/20/30% downlink loss; measure energy per authenticated session, authentication latency, uplink airtime and rejoin failure rate over 30 repetitions per condition.",
      evidence:
        "A measured energy-versus-loss curve where the ticket path stays flat while the join path rises, plus a replay-resistance argument and a rejected replay trace.",
    },
  ]);
  const [validation, setValidation] = useState<ReturnType<typeof validateNovelty> | null>(null);
  const [query, setQuery] = useState("lightweight authentication loRaWAN energy session resumption ticket downlink loss");
  const [selected, setSelected] = useState<string[]>([]);
  const [msg, setMsg] = useState("");

  const update = (id: string, patch: Partial<Contribution>) =>
    setItems((p) => p.map((c) => (c.id === id ? { ...c, ...patch } : c)));

  const add = () =>
    setItems((p) => [...p, { ...BLANK, id: `c${Date.now()}` }]);

  const remove = (id: string) => setItems((p) => p.filter((c) => c.id !== id));

  const retrieval = useMemo(() => rankPapers(query, "all", 8).map((r) => r.paper), [query]);

  function validate() {
    const claim = items.map((c) => c.what).filter(Boolean).join(" ");
    if (!claim.trim()) {
      setMsg("Describe at least one contribution before validating.");
      return;
    }
    const papers = selected.length
      ? corpus.filter((c) => selected.includes(c.id))
      : retrieval.slice(0, 6);
    setValidation(validateNovelty(claim, papers));
    setMsg("");
  }

  const selectedPapers = corpus.filter((c) => selected.includes(c.id));

  return (
    <div className="space-y-5">
      <SectionHeading
        eyebrow="Contribution Development"
        title="Contribution Lab"
        description="A contribution is only defensible if you can state what is new, which limitation it removes, how it differs from related work, and what evidence would prove it works. This module forces each of those answers before the claim can be validated."
        actions={
          <Button variant="secondary" onClick={add}>
            <Plus size={14} /> Add contribution
          </Button>
        }
      />

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,380px)]">
        <div className="space-y-4">
          {items.map((c, idx) => (
            <Card key={c.id}>
              <CardHeader
                title={`Contribution ${idx + 1}`}
                subtitle="Answer all seven — an unanswered question is an unsubstantiated claim"
                icon={FlaskConical}
                action={
                  items.length > 1 && (
                    <button
                      onClick={() => remove(c.id)}
                      className="grid size-7 place-items-center rounded-[6px] text-[var(--text-muted)] hover:bg-[var(--danger-bg)] hover:text-[var(--danger)]"
                      aria-label="Remove contribution"
                    >
                      <Trash2 size={13} />
                    </button>
                  )
                }
              />
              <div className="space-y-3.5 px-5 pb-5">
                <Field label="Contribution category">
                  <select className="select" value={c.kind} onChange={(e) => update(c.id, { kind: e.target.value })}>
                    {KINDS.map((k) => (
                      <option key={k.value}>{k.value}</option>
                    ))}
                  </select>
                </Field>

                {[
                  { k: "what" as const, l: "1. What is new?", hint: "Name the mechanism, not the improvement." },
                  { k: "limitation" as const, l: "2. Which existing limitation does it address?", hint: "Tie it to a specific published limitation." },
                  { k: "importance" as const, l: "3. Why is it important?", hint: "Who is affected, and what does it cost them today?" },
                  { k: "difference" as const, l: "4. How is it different from related work?", hint: "Construction, assumption, or threat model — not just evaluation." },
                  { k: "implementation" as const, l: "5. How can it be implemented?", hint: "Concrete components, protocols, code paths." },
                  { k: "evaluation" as const, l: "6. How can it be experimentally evaluated?", hint: "Conditions, repetitions, metrics, baselines." },
                  { k: "evidence" as const, l: "7. What evidence would demonstrate its value?", hint: "The specific artefact or measurement a reviewer would accept." },
                ].map((f) => (
                  <Field key={f.k} label={f.l} hint={f.hint}>
                    <textarea
                      className="textarea min-h-[68px]"
                      value={c[f.k]}
                      onChange={(e) => update(c.id, { [f.k]: e.target.value })}
                      placeholder={
                        f.k === "what"
                          ? "e.g. A resumption ticket carried in the uplink payload rather than delivered by the server…"
                          : undefined
                      }
                    />
                  </Field>
                ))}

                <div className="flex items-center gap-2 rounded-[9px] border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2">
                  {["what", "limitation", "difference", "evaluation"].every((k) => c[k as keyof Contribution].trim()) ? (
                    <>
                      <Check size={13} className="shrink-0 text-[var(--success)]" />
                      <span className="text-[11.5px] text-[var(--success)]">
                        Core questions answered — ready for validation.
                      </span>
                    </>
                  ) : (
                    <>
                      <Info size={13} className="shrink-0 text-[var(--warning)]" />
                      <span className="text-[11.5px] text-[var(--warning)]">
                        {["what", "limitation", "difference", "evaluation"].filter((k) => !c[k as keyof Contribution].trim()).length}{" "}
                        of 4 core questions still unanswered.
                      </span>
                    </>
                  )}
                </div>
              </div>
            </Card>
          ))}

          {msg && (
            <InfoNote tone="warn" icon={<ShieldAlert size={13} />}>
              {msg}
            </InfoNote>
          )}
        </div>

        {/* Validation panel */}
        <div className="space-y-4 xl:sticky xl:top-[calc(var(--topbar-h)+16px)] xl:self-start">
          <Card>
            <CardHeader
              title="Contribution validation"
              subtitle="Checks the novelty claim against retrieved literature"
              icon={ShieldCheck}
            />
            <div className="space-y-3 px-5 pb-5">
              <Field label="Retrieval query">
                <input className="input" value={query} onChange={(e) => setQuery(e.target.value)} />
              </Field>

              <div>
                <span className="label">Evidence set ({selected.length ? `${selected.length} selected` : "auto — top 6"})</span>
                <ul className="max-h-[220px] space-y-1 overflow-y-auto scroll-thin">
                  {corpus.map((p) => {
                    const checked = selected.includes(p.id);
                    return (
                      <li key={p.id}>
                        <button
                          onClick={() =>
                            setSelected((s) => (checked ? s.filter((x) => x !== p.id) : [...s, p.id]))
                          }
                          className={cn(
                            "flex w-full items-start gap-2 rounded-[8px] border px-2.5 py-1.5 text-left transition-colors",
                            checked
                              ? "border-[color-mix(in_oklab,var(--info)_45%,transparent)] bg-[var(--info-bg)]"
                              : "border-[var(--border)] hover:border-[var(--border-strong)]",
                          )}
                        >
                          <span
                            className={cn(
                              "mt-0.5 grid size-3.5 shrink-0 place-items-center rounded-[4px] border",
                              checked ? "border-[var(--info)] bg-[var(--info)]" : "border-[var(--border-strong)]",
                            )}
                          >
                            {checked && <Check size={9} className="text-white" strokeWidth={3.5} />}
                          </span>
                          <span className="min-w-0">
                            <span className="block truncate text-[11.5px] font-medium text-[var(--text)]">{p.title}</span>
                            <span className="block text-[10px] text-[var(--text-muted)]">
                              {p.authors[0].split(" ").pop()} {p.year} · doi:{p.doi.slice(0, 22)}…
                            </span>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <Button variant="primary" className="w-full" onClick={validate}>
                <ClipboardCheck size={14} /> Validate novelty claim
              </Button>
            </div>
          </Card>

          {validation && (
            <Card>
              <CardHeader
                title="Validation result"
                icon={validation.verdict === "supported" ? ShieldCheck : ShieldAlert}
                action={
                  <Badge tone={validation.verdict === "supported" ? "ok" : validation.verdict === "partially-supported" ? "warn" : "bad"}>
                    {validation.verdict.replace(/-/g, " ")}
                  </Badge>
                }
              />
              <div className="px-5 pb-5">
                <div className="mb-3 flex items-center gap-3">
                  <span className="text-[26px] font-semibold leading-none tabular-nums text-[var(--text)]">
                    {validation.score}
                  </span>
                  <Progress
                    value={validation.score}
                    tone={validation.score >= 70 ? "ok" : validation.score >= 50 ? "warn" : "violet"}
                    className="flex-1"
                  />
                </div>
                <ul className="space-y-1.5">
                  {validation.rationale.map((r, i) => (
                    <li key={i} className="flex gap-2 text-[12px] leading-relaxed text-[var(--text-secondary)]">
                      <span className="mt-px grid size-3.5 shrink-0 place-items-center rounded-[4px] bg-[var(--surface-3)] text-[var(--text-muted)]">
                        {i === validation.rationale.length - 1 ? <Info size={9} /> : <Check size={9} strokeWidth={3.5} />}
                      </span>
                      {r}
                    </li>
                  ))}
                </ul>

                {validation.collidingPapers.length > 0 && (
                  <div className="mt-3 rounded-[9px] border border-[var(--border)] bg-[var(--surface-2)] p-3">
                    <p className="mb-1.5 text-[10.5px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                      Collisions to address
                    </p>
                    {validation.collidingPapers.map((c) => (
                      <div key={c.id} className="mb-1.5 last:mb-0">
                        <p className="text-[11.5px] font-medium text-[var(--text)]">{c.title}</p>
                        <p className="text-[11px] leading-relaxed text-[var(--text-muted)]">{c.why}</p>
                      </div>
                    ))}
                  </div>
                )}

                <div className="mt-3 flex flex-wrap gap-2">
                  <Link href="/methodology" className="btn btn-primary btn-sm">
                    <Scale size={12} /> Design evaluation
                  </Link>
                  <Link href="/writing" className="btn btn-secondary btn-sm">
                    <Lightbulb size={12} /> Draft contribution text
                  </Link>
                </div>
              </div>
            </Card>
          )}

          <Card className="p-4">
            <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Contribution categories
            </p>
            <ul className="space-y-1.5">
              {KINDS.map((k) => (
                <li key={k.value} className="flex gap-2">
                  <span className="mt-[7px] size-1.5 shrink-0 rounded-full bg-[var(--brand-400)]" />
                  <span>
                    <span className="text-[11.5px] font-medium text-[var(--text)]">{k.value}</span>
                    <span className="block text-[11px] text-[var(--text-muted)]">{k.hint}</span>
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}
