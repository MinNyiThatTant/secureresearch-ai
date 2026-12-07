"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  Filter,
  ArrowUpRight,
  BookMarked,
  Plus,
  Check,
  Library,
  Table2,
  Quote,
  Cpu,
  FlaskConical,
  AlertTriangle,
  Sparkles,
} from "lucide-react";
import { Card, CardHeader, Badge, Button, Tabs, InfoNote, EmptyState, Field, SectionHeading } from "@/components/ui";
import { corpus, type CorpusPaper } from "@/lib/corpus";
import { rankPapers, buildMatrix } from "@/lib/gap-engine";
import { cn } from "@/lib/utils";

const AREA_FILTERS = [
  "all",
  "IoT Security",
  "Intrusion Detection",
  "Authentication",
  "Cryptography",
  "Phishing",
  "Network Security",
  "Payment Security",
  "Adversarial ML",
  "Usable Security",
  "Biometrics",
];

export function RelatedWorkExplorer() {
  const [q, setQ] = useState("");
  const [area, setArea] = useState("all");
  const [view, setView] = useState<"cards" | "matrix">("cards");
  const [openId, setOpenId] = useState<string | null>(corpus[0]?.id ?? null);
  const [added, setAdded] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  const ranked = useMemo(() => rankPapers(q, area, 20), [q, area]);
  const matrix = useMemo(() => buildMatrix(ranked.slice(0, 6).map((r) => r.paper)), [ranked]);

  async function addToLibrary(p: CorpusPaper) {
    setBusy(true);
    setMsg("");
    try {
      const r = await fetch("/api/papers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          corpus_id: p.id,
          title: p.title,
          authors: p.authors.join(", "),
          year: p.year,
          venue: p.venue,
          doi: p.doi,
          url: p.url,
          abstract: p.abstract,
          tags: p.areas,
          status: "to-read",
          verified: 1,
          source: p.source,
        }),
      });
      if (r.status === 401) {
        setMsg("Sign in to save references to your library.");
      } else if (r.ok) {
        setAdded((s) => new Set(s).add(p.id));
        setMsg(`Added “${p.title.slice(0, 44)}…” to your References Manager.`);
      } else {
        const j = await r.json().catch(() => ({}));
        setMsg(j.error ?? "Could not add this reference.");
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <SectionHeading
        eyebrow="Verified Evidence"
        title="Related Work Explorer"
        description={`A curated corpus of ${corpus.length} peer-reviewed works, each carrying a resolvable DOI. Structured extractions — objective, methodology, results, limitations and gaps — are hand-annotated from the published record so you can compare studies rather than skim abstracts.`}
        actions={
          <Badge tone="ok" dot>
            {corpus.filter((p) => p.doi).length} DOI-verified
          </Badge>
        }
      />

      <InfoNote tone="warn" icon={<AlertTriangle size={13} />} title="Citation integrity">
        This platform never generates titles, authors, DOIs or venues. Every record below corresponds to a real publication
        whose DOI resolves. The structured fields are this platform&apos;s own paraphrase of the published work — read the
        source before relying on any single characterisation.
      </InfoNote>

      <Card>
        <div className="flex flex-col gap-3 p-4 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search by title, method, technique or author…"
              className="input pl-9"
              aria-label="Search the corpus"
            />
          </div>
          <div className="flex items-center gap-2 overflow-x-auto scroll-thin">
            <Filter size={14} className="shrink-0 text-[var(--text-muted)]" />
            {AREA_FILTERS.filter((a) => a === "all" || corpus.some((p) => p.areas.includes(a))).map((a) => (
              <button key={a} className="chip shrink-0" data-active={area === a} onClick={() => setArea(a)}>
                {a === "all" ? "All areas" : a}
              </button>
            ))}
          </div>
        </div>
      </Card>

      <div className="flex items-center justify-between gap-3">
        <p className="text-[12px] text-[var(--text-muted)]">
          {ranked.length} work{ranked.length === 1 ? "" : "s"} matched
          {q && (
            <>
              {" "}
              for <span className="font-medium text-[var(--text-secondary)]">“{q}”</span>
            </>
          )}
        </p>
        <Tabs
          value={view}
          onChange={setView}
          tabs={[
            { value: "cards", label: "Card view" },
            { value: "matrix", label: "Comparison matrix" },
          ]}
        />
      </div>

      {msg && (
        <InfoNote tone={msg.startsWith("Added") ? "ok" : "warn"} icon={msg.startsWith("Added") ? <Check size={13} /> : <AlertTriangle size={13} />}>
          {msg}{" "}
          {msg.startsWith("Added") && (
            <Link href="/references" className="font-semibold underline">
              Open References Manager
            </Link>
          )}
        </InfoNote>
      )}

      {view === "cards" && (
        <div className="space-y-3">
          {ranked.map((r) => {
            const p = r.paper;
            const open = openId === p.id;
            const isAdded = added.has(p.id);
            return (
              <Card key={p.id}>
                <div className="px-5 py-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
                        {p.areas.map((a) => (
                          <Badge key={a} tone="neutral">
                            {a}
                          </Badge>
                        ))}
                        <Badge tone="brand">{p.source}</Badge>
                        <span className="text-[11px] text-[var(--text-muted)]">{p.citations} citations</span>
                      </div>
                      <h3 className="text-[14.5px] font-semibold leading-snug text-[var(--text)]">{p.title}</h3>
                      <p className="mt-1 text-[12px] text-[var(--text-secondary)]">{p.authors.join(", ")}</p>
                      <p className="mt-0.5 text-[11.5px] text-[var(--text-muted)]">
                        {p.venue} · {p.year}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-2">
                      <a
                        href={p.url}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="inline-flex items-center gap-1 font-mono text-[10.5px] text-[var(--brand-600)] hover:underline dark:text-[var(--info)]"
                      >
                        doi:{p.doi} <ArrowUpRight size={10} />
                      </a>
                      <Button
                        size="sm"
                        variant={isAdded ? "ghost" : "secondary"}
                        onClick={() => addToLibrary(p)}
                        disabled={busy || isAdded}
                      >
                        {isAdded ? <Check size={12} /> : <Plus size={12} />}
                        {isAdded ? "In library" : "Add"}
                      </Button>
                    </div>
                  </div>

                  <p className="mt-3 text-[12.5px] leading-relaxed text-[var(--text-secondary)]">{p.abstract}</p>

                  <button
                    onClick={() => setOpenId(open ? null : p.id)}
                    className="mt-3 text-[11.5px] font-semibold text-[var(--brand-600)] hover:underline dark:text-[var(--info)]"
                  >
                    {open ? "Hide structured extraction" : "Show structured extraction"}
                  </button>

                  {open && (
                    <div className="mt-3 grid animate-fade gap-3 md:grid-cols-2">
                      {[
                        { i: Quote, l: "Research Objectives", v: p.objective },
                        { i: FlaskConical, l: "Proposed Methodology", v: p.method },
                        { i: Check, l: "Experimental Results", v: p.results },
                        { i: AlertTriangle, l: "Limitations", v: p.limitations },
                      ].map((f) => (
                        <div key={f.l} className="rounded-[9px] border border-[var(--border)] bg-[var(--surface-2)] p-3">
                          <p className="mb-1.5 flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                            <f.i size={11} />
                            {f.l}
                          </p>
                          <p className="text-[12px] leading-relaxed text-[var(--text-secondary)]">{f.v}</p>
                        </div>
                      ))}
                      <div className="rounded-[9px] border border-[color-mix(in_oklab,var(--warning)_30%,transparent)] bg-[var(--warning-bg)] p-3 md:col-span-2">
                        <p className="mb-1.5 flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wider text-[var(--warning)]">
                          <Sparkles size={11} />
                          Identified research gaps
                        </p>
                        <ul className="space-y-1">
                          {p.gaps.map((g) => (
                            <li key={g} className="flex gap-2 text-[12px] leading-relaxed text-[var(--text-secondary)]">
                              <span className="mt-[7px] size-1.5 shrink-0 rounded-full bg-[var(--warning)]" />
                              {g}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="rounded-[9px] border border-[var(--border)] p-3 md:col-span-2">
                        <p className="mb-1.5 flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                          <Cpu size={11} />
                          Technologies used
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {p.tech.map((t) => (
                            <Badge key={t} tone="neutral">
                              {t}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </Card>
            );
          })}
          {!ranked.length && (
            <Card>
              <EmptyState
                icon={Library}
                title="No works matched"
                description="Try broader terms, or clear the area filter. This corpus is deliberately small and high-quality — it is not a substitute for a systematic search in Google Scholar, Semantic Scholar or Crossref."
                action={
                  <Button
                    onClick={() => {
                      setQ("");
                      setArea("all");
                    }}
                  >
                    Reset filters
                  </Button>
                }
              />
            </Card>
          )}
        </div>
      )}

      {view === "matrix" && (
        <Card className="overflow-hidden">
          <CardHeader
            title="Comparison matrix"
            subtitle={`Structured side-by-side of the top ${matrix.length} retrieved works`}
            icon={Table2}
            action={
              <Button size="sm" variant="secondary">
                <ArrowUpRight size={12} /> Export CSV
              </Button>
            }
          />
          <div className="overflow-x-auto border-t border-[var(--border)]">
            <table className="w-full min-w-[1100px] text-left">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--surface-2)]">
                  {["Paper", "Objective", "Methodology", "Technologies", "Results", "Limitations", "Gaps"].map((h) => (
                    <th
                      key={h}
                      className="px-3 py-2.5 text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {matrix.map((m) => (
                  <tr key={m.id} className="align-top hover:bg-[var(--surface-2)]">
                    <td className="max-w-[230px] px-3 py-3">
                      <a
                        href={m.url}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="text-[12px] font-semibold leading-snug text-[var(--text)] hover:text-[var(--brand-600)] hover:underline dark:hover:text-[var(--info)]"
                      >
                        {m.title}
                      </a>
                      <p className="mt-1 text-[10.5px] text-[var(--text-muted)]">
                        {m.authors.split(",")[0]} et al. · {m.year}
                      </p>
                      <p className="mt-0.5 font-mono text-[9.5px] text-[var(--text-muted)]">{m.doi}</p>
                    </td>
                    <td className="max-w-[210px] px-3 py-3 text-[11.5px] leading-relaxed text-[var(--text-secondary)]">{m.objective}</td>
                    <td className="max-w-[230px] px-3 py-3 text-[11.5px] leading-relaxed text-[var(--text-secondary)]">{m.method}</td>
                    <td className="max-w-[150px] px-3 py-3 text-[11.5px] text-[var(--text-secondary)]">{m.tech}</td>
                    <td className="max-w-[210px] px-3 py-3 text-[11.5px] leading-relaxed text-[var(--text-secondary)]">{m.results}</td>
                    <td className="max-w-[210px] px-3 py-3 text-[11.5px] leading-relaxed text-[var(--text-secondary)]">{m.limitations}</td>
                    <td className="max-w-[220px] px-3 py-3 text-[11.5px] leading-relaxed text-[var(--text-secondary)]">{m.gaps}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { i: BookMarked, t: "Add to your library", s: "Pull any verified work straight into the References Manager for BibTeX export." },
          { i: Table2, t: "Compare systematically", s: "The matrix surfaces which methods, metrics and baselines each study actually used." },
          { i: Sparkles, t: "Feed the Gap Finder", s: "Carry your reading into a gap analysis that cites what you retrieved." },
        ].map((f) => (
          <Card key={f.t} className="p-4">
            <span className="mb-2 grid size-8 place-items-center rounded-[8px] bg-[var(--info-bg)] text-[var(--info)]">
              <f.i size={15} />
            </span>
            <p className="text-[12.5px] font-semibold text-[var(--text)]">{f.t}</p>
            <p className="mt-1 text-[11.5px] leading-relaxed text-[var(--text-muted)]">{f.s}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
