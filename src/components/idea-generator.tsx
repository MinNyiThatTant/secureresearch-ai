"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Sparkles,
  ChevronDown,
  Check,
  Cpu,
  Wallet,
  Clock,
  GraduationCap,
  Target,
  AlertTriangle,
  CircleHelp,
  Wrench,
  ShieldAlert,
  CalendarDays,
  Lightbulb,
  ArrowRight,
  BookOpen,
  FlaskConical,
  ListChecks,
  X,
} from "lucide-react";
import { Card, CardHeader, Badge, Button, Field, InfoNote, Progress, SectionHeading, EmptyState } from "@/components/ui";
import {
  AREAS,
  DOMAINS,
  HARDWARE_OPTIONS,
  LANGUAGE_OPTIONS,
  SOFTWARE_OPTIONS,
  generateIdeas,
  type IdeaInputs,
  type ResearchIdea,
} from "@/lib/idea-engine";
import { corpus } from "@/lib/corpus";
import { cn } from "@/lib/utils";

const DIFFICULTIES = [
  { value: "undergraduate", label: "Undergraduate", hint: "One clear contribution, a tight evaluation" },
  { value: "masters", label: "Master's", hint: "A mechanism plus a rigorous comparison" },
  { value: "phd", label: "Doctoral", hint: "Novel mechanism, broad evaluation, published artefact" },
];

const VENUES = [
  { value: "workshop", label: "Workshop paper", hint: "Short format, scoped contribution" },
  { value: "conference", label: "Conference paper", hint: "Full evaluation with baselines" },
  { value: "journal-q2", label: "Q2 journal", hint: "Broader evaluation and statistics" },
  { value: "journal-q1", label: "Q1 journal", hint: "New mechanism + extensive validation" },
];

const CONTEXTS = [
  { value: "global", label: "Global literature" },
  { value: "myanmar", label: "Myanmar context" },
];

function ChipGroup({
  options,
  value,
  onChange,
  multi,
  max,
}: {
  options: string[];
  value: string[];
  onChange: (v: string[]) => void;
  multi?: boolean;
  max?: number;
}) {
  const toggle = (o: string) => {
    if (!multi) {
      onChange([o]);
      return;
    }
    if (value.includes(o)) onChange(value.filter((v) => v !== o));
    else if (!max || value.length < max) onChange([...value, o]);
  };
  return (
    <div className="flex flex-wrap gap-1.5">
      {options.map((o) => {
        const active = value.includes(o);
        return (
          <button
            key={o}
            type="button"
            onClick={() => toggle(o)}
            className="chip"
            data-active={active}
            aria-pressed={active}
          >
            {active && <Check size={12} strokeWidth={3} />}
            {o}
          </button>
        );
      })}
    </div>
  );
}

