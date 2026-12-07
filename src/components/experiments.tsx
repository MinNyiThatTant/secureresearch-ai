"use client";

import { useEffect, useMemo, useState } from "react";
import {
  FlaskConical,
  Plus,
  Trash2,
  Table2,
  BarChart3,
  Grid3x3,
  Sigma,
  AlertTriangle,
  Check,
  Info,
  Download,
  Loader2,
  TrendingUp,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardHeader, Badge, Button, InfoNote, SectionHeading, Field, Tabs, EmptyState, Progress } from "@/components/ui";
import {
  METRIC_LIBRARY,
  compareRuns,
  interpret,
  metricSpec,
  type MetricRow,
} from "@/lib/experiment-engine";
import { cn, download, fmt } from "@/lib/utils";

type Project = { id: number; title: string };
type Exp = {
  id: number;
  project_id: number;
  name: string;
  variant: string;
  dataset: string;
  environment: string;
  metrics: Record<string, number>;
  data_kind: string;
  notes: string;
};

const KIND_TONE: Record<string, string> = {
  measured: "ok",
  simulated: "warn",
  estimated: "warn",
  "reported-baseline": "neutral",
};

function Tooltip2({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] px-2.5 py-2 shadow-[var(--shadow-md)]">
      <p className="mb-1 text-[11px] font-semibold text-[var(--text)]">{label}</p>
      {payload.map((p: any) => (
        <p key={p.dataKey} className="flex items-center gap-1.5 text-[11px] text-[var(--text-secondary)]">
          <span className="size-1.5 rounded-full" style={{ background: p.color ?? p.fill }} />
          {p.name}: <span className="font-semibold text-[var(--text)]">{fmt(p.value, 2)}</span>
          {p.payload?.unit ? ` ${p.payload.unit}` : ""}
        </p>
      ))}
    </div>
  );
}

