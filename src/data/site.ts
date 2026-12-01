export const site = {
  name: "Sarthi Technology",
  shortName: "Sarthi",
  url: "https://apache2op.github.io/sarthi-technology",
  email: "info@sarthi.technology",
  phoneDisplay: "+91 79859 84080",
  phoneHref: "tel:+917985984080",
  whatsapp: "https://wa.me/917985984080",
  youtube: "https://www.youtube.com/@SarthiTechnology",
  playStore:
    "https://play.google.com/store/apps/details?id=com.sarthitechnology.compass",
  description:
    "Sarthi is an independent software studio in India. We build, harden, run, and care for web and mobile products — one guide for the whole road.",
};

export type Stage = {
  id: string;
  number: string;
  name: string;
  tagline: string;
  icon: "wheel" | "bow" | "conch" | "lotus" | "diya" | "kalash";
  summary: string;
  includes: string[];
  deliverables: string[];
  signal: string;
  services: string[];
};

export const stages: Stage[] = [
  {
    id: "build",
    number: "01",
    name: "Build",
    tagline: "Make the vehicle.",
    icon: "wheel",
    summary:
      "Web applications, mobile apps, APIs, and internal tools — designed around the work people actually do, not a demo.",
    includes: [
      "Product and technical discovery",
      "Interface design and prototyping",
      "Web and mobile application development",
      "APIs, integrations, and data models",
      "QA, launch, and handover",
    ],
    deliverables: [
      "Working software",
      "Source code",
      "Architecture notes",
      "A runbook",
      "A handover session",
    ],
    signal:
      "You have an idea, a rebuild, or a workflow that has outgrown spreadsheets.",
    services: ["Web development", "App development"],
  },
  {
    id: "harden",
    number: "02",
    name: "Harden",
    tagline: "Forge the armour.",
    icon: "bow",
    summary:
      "Performance and security are design constraints, not a cleanup phase. We find the weak points before real traffic does.",
    includes: [
      "Performance budgets and Core Web Vitals",
      "Load and resilience testing",
      "Security reviews and access control",
      "Dependency and secrets hygiene",
      "Backup and recovery drills",
    ],
    deliverables: [
      "Prioritised findings",
      "Fixes shipped",
      "Monitoring",
      "A recovery checklist",
    ],
    signal:
      "It works, but it feels slow, fragile, or riskier than it should.",
    services: ["Performance & security"],
  },
  {
    id: "run",
    number: "03",
    name: "Run",
    tagline: "Hold the reins.",
    icon: "conch",
    summary:
      "Infrastructure, deployment, and hosting that are boring on purpose: repeatable, observable, and easy to hand over.",
    includes: [
      "Infrastructure design and setup",
      "CI/CD and environment strategy",
      "Deployment and hosting",
      "Monitoring, logging, and alerting",
      "Incident response and cost control",
    ],
    deliverables: [
      "Reproducible infrastructure",
      "A deploy pipeline",
      "Dashboards",
      "An on-call runbook",
    ],
    signal:
      "You are launching, scaling, or carrying too much operational load.",
    services: ["Infrastructure management", "Deployment & hosting"],
  },
  {
    id: "care",
    number: "04",
    name: "Care",
    tagline: "Keep the lamp.",
    icon: "lotus",
    summary:
      "Software needs maintenance like anything else. We keep it patched, monitored, documented, and moving forward.",
    includes: [
      "Maintenance and dependency updates",
      "Monitoring and support",
      "Backups and recovery",
      "Small improvements and fixes",
      "Documentation and knowledge transfer",
    ],
    deliverables: [
      "A maintenance plan",
      "A response process",
      "A monthly health note",
      "A prioritised backlog",
    ],
    signal:
      "You have a live product and no one whose job is to look after it.",
    services: ["Maintenance & support"],
  },
];

export type RecordEntry = {
  id: string;
  day: string;
  dayLong: string;
  title: string;
  body: string;
  parts: string[];
};

