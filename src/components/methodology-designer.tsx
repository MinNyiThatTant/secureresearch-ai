"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Network,
  Workflow,
  Code2,
  Sigma,
  Database,
  Monitor,
  ListOrdered,
  FlaskConical,
  BarChart3,
  Copy,
  Check,
  Download,
  ShieldAlert,
  ArrowRight,
  GitBranch,
} from "lucide-react";
import { Card, CardHeader, Badge, Button, InfoNote, SectionHeading, Field, Tabs } from "@/components/ui";
import { designMethodology, type ContributionKind } from "@/lib/method-engine";
import { download, cn } from "@/lib/utils";

const KINDS: ContributionKind[] = [
  "New Authentication Mechanism",
  "Improved Security Architecture",
  "Lightweight Cryptographic Method",
  "Improved Vulnerability Detection",
  "Novel Detection Algorithm",
  "Performance Optimization",
  "Security Evaluation Framework",
  "New Dataset or Benchmark",
  "Comparative Experimental Study",
  "Context-Aware Security Model",
];

function MermaidBlock({ code, id }: { code: string; id: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="overflow-hidden rounded-[10px] border border-[var(--border)]">
      <div className="flex items-center justify-between border-b border-[var(--border)] bg-[var(--surface-2)] px-3 py-2">
        <span className="flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
          <GitBranch size={11} />
          {id}
        </span>
        <button
          onClick={() => {
            navigator.clipboard?.writeText(code);
            setCopied(true);
            setTimeout(() => setCopied(false), 1600);
          }}
          className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--text-muted)] hover:text-[var(--text)]"
        >
          {copied ? <Check size={11} className="text-[var(--success)]" /> : <Copy size={11} />}
          {copied ? "Copied" : "Copy Mermaid"}
        </button>
      </div>
      <pre className="overflow-x-auto bg-[var(--surface)] p-3 font-mono text-[11px] leading-relaxed text-[var(--text-secondary)] scroll-thin">
        {code}
      </pre>
    </div>
  );
}

