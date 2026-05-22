"use client";

import { RadialBarChart, RadialBar, Tooltip, ResponsiveContainer } from "recharts";
import { useMemo } from "react";
import { ErrorGroup } from "@/lib/api";

interface Props {
  errors: ErrorGroup[];
}

const STATUS_CONFIG = {
  done: { label: "Analyzed", color: "#10b981", order: 3 },
  processing: { label: "Processing", color: "#3b82f6", order: 2 },
  pending: { label: "Pending", color: "#6b7280", order: 1 },
};

interface TooltipPayload {
  name: string;
  value: number;
  payload: { color: string };
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: TooltipPayload[];
}

function CustomTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-white/10 bg-gray-900/90 backdrop-blur px-3 py-2 shadow-xl">
      <p className="text-xs font-bold text-white">{payload[0].name}</p>
      <p className="text-sm text-gray-300">{payload[0].value} error{payload[0].value !== 1 ? "s" : ""}</p>
    </div>
  );
}

export function AiStatusChart({ errors }: Props) {
  const { chartData, stats } = useMemo(() => {
    const counts = { done: 0, processing: 0, pending: 0 };
    errors.forEach((e) => {
      if (e.aiAnalyzed in counts) counts[e.aiAnalyzed]++;
    });

    const total = errors.length || 1;
    const chartData = (Object.entries(counts) as [keyof typeof STATUS_CONFIG, number][])
      .filter(([, v]) => v > 0)
      .sort(([a], [b]) => STATUS_CONFIG[b].order - STATUS_CONFIG[a].order)
      .map(([key, value]) => ({
        name: STATUS_CONFIG[key].label,
        value,
        fill: STATUS_CONFIG[key].color,
        pct: Math.round((value / total) * 100),
      }));

    return { chartData, stats: counts };
  }, [errors]);

  const donePercent = errors.length
    ? Math.round((stats.done / errors.length) * 100)
    : 0;

  if (!errors.length) return (
    <div className="flex h-full items-center justify-center">
      <p className="text-xs text-gray-500">No data yet</p>
    </div>
  );

  return (
    <div className="flex items-center justify-center gap-4">
      <div className="relative">
        <ResponsiveContainer width={130} height={130}>
          <RadialBarChart
            cx="50%"
            cy="50%"
            innerRadius={36}
            outerRadius={58}
            barSize={10}
            data={chartData}
            startAngle={90}
            endAngle={-270}
          >
            <RadialBar
              dataKey="value"
              cornerRadius={5}
              background={{ fill: "rgba(255,255,255,0.05)" }}
              animationBegin={0}
              animationDuration={700}
              animationEasing="ease-out"
            />
            <Tooltip content={<CustomTooltip />} />
          </RadialBarChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xl font-bold text-white leading-none">{donePercent}%</span>
          <span className="text-[10px] text-gray-400 mt-0.5">analyzed</span>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        {(Object.entries(STATUS_CONFIG) as [keyof typeof STATUS_CONFIG, typeof STATUS_CONFIG[keyof typeof STATUS_CONFIG]][]).map(([key, cfg]) => {
          const count = errors.filter((e) => e.aiAnalyzed === key).length;
          return (
            <div key={key} className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full flex-shrink-0" style={{ background: cfg.color }} />
              <span className="text-xs text-gray-400">{cfg.label}</span>
              <span className="ml-auto pl-3 text-xs font-semibold text-white">{count}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
