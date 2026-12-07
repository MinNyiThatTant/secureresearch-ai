/**
 * Research Idea Discovery Engine.
 *
 * This is a deterministic, knowledge-grounded generator: it composes an idea from
 * a hand-curated problem catalogue (each problem records its real-world evidence
 * basis, the specific gap it exploits, and a measurable evaluation plan) plus the
 * researcher's constraints (languages, hardware, duration, budget, venue).
 *
 * Nothing here is presented as verified literature. Every generated idea is tagged
 * `origin: "ai-hypothesis"` and the UI separates it from cited evidence.
 */

export type IdeaInputs = {
  area: string;
  domain: string;
  difficulty: "undergraduate" | "masters" | "phd" | string;
  languages: string[];
  hardware: string[];
  software: string[];
  months: number;
  budgetUsd: number;
  venue: "workshop" | "conference" | "journal-q2" | "journal-q1" | string;
  context?: "global" | "myanmar" | string;
};

export type ResearchIdea = {
  id: string;
  origin: "ai-hypothesis";
  title: string;
  area: string;
  domain: string;
  difficulty: string;
  background: string;
  problemStatement: string;
  motivation: string;
  objectives: string[];
  questions: string[];
  challenges: { challenge: string; why: string }[];
  gap: { statement: string; evidence: string; corpusIds: string[]; confidence: number };
  solution: { approach: string; components: string[]; noveltyClaim: string };
  contributions: { kind: string; detail: string }[];
  feasibility: {
    score: number;
    level: string;
    hardwareOk: boolean;
    skillOk: boolean;
    budgetOk: boolean;
    timeOk: boolean;
    notes: string[];
    estimatedWeeks: number;
    estimatedCostUsd: number;
  };
  tools: { name: string; role: string; cost: string }[];
  outcomes: string[];
  metrics: string[];
  datasets: string[];
  risks: { risk: string; mitigation: string }[];
  venueFit: { venue: string; fit: number; reason: string };
  ethics: string;
  myanmarRelevance?: string;
};

type ProblemTemplate = {
  key: string;
  area: string;
  domain: string;
  titlePattern: string;
  background: string;
  problem: string;
  motivation: string;
  gapStatement: string;
  gapEvidence: string;
  corpusIds: string[];
  noveltyClaim: string;
  components: string[];
  contributions: { kind: string; detail: string }[];
  metrics: string[];
  datasets: string[];
  minMonths: number;
  baseWeeks: number;
  costUsd: number;
  hardwareNeeds: string[];
  langNeeds: string[];
  difficulty: "undergraduate" | "masters" | "phd";
  myanmar?: string;
  ethics: string;
  risks: { risk: string; mitigation: string }[];
  tools: { name: string; role: string; cost: string }[];
};

