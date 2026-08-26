import type { EChartsOption } from "echarts";
import type { Palette } from "./palettes.ts";
import {
  rankedGroups,
  sum,
  type MonthlyPoint,
  type GroupPoint,
  type AgingPoint,
  type Transition,
  type TicketStatus,
} from "./operations-data.ts";

const text = "#687482";
const ink = "#253645";
const grid = "#EDF0F2";
const font =
  '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
const axisLabel = { color: text, fontSize: 11, fontFamily: font };
const tooltip = {
  backgroundColor: "#FFFFFF",
  borderColor: "#E3E8EC",
  borderWidth: 1,
  padding: [12, 15],
  textStyle: { color: ink, fontFamily: font, fontSize: 12 },
  extraCssText: "box-shadow:0 8px 30px #172b3d18;border-radius:10px;",
  confine: true,
};
const base = (description: string): EChartsOption => ({
  animationDuration: 450,
  animationDurationUpdate: 300,
  textStyle: { fontFamily: font },
  aria: { enabled: true, label: { enabled: true, description } },
});

/** A rounded, zero-based scale that also works for replacement datasets. */
export function niceScale(maximum: number) {
  if (!Number.isFinite(maximum) || maximum <= 0) return { max: 4, interval: 1 };
  const magnitude = 10 ** Math.floor(Math.log10(maximum / 4));
  const interval = Math.max(1, Math.ceil(maximum / 4 / magnitude) * magnitude);
  return { max: Math.ceil(maximum / interval) * interval, interval };
}

export function trendOptions(
  data: readonly MonthlyPoint[],
  palette: Palette,
  patterns = false,
): EChartsOption {
  const scale = niceScale(
    Math.max(0, ...data.flatMap((d) => [d.received, d.resolved])),
  );
  return {
    ...base(
      "Monthly ticket volume. Received is a solid line; resolved is dashed. Exact values are available in the data table.",
    ),
    grid: { left: 46, right: 32, top: 24, bottom: 36 },
    tooltip: {
      ...tooltip,
      trigger: "axis",
      axisPointer: {
        type: "line",
        lineStyle: { color: "#A7B5C2", type: "dashed" },
      },
    },
    xAxis: {
      type: "category",
      data: data.map((d) => d.month),
      boundaryGap: false,
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { ...axisLabel, margin: 16 },
    },
    yAxis: {
      type: "value",
      min: 0,
      ...scale,
      axisLabel: {
        ...axisLabel,
        formatter: (value: number) =>
          value >= 1000 ? `${value / 1000}k` : `${value}`,
      },
      splitLine: { lineStyle: { color: grid, type: "dashed" } },
    },
    series: [
      {
        name: "Received",
        type: "line",
        data: data.map((d) => d.received),
        symbol: "circle",
        symbolSize: 7,
        showSymbol: true,
        itemStyle: {
          color: palette.primary,
          borderColor: "#fff",
          borderWidth: 2,
        },
        lineStyle: { width: 3, color: palette.primary },
        areaStyle: { color: palette.primary, opacity: 0.04 },
        emphasis: { focus: "series" },
      },
      {
        name: "Resolved",
        type: "line",
        data: data.map((d) => d.resolved),
        symbol: patterns ? "diamond" : "roundRect",
        symbolSize: 7,
        showSymbol: true,
        itemStyle: {
          color: palette.secondary,
          borderColor: "#fff",
          borderWidth: 2,
        },
        lineStyle: { width: 3, type: "dashed", color: palette.secondary },
        emphasis: { focus: "series" },
      },
    ],
  };
}

export function workloadOptions(
  data: readonly GroupPoint[],
  metric: "received" | "backlog",
  palette: Palette,
  patterns = false,
): EChartsOption {
  const groups = rankedGroups(metric, data);
  return {
    ...base(
      `Groups ranked by ${metric === "received" ? "tickets received" : "open backlog"}, highest first. Each bar has a numeric label.`,
    ),
    grid: { left: 105, right: 40, top: 8, bottom: 32 },
    tooltip: {
      ...tooltip,
      trigger: "axis",
      axisPointer: { type: "shadow", shadowStyle: { color: "#F4F6F8" } },
    },
    xAxis: {
      type: "value",
      axisLabel,
      splitLine: { lineStyle: { color: grid, type: "dashed" } },
      ...niceScale(Math.max(0, ...groups.map((g) => g[metric])) * 1.12),
    },
    yAxis: {
      type: "category",
      inverse: true,
      data: groups.map((g) => g.name),
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { ...axisLabel, color: ink, fontSize: 11, margin: 14 },
    },
    series: [
      {
        name: metric === "received" ? "Received" : "Open backlog",
        type: "bar",
        barWidth: 20,
        data: groups.map((g) => g[metric]),
        itemStyle: {
          color: palette.primary,
          borderRadius: [0, 4, 4, 0],
          ...(patterns
            ? {
                decal: {
                  symbol: "rect",
                  dashArrayX: [1, 0],
                  dashArrayY: [2, 5],
                  rotation: -Math.PI / 4,
                  color: "#FFFFFF55",
                },
              }
            : {}),
        },
        label: {
          show: true,
          position: "right",
          color: ink,
          fontSize: 12,
          fontWeight: 600,
          distance: 9,
        },
        emphasis: { itemStyle: { color: palette.secondary } },
      },
    ],
  };
}

