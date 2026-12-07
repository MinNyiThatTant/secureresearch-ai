/**
 * Methodology Designer — composes a defensible research design from the chosen
 * contribution type and constraints. Output includes a system architecture
 * (Mermaid), an experiment flow, and a phased work plan with acceptance criteria.
 */

export type ContributionKind =
  | "New Authentication Mechanism"
  | "Improved Security Architecture"
  | "Lightweight Cryptographic Method"
  | "Improved Vulnerability Detection"
  | "Novel Detection Algorithm"
  | "Performance Optimization"
  | "Security Evaluation Framework"
  | "New Dataset or Benchmark"
  | "Comparative Experimental Study"
  | "Context-Aware Security Model";

export type MethodInputs = {
  title: string;
  kind: ContributionKind | string;
  area: string;
  months: number;
  hardware: string[];
  languages: string[];
  threatModel: string;
};

export type MethodPlan = {
  design: { type: string; rationale: string; validityThreats: { threat: string; mitigation: string }[] };
  architecture: { nodes: { id: string; label: string; group: string }[]; edges: [string, string, string][]; mermaid: string };
  flow: { steps: { id: string; label: string; detail: string }[]; mermaid: string };
  sequence: string;
  algorithm: { name: string; pseudocode: string[]; complexity: string };
  math: { name: string; formula: string; explanation: string }[];
  dataCollection: { source: string; method: string; volume: string; ethics: string }[];
  environment: string[];
  implementationSteps: { week: string; step: string; output: string; acceptance: string }[];
  testing: { level: string; procedure: string; pass: string }[];
  metrics: { metric: string; why: string; target: string }[];
  statistics: { test: string; use: string; assumption: string }[];
};

const ARCH_BY_KIND: Record<string, { nodes: { id: string; label: string; group: string }[]; edges: [string, string, string][] }> = {
  auth: {
    nodes: [
      { id: "D", label: "End Device\n(ESP32 / sensor)", group: "device" },
      { id: "G", label: "Gateway /\nEdge Node", group: "edge" },
      { id: "S", label: "Auth Server\n(ticket issuer)", group: "server" },
      { id: "K", label: "Key Store\n(HMAC / ECC keys)", group: "server" },
      { id: "L", label: "Audit Log\n(append-only)", group: "server" },
      { id: "H", label: "Measurement\nHarness (INA219)", group: "test" },
    ],
    edges: [
      ["D", "G", "join request + ticket"],
      ["G", "S", "verify ticket"],
      ["S", "K", "key derivation"],
      ["S", "L", "session record"],
      ["S", "G", "session grant"],
      ["H", "D", "current draw"],
    ],
  },
  ml: {
    nodes: [
      { id: "P", label: "Traffic Capture\n(PCAP / flow)", group: "data" },
      { id: "F", label: "Feature Pipeline\n(flow stats)", group: "data" },
      { id: "M", label: "Detector\n(lightweight model)", group: "model" },
      { id: "A", label: "Drift Monitor\n(ADWIN)", group: "model" },
      { id: "E", label: "Evaluation\n(metrics + CI)", group: "eval" },
      { id: "B", label: "Baselines\n(re-implemented)", group: "eval" },
    ],
    edges: [
      ["P", "F", "flows"],
      ["F", "M", "feature vector"],
      ["M", "E", "predictions"],
      ["B", "E", "predictions"],
      ["M", "A", "score stream"],
      ["A", "M", "retrain signal"],
    ],
  },
  arch: {
    nodes: [
      { id: "U", label: "User /\nDevice", group: "client" },
      { id: "PEP", label: "Policy Enforcement\nPoint (VLAN ingress)", group: "edge" },
      { id: "PDP", label: "Policy Decision\nPoint (OPA)", group: "core" },
      { id: "IDP", label: "Identity Provider\n(Keycloak)", group: "core" },
      { id: "CACHE", label: "Signed Policy\nCache", group: "edge" },
      { id: "AUD", label: "Audit /\nTelemetry", group: "core" },
    ],
    edges: [
      ["U", "PEP", "request"],
      ["PEP", "PDP", "policy query"],
      ["PDP", "IDP", "identity claims"],
      ["PDP", "CACHE", "signed bundle"],
      ["CACHE", "PEP", "degraded-mode policy"],
      ["PEP", "AUD", "decision log"],
    ],
  },
  data: {
    nodes: [
      { id: "SRC", label: "Source Feeds\n(public / consented)", group: "data" },
      { id: "COL", label: "Collection\nPipeline", group: "data" },
      { id: "LAB", label: "Labelling\n(double-blind)", group: "data" },
      { id: "QA", label: "Quality Audit\n(inter-annotator κ)", group: "data" },
      { id: "REL", label: "Release\n(versioned + datasheet)", group: "output" },
    ],
    edges: [
      ["SRC", "COL", "raw items"],
      ["COL", "LAB", "candidates"],
      ["LAB", "QA", "labels"],
      ["QA", "REL", "accepted set"],
    ],
  },
};

