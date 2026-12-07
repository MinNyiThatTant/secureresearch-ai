/**
 * Experiment analysis: comparison statistics, confusion-matrix derivations,
 * and honest labelling of measured vs simulated vs estimated data.
 */

export type MetricRow = {
  variant: string;
  dataset?: string;
  dataKind: "measured" | "simulated" | "estimated" | "reported-baseline";
  metrics: Record<string, number>;
  notes?: string;
};

export type MetricSpec = { key: string; label: string; unit?: string; lowerIsBetter: boolean; group: "classification" | "performance" | "resource" };

export const METRIC_LIBRARY: MetricSpec[] = [
  { key: "accuracy", label: "Accuracy", unit: "%", lowerIsBetter: false, group: "classification" },
  { key: "precision", label: "Precision", unit: "%", lowerIsBetter: false, group: "classification" },
  { key: "recall", label: "Recall", unit: "%", lowerIsBetter: false, group: "classification" },
  { key: "f1", label: "F1-Score", unit: "%", lowerIsBetter: false, group: "classification" },
  { key: "fpr", label: "False Positive Rate", unit: "%", lowerIsBetter: true, group: "classification" },
  { key: "fnr", label: "False Negative Rate", unit: "%", lowerIsBetter: true, group: "classification" },
  { key: "authTime", label: "Authentication Time", unit: "ms", lowerIsBetter: true, group: "performance" },
  { key: "responseTime", label: "Response Time", unit: "ms", lowerIsBetter: true, group: "performance" },
  { key: "latencyP99", label: "p99 Latency", unit: "ms", lowerIsBetter: true, group: "performance" },
  { key: "cpu", label: "CPU Usage", unit: "%", lowerIsBetter: true, group: "resource" },
  { key: "memory", label: "Memory Usage", unit: "MB", lowerIsBetter: true, group: "resource" },
  { key: "netOverhead", label: "Network Overhead", unit: "bytes", lowerIsBetter: true, group: "resource" },
  { key: "energy", label: "Energy Consumption", unit: "mJ", lowerIsBetter: true, group: "resource" },
  { key: "throughput", label: "Throughput", unit: "flows/s", lowerIsBetter: false, group: "performance" },
  { key: "scalability", label: "Scalability (max nodes)", unit: "", lowerIsBetter: false, group: "performance" },
];

export function mean(xs: number[]) {
  return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0;
}
export function sd(xs: number[]) {
  if (xs.length < 2) return 0;
  const m = mean(xs);
  return Math.sqrt(xs.reduce((a, b) => a + (b - m) ** 2, 0) / (xs.length - 1));
}
export function median(xs: number[]) {
  if (!xs.length) return 0;
  const s = [...xs].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}
export function iqr(xs: number[]) {
  if (!xs.length) return [0, 0] as const;
  const s = [...xs].sort((a, b) => a - b);
  const q = (p: number) => s[Math.min(s.length - 1, Math.floor(p * (s.length - 1)))];
  return [q(0.25), q(0.75)] as const;
}

/** 95% CI of the mean using a t-approximation via the normal quantile for n>=30. */
export function ci95(xs: number[]) {
  if (xs.length < 2) return { lo: xs[0] ?? 0, hi: xs[0] ?? 0, half: 0 };
  const m = mean(xs);
  const se = sd(xs) / Math.sqrt(xs.length);
  const t = xs.length >= 30 ? 1.96 : xs.length >= 15 ? 2.13 : 2.26;
  const half = t * se;
  return { lo: m - half, hi: m + half, half };
}

export function metricSpec(key: string) {
  return METRIC_LIBRARY.find((m) => m.key === key);
}

export function deriveClassificationMetrics(counts: { tp: number; fp: number; tn: number; fn: number }) {
  const { tp, fp, tn, fn } = counts;
  const precision = tp + fp ? tp / (tp + fp) : 0;
  const recall = tp + fn ? tp / (tp + fn) : 0;
  const f1 = precision + recall ? (2 * precision * recall) / (precision + recall) : 0;
  const accuracy = tp + fp + tn + fn ? (tp + tn) / (tp + fp + tn + fn) : 0;
  const fpr = fp + tn ? fp / (fp + tn) : 0;
  const fnr = fn + tp ? fn / (fn + tp) : 0;
  const specificity = tn + fp ? tn / (tn + fp) : 0;
  return { precision, recall, f1, accuracy, fpr, fnr, specificity };
}