const PROBLEMS: ProblemTemplate[] = [
  {
    key: "lpwa-auth",
    area: "IoT Security",
    domain: "Lightweight Authentication for LPWA Networks",
    titlePattern:
      "Loss-Tolerant Session Resumption for LoRaWAN Class-A Devices: A Measured Energy and Handshake-Overhead Study",
    background:
      "LoRaWAN Class-A end devices sleep between uplinks and can only receive during two short windows after transmission. Any authentication scheme that requires server-initiated challenge-response therefore either forces extra uplinks or fails outright. Rural deployments see packet-loss rates that make the standard join procedure expensive to repeat.",
    problem:
      "Existing lightweight authentication proposals are evaluated with zero-loss assumptions and report cryptographic cost only. They do not answer the operational question a rural network operator actually has: how much battery and airtime does re-authentication cost when 10–30% of downlinks are lost?",
    motivation:
      "Energy is the binding constraint in battery-powered rural sensing. A scheme that is cryptographically cheap but triggers repeated joins can consume more energy than the traffic it protects — a failure mode invisible in cycle-count benchmarks.",
    gapStatement:
      "There is no measured, loss-aware comparison of session-resumption strategies for LoRaWAN Class-A under realistic packet loss and duty-cycle limits.",
    gapEvidence:
      "The surveyed LoRaWAN security literature identifies join-procedure weakness as high impact but explicitly reports that mitigation overhead on Class-A devices in low-SNR conditions is unquantified.",
    corpusIds: ["c-lora-2022", "c-puf-2019", "c-iot-bc-2020"],
    noveltyClaim:
      "A resumption ticket that is carried in the uplink payload (removing the need for a server-initiated downlink) and an energy model validated against measured current draw on commodity hardware.",
    components: [
      "Uplink-carried resumption ticket (stateless server verification)",
      "Adaptive ticket lifetime driven by observed loss rate",
      "Energy accounting harness on INA219 current sensing",
      "Duty-cycle-aware scheduler that respects regional airtime limits",
    ],
    contributions: [
      {
        kind: "New Authentication Mechanism",
        detail: "Downlink-free session resumption for Class-A devices, eliminating the join storm under loss.",
      },
      {
        kind: "Security Evaluation Framework",
        detail: "A loss-injected evaluation harness that reports energy-per-authenticated-session rather than cryptographic cycles.",
      },
    ],
    metrics: ["Authentication time (ms)", "Energy per session (mJ)", "Uplink airtime (ms)", "Join rate under loss", "Packet delivery ratio"],
    datasets: ["Self-collected RSSI/loss traces (required)", "Synthetic loss injection at 0/10/20/30%"],
    minMonths: 4,
    baseWeeks: 18,
    costUsd: 85,
    hardwareNeeds: ["ESP32", "LoRa module (SX1276)", "INA219"],
    langNeeds: ["C/C++", "Python"],
    difficulty: "masters",
    myanmar:
      "Directly relevant where rural sensor deployments rely on intermittent cellular backhaul and solar-limited power budgets.",
    ethics:
      "All radio experiments must run on an isolated test channel or under a licensed/experimental authorisation. Never transmit on production LoRaWAN networks without written operator consent.",
    risks: [
      {
        risk: "LoRa hardware unavailable locally",
        mitigation: "Substitute an nRF52 + BLE emulation of the MAC timing for the loss model; keep the energy harness identical.",
      },
      {
        risk: "Energy measurements too noisy to compare variants",
        mitigation: "Use fixed 10 ms sampling, 30 repetitions per variant, and report median with IQR rather than mean.",
      },
    ],
    tools: [
      { name: "Arduino / PlatformIO", role: "Device firmware", cost: "Free" },
      { name: "Python + pyserial", role: "Harness and logging", cost: "Free" },
      { name: "ChirpStack (Docker)", role: "Local network server", cost: "Free" },
      { name: "Wireshark", role: "Frame-level verification", cost: "Free" },
    ],
  },
  {
    key: "nids-temporal",
    area: "Intrusion Detection",
    domain: "Machine-Learning NIDS under Temporal Drift on Commodity Hardware",
    titlePattern:
      "How Much Detection Quality Survives a Budget? Time-Ordered Evaluation of Lightweight NIDS on a Single-Board Computer",
    background:
      "Most published NIDS results use random train/test splits on a single dataset, which leaks near-duplicate flows into the test set. In operation, traffic arrives in time order and attack families change. Reported F1 scores therefore overstate deployable quality.",
    problem:
      "There is no clear answer to the engineering question: given a fixed compute budget (one SBC, no GPU), which feature set and drift-adaptation strategy retains the best detection quality under a time-ordered protocol?",
    motivation:
      "University and SME networks cannot run GPU inference inline. A study that reports throughput, memory and false-positive rate at realistic base rates is directly actionable for procurement decisions.",
    gapStatement:
      "Drift-adaptation research reports quality but not the compute envelope; lightweight-NIDS research reports speed but not drift robustness. The intersection is unmeasured.",
    gapEvidence:
      "The systematic review of NIDS evaluation practice documents the near-absence of temporal splits and false-positive reporting; the drift-adaptation comparison measures F1 retention but not edge compute cost.",
    corpusIds: ["c-sat-2023", "c-ids-drift-2022", "c-advml-2020"],
    noveltyClaim:
      "A joint quality/cost Pareto frontier for NIDS on a fixed SBC budget, with a published reproducibility package (feature list, split indices, seeds).",
    components: [
      "Time-ordered split protocol with documented leakage checks",
      "Feature ablation over flow-statistic subsets",
      "Drift detector with bounded retraining budget",
      "Inline evaluation harness measuring p99 latency at line rate",
    ],
    contributions: [
      { kind: "Comparative Experimental Study", detail: "A controlled comparison holding compute budget constant across 6+ model families." },
      { kind: "Security Evaluation Framework", detail: "A leakage-audited temporal protocol others can reuse." },
    ],
    metrics: ["F1-Score", "False Positive Rate", "Recall at 1% FPR", "p99 inference latency", "Memory usage", "F1 retention after drift"],
    datasets: ["CICIDS2017", "UNSW-NB15", "NSL-KDD (baseline only)"],
    minMonths: 4,
    baseWeeks: 16,
    costUsd: 70,
    hardwareNeeds: ["Raspberry Pi 4", "Laptop"],
    langNeeds: ["Python"],
    difficulty: "masters",
    myanmar:
      "Campus networks with a single uplink and no dedicated security appliance are the common case; an SBC-budget result is deployable as-is.",
    ethics:
      "Use only public benchmark datasets or traffic captured on networks you administer, with written approval and PII stripping before storage.",
    risks: [
      { risk: "Dataset licence restrictions", mitigation: "Prefer CICIDS2017/UNSW-NB15 which permit research use; document licence in the paper." },
      { risk: "p99 latency unstable on SBC", mitigation: "Pin CPU governor to performance, report warm-up separately, use 5 repeated runs." },
    ],
    tools: [
      { name: "Scikit-learn", role: "Model baselines", cost: "Free" },
      { name: "River", role: "Streaming / drift", cost: "Free" },
      { name: "pandas + PyArrow", role: "Feature pipeline", cost: "Free" },
      { name: "Docker", role: "Reproducible environment", cost: "Free" },
    ],
  },
  {
    key: "phish-lowresource",
    area: "Phishing",
    domain: "Low-Resource-Language Phishing Detection",
    titlePattern:
      "Character-N-Gram Phishing Detection for a Low-Resource Script: A Distilled Model Evaluated on Locally Collected Campaigns",
    background:
      "Transformer phishing detectors are trained predominantly on English URL and HTML corpora. Scripts with limited web presence — including Burmese — have almost no labelled phishing data, and existing models transfer poorly because tokenisation and homoglyph behaviour differ.",
    problem:
      "Practitioners in low-resource-language regions have no evidence-based option: either deploy an English model that misses local campaigns, or build a corpus from scratch with no baseline to compare against.",
    motivation:
      "Local-language phishing is the dominant initial access vector for consumer and university accounts in these regions. A defensible baseline is a prerequisite for any operational deployment.",
    gapStatement:
      "Cross-lingual transfer for phishing detection is reported for high-resource languages only; no low-resource-script baseline with a documented collection protocol exists.",
    gapEvidence:
      "Transformer phishing work reports strong in-distribution accuracy but explicitly notes non-English coverage as a limitation and does not evaluate transfer to low-resource scripts.",
    corpusIds: ["c-phish-2021", "c-mfa-2019"],
    noveltyClaim:
      "A character-n-gram + lightweight gradient-boosted baseline that runs on CPU, with a documented ethical collection protocol and a cross-script transfer measurement.",
    components: [
      "Ethical campaign collection protocol (public feeds + consented reports)",
      "Character n-gram and homoglyph-normalised features",
      "Distillation of an English teacher model into a CPU-feasible student",
      "Temporal split evaluation across campaign waves",
    ],
    contributions: [
      { kind: "New Dataset or Benchmark", detail: "A labelled low-resource-script phishing corpus with documented provenance and ethics approval." },
      { kind: "Novel Detection Algorithm", detail: "Homoglyph-aware character n-gram model competitive with distilled transformers at CPU cost." },
    ],
    metrics: ["Precision", "Recall", "F1-Score", "False Positive Rate", "Inference latency", "Cross-script transfer delta"],
    datasets: ["PhishTank (public feed)", "Self-collected local campaign corpus", "APWG (application required)"],
    minMonths: 5,
    baseWeeks: 20,
    costUsd: 40,
    hardwareNeeds: ["Laptop"],
    langNeeds: ["Python"],
    difficulty: "masters",
    myanmar:
      "Burmese-script phishing and fake-login pages targeting university and wallet accounts are common; no public baseline currently exists.",
    ethics:
      "Never interact with live phishing infrastructure. Collect only from public blocklists and user-submitted screenshots; strip credentials; obtain ethics approval before publishing the corpus.",
    risks: [
      { risk: "Corpus too small for a credible benchmark", mitigation: "Reframe as a feasibility study with confidence intervals; combine with augmentation and report sample-size sensitivity." },
      { risk: "Class imbalance inflates accuracy", mitigation: "Report PR-AUC and recall at fixed FPR, never accuracy alone." },
    ],
    tools: [
      { name: "Scikit-learn", role: "GBM baseline", cost: "Free" },
      { name: "PyTorch", role: "Teacher distillation", cost: "Free (CPU ok)" },
      { name: "BeautifulSoup", role: "HTML feature extraction", cost: "Free" },
    ],
  },
  {
    key: "campus-zt",
    area: "Network Security",
    domain: "Zero-Trust Access for Low-Budget Campus Networks",
    titlePattern:
      "A Costed Zero-Trust Enforcement Pattern for Multi-Department Campus Networks with Unreliable Uplinks",
    background:
      "Zero-trust reference architectures assume a mature identity provider, always-on policy decision points, and reliable connectivity to them. University networks in low-budget settings have federated departmental identity silos and frequent uplink loss, so strict enforcement produces outages that push administrators back to flat networks.",
    problem:
      "The practical question is not whether zero trust is desirable, but what the minimum viable enforcement pattern is when the policy decision point may be unreachable for minutes at a time — and what that pattern costs.",
    motivation:
      "Administrators need a defensible migration path with a measured cost, otherwise the security posture stays flat-VLAN because a full zero-trust rollout is unaffordable.",
    gapStatement:
      "Zero-trust guidance specifies enforcement separation but does not specify degraded-mode behaviour or a cost model for constrained deployments.",
    gapEvidence:
      "The reference architecture is prescriptive and explicitly assumes reliable connectivity and mature identity infrastructure; cost modelling and offline enforcement are out of scope.",
    corpusIds: ["c-zta-2022", "c-mfa-2019"],
    noveltyClaim:
      "A signed-policy-cache degraded mode with bounded staleness, plus a measured cost/availability trade-off curve for a real departmental topology.",
    components: [
      "Policy decision point with signed, cacheable policy bundles",
      "Enforcement points at VLAN ingress (open-source)",
      "Degraded-mode behaviour with staleness bounds and audit logging",
      "Migration cost model (hardware, admin hours, downtime)",
    ],
    contributions: [
      { kind: "Improved Security Architecture", detail: "Degraded-mode zero-trust enforcement with an explicit staleness bound." },
      { kind: "Security Evaluation Framework", detail: "Availability-versus-security measurement for enforcement patterns." },
    ],
    metrics: ["Availability during PDP outage (%)", "Policy evaluation latency", "Unauthorised access attempts blocked", "Deployment cost (USD)", "Admin hours"],
    datasets: ["Emulated campus topology (Mininet/GNS3)", "Synthetic policy sets"],
    minMonths: 5,
    baseWeeks: 22,
    costUsd: 120,
    hardwareNeeds: ["Laptop", "Optional: 2× mini PC"],
    langNeeds: ["Python", "JavaScript / Node.js"],
    difficulty: "phd",
    myanmar:
      "Multi-campus universities with a single congested uplink are the motivating case; degraded-mode enforcement is the difference between a working pilot and a rollback.",
    ethics:
      "Emulate the topology; do not run enforcement changes on a live campus network. Any pilot requires written approval from the network owner.",
    risks: [
      { risk: "Emulation does not reflect real policy complexity", mitigation: "Derive policy sets from published campus policy templates and report sensitivity to rule count." },
    ],
    tools: [
      { name: "Open Policy Agent", role: "Policy engine", cost: "Free" },
      { name: "Mininet / GNS3", role: "Topology emulation", cost: "Free" },
      { name: "Keycloak", role: "Identity provider", cost: "Free" },
    ],
  },
  {
    key: "keystroke-shared",
    area: "Biometrics",
    domain: "Continuous Authentication on Shared Low-End Devices",
    titlePattern:
      "Keystroke-Dynamics Continuous Authentication on Shared Lab Terminals: Device-Invariant Features under a 2% CPU Budget",
    background:
      "Continuous authentication research reports low equal-error rates on dedicated, personal keyboards. Shared lab terminals break both assumptions: multiple users per device, low-end hardware, and no per-user enrolment hardware.",
    problem:
      "It is unknown whether keystroke-dynamics models trained on one keyboard transfer to a different model, and at what observation length the error rate becomes operationally meaningful under a strict CPU budget.",
    motivation:
      "Shared terminals in university labs are where credential sharing actually happens; a session-lockout policy based on measured behaviour is more deployable than requiring hardware tokens.",
    gapStatement:
      "Cross-device generalisation is repeatedly named as a weakness but no study quantifies the degradation under a fixed CPU budget with shared-device enrolment.",
    gapEvidence:
      "The keystroke benchmark reports strong within-device performance but notes cross-device generalisation remains weak and does not analyse energy or latency budgets.",
    corpusIds: ["c-keystroke-2020", "c-mfa-2019"],
    noveltyClaim:
      "A device-invariant feature set (normalised digraph timing) with a measured error-rate-versus-CPU-budget curve for shared terminals.",
    components: [
      "Consented keystroke capture agent",
      "Device-normalised timing features",
      "One-class model with bounded update cost",
      "Lockout policy simulation with false-lockout cost",
    ],
    contributions: [
      { kind: "New Authentication Mechanism", detail: "Device-invariant continuous authentication for shared terminals." },
      { kind: "Comparative Experimental Study", detail: "Cross-device degradation quantified under a CPU budget." },
    ],
    metrics: ["EER", "False Positive Rate", "False Negative Rate", "Authentication time", "CPU usage", "Detection delay (keystrokes)"],
    datasets: ["Self-collected consented keystroke corpus (required)"],
    minMonths: 4,
    baseWeeks: 16,
    costUsd: 25,
    hardwareNeeds: ["Laptop"],
    langNeeds: ["Python", "JavaScript / Node.js"],
    difficulty: "undergraduate",
    ethics:
      "Keystroke timing is behavioural biometric data. Require written informed consent, capture timing only (never key values), allow withdrawal, and obtain ethics committee approval before collection.",
    risks: [
      { risk: "Participant recruitment below target", mitigation: "Power analysis up front; pre-register the minimum viable N and report it honestly." },
    ],
    tools: [
      { name: "Python + pynput", role: "Capture agent", cost: "Free" },
      { name: "Scikit-learn", role: "One-class models", cost: "Free" },
    ],
  },
  {
    key: "pay-risk",
    area: "Payment Security",
    domain: "Risk Scoring for Agent-Based Mobile Money",
    titlePattern:
      "Offline-Capable Transaction Risk Scoring for Agent-Based Mobile Money: A Rule-Learned Hybrid Evaluated on Synthetic Fraud Traces",
    background:
      "Agent-based mobile money dominates retail payments in many developing economies. Fraud concentrates at the agent interface — collusion, phantom transactions, and social engineering — but authorisation frequently happens on low-connectivity USSD/SIM-toolkit channels where a server round-trip is unreliable.",
    problem:
      "Operators need risk scoring that works with intermittent connectivity and is explainable to a human agent, yet published work reports neither latency budgets nor offline behaviour.",
    motivation:
      "A model that cannot authorise offline simply is not deployed in these environments; explainability is a regulatory requirement, not a nicety.",
    gapStatement:
      "No lightweight, explainable, offline-capable risk scorer for agent transactions has been evaluated with latency and false-decline metrics.",
    gapEvidence:
      "The mobile-payment threat analysis identifies agent-side fraud as dominant and explicitly leaves lightweight risk-scoring prototypes unevaluated.",
    corpusIds: ["c-pay-2021", "c-mfa-2019"],
    noveltyClaim:
      "A distilled decision-list scorer with a compact on-device footprint and an explicit offline fallback policy with bounded risk.",
    components: [
      "Synthetic transaction generator calibrated to published fraud statistics",
      "Distilled decision-list model (explainable by construction)",
      "Offline fallback policy with bounded value limits",
      "Agent-facing explanation card",
    ],
    contributions: [
      { kind: "Context-Aware Security Model", detail: "Offline-degradable risk scoring with explicit, auditable fallback rules." },
      { kind: "Novel Detection Algorithm", detail: "Decision-list distillation retaining accuracy at a fraction of inference cost." },
    ],
    metrics: ["Precision", "Recall", "False Positive Rate (false declines)", "Response time", "Model size (KB)", "Offline decision coverage"],
    datasets: ["Synthetic traces calibrated to published fraud rates (label clearly as simulated)"],
    minMonths: 4,
    baseWeeks: 15,
    costUsd: 30,
    hardwareNeeds: ["Laptop", "Optional: Android device"],
    langNeeds: ["Python"],
    difficulty: "masters",
    myanmar:
      "Agent-network mobile money is widespread; offline authorisation is the norm rather than the exception in peri-urban areas.",
    ethics:
      "Never use real customer transaction data without a data-sharing agreement and anonymisation review. Synthetic data must be labelled as simulated in every table and figure.",
    risks: [
      { risk: "Synthetic data invalidates conclusions", mitigation: "Frame as a methodological contribution; validate the generator against published aggregate statistics and state the limitation prominently." },
    ],
    tools: [
      { name: "Scikit-learn", role: "Distillation", cost: "Free" },
      { name: "SHAP", role: "Explanation analysis", cost: "Free" },
      { name: "FastAPI", role: "Scoring service", cost: "Free" },
    ],
  },
  {
    key: "adv-robust",
    area: "Adversarial ML",
    domain: "Evasion Robustness of Lightweight Detectors",
    titlePattern:
      "Evasion Cost Accounting: Measuring the Attacker Effort Needed to Break Lightweight Network Detectors",
    background:
      "Adversarial-ML literature shows many defences fail under adaptive attackers, but reports success rates without accounting for the attacker's cost in realistic constraints (limited queries, feature mutability, detection latency).",
    problem:
      "Defenders cannot prioritise mitigations without knowing which attacks are cheap for an attacker and which are expensive, and whether the defence raises cost or merely shifts it.",
    motivation:
      "A robustness claim that ignores attacker cost produces over-defended, over-fitted models and misallocated effort.",
    gapStatement:
      "Robustness of edge-deployable (lightweight) detectors under bounded-query evasion is under-measured, and attacker cost is rarely quantified.",
    gapEvidence:
      "The adversarial-ML systematisation notes that adaptive attackers defeat many defences and calls for practical defence pipelines under budget constraints.",
    corpusIds: ["c-advml-2020", "c-sat-2023"],
    noveltyClaim:
      "A query-budgeted evasion cost metric (queries × feature-mutation feasibility) reported alongside detection degradation for lightweight models.",
    components: [
      "Bounded-query evasion attack implementation",
      "Feature mutability model grounded in protocol constraints",
      "Cost-degradation curves for 4 lightweight model families",
    ],
    contributions: [
      { kind: "Security Evaluation Framework", detail: "Attacker-cost accounting as a standard robustness reporting dimension." },
      { kind: "Performance Optimization", detail: "Adversarial retraining schedule that improves worst-case cost without hurting clean F1." },
    ],
    metrics: ["F1 under attack", "Queries to success", "Attacker cost (normalised)", "Clean F1 retention", "Retraining time"],
    datasets: ["CICIDS2017", "UNSW-NB15"],
    minMonths: 5,
    baseWeeks: 18,
    costUsd: 20,
    hardwareNeeds: ["Laptop"],
    langNeeds: ["Python"],
    difficulty: "phd",
    ethics:
      "Attack implementations must target your own models and offline datasets only. Do not publish operational evasion recipes against deployed third-party systems.",
    risks: [
      { risk: "Attacks not transferable to protocol-realistic mutations", mitigation: "Constrain mutations to values a real sender can change; document the feasibility model explicitly." },
    ],
    tools: [
      { name: "PyTorch", role: "Attack implementation", cost: "Free" },
      { name: "ART (Adversarial Robustness Toolbox)", role: "Baseline attacks", cost: "Free" },
    ],
  },
];

