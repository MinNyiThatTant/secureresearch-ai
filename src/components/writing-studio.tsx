"use client";

import { useEffect, useMemo, useState } from "react";
import {
  PenLine,
  Download,
  FileText,
  Check,
  AlertTriangle,
  Info,
  Wand2,
  Save,
  BookMarked,
  Loader2,
  CircleCheck,
  CircleAlert,
} from "lucide-react";
import { Card, CardHeader, Badge, Button, InfoNote, SectionHeading, Field, Tabs } from "@/components/ui";
import {
  SECTIONS,
  checkIntegrity,
  scaffoldSection,
  toBibtex,
  toLatex,
  toMarkdown,
  type DraftSections,
  type RefEntry,
} from "@/lib/writing-engine";
import { download, cn, relativeDate } from "@/lib/utils";

type Project = { id: number; title: string; domain: string; problem_statement: string; objectives: string[]; gap: string };

export function PaperWritingStudio() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [projectId, setProjectId] = useState<number | "">("");
  const [sections, setSections] = useState<DraftSections>({});
  const [refs, setRefs] = useState<RefEntry[]>([]);
  const [active, setActive] = useState("abstract");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [tab, setTab] = useState<"write" | "integrity" | "export">("write");

  const loadRefs = async () => {
    const r = await fetch("/api/papers").then((x) => (x.ok ? x.json() : { papers: [] }));
    setRefs(
      (r.papers ?? []).map((p: any) => ({
        id: p.id,
        title: p.title,
        authors: p.authors,
        year: p.year,
        venue: p.venue,
        doi: p.doi,
        url: p.url,
        status: p.status,
      })),
    );
  };

  useEffect(() => {
    (async () => {
      const p = await fetch("/api/projects").then((x) => (x.ok ? x.json() : { projects: [] }));
      setProjects(p.projects ?? []);
      if (p.projects?.length) setProjectId(p.projects[0].id);
      await loadRefs();
      setLoading(false);
    })();
  }, []);

  useEffect(() => {
    if (!projectId) return;
    (async () => {
      const r = await fetch(`/api/drafts/${projectId}`);
      if (r.ok) {
        const j = await r.json();
        setSections(j.sections ?? {});
      }
    })();
  }, [projectId]);

  const project = projects.find((p) => p.id === projectId);

  const hasExperiments = useMemo(async () => false, []);
  const [expCount, setExpCount] = useState(0);
  useEffect(() => {
    if (!projectId) return;
    fetch(`/api/experiments?projectId=${projectId}`)
      .then((r) => (r.ok ? r.json() : { experiments: [] }))
      .then((j) => setExpCount((j.experiments ?? []).length));
  }, [projectId]);

  const issues = useMemo(() => checkIntegrity(sections, refs, expCount > 0), [sections, refs, expCount]);

  const wordCount = useMemo(
    () => Object.entries(sections).reduce((a, [k, v]) => (k === "references" ? a : a + ((v ?? "").trim().match(/\S+/g)?.length ?? 0)), 0),
    [sections],
  );

  async function save(silent = false) {
    if (!projectId) return;
    setSaving(true);
    const r = await fetch(`/api/drafts/${projectId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sections, silent }),
    });
    if (r.ok) setSavedAt(new Date().toISOString());
    setSaving(false);
  }

  function scaffold() {
    if (!project) return;
    const key = active as Parameters<typeof scaffoldSection>[0];
    const gen = scaffoldSection(key, {
      title: project.title,
      problem: project.problem_statement,
      objectives: project.objectives ?? [],
      metrics: ["the primary metric", "response time", "resource cost"],
      refs,
    });
    setSections((s) => ({ ...s, [key]: gen }));
  }

  const exportMarkdown = () =>
    download(`${(project?.title ?? "paper").slice(0, 40).toLowerCase().replace(/[^a-z0-9]+/g, "-")}.md`, toMarkdown(project?.title ?? "Paper", sections, refs), "text/markdown");

  const exportLatex = () =>
    download(
      `${(project?.title ?? "paper").slice(0, 40).toLowerCase().replace(/[^a-z0-9]+/g, "-")}.tex`,
      toLatex(project?.title ?? "Paper", sections, refs),
      "application/x-tex",
    );

  const exportBib = () => download("references.bib", toBibtex(refs), "application/x-bibtex");

  const exportDocx = () => {
    const md = toMarkdown(project?.title ?? "Paper", sections, refs);
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${project?.title ?? "Paper"}</title>
<style>body{font-family:"Times New Roman",serif;font-size:12pt;line-height:1.6;margin:1in}h1{font-size:16pt}h2{font-size:13pt;margin-top:1.2em}p{text-align:justify}</style>
</head><body>${md
      .split("\n")
      .map((l) => {
        if (l.startsWith("### ")) return `<h3>${l.slice(4)}</h3>`;
        if (l.startsWith("## ")) return `<h2>${l.slice(3)}</h2>`;
        if (l.startsWith("# ")) return `<h1>${l.slice(2)}</h1>`;
        if (!l.trim()) return "";
        return `<p>${l
          .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
          .replace(/\*(.+?)\*/g, "<i>$1</i>")}</p>`;
      })
      .join("\n")}</body></html>`;
    download(
      `${(project?.title ?? "paper").slice(0, 40).toLowerCase().replace(/[^a-z0-9]+/g, "-")}.doc`,
      html,
      "application/msword",
    );
  };

  const exportPdf = () => {
    const md = toMarkdown(project?.title ?? "Paper", sections, refs);
    window.open("", "_blank");
    const w = window as unknown as { document: Document };
    w.document.write(`<html><head><title>${project?.title ?? "Paper"}</title><style>
body{font-family:"Times New Roman",serif;font-size:12pt;line-height:1.65;margin:1in;color:#000}
h1{font-size:17pt;text-align:center}h2{font-size:13pt;margin-top:1.3em}p{text-align:justify}
@media print{body{margin:0.75in}}</style></head><body>${md
      .split("\n")
      .map((l) => {
        if (l.startsWith("### ")) return `<h3>${l.slice(4)}</h3>`;
        if (l.startsWith("## ")) return `<h2>${l.slice(3)}</h2>`;
        if (l.startsWith("# ")) return `<h1>${l.slice(2)}</h1>`;
        if (!l.trim()) return "";
        return `<p>${l.replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\*(.+?)\*/g, "<i>$1</i>")}</p>`;
      })
      .join("\n")}</body></html>`);
    w.document.close();
    setTimeout(() => w.document.execCommand("print"), 400);
  };

  if (loading) {
    return (
      <div className="grid place-items-center py-24">
        <Loader2 size={20} className="animate-spin text-[var(--text-muted)]" />
      </div>
    );
  }

  const activeSection = SECTIONS.find((s) => s.key === active)!;

  return (
    <div className="space-y-5">
      <SectionHeading
        eyebrow="Academic Writing"
        title="Paper Writing Studio"
        description="A structured workspace with the fourteen sections a security paper needs, an integrity checker that verifies every citation resolves and every claim is hedged appropriately, and export to LaTeX, Word, PDF and BibTeX."
        actions={
          <div className="flex items-center gap-2">
            {savedAt && <span className="text-[11.5px] text-[var(--text-muted)]">Saved {relativeDate(savedAt)}</span>}
            <Button variant="secondary" onClick={() => save()} disabled={saving}>
              {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />} Save
            </Button>
          </div>
        }
      />

      <Card>
        <div className="flex flex-wrap items-center gap-4 px-5 py-3.5">
          <Field label="Paper" className="min-w-[280px] flex-1">
            <select
              className="select"
              value={projectId}
              onChange={(e) => setProjectId(e.target.value ? Number(e.target.value) : "")}
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </select>
          </Field>
          <div className="flex items-end gap-4 pb-1">
            <div>
              <p className="text-[10.5px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">Words</p>
              <p className="text-[18px] font-semibold leading-tight text-[var(--text)]">{wordCount}</p>
            </div>
            <div>
              <p className="text-[10.5px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">Sections</p>
              <p className="text-[18px] font-semibold leading-tight text-[var(--text)]">
                {SECTIONS.filter((s) => sections[s.key]?.trim()).length}/{SECTIONS.length}
              </p>
            </div>
            <div>
              <p className="text-[10.5px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">References</p>
              <p className="text-[18px] font-semibold leading-tight text-[var(--text)]">{refs.length}</p>
            </div>
            <div>
              <p className="text-[10.5px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">Issues</p>
              <p
                className={cn(
                  "text-[18px] font-semibold leading-tight",
                  issues.filter((i) => i.severity === "error").length
                    ? "text-[var(--danger)]"
                    : issues.length
                      ? "text-[var(--warning)]"
                      : "text-[var(--success)]",
                )}
              >
                {issues.length}
              </p>
            </div>
          </div>
        </div>
      </Card>

      <Tabs
        value={tab}
        onChange={setTab}
        tabs={[
          { value: "write", label: "Write" },
          { value: "integrity", label: "Integrity check", count: issues.length },
          { value: "export", label: "Export" },
        ]}
      />

      {tab === "write" && (
        <div className="grid gap-4 xl:grid-cols-[240px_minmax(0,1fr)]">
          <Card className="h-fit xl:sticky xl:top-[calc(var(--topbar-h)+16px)]">
            <div className="p-2">
              {SECTIONS.map((s) => {
                const filled = !!sections[s.key]?.trim();
                const words = (sections[s.key] ?? "").trim().match(/\S+/g)?.length ?? 0;
                return (
                  <button
                    key={s.key}
                    onClick={() => setActive(s.key)}
                    className={cn(
                      "flex w-full items-center gap-2 rounded-[8px] px-2.5 py-2 text-left transition-colors",
                      active === s.key ? "bg-[var(--info-bg)] text-[var(--info)]" : "text-[var(--text-secondary)] hover:bg-[var(--surface-3)]",
                    )}
                  >
                    <span
                      className={cn(
                        "grid size-4 shrink-0 place-items-center rounded-full border text-[9px]",
                        filled
                          ? "border-[var(--success)] bg-[var(--success)] text-white"
                          : "border-[var(--border-strong)]",
                      )}
                    >
                      {filled && <Check size={9} strokeWidth={3.5} />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[12px] font-medium">{s.title}</span>
                      {s.words > 0 && (
                        <span className="block text-[10px] text-[var(--text-muted)]">
                          {words} / ~{s.words}
                        </span>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </Card>

          <Card>
            <CardHeader
              title={activeSection.title}
              subtitle={activeSection.hint}
              icon={PenLine}
              action={
                <Button size="sm" variant="secondary" onClick={scaffold}>
                  <Wand2 size={12} /> Scaffold
                </Button>
              }
            />
            <div className="px-5 pb-5">
              <textarea
                className="textarea min-h-[380px] font-serif text-[14.5px] leading-[1.75]"
                value={sections[active] ?? ""}
                onChange={(e) => setSections((s) => ({ ...s, [active]: e.target.value }))}
                placeholder={`Write the ${activeSection.title.toLowerCase()} section…`}
                style={{ fontFamily: "var(--font-serif)" }}
              />
              <div className="mt-3 flex flex-wrap items-center gap-3 text-[11.5px] text-[var(--text-muted)]">
                <span>{(sections[active] ?? "").trim().match(/\S+/g)?.length ?? 0} words</span>
                {activeSection.words > 0 && (
                  <span>target ~{activeSection.words}</span>
                )}
                <span className="ml-auto">
                  Auto-save: press Save, or use the button above.
                </span>
              </div>
            </div>
          </Card>
        </div>
      )}

      {tab === "integrity" && (
        <div className="space-y-3">
          <InfoNote tone="brand" icon={<Info size={13} />} title="What this checker verifies">
            It resolves every citation marker against your References Manager, warns when a Results section exists without
            recorded experiments, flags unhedged claim language, and checks abstract length. It cannot verify that a cited
            work says what you claim it says — only you can, by reading it.
          </InfoNote>

          {!issues.length ? (
            <Card>
              <div className="flex flex-col items-center gap-3 px-6 py-12 text-center">
                <span className="grid size-11 place-items-center rounded-xl bg-[var(--success-bg)] text-[var(--success)]">
                  <CircleCheck size={20} />
                </span>
                <div>
                  <p className="text-[14px] font-semibold text-[var(--text)]">No integrity issues detected</p>
                  <p className="mx-auto mt-1 max-w-md text-[12.5px] leading-relaxed text-[var(--text-muted)]">
                    Every citation marker resolves, the results section matches your recorded experiments, and no
                    overclaiming language was found. This is a structural check, not a peer review.
                  </p>
                </div>
              </div>
            </Card>
          ) : (
            issues.map((i, idx) => (
              <Card key={idx}>
                <div className="flex items-start gap-3 px-5 py-4">
                  <span
                    className={cn(
                      "mt-0.5 grid size-6 shrink-0 place-items-center rounded-[7px]",
                      i.severity === "error"
                        ? "bg-[var(--danger-bg)] text-[var(--danger)]"
                        : i.severity === "warn"
                          ? "bg-[var(--warning-bg)] text-[var(--warning)]"
                          : "bg-[var(--info-bg)] text-[var(--info)]",
                    )}
                  >
                    {i.severity === "error" ? <CircleAlert size={13} /> : i.severity === "warn" ? <AlertTriangle size={13} /> : <Info size={13} />}
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone={i.severity === "error" ? "bad" : i.severity === "warn" ? "warn" : "brand"}>{i.severity}</Badge>
                      <span className="text-[12px] font-semibold text-[var(--text)]">{i.section}</span>
                    </div>
                    <p className="mt-1.5 text-[12.5px] leading-relaxed text-[var(--text-secondary)]">{i.message}</p>
                    <p className="mt-1.5 text-[12px] leading-relaxed text-[var(--text-muted)]">
                      <span className="font-semibold text-[var(--text-secondary)]">Fix: </span>
                      {i.fix}
                    </p>
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>
      )}

      {tab === "export" && (
        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader title="Export formats" subtitle="All exports are generated from the current draft" icon={FileText} />
            <div className="grid gap-2.5 px-5 pb-5 sm:grid-cols-2">
              {[
                { t: "LaTeX (IEEEtran)", d: "Ready to compile with a two-column IEEE conference template.", i: FileText, fn: exportLatex, mime: "text/x-tex" },
                { t: "Word document", d: "Opens in Word, Google Docs or LibreOffice with headings preserved.", i: FileText, fn: exportDocx, mime: "msword" },
                { t: "PDF (print)", d: "Opens the print dialog — choose “Save as PDF” as the destination.", i: FileText, fn: exportPdf, mime: "pdf" },
                { t: "Markdown", d: "Plain structured text for version control, Overleaf or Pandoc.", i: FileText, fn: exportMarkdown, mime: "markdown" },
                { t: "BibTeX library", d: `${refs.length} references in a .bib file for LaTeX or Zotero.`, i: BookMarked, fn: exportBib, mime: "bibtex" },
              ].map((f) => (
                <button
                  key={f.t}
                  onClick={f.fn}
                  className="group flex flex-col items-start gap-1.5 rounded-[10px] border border-[var(--border)] bg-[var(--surface-2)] p-3 text-left transition-all hover:border-[var(--brand-300)] hover:shadow-[var(--shadow-sm)]"
                >
                  <div className="flex w-full items-center justify-between">
                    <f.i size={15} className="text-[var(--brand-600)] dark:text-[var(--info)]" />
                    <Download size={13} className="text-[var(--text-muted)] transition-colors group-hover:text-[var(--text)]" />
                  </div>
                  <p className="text-[12.5px] font-semibold text-[var(--text)]">{f.t}</p>
                  <p className="text-[11px] leading-relaxed text-[var(--text-muted)]">{f.d}</p>
                </button>
              ))}
            </div>
          </Card>

          <div className="space-y-4">
            <Card>
              <CardHeader title="References in this paper" icon={BookMarked} />
              <ul className="divide-y divide-[var(--border)] border-t border-[var(--border)]">
                {refs.slice(0, 6).map((r, i) => (
                  <li key={r.id} className="px-5 py-2.5">
                    <p className="text-[11.5px] leading-relaxed text-[var(--text-secondary)]">
                      <span className="font-semibold text-[var(--text)]">[{i + 1}]</span> {r.title}
                    </p>
                    <p className="mt-0.5 font-mono text-[10px] text-[var(--text-muted)]">
                      {r.authors.split(",")[0]} et al. · {r.year} · doi:{r.doi}
                    </p>
                  </li>
                ))}
                {!refs.length && (
                  <li className="px-5 py-8 text-center text-[12px] text-[var(--text-muted)]">
                    No references yet — add verified works in the References Manager.
                  </li>
                )}
              </ul>
            </Card>

            <InfoNote tone="warn" icon={<AlertTriangle size={13} />} title="Before you submit">
              Confirm every citation against the source. Check that the venue format matches the target template. Confirm
              that your ethics approval and any dataset licences permit publication of the results. This platform
              generates structure and formatting; it cannot review your argument.
            </InfoNote>
          </div>
        </div>
      )}
    </div>
  );
}
