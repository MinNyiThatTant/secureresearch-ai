/**
 * Paper Writing Studio — section scaffolding, evidence-traceability checks,
 * and export serialisers (LaTeX / BibTeX / Markdown / plain text).
 *
 * The assistant drafts structure and prompts for evidence; it never invents
 * citations. Every reference must come from the References Manager.
 */

export type SectionKey =
  | "abstract"
  | "introduction"
  | "background"
  | "problem"
  | "related"
  | "gap"
  | "objectives"
  | "method"
  | "design"
  | "setup"
  | "results"
  | "limitations"
  | "conclusion"
  | "references";

export const SECTIONS: { key: SectionKey; title: string; hint: string; words: number; ieee: string }[] = [
  { key: "abstract", title: "Abstract", hint: "Problem, gap, method, key measured result, contribution. 150–250 words, no citations.", words: 200, ieee: "" },
  { key: "introduction", title: "Introduction", hint: "Context → specific problem → why existing work fails → your contribution → paper structure.", words: 700, ieee: "I. INTRODUCTION" },
  { key: "background", title: "Background and Motivation", hint: "Technical background the reader needs; why the problem matters operationally.", words: 500, ieee: "II. BACKGROUND AND MOTIVATION" },
  { key: "problem", title: "Problem Statement", hint: "Formal statement of the problem, assumptions, and threat model.", words: 350, ieee: "III. PROBLEM STATEMENT AND THREAT MODEL" },
  { key: "related", title: "Related Work", hint: "Grouped by approach, not paper-by-paper. End each group with what it leaves open.", words: 800, ieee: "IV. RELATED WORK" },
  { key: "gap", title: "Research Gap", hint: "The specific unaddressed gap, with evidence from the literature — not an assertion.", words: 300, ieee: "V. RESEARCH GAP" },
  { key: "objectives", title: "Research Objectives", hint: "Numbered, measurable objectives that map to your evaluation.", words: 250, ieee: "VI. RESEARCH OBJECTIVES" },
  { key: "method", title: "Proposed Methodology", hint: "Design, threat model, algorithm, and why each choice was made.", words: 900, ieee: "VII. PROPOSED METHODOLOGY" },
  { key: "design", title: "System Design and Implementation", hint: "Architecture, components, implementation details sufficient for replication.", words: 800, ieee: "VIII. SYSTEM DESIGN AND IMPLEMENTATION" },
  { key: "setup", title: "Experimental Setup", hint: "Hardware, software versions, datasets, parameters, repetition count, seeds.", words: 600, ieee: "IX. EXPERIMENTAL SETUP" },
  { key: "results", title: "Results and Discussion", hint: "Tables and figures first, then interpretation. State effect sizes and CIs.", words: 900, ieee: "X. RESULTS AND DISCUSSION" },
  { key: "limitations", title: "Limitations", hint: "Honest scope limits and threats to validity. Reviewers look for this first.", words: 300, ieee: "XI. LIMITATIONS AND THREATS TO VALIDITY" },
  { key: "conclusion", title: "Conclusion and Future Work", hint: "What was shown, what it means, what remains.", words: 350, ieee: "XII. CONCLUSION AND FUTURE WORK" },
  { key: "references", title: "References", hint: "Generated from the References Manager — never hand-typed.", words: 0, ieee: "REFERENCES" },
];

export type DraftSections = Record<string, string>;

export type RefEntry = {
  id: number;
  title: string;
  authors: string;
  year: number | null;
  venue: string;
  doi: string;
  url: string;
  status?: string;
};