const AREA_ALIASES: Record<string, string[]> = {
  "iot security": ["IoT Security"],
  "network security": ["Network Security"],
  "intrusion detection": ["Intrusion Detection"],
  authentication: ["Authentication", "Biometrics"],
  cryptography: ["Cryptography"],
  "machine learning security": ["Adversarial ML", "Intrusion Detection"],
  "mobile security": ["Payment Security", "Biometrics"],
  "usable security": ["Usable Security"],
  phishing: ["Phishing"],
  "cloud security": ["Network Security"],
};

function pickTemplates(inputs: IdeaInputs): ProblemTemplate[] {
  const area = (inputs.area || "").toLowerCase();
  const domain = (inputs.domain || "").toLowerCase();

  const scored = PROBLEMS.map((p) => {
    let s = 0;
    if (p.area.toLowerCase() === area) s += 6;
    if ((AREA_ALIASES[area] ?? []).includes(p.area)) s += 5;
    if (domain && p.domain.toLowerCase().includes(domain.split(" ")[0])) s += 4;
    if (inputs.context === "myanmar" && p.myanmar) s += 3;
    if (inputs.hardware.some((h) => p.hardwareNeeds.some((n) => h.toLowerCase().includes(n.toLowerCase().split(" ")[0]))))
      s += 3;
    if (inputs.languages.some((l) => p.langNeeds.some((n) => n.toLowerCase().startsWith(l.toLowerCase().split(" ")[0]))))
      s += 2;
    if (inputs.difficulty === p.difficulty) s += 2;
    if (p.minMonths <= inputs.months) s += 2;
    if (p.costUsd <= Math.max(inputs.budgetUsd, 20)) s += 1;
    if (inputs.venue === "journal-q1" && p.difficulty !== "phd") s -= 2;
    if (inputs.venue === "journal-q1" && p.difficulty === "phd") s += 2;
    return { p, s };
  });

  scored.sort((a, b) => b.s - a.s);
  return scored.slice(0, 3).map((x) => x.p);
}

