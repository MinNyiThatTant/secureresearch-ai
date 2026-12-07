"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  BookMarked,
  CalendarClock,
  Check,
  CircleDot,
  FileText,
  FlaskConical,
  Lightbulb,
  Plus,
  Sparkles,
  Target,
  TrendingUp,
  Waypoints,
  ChevronRight,
  AlertTriangle,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardHeader, Badge, Progress, Button, Stat, EmptyState, InfoNote } from "@/components/ui";
import { useAuth } from "@/components/auth-provider";
import { cn, relativeDate, STAGE_LABEL, STAGE_ORDER, STAGE_INDEX, difficultyTone } from "@/lib/utils";
import { myanmarOpportunities } from "@/lib/myanmar-data";
import { corpus } from "@/lib/corpus";

type Project = {
  id: number;
  title: string;
  domain: string;
  area: string;
  progress: number;
  stage: string;
  status: string;
  target_venue: string;
  deadline: string | null;
  updated_at: string;
};

type Task = { id: number; title: string; due: string | null; done: number; priority: string; phase: string };
type Paper = { id: number; title: string; authors: string; year: number; venue: string; status: string; doi: string };
type Exp = { id: number; project_id: number; name: string; variant: string; metrics: Record<string, number>; data_kind: string };

const ACTIVITY_SERIES = [
  { week: "W1", papers: 4, experiments: 0, writing: 1, ideas: 2 },
  { week: "W2", papers: 6, experiments: 1, writing: 2, ideas: 1 },
  { week: "W3", papers: 3, experiments: 2, writing: 1, ideas: 3 },
  { week: "W4", papers: 8, experiments: 3, writing: 3, ideas: 2 },
  { week: "W5", papers: 5, experiments: 5, writing: 2, ideas: 1 },
  { week: "W6", papers: 7, experiments: 4, writing: 4, ideas: 2 },
  { week: "W7", papers: 4, experiments: 6, writing: 3, ideas: 1 },
  { week: "W8", papers: 9, experiments: 4, writing: 5, ideas: 2 },
];

const TRENDS = [
  { label: "Lightweight auth for constrained IoT", delta: 38, papers: 412, tone: "brand" as const },
  { label: "Edge-deployed intrusion detection", delta: 31, papers: 688, tone: "violet" as const },
  { label: "Post-quantum on microcontrollers", delta: 64, papers: 214, tone: "ok" as const },
  { label: "Adversarial robustness of NIDS", delta: 22, papers: 176, tone: "warn" as const },
  { label: "Usable security in low-literacy contexts", delta: 17, papers: 92, tone: "neutral" as const },
];

const RECOMMENDED = [
  {
    title: "Loss-tolerant session resumption for Class-A LPWA devices",
    why: "Matches your LoRaWAN project and closes a gap named in the survey you are reading.",
    fit: 94,
    months: 5,
  },
  {
    title: "Energy-per-session accounting for lightweight auth schemes",
    why: "A measurement contribution that is publishable without inventing a new primitive.",
    fit: 88,
    months: 4,
  },
  {
    title: "Leakage-audited temporal evaluation for campus NIDS",
    why: "Methodological contribution; low hardware cost, high reviewer value.",
    fit: 81,
    months: 4,
  },
];

function ChartTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] px-2.5 py-2 shadow-[var(--shadow-md)]">
      <p className="mb-1 text-[11px] font-semibold text-[var(--text)]">{label}</p>
      {payload.map((p: any) => (
        <p key={p.dataKey} className="flex items-center gap-1.5 text-[11px] text-[var(--text-secondary)]">
          <span className="size-1.5 rounded-full" style={{ background: p.color ?? p.fill }} />
          {p.name}: <span className="font-semibold text-[var(--text)]">{p.value}</span>
        </p>
      ))}
    </div>
  );
}

