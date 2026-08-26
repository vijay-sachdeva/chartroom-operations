"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import {
  ArrowUpRight,
  ArrowDownRight,
  ArrowDownToLine,
  Check,
  ChevronDown,
  Code2,
  ExternalLink,
  Palette as PaletteIcon,
  TrendingUp,
  CalendarDays,
} from "lucide-react";
import { ChartCard, downloadText } from "./chart-card";
import { CanvasChart } from "./canvas-chart";
import {
  agingOptions,
  distributionOptions,
  trendOptions,
  workloadOptions,
} from "../lib/chart-options";
import { palettes, contrastRatio } from "../lib/palettes";
import {
  atRiskCount,
  cohortClosureRate,
  cohortResolved,
  dataset,
  june,
  juneOpeningBacklog,
  may,
  number,
  openBacklog,
  overdueCount,
  statusDistribution,
  transitions,
} from "../lib/operations-data";

const sourceUrl = "https://github.com/vijay-sachdeva/chartroom-operations";

function Legend({
  color,
  children,
  dashed = false,
}: {
  color: string;
  children: ReactNode;
  dashed?: boolean;
}) {
  return (
    <span className="legend-item">
      <i
        className={dashed ? "legend-line dashed" : "legend-dot"}
        style={{ "--legend-color": color } as CSSProperties}
      />
      {children}
    </span>
  );
}

function recipe(
  type: "trend" | "workload" | "distribution" | "aging",
  paletteId: string,
) {
  const args = {
    trend: "dataset.monthly, palette",
    workload: 'dataset.groups, "received", palette',
    distribution: "transitions, palette",
    aging: "dataset.aging, palette",
  };
  return `"use client";\n\nimport { CanvasChart } from "@/components/canvas-chart";\nimport { ${type}Options } from "@/lib/chart-options";\nimport { ${type === "distribution" ? "transitions" : "dataset"} } from "@/lib/operations-data";\nimport { palettes } from "@/lib/palettes";\n\nconst palette = palettes.find(p => p.id === "${paletteId}")!;\n\nexport default function MyChart() {\n  return (\n    <CanvasChart\n      option={${type}Options(${args[type]})}\n      label="Describe the question, period, and key result here."\n    />\n  );\n}\n\n// Include chart container CSS and CanvasChart dependencies.\n// Keep a text takeaway and accessible data table nearby.`;
}