function feasibility(p: ProblemTemplate, inputs: IdeaInputs) {
  const notes: string[] = [];
  const hardwareOk = inputs.hardware.length === 0 || p.hardwareNeeds.every((n) => inputs.hardware.some((h) => h.toLowerCase().includes(n.toLowerCase().split(" ")[0]))) || p.hardwareNeeds.every((n) => n === "Laptop");
  const skillOk = inputs.languages.length === 0 || p.langNeeds.some((n) => inputs.languages.some((l) => l.toLowerCase().startsWith(n.toLowerCase().split(" ")[0])));
  const budgetOk = inputs.budgetUsd >= p.costUsd;
  const timeOk = inputs.months >= p.minMonths;

  let score = 50;
  if (hardwareOk) score += 16;
  else notes.push("Required hardware is not in your available list — see the substitution plan in Risks.");
  if (skillOk) score += 16;
  else notes.push("The primary implementation language is outside your selected stack; expect a 2–3 week ramp-up.");
  if (budgetOk) score += 10;
  else notes.push(`Estimated bill of materials ($${p.costUsd}) exceeds the stated budget ($${inputs.budgetUsd}).`);
  if (timeOk) score += 8;
  else notes.push(`Tight schedule: the realistic minimum is ${p.minMonths} months for a defensible evaluation.`);

  const diffPenalty = p.difficulty === "phd" && inputs.difficulty === "undergraduate" ? 14 : 0;
  score -= diffPenalty;
  if (diffPenalty) notes.push("Scope is calibrated for doctoral work; narrow to one contribution if you are at undergraduate level.");

  score = Math.max(18, Math.min(97, score));
  const level = score >= 80 ? "High" : score >= 62 ? "Moderate" : "Conditional";

  const weeks = Math.round(p.baseWeeks * (inputs.months < p.minMonths ? 0.85 : 1) * (inputs.difficulty === "phd" ? 1.2 : inputs.difficulty === "undergraduate" ? 0.85 : 1));

  return { score, level, hardwareOk, skillOk, budgetOk, timeOk, notes, estimatedWeeks: weeks, estimatedCostUsd: p.costUsd };
}

