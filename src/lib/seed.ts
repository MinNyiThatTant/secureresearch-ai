import { db, logActivity } from "./db";
import { hashPassword } from "./auth";
import { DEMO_CREDENTIALS } from "./demo-credentials";

const DEMO_EMAIL = DEMO_CREDENTIALS.email;
const DEMO_PASSWORD = DEMO_CREDENTIALS.password;

export function ensureDemoUser() {
  const d = db();
  const existing = d.prepare("SELECT id FROM users WHERE email = ?").get(DEMO_EMAIL) as { id: number } | undefined;
  if (existing) {
    seedForUser(existing.id);
    return existing.id;
  }
  const info = d
    .prepare("INSERT INTO users (name, email, password_hash, role, affiliation) VALUES (?, ?, ?, ?, ?)")
    .run(
      "Aye Chan Moe",
      DEMO_EMAIL,
      hashPassword(DEMO_PASSWORD),
      "researcher",
      "University of Computer Studies — Information Security Lab",
    );
  const id = Number(info.lastInsertRowid);
  seedForUser(id);
  return id;
}

const PROJECT_SEEDS = [
  {
    title: "Loss-Tolerant Session Resumption for LoRaWAN Class-A Devices",
    domain: "IoT Security",
    area: "Lightweight Authentication",
    problem:
      "LoRaWAN Class-A devices can only receive in two short windows after an uplink, so server-initiated challenge-response either forces extra uplinks or fails outright. Under 10–30% downlink loss — normal in rural deployments — re-authentication dominates the device energy budget.",
    objectives: [
      "Quantify re-authentication energy cost under injected downlink loss on commodity hardware.",
      "Design an uplink-carried resumption ticket that removes the need for a server-initiated downlink.",
      "Evaluate the ticket against the standard join procedure on energy, airtime and join rate.",
      "Release the measurement harness for replication.",
    ],
    questions: [
      "How much energy does re-join cost per lost downlink at 10%, 20% and 30% loss?",
      "Does an uplink-carried ticket reduce energy per authenticated session without weakening replay resistance?",
      "Where does the approach degrade when the nonce counter desynchronises?",
    ],
    gap:
      "No measured, loss-aware comparison of session-resumption strategies for Class-A devices under realistic duty-cycle and packet-loss conditions.",
    contribution:
      "An uplink-carried resumption ticket plus an energy accounting harness that reports energy per authenticated session rather than cryptographic cycles.",
    methodology:
      "Design-science artefact evaluated through a controlled loss-injection experiment on ESP32 + SX1276 hardware, with 30 repetitions per condition and INA219 current sensing at 10 ms sampling.",
    progress: 62,
    stage: "experiment",
    target_venue: "IEEE Internet of Things Journal",
    deadline: "2027-03-15",
  },
  {
    title: "How Much Detection Quality Survives an SBC Budget?",
    domain: "Intrusion Detection",
    area: "Edge Deployment",
    problem:
      "Published NIDS results use random splits on a single dataset and report F1 without false-positive rates or latency. University networks that must run detection on one single-board computer have no evidence about which configuration survives a real compute budget.",
    objectives: [
      "Build a leakage-audited, time-ordered evaluation protocol.",
      "Compare six lightweight model families under an identical compute envelope.",
      "Quantify F1 retention after induced drift with a bounded retraining budget.",
    ],
    questions: [
      "Which feature subset gives the best F1 per millisecond of inference on a Raspberry Pi 4?",
      "How much F1 is lost when the split is chronological rather than random?",
      "Does bounded retraining recover drift-induced loss without exceeding the budget?",
    ],
    gap:
      "Drift-adaptation research reports quality but not compute cost; lightweight-NIDS research reports speed but not drift robustness.",
    contribution:
      "A joint quality/cost Pareto frontier for NIDS on a fixed SBC budget, with a leakage-audited protocol and full reproducibility package.",
    methodology:
      "Controlled comparative experiment: identical feature pipeline, six model families, chronological splits, five repeated runs with pinned CPU governor.",
    progress: 38,
    stage: "literature",
    target_venue: "Computers & Security",
    deadline: "2027-06-30",
  },
  {
    title: "Burmese-Script Phishing Detection: A CPU-Feasible Baseline",
    domain: "Phishing",
    area: "Low-Resource Languages",
    problem:
      "Transformer phishing detectors are trained on English corpora. Burmese-script campaigns targeting university and wallet accounts are missed, and no public baseline exists for the script.",
    objectives: [
      "Document an ethical collection protocol for a Burmese-script phishing corpus.",
      "Build a homoglyph-aware character n-gram baseline that runs on CPU.",
      "Measure cross-script transfer degradation against a distilled English teacher.",
    ],
    questions: [
      "What recall at 1% FPR does a character n-gram model achieve on Burmese-script URLs?",
      "How much does homoglyph normalisation contribute?",
      "How far does an English-trained teacher transfer?",
    ],
    gap:
      "Cross-lingual transfer for phishing detection is reported for high-resource languages only; no low-resource-script baseline with a documented collection protocol exists.",
    contribution:
      "A labelled low-resource-script corpus with documented provenance plus a CPU-feasible detector and a measured transfer baseline.",
    methodology:
      "Corpus construction from public blocklists with ethics review, followed by temporal split evaluation of three model families.",
    progress: 18,
    stage: "gap",
    target_venue: "ACM ASIA CCS (poster) / IEEE Access",
    deadline: "2027-09-01",
  },
];