export function MethodologyDesigner() {
  const [title, setTitle] = useState("Loss-Tolerant Session Resumption for LoRaWAN Class-A Devices");
  const [kind, setKind] = useState<ContributionKind>("New Authentication Mechanism");
  const [area, setArea] = useState("IoT Security");
  const [months, setMonths] = useState(6);
  const [threatModel, setThreatModel] = useState(
    "Passive network attacker with full read access to the radio channel; active attacker able to replay and modify frames but unable to compromise the device secret or the server key store.",
  );
  const [hardware, setHardware] = useState(["ESP32", "LoRa module (SX1276)", "INA219"]);
  const [languages, setLanguages] = useState(["C/C++", "Python"]);
  const [tab, setTab] = useState<"design" | "architecture" | "algorithm" | "evaluation" | "plan">("design");

  const plan = useMemo(
    () => designMethodology({ title, kind, area, months, hardware, languages, threatModel }),
    [title, kind, area, months, hardware, languages, threatModel],
  );

  return (
    <div className="space-y-5">
      <SectionHeading
        eyebrow="Methodology Designer"
        title="Methodology Designer"
        description="Produces a complete research design: validity threats, system architecture, algorithm with complexity, mathematical formulation, data collection, testing pyramid, metric rationale, statistical tests and a week-by-week plan with acceptance criteria."
        actions={
          <Button
            variant="secondary"
            onClick={() =>
              download(
                `${title.slice(0, 40).toLowerCase().replace(/[^a-z0-9]+/g, "-")}-methodology.md`,
                `# Methodology — ${title}\n\n## Design\n${plan.design.type}\n${plan.design.rationale}\n\n## Architecture\n\`\`\`mermaid\n${plan.architecture.mermaid}\n\`\`\`\n\n## Flow\n\`\`\`mermaid\n${plan.flow.mermaid}\n\`\`\`\n\n## Algorithm\n${plan.algorithm.name}\n\n${plan.algorithm.pseudocode.join("\n")}\n\nComplexity: ${plan.algorithm.complexity}\n\n## Mathematics\n${plan.math.map((m) => `### ${m.name}\n${m.formula}\n${m.explanation}`).join("\n\n")}\n\n## Testing\n${plan.testing.map((t) => `- **${t.level}** — ${t.procedure} (pass: ${t.pass})`).join("\n")}\n\n## Metrics\n${plan.metrics.map((m) => `- **${m.metric}** — ${m.why} (target: ${m.target})`).join("\n")}\n\n## Statistics\n${plan.statistics.map((s) => `- **${s.test}** — ${s.use}; assumption: ${s.assumption}`).join("\n")}\n\n## Work plan\n${plan.implementationSteps.map((s) => `- ${s.week}: ${s.step} → ${s.output} (accept: ${s.acceptance})`).join("\n")}`,
                "text/markdown",
              )
            }
          >
            <Download size={14} /> Export methodology
          </Button>
        }
      />

      <Card>
        <div className="grid gap-4 p-5 lg:grid-cols-4">
          <Field label="Research title" className="lg:col-span-2">
            <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} />
          </Field>
          <Field label="Contribution type">
            <select className="select" value={kind} onChange={(e) => setKind(e.target.value as ContributionKind)}>
              {KINDS.map((k) => (
                <option key={k}>{k}</option>
              ))}
            </select>
          </Field>
          <Field label="Research area">
            <input className="input" value={area} onChange={(e) => setArea(e.target.value)} />
          </Field>
          <Field label="Duration (months)">
            <input
              type="number"
              min={2}
              max={36}
              className="input"
              value={months}
              onChange={(e) => setMonths(Number(e.target.value))}
            />
          </Field>
          <Field label="Hardware" className="lg:col-span-2">
            <input
              className="input"
              value={hardware.join(", ")}
              onChange={(e) => setHardware(e.target.value.split(",").map((s) => s.trim()).filter(Boolean))}
            />
          </Field>
          <Field label="Languages" className="lg:col-span-2">
            <input
              className="input"
              value={languages.join(", ")}
              onChange={(e) => setLanguages(e.target.value.split(",").map((s) => s.trim()).filter(Boolean))}
            />
          </Field>
          <Field label="Threat model" className="lg:col-span-4">
            <textarea className="textarea min-h-[70px]" value={threatModel} onChange={(e) => setThreatModel(e.target.value)} />
          </Field>
        </div>
      </Card>

      <Tabs
        value={tab}
        onChange={setTab}
        tabs={[
          { value: "design", label: "Research design" },
          { value: "architecture", label: "Architecture & flow" },
          { value: "algorithm", label: "Algorithm & maths" },
          { value: "evaluation", label: "Testing & metrics" },
          { value: "plan", label: "Work plan" },
        ]}
      />

      {tab === "design" && (
        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader title="Research design" icon={Workflow} />
            <div className="px-5 pb-5">
              <Badge tone="brand" className="mb-2.5">
                {plan.design.type}
              </Badge>
              <p className="text-[13px] leading-relaxed text-[var(--text-secondary)]">{plan.design.rationale}</p>
            </div>
          </Card>
          <Card>
            <CardHeader title="Threats to validity" subtitle="Written before interpreting any result" icon={ShieldAlert} />
            <ul className="divide-y divide-[var(--border)] border-t border-[var(--border)]">
              {plan.design.validityThreats.map((t) => (
                <li key={t.threat} className="px-5 py-3">
                  <p className="text-[12.5px] font-medium text-[var(--text)]">{t.threat}</p>
                  <p className="mt-1 text-[11.5px] leading-relaxed text-[var(--text-secondary)]">{t.mitigation}</p>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      )}

      {tab === "architecture" && (
        <div className="space-y-4">
          <Card>
            <CardHeader
              title="System architecture"
              subtitle="Component responsibilities and the information flow between them"
              icon={Network}
            />
            <div className="px-5 pb-5">
              <MermaidBlock code={plan.architecture.mermaid} id="architecture" />
              <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {plan.architecture.nodes.map((n) => (
                  <div key={n.id} className="rounded-[9px] border border-[var(--border)] bg-[var(--surface-2)] p-2.5">
                    <p className="text-[12px] font-semibold text-[var(--text)]">{n.label.replace(/\n/g, " ")}</p>
                    <p className="mt-0.5 text-[10.5px] uppercase tracking-wider text-[var(--text-muted)]">{n.group}</p>
                  </div>
                ))}
              </div>
            </div>
          </Card>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader title="Experimental workflow" icon={Workflow} />
              <div className="px-5 pb-5">
                <MermaidBlock code={plan.flow.mermaid} id="flow" />
              </div>
            </Card>
            <Card>
              <CardHeader title="Sequence — instrumented run" icon={Code2} />
              <div className="px-5 pb-5">
                <MermaidBlock code={plan.sequence} id="sequence" />
              </div>
            </Card>
          </div>
        </div>
      )}

      {tab === "algorithm" && (
        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader title={plan.algorithm.name} icon={Code2} />
            <div className="px-5 pb-5">
              <pre className="overflow-x-auto rounded-[9px] border border-[var(--border)] bg-[var(--surface-2)] p-3.5 font-mono text-[11.5px] leading-relaxed text-[var(--text-secondary)] scroll-thin">
                {plan.algorithm.pseudocode.join("\n")}
              </pre>
              <p className="mt-3 text-[12px] leading-relaxed text-[var(--text-secondary)]">
                <span className="font-semibold text-[var(--text)]">Complexity. </span>
                {plan.algorithm.complexity}
              </p>
            </div>
          </Card>
          <Card>
            <CardHeader title="Mathematical formulation" icon={Sigma} />
            <div className="space-y-3 px-5 pb-5">
              {plan.math.map((m) => (
                <div key={m.name} className="rounded-[9px] border border-[var(--border)] bg-[var(--surface-2)] p-3">
                  <p className="text-[12px] font-semibold text-[var(--text)]">{m.name}</p>
                  <p className="my-2 rounded-[7px] bg-[var(--surface)] px-3 py-2 font-mono text-[12px] text-[var(--brand-600)] dark:text-[var(--info)]">
                    {m.formula}
                  </p>
                  <p className="text-[11.5px] leading-relaxed text-[var(--text-secondary)]">{m.explanation}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {tab === "evaluation" && (
        <div className="space-y-4">
          <Card>
            <CardHeader title="Testing pyramid" subtitle="Each level has an explicit pass criterion" icon={FlaskConical} />
            <div className="divide-y divide-[var(--border)] border-t border-[var(--border)]">
              {plan.testing.map((t) => (
                <div key={t.level} className="grid gap-2 px-5 py-3 md:grid-cols-[110px_1fr_1fr] md:items-start">
                  <Badge tone="brand" className="w-fit">
                    {t.level}
                  </Badge>
                  <p className="text-[12.5px] leading-relaxed text-[var(--text-secondary)]">{t.procedure}</p>
                  <p className="text-[12px] leading-relaxed text-[var(--success)]">Pass: {t.pass}</p>
                </div>
              ))}
            </div>
          </Card>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader title="Evaluation metrics" subtitle="Selected for the research problem, not applied wholesale" icon={BarChart3} />
              <ul className="divide-y divide-[var(--border)] border-t border-[var(--border)]">
                {plan.metrics.map((m) => (
                  <li key={m.metric} className="px-5 py-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[12.5px] font-semibold text-[var(--text)]">{m.metric}</p>
                      <Badge tone="neutral">{m.target}</Badge>
                    </div>
                    <p className="mt-1 text-[11.5px] leading-relaxed text-[var(--text-muted)]">{m.why}</p>
                  </li>
                ))}
              </ul>
            </Card>
            <Card>
              <CardHeader title="Statistical analysis plan" icon={Sigma} />
              <ul className="divide-y divide-[var(--border)] border-t border-[var(--border)]">
                {plan.statistics.map((s) => (
                  <li key={s.test} className="px-5 py-3">
                    <p className="text-[12.5px] font-semibold text-[var(--text)]">{s.test}</p>
                    <p className="mt-1 text-[11.5px] text-[var(--text-secondary)]">{s.use}</p>
                    <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">Assumption: {s.assumption}</p>
                  </li>
                ))}
              </ul>
            </Card>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader title="Data collection" icon={Database} />
              <ul className="space-y-2.5 px-5 pb-5">
                {plan.dataCollection.map((d) => (
                  <li key={d.source} className="rounded-[9px] border border-[var(--border)] bg-[var(--surface-2)] p-3">
                    <p className="text-[12px] font-semibold text-[var(--text)]">{d.source}</p>
                    <p className="mt-1 text-[11.5px] leading-relaxed text-[var(--text-secondary)]">{d.method}</p>
                    <p className="mt-1 text-[11px] text-[var(--text-muted)]">Volume: {d.volume}</p>
                    <p className="mt-1 text-[11px] text-[var(--warning)]">Ethics: {d.ethics}</p>
                  </li>
                ))}
              </ul>
            </Card>
            <Card>
              <CardHeader title="Experimental environment" icon={Monitor} />
              <ul className="space-y-1.5 px-5 pb-5">
                {plan.environment.map((e) => (
                  <li key={e} className="flex gap-2 text-[12.5px] text-[var(--text-secondary)]">
                    <span className="mt-[7px] size-1.5 shrink-0 rounded-full bg-[var(--brand-400)]" />
                    {e}
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        </div>
      )}

      {tab === "plan" && (
        <Card>
          <CardHeader
            title="Implementation plan"
            subtitle={`${months} months · each phase has a deliverable and an acceptance criterion`}
            icon={ListOrdered}
          />
          <div className="overflow-x-auto border-t border-[var(--border)]">
            <table className="w-full min-w-[760px] text-left">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--surface-2)]">
                  {["Window", "Step", "Output", "Acceptance criterion"].map((h) => (
                    <th key={h} className="px-4 py-2.5 text-[10.5px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {plan.implementationSteps.map((s) => (
                  <tr key={s.week} className="align-top hover:bg-[var(--surface-2)]">
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-[11.5px] font-semibold text-[var(--brand-600)] dark:text-[var(--info)]">
                      {s.week}
                    </td>
                    <td className="px-4 py-3 text-[12.5px] font-medium text-[var(--text)]">{s.step}</td>
                    <td className="px-4 py-3 text-[12px] leading-relaxed text-[var(--text-secondary)]">{s.output}</td>
                    <td className="px-4 py-3 text-[12px] leading-relaxed text-[var(--success)]">{s.acceptance}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex flex-wrap gap-2 border-t border-[var(--border)] px-5 py-4">
            <Link href="/implementation" className="btn btn-primary btn-sm">
              <ArrowRight size={12} /> Go to Implementation Lab
            </Link>
            <Link href="/experiments" className="btn btn-secondary btn-sm">
              <FlaskConical size={12} /> Record experiment runs
            </Link>
          </div>
        </Card>
      )}
    </div>
  );
}