function venueFit(p: ProblemTemplate, inputs: IdeaInputs) {
  const map: Record<string, { venue: string; base: number; reason: string }> = {
    workshop: {
      venue: "Peer-reviewed workshop (e.g. ACM/IEEE workshop track)",
      base: 86,
      reason: "Scoped contribution with a clear evaluation is a strong workshop fit and a realistic first publication.",
    },
    conference: {
      venue: "Reputable conference (e.g. IEEE regionals, ACM SIGSAC workshops, ICT conferences)",
      base: 74,
      reason: "Requires a measured evaluation and one clear contribution; achievable if the experiment harness is solid.",
    },
    "journal-q2": {
      venue: "Q2 journal (e.g. Computers & Security, IEEE Access, Journal of Information Security and Applications)",
      base: 62,
      reason: "Needs broader evaluation, statistical rigour, and comparison against at least three baselines.",
    },
    "journal-q1": {
      venue: "Q1 journal (e.g. IEEE TIFS, IEEE IoT Journal, Computers & Security top quartile)",
      base: 44,
      reason: "Requires a genuinely new mechanism plus extensive evaluation across conditions and baselines.",
    },
  };
  const v = map[inputs.venue] ?? map.conference;
  let fit = v.base;
  if (p.difficulty === "phd") fit += 8;
  if (p.difficulty === "undergraduate" && inputs.venue === "journal-q1") fit -= 12;
  return { venue: v.venue, fit: Math.max(20, Math.min(95, fit)), reason: v.reason };
}