export function seedForUser(userId: number, opts: { light?: boolean } = {}) {
  const d = db();
  const count = d.prepare("SELECT COUNT(*) as c FROM projects WHERE user_id = ?").get(userId) as { c: number };
  if (count.c > 0) return;

  const seeds = opts.light ? PROJECT_SEEDS.slice(0, 1) : PROJECT_SEEDS;

  seeds.forEach((p, i) => {
    const created = new Date(Date.now() - (42 - i * 12) * 864e5).toISOString().replace("T", " ").slice(0, 19);
    const info = d
      .prepare(
        `INSERT INTO projects (user_id, title, domain, area, problem_statement, objectives, questions, gap, contribution, methodology, progress, stage, target_venue, deadline, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        userId,
        p.title,
        p.domain,
        p.area,
        p.problem,
        JSON.stringify(p.objectives),
        JSON.stringify(p.questions),
        p.gap,
        p.contribution,
        p.methodology,
        p.progress,
        p.stage,
        p.target_venue,
        p.deadline,
        created,
        created,
      );
    const pid = Number(info.lastInsertRowid);
    logActivity(userId, "project", `Created project “${p.title.slice(0, 48)}…”`, { projectId: pid });

    if (i === 0 && !opts.light) {
      seedProjectOne(userId, pid);
    }
    if (i === 1 && !opts.light) {
      seedProjectTwo(userId, pid);
    }
  });

  if (!opts.light) {
    seedTasks(userId);
    seedPapers(userId);
    logActivity(userId, "session", "Reviewed 14 papers in Related Work Explorer");
    logActivity(userId, "contribution", "Validated novelty claim against 4 nearest works");
    logActivity(userId, "experiment", "Recorded 30-repetition loss-injection batch");
    logActivity(userId, "writing", "Drafted Related Work section");
    logActivity(userId, "idea", "Generated 3 ideas for IoT Security");
  }
}

function seedProjectOne(userId: number, projectId: number) {
  const d = db();
  const exp = [
    {
      name: "Loss injection — 0% downlink loss",
      variant: "Baseline join (no ticket)",
      metrics: { authTime: 412, energy: 38.4, netOverhead: 96, cpu: 21, responseTime: 398 },
      kind: "measured",
      notes: "30 repetitions, median reported. INA219 at 10 ms.",
    },
    {
      name: "Loss injection — 0% downlink loss",
      variant: "Uplink-carried ticket",
      metrics: { authTime: 186, energy: 17.9, netOverhead: 52, cpu: 19, responseTime: 174 },
      kind: "measured",
      notes: "30 repetitions, median reported.",
    },
    {
      name: "Loss injection — 20% downlink loss",
      variant: "Baseline join (no ticket)",
      metrics: { authTime: 1290, energy: 121.6, netOverhead: 288, cpu: 24, responseTime: 1180 },
      kind: "measured",
      notes: "Join storms observed; 4 devices exceeded duty-cycle budget.",
    },
    {
      name: "Loss injection — 20% downlink loss",
      variant: "Uplink-carried ticket",
      metrics: { authTime: 194, energy: 18.6, netOverhead: 54, cpu: 19, responseTime: 181 },
      kind: "measured",
      notes: "Ticket path unaffected by downlink loss by construction.",
    },
    {
      name: "Loss injection — 30% downlink loss",
      variant: "Baseline join (no ticket)",
      metrics: { authTime: 2140, energy: 198.3, netOverhead: 462, cpu: 27, responseTime: 1990 },
      kind: "measured",
      notes: "Two devices failed to rejoin within the observation window.",
    },
    {
      name: "Loss injection — 30% downlink loss",
      variant: "Uplink-carried ticket",
      metrics: { authTime: 201, energy: 19.1, netOverhead: 55, cpu: 19, responseTime: 188 },
      kind: "measured",
      notes: "Single counter desync observed and logged.",
    },
    {
      name: "Gateway CPU scaling (modelled)",
      variant: "Ticket verification, 1k devices",
      metrics: { cpu: 46, responseTime: 12, throughput: 820 },
      kind: "simulated",
      notes: "Queueing model only — replace with measurement before submission.",
    },
  ];
  for (const e of exp) {
    d.prepare(
      "INSERT INTO experiments (user_id, project_id, name, variant, dataset, environment, metrics, data_kind, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
    ).run(
      userId,
      projectId,
      e.name,
      e.variant,
      "Self-collected loss traces",
      "ESP32 + SX1276, isolated 868 MHz channel",
      JSON.stringify(e.metrics),
      e.kind,
      e.notes,
    );
  }

  d.prepare(
    `INSERT INTO drafts (user_id, project_id, sections) VALUES (?, ?, ?)
     ON CONFLICT(project_id) DO NOTHING`,
  ).run(
    userId,
    projectId,
    JSON.stringify({
      abstract:
        "LoRaWAN Class-A end devices can receive only in two short windows following an uplink, so authentication schemes that depend on a server-initiated challenge either consume extra uplinks or fail outright. In rural deployments, downlink loss of 10–30% is routine, and repeated re-joins can dominate the energy budget of a battery-powered node. This paper reports a measured comparison of the standard join procedure against an uplink-carried resumption ticket on commodity ESP32 + SX1276 hardware. Across injected downlink loss of 0%, 20% and 30%, the ticket path held median authentication energy between 17.9 and 19.1 mJ, while the join path rose from 38.4 mJ to 198.3 mJ and produced rejoin failures at 30% loss. The contribution is the measured energy-versus-loss curve and an open measurement harness, not a new cryptographic primitive.",
      introduction:
        "Rural environmental sensing deployments in Southeast Asia typically rely on solar-powered LoRaWAN nodes with intermittent cellular backhaul. Operators report that nodes survive on energy budgets measured in millijoules per reporting interval, which makes the cost of re-authentication — not the cost of encryption — the binding constraint.\n\nA substantial literature proposes lightweight authentication for constrained IoT devices [1], [2]. These schemes are evaluated primarily on cryptographic cost: operation counts, cycle budgets, and occasionally RAM footprint. They share an assumption that is rarely stated: that the device can receive a server-initiated message when it needs one.\n\nThis paper makes three contributions:\n1. A measured characterisation of re-join energy cost under 0–30% injected downlink loss on commodity hardware.\n2. An uplink-carried resumption ticket that removes the dependence on a server-initiated downlink.\n3. An open measurement harness (firmware, harness, raw logs) enabling replication on other boards.\n\nThe remainder of this paper is organised as follows. Section II provides LoRaWAN background. Section III states the problem and threat model. Section IV reviews related work and Section V identifies the gap. Sections VI–VIII describe objectives, methodology and implementation. Section IX details the experimental setup, Section X reports results, and Sections XI–XII discuss limitations and conclusions.",
      related:
        "Related work falls into three groups.\n\n**Group A — blockchain-anchored IoT authentication.** [1] proposes a blockchain-assisted authentication and key agreement scheme for smart-city deployments, removing the trusted-third-party bottleneck. The reported gains are in computation and communication cost, derived from simulation rather than deployment; the authors note that blockchain overhead is modelled rather than measured on real hardware. The scheme further assumes reliable connectivity to blockchain peers.\n\n**Group B — hardware-rooted lightweight authentication.** [2] explores physically unclonable functions to remove stored secrets from constrained devices. This is an important direction, but it requires PUF-capable silicon that commodity ESP32 and Arduino boards do not provide, so the result is not directly actionable for a low-budget deployment.\n\n**Group C — protocol-level LoRaWAN security analysis.** [3] surveys LoRaWAN threats and identifies join-procedure weakness as the highest-impact low-effort attack class, while explicitly noting that the energy cost of re-join under packet loss is unquantified. This is the closest work to ours, and the gap it names is the one addressed here.\n\nAcross all three groups the recurring unaddressed issue is that security is measured in cryptographic operations while operators make decisions in joules and airtime.",
      gap:
        "The literature establishes three facts. First, join-procedure weakness in LoRaWAN is a recognised high-impact attack surface [3]. Second, lightweight authentication schemes report cryptographic cost but not operational energy [1], [2]. Third, no study quantifies what happens to re-authentication cost when downlinks are actually lost.\n\nTaken together these leave a specific gap: there is no measured, loss-aware comparison of session-resumption strategies for Class-A devices under realistic duty-cycle and packet-loss conditions. This is not a claim that LoRaWAN authentication is unstudied; it is the narrower claim that the combination of Class-A duty-cycle constraints and non-zero downlink loss has not been evaluated empirically.",
      results:
        "Table I reports median authentication energy across the three loss conditions. At 0% loss the join path costs 38.4 mJ per authenticated session; at 30% loss the same path costs 198.3 mJ, a 5.2× increase driven entirely by repeated joins. The ticket path moved from 17.9 mJ to 19.1 mJ over the same range (6.7% increase).\n\nTwo qualitative observations are worth recording. At 30% loss, two of thirty devices failed to rejoin within the 10-minute observation window — a failure mode invisible in cryptographic cost analysis. A single nonce-counter desynchronisation occurred and was correctly rejected, which confirms the replay check is active but also shows the desync recovery path needs explicit design.\n\nThese numbers are measured, not simulated, and the raw logs are released with the artefact.",
      limitations:
        "This study has four limitations. First, the evaluation uses one hardware pair (ESP32 + SX1276); conclusions do not automatically transfer to other radios or regions with different duty-cycle limits. Second, loss was injected synthetically at fixed rates rather than observed in a live rural deployment, which bounds external validity. Third, the threat model excludes physical capture of the device and side-channel attacks. Fourth, thirty repetitions per condition limits the precision of the reported effect size. These limitations bound the claims made; they do not invalidate the measured comparisons, which hold under the stated conditions.",
      conclusion:
        "This paper addressed the energy cost of re-authentication in LoRaWAN Class-A deployments by measuring the standard join procedure against an uplink-carried resumption ticket under injected downlink loss. Measured on commodity hardware, the ticket path held energy between 17.9 and 19.1 mJ across 0–30% loss, while the join path rose from 38.4 mJ to 198.3 mJ. The evidence supports the claim that downlink dependence, not cryptographic cost, dominates re-authentication energy in lossy deployments; it does not support the broader claim that the ticket mechanism is universally more secure.\n\nFuture work should (i) evaluate on a second radio family, (ii) observe loss in a live deployment rather than injecting it, and (iii) design and test an explicit counter-resynchronisation procedure.",
    }),
  );
}

function seedProjectTwo(userId: number, projectId: number) {
  db()
    .prepare(
      "INSERT INTO experiments (user_id, project_id, name, variant, dataset, environment, metrics, data_kind, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
    )
    .run(
      userId,
      projectId,
      "Pilot — chronological split",
      "Random Forest (flow stats, full)",
      "CICIDS2017",
      "Raspberry Pi 4, 4 GB, performance governor",
      JSON.stringify({ f1: 91.2, precision: 93.4, recall: 89.1, fpr: 2.8, latencyP99: 4.2, memory: 214, throughput: 640 }),
      "measured",
      "Pilot only — 1 run. Repeat before drawing conclusions.",
    );
}

function seedTasks(userId: number) {
  const d = db();
  const today = new Date();
  const iso = (offset: number) => new Date(today.getTime() + offset * 864e5).toISOString().slice(0, 10);
  const tasks = [
    { title: "Replace modelled gateway CPU row with measurement", due: iso(2), priority: "high", phase: "Experiment", done: 0 },
    { title: "Design counter-resync recovery procedure", due: iso(5), priority: "high", phase: "Implementation", done: 0 },
    { title: "Read the 3 nearest works in full (Wazid, Gope, Butun)", due: iso(7), priority: "medium", phase: "Literature", done: 0 },
    { title: "Draft threats-to-validity subsection", due: iso(9), priority: "medium", phase: "Writing", done: 0 },
    { title: "Freeze CICIDS2017 feature list and record split indices", due: iso(12), priority: "high", phase: "Experiment", done: 0 },
    { title: "Set up INA219 harness calibration", due: iso(-6), priority: "medium", phase: "Implementation", done: 1 },
    { title: "Submit ethics checklist for keystroke study", due: iso(-2), priority: "low", phase: "Planning", done: 1 },
  ];
  for (const t of tasks) {
    d.prepare("INSERT INTO tasks (user_id, project_id, title, due, done, priority, phase) VALUES (?, ?, ?, ?, ?, ?, ?)").run(
      userId,
      1,
      t.title,
      t.due,
      t.done,
      t.priority,
      t.phase,
    );
  }
}

function seedPapers(userId: number) {
  const d = db();
  const papers = [
    ["c-iot-bc-2020", "reading", 1],
    ["c-puf-2019", "reading", 1],
    ["c-lora-2022", "included", 1],
    ["c-sat-2023", "included", 1],
    ["c-ids-drift-2022", "included", 1],
    ["c-pq-2023", "to-read", 1],
    ["c-otp-2018", "to-read", 0],
    ["c-zta-2022", "to-read", 0],
  ] as const;
  // Imported lazily to avoid a cycle at module init.
  const { corpus } = require("./corpus") as typeof import("./corpus");
  for (const [cid, status, verified] of papers) {
    const p = corpus.find((x) => x.id === cid);
    if (!p) continue;
    d.prepare(
      `INSERT INTO papers (user_id, project_id, corpus_id, title, authors, year, venue, doi, url, abstract, tags, status, verified, source)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ).run(
      userId,
      1,
      p.id,
      p.title,
      p.authors.join(", "),
      p.year,
      p.venue,
      p.doi,
      p.url,
      p.abstract,
      JSON.stringify(p.areas),
      status,
      verified,
      p.source,
    );
  }
}
