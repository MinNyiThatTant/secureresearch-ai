"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  Target,
  ShieldCheck,
  ShieldAlert,
  Table2,
  Layers,
  Lightbulb,
  ArrowRight,
  Check,
  X,
  Scale,
  Info,
  ClipboardCheck,
  TrendingUp,
} from "lucide-react";
import { Card, CardHeader, Badge, Button, InfoNote, SectionHeading, Tabs, Progress, EmptyState } from "@/components/ui";
import { corpus } from "@/lib/corpus";
import { analyseCoverage, buildMatrix, deriveGaps, rankPapers, validateNovelty } from "@/lib/gap-engine";
import { cn } from "@/lib/utils";

const COVERAGE_TONE: Record<string, "ok" | "warn" | "bad"> = {
  "well-covered": "ok",
  partial: "warn",
  absent: "bad",
};

const GAP_TONE: Record<string, string> = {
  empirical: "brand",
  methodological: "violet",
  contextual: "warn",
  evaluative: "ok",
};

export function GapFinder() {
  const [problem, setProblem] = useState(
    "LoRaWAN Class-A authentication under downlink loss in rural deployments: energy cost and re-join behaviour",
  );
  const [noveltyClaim, setNoveltyClaim] = useState(
    "An uplink-carried resumption ticket for LoRaWAN Class-A devices that removes server-initiated downlinks, validated with measured energy-per-session under 0–30% injected loss.",
  );
  const [result, setResult] = useState<{
    papers: typeof corpus;
    matrix: ReturnType<typeof buildMatrix>;
    coverage: ReturnType<typeof analyseCoverage>;
    gaps: ReturnType<typeof deriveGaps>;
    novelty: ReturnType<typeof validateNovelty>;
  } | null>(null);
  const [tab, setTab] = useState<"gaps" | "matrix" | "coverage" | "novelty">("gaps");

  const preview = useMemo(() => rankPapers(problem, "all", 6).map((r) => r.paper), [problem]);

  function analyse() {
    const papers = rankPapers(problem, "all", 8).map((r) => r.paper);
    setResult({
      papers,
      matrix: buildMatrix(papers.slice(0, 6)),
      coverage: analyseCoverage(papers),
      gaps: deriveGaps(papers),
      novelty: validateNovelty(noveltyClaim, papers),
    });
    setTab("gaps");
  }

  return (
    <div className="space-y-5">
      <SectionHeading
        eyebrow="Evidence-Based Discovery"
        title="Research Gap Finder"
        description="Enter the problem you want to investigate. The engine retrieves the nearest verified works, extracts what each one actually did, and derives the specific gaps they leave open — with the supporting papers named for every claim."
        actions={
          result && (
            <Badge tone="brand">
              {result.papers.length} works analysed · {result.gaps.length} gaps found
            </Badge>
          )
        }
      />

      <Card>
        <div className="space-y-4 p-5">
          <div>
            <label className="label" htmlFor="problem">
              Problem statement or research question
            </label>
            <textarea
              id="problem"
              className="textarea min-h-[84px]"
              value={problem}
              onChange={(e) => setProblem(e.target.value)}
              placeholder="e.g. Continuous authentication on shared low-end devices without per-user hardware tokens…"
            />
            <p className="mt-1.5 text-[11.5px] text-[var(--text-muted)]">
              Use the terminology a paper would use — keyword overlap drives retrieval quality.
            </p>
          </div>

          <div>
            <label className="label" htmlFor="claim">
              Your proposed contribution (for novelty validation)
            </label>
            <textarea
              id="claim"
              className="textarea min-h-[72px]"
              value={noveltyClaim}
              onChange={(e) => setNoveltyClaim(e.target.value)}
              placeholder="State what is new in one sentence, naming the mechanism rather than the result."
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button variant="primary" onClick={analyse}>
              <Target size={15} /> Analyse gaps
            </Button>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] text-[var(--text-muted)]">
                Retrieval preview:{" "}
                {preview.length ? (
                  <>
                    {preview.slice(0, 3).map((p) => (
                      <span key={p.id} className="mr-2 font-medium text-[var(--text-secondary)]">
                        {p.venue.split(",")[0]} ({p.year})
                      </span>
                    ))}
                    {preview.length > 3 && `+${preview.length - 3} more`}
                  </>
                ) : (
                  "no match — broaden the wording"
                )}
              </p>
            </div>
          </div>
        </div>
      </Card>

      {!result && (
        <Card>
          <EmptyState
            icon={Target}
            title="No analysis yet"
            description="The Gap Finder answers four questions: what has already been researched, which methods were proposed, what problems remain unsolved, what limitations exist, and what new contribution could be developed — each answer tied to the specific works that support it."
          />
        </Card>
      )}

      {result && (
        <>
          <Tabs
            value={tab}
            onChange={setTab}
            tabs={[
              { value: "gaps", label: "Gap analysis", count: result.gaps.length },
              { value: "coverage", label: "Coverage map" },
              { value: "matrix", label: "Comparison matrix" },
              { value: "novelty", label: "Novelty validation" },
            ]}
          />

          {tab === "gaps" && (
            <div className="space-y-3">
              <Card>
                <CardHeader
                  title="What the retrieved literature establishes"
                  subtitle="Answers grounded in the works retrieved for this problem"
                  icon={Lightbulb}
                />
                <div className="grid gap-3 px-5 pb-5 md:grid-cols-3">
                  {[
                    { t: "Already researched", s: result.papers.slice(0, 3).map((p) => p.objective.slice(0, 120)).join(" "), i: Check },
                    { t: "Methods proposed", s: [...new Set(result.papers.flatMap((p) => p.tech))].slice(0, 7).join(", "), i: Layers },
                    { t: "Still unsolved", s: result.gaps[0]?.statement ?? "Insufficient evidence retrieved — broaden the search.", i: ShieldAlert },
                  ].map((b) => (
                    <div key={b.t} className="rounded-[10px] border border-[var(--border)] bg-[var(--surface-2)] p-3.5">
                      <p className="mb-1.5 flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                        <b.i size={11} />
                        {b.t}
                      </p>
                      <p className="text-[12px] leading-relaxed text-[var(--text-secondary)]">{b.s}</p>
                    </div>
                  ))}
                </div>
              </Card>

              {result.gaps.map((g) => (
                <Card key={g.id}>
                  <div className="px-5 py-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
                          <Badge tone={GAP_TONE[g.type] ?? "neutral"}>{g.type}</Badge>
                          <Badge tone="neutral">novelty risk: {g.noveltyRisk}</Badge>
                          <span className="text-[11px] text-[var(--text-muted)]">{g.supportingPapers.length} supporting works</span>
                        </div>
                        <p className="text-[13.5px] font-semibold leading-snug text-[var(--text)]">{g.statement}</p>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">confidence</p>
                        <p className="text-[19px] font-semibold leading-tight tabular-nums text-[var(--text)]">{g.confidence}%</p>
                        <Progress
                          value={g.confidence}
                          tone={g.confidence >= 70 ? "ok" : g.confidence >= 55 ? "warn" : "violet"}
                          className="mt-1 w-[70px]"
                        />
                      </div>
                    </div>

                    <div className="mt-3 grid gap-3 md:grid-cols-2">
                      <div className="rounded-[9px] border border-[var(--border)] bg-[var(--surface-2)] p-3">
                        <p className="mb-1 text-[10.5px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                          What is missing
                        </p>
                        <p className="text-[12px] leading-relaxed text-[var(--text-secondary)]">{g.whatIsMissing}</p>
                      </div>
                      <div className="rounded-[9px] border border-[color-mix(in_oklab,var(--success)_30%,transparent)] bg-[var(--success-bg)] p-3">
                        <p className="mb-1 text-[10.5px] font-bold uppercase tracking-wider text-[var(--success)]">
                          How to close it
                        </p>
                        <p className="text-[12px] leading-relaxed text-[var(--text-secondary)]">{g.howToClose}</p>
                      </div>
                    </div>

                    {g.supportingPapers.length > 0 && (
                      <div className="mt-3">
                        <p className="mb-1.5 text-[10.5px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                          Evidence
                        </p>
                        <ul className="flex flex-wrap gap-1.5">
                          {g.supportingPapers.map((pid) => {
                            const p = corpus.find((x) => x.id === pid);
                            if (!p) return null;
                            return (
                              <li key={pid}>
                                <a
                                  href={p.url}
                                  target="_blank"
                                  rel="noreferrer noopener"
                                  className="inline-flex items-center gap-1 rounded-[6px] border border-[var(--border)] bg-[var(--surface)] px-2 py-1 text-[11px] text-[var(--text-secondary)] hover:border-[var(--brand-300)] hover:text-[var(--text)]"
                                >
                                  <Search size={10} />
                                  {p.authors[0].split(" ").pop()} {p.year}
                                </a>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    )}
                  </div>
                </Card>
              ))}

              <div className="flex flex-wrap gap-2">
                <Link href="/contribution" className="btn btn-primary btn-sm">
                  <ClipboardCheck size={13} /> Develop a contribution
                </Link>
                <Link href="/methodology" className="btn btn-secondary btn-sm">
                  <Scale size={13} /> Design the study
                </Link>
              </div>
            </div>
          )}

          {tab === "coverage" && (
            <Card>
              <CardHeader
                title="Coverage map"
                subtitle="Which methodological aspects the retrieved literature actually addresses"
                icon={Layers}
              />
              <div className="divide-y divide-[var(--border)] border-t border-[var(--border)]">
                {result.coverage.map((c) => (
                  <div key={c.aspect} className="flex flex-col gap-2 px-5 py-3 sm:flex-row sm:items-center">
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-medium text-[var(--text)]">{c.aspect}</p>
                      <p className="mt-0.5 text-[11.5px] text-[var(--text-muted)]">{c.note}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <Badge tone={COVERAGE_TONE[c.coverage]}>
                        {c.coverage === "well-covered"
                          ? "well covered"
                          : c.coverage === "partial"
                            ? "partially covered"
                            : "absent"}
                      </Badge>
                      <span className="w-[70px] text-right text-[11px] text-[var(--text-muted)]">
                        {c.addressedBy.length}/{result.papers.length}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="border-t border-[var(--border)] px-5 py-3">
                <InfoNote tone="brand" icon={<Info size={13} />}>
                  Aspects marked <span className="font-semibold">absent</span> across the retrieved works are where a
                  measurement contribution is most likely to be publishable — the field has tried, but never measured.
                </InfoNote>
              </div>
            </Card>
          )}

          {tab === "matrix" && (
            <Card className="overflow-hidden">
              <CardHeader title="Comparison matrix" subtitle="Extracted fields from the retrieved works" icon={Table2} />
              <div className="overflow-x-auto border-t border-[var(--border)]">
                <table className="w-full min-w-[1000px] text-left">
                  <thead>
                    <tr className="border-b border-[var(--border)] bg-[var(--surface-2)]">
                      {["Paper", "Objective", "Methodology", "Results", "Limitations"].map((h) => (
                        <th key={h} className="px-3 py-2.5 text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border)]">
                    {result.matrix.map((m) => (
                      <tr key={m.id} className="align-top hover:bg-[var(--surface-2)]">
                        <td className="max-w-[220px] px-3 py-3">
                          <a
                            href={m.url}
                            target="_blank"
                            rel="noreferrer noopener"
                            className="text-[12px] font-semibold leading-snug text-[var(--text)] hover:text-[var(--brand-600)] hover:underline dark:hover:text-[var(--info)]"
                          >
                            {m.title}
                          </a>
                          <p className="mt-1 font-mono text-[9.5px] text-[var(--text-muted)]">{m.doi}</p>
                        </td>
                        <td className="max-w-[200px] px-3 py-3 text-[11.5px] leading-relaxed text-[var(--text-secondary)]">{m.objective}</td>
                        <td className="max-w-[220px] px-3 py-3 text-[11.5px] leading-relaxed text-[var(--text-secondary)]">{m.method}</td>
                        <td className="max-w-[200px] px-3 py-3 text-[11.5px] leading-relaxed text-[var(--text-secondary)]">{m.results}</td>
                        <td className="max-w-[200px] px-3 py-3 text-[11.5px] leading-relaxed text-[var(--text-secondary)]">{m.limitations}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}

          {tab === "novelty" && (
            <div className="space-y-3">
              <Card>
                <CardHeader
                  title="Contribution validation"
                  subtitle="Does the retrieved literature support your novelty claim?"
                  icon={ShieldCheck}
                  action={
                    <Badge
                      tone={
                        result.novelty.verdict === "supported"
                          ? "ok"
                          : result.novelty.verdict === "partially-supported"
                            ? "warn"
                            : "bad"
                      }
                    >
                      {result.novelty.verdict.replace(/-/g, " ")}
                    </Badge>
                  }
                />
                <div className="px-5 pb-5">
                  <div className="mb-4 flex items-center gap-4 rounded-[10px] border border-[var(--border)] bg-[var(--surface-2)] p-3.5">
                    <div className="shrink-0 text-center">
                      <p className="text-[30px] font-semibold leading-none tabular-nums text-[var(--text)]">
                        {result.novelty.score}
                      </p>
                      <p className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                        evidence score
                      </p>
                    </div>
                    <Progress
                      value={result.novelty.score}
                      tone={result.novelty.score >= 70 ? "ok" : result.novelty.score >= 50 ? "warn" : "violet"}
                      className="flex-1"
                    />
                  </div>

                  <ul className="space-y-1.5">
                    {result.novelty.rationale.map((r, i) => (
                      <li key={i} className="flex gap-2 text-[12.5px] leading-relaxed text-[var(--text-secondary)]">
                        <span
                          className={cn(
                            "mt-px grid size-4 shrink-0 place-items-center rounded-[4px]",
                            i === result.novelty.rationale.length - 1
                              ? "bg-[var(--surface-3)] text-[var(--text-muted)]"
                              : "bg-[var(--info-bg)] text-[var(--info)]",
                          )}
                        >
                          {i === result.novelty.rationale.length - 1 ? <Info size={10} /> : <Check size={10} strokeWidth={3} />}
                        </span>
                        {r}
                      </li>
                    ))}
                  </ul>
                </div>
              </Card>

              {result.novelty.collidingPapers.length > 0 && (
                <Card>
                  <CardHeader
                    title="Potentially colliding works"
                    subtitle="Retrieved works sharing significant terminology with your claim"
                    icon={ShieldAlert}
                  />
                  <div className="divide-y divide-[var(--border)] border-t border-[var(--border)]">
                    {result.novelty.collidingPapers.map((c) => (
                      <div key={c.id} className="px-5 py-3">
                        <p className="text-[12.5px] font-semibold text-[var(--text)]">{c.title}</p>
                        <p className="mt-1 text-[11.5px] leading-relaxed text-[var(--text-secondary)]">{c.why}</p>
                      </div>
                    ))}
                  </div>
                </Card>
              )}

              <Card>
                <CardHeader title="Required evidence before you can claim novelty" icon={ClipboardCheck} />
                <ul className="space-y-1.5 px-5 pb-5">
                  {result.novelty.requiredEvidence.map((e, i) => (
                    <li key={i} className="flex gap-2 text-[12.5px] leading-relaxed text-[var(--text-secondary)]">
                      <ArrowRight size={13} className="mt-0.5 shrink-0 text-[var(--brand-500)]" />
                      {e}
                    </li>
                  ))}
                </ul>
              </Card>

              <InfoNote tone="warn" icon={<ShieldAlert size={13} />} title="Conservative by design">
                This validator refuses to certify novelty from thin evidence. A score of{" "}
                <span className="font-semibold">unsupported</span> does not mean your idea is wrong — it means the
                retrieved corpus does not yet contain the works you need to read. Treat it as a reading list, not a verdict.
              </InfoNote>
            </div>
          )}
        </>
      )}
    </div>
  );
}