export type Comparison = {
  metric: string;
  label: string;
  unit?: string;
  lowerIsBetter: boolean;
  best: string;
  values: { variant: string; value: number; deltaVsBest: number; deltaPct: number }[];
};

export function compareRuns(runs: MetricRow[]): Comparison[] {
  const keys = new Set<string>();
  runs.forEach((r) => Object.keys(r.metrics).forEach((k) => keys.add(k)));
  return [...keys]
    .map((key) => {
      const spec = metricSpec(key);
      const lower = spec?.lowerIsBetter ?? true;
      const values = runs
        .filter((r) => typeof r.metrics[key] === "number")
        .map((r) => ({ variant: r.variant, value: r.metrics[key] }));
      if (!values.length) return null;
      const bestVal = lower ? Math.min(...values.map((v) => v.value)) : Math.max(...values.map((v) => v.value));
      const best = values.find((v) => v.value === bestVal)?.variant ?? "";
      return {
        metric: key,
        label: spec?.label ?? key,
        unit: spec?.unit,
        lowerIsBetter: lower,
        best,
        values: values.map((v) => ({
          ...v,
          deltaVsBest: v.value - bestVal,
          deltaPct: bestVal !== 0 ? ((v.value - bestVal) / Math.abs(bestVal)) * 100 : 0,
        })),
      } as Comparison;
    })
    .filter(Boolean) as Comparison[];
}

/** Welch's t statistic and an approximate two-sided p via the normal tail. */
export function welch(a: number[], b: number[]) {
  if (a.length < 2 || b.length < 2) return null;
  const ma = mean(a);
  const mb = mean(b);
  const va = sd(a) ** 2;
  const vb = sd(b) ** 2;
  const se = Math.sqrt(va / a.length + vb / b.length);
  if (se === 0) return null;
  const t = (ma - mb) / se;
  const p = 2 * (1 - normalCdf(Math.abs(t)));
  const pooled = Math.sqrt((va + vb) / 2);
  const d = pooled ? (ma - mb) / pooled : 0;
  return { t, p: Math.min(1, Math.max(0, p)), d, meanA: ma, meanB: mb };
}

function normalCdf(z: number) {
  // Abramowitz & Stegun 7.1.26
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const poly =
    t * (0.319381530 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  const cdf = 1 - (Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI)) * poly;
  return z >= 0 ? cdf : 1 - cdf;
}

export function interpret(comparisons: Comparison[], runs: MetricRow[]) {
  const notes: { tone: "ok" | "warn" | "bad" | "neutral"; text: string }[] = [];
  const kinds = new Set(runs.map((r) => r.dataKind));
  if (kinds.size > 1) {
    notes.push({
      tone: "warn",
      text: `This table mixes ${[...kinds].join(", ")} data. Cross-kind comparisons are indicative only — never present a simulated row next to a measured row without labelling it in the caption.`,
    });
  }
  if (kinds.has("simulated") || kinds.has("estimated")) {
    notes.push({
      tone: "warn",
      text: "Simulated/estimated rows must be captioned as such in the paper. Reviewers treat unlabelled simulated results as misconduct.",
    });
  }
  if (runs.length < 3) {
    notes.push({ tone: "warn", text: "Fewer than three variants compared — a reviewer will ask for a broader baseline set." });
  }
  for (const c of comparisons) {
    const spread = Math.max(...c.values.map((v) => v.value)) - Math.min(...c.values.map((v) => v.value));
    if (spread === 0) continue;
    const best = c.values.find((v) => v.variant === c.best)!;
    const worst = c.values.reduce((a, b) => ((c.lowerIsBetter ? b.value > a.value : b.value < a.value) ? b : a));
    const pct = Math.abs((worst.value - best.value) / (best.value || 1)) * 100;
    if (pct > 60) {
      notes.push({
        tone: "neutral",
        text: `${c.label}: a ${pct.toFixed(0)}% gap between best (${c.best}) and worst (${worst.variant}) is large — check that both ran under identical conditions before reporting it.`,
      });
    }
  }
  return notes;
}
