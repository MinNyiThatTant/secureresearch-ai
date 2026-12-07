import { corpus, type CorpusPaper } from "./corpus";

/**
 * Research Gap Finder.
 *
 * Takes a problem statement (or an idea payload) and produces:
 *  - retrieved related work (lexical BM25-style ranking over the curated corpus)
 *  - a comparison matrix
 *  - coverage analysis: which sub-problems are addressed vs. unaddressed
 *  - a contribution-gap map with confidence + what evidence is missing
 *
 * Confidence is explicitly a heuristic over retrieved evidence, never a truth claim.
 */

export type RankedPaper = { paper: CorpusPaper; score: number; matched: string[] };

const STOP = new Set(
  "a an the of for and or in on to with without using based via is are be as at by from into than that this these those we our their it its not no can may".split(
    " ",
  ),
);

function tokenize(s: string) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 2 && !STOP.has(t));
}

export function rankPapers(query: string, areaFilter?: string, limit = 8): RankedPaper[] {
  const qTokens = tokenize(query);
  if (!qTokens.length) {
    return corpus
      .filter((p) => !areaFilter || areaFilter === "all" || p.areas.includes(areaFilter))
      .slice(0, limit)
      .map((paper) => ({ paper, score: 0, matched: [] }));
  }

  const N = corpus.length;
  const df = new Map<string, number>();
  const docs = corpus.map((p) => {
    const text = `${p.title} ${p.abstract} ${p.keywords.join(" ")} ${p.areas.join(" ")} ${p.gaps.join(" ")}`;
    const toks = tokenize(text);
    const set = new Set(toks);
    for (const t of set) df.set(t, (df.get(t) ?? 0) + 1);
    return { p, toks };
  });

  const results: RankedPaper[] = docs.map(({ p, toks }) => {
    const tf = new Map<string, number>();
    for (const t of toks) tf.set(t, (tf.get(t) ?? 0) + 1);
    let score = 0;
    const matched: string[] = [];
    for (const q of qTokens) {
      const f = tf.get(q) ?? 0;
      if (!f) continue;
      const idf = Math.log(1 + (N - (df.get(q) ?? 0) + 0.5) / ((df.get(q) ?? 0) + 0.5));
      const k1 = 1.4;
      const b = 0.7;
      const len = toks.length / 90;
      score += idf * ((f * (k1 + 1)) / (f + k1 * (1 - b + b * len)));
      matched.push(q);
    }
    // area boost
    if (areaFilter && areaFilter !== "all" && p.areas.includes(areaFilter)) score += 2.2;
    // title boost
    const titleToks = new Set(tokenize(p.title));
    for (const q of qTokens) if (titleToks.has(q)) score += 0.9;
    return { paper: p, score, matched: [...new Set(matched)] };
  });

  return results
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

export type MatrixRow = {
  id: string;
  title: string;
  authors: string;
  year: number;
  venue: string;
  objective: string;
  method: string;
  tech: string;
  results: string;
  limitations: string;
  gaps: string;
  doi: string;
  url: string;
};

export function buildMatrix(papers: CorpusPaper[]): MatrixRow[] {
  return papers.map((p) => ({
    id: p.id,
    title: p.title,
    authors: p.authors.join(", "),
    year: p.year,
    venue: p.venue,
    objective: p.objective,
    method: p.method,
    tech: p.tech.join(", "),
    results: p.results,
    limitations: p.limitations,
    gaps: p.gaps.join(" • "),
    doi: p.doi,
    url: p.url,
  }));
}

export type CoverageAspect = {
  aspect: string;
  addressedBy: string[];
  coverage: "well-covered" | "partial" | "absent";
  note: string;
};

const ASPECTS: { aspect: string; test: (p: CorpusPaper) => boolean; note: string }[] = [
  {
    aspect: "Formal security analysis",
    test: (p) => /formal|verification|BAN|AVISPA|proof|adversary/i.test(`${p.method} ${p.abstract}`),
    note: "Formal or adversarial analysis of the proposed mechanism.",
  },
  {
    aspect: "Empirical measurement on real hardware",
    test: (p) => /measured|deploy|prototype|FPGA|Cortex|SBC|Pi|hardware/i.test(`${p.method} ${p.results}`) && !/simulation only/i.test(p.limitations),
    note: "Numbers produced by measurement rather than simulation or modelling.",
  },
  {
    aspect: "Energy / resource cost reported",
    test: (p) => /energy|power|battery|CPU|memory|RAM|footprint/i.test(`${p.results} ${p.abstract}`),
    note: "Cost side of the trade-off is quantified.",
  },
  {
    aspect: "Temporal or drift-aware evaluation",
    test: (p) => /temporal|time-ordered|drift|stream|incremental/i.test(`${p.method} ${p.abstract} ${p.results}`),
    note: "Evaluation respects the time ordering of real data.",
  },
  {
    aspect: "Low-resource / developing-region context",
    test: (p) => /developing|rural|low-resource|low-literacy|intermittent|offline/i.test(`${p.abstract} ${p.objective}`),
    note: "Explicitly targets constrained deployment contexts.",
  },
  {
    aspect: "Reproducibility artefact released",
    test: (p) => /reproduc|artefact|open|dataset|benchmark|package/i.test(`${p.abstract} ${p.results}`),
    note: "Code, data or protocol released for replication.",
  },
  {
    aspect: "Human factors / usability evaluated",
    test: (p) => /usability|user study|participants|usability study|think-aloud/i.test(`${p.method} ${p.abstract}`),
    note: "Real users measured, not assumed.",
  },
];

export function analyseCoverage(papers: CorpusPaper[]): CoverageAspect[] {
  return ASPECTS.map((a) => {
    const hit = papers.filter(a.test);
    const ratio = papers.length ? hit.length / papers.length : 0;
    return {
      aspect: a.aspect,
      addressedBy: hit.map((p) => p.id),
      coverage: ratio >= 0.6 ? "well-covered" : ratio > 0 ? "partial" : "absent",
      note: a.note,
    };
  });
}

export type GapCandidate = {
  id: string;
  statement: string;
  type: "empirical" | "methodological" | "contextual" | "evaluative";
  supportingPapers: string[];
  confidence: number;
  noveltyRisk: "low" | "medium" | "high";
  whatIsMissing: string;
  howToClose: string;
};

export function deriveGaps(papers: CorpusPaper[]): GapCandidate[] {
  const out: GapCandidate[] = [];
  const push = (g: Omit<GapCandidate, "id">) => out.push({ id: `g${out.length + 1}`, ...g });

  const simOnly = papers.filter((p) => /simulation only|no deployment|not measured|estimated, not measured|emulated/i.test(p.limitations));
  if (simOnly.length) {
    push({
      statement:
        "Reported gains are derived from simulation or analytical cost models rather than measured execution on the target hardware.",
      type: "empirical",
      supportingPapers: simOnly.map((p) => p.id),
      confidence: Math.min(90, 55 + simOnly.length * 10),
      noveltyRisk: "low",
      whatIsMissing: "Measured latency/energy/throughput on commodity hardware under realistic loss and load.",
      howToClose:
        "Instrument the same protocol on real devices, report median + IQR over ≥30 repetitions, and publish the raw traces.",
    });
  }

  const noCost = papers.filter((p) => !/energy|power|battery|CPU|memory|latency|throughput|cost/i.test(`${p.results} ${p.abstract}`));
  if (noCost.length >= 2) {
    push({
      statement:
        "Security properties are demonstrated, but the operational cost (energy, latency, memory) of achieving them is not quantified.",
      type: "evaluative",
      supportingPapers: noCost.map((p) => p.id),
      confidence: Math.min(85, 50 + noCost.length * 9),
      noveltyRisk: "low",
      whatIsMissing: "A cost side to the security trade-off, measured on the deployment class that matters.",
      howToClose: "Add an instrumentation harness and report cost per authenticated session, not just cryptographic cycles.",
    });
  }

  const staticEval = papers.filter((p) => !/temporal|time-ordered|drift|stream|incremental/i.test(`${p.method} ${p.results}`));
  if (staticEval.length >= 3) {
    push({
      statement:
        "Evaluation relies on static, randomly split data; behaviour under distribution shift over time is unmeasured.",
      type: "methodological",
      supportingPapers: staticEval.map((p) => p.id),
      confidence: Math.min(88, 52 + staticEval.length * 8),
      noveltyRisk: "medium",
      whatIsMissing: "Time-ordered evaluation with an explicit drift scenario and retraining budget.",
      howToClose: "Re-run the same pipeline with chronological splits and report performance retention per time window.",
    });
  }

  const noContext = papers.filter((p) => !/developing|rural|low-resource|low-literacy|intermittent|offline/i.test(`${p.abstract} ${p.objective}`));
  if (noContext.length >= 3) {
    push({
      statement:
        "Proposed mechanisms assume reliable connectivity and mature infrastructure; degraded-mode behaviour is unspecified.",
      type: "contextual",
      supportingPapers: noContext.map((p) => p.id),
      confidence: Math.min(80, 48 + noContext.length * 7),
      noveltyRisk: "medium",
      whatIsMissing: "An explicit fallback policy with bounded risk when the trusted component is unreachable.",
      howToClose: "Define staleness bounds, measure availability under induced outages, and report the security cost of the fallback.",
    });
  }

  const noBaselineBreadth = papers.filter((p) => /no comparison|not compared|no baseline/i.test(p.limitations));
  if (noBaselineBreadth.length) {
    push({
      statement:
        "Comparisons are drawn against few or non-reproducible baselines, so effect sizes are not trustworthy.",
      type: "methodological",
      supportingPapers: noBaselineBreadth.map((p) => p.id),
      confidence: 62,
      noveltyRisk: "low",
      whatIsMissing: "At least three independently re-implemented baselines evaluated under identical conditions.",
      howToClose: "Re-implement baselines from published specifications, publish your implementation, and report per-baseline variance.",
    });
  }

  const noUsers = papers.filter((p) => /no user|not evaluated with|participants|small participant/i.test(p.limitations));
  if (noUsers.length) {
    push({
      statement:
        "Security mechanisms are evaluated technically but never with the humans who must use them.",
      type: "evaluative",
      supportingPapers: noUsers.map((p) => p.id),
      confidence: 58,
      noveltyRisk: "medium",
      whatIsMissing: "A usability measurement with a pre-registered protocol and honest sample-size reporting.",
      howToClose: "Run a task-based study, report completion/error rates with confidence intervals, and state the sample limitation.",
    });
  }

  return out.slice(0, 6);
}

export type NoveltyCheck = {
  verdict: "supported" | "partially-supported" | "unsupported" | "insufficient-evidence";
  score: number;
  rationale: string[];
  collidingPapers: { id: string; title: string; why: string }[];
  requiredEvidence: string[];
};

/**
 * Contribution Validation: does the literature retrieved actually support a
 * novelty claim? Deliberately conservative — it will refuse to certify novelty
 * when retrieval coverage is thin.
 */
export function validateNovelty(claim: string, papers: CorpusPaper[]): NoveltyCheck {
  const claimTokens = new Set(tokenize(claim));
  const collisions: NoveltyCheck["collidingPapers"] = [];

  for (const p of papers) {
    const pTokens = new Set(tokenize(`${p.title} ${p.abstract} ${p.keywords.join(" ")} ${p.gaps.join(" ")}`));
    let overlap = 0;
    for (const t of claimTokens) if (pTokens.has(t)) overlap++;
    const ratio = claimTokens.size ? overlap / claimTokens.size : 0;
    if (ratio > 0.34) {
      collisions.push({
        id: p.id,
        title: p.title,
        why: `Shares ${Math.round(ratio * 100)}% of the claim's key terms with this work (${p.year}); verify that your mechanism differs in construction, not only in evaluation.`,
      });
    }
  }

  const rationale: string[] = [];
  let score = 50;

  if (papers.length < 3) {
    return {
      verdict: "insufficient-evidence",
      score: 20,
      rationale: [
        `Only ${papers.length} paper(s) retrieved for this claim. Novelty cannot be certified from a corpus this thin.`,
        "Expand the search (different terminology, adjacent venues) before making a novelty statement in a paper.",
      ],
      collidingPapers: collisions,
      requiredEvidence: [
        "A documented search protocol (queries, databases, date range, inclusion criteria)",
        "At least 10 closely related works screened, with the 3 nearest read in full",
      ],
    };
  }

  if (collisions.length >= 2) {
    score -= 18 * collisions.length;
    rationale.push(
      `${collisions.length} retrieved works overlap substantially with the claim. At least one likely proposes a related mechanism.`,
    );
  } else if (collisions.length === 1) {
    score -= 8;
    rationale.push("One closely related work was retrieved; your differentiation must be explicit and mechanistic.");
  } else {
    score += 12;
    rationale.push("No retrieved work overlaps substantially on the claim's key terms.");
  }

  const gapBearing = papers.filter((p) => p.gaps.length > 0).length;
  if (gapBearing >= 3) {
    score += 14;
    rationale.push(`${gapBearing} retrieved works document explicit open limitations that your claim could address.`);
  }

  const recency = papers.filter((p) => p.year >= new Date().getFullYear() - 4).length;
  if (recency >= 2) {
    score += 8;
    rationale.push("Retrieved evidence includes recent work, reducing the risk of an already-published solution.");
  } else {
    score -= 6;
    rationale.push("Few recent works retrieved — the area may have moved on since these publications.");
  }

  score = Math.max(5, Math.min(94, score));
  const verdict: NoveltyCheck["verdict"] =
    score >= 72 ? "supported" : score >= 52 ? "partially-supported" : "unsupported";

  rationale.push(
    "This is a heuristic assessment over retrieved evidence, not a guarantee. A formal novelty claim requires a documented systematic search and full-text reading of the nearest works.",
  );

  return {
    verdict,
    score,
    rationale,
    collidingPapers: collisions,
    requiredEvidence: [
      "Name the specific mechanism that differs (construction, assumption, or threat model), not the evaluation.",
      "Show the nearest 3 works' limitations in a comparison table.",
      "State the conditions under which your claim would be falsified.",
    ],
  };
}