function splitAuthors(a: string) {
  return a
    .split(/[,;]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export function ieeeRef(r: RefEntry, n: number) {
  const authors = splitAuthors(r.authors);
  const fmt = authors.map((a) => {
    const parts = a.split(" ");
    if (parts.length === 1) return a;
    const last = parts.pop()!;
    const initials = parts.map((p) => `${p[0]}.`).join(" ");
    return `${initials} ${last}`;
  });
  const auth = fmt.length > 6 ? `${fmt.slice(0, 3).join(", ")}, et al.` : fmt.join(", ");
  const doi = r.doi ? ` doi: ${r.doi}.` : "";
  return `[${n}] ${auth}, "${r.title}," ${r.venue || "Preprint"}, ${r.year ?? "n.d."}.${doi}`;
}

export function apaRef(r: RefEntry) {
  const authors = splitAuthors(r.authors).map((a) => {
    const parts = a.split(" ");
    const last = parts.pop()!;
    const initials = parts.map((p) => `${p[0]}.`).join(" ");
    return `${last}, ${initials}`;
  });
  const auth = authors.length > 1 ? `${authors.slice(0, -1).join(", ")}, & ${authors[authors.length - 1]}` : authors[0] ?? "";
  return `${auth} (${r.year ?? "n.d."}). ${r.title}. ${r.venue || "Preprint"}.${r.doi ? ` https://doi.org/${r.doi}` : ""}`;
}

export function bibtexKey(r: RefEntry) {
  const first = splitAuthors(r.authors)[0]?.split(" ").pop() ?? "anon";
  const word = (r.title.split(/\s+/).find((w) => w.length > 3) ?? "work").replace(/[^a-zA-Z]/g, "");
  return `${first.toLowerCase().replace(/[^a-z]/g, "")}${r.year ?? ""}${word.toLowerCase()}`;
}

export function toBibtex(refs: RefEntry[]) {
  return refs
    .map((r) => {
      const type = /conference|proceedings|symposium|workshop/i.test(r.venue) ? "inproceedings" : "article";
      const fields = [
        `  title = {${r.title}}`,
        `  author = {${splitAuthors(r.authors).join(" and ")}}`,
        `  year = {${r.year ?? ""}}`,
        type === "inproceedings" ? `  booktitle = {${r.venue}}` : `  journal = {${r.venue}}`,
        r.doi ? `  doi = {${r.doi}}` : "",
        r.url ? `  url = {${r.url}}` : "",
      ].filter(Boolean);
      return `@${type}{${bibtexKey(r)},\n${fields.join(",\n")}\n}`;
    })
    .join("\n\n");
}

export function toLatex(title: string, sections: DraftSections, refs: RefEntry[]) {
  const body = SECTIONS.filter((s) => s.key !== "abstract" && s.key !== "references")
    .map((s) => {
      const t = sections[s.key]?.trim();
      if (!t) return "";
      const heading = s.key === "conclusion" ? "Conclusion and Future Work" : s.title;
      return `\\section{${heading}}\n${escapeLatex(t)}\n`;
    })
    .filter(Boolean)
    .join("\n");

  return `\\documentclass[conference]{IEEEtran}
\\usepackage{cite,amsmath,amssymb,graphicx,booktabs,url}
\\usepackage[hidelinks]{hyperref}
\\begin{document}

\\title{${escapeLatex(title)}}
\\author{\\IEEEauthorblockN{Author Name}
\\IEEEauthorblockA{Department, University\\\\
City, Country\\\\
email@example.edu}}
\\maketitle

\\begin{abstract}
${escapeLatex(sections.abstract ?? "")}
\\end{abstract}

\\begin{IEEEkeywords}
information security, ${escapeLatex((sections.keywords ?? "authentication, lightweight protocols").toString())}
\\end{IEEEkeywords}

${body}
\\begin{thebibliography}{99}
${refs.map((r, i) => `\\bibitem{ref${i + 1}} ${escapeLatex(ieeeRef(r, i + 1).replace(/^\[\d+\]\s*/, ""))}`).join("\n")}
\\end{thebibliography}

\\end{document}
`;
}

export function escapeLatex(s: string) {
  return s
    .replace(/\\/g, "\\textbackslash{}")
    .replace(/([&%$#_{}])/g, "\\$1")
    .replace(/~/g, "\\textasciitilde{}")
    .replace(/\^/g, "\\textasciicircum{}")
    .replace(/≥/g, "$\\geq$")
    .replace(/≤/g, "$\\leq$")
    .replace(/×/g, "$\\times$")
    .replace(/—/g, "---")
    .replace(/–/g, "--");
}

export function toMarkdown(title: string, sections: DraftSections, refs: RefEntry[]) {
  const parts = [`# ${title}`, ""];
  if (sections.abstract) parts.push("## Abstract", "", sections.abstract, "");
  for (const s of SECTIONS.filter((x) => x.key !== "abstract" && x.key !== "references")) {
    if (sections[s.key]?.trim()) parts.push(`## ${s.title}`, "", sections[s.key].trim(), "");
  }
  if (refs.length) {
    parts.push("## References", "");
    refs.forEach((r, i) => parts.push(ieeeRef(r, i + 1), ""));
  }
  return parts.join("\n");
}

export type IntegrityIssue = {
  severity: "error" | "warn" | "info";
  section: string;
  message: string;
  fix: string;
};

const OVERCLAIM = [
  /\bproves?\b/i,
  /\bguarantee(s|d)?\b/i,
  /\bfully secure\b/i,
  /\bunbreakable\b/i,
  /\bcompletely eliminates?\b/i,
  /\bnovel\b/i,
  /\bstate[- ]of[- ]the[- ]art\b/i,
  /\bsignificantly\b/i,
  /\balways\b/i,
  /\bnever\b/i,
];

export function checkIntegrity(sections: DraftSections, refs: RefEntry[], hasExperiments: boolean): IntegrityIssue[] {
  const issues: IntegrityIssue[] = [];
  const text = Object.entries(sections)
    .filter(([k]) => k !== "references")
    .map(([, v]) => v ?? "")
    .join("\n");

  // Citation markers must resolve.
  const cites = [...text.matchAll(/\[(\d+)\]/g)].map((m) => Number(m[1]));
  const maxCite = Math.max(0, ...cites);
  if (maxCite > refs.length) {
    issues.push({
      severity: "error",
      section: "All",
      message: `Citation marker [${maxCite}] has no matching entry — only ${refs.length} reference(s) are in the manager.`,
      fix: "Add the missing work in References Manager or remove the marker. Never cite a paper you have not added.",
    });
  }

  if (!refs.length) {
    issues.push({
      severity: "error",
      section: "References",
      message: "No references. A paper without a verified reference list cannot be submitted.",
      fix: "Add works from the Related Work Explorer (they carry verified DOIs) to the References Manager.",
    });
  }

  if (hasExperiments && !sections.results?.trim()) {
    issues.push({
      severity: "error",
      section: "Results and Discussion",
      message: "Experiments exist in the project but the Results section is empty.",
      fix: "Generate the results scaffold from Experiment & Results, then interpret each table.",
    });
  }
  if (!hasExperiments && sections.results?.trim()) {
    issues.push({
      severity: "warn",
      section: "Results and Discussion",
      message: "A Results section is written but no experiments are recorded in the project.",
      fix: "Record runs in Experiment & Results, or label these numbers explicitly as planned/projected.",
    });
  }

  for (const [key, value] of Object.entries(sections)) {
    if (!value) continue;
    const hits = OVERCLAIM.filter((re) => re.test(value));
    if (hits.length) {
      issues.push({
        severity: "warn",
        section: SECTIONS.find((s) => s.key === key)?.title ?? key,
        message: `Unhedged claim language detected (${hits.map((h) => h.source.replace(/\\b/g, "")).join(", ")}).`,
        fix: "Replace with a measured statement: what was observed, on what data, with what effect size.",
      });
    }
  }

  const wc = (s: string) => (s?.trim().match(/\S+/g) ?? []).length;
  if (sections.abstract && (wc(sections.abstract) < 120 || wc(sections.abstract) > 300)) {
    issues.push({
      severity: "info",
      section: "Abstract",
      message: `Abstract is ${wc(sections.abstract)} words; most venues expect 150–250.`,
      fix: "Trim background, keep the measured result and the contribution sentence.",
    });
  }

  if (sections.introduction && !/contribution/i.test(sections.introduction)) {
    issues.push({
      severity: "info",
      section: "Introduction",
      message: "No explicit contribution statement found in the Introduction.",
      fix: "Add a numbered list of contributions at the end of the Introduction.",
    });
  }

  if (sections.method && !/threat model/i.test(sections.method + (sections.problem ?? ""))) {
    issues.push({
      severity: "warn",
      section: "Proposed Methodology",
      message: "No threat model found in the methodology or problem statement.",
      fix: "State adversary capabilities, assets at risk, and what is out of scope.",
    });
  }

  return issues;
}

export function scaffoldSection(key: SectionKey, ctx: { title: string; problem: string; objectives: string[]; metrics: string[]; refs: RefEntry[] }): string {
  const c1 = ctx.refs[0] ? "[1]" : "[?]";
  const c2 = ctx.refs[1] ? "[2]" : "[?]";
  const map: Partial<Record<SectionKey, string>> = {
    abstract: `${ctx.problem ? ctx.problem.split(". ")[0] + "." : "State the problem in one sentence."} Existing work addresses this only partially ${c1}. This paper proposes and evaluates a mechanism that targets the specific limitation of …, measured against ${ctx.metrics.slice(0, 3).join(", ").toLowerCase()}. On ${"<dataset/hardware>"}, the proposed approach achieved <measured value> compared with <baseline value> (<effect size>, 95% CI <lo>–<hi>). The contribution is <one sentence: what is new, not how much it improved>.`,

    introduction: `Security practitioners in this domain face a concrete operational constraint: … . This matters because … .

A substantial body of work proposes mechanisms for this problem ${c1}, ${c2}. However, these approaches share a common assumption — that … — which does not hold in the deployment context targeted here.

This paper makes the following contributions:
1. A <mechanism> that removes the assumption of …;
2. An evaluation harness that reports <metric 1> and <metric 2> under identical conditions;
3. A public artefact (code, configuration, raw measurements) enabling replication.

The remainder of this paper is organised as follows. Section II provides background. Section III states the problem and threat model. Section IV reviews related work, and Section V identifies the gap. Sections VI–VIII describe the objectives, methodology and implementation. Section IX details the experimental setup, Section X reports results, and Sections XI–XII discuss limitations and conclusions.`,

    related: `Related work falls into three groups.

**Group A — <approach>.** ${c1} proposes … using …. The reported results are … . What this leaves open is … .

**Group B — <approach>.** ${c2} takes a different route, …. The key limitation, acknowledged by the authors, is … .

**Group C — <approach>.** … .

Across all three groups, the recurring unaddressed issue is …. Section V develops this into the specific research gap addressed here.`,

    gap: `The literature establishes three facts. First, …. Second, …. Third, ….

Taken together these leave a specific gap: no existing study reports <metric> for <condition>. This is not a claim that the problem is unstudied; it is the narrower claim that the combination of <condition A> and <condition B> has not been evaluated. The proposed work addresses exactly this combination.`,

    objectives: `The objectives of this research are:
${ctx.objectives.map((o, i) => `O${i + 1}. ${o}`).join("\n")}

Each objective maps to at least one evaluation metric (${ctx.metrics.slice(0, 4).join(", ")}), so that completion is measurable rather than asserted.`,

    setup: `**Hardware.** <device model, CPU, RAM>.
**Software.** <OS and version>, <runtime and version>, <library versions>.
**Datasets.** <name, version, licence, class distribution, split protocol>.
**Parameters.** <key hyperparameters and why they were chosen>.
**Protocol.** Each condition was executed <N> times with fixed seeds; raw logs and run manifests are released with the artefact.`,

    limitations: `This study has four limitations. First, the evaluation covers <scope> only; conclusions do not automatically transfer to <out-of-scope condition>. Second, <dataset or testbed> constrains external validity. Third, the threat model excludes <adversary class>. Fourth, the sample size of <N> limits the precision of the reported effect size. These limitations bound the claims made; they do not invalidate the measured comparisons, which hold under the stated conditions.`,

    conclusion: `This paper addressed <problem> by proposing <mechanism> and evaluating it under <conditions>. Measured against <baselines>, the approach achieved <result> at a cost of <cost>. The evidence supports the claim that <narrow claim>; it does not support the broader claim that <overclaim you are explicitly rejecting>.

Future work should (i) evaluate on <second condition>, (ii) extend the threat model to <adversary>, and (iii) test whether the result holds at <larger scale>.`,
  };
  return map[key] ?? `Write the ${key} section here. Keep every claim traceable to a reference, a measurement, or a clearly-labelled assumption.`;
}