export function generateIdeas(inputs: IdeaInputs): ResearchIdea[] {
  const templates = pickTemplates(inputs);
  return templates.map((p, i) => {
    const feas = feasibility(p, inputs);
    const vf = venueFit(p, inputs);
    const gapConfidence = Math.round(
      Math.min(92, 55 + p.corpusIds.length * 8 + (feas.hardwareOk ? 6 : 0) + (inputs.difficulty === p.difficulty ? 5 : 0)),
    );

    return {
      id: `${p.key}-${i}`,
      origin: "ai-hypothesis" as const,
      title: p.titlePattern,
      area: p.area,
      domain: p.domain,
      difficulty: p.difficulty,
      background: p.background,
      problemStatement: p.problem,
      motivation: p.motivation,
      objectives: [
        `Characterise the current limitation quantitatively for ${p.domain.toLowerCase()}.`,
        `Design and implement ${p.components[0].toLowerCase()}.`,
        `Build a reproducible evaluation harness reporting ${p.metrics.slice(0, 3).join(", ").toLowerCase()}.`,
        `Compare against at least three representative baselines under identical conditions.`,
        `Publish the artefact, harness and raw measurements for independent replication.`,
      ],
      questions: [
        `To what extent does the proposed approach improve ${p.metrics[0].toLowerCase()} relative to current baselines?`,
        `What is the measured cost (${p.metrics[Math.min(2, p.metrics.length - 1)].toLowerCase()}) of achieving that improvement?`,
        `Under which conditions does the approach degrade, and how gracefully?`,
        `Are the results reproducible from the released artefacts on commodity hardware?`,
      ],
      challenges: [
        {
          challenge: "Baseline reproduction",
          why: "Published baselines rarely ship runnable code; re-implementation differences can exceed the effect size you are claiming.",
        },
        {
          challenge: "Measurement noise vs. effect size",
          why: `Differences in ${p.metrics[0].toLowerCase()} may be smaller than run-to-run variance unless repetitions and confidence intervals are planned up front.`,
        },
        {
          challenge: "Dataset validity",
          why: "Public datasets age quickly; conclusions drawn on them may not transfer to current traffic.",
        },
      ],
      gap: {
        statement: p.gapStatement,
        evidence: p.gapEvidence,
        corpusIds: p.corpusIds,
        confidence: gapConfidence,
      },
      solution: {
        approach: `Build ${p.components[0].toLowerCase()}, instrument it with a reproducible measurement harness, and evaluate it against baselines under identical conditions. The contribution is the measured trade-off, not the mechanism alone.`,
        components: p.components,
        noveltyClaim: p.noveltyClaim,
      },
      contributions: p.contributions,
      feasibility: feas,
      tools: p.tools,
      outcomes: [
        `A working prototype of ${p.components[0].toLowerCase()}`,
        `A reproducible harness producing ${p.metrics.slice(0, 4).join(", ").toLowerCase()}`,
        "A comparison table against ≥3 baselines with confidence intervals",
        "An open artefact package (code, configs, raw CSV, analysis notebooks)",
      ],
      metrics: p.metrics,
      datasets: p.datasets,
      risks: p.risks,
      venueFit: vf,
      ethics: p.ethics,
      myanmarRelevance: inputs.context === "myanmar" ? p.myanmar : p.myanmar,
    };
  });
}

