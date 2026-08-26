"use client";
/* eslint-disable jsx-a11y/no-noninteractive-tabindex -- Scrollable tables and code blocks must be reachable for keyboard scrolling. */

import { type ReactNode } from "react";
import {
  ArrowDownToLine,
  ChevronDown,
  Code2,
  Copy,
  Table2,
} from "lucide-react";
import { toCSV } from "../lib/operations-data";

export function downloadText(
  filename: string,
  text: string,
  type = "text/plain",
) {
  const url = URL.createObjectURL(
    new Blob([text], { type: `${type};charset=utf-8` }),
  );
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export type ChartCardProps = {
  id: string;
  index: string;
  category: string;
  title: string;
  description: string;
  chartType: string;
  takeaway: string;
  headers: readonly string[];
  rows: readonly (readonly (string | number)[])[];
  recipe: string;
  children: ReactNode;
  legend?: ReactNode;
  className?: string;
  note: string;
  notify: (message: string) => void;
};

export function ChartCard({
  id,
  index,
  category,
  title,
  description,
  chartType,
  takeaway,
  headers,
  rows,
  recipe,
  children,
  legend,
  className = "",
  note,
  notify,
}: ChartCardProps) {
  async function copy() {
    try {
      await navigator.clipboard.writeText(recipe);
      notify("Chart recipe copied.");
    } catch {
      notify("Clipboard unavailable. Select and copy the code directly.");
    }
  }
  return (
    <article
      className={`chart-card ${className}`}
      id={id}
      aria-labelledby={`${id}-title`}
    >
      <header className="card-header">
        <div className="card-eyebrow">
          <span className="example-number">{index}</span>
          <span>{category}</span>
          <span className="chart-type">{chartType}</span>
        </div>
        <h3 id={`${id}-title`}>{title}</h3>
        <p className="card-description">{description}</p>
      </header>
      {legend && <div className="chart-legend">{legend}</div>}
      <div className="chart-panel">{children}</div>
      <p className="chart-note">{note}</p>
      <p className="takeaway">
        <strong>Use this pattern</strong>
        <span>{takeaway}</span>
      </p>
      <details className="chart-details">
        <summary>
          <Table2 size={13} aria-hidden="true" />
          Data & code
          <ChevronDown size={13} aria-hidden="true" />
        </summary>
        <div className="data-content">
          <div className="data-heading">
            <strong>The data behind this chart</strong>
            <button
              className="text-button"
              onClick={() => {
                downloadText(`${id}.csv`, toCSV(headers, rows), "text/csv");
                notify("Chart data downloaded as CSV.");
              }}
            >
              <ArrowDownToLine size={13} aria-hidden="true" />
              Download CSV
            </button>
          </div>
          <div
            className="table-scroll"
            role="region"
            aria-label={`${category} data`}
            tabIndex={0}
          >
            <table>
              <caption>{description}</caption>
              <thead>
                <tr>
                  {headers.map((h) => (
                    <th key={h} scope="col">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, i) => (
                  <tr key={i}>
                    {row.map((value, j) =>
                      j === 0 ? (
                        <th scope="row" key={j}>
                          {value}
                        </th>
                      ) : (
                        <td key={j}>
                          {typeof value === "number"
                            ? value.toLocaleString("en-US")
                            : value}
                        </td>
                      ),
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <details className="recipe-details">
            <summary>
              <Code2 size={13} aria-hidden="true" />
              React + TypeScript recipe
              <ChevronDown size={13} aria-hidden="true" />
            </summary>
            <div className="code-view">
              <div className="code-label">
                <span>Uses the shared components in this kit</span>
                <button onClick={copy} className="code-copy">
                  <Copy size={13} aria-hidden="true" />
                  Copy
                </button>
              </div>
              <pre tabIndex={0} aria-label={`${category} code recipe`}>
                <code>{recipe}</code>
              </pre>
            </div>
          </details>
        </div>
      </details>
    </article>
  );
}
