"use client";

import { motion } from "framer-motion";
import { TrendingUp, PieChart, MapPin, Cpu } from "lucide-react";
import { ErrorGroup } from "@/lib/api";
import { ErrorTrendChart } from "@/app/components/charts/error-trend-chart";
import { SeverityDonut } from "@/app/components/charts/severity-donut";
import { RouteBarChart } from "@/app/components/charts/route-bar-chart";
import { AiStatusChart } from "@/app/components/charts/ai-status-chart";

interface Props {
  errors: ErrorGroup[];
  trend: { date: string; count: number }[];
  routes: { route: string; count: number }[];
}

const cardVariants = {
  hidden: { opacity: 0, y: 16 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, type: "spring" as const, stiffness: 280, damping: 24 },
  }),
};

interface ChartCardProps {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  index: number;
  children: React.ReactNode;
  fullWidth?: boolean;
}

function ChartCard({ title, subtitle, icon, index, children, fullWidth }: ChartCardProps) {
  return (
    <motion.div
      custom={index}
      variants={cardVariants}
      className={`rounded-2xl border border-white/10 bg-gray-900/80 backdrop-blur p-5 flex flex-col gap-4${fullWidth ? " col-span-full lg:col-span-2" : ""}`}
    >
      <div className="flex items-center gap-2.5">
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/10 text-gray-300">
          {icon}
        </span>
        <div>
          <p className="text-sm font-semibold text-white leading-tight">{title}</p>
          <p className="text-[10px] text-gray-500">{subtitle}</p>
        </div>
      </div>
      <div className="flex-1 min-h-0">
        {children}
      </div>
    </motion.div>
  );
}

export function AnalyticsPanel({ errors, trend, routes }: Props) {
  const hasData = errors.length > 0;

  return (
    <motion.section
      initial="hidden"
      animate="show"
      className="space-y-3"
    >
      {/* Section header */}
      <div className="flex items-center gap-2 px-1">
        <div className="h-px flex-1 bg-gradient-to-r from-transparent via-gray-700 to-transparent" />
        <span className="text-[10px] font-bold uppercase tracking-widest text-gray-500 px-2">
          Analytics
        </span>
        <div className="h-px flex-1 bg-gradient-to-r from-transparent via-gray-700 to-transparent" />
      </div>

      {/* Dark analytics container */}
      <div className="rounded-2xl bg-gray-950 border border-gray-800 p-5">
        {!hasData ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-gray-800">
              <TrendingUp className="h-6 w-6 text-gray-600" />
            </div>
            <p className="text-sm font-semibold text-gray-500">No analytics yet</p>
            <p className="mt-1 text-xs text-gray-600 max-w-xs">
              Charts will populate automatically once errors are captured via the SDK.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            <ChartCard
              index={0}
              title="Error Trend"
              subtitle="Events over last 14 days"
              icon={<TrendingUp className="h-3.5 w-3.5" />}
              fullWidth
            >
              <ErrorTrendChart trend={trend} />
            </ChartCard>

            <ChartCard
              index={1}
              title="Severity Split"
              subtitle="Error groups by severity"
              icon={<PieChart className="h-3.5 w-3.5" />}
            >
              <SeverityDonut errors={errors} />
            </ChartCard>

            <ChartCard
              index={2}
              title="AI Analysis"
              subtitle="Pipeline status breakdown"
              icon={<Cpu className="h-3.5 w-3.5" />}
            >
              <AiStatusChart errors={errors} />
            </ChartCard>

            <ChartCard
              index={3}
              title="Top Routes"
              subtitle="Most error-prone endpoints"
              icon={<MapPin className="h-3.5 w-3.5" />}
              fullWidth
            >
              <RouteBarChart routes={routes} />
            </ChartCard>
          </div>
        )}
      </div>
    </motion.section>
  );
}
