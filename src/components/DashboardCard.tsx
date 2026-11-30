import Link from "next/link";
import {
  BarChart3,
  Factory,
  Cpu,
  AlertTriangle,
  Gauge,
  ShieldCheck,
  CalendarClock,
  LayoutDashboard,
  ArrowUpRight,
  Link2Off,
  CheckCircle2,
} from "lucide-react";
import { DashboardConfig, DashboardIconKey } from "@/types/mds";

const ICON_MAP: Record<DashboardIconKey, React.ElementType> = {
  "layout-dashboard": LayoutDashboard,
  "bar-chart-3": BarChart3,
  factory: Factory,
  cpu: Cpu,
  "alert-triangle": AlertTriangle,
  gauge: Gauge,
  "shield-check": ShieldCheck,
  "calendar-clock": CalendarClock,
};

interface DashboardCardProps {
  dashboard: DashboardConfig;
}

export function DashboardCard({ dashboard }: DashboardCardProps) {
  const Icon = ICON_MAP[dashboard.icon] ?? LayoutDashboard;
  const isConnected = Boolean(dashboard.embedUrl.trim());

  return (
    <Link
      href={`/${dashboard.plantSlug}/${dashboard.slug}`}
      className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition-all hover:border-[#2563EB]/50 hover:shadow-md active:scale-[0.99]"
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#15283F] text-white transition-colors group-hover:bg-[#2563EB]">
            <Icon className="h-5 w-5" />
          </div>
          <div className="flex flex-wrap justify-end gap-1.5">
            <span className="rounded-md bg-[#15283F]/5 px-2.5 py-1 text-xs font-semibold text-[#15283F]">
              {dashboard.plantName}
            </span>
            <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-[#64748B]">
              {dashboard.category}
            </span>
          </div>
        </div>

        <h3 className="mt-4 text-base font-semibold text-[#0F172A] group-hover:text-[#2563EB]">
          {dashboard.name}
        </h3>
        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[#64748B]">
          {dashboard.description}
        </p>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5">
        {isConnected ? (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#16A34A]">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Looker Studio Ready
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B]">
            <Link2Off className="h-3.5 w-3.5" />
            Embed URL Not Set
          </span>
        )}
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB]">
          Open
          <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </span>
      </div>
    </Link>
  );
}