export function Experiments() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [runs, setRuns] = useState<Exp[]>([]);
  const [loading, setLoading] = useState(true);
  const [projectId, setProjectId] = useState<number | "">("");
  const [tab, setTab] = useState<"table" | "charts" | "matrix" | "analysis">("table");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  const [form, setForm] = useState({
    project_id: "" as number | "",
    name: "",
    variant: "",
    dataset: "",
    environment: "",
    data_kind: "measured",
    notes: "",
    metrics: {} as Record<string, string>,
  });

  useEffect(() => {
    (async () => {
      const [p, e] = await Promise.all([
        fetch("/api/projects").then((r) => (r.ok ? r.json() : { projects: [] })),
        fetch("/api/experiments").then((r) => (r.ok ? r.json() : { experiments: [] })),
      ]);
      setProjects(p.projects ?? []);
      setRuns(e.experiments ?? []);
      if (p.projects?.length) {
        setProjectId(p.projects[0].id);
        setForm((f) => ({ ...f, project_id: p.projects[0].id }));
      }
      setLoading(false);
    })();
  }, []);

  const filtered = useMemo(
    () => (projectId ? runs.filter((r) => r.project_id === projectId) : runs),
    [runs, projectId],
  );

  const rows: MetricRow[] = useMemo(
    () =>
      filtered.map((r) => ({
        variant: r.variant,
        dataset: r.dataset,
        dataKind: r.data_kind as MetricRow["dataKind"],
        metrics: r.metrics,
        notes: r.notes,
      })),
    [filtered],
  );

  const comparisons = useMemo(() => compareRuns(rows), [rows]);
  const notes = useMemo(() => interpret(comparisons, rows), [comparisons, rows]);

  const metricKeys = useMemo(() => {
    const s = new Set<string>();
    filtered.forEach((r) => Object.keys(r.metrics).forEach((k) => s.add(k)));
    return [...s];
  }, [filtered]);

  const chartData = useMemo(() => {
    const map = new Map<string, Record<string, number | string>>();
    filtered.forEach((r) => {
      const key = r.variant;
      if (!map.has(key)) map.set(key, { variant: key });
      const obj = map.get(key)!;
      Object.entries(r.metrics).forEach(([k, v]) => {
        obj[k] = (obj[k] as number) ?? 0;
        obj[k] = ((obj[k] as number) + v) / (map.get(key)![k] === v ? 1 : 2);
      });
    });
    return [...map.values()];
  }, [filtered]);

  async function addRun() {
    setBusy(true);
    setMsg("");
    const metrics: Record<string, number> = {};
    for (const [k, v] of Object.entries(form.metrics)) {
      const n = Number(v);
      if (isFinite(n) && v !== "") metrics[k] = n;
    }
    try {
      const r = await fetch("/api/experiments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          project_id: form.project_id,
          name: form.name,
          variant: form.variant,
          dataset: form.dataset,
          environment: form.environment,
          metrics,
          data_kind: form.data_kind,
          notes: form.notes,
        }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) {
        setMsg(j.error ?? "Could not save this run.");
      } else {
        setRuns((p) => [...p, { ...j.experiment, metrics: j.experiment.metrics }]);
        setForm((f) => ({ ...f, name: "", variant: "", metrics: {}, notes: "" }));
        setMsg("Run recorded. Comparison tables and charts updated.");
      }
    } finally {
      setBusy(false);
    }
  }

  async function removeRun(id: number) {
    await fetch(`/api/experiments?id=${id}`, { method: "DELETE" });
    setRuns((p) => p.filter((r) => r.id !== id));
  }

  const exportCsv = () => {
    const lines = ["variant,name,dataset,data_kind,metric,value"];
    filtered.forEach((r) =>
      Object.entries(r.metrics).forEach(([k, v]) =>
        lines.push(`${r.variant},${r.name},${r.dataset},${r.data_kind},${k},${v}`),
      ),
    );
    download("experiment-runs.csv", lines.join("\n"), "text/csv");
  };

  return (
    <div className="space-y-5">
      <SectionHeading
        eyebrow="Experiment & Results"
        title="Experiment & Results"
        description="Record every run with an explicit data provenance label — measured, simulated, estimated or taken from a published baseline — then compare variants on the metrics that matter for the research question. Charts and statistics are generated from the recorded data, never typed in by hand."
        actions={
          <Button variant="secondary" onClick={exportCsv} disabled={!filtered.length}>
            <Download size={14} /> Export CSV
          </Button>
        }
      />

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,360px)]">
        <div className="space-y-4">
          <Card>
            <div className="flex flex-wrap items-center gap-3 px-5 py-3.5">
              <Field label="Project" className="min-w-[240px] flex-1">
                <select
                  className="select"
                  value={projectId}
                  onChange={(e) => {
                    const v = e.target.value ? Number(e.target.value) : "";
                    setProjectId(v);
                    setForm((f) => ({ ...f, project_id: v }));
                  }}
                >
                  <option value="">All projects</option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title}
                    </option>
                  ))}
                </select>
              </Field>
              <div className="flex items-end gap-4 pb-1">
                <div>
                  <p className="text-[10.5px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">Runs</p>
                  <p className="text-[18px] font-semibold leading-tight text-[var(--text)]">{filtered.length}</p>
                </div>
                <div>
                  <p className="text-[10.5px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">Measured</p>
                  <p className="text-[18px] font-semibold leading-tight text-[var(--success)]">
                    {filtered.filter((r) => r.data_kind === "measured").length}
                  </p>
                </div>
                <div>
                  <p className="text-[10.5px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">Metrics</p>
                  <p className="text-[18px] font-semibold leading-tight text-[var(--text)]">{metricKeys.length}</p>
                </div>
              </div>
            </div>
          </Card>

          {notes.length > 0 && (
            <div className="space-y-2">
              {notes.map((n, i) => (
                <InfoNote key={i} tone={n.tone === "ok" ? "ok" : n.tone === "bad" ? "bad" : n.tone === "warn" ? "warn" : "brand"} icon={<Info size={13} />}>
                  {n.text}
                </InfoNote>
              ))}
            </div>
          )}

          <Tabs
            value={tab}
            onChange={setTab}
            tabs={[
              { value: "table", label: "Run table" },
              { value: "charts", label: "Charts" },
              { value: "matrix", label: "Comparison" },
              { value: "analysis", label: "Interpretation" },
            ]}
          />

          {tab === "table" && (
            <Card className="overflow-hidden">
              <CardHeader title="Recorded runs" subtitle="Every row records its provenance label" icon={Table2} />
              {loading ? (
                <div className="p-5">
                  <Loader2 size={18} className="animate-spin text-[var(--text-muted)]" />
                </div>
              ) : !filtered.length ? (
                <EmptyState
                  icon={FlaskConical}
                  title="No runs recorded"
                  description="Add your first run from the panel on the right. Label it accurately — whether a number was measured, simulated, estimated, or copied from a published baseline."
                />
              ) : (
                <div className="overflow-x-auto border-t border-[var(--border)]">
                  <table className="w-full min-w-[820px] text-left">
                    <thead>
                      <tr className="border-b border-[var(--border)] bg-[var(--surface-2)]">
                        {["Run / Variant", "Provenance", "Dataset", ...metricKeys.map((k) => metricSpec(k)?.label ?? k), ""].map(
                          (h, i) => (
                            <th
                              key={i}
                              className="whitespace-nowrap px-3 py-2.5 text-[10.5px] font-bold uppercase tracking-wider text-[var(--text-muted)]"
                            >
                              {h}
                            </th>
                          ),
                        )}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border)]">
                      {filtered.map((r) => (
                        <tr key={r.id} className="hover:bg-[var(--surface-2)]">
                          <td className="px-3 py-3">
                            <p className="text-[12.5px] font-semibold text-[var(--text)]">{r.variant}</p>
                            <p className="text-[11px] text-[var(--text-muted)]">{r.name}</p>
                          </td>
                          <td className="px-3 py-3">
                            <Badge tone={KIND_TONE[r.data_kind] ?? "neutral"}>{r.data_kind}</Badge>
                          </td>
                          <td className="max-w-[160px] truncate px-3 py-3 text-[11.5px] text-[var(--text-secondary)]">
                            {r.dataset || "—"}
                          </td>
                          {metricKeys.map((k) => (
                            <td key={k} className="whitespace-nowrap px-3 py-3 text-[12px] tabular-nums text-[var(--text-secondary)]">
                              {r.metrics[k] !== undefined ? fmt(r.metrics[k], 2) : "—"}
                              {r.metrics[k] !== undefined && metricSpec(k)?.unit && (
                                <span className="ml-0.5 text-[10px] text-[var(--text-muted)]">{metricSpec(k)?.unit}</span>
                              )}
                            </td>
                          ))}
                          <td className="px-3 py-3">
                            <button
                              onClick={() => removeRun(r.id)}
                              className="grid size-6 place-items-center rounded-[5px] text-[var(--text-muted)] hover:bg-[var(--danger-bg)] hover:text-[var(--danger)]"
                              aria-label="Delete run"
                            >
                              <Trash2 size={12} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>
          )}

          {tab === "charts" && (
            <div className="space-y-4">
              {comparisons.length === 0 ? (
                <Card>
                  <EmptyState icon={BarChart3} title="No metrics to chart" description="Record runs with numeric metrics to generate charts." />
                </Card>
              ) : (
                comparisons.map((c) => (
                  <Card key={c.metric}>
                    <CardHeader
                      title={`${c.label}${c.unit ? ` (${c.unit})` : ""}`}
                      subtitle={`Best: ${c.best} · ${c.lowerIsBetter ? "lower is better" : "higher is better"}`}
                      icon={BarChart3}
                    />
                    <div className="px-3 pb-3">
                      <ResponsiveContainer width="100%" height={200}>
                        <BarChart data={c.values.map((v) => ({ variant: v.variant, value: v.value, unit: c.unit }))} margin={{ top: 4, right: 12, left: -18, bottom: 24 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                          <XAxis dataKey="variant" tick={{ fontSize: 10, fill: "var(--text-muted)" }} angle={-18} textAnchor="end" height={48} axisLine={false} tickLine={false} />
                          <YAxis tick={{ fontSize: 10, fill: "var(--text-muted)" }} axisLine={false} tickLine={false} />
                          <Tooltip content={<Tooltip2 />} cursor={{ fill: "var(--surface-3)" }} />
                          <Bar dataKey="value" name={c.label} radius={[4, 4, 0, 0]} maxBarSize={46}>
                            {c.values.map((v, i) => (
                              <Cell key={i} fill={v.variant === c.best ? "var(--chart-2)" : "var(--chart-1)"} />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="border-t border-[var(--border)] px-5 py-3">
                      <p className="mb-2 text-[10.5px] font-bold uppercase tracking-wider text-[var(--text-muted)]">Delta vs. best</p>
                      <div className="grid gap-1.5 sm:grid-cols-2">
                        {c.values.map((v) => (
                          <div key={v.variant} className="flex items-center justify-between rounded-[7px] bg-[var(--surface-2)] px-2.5 py-1.5">
                            <span className="truncate text-[11.5px] text-[var(--text-secondary)]">{v.variant}</span>
                            <span
                              className={cn(
                                "shrink-0 text-[11.5px] font-semibold tabular-nums",
                                v.variant === c.best ? "text-[var(--success)]" : "text-[var(--text-muted)]",
                              )}
                            >
                              {v.variant === c.best ? "best" : `${v.deltaPct > 0 ? "+" : ""}${v.deltaPct.toFixed(1)}%`}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </Card>
                ))
              )}

              {filtered.length > 1 && (
                <Card>
                  <CardHeader title="Metric profile across variants" subtitle="Mean of the recorded values per variant" icon={TrendingUp} />
                  <div className="px-3 pb-3">
                    <ResponsiveContainer width="100%" height={230}>
                      <LineChart data={chartData} margin={{ top: 8, right: 14, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                        <XAxis dataKey="variant" tick={{ fontSize: 10, fill: "var(--text-muted)" }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fontSize: 10, fill: "var(--text-muted)" }} axisLine={false} tickLine={false} />
                        <Tooltip content={<Tooltip2 />} />
                        <Legend wrapperStyle={{ fontSize: 11 }} iconType="circle" iconSize={6} />
                        {metricKeys.slice(0, 5).map((k, i) => (
                          <Line
                            key={k}
                            type="monotone"
                            dataKey={k}
                            name={metricSpec(k)?.label ?? k}
                            stroke={`var(--chart-${(i % 6) + 1})`}
                            strokeWidth={2}
                            dot={{ r: 3 }}
                          />
                        ))}
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </Card>
              )}
            </div>
          )}

          {tab === "matrix" && (
            <Card className="overflow-hidden">
              <CardHeader title="Comparison table" subtitle="Every metric, every variant, with the delta against the best" icon={Table2} />
              {!comparisons.length ? (
                <EmptyState icon={Table2} title="Nothing to compare yet" description="Record at least two runs with metrics." />
              ) : (
                <div className="overflow-x-auto border-t border-[var(--border)]">
                  <table className="w-full min-w-[640px] text-left">
                    <thead>
                      <tr className="border-b border-[var(--border)] bg-[var(--surface-2)]">
                        <th className="px-4 py-2.5 text-[10.5px] font-bold uppercase tracking-wider text-[var(--text-muted)]">Metric</th>
                        {rows.map((r, i) => (
                          <th key={i} className="px-4 py-2.5 text-[10.5px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                            {r.variant}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border)]">
                      {comparisons.map((c) => (
                        <tr key={c.metric} className="hover:bg-[var(--surface-2)]">
                          <td className="px-4 py-3">
                            <p className="text-[12.5px] font-medium text-[var(--text)]">{c.label}</p>
                            <p className="text-[10.5px] text-[var(--text-muted)]">
                              {c.lowerIsBetter ? "lower is better" : "higher is better"}
                            </p>
                          </td>
                          {c.values.map((v) => (
                            <td key={v.variant} className="px-4 py-3">
                              <p
                                className={cn(
                                  "text-[12.5px] font-semibold tabular-nums",
                                  v.variant === c.best ? "text-[var(--success)]" : "text-[var(--text)]",
                                )}
                              >
                                {fmt(v.value, 2)}
                                {c.unit && <span className="ml-0.5 text-[10px] font-normal text-[var(--text-muted)]">{c.unit}</span>}
                              </p>
                              {v.variant !== c.best && (
                                <p className="text-[10.5px] tabular-nums text-[var(--text-muted)]">
                                  {v.deltaPct > 0 ? "+" : ""}
                                  {v.deltaPct.toFixed(1)}% vs best
                                </p>
                              )}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>
          )}

          {tab === "analysis" && (
            <div className="space-y-4">
              <Card>
                <CardHeader title="Statistical guidance" subtitle="Applied to the comparison above" icon={Sigma} />
                <div className="space-y-3 px-5 pb-5">
                  {[
                    {
                      t: "Report medians and IQR, not means",
                      d: "Measurement distributions in systems work (latency, energy, throughput) are right-skewed. A single transient inflates the mean and changes the conclusion.",
                    },
                    {
                      t: "Use a paired design",
                      d: "Run both variants under identical conditions with the same seed and repetition index, then compare differences within each repetition. This cancels variance from data ordering.",
                    },
                    {
                      t: "Declare the primary metric in advance",
                      d: "With 4+ metrics and 3+ variants you will find something significant by chance. Pre-register one primary metric and apply Holm correction to the rest.",
                    },
                    {
                      t: "Report effect sizes, not only p-values",
                      d: "A paired effect size (median difference with bootstrap CI) tells the reader how large the difference is in the units they care about.",
                    },
                    {
                      t: "Never mix provenance classes in one comparison",
                      d: "A simulated row beside a measured row invites the reader to treat modelled numbers as empirical. Split the table or label it prominently.",
                    },
                    {
                      t: "Failures are data",
                      d: "Record rejected authentications, timeouts and failed joins as rows with their metrics set to their observed values. Dropping them biases the result.",
                    },
                  ].map((s) => (
                    <div key={s.t} className="flex gap-2.5">
                      <span className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-[4px] bg-[var(--info-bg)] text-[9.5px] font-bold text-[var(--info)]">
                        §
                      </span>
                      <div>
                        <p className="text-[12.5px] font-medium text-[var(--text)]">{s.t}</p>
                        <p className="mt-0.5 text-[11.5px] leading-relaxed text-[var(--text-secondary)]">{s.d}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>

              <Card>
                <CardHeader title="Interpretation" subtitle="Automatically derived from the recorded comparison" icon={Check} />
                <div className="px-5 pb-5">
                  {comparisons.length === 0 ? (
                    <p className="text-[12.5px] text-[var(--text-muted)]">Record runs to generate an interpretation.</p>
                  ) : (
                    <ul className="space-y-2">
                      {comparisons.slice(0, 6).map((c) => {
                        const best = c.values.find((v) => v.variant === c.best)!;
                        const others = c.values.filter((v) => v.variant !== c.best);
                        return (
                          <li key={c.metric} className="rounded-[9px] border border-[var(--border)] bg-[var(--surface-2)] p-3">
                            <p className="text-[12.5px] font-medium text-[var(--text)]">
                              {c.label}: <span className="text-[var(--success)]">{c.best}</span> achieved {fmt(best.value, 2)}
                              {c.unit}
                            </p>
                            {others.length > 0 && (
                              <p className="mt-1 text-[11.5px] leading-relaxed text-[var(--text-muted)]">
                                Compared with{" "}
                                {others
                                  .map(
                                    (o) =>
                                      `${o.variant} (${fmt(o.value, 2)}${c.unit}, ${o.deltaPct > 0 ? "+" : ""}${o.deltaPct.toFixed(1)}%)`,
                                  )
                                  .join("; ")}
                                . State the confidence interval and effect size before drawing a conclusion.
                              </p>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              </Card>
            </div>
          )}
        </div>

        {/* Add run panel */}
        <Card className="h-fit xl:sticky xl:top-[calc(var(--topbar-h)+16px)]">
          <CardHeader title="Record a run" subtitle="Every metric needs a provenance label" icon={Plus} />
          <div className="space-y-3.5 px-5 pb-5">
            <Field label="Run name">
              <input
                className="input"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="Loss injection — 20% downlink loss"
              />
            </Field>
            <Field label="Variant label" hint="The thing being compared, e.g. 'Baseline join' vs 'Ticket path'.">
              <input
                className="input"
                value={form.variant}
                onChange={(e) => setForm((f) => ({ ...f, variant: e.target.value }))}
                placeholder="Uplink-carried ticket"
              />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Dataset">
                <input
                  className="input"
                  value={form.dataset}
                  onChange={(e) => setForm((f) => ({ ...f, dataset: e.target.value }))}
                  placeholder="CICIDS2017"
                />
              </Field>
              <Field label="Provenance">
                <select
                  className="select"
                  value={form.data_kind}
                  onChange={(e) => setForm((f) => ({ ...f, data_kind: e.target.value }))}
                >
                  <option value="measured">Measured</option>
                  <option value="simulated">Simulated</option>
                  <option value="estimated">Estimated</option>
                  <option value="reported-baseline">Reported baseline</option>
                </select>
              </Field>
            </div>
            <Field label="Environment">
              <input
                className="input"
                value={form.environment}
                onChange={(e) => setForm((f) => ({ ...f, environment: e.target.value }))}
                placeholder="ESP32 + SX1276, isolated 868 MHz channel"
              />
            </Field>

            <div>
              <span className="label">Metrics</span>
              <div className="space-y-1.5">
                {METRIC_LIBRARY.map((m) => (
                  <div key={m.key} className="flex items-center gap-2">
                    <span className="w-[124px] shrink-0 truncate text-[11.5px] text-[var(--text-secondary)]">
                      {m.label}
                      {m.unit && <span className="text-[10px] text-[var(--text-muted)]"> ({m.unit})</span>}
                    </span>
                    <input
                      className="input h-8 text-[12px]"
                      type="number"
                      step="any"
                      value={form.metrics[m.key] ?? ""}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, metrics: { ...f.metrics, [m.key]: e.target.value } }))
                      }
                      placeholder="—"
                    />
                  </div>
                ))}
              </div>
            </div>

            <Field label="Notes">
              <textarea
                className="textarea min-h-[64px]"
                value={form.notes}
                onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                placeholder="30 repetitions, median reported. INA219 at 10 ms sampling."
              />
            </Field>

            {msg && (
              <InfoNote tone={msg.startsWith("Run recorded") ? "ok" : "warn"} icon={msg.startsWith("Run recorded") ? <Check size={13} /> : <AlertTriangle size={13} />}>
                {msg}
              </InfoNote>
            )}

            <Button variant="primary" className="w-full" onClick={addRun} disabled={busy}>
              {busy ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />} Record run
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
