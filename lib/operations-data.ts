/** Fictional, reconciled data. Counts represent tickets, not people. */
export const dataset = {
  name: "Operations / H1 2026",
  snapshot: "30 Jun 2026",
  unit: "tickets",
  beginningBacklog: 400,
  monthly: [
    { month: "Jan", received: 980, resolved: 920, mttr: 10.8 },
    { month: "Feb", received: 1100, resolved: 1030, mttr: 10.2 },
    { month: "Mar", received: 1280, resolved: 1200, mttr: 9.6 },
    { month: "Apr", received: 1180, resolved: 1260, mttr: 8.9 },
    { month: "May", received: 1320, resolved: 1410, mttr: 8.1 },
    { month: "Jun", received: 1240, resolved: 1396, mttr: 7.4 },
  ],
  groups: [
    {
      name: "Platform",
      opening: 132,
      received: 390,
      resolved: 451,
      backlog: 71,
    },
    {
      name: "Customer ops",
      opening: 86,
      received: 286,
      resolved: 315,
      backlog: 57,
    },
    {
      name: "IT services",
      opening: 72,
      received: 224,
      resolved: 255,
      backlog: 41,
    },
    {
      name: "Finance ops",
      opening: 61,
      received: 162,
      resolved: 173,
      backlog: 50,
    },
    {
      name: "People ops",
      opening: 48,
      received: 108,
      resolved: 128,
      backlog: 28,
    },
    { name: "Workplace", opening: 41, received: 70, resolved: 74, backlog: 37 },
  ],
  aging: [
    { age: "0–2 days", onTrack: 94, atRisk: 4, overdue: 0 },
    { age: "3–7 days", onTrack: 64, atRisk: 22, overdue: 6 },
    { age: "8–14 days", onTrack: 18, atRisk: 26, overdue: 10 },
    { age: "15+ days", onTrack: 2, atRisk: 14, overdue: 24 },
  ],
} as const;

export type MonthlyPoint = {
  month: string;
  received: number;
  resolved: number;
  mttr: number;
};
export type GroupPoint = {
  name: string;
  opening: number;
  received: number;
  resolved: number;
  backlog: number;
};
export type AgingPoint = {
  age: string;
  onTrack: number;
  atRisk: number;
  overdue: number;
};
export type TicketStatus = "New" | "In progress" | "Blocked" | "Resolved";
export type Transition = {
  from: TicketStatus;
  to: TicketStatus;
  value: number;
};

/** Fixed cohort: the 440 tickets open on June 1. No new June arrivals are added. */
export const transitions: readonly Transition[] = [
  { from: "New", to: "Resolved", value: 130 },
  { from: "New", to: "In progress", value: 34 },
  { from: "New", to: "Blocked", value: 10 },
  { from: "New", to: "New", value: 6 },
  { from: "In progress", to: "Resolved", value: 146 },
  { from: "In progress", to: "In progress", value: 16 },
  { from: "In progress", to: "Blocked", value: 6 },
  { from: "In progress", to: "New", value: 2 },
  { from: "Blocked", to: "Resolved", value: 56 },
  { from: "Blocked", to: "In progress", value: 18 },
  { from: "Blocked", to: "Blocked", value: 12 },
  { from: "Blocked", to: "New", value: 4 },
];

export const sum = (values: readonly number[]) =>
  values.reduce((total, value) => total + value, 0);
export const number = (value: number) =>
  new Intl.NumberFormat("en-US").format(value);
export const june = dataset.monthly[5];
export const may = dataset.monthly[4];
export const openBacklog = sum(dataset.groups.map((g) => g.backlog));
export const juneOpeningBacklog = sum(dataset.groups.map((g) => g.opening));
export const cohortResolved = sum(
  transitions
    .filter((flow) => flow.to === "Resolved")
    .map((flow) => flow.value),
);
export const cohortClosureRate = (cohortResolved / juneOpeningBacklog) * 100;
export const overdueCount = sum(dataset.aging.map((age) => age.overdue));
export const atRiskCount = sum(dataset.aging.map((age) => age.atRisk));
export const statusDistribution = (
  ["New", "In progress", "Blocked", "Resolved"] as const
).map((status) => ({
  status,
  start: sum(
    transitions
      .filter((flow) => flow.from === status)
      .map((flow) => flow.value),
  ),
  end: sum(
    transitions.filter((flow) => flow.to === status).map((flow) => flow.value),
  ),
}));

export function rankedGroups(
  metric: "received" | "backlog",
  rows: readonly GroupPoint[] = dataset.groups,
) {
  return [...rows].sort((a, b) => b[metric] - a[metric]);
}

/** RFC 4180 CSV escaping; guard against formulas when repurposed with user data. */
export function toCSV(
  headers: readonly string[],
  rows: readonly (readonly (string | number)[])[],
) {
  const escape = (value: string | number) => {
    const text = String(value);
    const safe =
      typeof value === "string" && /^[=+@\-\t\r]/.test(text)
        ? `'${text}`
        : text;
    return /[",\r\n]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
  };
  return [headers, ...rows]
    .map((row) => row.map(escape).join(","))
    .join("\r\n");
}