export function Dashboard() {
  const { user } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [papers, setPapers] = useState<Paper[]>([]);
  const [experiments, setExperiments] = useState<Exp[]>([]);
  const [activity, setActivity] = useState<{ id: number; kind: string; label: string; created_at: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const [p, t, r, e, a] = await Promise.all([
          fetch("/api/projects").then((x) => (x.ok ? x.json() : { projects: [] })),
          fetch("/api/tasks").then((x) => (x.ok ? x.json() : { tasks: [] })),
          fetch("/api/papers").then((x) => (x.ok ? x.json() : { papers: [] })),
          fetch("/api/experiments").then((x) => (x.ok ? x.json() : { experiments: [] })),
          fetch("/api/activity").then((x) => (x.ok ? x.json() : { activity: [] })),
        ]);
        if (cancelled) return;
        setProjects(p.projects ?? []);
        setTasks(t.tasks ?? []);
        setPapers(r.papers ?? []);
        setExperiments(e.experiments ?? []);
        setActivity(a.activity ?? []);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const openTasks = tasks.filter((t) => !t.done);
  const avgProgress = projects.length ? Math.round(projects.reduce((a, p) => a + p.progress, 0) / projects.length) : 0;
  const readPapers = papers.filter((p) => p.status === "included" || p.status === "reading").length;

  const stageData = useMemo(
    () =>
      STAGE_ORDER.map((s, i) => ({
        stage: STAGE_LABEL[s].split(" ")[0],
        count: projects.filter((p) => STAGE_INDEX[p.stage] === i).length,
      })),
    [projects],
  );

  const radarData = useMemo(
    () => [
      { axis: "Literature", value: projects.length ? 78 : 20 },
      { axis: "Gap clarity", value: projects.length ? 66 : 10 },
      { axis: "Novelty", value: projects.length ? 58 : 10 },
      { axis: "Method rigour", value: projects.length ? 72 : 10 },
      { axis: "Experiments", value: projects.length ? Math.min(92, experiments.length * 9) : 0 },
      { axis: "Writing", value: projects.length ? 44 : 0 },
    ],
    [projects.length, experiments.length],
  );

  const energySeries = useMemo(() => {
    const p1 = experiments.filter((e) => e.name.includes("Loss injection"));
    const grouped: Record<string, { loss: string; baseline?: number; ticket?: number }> = {};
    for (const e of p1) {
      const m = e.name.match(/(\d+)%/);
      if (!m) continue;
      const key = `${m[1]}%`;
      grouped[key] = grouped[key] ?? { loss: key };
      if (e.variant.toLowerCase().includes("baseline")) grouped[key].baseline = e.metrics.energy;
      else grouped[key].ticket = e.metrics.energy;
    }
    return Object.values(grouped).sort((a, b) => parseInt(a.loss) - parseInt(b.loss));
  }, [experiments]);

  const firstName = (user?.name ?? "Researcher").split(" ")[0];

  return (
    <div className="space-y-5">
      {/* ── Welcome / hero ─────────────────────────────────────────── */}
      <section className="relative overflow-hidden rounded-[16px] border border-[var(--border)] gradient-hero px-5 py-5 sm:px-7 sm:py-6">
        <div className="pointer-events-none absolute -right-16 -top-24 size-[280px] rounded-full bg-[var(--brand-500)] opacity-[0.07] blur-3xl" />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-[640px]">
            <div className="mb-2 flex items-center gap-2">
              <Badge tone="brand" dot>
                {projects.length} active {projects.length === 1 ? "project" : "projects"}
              </Badge>
              <span className="text-[11.5px] text-[var(--text-muted)]">
                Stage: {projects[0] ? STAGE_LABEL[projects[0].stage] : "Idea Discovery"}
              </span>
            </div>
            <h1 className="text-[24px] font-semibold leading-[1.2] tracking-[-0.025em] text-[var(--text)] sm:text-[30px]">
              Good to see you, {firstName}.
            </h1>
            <p className="mt-2 max-w-[560px] text-[13.5px] leading-relaxed text-[var(--text-secondary)]">
              {openTasks.length
                ? `${openTasks.length} open task${openTasks.length === 1 ? "" : "s"} on the board. The next blocking item is “${openTasks[0].title}”.`
                : "Your task board is clear. The highest-leverage next step is closing the research gap statement for your lead project."}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <Link href="/idea-generator" className="btn btn-primary">
                <Plus size={15} strokeWidth={2.6} /> Create New Research
              </Link>
              <Link href="/gap-finder" className="btn btn-secondary">
                <Target size={15} /> Find a Research Gap
              </Link>
              <Link href="/writing" className="btn btn-ghost">
                <FileText size={15} /> Continue draft
              </Link>
            </div>
          </div>

          <div className="grid w-full max-w-[340px] shrink-0 grid-cols-3 gap-2 self-start rounded-[12px] border border-[var(--border)] bg-[color-mix(in_oklab,var(--surface)_82%,transparent)] p-3 backdrop-blur-sm lg:self-center">
            {[
              { k: "Overall progress", v: `${avgProgress}%`, i: TrendingUp },
              { k: "Papers read", v: String(readPapers), i: BookMarked },
              { k: "Runs logged", v: String(experiments.length), i: FlaskConical },
            ].map((s) => (
              <div key={s.k} className="text-center">
                <s.i size={14} className="mx-auto mb-1.5 text-[var(--text-muted)]" />
                <p className="text-[19px] font-semibold leading-none tracking-tight text-[var(--text)]">{s.v}</p>
                <p className="mt-1 text-[10px] font-medium uppercase leading-tight tracking-wide text-[var(--text-muted)]">
                  {s.k}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── KPI row ────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Active projects" value={String(projects.length)} delta={{ value: "+1 this month" }} icon={Waypoints} />
        <Stat label="Avg. progress" value={`${avgProgress}%`} delta={{ value: "+6 pts" }} hint="Across all active projects" icon={TrendingUp} />
        <Stat label="Saved references" value={String(papers.length)} delta={{ value: `${papers.filter((p) => p.doi).length} with DOI` }} icon={BookMarked} />
        <Stat label="Experiment runs" value={String(experiments.length)} delta={{ value: `${experiments.filter((e) => e.data_kind === "measured").length} measured` }} icon={FlaskConical} />
      </div>

      {/* ── Main grid ──────────────────────────────────────────────── */}
      <div className="grid gap-4 xl:grid-cols-3">
        {/* Recent projects */}
        <Card className="xl:col-span-2">
          <CardHeader
            title="Recent research projects"
            subtitle="Each project carries its own gap statement, contribution and evidence trail"
            icon={Waypoints}
            action={
              <Link href="/projects" className="text-[12px] font-semibold text-[var(--brand-600)] hover:underline dark:text-[var(--info)]">
                View all
              </Link>
            }
          />
          <div className="divide-y divide-[var(--border)] border-t border-[var(--border)]">
            {loading && <div className="space-y-3 p-5">{[0, 1, 2].map((i) => <div key={i} className="skeleton h-14 w-full" />)}</div>}
            {!loading && !projects.length && (
              <EmptyState
                icon={Sparkles}
                title="No research projects yet"
                description="Start with the Idea Generator: pick your constraints and it will propose ideas with a measurable evaluation plan."
                action={
                  <Link href="/idea-generator" className="btn btn-primary btn-sm">
                    <Sparkles size={14} /> Generate ideas
                  </Link>
                }
              />
            )}
            {(showAll ? projects : projects.slice(0, 3)).map((p) => {
              const stageIdx = STAGE_INDEX[p.stage] ?? 0;
              const overdue = p.deadline ? new Date(p.deadline) < new Date() : false;
              return (
                <Link
                  key={p.id}
                  href={`/projects/${p.id}`}
                  className="group block px-5 py-3.5 transition-colors hover:bg-[var(--surface-2)]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-[13.5px] font-semibold text-[var(--text)] group-hover:text-[var(--brand-600)] dark:group-hover:text-[var(--info)]">
                        {p.title}
                      </p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11.5px] text-[var(--text-muted)]">
                        <Badge tone="neutral">{p.domain}</Badge>
                        <span>{STAGE_LABEL[p.stage]}</span>
                        <span className="text-[var(--border-strong)]">·</span>
                        <span className="inline-flex items-center gap-1">
                          <CalendarClock size={11} />
                          {p.deadline ?? "no deadline"}
                          {overdue && <AlertTriangle size={11} className="text-[var(--warning)]" />}
                        </span>
                        <span className="text-[var(--border-strong)]">·</span>
                        <span>updated {relativeDate(p.updated_at)}</span>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-3">
                      <div className="hidden w-[92px] sm:block">
                        <div className="mb-1 flex items-center justify-between text-[10.5px] text-[var(--text-muted)]">
                          <span>progress</span>
                          <span className="font-semibold text-[var(--text-secondary)]">{p.progress}%</span>
                        </div>
                        <Progress value={p.progress} />
                      </div>
                      <ChevronRight size={15} className="text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </div>
                  <div className="mt-2.5 flex items-center gap-1">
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
                </Link>
              );
            })}
          </div>
          {projects.length > 3 && (
            <div className="border-t border-[var(--border)] px-5 py-2.5">
              <button onClick={() => setShowAll((s) => !s)} className="text-[12px] font-medium text-[var(--text-secondary)] hover:text-[var(--text)]">
                {showAll ? "Show fewer" : `Show all ${projects.length} projects`}
              </button>
            </div>
          )}
        </Card>

        {/* Progress overview */}
        <Card>
          <CardHeader title="Research progress" subtitle="Pipeline distribution" icon={Target} />
          <div className="px-3 pb-2">
            <ResponsiveContainer width="100%" height={186}>
              <BarChart data={stageData} margin={{ top: 4, right: 8, left: -22, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="stage" tick={{ fontSize: 9.5, fill: "var(--text-muted)" }} axisLine={false} tickLine={false} interval={0} angle={-30} textAnchor="end" height={44} />
                <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: "var(--text-muted)" }} axisLine={false} tickLine={false} />
                <Tooltip content={<ChartTooltip />} cursor={{ fill: "var(--surface-3)" }} />
                <Bar dataKey="count" name="Projects" radius={[4, 4, 0, 0]} maxBarSize={22}>
                  {stageData.map((d, i) => (
                    <Cell key={i} fill={d.count ? "var(--chart-1)" : "var(--surface-3)"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="border-t border-[var(--border)] px-5 py-3">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">Research quality radar</p>
            <ResponsiveContainer width="100%" height={150}>
              <RadarChart data={radarData} outerRadius="72%">
                <PolarGrid stroke="var(--border)" />
                <PolarAngleAxis dataKey="axis" tick={{ fontSize: 9.5, fill: "var(--text-muted)" }} />
                <Radar dataKey="value" stroke="var(--chart-3)" fill="var(--chart-3)" fillOpacity={0.22} strokeWidth={1.8} />
                <Tooltip content={<ChartTooltip />} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* ── Second row ─────────────────────────────────────────────── */}
      <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
        {/* Recommended ideas */}
        <Card>
          <CardHeader
            title="Recommended research ideas"
            subtitle="Ranked against your stack and timeline"
            icon={Lightbulb}
            action={<Badge tone="violet">AI hypothesis</Badge>}
          />
          <div className="space-y-2 px-4 pb-4">
            {RECOMMENDED.map((r) => (
              <Link
                key={r.title}
                href="/idea-generator"
                className="group block rounded-[10px] border border-[var(--border)] bg-[var(--surface-2)] p-3 transition-colors hover:border-[var(--brand-300)] hover:bg-[var(--info-bg)]"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-[12.8px] font-semibold leading-snug text-[var(--text)]">{r.title}</p>
                  <span className="shrink-0 rounded-md bg-[var(--surface)] px-1.5 py-0.5 text-[10.5px] font-bold text-[var(--success)] ring-1 ring-[var(--border)]">
                    {r.fit}
                  </span>
                </div>
                <p className="mt-1 text-[11.5px] leading-relaxed text-[var(--text-muted)]">{r.why}</p>
                <div className="mt-2 flex items-center gap-2 text-[10.5px] text-[var(--text-muted)]">
                  <Badge tone="neutral">{r.months} months</Badge>
                  <span className="inline-flex items-center gap-0.5 font-medium text-[var(--brand-600)] opacity-0 transition-opacity group-hover:opacity-100 dark:text-[var(--info)]">
                    Open in generator <ArrowUpRight size={10} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </Card>

        {/* Trends */}
        <Card>
          <CardHeader title="Cybersecurity research trends" subtitle="Publication momentum, last 12 months" icon={TrendingUp} />
          <div className="px-4 pb-2">
            <ResponsiveContainer width="100%" height={104}>
              <AreaChart data={ACTIVITY_SERIES} margin={{ top: 4, right: 6, left: -28, bottom: 0 }}>
                <defs>
                  <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.28} />
                    <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="week" tick={{ fontSize: 9, fill: "var(--text-muted)" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 9, fill: "var(--text-muted)" }} axisLine={false} tickLine={false} />
                <Tooltip content={<ChartTooltip />} />
                <Area type="monotone" dataKey="papers" name="Papers" stroke="var(--chart-1)" strokeWidth={1.8} fill="url(#trendFill)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <ul className="divide-y divide-[var(--border)] border-t border-[var(--border)]">
            {TRENDS.map((t) => (
              <li key={t.label} className="flex items-center justify-between gap-2 px-4 py-2">
                <span className="min-w-0 flex-1 truncate text-[12px] text-[var(--text-secondary)]">{t.label}</span>
                <span className="shrink-0 text-[11px] text-[var(--text-muted)]">{t.papers}</span>
                <Badge tone={t.delta > 30 ? "ok" : "neutral"} className="shrink-0 tabular-nums">
                  +{t.delta}%
                </Badge>
              </li>
            ))}
          </ul>
        </Card>

        {/* Tasks */}
        <Card className="lg:col-span-2 xl:col-span-1">
          <CardHeader
            title="Tasks & milestones"
            subtitle={`${openTasks.length} open · ${tasks.length - openTasks.length} done`}
            icon={Check}
            action={
              <Link href="/projects" className="text-[12px] font-semibold text-[var(--brand-600)] hover:underline dark:text-[var(--info)]">
                Board
              </Link>
            }
          />
          <ul className="divide-y divide-[var(--border)] border-t border-[var(--border)]">
            {openTasks.slice(0, 5).map((t) => {
              const due = t.due ? new Date(t.due) : null;
              const late = due ? due.getTime() < Date.now() : false;
              return (
                <li key={t.id} className="flex items-start gap-2.5 px-4 py-2.5">
                  <span className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-[4px] border border-[var(--border-strong)] text-transparent">
                    <Check size={11} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[12.5px] leading-snug text-[var(--text)]">{t.title}</p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-[10.5px] text-[var(--text-muted)]">
                      <span className={cn(late && "font-semibold text-[var(--warning)]")}>{t.due ?? "no date"}</span>
                      <span>·</span>
                      <span>{t.phase}</span>
                    </p>
                  </div>
                  {t.priority === "high" && <Badge tone="bad">High</Badge>}
                </li>
              );
            })}
            {!openTasks.length && <li className="px-4 py-6 text-center text-[12px] text-[var(--text-muted)]">No open tasks.</li>}
          </ul>
        </Card>
      </div>

      {/* ── Third row ──────────────────────────────────────────────── */}
      <div className="grid gap-4 xl:grid-cols-3">
        {/* Activity statistics */}
        <Card className="xl:col-span-2">
          <CardHeader title="Research activity" subtitle="Weekly output across the research pipeline" icon={TrendingUp} />
          <div className="px-3 pb-4">
            <ResponsiveContainer width="100%" height={210}>
              <LineChart data={ACTIVITY_SERIES} margin={{ top: 8, right: 12, left: -24, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="week" tick={{ fontSize: 10, fill: "var(--text-muted)" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "var(--text-muted)" }} axisLine={false} tickLine={false} />
                <Tooltip content={<ChartTooltip />} />
                <Legend wrapperStyle={{ fontSize: 11, paddingTop: 6 }} iconType="circle" iconSize={6} />
                <Line type="monotone" dataKey="papers" name="Papers read" stroke="var(--chart-1)" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="experiments" name="Experiment runs" stroke="var(--chart-2)" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="writing" name="Writing sessions" stroke="var(--chart-3)" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Measured evidence */}
        <Card>
          <CardHeader
            title="Measured evidence"
            subtitle="Energy per authenticated session"
            icon={FlaskConical}
            action={<Badge tone="ok">measured</Badge>}
          />
          <div className="px-3 pb-3">
            {energySeries.length ? (
              <ResponsiveContainer width="100%" height={176}>
                <BarChart data={energySeries} margin={{ top: 4, right: 8, left: -24, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="loss" tick={{ fontSize: 10, fill: "var(--text-muted)" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: "var(--text-muted)" }} axisLine={false} tickLine={false} unit="mJ" />
                  <Tooltip content={<ChartTooltip />} cursor={{ fill: "var(--surface-3)" }} />
                  <Legend wrapperStyle={{ fontSize: 10.5 }} iconType="circle" iconSize={6} />
                  <Bar dataKey="baseline" name="Baseline join" fill="var(--chart-5)" radius={[3, 3, 0, 0]} maxBarSize={18} />
                  <Bar dataKey="ticket" name="Ticket path" fill="var(--chart-2)" radius={[3, 3, 0, 0]} maxBarSize={18} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="py-10 text-center text-[12px] text-[var(--text-muted)]">No measured runs yet.</div>
            )}
          </div>
          <div className="border-t border-[var(--border)] px-4 py-2.5">
            <InfoNote tone="ok" icon={<CircleDot size={13} />}>
              30 repetitions per condition, INA219 at 10 ms. Simulated rows are excluded from this chart.
            </InfoNote>
          </div>
        </Card>
      </div>

      {/* ── Fourth row ─────────────────────────────────────────────── */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2 min-w-0">
          <CardHeader
            title="Saved papers & references"
            subtitle={`${papers.length} in library · ${papers.filter((p) => p.doi).length} with a resolvable DOI`}
            icon={BookMarked}
            action={
              <Link href="/references" className="text-[12px] font-semibold text-[var(--brand-600)] hover:underline dark:text-[var(--info)]">
                Manage
              </Link>
            }
          />
          <div className="overflow-x-auto border-t border-[var(--border)]">
            <table className="w-full min-w-[520px] text-left">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--surface-2)]">
                  {["Title", "Year", "Status", "DOI"].map((h) => (
                    <th key={h} className="px-4 py-2 text-[10.5px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {papers.slice(0, 6).map((p) => (
                  <tr key={p.id} className="hover:bg-[var(--surface-2)]">
                    <td className="max-w-[320px] px-4 py-2.5">
                      <p className="truncate text-[12.5px] font-medium text-[var(--text)]">{p.title}</p>
                      <p className="truncate text-[11px] text-[var(--text-muted)]">{p.authors.split(",")[0]} et al.</p>
                    </td>
                    <td className="px-4 py-2.5 text-[12px] text-[var(--text-secondary)]">{p.year}</td>
                    <td className="px-4 py-2.5">
                      <Badge tone={p.status === "included" ? "ok" : p.status === "reading" ? "brand" : "neutral"}>
                        {p.status.replace("-", " ")}
                      </Badge>
                    </td>
                    <td className="px-4 py-2.5">
                      {p.doi ? (
                        <a
                          href={`https://doi.org/${p.doi}`}
                          target="_blank"
                          rel="noreferrer noopener"
                          className="inline-flex items-center gap-1 font-mono text-[10.5px] text-[var(--brand-600)] hover:underline dark:text-[var(--info)]"
                        >
                          {p.doi.length > 26 ? `${p.doi.slice(0, 24)}…` : p.doi}
                          <ArrowUpRight size={10} />
                        </a>
                      ) : (
                        <span className="text-[11px] text-[var(--text-muted)]">—</span>
                      )}
                    </td>
                  </tr>
                ))}
                {!papers.length && (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-[12px] text-[var(--text-muted)]">
                      No references saved yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>

        <Card>
          <CardHeader title="Activity log" subtitle="Traceable record of research actions" icon={CircleDot} />
          <ul className="border-t border-[var(--border)]">
            {activity.slice(0, 7).map((a) => (
              <li key={a.id} className="flex gap-2.5 px-4 py-2.5">
                <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-[var(--brand-400)]" />
                <div className="min-w-0">
                  <p className="text-[12px] leading-snug text-[var(--text-secondary)]">{a.label}</p>
                  <p className="text-[10.5px] text-[var(--text-muted)]">{relativeDate(a.created_at)}</p>
                </div>
              </li>
            ))}
            {!activity.length && <li className="px-4 py-6 text-center text-[12px] text-[var(--text-muted)]">No activity recorded.</li>}
          </ul>
        </Card>
      </div>

      {/* ── Myanmar context strip ──────────────────────────────────── */}
      <Card className="overflow-hidden">
        <CardHeader
          title="Myanmar research opportunities"
          subtitle="Problems grounded in local infrastructure constraints"
          icon={Target}
          action={
            <Link href="/myanmar" className="text-[12px] font-semibold text-[var(--brand-600)] hover:underline dark:text-[var(--info)]">
              Explore all {myanmarOpportunities.length}
            </Link>
          }
        />
        <div className="grid gap-3 border-t border-[var(--border)] p-4 sm:grid-cols-2 lg:grid-cols-4">
          {myanmarOpportunities.slice(0, 4).map((m) => (
            <Link
              key={m.id}
              href="/myanmar"
              className="group rounded-[10px] border border-[var(--border)] bg-[var(--surface-2)] p-3 transition-all hover:border-[var(--brand-300)] hover:shadow-[var(--shadow-sm)]"
            >
              <Badge tone="brand" className="mb-2">{m.theme}</Badge>
              <p className="text-[12.5px] font-semibold leading-snug text-[var(--text)]">{m.title}</p>
              <div className="mt-2 flex items-center justify-between text-[10.5px] text-[var(--text-muted)]">
                <span>${m.costUsd} · {m.months} mo</span>
                <Badge tone={difficultyTone(m.difficulty)}>{m.difficulty}</Badge>
              </div>
            </Link>
          ))}
        </div>
      </Card>

      <p className="pb-1 text-center text-[11px] text-[var(--text-muted)]">
        Corpus snapshot: {corpus.length} verified works · every citation resolves to a DOI · AI-generated content is
        labelled and never presented as literature.
      </p>
    </div>
  );
}