function pickArch(kind: string) {
  if (/Authentication|Cryptographic|Context-Aware/i.test(kind)) return ARCH_BY_KIND.auth;
  if (/Detection|Algorithm|Optimization|Comparative/i.test(kind)) return ARCH_BY_KIND.ml;
  if (/Architecture|Framework/i.test(kind)) return ARCH_BY_KIND.arch;
  return ARCH_BY_KIND.data;
}

export function designMethodology(input: MethodInputs): MethodPlan {
  const arch = pickArch(input.kind);
  const isML = /Detection|Algorithm|Optimization|Comparative/i.test(input.kind);
  const isAuth = /Authentication|Cryptographic|Context-Aware/i.test(input.kind);

  const mermaidArch = [
    "flowchart LR",
    ...arch.nodes.map((n) => `  ${n.id}["${n.label.replace(/\n/g, "<br/>")}"]`),
    ...arch.edges.map(([a, b, l]) => `  ${a} -->|${l}| ${b}`),
  ].join("\n");

  const flowSteps = [
    { id: "S1", label: "Define threat model", detail: "State adversary capabilities, assets, and out-of-scope attacks before writing code." },
    { id: "S2", label: "Re-implement baselines", detail: "Reproduce ≥3 published baselines from their specifications under one harness." },
    { id: "S3", label: "Build prototype", detail: `Implement the proposed ${input.kind.toLowerCase()} on ${input.hardware[0] ?? "commodity hardware"}.` },
    { id: "S4", label: "Instrument", detail: "Add timing, resource, and outcome instrumentation with fixed sampling intervals." },
    { id: "S5", label: "Pilot run", detail: "Run 5 pilot repetitions to estimate variance and set the required repetition count." },
    { id: "S6", label: "Full experiment", detail: "Run all conditions with ≥30 repetitions; store raw output untouched." },
    { id: "S7", label: "Statistical analysis", detail: "Report medians, IQR, and a pre-declared significance test with effect sizes." },
    { id: "S8", label: "Threats to validity", detail: "Write the threats section before interpreting results." },
  ];
  const mermaidFlow = ["flowchart TD", ...flowSteps.map((s, i) => `  ${s.id}["${s.label}"]${i < flowSteps.length - 1 ? ` --> ${flowSteps[i + 1].id}` : ""}`)].join("\n");

  const sequence = [
    "sequenceDiagram",
    "  participant R as Researcher",
    "  participant H as Harness",
    "  participant S as System Under Test",
    "  participant L as Raw Log",
    "  R->>H: start run(config_id, seed)",
    "  H->>S: initialise(isolated env)",
    "  loop N repetitions",
    "    H->>S: execute scenario",
    "    S-->>H: outcome + timings",
    "    H->>L: append raw record",
    "  end",
    "  H-->>R: run_id + artefact hash",
    "  R->>R: analyse (no manual editing of raw data)",
  ].join("\n");

  const algorithm = isML
    ? {
        name: "Bounded-Cost Detection Loop",
        pseudocode: [
          "Input: flow stream X, model M, budget B (ms p99), drift detector D",
          "state: buffer ← ∅, M ← M0",
          "for each flow x_t in X do",
          "  f ← extract_features(x_t)                  # O(k)",
          "  ŷ ← M.predict(f)                            # bounded by B",
          "  emit(ŷ, latency = timer())",
          "  buffer ← buffer ∪ {(f, ŷ)}",
          "  if D.drift_detected(ŷ) and cost(M.retrain) < B_retrain then",
          "    M ← M.update(buffer)                      # bounded update",
          "    buffer ← ∅",
          "  end if",
          "end for",
        ],
        complexity: "Per-flow O(k) for feature extraction + O(d) inference; retraining amortised over the drift interval and bounded by a fixed wall-clock budget.",
      }
    : {
        name: "Ticket-Based Resumption (illustrative)",
        pseudocode: [
          "Input: device key K_d, server key K_s, nonce counter c, loss estimate p̂",
          "Enrol: server stores H(K_d) and initial counter c0",
          "Uplink(device):",
          "  t ← MAC(K_d, c ‖ payload ‖ timestamp)",
          "  send(payload ‖ c ‖ t)                       # ticket travels in uplink",
          "Server:",
          "  if c ≤ last_seen(c) then reject_replay()",
          "  if MAC_verify(K_d, c, payload, t) = false then reject()",
          "  last_seen(c) ← c",
          "  accept()",
          "Lifetime policy:",
          "  TTL ← TTL_base × (1 - p̂)                   # shorter TTL as loss rises",
          "  return TTL",
        ],
        complexity: "One MAC verification per uplink; no server-initiated downlink, so cost is independent of loss rate.",
      };

  const math = isML
    ? [
        {
          name: "Recall at fixed false-positive rate",
          formula: "R@FPR=α = max{ R(θ) : FPR(θ) ≤ α }",
          explanation:
            "Reporting recall at a fixed FPR is the operationally meaningful summary; a single F1 hides the trade-off an analyst actually faces.",
        },
        {
          name: "Drift-adjusted performance retention",
          formula: "ρ = F1(t_n) / F1(t_1)",
          explanation: "Retention across the evaluation window; values well below 1 indicate the model is not operationally stable.",
        },
        {
          name: "Paired effect size",
          formula: "d_z = mean(Δ) / sd(Δ),  Δ_i = metric_A,i − metric_B,i",
          explanation: "Use a paired design with identical seeds per repetition so variance from data ordering cancels.",
        },
      ]
    : [
        {
          name: "Energy per authenticated session",
          formula: "E_s = Σ (V · I_j · Δt)  over the session window",
          explanation:
            "Integrate sampled current at fixed V over the full handshake window, including radio-on time; report median and IQR.",
        },
        {
          name: "Availability under outage",
          formula: "A = 1 − (downtime_seconds / observation_seconds)",
          explanation: "Degraded-mode claims must be backed by a measured availability figure, not an assertion.",
        },
        {
          name: "Cost-normalised improvement",
          formula: "η = (metric_new − metric_base) / (cost_new − cost_base)",
          explanation: "Prevents claiming a win when the improvement came with disproportionate resource cost.",
        },
      ];

  const weeks = Math.max(8, Math.round((input.months * 4.3) / 1));
  const plan: MethodPlan["implementationSteps"] = [
    { week: "W1–W2", step: "Literature triage and threat model", output: "Annotated bibliography (≥20 works), written threat model", acceptance: "Supervisor-readable threat model with explicit out-of-scope list" },
    { week: "W3–W4", step: "Baseline re-implementation", output: "3 baselines reproducing published numbers within ±5%", acceptance: "Baseline table matches source papers or discrepancy explained" },
    { week: `W5–W${Math.max(8, Math.round(weeks * 0.45))}`, step: "Prototype build", output: `Working ${input.kind.toLowerCase()} on ${input.hardware[0] ?? "target hardware"}`, acceptance: "End-to-end happy path executes unattended" },
    { week: `W${Math.round(weeks * 0.45) + 1}–W${Math.round(weeks * 0.62)}`, step: "Instrumentation and pilot", output: "Harness + variance estimate", acceptance: "Pilot CV < 15% on primary metric" },
    { week: `W${Math.round(weeks * 0.62) + 1}–W${Math.round(weeks * 0.82)}`, step: "Full experiment matrix", output: "Raw dataset + run manifests", acceptance: "All conditions × ≥30 repetitions complete" },
    { week: `W${Math.round(weeks * 0.82) + 1}–W${weeks}`, step: "Analysis and writing", output: "Results section, figures, threats to validity", acceptance: "Every claim traceable to a run_id" },
  ];

  return {
    design: {
      type: isML ? "Quantitative, controlled comparative experiment" : "Design-science research with empirical evaluation",
      rationale: isML
        ? "A controlled comparison holding compute budget and data fixed is the only design that isolates the effect of the proposed method from confounds."
        : "Design-science produces an artefact; empirical evaluation of that artefact is what makes the contribution defensible rather than descriptive.",
      validityThreats: [
        { threat: "Internal validity — measurement drift", mitigation: "Interleave conditions (A/B/A/B) rather than blocking, and log ambient conditions." },
        { threat: "External validity — dataset or hardware specificity", mitigation: "Evaluate on ≥2 datasets or 2 device classes; state the transfer limits explicitly." },
        { threat: "Construct validity — metric mismatch", mitigation: "Justify each metric against the operational decision it informs." },
        { threat: "Conclusion validity — multiple comparisons", mitigation: "Pre-register the primary metric; apply Holm correction to secondary tests." },
      ],
    },
    architecture: { ...arch, mermaid: mermaidArch },
    flow: { steps: flowSteps, mermaid: mermaidFlow },
    sequence,
    algorithm,
    math,
    dataCollection: [
      {
        source: isML ? "Public benchmark datasets" : "Controlled testbed runs",
        method: isML
          ? "Download, verify checksums, and preserve original train/test ordering where temporal."
          : "Instrumented repetitions in an isolated environment with fixed seeds and logged configuration.",
        volume: isML ? "All flows in the retained time window; report class distribution" : "≥30 repetitions per condition",
        ethics: isML
          ? "Respect dataset licences; no re-identification attempts on flow data."
          : "No live third-party systems; written approval for any network you do not own.",
      },
    ],
    environment: [
      "Ubuntu 22.04 LTS (or WSL2) on the research workstation",
      "Docker for reproducible dependency pinning",
      "Git with tagged releases per experiment batch",
      ...input.hardware.map((h) => `${h} — target deployment class`),
      ...input.languages.map((l) => `${l} toolchain`),
    ],
    implementationSteps: plan,
    testing: [
      { level: "Unit", procedure: "Test each protocol step / feature extractor against fixed vectors", pass: "100% of vectors match; no network access required" },
      { level: "Integration", procedure: "Run the full pipeline end-to-end on a synthetic scenario", pass: "Deterministic output for a fixed seed" },
      { level: "Performance", procedure: "Measure p50/p99 latency and peak memory under load", pass: "Within the declared budget with margin" },
      { level: "Security", procedure: "Replay, tamper, and bypass attempts against the prototype", pass: "All attempts rejected and logged" },
      { level: "Reproducibility", procedure: "Fresh clone → build → run on a clean machine", pass: "Same metrics within stated tolerance" },
    ],
    metrics: isML
      ? [
          { metric: "F1-Score", why: "Balanced summary for imbalanced classes", target: "Report with 95% CI; compare to best baseline" },
          { metric: "False Positive Rate", why: "Drives analyst workload — the operational bottleneck", target: "< 1% at the chosen operating point" },
          { metric: "p99 inference latency", why: "Determines inline feasibility", target: "Within the declared compute budget" },
          { metric: "Memory usage", why: "Constrains deployment on SBCs", target: "Fits the target device with headroom" },
        ]
      : [
          { metric: "Authentication time", why: "Directly affects user and device behaviour", target: "Median reported with IQR" },
          { metric: "Energy consumption", why: "Binding constraint for battery devices", target: "Measured, not modelled" },
          { metric: "Network overhead", why: "Airtime is regulated and scarce", target: "Bytes per session reported" },
          { metric: "CPU usage", why: "Constrains gateway sizing", target: "Peak and mean reported" },
        ],
    statistics: [
      { test: "Mann–Whitney U", use: "Compare two conditions when normality is not assumed", assumption: "Independent samples; report rank-biserial effect size" },
      { test: "Wilcoxon signed-rank", use: "Paired comparison across identical seeds", assumption: "Paired design; report median difference with CI" },
      { test: "Bootstrap CI (10k resamples)", use: "Confidence intervals for any metric", assumption: "Exchangeability within condition" },
      { test: "Holm–Bonferroni", use: "Correct for multiple secondary metrics", assumption: "Declare the primary metric in advance" },
    ],
  };
}