export function distributionOptions(
  data: readonly Transition[],
  palette: Palette,
  labels: readonly [string, string] = ["June 1", "June 30"],
): EChartsOption {
  const statuses: TicketStatus[] = [
    "New",
    "In progress",
    "Blocked",
    "Resolved",
  ];
  const colors = [
    palette.violet,
    palette.primary,
    palette.warning,
    palette.secondary,
  ];
  const total = sum(data.map((d) => d.value));
  return {
    ...base(
      "The same ticket cohort is compared at the beginning and end. The total stays fixed. Segment labels are ticket counts; exact counts are repeated below the chart.",
    ),
    grid: { left: 78, right: 14, top: 14, bottom: 12 },
    tooltip: {
      ...tooltip,
      trigger: "axis",
      axisPointer: { type: "shadow", shadowStyle: { color: "#F4F6F8" } },
      valueFormatter: (value: unknown) => `${value} tickets`,
    },
    xAxis: { type: "value", max: total || 1, show: false },
    yAxis: {
      type: "category",
      inverse: true,
      data: [...labels],
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { ...axisLabel, color: ink, fontSize: 12, margin: 16 },
    },
    series: statuses.map((status, i) => ({
      name: status,
      type: "bar",
      stack: "cohort",
      barWidth: 44,
      data: [
        sum(data.filter((d) => d.from === status).map((d) => d.value)),
        sum(data.filter((d) => d.to === status).map((d) => d.value)),
      ],
      itemStyle: { color: colors[i], borderColor: "#fff", borderWidth: 1 },
      label: {
        show: true,
        position: "inside",
        color: "#FFF",
        fontSize: 12,
        fontWeight: 600,
        formatter: (params: { value: unknown }) =>
          Number(params.value) / total >= 0.06 ? String(params.value) : "",
      },
      emphasis: { focus: "series" },
    })),
  };
}

export function agingOptions(
  data: readonly AgingPoint[],
  palette: Palette,
  patterns = false,
  percentage = false,
): EChartsOption {
  const fields = ["onTrack", "atRisk", "overdue"] as const;
  const names = ["On track", "At risk · due ≤24h", "Overdue"];
  const colors = [palette.secondary, palette.warning, palette.danger];
  return {
    ...base(
      "Open tickets by calendar age and SLA status. SLA risk comes from the due time, not age alone. All counts are available in the data table.",
    ),
    grid: { left: 76, right: 24, top: 16, bottom: 30 },
    tooltip: {
      ...tooltip,
      trigger: "axis",
      axisPointer: { type: "shadow", shadowStyle: { color: "#F4F6F8" } },
      valueFormatter: (value: unknown) =>
        percentage ? `${Number(value).toFixed(1)}%` : `${value} tickets`,
    },
    xAxis: {
      type: "value",
      ...(percentage
        ? { max: 100 }
        : niceScale(
            Math.max(0, ...data.map((d) => d.onTrack + d.atRisk + d.overdue)),
          )),
      axisLabel: {
        ...axisLabel,
        formatter: percentage ? "{value}%" : "{value}",
      },
      splitLine: { lineStyle: { color: grid, type: "dashed" } },
    },
    yAxis: {
      type: "category",
      inverse: true,
      data: data.map((d) => d.age),
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { ...axisLabel, color: ink, margin: 14 },
    },
    series: fields.map((key, index) => ({
      name: names[index],
      type: "bar",
      stack: "total",
      barWidth: 30,
      data: data.map((d) =>
        percentage
          ? (d[key] / (d.onTrack + d.atRisk + d.overdue || 1)) * 100
          : d[key],
      ),
      itemStyle: {
        color: colors[index],
        ...(patterns && index > 0
          ? {
              decal: {
                symbol: index === 1 ? "rect" : "circle",
                dashArrayX: index === 1 ? [1, 0] : [1, 3],
                dashArrayY: [2, 4],
                rotation: -Math.PI / 4,
                color: "#FFFFFF65",
              },
            }
          : {}),
      },
      label: {
        show: true,
        color: "#FFF",
        fontSize: 11,
        fontWeight: 600,
        formatter: (params: { value: unknown }) =>
          Number(params.value) >= (percentage ? 12 : 10)
            ? percentage
              ? `${Math.round(Number(params.value))}%`
              : String(params.value)
            : "",
      },
      emphasis: { focus: "series" },
    })),
  };
}
