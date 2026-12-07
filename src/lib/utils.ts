import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function fmt(n: number, digits = 0) {
  if (!isFinite(n)) return "—";
  return n.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

export function fmtCompact(n: number) {
  if (n >= 1000) return `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}k`;
  return String(n);
}

export function pct(n: number, digits = 0) {
  return `${n.toFixed(digits)}%`;
}

export function relativeDate(iso: string) {
  const d = new Date(iso.includes("T") ? iso : iso.replace(" ", "T") + "Z");
  const diff = Date.now() - d.getTime();
  const mins = Math.round(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.round(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export const STAGE_ORDER = [
  "idea",
  "literature",
  "gap",
  "contribution",
  "methodology",
  "implementation",
  "experiment",
  "writing",
  "review",
] as const;

export const STAGE_LABEL: Record<string, string> = {
  idea: "Idea Discovery",
  literature: "Literature Review",
  gap: "Gap Analysis",
  contribution: "Contribution",
  methodology: "Methodology",
  implementation: "Implementation",
  experiment: "Experimentation",
  writing: "Paper Draft",
  review: "Final Review",
};

export const STAGE_INDEX: Record<string, number> = Object.fromEntries(STAGE_ORDER.map((s, i) => [s, i]));

export function difficultyTone(d: string): "ok" | "warn" | "bad" | "brand" | "violet" | "neutral" {
  if (d === "undergraduate") return "ok";
  if (d === "masters") return "brand";
  if (d === "phd") return "violet";
  return "neutral";
}

export function statusTone(s: string): "ok" | "warn" | "bad" | "brand" | "violet" | "neutral" {
  switch (s) {
    case "active":
      return "brand";
    case "completed":
      return "ok";
    case "paused":
      return "warn";
    case "archived":
      return "neutral";
    default:
      return "neutral";
  }
}

export function download(filename: string, content: string, mime = "text/plain;charset=utf-8") {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
}
