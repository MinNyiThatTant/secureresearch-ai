"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  FolderKanban,
  Plus,
  Trash2,
  Save,
  Loader2,
  Check,
  ArrowRight,
  Target,
  FlaskConical,
  FileText,
  BookMarked,
  ListOrdered,
  CalendarClock,
  ChevronRight,
  CircleDot,
  Layers,
} from "lucide-react";
import { Card, CardHeader, Badge, Button, InfoNote, SectionHeading, Field, Progress, Tabs, EmptyState } from "@/components/ui";
import { cn, STAGE_LABEL, STAGE_ORDER, STAGE_INDEX, relativeDate, difficultyTone } from "@/lib/utils";

type Project = {
  id: number;
  title: string;
  domain: string;
  area: string;
  problem_statement: string;
  objectives: string[];
  questions: string[];
  gap: string;
  contribution: string;
  methodology: string;
  progress: number;
  stage: string;
  status: string;
  target_venue: string;
  deadline: string | null;
  created_at: string;
  updated_at: string;
};

export function ProjectsList() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ title: "", domain: "Network Security", area: "", problem_statement: "", target_venue: "", deadline: "" });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [filter, setFilter] = useState("all");

  const load = async () => {
    const r = await fetch("/api/projects").then((x) => (x.ok ? x.json() : { projects: [] }));
    setProjects(r.projects ?? []);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(
    () => (filter === "all" ? projects : projects.filter((p) => p.stage === filter)),
    [projects, filter],
  );

  async function create() {
    setBusy(true);
    setMsg("");
    try {
      const r = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) setMsg(j.error ?? "Could not create the project.");
      else {
        setForm({ title: "", domain: "Network Security", area: "", problem_statement: "", target_venue: "", deadline: "" });
        setCreating(false);
        await load();
        setMsg("Project created.");
      }
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: number, title: string) {
    if (!confirm(`Delete “${title}”? This also removes its drafts, tasks and experiment runs.`)) return;
    await fetch(`/api/projects/${id}`, { method: "DELETE" });
    await load();
  }

  return (
    <div className="space-y-5">
      <SectionHeading
        eyebrow="Project Management"
        title="My Research Projects"
        description="Each project carries its own problem statement, objectives, research questions, gap, contribution and methodology — so the argument stays traceable from idea to paper."
        actions={
          <Button variant="primary" onClick={() => setCreating((c) => !c)}>
            <Plus size={14} /> New project
          </Button>
        }
      />

      {msg && (
        <InfoNote tone={msg === "Project created." ? "ok" : "warn"} icon={<Check size={13} />}>
          {msg}
        </InfoNote>
      )}

      {creating && (
        <Card>
          <CardHeader title="Create a research project" subtitle="Start with the problem — everything else can be refined later" icon={FolderKanban} />
          <div className="grid gap-3 px-5 pb-5 sm:grid-cols-2">
            <Field label="Research title" className="sm:col-span-2">
              <input
                className="input"
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                placeholder="Loss-tolerant authentication for rural LPWA deployments"
              />
            </Field>
            <Field label="Domain">
              <select className="select" value={form.domain} onChange={(e) => setForm((f) => ({ ...f, domain: e.target.value }))}>
                {["Network Security", "IoT Security", "Intrusion Detection", "Authentication", "Cryptography", "Phishing", "Payment Security", "Usable Security"].map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            </Field>
            <Field label="Target venue">
              <input
                className="input"
                value={form.target_venue}
                onChange={(e) => setForm((f) => ({ ...f, target_venue: e.target.value }))}
                placeholder="IEEE Internet of Things Journal"
              />
            </Field>
            <Field label="Problem statement" className="sm:col-span-2">
              <textarea
                className="textarea min-h-[80px]"
                value={form.problem_statement}
                onChange={(e) => setForm((f) => ({ ...f, problem_statement: e.target.value }))}
                placeholder="The specific problem, its operational context, and why the current approach fails."
              />
            </Field>
            <Field label="Deadline">
              <input type="date" className="input" value={form.deadline} onChange={(e) => setForm((f) => ({ ...f, deadline: e.target.value }))} />
            </Field>
            <div className="flex items-end">
              <Button variant="primary" onClick={create} disabled={busy || form.title.length < 6}>
                {busy ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />} Create project
              </Button>
            </div>
          </div>
        </Card>
      )}

      <Card>
        <div className="flex flex-wrap items-center gap-2 p-4">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">Stage</span>
          <button className="chip" data-active={filter === "all"} onClick={() => setFilter("all")}>
            All
          </button>
          {STAGE_ORDER.map((s) => (
            <button key={s} className="chip" data-active={filter === s} onClick={() => setFilter(s)}>
              {STAGE_LABEL[s]}
            </button>
          ))}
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
            icon={FolderKanban}
            title="No projects here"
            description="Create a project to hold your problem statement, gap, contribution, methodology and evidence in one place — or start from a generated idea."
            action={
              <Link href="/idea-generator" className="btn btn-primary btn-sm">
                <SparklesIcon /> Generate an idea first
              </Link>
            }
          />
        </Card>
      ) : (
        <div className="grid gap-3 lg:grid-cols-2">
          {filtered.map((p) => {
            const stageIdx = STAGE_INDEX[p.stage] ?? 0;
            const overdue = p.deadline ? new Date(p.deadline) < new Date() : false;
            return (
              <Card key={p.id} hover>
                <div className="px-5 py-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
                        <Badge tone="neutral">{p.domain}</Badge>
                        <Badge tone="brand">{STAGE_LABEL[p.stage]}</Badge>
                        {p.target_venue && <Badge tone="violet">{p.target_venue}</Badge>}
                      </div>
                      <Link href={`/projects/${p.id}`}>
                        <h3 className="text-[14px] font-semibold leading-snug text-[var(--text)] hover:text-[var(--brand-600)] hover:underline dark:hover:text-[var(--info)]">
                          {p.title}
                        </h3>
                      </Link>
                      {p.problem_statement && (
                        <p className="mt-1.5 line-clamp-2 text-[12px] leading-relaxed text-[var(--text-secondary)]">
                          {p.problem_statement}
                        </p>
                      )}
                    </div>
                    <button
                      onClick={() => remove(p.id, p.title)}
                      className="grid size-7 shrink-0 place-items-center rounded-[6px] text-[var(--text-muted)] hover:bg-[var(--danger-bg)] hover:text-[var(--danger)]"
                      aria-label="Delete project"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>

                  <div className="mt-3 flex items-center gap-1">
                    {STAGE_ORDER.map((s, i) => (
                      <span
                        key={s}
                        title={STAGE_LABEL[s]}
                        className={cn(
                          "h-1 flex-1 rounded-full",
                          i <= stageIdx ? "bg-[var(--brand-500)]" : "bg-[var(--surface-3)]",
                          i === stageIdx && "bg-[var(--brand-600)] dark:bg-[var(--info)]",
                        )}
                      />
                    ))}
                  </div>

                  <div className="mt-2.5 flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
                      <CalendarClock size={11} />
                      {p.deadline ?? "no deadline"}
                      {overdue && <Badge tone="warn">overdue</Badge>}
                    </span>
                    <span className="text-[11px] text-[var(--text-muted)]">updated {relativeDate(p.updated_at)}</span>
                  </div>

                  <div className="mt-3 flex items-center gap-2">
                    <div className="flex-1">
                      <Progress value={p.progress} />
                    </div>
                    <span className="w-[34px] text-right text-[11.5px] font-semibold tabular-nums text-[var(--text-secondary)]">
                      {p.progress}%
                    </span>
                    <Link href={`/projects/${p.id}`} className="btn btn-secondary btn-sm">
                      Open <ChevronRight size={12} />
                    </Link>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

function SparklesIcon() {
  return <Target size={14} />;
}

export function ProjectDetail({ id }: { id: number }) {
  const [p, setP] = useState<Project | null>(null);
  const [tab, setTab] = useState<"problem" | "literature" | "method" | "tasks">("problem");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [draft, setDraft] = useState<Partial<Project>>({});
  const [tasks, setTasks] = useState<any[]>([]);
  const [papers, setPapers] = useState<any[]>([]);
  const [experiments, setExperiments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const [pr, t, pa, ex] = await Promise.all([
        fetch(`/api/projects/${id}`).then((r) => (r.ok ? r.json() : { project: null })),
        fetch("/api/tasks").then((r) => (r.ok ? r.json() : { tasks: [] })),
        fetch("/api/papers").then((r) => (r.ok ? r.json() : { papers: [] })),
        fetch(`/api/experiments?projectId=${id}`).then((r) => (r.ok ? r.json() : { experiments: [] })),
      ]);
      if (pr.project) {
        setP(pr.project);
        setDraft(pr.project);
      }
      setTasks((t.tasks ?? []).filter((x: any) => x.project_id === id));
      setPapers((pa.papers ?? []).filter((x: any) => x.project_id === id || !x.project_id));
      setExperiments(ex.experiments ?? []);
      setLoading(false);
    })();
  }, [id]);

  async function save() {
    setSaving(true);
    const r = await fetch(`/api/projects/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(draft),
    });
    if (r.ok) {
      const j = await r.json();
      setP(j.project);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }
    setSaving(false);
  }

  async function toggleTask(t: any) {
    await fetch("/api/tasks", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: t.id, done: !t.done }),
    });
    setTasks((ts) => ts.map((x) => (x.id === t.id ? { ...x, done: x.done ? 0 : 1 } : x)));
  }

  if (loading) {
    return (
      <div className="grid place-items-center py-24">
        <Loader2 size={20} className="animate-spin text-[var(--text-muted)]" />
      </div>
    );
  }
  if (!p) {
    return (
      <Card>
        <EmptyState icon={FolderKanban} title="Project not found" description="It may have been deleted." />
      </Card>
    );
  }

  const upd = <K extends keyof Project>(k: K, v: Project[K]) => setDraft((d) => ({ ...d, [k]: v }));

  return (
    <div className="space-y-5">
      <SectionHeading
        eyebrow={p.domain}
        title={p.title}
        description={p.problem_statement}
        actions={
          <div className="flex items-center gap-2">
            {saved && (
              <span className="inline-flex items-center gap-1 text-[11.5px] text-[var(--success)]">
                <Check size={12} /> Saved
              </span>
            )}
            <Button variant="primary" onClick={save} disabled={saving}>
              {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />} Save changes
            </Button>
          </div>
        }
      />

      <Card>
        <div className="grid gap-4 px-5 py-4 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Stage">
            <select className="select" value={draft.stage} onChange={(e) => upd("stage", e.target.value)}>
              {STAGE_ORDER.map((s) => (
                <option key={s} value={s}>
                  {STAGE_LABEL[s]}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Progress %">
            <input
              type="number"
              min={0}
              max={100}
              className="input"
              value={draft.progress ?? 0}
              onChange={(e) => upd("progress", Number(e.target.value))}
            />
          </Field>
          <Field label="Target venue">
            <input className="input" value={draft.target_venue ?? ""} onChange={(e) => upd("target_venue", e.target.value)} />
          </Field>
          <Field label="Deadline">
            <input type="date" className="input" value={draft.deadline ?? ""} onChange={(e) => upd("deadline", e.target.value)} />
          </Field>
        </div>
        <div className="border-t border-[var(--border)] px-5 py-3">
          <div className="flex items-center gap-1">
            {STAGE_ORDER.map((s, i) => (
              <span
                key={s}
                title={STAGE_LABEL[s]}
                className={cn(
                  "h-1.5 flex-1 rounded-full",
                  i <= (STAGE_INDEX[draft.stage ?? "idea"] ?? 0)
                    ? "bg-[var(--brand-500)]"
                    : "bg-[var(--surface-3)]",
                )}
              />
            ))}
          </div>
        </div>
      </Card>

      <Tabs
        value={tab}
        onChange={setTab}
        tabs={[
          { value: "problem", label: "Argument" },
          { value: "literature", label: "Literature", count: papers.length },
          { value: "method", label: "Methodology" },
          { value: "tasks", label: "Tasks", count: tasks.filter((t) => !t.done).length },
        ]}
      />

      {tab === "problem" && (
        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader title="Problem statement" icon={Target} />
            <div className="px-5 pb-5">
              <textarea
                className="textarea min-h-[110px]"
                value={draft.problem_statement ?? ""}
                onChange={(e) => upd("problem_statement", e.target.value)}
              />
            </div>
          </Card>
          <Card>
            <CardHeader title="Research gap" subtitle="The unaddressed gap this project targets" icon={Target} />
            <div className="px-5 pb-5">
              <textarea
                className="textarea min-h-[110px]"
                value={draft.gap ?? ""}
                onChange={(e) => upd("gap", e.target.value)}
              />
            </div>
          </Card>
          <Card>
            <CardHeader title="Research objectives" subtitle="One per line" icon={ListOrdered} />
            <div className="px-5 pb-5">
              <textarea
                className="textarea min-h-[110px]"
                value={(draft.objectives ?? []).join("\n")}
                onChange={(e) => upd("objectives", e.target.value.split("\n").filter(Boolean))}
              />
            </div>
          </Card>
          <Card>
            <CardHeader title="Research questions" subtitle="One per line" icon={ListOrdered} />
            <div className="px-5 pb-5">
              <textarea
                className="textarea min-h-[110px]"
                value={(draft.questions ?? []).join("\n")}
                onChange={(e) => upd("questions", e.target.value.split("\n").filter(Boolean))}
              />
            </div>
          </Card>
          <Card className="lg:col-span-2">
            <CardHeader title="Proposed contribution" icon={Layers} />
            <div className="px-5 pb-5">
              <textarea
                className="textarea min-h-[90px]"
                value={draft.contribution ?? ""}
                onChange={(e) => upd("contribution", e.target.value)}
              />
            </div>
          </Card>
        </div>
      )}

      {tab === "literature" && (
        <Card className="overflow-hidden">
          <CardHeader
            title="Literature attached to this project"
            subtitle={`${papers.length} reference${papers.length === 1 ? "" : "s"}`}
            icon={BookMarked}
            action={
              <Link href="/references" className="text-[12px] font-semibold text-[var(--brand-600)] hover:underline dark:text-[var(--info)]">
                Manage
              </Link>
            }
          />
          <div className="overflow-x-auto border-t border-[var(--border)]">
            <table className="w-full min-w-[560px] text-left">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--surface-2)]">
                  {["Title", "Year", "Status", "DOI"].map((h) => (
                    <th key={h} className="px-4 py-2.5 text-[10.5px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {papers.map((x) => (
                  <tr key={x.id} className="hover:bg-[var(--surface-2)]">
                    <td className="max-w-[320px] px-4 py-2.5">
                      <p className="truncate text-[12.5px] font-medium text-[var(--text)]">{x.title}</p>
                      <p className="truncate text-[11px] text-[var(--text-muted)]">{x.authors.split(",")[0]} et al.</p>
                    </td>
                    <td className="px-4 py-2.5 text-[12px] text-[var(--text-secondary)]">{x.year}</td>
                    <td className="px-4 py-2.5">
                      <Badge tone={x.status === "included" ? "ok" : x.status === "reading" ? "brand" : "neutral"}>
                        {x.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-2.5 font-mono text-[10.5px] text-[var(--brand-600)] dark:text-[var(--info)]">
                      {x.doi ? `doi:${x.doi}` : "—"}
                    </td>
                  </tr>
                ))}
                {!papers.length && (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-[12px] text-[var(--text-muted)]">
                      No references yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {tab === "method" && (
        <div className="grid gap-4 lg:grid-cols-2">
          <Card className="lg:col-span-2">
            <CardHeader title="Methodology" subtitle="The design your evaluation must follow" icon={FlaskConical} />
            <div className="px-5 pb-5">
              <textarea
                className="textarea min-h-[150px]"
                value={draft.methodology ?? ""}
                onChange={(e) => upd("methodology", e.target.value)}
              />
            </div>
          </Card>
          <Card>
            <CardHeader title="Recorded runs" icon={FlaskConical} />
            <ul className="divide-y divide-[var(--border)] border-t border-[var(--border)]">
              {experiments.map((e) => (
                <li key={e.id} className="px-5 py-2.5">
                  <p className="text-[12.5px] font-medium text-[var(--text)]">{e.variant}</p>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    {e.name} ·{" "}
                    <Badge tone={e.data_kind === "measured" ? "ok" : "warn"}>{e.data_kind}</Badge>
                  </p>
                </li>
              ))}
              {!experiments.length && <li className="px-5 py-6 text-center text-[12px] text-[var(--text-muted)]">No runs yet.</li>}
            </ul>
          </Card>
          <Card>
            <CardHeader title="Paper draft" icon={FileText} />
            <div className="px-5 pb-5">
              <p className="text-[12.5px] leading-relaxed text-[var(--text-secondary)]">
                The Paper Writing Studio keeps every section for this project, checks that every citation resolves against
                your library, and exports to LaTeX, Word, PDF and BibTeX.
              </p>
              <Link href="/writing" className="btn btn-primary btn-sm mt-3">
                Open Writing Studio <ArrowRight size={12} />
              </Link>
            </div>
          </Card>
        </div>
      )}

      {tab === "tasks" && (
        <Card>
          <CardHeader title="Tasks & milestones" subtitle={`${tasks.filter((t) => !t.done).length} open`} icon={CircleDot} />
          <ul className="divide-y divide-[var(--border)] border-t border-[var(--border)]">
            {tasks.map((t) => (
              <li key={t.id} className="flex items-start gap-3 px-5 py-3">
                <button
                  onClick={() => toggleTask(t)}
                  className={cn(
                    "mt-0.5 grid size-4.5 shrink-0 place-items-center rounded-[5px] border transition-colors",
                    t.done ? "border-[var(--success)] bg-[var(--success)] text-white" : "border-[var(--border-strong)]",
                  )}
                  style={{ width: 18, height: 18 }}
                  aria-label="Toggle task"
                >
                  {t.done && <Check size={11} strokeWidth={3.5} />}
                </button>
                <div className="min-w-0 flex-1">
                  <p className={cn("text-[12.5px]", t.done ? "text-[var(--text-muted)] line-through" : "text-[var(--text)]")}>
                    {t.title}
                  </p>
                  <p className="mt-0.5 text-[10.5px] text-[var(--text-muted)]">
                    {t.due ?? "no date"} · {t.phase || "general"} · {t.priority} priority
                  </p>
                </div>
              </li>
            ))}
            {!tasks.length && <li className="px-5 py-8 text-center text-[12px] text-[var(--text-muted)]">No tasks on the board.</li>}
          </ul>
        </Card>
      )}
    </div>
  );
}
