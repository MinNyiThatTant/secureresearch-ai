"use client";

import { useEffect, useMemo, useState } from "react";
import {
  BookMarked,
  Plus,
  Trash2,
  Download,
  Copy,
  Check,
  Search,
  ArrowUpRight,
  Loader2,
  AlertTriangle,
  ExternalLink,
} from "lucide-react";
import { Card, CardHeader, Badge, Button, InfoNote, SectionHeading, Field, Tabs, EmptyState } from "@/components/ui";
import { corpus } from "@/lib/corpus";
import { apaRef, bibtexKey, ieeeRef, toBibtex, type RefEntry } from "@/lib/writing-engine";
import { download, cn } from "@/lib/utils";

const STATUSES = ["to-read", "reading", "included", "excluded"];

const STATUS_TONE: Record<string, string> = {
  "to-read": "neutral",
  reading: "brand",
  included: "ok",
  excluded: "bad",
};

export function ReferencesManager() {
  const [papers, setPapers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [tab, setTab] = useState<"library" | "corpus" | "export">("library");
  const [copied, setCopied] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [form, setForm] = useState({ title: "", authors: "", year: "", venue: "", doi: "", url: "" });

  const load = async () => {
    const r = await fetch("/api/papers").then((x) => (x.ok ? x.json() : { papers: [] }));
    setPapers(r.papers ?? []);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(
    () =>
      papers.filter((p) => {
        if (statusFilter !== "all" && p.status !== statusFilter) return false;
        if (!q) return true;
        const hay = `${p.title} ${p.authors} ${p.venue} ${p.doi}`.toLowerCase();
        return q.toLowerCase().split(/\s+/).every((w) => hay.includes(w));
      }),
    [papers, q, statusFilter],
  );

  const entries: RefEntry[] = useMemo(
    () =>
      papers.map((p) => ({
        id: p.id,
        title: p.title,
        authors: p.authors,
        year: p.year,
        venue: p.venue,
        doi: p.doi,
        url: p.url,
        status: p.status,
      })),
    [papers],
  );

  async function addManual() {
    setBusy(true);
    setMsg("");
    try {
      const r = await fetch("/api/papers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, year: form.year ? Number(form.year) : null }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) setMsg(j.error ?? "Could not add this reference.");
      else {
        setForm({ title: "", authors: "", year: "", venue: "", doi: "", url: "" });
        await load();
        setMsg("Reference added.");
      }
    } finally {
      setBusy(false);
    }
  }

  async function addCorpus(p: (typeof corpus)[number]) {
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
          verified: 1,
          source: p.source,
          status: "to-read",
        }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) setMsg(j.error ?? "Could not add this reference.");
      else {
        await load();
        setMsg(`Added “${p.title.slice(0, 44)}…” to the library.`);
      }
    } finally {
      setBusy(false);
    }
  }

  async function setStatus(id: number, status: string) {
    setPapers((p) => p.map((x) => (x.id === id ? { ...x, status } : x)));
    await fetch("/api/papers", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
  }

  async function remove(id: number) {
    await fetch(`/api/papers?id=${id}`, { method: "DELETE" });
    setPapers((p) => p.filter((x) => x.id !== id));
  }

  const copy = (text: string, key: string) => {
    navigator.clipboard?.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(null), 1400);
  };

  const inLibrary = new Set(papers.map((p) => p.corpus_id));

  return (
    <div className="space-y-5">
      <SectionHeading
        eyebrow="Citation Management"
        title="References Manager"
        description="Every entry carries a resolvable DOI where one exists. Export IEEE, APA or BibTeX. The manager never fabricates a reference — a paper that is not in the corpus must be added by hand with its real metadata."
        actions={
          <Button
            variant="secondary"
            onClick={() => download("references.bib", toBibtex(entries), "application/x-bibtex")}
            disabled={!entries.length}
          >
            <Download size={14} /> Export BibTeX
          </Button>
        }
      />

      {msg && (
        <InfoNote tone={msg.includes("Added") || msg === "Reference added." ? "ok" : "warn"} icon={msg.includes("Added") ? <Check size={13} /> : <AlertTriangle size={13} />}>
          {msg}
        </InfoNote>
      )}

      <Tabs
        value={tab}
        onChange={setTab}
        tabs={[
          { value: "library", label: "My library", count: papers.length },
          { value: "corpus", label: "Verified corpus", count: corpus.length },
          { value: "export", label: "Export & formats" },
        ]}
      />

      {tab === "library" && (
        <div className="space-y-4">
          <Card>
            <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                <input
                  className="input pl-9"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search title, author, venue or DOI…"
                />
              </div>
              <div className="flex gap-1.5 overflow-x-auto scroll-thin">
                {["all", ...STATUSES].map((s) => (
                  <button key={s} className="chip shrink-0" data-active={statusFilter === s} onClick={() => setStatusFilter(s)}>
                    {s === "all" ? "All" : s}
                  </button>
                ))}
              </div>
            </div>
          </Card>

          {loading ? (
            <Card>
              <div className="p-10 text-center">
                <Loader2 size={18} className="animate-spin text-[var(--text-muted)]" />
              </div>
            </Card>
          ) : !filtered.length ? (
            <Card>
              <EmptyState
                icon={BookMarked}
                title="No references here"
                description="Add works from the verified corpus tab, or enter one manually with its real DOI."
                action={
                  <Button variant="secondary" onClick={() => setTab("corpus")}>
                    Browse the corpus
                  </Button>
                }
              />
            </Card>
          ) : (
            <div className="space-y-2.5">
              {filtered.map((p, i) => (
                <Card key={p.id}>
                  <div className="px-5 py-3.5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0 flex-1">
                        <p className="text-[13.5px] font-semibold leading-snug text-[var(--text)]">{p.title}</p>
                        <p className="mt-1 text-[11.5px] text-[var(--text-secondary)]">{p.authors}</p>
                        <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                          {p.venue} · {p.year}
                          {p.source && ` · source: ${p.source}`}
                        </p>
                        {p.doi && (
                          <a
                            href={p.url || `https://doi.org/${p.doi}`}
                            target="_blank"
                            rel="noreferrer noopener"
                            className="mt-1 inline-flex items-center gap-1 font-mono text-[10.5px] text-[var(--brand-600)] hover:underline dark:text-[var(--info)]"
                          >
                            doi:{p.doi} <ArrowUpRight size={10} />
                          </a>
                        )}
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-2">
                        <select
                          className="select h-8 w-[112px] text-[12px]"
                          value={p.status}
                          onChange={(e) => setStatus(p.id, e.target.value)}
                          aria-label="Reference status"
                        >
                          {STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                        <div className="flex gap-1">
                          <button
                            onClick={() => copy(ieeeRef(entries[i], i + 1), `ieee-${p.id}`)}
                            className="rounded-[6px] border border-[var(--border)] px-2 py-1 text-[10.5px] font-medium text-[var(--text-secondary)] hover:bg-[var(--surface-3)]"
                          >
                            {copied === `ieee-${p.id}` ? <Check size={10} /> : "IEEE"}
                          </button>
                          <button
                            onClick={() => copy(apaRef(entries[i]), `apa-${p.id}`)}
                            className="rounded-[6px] border border-[var(--border)] px-2 py-1 text-[10.5px] font-medium text-[var(--text-secondary)] hover:bg-[var(--surface-3)]"
                          >
                            {copied === `apa-${p.id}` ? <Check size={10} /> : "APA"}
                          </button>
                          <button
                            onClick={() => remove(p.id)}
                            className="grid size-[26px] place-items-center rounded-[6px] text-[var(--text-muted)] hover:bg-[var(--danger-bg)] hover:text-[var(--danger)]"
                            aria-label="Remove reference"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}

          <Card>
            <CardHeader title="Add a reference manually" subtitle="Only for works outside the curated corpus — use real metadata" icon={Plus} />
            <div className="grid gap-3 px-5 pb-5 sm:grid-cols-2 lg:grid-cols-3">
              <Field label="Title" className="sm:col-span-2 lg:col-span-3">
                <input className="input" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
              </Field>
              <Field label="Authors" className="sm:col-span-2 lg:col-span-3">
                <input
                  className="input"
                  value={form.authors}
                  onChange={(e) => setForm((f) => ({ ...f, authors: e.target.value }))}
                  placeholder="Surname, Initials; Surname, Initials"
                />
              </Field>
              <Field label="Year">
                <input className="input" value={form.year} onChange={(e) => setForm((f) => ({ ...f, year: e.target.value }))} />
              </Field>
              <Field label="Journal / Conference">
                <input className="input" value={form.venue} onChange={(e) => setForm((f) => ({ ...f, venue: e.target.value }))} />
              </Field>
              <Field label="DOI" hint="Optional but strongly recommended">
                <input className="input" value={form.doi} onChange={(e) => setForm((f) => ({ ...f, doi: e.target.value }))} placeholder="10.1109/…" />
              </Field>
              <div className="sm:col-span-2 lg:col-span-3">
                <Button variant="primary" onClick={addManual} disabled={busy || !form.title}>
                  {busy ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />} Add reference
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}

      {tab === "corpus" && (
        <div className="space-y-2.5">
          <InfoNote tone="brand" icon={<ExternalLink size={13} />}>
            Every entry here has a DOI that resolves at doi.org. Click through to verify the metadata against the publisher
            record before citing it — this platform&apos;s structured fields are its own paraphrase of the published work.
          </InfoNote>
          {corpus.map((p) => {
            const added = inLibrary.has(p.id);
            return (
              <Card key={p.id}>
                <div className="flex items-start justify-between gap-4 px-5 py-3.5">
                  <div className="min-w-0 flex-1">
                    <div className="mb-1 flex flex-wrap gap-1.5">
                      {p.areas.map((a) => (
                        <Badge key={a} tone="neutral">
                          {a}
                        </Badge>
                      ))}
                      <Badge tone="ok">verified DOI</Badge>
                    </div>
                    <p className="text-[13.5px] font-semibold leading-snug text-[var(--text)]">{p.title}</p>
                    <p className="mt-1 text-[11.5px] text-[var(--text-secondary)]">{p.authors.join(", ")}</p>
                    <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                      {p.venue} · {p.year} · {p.source}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-2">
                    <a
                      href={p.url}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="inline-flex items-center gap-1 font-mono text-[10.5px] text-[var(--brand-600)] hover:underline dark:text-[var(--info)]"
                    >
                      doi:{p.doi.slice(0, 20)}… <ArrowUpRight size={10} />
                    </a>
                    <Button size="sm" variant={added ? "ghost" : "secondary"} onClick={() => addCorpus(p)} disabled={busy || added}>
                      {added ? <Check size={12} /> : <Plus size={12} />}
                      {added ? "In library" : "Add"}
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {tab === "export" && (
        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader title="IEEE numbered format" subtitle="For conference and journal submissions" icon={BookMarked} />
            <ul className="max-h-[420px] space-y-2 overflow-y-auto px-5 pb-5 scroll-thin">
              {entries.map((r, i) => (
                <li key={r.id} className="flex items-start gap-2">
                  <p className="flex-1 text-[11.5px] leading-relaxed text-[var(--text-secondary)]">{ieeeRef(r, i + 1)}</p>
                  <button
                    onClick={() => copy(ieeeRef(r, i + 1), `e${r.id}`)}
                    className="shrink-0 text-[var(--text-muted)] hover:text-[var(--text)]"
                    aria-label="Copy IEEE citation"
                  >
                    {copied === `e${r.id}` ? <Check size={12} className="text-[var(--success)]" /> : <Copy size={12} />}
                  </button>
                </li>
              ))}
              {!entries.length && <li className="text-[12px] text-[var(--text-muted)]">No references in the library.</li>}
            </ul>
          </Card>

          <Card>
            <CardHeader title="APA 7th edition" subtitle="For journal and thesis submissions" icon={BookMarked} />
            <ul className="max-h-[420px] space-y-2 overflow-y-auto px-5 pb-5 scroll-thin">
              {entries.map((r) => (
                <li key={r.id} className="flex items-start gap-2">
                  <p className="flex-1 text-[11.5px] leading-relaxed text-[var(--text-secondary)]">{apaRef(r)}</p>
                  <button
                    onClick={() => copy(apaRef(r), `a${r.id}`)}
                    className="shrink-0 text-[var(--text-muted)] hover:text-[var(--text)]"
                    aria-label="Copy APA citation"
                  >
                    {copied === `a${r.id}` ? <Check size={12} className="text-[var(--success)]" /> : <Copy size={12} />}
                  </button>
                </li>
              ))}
              {!entries.length && <li className="text-[12px] text-[var(--text-muted)]">No references in the library.</li>}
            </ul>
          </Card>

          <Card className="lg:col-span-2">
            <CardHeader
              title="BibTeX"
              subtitle="Citation keys are generated from first author, year and a title keyword"
              icon={BookMarked}
              action={
                <Button size="sm" variant="secondary" onClick={() => download("references.bib", toBibtex(entries), "application/x-bibtex")}>
                  <Download size={12} /> Download .bib
                </Button>
              }
            />
            <pre className="max-h-[320px] overflow-auto border-t border-[var(--border)] bg-[var(--surface-2)] p-4 font-mono text-[11.5px] leading-relaxed text-[var(--text-secondary)] scroll-thin">
              {entries.length ? toBibtex(entries) : "// No references in the library yet."}
            </pre>
            {entries.length > 0 && (
              <div className="border-t border-[var(--border)] px-5 py-3">
                <p className="mb-1.5 text-[10.5px] font-bold uppercase tracking-wider text-[var(--text-muted)]">Citation keys</p>
                <div className="flex flex-wrap gap-1.5">
                  {entries.map((r) => (
                    <code key={r.id} className="rounded-[5px] bg-[var(--surface-3)] px-1.5 py-0.5 font-mono text-[10.5px] text-[var(--text-secondary)]">
                      {bibtexKey(r)}
                    </code>
                  ))}
                </div>
              </div>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}
