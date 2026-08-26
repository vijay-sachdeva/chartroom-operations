"use client";

import { useEffect, useRef, useState } from "react";
import type { EChartsOption, EChartsType } from "echarts";

export function CanvasChart({
  option,
  label,
  className = "",
}: {
  option: EChartsOption;
  label: string;
  className?: string;
}) {
  const container = useRef<HTMLDivElement>(null);
  const chart = useRef<EChartsType | null>(null);
  const latest = useRef(option);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    latest.current = option;
    chart.current?.setOption(
      {
        ...option,
        animation: !window.matchMedia("(prefers-reduced-motion: reduce)")
          .matches,
      },
      { notMerge: true },
    );
  }, [option]);

  useEffect(() => {
    let disposed = false;
    let observer: ResizeObserver | undefined;
    import("../lib/echarts")
      .then(({ echarts }) => {
        if (disposed || !container.current) return;
        const instance = echarts.init(container.current, undefined, {
          renderer: "canvas",
        });
        chart.current = instance;
        instance.setOption({
          ...latest.current,
          animation: !window.matchMedia("(prefers-reduced-motion: reduce)")
            .matches,
        });
        observer = new ResizeObserver(() => instance.resize());
        observer.observe(container.current);
      })
      .catch(() => {
        if (!disposed) setFailed(true);
      });
    return () => {
      disposed = true;
      observer?.disconnect();
      chart.current?.dispose();
      chart.current = null;
    };
  }, []);

  return (
    <div
      className={`chart-canvas ${className}`}
      role="img"
      aria-label={label}
      ref={container}
    >
      {failed && (
        <p className="chart-fallback">
          This chart could not load. Select “Data” below for all values.
        </p>
      )}
    </div>
  );
}