export const AREAS = [
  "IoT Security",
  "Network Security",
  "Intrusion Detection",
  "Authentication",
  "Cryptography",
  "Machine Learning Security",
  "Mobile Security",
  "Usable Security",
  "Phishing",
  "Cloud Security",
];

export const DOMAINS: Record<string, string[]> = {
  "IoT Security": ["Lightweight Authentication", "LPWA Networks", "Smart Campus IoT", "Firmware Security"],
  "Network Security": ["Zero Trust", "Traffic Analysis", "Wireless Security", "Protocol Security"],
  "Intrusion Detection": ["Anomaly Detection", "Drift Adaptation", "Edge Deployment", "Explainability"],
  Authentication: ["Multi-Factor", "Continuous Authentication", "Passwordless", "Behavioural Biometrics"],
  Cryptography: ["Lightweight Crypto", "Post-Quantum", "Key Management", "Side Channels"],
  "Machine Learning Security": ["Evasion Robustness", "Poisoning", "Privacy-Preserving ML", "Model Extraction"],
  "Mobile Security": ["Payment Security", "App Security", "SMS/USSD Channels", "Device Trust"],
  "Usable Security": ["Security Education", "Low-Literacy Usability", "Security Fatigue"],
  Phishing: ["URL Detection", "Content Analysis", "Low-Resource Languages", "User Reporting"],
  "Cloud Security": ["Misconfiguration", "Container Security", "Identity Federation"],
};

export const HARDWARE_OPTIONS = ["Laptop", "Raspberry Pi 4", "ESP32", "Arduino", "LoRa module (SX1276)", "Android device", "2× mini PC", "INA219"];
export const SOFTWARE_OPTIONS = ["Kali Linux", "Ubuntu", "Docker", "Wireshark", "Burp Suite CE", "OWASP ZAP", "Metasploit", "Nmap", "MySQL", "MongoDB"];
export const LANGUAGE_OPTIONS = ["Python", "JavaScript / Node.js", "C/C++", "Java", "PHP", "Go", "Rust"];