function IdeaCard({ idea, index }: { idea: ResearchIdea; index: number }) {
  const [open, setOpen] = useState(index === 0);
  const linked = corpus.filter((c) => idea.gap.corpusIds.includes(c.id));

  const sections = [
    { key: "background", label: "Research Background", body: idea.background },
    { key: "problem", label: "Problem Statement", body: idea.problemStatement },
    { key: "motivation", label: "Research Motivation", body: idea.motivation },
    { key: "gap", label: "Potential Research Gap", body: idea.gap.statement },
    { key: "solution", label: "Proposed Solution", body: idea.solution.approach },
  ];

  return (
    <Card className="overflow-hidden">
      <div className="border-b border-[var(--border)] px-5 py-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="mb-2 flex flex-wrap items-center gap-1.5">
              <Badge tone="violet">AI hypothesis</Badge>
              <Badge tone="neutral">{idea.area}</Badge>
              <Badge tone={idea.difficulty === "phd" ? "violet" : idea.difficulty === "masters" ? "brand" : "ok"}>
                {idea.difficulty}
              </Badge>
              <span className="text-[11px] text-[var(--text-muted)]">
                {idea.feasibility.estimatedWeeks} weeks · ${idea.feasibility.estimatedCostUsd} · fit {idea.venueFit.fit}%
              </span>
            </div>
            <h3 className="text-[15px] font-semibold leading-snug tracking-[-0.01em] text-[var(--text)]">{idea.title}</h3>
          </div>
          <div className="shrink-0 text-right">
            <div className="mb-1 flex items-center justify-end gap-1.5">
              <span className="text-[10.5px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">feasibility</span>
            </div>
            <p
              className={cn(
                "text-[20px] font-semibold leading-none tabular-nums",
                idea.feasibility.score >= 80
                  ? "text-[var(--success)]"
                  : idea.feasibility.score >= 62
                    ? "text-[var(--warning)]"
                    : "text-[var(--danger)]",
              )}
            >
              {idea.feasibility.score}
            </p>
            <Progress
              value={idea.feasibility.score}
              tone={idea.feasibility.score >= 80 ? "ok" : idea.feasibility.score >= 62 ? "warn" : "violet"}
              className="mt-1.5 w-[72px]"
            />
          </div>
        </div>
      </div>

      {/* Key facts strip */}
      <div className="grid grid-cols-2 divide-x divide-[var(--border)] border-b border-[var(--border)] sm:grid-cols-4">
        {[
          { k: "Objectives", v: String(idea.objectives.length), i: ListChecks },
          { k: "Metrics", v: String(idea.metrics.length), i: Target },
          { k: "Components", v: String(idea.solution.components.length), i: Cpu },
          { k: "Risks", v: String(idea.risks.length), i: AlertTriangle },
        ].map((s) => (
          <div key={s.k} className="px-4 py-2.5">
            <div className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              <s.i size={11} />
              {s.k}
            </div>
            <p className="mt-0.5 text-[15px] font-semibold text-[var(--text)]">{s.v}</p>
          </div>
        ))}
      </div>

      {/* Expandable detail */}
      <div className="px-5 py-4">
        <button
          onClick={() => setOpen((o) => !o)}
          className="flex w-full items-center justify-between text-[12.5px] font-semibold text-[var(--text-secondary)] hover:text-[var(--text)]"
        >
          Full research specification
          <ChevronDown size={15} className={cn("transition-transform", open && "rotate-180")} />
        </button>

        {open && (
          <div className="mt-4 space-y-5 animate-fade">
            {sections.map((s) => (
              <div key={s.key}>
                <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--brand-600)] dark:text-[var(--info)]">
                  {s.label}
                </p>
                <p className="text-[13px] leading-relaxed text-[var(--text-secondary)]">{s.body}</p>
              </div>
            ))}

            <div className="grid gap-4 lg:grid-cols-2">
              <div>
                <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[var(--brand-600)] dark:text-[var(--info)]">
                  Research Objectives
                </p>
                <ol className="space-y-1.5">
                  {idea.objectives.map((o, i) => (
                    <li key={i} className="flex gap-2 text-[12.5px] leading-relaxed text-[var(--text-secondary)]">
                      <span className="mt-px grid size-4 shrink-0 place-items-center rounded-[4px] bg-[var(--info-bg)] text-[9.5px] font-bold text-[var(--info)]">
                        {i + 1}
                      </span>
                      {o}
                    </li>
                  ))}
                </ol>
              </div>
              <div>
                <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[var(--brand-600)] dark:text-[var(--info)]">
                  Research Questions
                </p>
                <ul className="space-y-1.5">
                  {idea.questions.map((q, i) => (
                    <li key={i} className="flex gap-2 text-[12.5px] leading-relaxed text-[var(--text-secondary)]">
                      <span className="mt-px grid size-4 shrink-0 place-items-center rounded-[4px] bg-[var(--violet-soft)] text-[9.5px] font-bold text-[var(--purple)]">
                        Q
                      </span>
                      {q}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div>
              <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[var(--brand-600)] dark:text-[var(--info)]">
                Expected Contributions
              </p>
              <div className="grid gap-2 sm:grid-cols-2">
                {idea.contributions.map((c) => (
                  <div key={c.kind} className="rounded-[9px] border border-[var(--border)] bg-[var(--surface-2)] p-2.5">
                    <p className="text-[12px] font-semibold text-[var(--text)]">{c.kind}</p>
                    <p className="mt-1 text-[11.5px] leading-relaxed text-[var(--text-muted)]">{c.detail}</p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[var(--brand-600)] dark:text-[var(--info)]">
                Proposed System Components
              </p>
              <ul className="grid gap-1.5 sm:grid-cols-2">
                {idea.solution.components.map((c) => (
                  <li key={c} className="flex gap-2 text-[12.5px] text-[var(--text-secondary)]">
                    <span className="mt-[7px] size-1.5 shrink-0 rounded-full bg-[var(--brand-400)]" />
                    {c}
                  </li>
                ))}
              </ul>
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <div>
                <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[var(--brand-600)] dark:text-[var(--info)]">
                  Required Tools & Technologies
                </p>
                <ul className="space-y-1.5">
                  {idea.tools.map((t) => (
                    <li key={t.name} className="flex items-start gap-2 text-[12.5px]">
                      <Wrench size={12} className="mt-1 shrink-0 text-[var(--text-muted)]" />
                      <span>
                        <span className="font-medium text-[var(--text)]">{t.name}</span>
                        <span className="text-[var(--text-muted)]"> — {t.role}</span>
                        <span className="ml-1 text-[10.5px] text-[var(--success)]">{t.cost}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[var(--brand-600)] dark:text-[var(--info)]">
                  Evaluation Metrics
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {idea.metrics.map((m) => (
                    <Badge key={m} tone="neutral">
                      {m}
                    </Badge>
                  ))}
                </div>
                <p className="mb-2 mt-4 text-[11px] font-bold uppercase tracking-wider text-[var(--brand-600)] dark:text-[var(--info)]">
                  Datasets &amp; Data Sources
                </p>
                <ul className="space-y-1">
                  {idea.datasets.map((d) => (
                    <li key={d} className="flex gap-2 text-[12px] text-[var(--text-secondary)]">
                      <BookOpen size={12} className="mt-0.5 shrink-0 text-[var(--text-muted)]" />
                      {d}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <div>
                <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[var(--brand-600)] dark:text-[var(--info)]">
                  Technical Feasibility
                </p>
                <div className="space-y-1.5">
                  {[
                    { ok: idea.feasibility.hardwareOk, l: "Hardware within your available list" },
                    { ok: idea.feasibility.skillOk, l: "Implementation language within your stack" },
                    { ok: idea.feasibility.budgetOk, l: "Cost within the stated budget" },
                    { ok: idea.feasibility.timeOk, l: "Duration sufficient for a defensible evaluation" },
                  ].map((f) => (
                    <div key={f.l} className="flex items-center gap-2 text-[12.5px]">
                      {f.ok ? (
                        <Check size={13} className="shrink-0 text-[var(--success)]" />
                      ) : (
                        <X size={13} className="shrink-0 text-[var(--warning)]" />
                      )}
                      <span className={f.ok ? "text-[var(--text-secondary)]" : "text-[var(--warning)]"}>{f.l}</span>
                    </div>
                  ))}
                </div>
                {idea.feasibility.notes.length > 0 && (
                  <ul className="mt-2.5 space-y-1">
                    {idea.feasibility.notes.map((n) => (
                      <li key={n} className="flex gap-2 text-[11.5px] leading-relaxed text-[var(--text-muted)]">
                        <CircleHelp size={12} className="mt-0.5 shrink-0" />
                        {n}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div>
                <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[var(--brand-600)] dark:text-[var(--info)]">
                  Expected Research Outcomes
                </p>
                <ul className="space-y-1.5">
                  {idea.outcomes.map((o) => (
                    <li key={o} className="flex gap-2 text-[12.5px] leading-relaxed text-[var(--text-secondary)]">
                      <span className="mt-[7px] size-1.5 shrink-0 rounded-full bg-[var(--success)]" />
                      {o}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {idea.risks.length > 0 && (
              <div>
                <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[var(--brand-600)] dark:text-[var(--info)]">
                  Challenges &amp; Risk Mitigation
                </p>
                <div className="space-y-2">
                  {idea.risks.map((r) => (
                    <div key={r.risk} className="rounded-[9px] border border-[var(--border)] p-2.5">
                      <p className="text-[12.5px] font-medium text-[var(--text)]">{r.risk}</p>
                      <p className="mt-1 flex gap-2 text-[11.5px] leading-relaxed text-[var(--text-muted)]">
                        <ArrowRight size={11} className="mt-0.5 shrink-0 text-[var(--success)]" />
                        {r.mitigation}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {idea.myanmarRelevance && (
              <InfoNote tone="brand" icon={<Target size={13} />} title="Myanmar relevance">
                {idea.myanmarRelevance}
              </InfoNote>
            )}

            <InfoNote tone="warn" icon={<ShieldAlert size={13} />} title="Ethical constraints">
              {idea.ethics}
            </InfoNote>

            {linked.length > 0 && (
              <div>
                <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[var(--brand-600)] dark:text-[var(--info)]">
                  Supporting works in the corpus ({linked.length})
                </p>
                <ul className="space-y-1.5">
                  {linked.map((p) => (
                    <li key={p.id} className="rounded-[8px] border border-[var(--border)] bg-[var(--surface-2)] p-2.5">
                      <a
                        href={p.url}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="text-[12px] font-medium text-[var(--text)] hover:text-[var(--brand-600)] hover:underline dark:hover:text-[var(--info)]"
                      >
                        {p.title}
                      </a>
                      <p className="mt-0.5 font-mono text-[10.5px] text-[var(--text-muted)]">
                        {p.authors[0]} et al. ({p.year}) · doi:{p.doi}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2 border-t border-[var(--border)] pt-4">
              <Link href="/gap-finder" className="btn btn-primary btn-sm">
                <Target size={13} /> Validate gap against literature
              </Link>
              <Link href="/methodology" className="btn btn-secondary btn-sm">
                <ListChecks size={13} /> Design methodology
              </Link>
              <Link href="/projects" className="btn btn-ghost btn-sm">
                <ArrowRight size={13} /> Save as project
              </Link>
              <span className="ml-auto text-[11px] text-[var(--text-muted)]">
                Venue fit: <span className="font-medium text-[var(--text-secondary)]">{idea.venueFit.venue}</span> ({idea.venueFit.fit}%)
              </span>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}

export function IdeaGenerator() {
  const [inputs, setInputs] = useState<IdeaInputs>({
    area: "IoT Security",
    domain: DOMAINS["IoT Security"][0],
    difficulty: "masters",
    languages: ["Python", "C/C++"],
    hardware: ["ESP32", "Laptop"],
    software: ["Docker", "Wireshark"],
    months: 6,
    budgetUsd: 150,
    venue: "conference",
    context: "global",
  });
  const [ideas, setIdeas] = useState<ResearchIdea[]>([]);
  const [generated, setGenerated] = useState(false);

  const domains = DOMAINS[inputs.area] ?? [];

  const set = <K extends keyof IdeaInputs>(k: K, v: IdeaInputs[K]) => {
    setInputs((p) => ({ ...p, [k]: v }));
    if (k === "area") setInputs((p) => ({ ...p, [k]: v, domain: DOMAINS[v as string]?.[0] ?? "" }));
  };

  const budgetTier = useMemo(() => {
    if (inputs.budgetUsd < 50) return "ultra-low";
    if (inputs.budgetUsd < 150) return "low";
    if (inputs.budgetUsd < 500) return "moderate";
    return "well-funded";
  }, [inputs.budgetUsd]);

  function generate() {
    const res = generateIdeas(inputs);
    setIdeas(res);
    setGenerated(true);
  }

  return (
    <div className="space-y-5">
      <SectionHeading
        eyebrow="Discovery Engine"
        title="Research Idea Generator"
        description="Ideas are composed from a curated problem catalogue and scored against your actual constraints — languages, hardware, budget, duration and target venue. Nothing here is generic: every proposal names the metrics it will be judged on."
        actions={
          generated && (
            <Badge tone="brand">
              {ideas.length} ideas · {ideas[0]?.feasibility.score} best feasibility
            </Badge>
          )
        }
      />

      <div className="grid gap-4 xl:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
        {/* Constraints panel */}
        <Card className="h-fit xl:sticky xl:top-[calc(var(--topbar-h)+16px)]">
          <CardHeader title="Research constraints" subtitle="Every field narrows and re-ranks the proposal set" icon={Target} />
          <div className="space-y-4 px-5 pb-5">
            <Field label="Research Area">
              <select className="select" value={inputs.area} onChange={(e) => set("area", e.target.value)}>
                {AREAS.map((a) => (
                  <option key={a}>{a}</option>
                ))}
              </select>
            </Field>

            <Field label="Research Domain">
              <select className="select" value={inputs.domain} onChange={(e) => set("domain", e.target.value)}>
                {domains.map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            </Field>

            <div>
              <span className="label">Research Difficulty</span>
              <div className="space-y-1.5">
                {DIFFICULTIES.map((d) => (
                  <button
                    key={d.value}
                    type="button"
                    onClick={() => set("difficulty", d.value)}
                    className={cn(
                      "flex w-full items-start gap-2.5 rounded-[9px] border px-3 py-2 text-left transition-colors",
                      inputs.difficulty === d.value
                        ? "border-[color-mix(in_oklab,var(--info)_45%,transparent)] bg-[var(--info-bg)]"
                        : "border-[var(--border)] hover:border-[var(--border-strong)]",
                    )}
                  >
                    <span
                      className={cn(
                        "mt-0.5 grid size-4 shrink-0 place-items-center rounded-full border",
                        inputs.difficulty === d.value ? "border-[var(--info)] bg-[var(--info)]" : "border-[var(--border-strong)]",
                      )}
                    >
                      {inputs.difficulty === d.value && <Check size={10} className="text-white" strokeWidth={3.5} />}
                    </span>
                    <span>
                      <span className="block text-[12.5px] font-medium text-[var(--text)]">{d.label}</span>
                      <span className="block text-[11px] text-[var(--text-muted)]">{d.hint}</span>
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="label">Available Programming Languages</span>
              <ChipGroup options={LANGUAGE_OPTIONS} value={inputs.languages} onChange={(v) => set("languages", v)} multi max={4} />
            </div>

            <div>
              <span className="label">Available Hardware</span>
              <ChipGroup options={HARDWARE_OPTIONS} value={inputs.hardware} onChange={(v) => set("hardware", v)} multi max={5} />
            </div>

            <div>
              <span className="label">Available Software Tools</span>
              <ChipGroup options={SOFTWARE_OPTIONS} value={inputs.software} onChange={(v) => set("software", v)} multi max={6} />
            </div>

            <Field label="Research Duration" hint={`${inputs.months} months — the engine checks this against the realistic minimum for each idea.`}>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min={2}
                  max={24}
                  step={1}
                  value={inputs.months}
                  onChange={(e) => set("months", Number(e.target.value))}
                  className="h-1.5 flex-1 cursor-pointer appearance-none rounded-full bg-[var(--surface-3)] accent-[var(--brand-600)]"
                />
                <span className="w-[62px] shrink-0 rounded-[7px] border border-[var(--border)] bg-[var(--surface-2)] px-2 py-1 text-center text-[12px] font-semibold tabular-nums text-[var(--text)]">
                  {inputs.months} mo
                </span>
              </div>
            </Field>

            <Field label="Research Budget" hint={`Tier: ${budgetTier}. The engine rejects ideas whose bill of materials exceeds this.`}>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min={0}
                  max={2000}
                  step={25}
                  value={inputs.budgetUsd}
                  onChange={(e) => set("budgetUsd", Number(e.target.value))}
                  className="h-1.5 flex-1 cursor-pointer appearance-none rounded-full bg-[var(--surface-3)] accent-[var(--brand-600)]"
                />
                <span className="w-[76px] shrink-0 rounded-[7px] border border-[var(--border)] bg-[var(--surface-2)] px-2 py-1 text-center text-[12px] font-semibold tabular-nums text-[var(--text)]">
                  ${inputs.budgetUsd}
                </span>
              </div>
            </Field>

            <div>
              <span className="label">Target Publication Level</span>
              <div className="space-y-1.5">
                {VENUES.map((v) => (
                  <button
                    key={v.value}
                    type="button"
                    onClick={() => set("venue", v.value)}
                    className={cn(
                      "flex w-full items-center gap-2.5 rounded-[9px] border px-3 py-2 text-left transition-colors",
                      inputs.venue === v.value
                        ? "border-[color-mix(in_oklab,var(--info)_45%,transparent)] bg-[var(--info-bg)]"
                        : "border-[var(--border)] hover:border-[var(--border-strong)]",
                    )}
                  >
                    <span
                      className={cn(
                        "mt-0.5 grid size-4 shrink-0 place-items-center rounded-full border",
                        inputs.venue === v.value ? "border-[var(--info)] bg-[var(--info)]" : "border-[var(--border-strong)]",
                      )}
                    >
                      {inputs.venue === v.value && <Check size={10} className="text-white" strokeWidth={3.5} />}
                    </span>
                    <span>
                      <span className="block text-[12.5px] font-medium text-[var(--text)]">{v.label}</span>
                      <span className="block text-[11px] text-[var(--text-muted)]">{v.hint}</span>
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="label">Context</span>
              <div className="flex gap-1.5">
                {CONTEXTS.map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    onClick={() => set("context", c.value)}
                    className="chip flex-1 justify-center"
                    data-active={inputs.context === c.value}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            <Button variant="primary" className="w-full" onClick={generate}>
              <Sparkles size={15} />
              {generated ? "Regenerate ideas" : "Generate research ideas"}
            </Button>

            <p className="text-[11px] leading-relaxed text-[var(--text-muted)]">
              The engine optimises for ideas that can be implemented, measured and evaluated — not for novelty-sounding
              topics. Each proposal ships with its own metric set and evaluation plan.
            </p>
          </div>
        </Card>

        {/* Results */}
        <div className="space-y-4">
          {!generated && (
            <Card>
              <EmptyState
                icon={Lightbulb}
                title="Ready to generate"
                description="Set your constraints on the left and generate. You will get up to three complete research proposals, each with objectives, research questions, a gap statement, an evaluation plan and an honest feasibility assessment."
                action={
                  <Button variant="primary" onClick={generate}>
                    <Sparkles size={15} /> Generate ideas
                  </Button>
                }
              />
            </Card>
          )}

          {generated &&
            ideas.map((idea, i) => <IdeaCard key={idea.id} idea={idea} index={i} />)}

          {generated && (
            <InfoNote tone="brand" icon={<ShieldAlert size={13} />} title="How to read these results">
              Ideas marked <span className="font-semibold">AI hypothesis</span> are syntheses produced by this platform
              from a curated problem catalogue — they are not literature and must not be cited. Every idea references
              verified corpus works with resolvable DOIs; the gap statements themselves are the platform&apos;s inference
              from those works and should be independently verified before appearing in a paper.
            </InfoNote>
          )}
        </div>
      </div>
    </div>
  );
}
