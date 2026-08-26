import assert from "node:assert/strict";
import test from "node:test";
import * as echarts from "echarts";
import {
  dataset,
  transitions,
  statusDistribution,
  june,
  juneOpeningBacklog,
  openBacklog,
  cohortResolved,
  sum,
  rankedGroups,
  toCSV,
} from "../lib/operations-data.ts";
import { palettes, contrastRatio } from "../lib/palettes.ts";
import {
  trendOptions,
  workloadOptions,
  distributionOptions,
  agingOptions,
  niceScale,
} from "../lib/chart-options.ts";

test("Monthly, group, cohort, and age totals reconcile", () => {
  const received = sum(dataset.monthly.map((d) => d.received));
  const resolved = sum(dataset.monthly.map((d) => d.resolved));
  assert.equal(dataset.beginningBacklog + received - resolved, openBacklog);
  assert.equal(sum(dataset.groups.map((g) => g.received)), june.received);
  assert.equal(sum(dataset.groups.map((g) => g.resolved)), june.resolved);
  for (const group of dataset.groups)
    assert.equal(
      group.opening + group.received - group.resolved,
      group.backlog,
    );
  assert.equal(
    sum(dataset.aging.map((a) => a.onTrack + a.atRisk + a.overdue)),
    openBacklog,
  );
  assert.equal(sum(transitions.map((t) => t.value)), juneOpeningBacklog);
  assert.equal(sum(statusDistribution.map((d) => d.start)), juneOpeningBacklog);
  assert.equal(sum(statusDistribution.map((d) => d.end)), juneOpeningBacklog);
  assert.equal(cohortResolved, 332);
  assert.equal(juneOpeningBacklog - cohortResolved, 108);
  assert.equal(openBacklog, 284);
  assert.equal(
    dataset.aging[3].overdue / sum(dataset.aging.map((a) => a.overdue)),
    0.6,
  );
});

test("Both workload metrics sort descending without mutating the data", () => {
  const original = JSON.stringify(dataset.groups);
  for (const metric of ["received", "backlog"]) {
    const ranked = rankedGroups(metric);
    for (let i = 1; i < ranked.length; i++)
      assert.ok(ranked[i - 1][metric] >= ranked[i][metric]);
  }
  assert.equal(JSON.stringify(dataset.groups), original);
});

test("CSV handles quoting, line breaks, numeric negatives, and formula-like text", () => {
  assert.equal(
    toCSV(
      ["Name", "Value"],
      [
        ['A, "quoted"', -12],
        ["=HYPERLINK(1)", "line\nbreak"],
      ],
    ),
    'Name,Value\r\n"A, ""quoted""",-12\r\n\'=HYPERLINK(1),"line\nbreak"',
  );
});

for (const palette of palettes) {
  test(`${palette.name}: all marks have 3:1 contrast; white bar labels have 4.5:1`, () => {
    for (const key of [
      "primary",
      "secondary",
      "violet",
      "neutral",
      "warning",
      "danger",
    ]) {
      assert.ok(
        contrastRatio(palette[key]) >= 3,
        `${palette.name} ${key} mark contrast`,
      );
    }
    for (const key of ["primary", "secondary", "violet", "warning", "danger"]) {
      assert.ok(
        contrastRatio(palette[key]) >= 4.5,
        `${palette.name} ${key} white label contrast`,
      );
    }
  });
  const options = [
    ["trend", trendOptions(dataset.monthly, palette)],
    ["workload", workloadOptions(dataset.groups, "received", palette)],
    ["distribution", distributionOptions(transitions, palette)],
    ["aging", agingOptions(dataset.aging, palette)],
  ];
  for (const [name, option] of options) {
    test(`${palette.name}: ${name} renders at narrow and wide widths`, () => {
      for (const width of [290, 680]) {
        const chart = echarts.init(null, null, {
          renderer: "svg",
          ssr: true,
          width,
          height: 280,
        });
        try {
          chart.setOption({
            ...option,
            animation: false,
            aria: { enabled: false },
          });
          const svg = chart.renderToSVGString();
          assert.ok(svg.includes("<svg"));
          assert.ok(svg.includes("<path"));
          assert.doesNotMatch(svg, /NaN|Infinity/);
        } finally {
          chart.dispose();
        }
      }
    });
  }
}

test("Replacement data drives scales and handles empty/zero datasets", () => {
  const palette = palettes[0];
  const big = trendOptions(
    [{ month: "Jul", received: 90000, resolved: 100000, mttr: 5 }],
    palette,
  );
  assert.ok(big.yAxis.max >= 100000);
  assert.equal(niceScale(0).max, 4);
  const zero = agingOptions(
    [{ age: "Empty", onTrack: 0, atRisk: 0, overdue: 0 }],
    palette,
    false,
    true,
  );
  assert.deepEqual(
    zero.series.map((s) => s.data[0]),
    [0, 0, 0],
  );
  const custom = distributionOptions(transitions, palette, ["Start", "End"]);
  assert.deepEqual(custom.yAxis.data, ["Start", "End"]);
  assert.ok(workloadOptions([], "backlog", palette).xAxis.max > 0);
});