export const serviceRecord: RecordEntry[] = [
  {
    id: "day-01",
    day: "Day 01",
    dayLong: "Day one",
    title: "Ship the first version.",
    body: "One app, one database, and a deploy you can repeat. Nothing you do not need yet.",
    parts: ["01 Client", "03 App", "04 Deploy", "05 Database"],
  },
  {
    id: "day-30",
    day: "Day 30",
    dayLong: "Day thirty",
    title: "Traffic finds you.",
    body: "Add an edge cache, an error tracker, and a backup you have actually restored.",
    parts: ["02 Edge", "06 Cache", "07 Backup", "08 Observe"],
  },
  {
    id: "day-90",
    day: "Day 90",
    dayLong: "Day ninety",
    title: "The first bad night.",
    body: "Add a queue, an alert that matters, and a runbook someone else can follow at 2am.",
    parts: ["09 Queue", "10 Worker", "11 Alert", "12 Runbook"],
  },
  {
    id: "day-365",
    day: "Day 365",
    dayLong: "Day three hundred and sixty-five",
    title: "Growth changes the shape.",
    body: "Add a read replica, autoscaling, a status page, and a restore drill on the calendar.",
    parts: ["13 Replica", "14 Autoscale", "15 Status", "16 Restore drill"],
  },
  {
    id: "day-1000",
    day: "Day 1,000",
    dayLong: "Day one thousand",
    title: "Boring, in the best way.",
    body: "Documented, monitored, maintained. The team can change it without fear — and without us in the room.",
    parts: ["12 Runbook", "18 Care loop", "19 Steady state"],
  },
];

export const principles = [
  {
    number: "01",
    title: "Explain the work.",
    body: "Plain-language plans, written decisions, and no black boxes. If we cannot explain it, we do not understand it well enough.",
  },
  {
    number: "02",
    title: "Build for the day after launch.",
    body: "Performance, security, and maintenance are part of the design — not a cleanup phase after the demo.",
  },
  {
    number: "03",
    title: "Make it observable.",
    body: "Logs, metrics, alerts, and a runbook. A system should tell you what is wrong before a customer does.",
  },
  {
    number: "04",
    title: "Leave it documented.",
    body: "Code, infrastructure, and decisions should make sense without us in the room. The goal is independence, not dependency.",
  },
];

export const processSteps = [
  {
    number: "01",
    title: "Brief",
    body: "A short written brief, a conversation if needed, and a clear problem statement.",
  },
  {
    number: "02",
    title: "Map",
    body: "Constraints, architecture, risks, and a plan small enough to start.",
  },
  {
    number: "03",
    title: "Build",
    body: "Short releases, working software, and decisions written down as we go.",
  },
  {
    number: "04",
    title: "Harden",
    body: "Performance, security, backups, and monitoring before the traffic arrives.",
  },
  {
    number: "05",
    title: "Handover",
    body: "Code, infrastructure, docs, and a runbook you can actually use.",
  },
];

export const questions = [
  "What does success look like in six months?",
  "Who uses this every day, and what can't they afford to lose?",
  "What is the one thing that must not fail?",
  "What does the team already maintain, and what should we take off its plate?",
  "Who owns the code, the infrastructure, and the decisions after launch?",
];

export const artifacts = [
  {
    id: "teaching",
    number: "01",
    kicker: "Public teaching",
    title: "The teaching archive",
    meta: "Sarthi Technology on YouTube · since 2016",
    stat: "362 lessons · 10.5K subscribers · 2.7M views",
    href: site.youtube,
    cta: "Watch the archive",
    external: true,
  },
  {
    id: "compass",
    number: "02",
    kicker: "Shipped product",
    title: "Pro Compass",
    meta: "Sarthi Technology on Google Play",
    stat: "100+ downloads · a real Android app",
    href: site.playStore,
    cta: "View on Google Play",
    external: true,
  },
  {
    id: "site",
    number: "03",
    kicker: "Live specimen",
    title: "This site",
    meta: "Built and maintained by Sarthi",
    stat: "No trackers · no cookies · no client-side UI framework",
    href: "#build-receipt",
    cta: "Read the build receipt",
    external: false,
  },
];