export function ReferencePage() {
  const [paletteId, setPaletteId] = useState("coastal");
  const [notice, setNotice] = useState("");
  const noticeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const palette = palettes.find((p) => p.id === paletteId)!;
  const trend = useMemo(
    () => trendOptions(dataset.monthly, palette),
    [palette],
  );
  const workload = useMemo(
    () => workloadOptions(dataset.groups, "received", palette),
    [palette],
  );
  const distribution = useMemo(
    () => distributionOptions(transitions, palette),
    [palette],
  );
  const aging = useMemo(() => agingOptions(dataset.aging, palette), [palette]);
  useEffect(
    () => () => {
      if (noticeTimer.current) clearTimeout(noticeTimer.current);
    },
    [],
  );

  function notify(message: string) {
    if (noticeTimer.current) clearTimeout(noticeTimer.current);
    setNotice(message);
    noticeTimer.current = setTimeout(() => setNotice(""), 4000);
  }
  async function copy(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      notify(`${value} copied.`);
    } catch {
      notify(`Clipboard unavailable. Copy this value: ${value}`);
    }
  }
  const colors = {
    New: palette.violet,
    "In progress": palette.primary,
    Blocked: palette.warning,
    Resolved: palette.secondary,
  };

  return (
    <div
      className="reference-page"
      style={
        {
          "--accent": palette.primary,
          "--positive": palette.secondary,
        } as CSSProperties
      }
    >
      <a href="#main" className="skip-link">
        Skip to the chart collection
      </a>
      <header className="topbar">
        <div className="topbar-inner">
          <a className="brand" href="#overview" aria-label="Chartroom home">
            <span className="brand-mark" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            chartroom<span className="brand-period">.</span>
          </a>
          <span className="topbar-label">
            A chart reference, made to reuse.
          </span>
          <nav aria-label="Main navigation">
            <a href="#charts">Charts</a>
            <a href="#palettes">Palettes</a>
            <a href="#reuse">
              Reuse
              <ArrowUpRight size={13} aria-hidden="true" />
            </a>
          </nav>
        </div>
      </header>

      <main id="main">
        <section className="hero" id="overview">
          <div className="hero-eyebrow">
            <span className="eyebrow">THE OPERATIONS COLLECTION</span>
            <span className="edition">01 / A REUSABLE REFERENCE</span>
          </div>
          <h1>
            Good charts. <span>Clearer decisions.</span>
          </h1>
          <div className="hero-bottom">
            <p>
              Four simple charts. One connected story.
              <br />
              Explore the patterns, inspect the data, make them your own.
            </p>
            <div className="sample-stamp">
              <span className="sample-dot" />
              Fictional data<span>H1 2026 · Operations</span>
            </div>
          </div>
        </section>

        <section className="executive-summary" aria-labelledby="summary-title">
          <div className="section-title-row">
            <h2 id="summary-title">The story at a glance</h2>
            <span className="date-label">
              <CalendarDays size={13} aria-hidden="true" />
              June 2026 · month end
            </span>
          </div>
          <div className="summary-callout">
            <span className="summary-icon">
              <TrendingUp size={21} aria-hidden="true" />
            </span>
            <div>
              <strong>The team is getting ahead of demand.</strong>
              <p>
                June resolutions exceeded arrivals by 156 tickets. The backlog
                is smaller, but the oldest work still needs attention.
              </p>
            </div>
            <span className="summary-badge">
              Making progress
              <ArrowUpRight size={13} aria-hidden="true" />
            </span>
          </div>
          <div className="metrics-grid">
            <div className="metric">
              <span className="metric-label">Tickets received</span>
              <strong>{number(june.received)}</strong>
              <p>
                <span className="muted-change">
                  −
                  {(
                    ((may.received - june.received) / may.received) *
                    100
                  ).toFixed(1)}
                  %
                </span>{" "}
                vs May
              </p>
              <span className="metric-definition">Created during June</span>
            </div>
            <div className="metric">
              <span className="metric-label">Tickets resolved</span>
              <strong>{number(june.resolved)}</strong>
              <p>
                <span className="positive-change">
                  {((june.resolved / june.received) * 100).toFixed(1)}%
                </span>{" "}
                of arrivals
              </p>
              <span className="metric-definition">
                Closed in June, any cohort
              </span>
            </div>
            <div className="metric">
              <span className="metric-label">Open backlog</span>
              <strong>{number(openBacklog)}</strong>
              <p>
                <span className="positive-change">
                  <ArrowDownRight size={12} aria-hidden="true" />
                  {(
                    ((juneOpeningBacklog - openBacklog) / juneOpeningBacklog) *
                    100
                  ).toFixed(1)}
                  %
                </span>{" "}
                this month
              </p>
              <span className="metric-definition">Still open on June 30</span>
            </div>
            <div className="metric">
              <span className="metric-label">Cohort resolution rate</span>
              <strong>
                {cohortClosureRate.toFixed(1)}
                <small>%</small>
              </strong>
              <p>
                <span className="positive-change">{cohortResolved}</span> of{" "}
                {juneOpeningBacklog} tickets
              </p>
              <span className="metric-definition">
                Opening backlog closed in June
              </span>
            </div>
            <div className="metric">
              <span className="metric-label">Mean time to repair</span>
              <strong>
                {june.mttr.toFixed(1)}
                <small>h</small>
              </strong>
              <p>
                <span className="positive-change">
                  <ArrowDownRight size={12} aria-hidden="true" />
                  {(may.mttr - june.mttr).toFixed(1)}h
                </span>{" "}
                vs May
              </p>
              <span className="metric-definition">
                Mean elapsed hours, June closures
              </span>
            </div>
          </div>
        </section>

        <section
          id="charts"
          className="chart-collection"
          aria-labelledby="charts-title"
        >
          <div className="collection-heading">
            <div>
              <span className="eyebrow">READ THE STORY</span>
              <h2 id="charts-title">
                From the big picture to the work that matters.
              </h2>
            </div>
            <span>4 chart patterns</span>
          </div>
          <div className="chart-grid">
            <ChartCard
              id="volume"
              index="01"
              category="VOLUME & VELOCITY"
              chartType="Line chart"
              title="Resolutions now outpace arrivals."
              description="Tickets received and resolved each month · January–June 2026"
              takeaway="Compare demand and throughput over a shared timeline."
              headers={["Month", "Received", "Resolved", "Net backlog change"]}
              rows={dataset.monthly.map((d) => [
                d.month,
                d.received,
                d.resolved,
                d.received - d.resolved,
              ])}
              recipe={recipe("trend", palette.id)}
              notify={notify}
              note="Resolutions include tickets from earlier months. Both series share a zero baseline."
              legend={
                <>
                  <Legend color={palette.primary}>Received</Legend>
                  <Legend color={palette.secondary} dashed>
                    Resolved
                  </Legend>
                </>
              }
            >
              <CanvasChart
                option={trend}
                label="Monthly tickets received and resolved. Resolutions exceed arrivals in April, May, and June."
              />
              <p className="chart-insight">
                <span className="positive-dot" />
                Three consecutive months of backlog reduction.
              </p>
            </ChartCard>
            <ChartCard
              id="workload"
              index="02"
              category="GROUP WORKLOAD"
              chartType="Ranked bars"
              title="A third of new work lands with Platform."
              description="Tickets received by operational group · June 2026"
              takeaway="Rank categories so the largest concentrations are visible first."
              headers={["Group", "Received", "Resolved", "Open at June 30"]}
              rows={dataset.groups.map((g) => [
                g.name,
                g.received,
                g.resolved,
                g.backlog,
              ])}
              recipe={recipe("workload", palette.id)}
              notify={notify}
              note="Ticket count shows volume, not effort or individual performance."
              legend={<span className="chart-unit">TICKETS RECEIVED</span>}
            >
              <CanvasChart
                option={workload}
                label="Groups ranked by received tickets: Platform 390, Customer ops 286, IT 224, Finance 162, People 108, Workplace 70."
              />
              <p className="chart-insight">
                <span className="accent-dot" />
                Platform + Customer ops account for 54.5% of arrivals.
              </p>
            </ChartCard>

            <ChartCard
              id="distribution"
              index="03"
              category="BEGINNING → END"
              chartType="Before & after"
              title="Three in four opening tickets found a resolution."
              description="The same 440 tickets, compared at the start and end of June."
              takeaway="Compare distributions for a fixed cohort. Keep the denominator the same."
              headers={["Status", "June 1", "June 30", "Change"]}
              rows={statusDistribution.map((d) => [
                d.status,
                d.start,
                d.end,
                d.end - d.start,
              ])}
              recipe={recipe("distribution", palette.id)}
              className="full-width"
              notify={notify}
              note="No new arrivals enter this cohort. The 108 tickets still open are part of the 284 total June-end backlog; the other 176 arrived during June."
              legend={
                <>
                  {statusDistribution.map((d) => (
                    <Legend key={d.status} color={colors[d.status]}>
                      {d.status}
                    </Legend>
                  ))}
                </>
              }
            >
              <div className="distribution-layout">
                <div className="distribution-main">
                  <CanvasChart
                    option={distribution}
                    label="Same cohort of 440. June 1: 180 new, 170 in progress, 90 blocked. June 30: 12 new, 68 in progress, 28 blocked, 332 resolved."
                    className="distribution-canvas"
                  />
                  <div className="distribution-counts">
                    {statusDistribution.map((d) => (
                      <div key={d.status}>
                        <span>
                          <i style={{ background: colors[d.status] }} />
                          {d.status}
                        </span>
                        <strong>
                          {d.start}
                          <span>→</span>
                          {d.end}
                        </strong>
                      </div>
                    ))}
                  </div>
                </div>
                <aside className="distribution-story">
                  <span className="story-label">RESOLVED BY MONTH END</span>
                  <strong className="big-stat">
                    {cohortClosureRate.toFixed(1)}
                    <small>%</small>
                  </strong>
                  <p>
                    <strong>
                      {cohortResolved} of {juneOpeningBacklog}
                    </strong>{" "}
                    opening tickets were resolved.
                  </p>
                  <div className="story-rule" />
                  <p>
                    <strong>108 tickets</strong> remain open.
                    <br />
                    The cohort stays at 440, including its resolved tickets.
                  </p>
                </aside>
              </div>
            </ChartCard>

            <ChartCard
              id="aging"
              index="04"
              category="BACKLOG HEALTH"
              chartType="Stacked bars"
              title="The oldest work holds most of the overdue tickets."
              description="Open tickets by age and SLA status · June 30, 2026"
              takeaway="Combine age and deadline risk to see where attention is needed."
              headers={["Age", "On track", "At risk", "Overdue", "Total"]}
              rows={dataset.aging.map((d) => [
                d.age,
                d.onTrack,
                d.atRisk,
                d.overdue,
                d.onTrack + d.atRisk + d.overdue,
              ])}
              recipe={recipe("aging", palette.id)}
              className="full-width"
              notify={notify}
              note="Overdue = past the SLA deadline. At risk = due in the next 24 hours. On track = due later. Age is calendar time since creation; age alone does not determine risk."
              legend={
                <>
                  <Legend color={palette.secondary}>On track</Legend>
                  <Legend color={palette.warning}>At risk</Legend>
                  <Legend color={palette.danger}>Overdue</Legend>
                </>
              }
            >
              <div className="aging-layout">
                <div className="aging-main">
                  <CanvasChart
                    option={aging}
                    label="284 open tickets: 178 on track, 66 at risk, 40 overdue. The 15+ day age band contains 24 overdue tickets."
                    className="aging-canvas"
                  />
                  <p className="chart-insight">
                    <span className="risk-dot" />
                    24 of 40 overdue tickets are at least 15 days old.
                  </p>
                </div>
                <aside className="risk-summary">
                  <span className="story-label">WHERE TO FOCUS</span>
                  <div className="risk-stat">
                    <span
                      className="risk-status"
                      style={{ color: palette.danger }}
                    >
                      Overdue
                    </span>
                    <strong>{overdueCount}</strong>
                    <p>Start with missed commitments.</p>
                  </div>
                  <div className="risk-stat">
                    <span
                      className="risk-status"
                      style={{ color: palette.warning }}
                    >
                      At risk
                    </span>
                    <strong>{atRiskCount}</strong>
                    <p>Confirm an owner and next step.</p>
                  </div>
                  <p className="risk-footer">
                    {openBacklog - overdueCount - atRiskCount} tickets remain on
                    track.
                  </p>
                </aside>
              </div>
            </ChartCard>
          </div>
        </section>

        <section
          id="palettes"
          className="palette-section"
          aria-labelledby="palette-title"
        >
          <div className="section-title-row">
            <div>
              <span className="eyebrow">COLOR WITH A PURPOSE</span>
              <h2 id="palette-title">Clear choices. Consistent meaning.</h2>
            </div>
            <PaletteIcon size={21} aria-hidden="true" />
          </div>
          <p className="section-intro">
            Select a palette to apply it to every chart. Click a swatch to copy
            its hex code.
          </p>
          <div className="palette-grid">
            {palettes.map((p) => (
              <div
                key={p.id}
                className={`palette-card ${p.id === paletteId ? "selected" : ""}`}
              >
                <button
                  className="palette-heading"
                  aria-pressed={p.id === paletteId}
                  onClick={() => setPaletteId(p.id)}
                >
                  <span>
                    <strong>{p.name}</strong>
                    <small>{p.description}</small>
                  </span>
                  <span className="palette-check">
                    {p.id === paletteId ? (
                      <Check size={13} aria-hidden="true" />
                    ) : (
                      <ArrowUpRight size={14} aria-hidden="true" />
                    )}
                  </span>
                </button>
                <div className="swatch-row">
                  {(
                    [
                      "primary",
                      "secondary",
                      "violet",
                      "neutral",
                      "warning",
                      "danger",
                    ] as const
                  ).map((role) => (
                    <button
                      key={role}
                      style={{ background: p[role] }}
                      title={`${role}: ${p[role]} · ${contrastRatio(p[role]).toFixed(2)}:1 against white`}
                      aria-label={`Copy ${p.name} ${role} color ${p[role]}`}
                      onClick={() => copy(p[role])}
                    />
                  ))}
                </div>
                <div className="palette-footer">
                  <span>6 colors · ≥3:1 on white</span>
                  <span>{p.id === paletteId ? "In use" : "Try palette"}</span>
                </div>
              </div>
            ))}
          </div>
          <p className="accessibility-note">
            <Check size={15} aria-hidden="true" />
            <span>
              <strong>Color is one cue, not the only cue.</strong> Direct
              labels, distinct line styles, and data tables carry the meaning
              too. Colors meet 3:1 against white for chart marks; recheck
              contrast for your own backgrounds and text.
            </span>
          </p>
        </section>

        <section
          id="reuse"
          className="reuse-section"
          aria-labelledby="reuse-title"
        >
          <div className="reuse-heading">
            <span className="eyebrow">BUILT TO BE BORROWED</span>
            <h2 id="reuse-title">Your data. Your story. A head start.</h2>
            <p>
              Take one pattern or use the whole collection.
              <br />
              Charts, mock data, and design tokens are kept separate.
            </p>
          </div>
          <div className="reuse-steps">
            <div>
              <span>01</span>
              <strong>Choose the question</strong>
              <p>
                Start with the decision.
                <br />
                Choose a chart that answers it.
              </p>
            </div>
            <div>
              <span>02</span>
              <strong>Swap in your data</strong>
              <p>
                Keep periods, definitions,
                <br />
                and cohorts consistent.
              </p>
            </div>
            <div>
              <span>03</span>
              <strong>Make it your own</strong>
              <p>
                Change colors, labels, and layout.
                <br />
                Keep the clarity.
              </p>
            </div>
          </div>
          <div className="reuse-bottom">
            <span>
              <Code2 size={14} aria-hidden="true" />
              Next.js · TypeScript · Apache ECharts
            </span>
            <div>
              <button
                className="text-button"
                onClick={() => {
                  downloadText(
                    "chartroom-operations.json",
                    JSON.stringify(
                      { ...dataset, transitions, palettes },
                      null,
                      2,
                    ),
                    "application/json",
                  );
                  notify("The sample dataset and palettes were downloaded.");
                }}
              >
                <ArrowDownToLine size={14} aria-hidden="true" />
                Sample data
              </button>
              {sourceUrl ? (
                <a
                  href={sourceUrl}
                  className="button button-dark"
                  target="_blank"
                  rel="noreferrer"
                >
                  Get the code
                  <ExternalLink size={14} aria-hidden="true" />
                </a>
              ) : (
                <a href="#volume" className="button button-dark">
                  Explore code recipes
                  <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
          <details className="implementation-details">
            <summary>
              <Code2 size={14} aria-hidden="true" />
              Implementation & definitions
              <ChevronDown size={14} aria-hidden="true" />
            </summary>
            <div>
              <p>
                <strong>Reuse a chart:</strong> copy{" "}
                <code>components/canvas-chart.tsx</code>,{" "}
                <code>lib/echarts.ts</code>, <code>lib/chart-options.ts</code>,{" "}
                <code>lib/operations-data.ts</code>, and{" "}
                <code>lib/palettes.ts</code>. Install <code>echarts</code>, then
                pass your typed data to an option builder. Each card includes a
                code recipe.
              </p>
              <p>
                <strong>Size the container:</strong> use{" "}
                <code>width: 100%; height: 280px</code>. ResizeObserver handles
                size changes. Keep the chart&#39;s text takeaway and data table,
                including for keyboard and screen-reader access. Hover tooltips
                are supplementary.
              </p>
              <p>
                <strong>Definitions:</strong> cohort resolution rate is 332 ÷
                440, tracking only the opening backlog. Resolved ÷ received
                (112.6%) is a throughput ratio, not the same metric, and may
                exceed 100%. MTTR is mean calendar hours from creation to
                resolution for tickets closed in June.
              </p>
              <p>
                <strong>Scope:</strong> fictional operations data as of June 30,
                2026. No connected account, ticket-level system, or database.
                Charts assume no reopened, merged, or deleted tickets. The
                beginning/end view compares distributions; it does not show
                individual journeys.
              </p>
            </div>
          </details>
        </section>
        <footer className="page-footer">
          <a className="footer-brand" href="#overview">
            chartroom.
          </a>
          <span>Thoughtful charts, open possibilities.</span>
          <span>Sample data · H1 2026</span>
        </footer>
      </main>
      <div
        className={`toast ${notice ? "visible" : ""}`}
        role="status"
        aria-live="polite"
      >
        {notice && (
          <>
            <Check size={15} aria-hidden="true" />
            {notice}
          </>
        )}
      </div>
    </div>
  );
}
