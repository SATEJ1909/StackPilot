"use client";

import { useEffect, useRef, useState } from "react";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

interface Props {
  label: string;
  value: string;
  /** Optional trend string e.g. "+12%" or "-3%" */
  trend?: string;
  /** Optional description shown below value */
  description?: string;
}

function useCountUp(target: number, duration = 600) {
  const [count, setCount] = useState(0);
  const frameRef = useRef<number | null>(null);

  useEffect(() => {
    if (target === 0) {
      frameRef.current = requestAnimationFrame(() => setCount(0));
      return;
    }
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // cubic ease-out
      setCount(Math.round(eased * target));
      if (progress < 1) frameRef.current = requestAnimationFrame(tick);
    };
    frameRef.current = requestAnimationFrame(tick);
    return () => { if (frameRef.current) cancelAnimationFrame(frameRef.current); };
  }, [target, duration]);

  return count;
}

export function MetricCard({ label, value, trend, description }: Props) {
  const numericVal = parseInt(value, 10);
  const isNumeric = !isNaN(numericVal);
  const animated = useCountUp(isNumeric ? numericVal : 0);
  const displayValue = isNumeric ? String(animated) : value;

  const trendUp = trend?.startsWith("+");
  const trendDown = trend?.startsWith("-");
  const TrendIcon = trendUp ? TrendingUp : trendDown ? TrendingDown : Minus;
  const trendColor = trendUp
    ? "text-emerald-600 bg-emerald-50"
    : trendDown
    ? "text-red-500 bg-red-50"
    : "text-gray-500 bg-gray-100";

  return (
    <div className="rounded-2xl border border-[var(--sp-border)] bg-white p-5 shadow-sm flex flex-col gap-2 transition-all hover:shadow-md">
      <p className="text-xs font-semibold uppercase tracking-widest text-[var(--sp-text-muted)]">{label}</p>
      <div className="flex items-end justify-between gap-2">
        <span className="text-3xl font-bold tabular-nums text-[var(--sp-text)] leading-none">
          {displayValue}
        </span>
        {trend && (
          <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ${trendColor}`}>
            <TrendIcon className="h-3 w-3" />
            {trend}
          </span>
        )}
      </div>
      {description && (
        <p className="text-xs text-[var(--sp-text-muted)]">{description}</p>
      )}
    </div>
  );
}
