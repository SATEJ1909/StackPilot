"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { useMemo } from "react";
import { ErrorGroup } from "@/lib/api";

interface Props {
  errors: ErrorGroup[];
}

interface TooltipPayload {
  value: number;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: TooltipPayload[];
  label?: string;
}

function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-white/10 bg-gray-900/90 backdrop-blur px-3 py-2 shadow-xl max-w-[200px]">
      <p className="text-[10px] font-mono text-gray-400 truncate mb-1">{label}</p>
      <p className="text-sm font-bold text-orange-400">{payload[0].value} event{payload[0].value !== 1 ? "s" : ""}</p>
    </div>
  );
}

export function RouteBarChart({ errors }: Props) {
  const data = useMemo(() => {
    const routeMap = new Map<string, number>();
    errors.forEach((e) => {
      const routes = e.affectedRoutes?.length ? e.affectedRoutes : [e.route ?? "Unknown"];
      routes.forEach((r) => {
        const key = r || "Unknown";
        routeMap.set(key, (routeMap.get(key) ?? 0) + e.count);
      });
    });
    return Array.from(routeMap.entries())
      .sort(([, a], [, b]) => b - a)
      .slice(0, 6)
      .map(([route, events]) => ({
        route: route.length > 22 ? "..." + route.slice(-20) : route,
        events,
      }));
  }, [errors]);

  if (!data.length) return (
    <div className="flex h-full items-center justify-center">
      <p className="text-xs text-gray-500">No route data yet</p>
    </div>
  );

  const maxVal = Math.max(...data.map((d) => d.events));

  return (
    <ResponsiveContainer width="100%" height={180}>
      <BarChart data={data} layout="vertical" margin={{ top: 0, right: 16, left: 0, bottom: 0 }}>
        <XAxis
          type="number"
          tick={{ fontSize: 10, fill: "#6b7280" }}
          tickLine={false}
          axisLine={false}
          allowDecimals={false}
        />
        <YAxis
          type="category"
          dataKey="route"
          tick={{ fontSize: 10, fill: "#9ca3af", fontFamily: "monospace" }}
          tickLine={false}
          axisLine={false}
          width={90}
        />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(255,255,255,0.03)" }} />
        <Bar dataKey="events" radius={[0, 4, 4, 0]} animationDuration={700} animationEasing="ease-out">
          {data.map((entry, index) => {
            const intensity = 0.4 + (entry.events / maxVal) * 0.6;
            return (
              <Cell
                key={`cell-${index}`}
                fill={`rgba(249, 115, 22, ${intensity})`}
              />
            );
          })}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
