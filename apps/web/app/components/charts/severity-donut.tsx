"use client";

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { useMemo } from "react";
import { ErrorGroup } from "@/lib/api";

interface Props {
  errors: ErrorGroup[];
}

const SEVERITY_CONFIG = {
  high: { label: "High", color: "#ef4444" },
  medium: { label: "Medium", color: "#f59e0b" },
  low: { label: "Low", color: "#10b981" },
  unanalyzed: { label: "Unanalyzed", color: "#6b7280" },
};

interface TooltipPayload {
  name: string;
  value: number;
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
      <p className="text-sm text-gray-300">{payload[0].value} group{payload[0].value !== 1 ? "s" : ""}</p>
    </div>
  );
}

export function SeverityDonut({ errors }: Props) {
  const data = useMemo(() => {
    const counts = { high: 0, medium: 0, low: 0, unanalyzed: 0 };
    errors.forEach((e) => {
      if (e.aiAnalyzed !== "done") {
        counts.unanalyzed++;
      } else if (e.severity in counts) {
        counts[e.severity]++;
      }
    });
    return (Object.entries(counts) as [keyof typeof SEVERITY_CONFIG, number][])
      .filter(([, v]) => v > 0)
      .map(([key, value]) => ({
        name: SEVERITY_CONFIG[key].label,
        value,
        color: SEVERITY_CONFIG[key].color,
      }));
  }, [errors]);

  const total = data.reduce((s, d) => s + d.value, 0);

  if (!total) return (
    <div className="flex h-full items-center justify-center">
      <p className="text-xs text-gray-500">No data yet</p>
    </div>
  );

  return (
    <div className="relative flex items-center justify-center gap-4">
      <div className="relative">
        <ResponsiveContainer width={140} height={140}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={42}
              outerRadius={62}
              paddingAngle={3}
              dataKey="value"
              animationBegin={0}
              animationDuration={700}
              animationEasing="ease-out"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} stroke="transparent" />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
        {/* Center label */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xl font-bold text-white leading-none">{total}</span>
          <span className="text-[10px] text-gray-400 mt-0.5">groups</span>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-col gap-2">
        {data.map((d) => (
          <div key={d.name} className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full flex-shrink-0" style={{ background: d.color }} />
            <span className="text-xs text-gray-400">{d.name}</span>
            <span className="ml-auto pl-3 text-xs font-semibold text-white">{d.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
