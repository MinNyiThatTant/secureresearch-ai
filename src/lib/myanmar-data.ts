/**
 * Myanmar Research Context — curated opportunity set.
 *
 * Each opportunity states its evidence basis explicitly. Where the evidence is
 * partial or region-general rather than Myanmar-specific, that is said in the
 * `evidenceCaveat` field rather than glossed over.
 */

export type MyanmarOpportunity = {
  id: string;
  title: string;
  theme: string;
  problem: string;
  constraint: string;
  idea: string;
  evidence: string;
  evidenceCaveat?: string;
  hardware: string[];
  costUsd: number;
  months: number;
  difficulty: "undergraduate" | "masters" | "phd";
  metrics: string[];
  feasibility: number;
  impact: number;
  corpusIds: string[];
};

export const myanmarOpportunities: MyanmarOpportunity[] = [
  {
    id: "mm-rural-connect",
    title: "Delay-Tolerant Authentication for Intermittent Rural Links",
    theme: "Rural Connectivity",
    problem:
      "Field devices in rural areas lose backhaul for hours. Any authentication that requires a live server round-trip fails, and operators disable security to keep the service running.",
    constraint: "Backhaul outage of 1–12 hours; devices powered by solar with limited battery.",
    idea:
      "Design a bounded-staleness authentication mode: devices hold a signed, time-boxed credential bundle and fall back to it when the server is unreachable, with the risk window quantified and logged for later reconciliation.",
    evidence:
      "LoRaWAN security literature identifies join/re-join as the highest-impact low-effort attack class, and notes that re-join cost under packet loss is unquantified.",
    evidenceCaveat:
      "The gap is documented at the protocol level; the specific outage durations used here are from field reports, not a national measurement study. State this in your limitations.",
    hardware: ["ESP32", "LoRa module (SX1276)", "Raspberry Pi 4"],
    costUsd: 110,
    months: 6,
    difficulty: "masters",
    metrics: ["Availability during outage (%)", "Energy per session (mJ)", "Reconciliation conflicts", "Auth time (ms)"],
    feasibility: 78,
    impact: 92,
    corpusIds: ["c-lora-2022", "c-iot-bc-2020"],
  },
  {
    id: "mm-campus-identity",
    title: "Federated Campus Identity Without a Reliable Uplink",
    theme: "Secure University Information Systems",
    problem:
      "Universities run departmental identity silos (student records, library, LMS) with no common trust anchor. Centralising requires reliable connectivity and budget most institutions do not have.",
    constraint: "Multiple departments, one congested uplink, no budget for commercial IAM.",
    idea:
      "A lightweight federated identity broker using signed assertions cached at each department, with a documented key-rotation procedure that works over intermittent links.",
    evidence:
      "Zero-trust reference architecture assumes mature identity infrastructure and reliable connectivity; degraded-mode behaviour is not specified.",
    evidenceCaveat:
      "Evidence is architecture-level guidance, not a campus measurement study. Validate the topology assumptions in your own environment first.",
    hardware: ["Laptop", "2× mini PC"],
    costUsd: 60,
    months: 5,
    difficulty: "masters",
    metrics: ["Availability (%)", "Policy evaluation latency", "Key rotation downtime", "Deployment cost (USD)"],
    feasibility: 82,
    impact: 85,
    corpusIds: ["c-zta-2022", "c-mfa-2019"],
  },
  {
    id: "mm-sms-otp",
    title: "SMS-OTP Failure Analysis and a Low-Cost Second Factor",
    theme: "Mobile-Based Authentication",
    problem:
      "SMS OTP remains the default second factor for banking and university portals, but delivery delay and SIM-swap fraud break it precisely where connectivity is weakest.",
    constraint: "Feature phones and low-end Android in use; users on prepaid data; shared devices.",
    idea:
      "Measure OTP delivery failure rates on a controlled testbed, then evaluate a TOTP-over-USSD or offline-seed alternative against the measured baseline for both security and completion rate.",
    evidence:
      "Measurement work on SMS OTP documents failure from delivery delay, SIM swap and user forwarding, and argues SMS should not be the sole factor.",
    evidenceCaveat:
      "Published failure rates are operator- and region-specific. Re-measure locally rather than quoting foreign figures as if they applied.",
    hardware: ["Android device", "Laptop"],
    costUsd: 45,
    months: 4,
    difficulty: "undergraduate",
    metrics: ["Delivery failure rate (%)", "Completion rate (%)", "Auth time (s)", "Cost per auth (USD)"],
    feasibility: 88,
    impact: 88,
    corpusIds: ["c-otp-2018", "c-mfa-2019"],
  },
  {
    id: "mm-payment",
    title: "Offline Risk Scoring at the Mobile-Money Agent Counter",
    theme: "Local Digital Payment Security",
    problem:
      "Agent-side fraud (collusion, phantom transactions, social engineering) dominates mobile-money losses, and authorisation often happens on USSD where a server call is unreliable.",
    constraint: "USSD/SIM-toolkit channel; agent devices are low-end Android; regulators require explainable decisions.",
    idea:
      "A distilled, explainable decision-list scorer that runs on the agent handset with a bounded-value offline fallback, evaluated for false declines and decision latency.",
    evidence:
      "Analysis of mobile-payment threats in developing economies identifies agent-side fraud as dominant and leaves lightweight risk-scoring prototypes unevaluated.",
    evidenceCaveat:
      "Real transaction data is not publicly available. You will work with synthetic traces calibrated to published aggregates — label every table as simulated.",
    hardware: ["Android device", "Laptop"],
    costUsd: 50,
    months: 5,
    difficulty: "masters",
    metrics: ["Precision", "Recall", "False decline rate (%)", "Response time (ms)", "Model size (KB)"],
    feasibility: 70,
    impact: 90,
    corpusIds: ["c-pay-2021", "c-mfa-2019"],
  },
  {
    id: "mm-campus-iot",
    title: "Smart-Campus IoT Sensor Security on a Zero-Budget Testbed",
    theme: "Smart Campus IoT Security",
    problem:
      "Campus IoT pilots (attendance, environment sensing) are deployed with default credentials and no update path, because the security tooling assumes enterprise budgets.",
    constraint: "ESP32-class devices, one gateway, no dedicated security staff.",
    idea:
      "A provisioning-and-rotation workflow using only open-source components, with measured overhead on the gateway and a documented recovery procedure for lost devices.",
    evidence:
      "IoT authentication literature reports strong cryptographic properties but typically assumes PUF-capable silicon unavailable on commodity boards.",
    evidenceCaveat:
      "The PUF limitation is a documented constraint of that line of work; the campus deployment pattern here is your own design choice and must be justified.",
    hardware: ["ESP32", "Raspberry Pi 4"],
    costUsd: 90,
    months: 4,
    difficulty: "undergraduate",
    metrics: ["Provisioning time (s)", "Gateway CPU (%)", "Memory (MB)", "Failed rotations"],
    feasibility: 90,
    impact: 78,
    corpusIds: ["c-puf-2019", "c-iot-bc-2020"],
  },
  {
    id: "mm-awareness",
    title: "Measuring Security Awareness Training Transfer, Not Quiz Scores",
    theme: "Cybersecurity Awareness and Education",
    problem:
      "Awareness programmes are evaluated with post-training quizzes, which measure recall rather than behaviour. Institutions cannot tell whether the training changed anything.",
    constraint: "Limited staff time; no phishing simulation licence; ethics approval required.",
    idea:
      "A consented, low-risk behavioural measurement: compare report-rates of simulated-but-clearly-marked test messages before and after training, with a pre-registered analysis plan.",
    evidence:
      "Usability studies of authentication flows show that recovery steps, not enrolment, are the dominant failure point — a behavioural finding invisible to quiz-based evaluation.",
    evidenceCaveat:
      "Phishing simulation without consent is ethically fraught. Use an opt-in cohort and debrief immediately; this constrains sample size.",
    hardware: ["Laptop"],
    costUsd: 20,
    months: 4,
    difficulty: "masters",
    metrics: ["Report rate (%)", "Click rate (%)", "Time to report (min)", "Retention at 8 weeks"],
    feasibility: 74,
    impact: 72,
    corpusIds: ["c-mfa-2019", "c-phish-2021"],
  },
  {
    id: "mm-bandwidth",
    title: "Security Overhead Under Constrained Bandwidth: A Measured Budget",
    theme: "Limited Internet Bandwidth",
    problem:
      "Security controls (TLS inspection, log shipping, agent telemetry) consume bandwidth that is the scarcest resource. Administrators disable controls to protect throughput without knowing the actual trade-off.",
    constraint: "Shared uplink with contention; no traffic-shaping hardware.",
    idea:
      "Measure the bandwidth and latency cost of a standard control set under emulated constrained links, producing a cost table administrators can use to prioritise.",
    evidence:
      "Federated and distributed detection work reports communication cost as an estimate rather than a measurement over realistic low-bandwidth links.",
    evidenceCaveat:
      "Emulated link characteristics approximate but do not reproduce a specific national network. Report your emulation parameters.",
    hardware: ["Laptop", "Optional: 2× mini PC"],
    costUsd: 30,
    months: 4,
    difficulty: "undergraduate",
    metrics: ["Network overhead (bytes)", "Added latency (ms)", "Throughput loss (%)", "CPU usage (%)"],
    feasibility: 92,
    impact: 70,
    corpusIds: ["c-fl-2021", "c-zta-2022"],
  },
  {
    id: "mm-lightweight",
    title: "Lightweight Crypto on Commodity MCUs: What Actually Fits",
    theme: "Lightweight Authentication for Resource-Constrained Devices",
    problem:
      "Post-quantum and modern AEAD primitives are benchmarked on specific MCU families; practitioners have no guidance for the cheap boards actually available locally.",
    constraint: "ESP32/Arduino-class devices, no hardware crypto acceleration guaranteed, 512 KB RAM ceiling.",
    idea:
      "A reproducible benchmark matrix of key establishment and AEAD options on locally purchasable boards, reporting cycles, RAM, flash and energy per handshake.",
    evidence:
      "Post-quantum benchmarking on constrained MCUs reports cycle counts and memory, but for a single MCU family and without end-to-end protocol or energy measurement.",
    evidenceCaveat:
      "Benchmark results are hardware-specific by construction; your contribution is the coverage of locally available boards, not a universal claim.",
    hardware: ["ESP32", "Arduino", "Laptop"],
    costUsd: 75,
    months: 4,
    difficulty: "masters",
    metrics: ["Handshake time (ms)", "RAM peak (KB)", "Flash (KB)", "Energy (mJ)"],
    feasibility: 86,
    impact: 80,
    corpusIds: ["c-pq-2023", "c-puf-2019"],
  },
];

export const MYANMAR_THEMES = [
  "Rural Connectivity",
  "Secure University Information Systems",
  "Mobile-Based Authentication",
  "Local Digital Payment Security",
  "Smart Campus IoT Security",
  "Cybersecurity Awareness and Education",
  "Limited Internet Bandwidth",
  "Lightweight Authentication for Resource-Constrained Devices",
  "Affordable Cybersecurity Solutions",
  "Low-Cost Network Infrastructure",
];
