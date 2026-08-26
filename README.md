# Chartroom

A simple, reusable operations chart reference built with **Next.js, TypeScript, and Apache ECharts**. Four charts tell one connected story; data and code stay out of the way until needed.

## Run locally

Requires Node.js 22.13+ (Node 24 tested) and npm.

```sh
npm ci
npm run dev
```

Open the local address printed by Next.js. For a production server:

```sh
npm run build
npm start
```

The default commands use native Next.js. No API keys, database, environment file, or connected account is required.

## The collection

1. **Monthly volume** — received and resolved on a common, zero-based timeline.
2. **Ranked workload** — June received tickets by operational group.
3. **Beginning / end** — two stacked distributions of the same 440 opening tickets. This compares status distributions; it does not imply an individual journey.
4. **Backlog health** — open-ticket age by deadline-based SLA risk.

Each example has a plain-language takeaway, an expandable semantic data table, CSV export, and a copyable React recipe. Three selectable palettes update all four charts. Colors, line styles, direct labels, and text tables provide multiple cues.

## Reuse

- `components/canvas-chart.tsx`: client chart renderer, lazy module loading, ResizeObserver, and reduced-motion support.
- `components/chart-card.tsx`: optional reusable story/data/code card.
- `lib/chart-options.ts`: typed, data-driven option builders. Scales adjust to replacement data.
- `lib/operations-data.ts`: clearly fictional data, reusable types, CSV serialization, and reconciled totals.
- `lib/palettes.ts`: color tokens and contrast calculator.
- `lib/echarts.ts`: registers only line/bar chart types and the components they need.
- `app/globals.css`: layout and chart container styles.

To reuse a chart, copy the renderer and the lib modules above, install `echarts`, and pass a typed array to an option builder. Supply a container with `width: 100%; height: 280px`. Give each chart a meaningful label, text summary, and data-table alternative. For a complete card, also copy ChartCard, its styles, and install `lucide-react`. The inline recipes use the usual `@/*` TypeScript path alias.

`distributionOptions(transitions, palette, ["Start", "End"])` accepts replacement period labels. Workload supports received/backlog, and age charts optionally support percentage/pattern display; those controls are intentionally omitted from this simple reference page.

All text in `reference-page.tsx` is example narrative. Rewrite insights, periods, percentages, and definitions when changing data; option builders cannot validate a business interpretation.

## Definitions and reconciliation

All examples use a **June 30, 2026** cutoff. No live data or user information is included.

- H1 received **7,100**, resolved **7,216**: opening backlog **400** + received − resolved = ending backlog **284**.
- June opening backlog **440** + received **1,240** − resolved **1,396** = **284** open.
- Cohort resolution rate **75.5%** = **332 / 440**, tracking only the tickets open on June 1.
- June resolved / received **112.6%** is a throughput ratio, which can exceed 100%; it is not cohort resolution rate.
- Of June-end backlog, **108** came from the opening cohort and **176** arrived during June.
- SLA split: **178 on track + 66 at risk + 40 overdue = 284**.
- At risk means due within 24 hours of cutoff; overdue means past the due timestamp. Calendar age does not itself determine SLA status.
- MTTR **7.4 hours** is the mean calendar time from creation to resolution among June closures.
- Assumptions: no reopened, merged, or deleted tickets.

The aggregate MTTR is illustrative; there is no hidden ticket-level dataset behind this reference.

## Verify

```sh
npm run build
npm run lint
npm test
```

Tests reconcile totals, validate CSV quoting/formula handling, test rankings and replacement-data scales, calculate palette contrast, and render all chart/palette combinations through ECharts at narrow and wide sizes. These are automated renderer checks, not a browser interaction or visual audit.

The optional Sites/Cloudflare adapter has its own build and server-render check:

```sh
npm run build:sites
npm run test:render
```

`npm test` skips only the adapter-render test if that build does not exist. Native Next.js does not require the adapter.

## Hosting

Deploy the native Next.js app to a compatible Node host, or use the included optional Sites adapter. For a fork, remove the `project_id` from `.openai/hosting.json` before provisioning a new Site. Never deploy into the original project's identity.

Public source: [vijay-sachdeva/chartroom-operations](https://github.com/vijay-sachdeva/chartroom-operations).

## Accessibility

- Semantic headings, keyboard focus indicators, native disclosure controls, and labeled copy/export buttons.
- Four semantic data tables; chart values do not depend on pointer hover.
- Distinct received/resolved line styles and direct numeric bar labels.
- The provided chart colors have at least 3:1 contrast against white; bar labels are checked at 4.5:1.
- Reduced-motion preferences disable chart animation and smooth scrolling.
- Text contrast and color combinations should be reassessed after customization. This is not a claim of a full accessibility certification.

## License

MIT. See LICENSE. Third-party packages retain their own licenses.
