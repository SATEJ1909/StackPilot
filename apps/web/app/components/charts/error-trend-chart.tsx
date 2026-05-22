"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { useMemo } from "react";
import { ErrorGroup } from "@/lib/api";

interface Props {
  errors: ErrorGroup[];
}

interface TooltipPayload {
  value: number;
  name: string;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: TooltipPayload[];
  label?: string;
}

function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-white/10 bg-gray-900/90 backdrop-blur px-3 py-2 shadow-xl">
      <p className="text-xs font-semibold text-gray-300 mb-1">{label}</p>
      <p className="text-sm font-bold text-blue-400">
        {payload[0].value} error{payload[0].value !== 1 ? "s" : ""}
      </p>
    </div>
  );
}

export function ErrorTrendChart({ errors }: Props) {
  const data = useMemo(() => {
    if (!errors.length) return [];

    // Group errors by day using lastSeenAt
    const dayMap = new Map<string, number>();

    // Build last 14 days scaffolding
    for (let i = 13; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
      dayMap.set(key, 0);
    }

    errors.forEach((e) => {
      const d = new Date(e.lastSeenAt);
      const key = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
      if (dayMap.has(key)) {
        dayMap.set(key, (dayMap.get(key) ?? 0) + e.count);
      }
    });

    return Array.from(dayMap.entries()).map(([date, count]) => ({ date, count }));
  }, [errors]);

  if (!data.length) return null;

  return (
    <ResponsiveContainer width="100%" height={180}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
        <defs>
          <linearGradient id="errorGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
        <XAxis
          dataKey="date"
          tick={{ fontSize: 10, fill: "#6b7280" }}
          tickLine={false}
          axisLine={false}
          interval={2}
        />
        <YAxis
          tick={{ fontSize: 10, fill: "#6b7280" }}
          tickLine={false}
          axisLine={false}
          allowDecimals={false}
        />
        <Tooltip content={<CustomTooltip />} cursor={{ stroke: "rgba(59,130,246,0.3)", strokeWidth: 1 }} />
        <Area
          type="monotone"
          dataKey="count"
          stroke="#3b82f6"
          strokeWidth={2}
          fill="url(#errorGradient)"
          dot={false}
          activeDot={{ r: 4, fill: "#3b82f6", strokeWidth: 2, stroke: "#1e3a5f" }}
          animationDuration={800}
          animationEasing="ease-out"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
