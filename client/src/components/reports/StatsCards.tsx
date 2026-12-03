
import {
  Activity,
  Clock3,
  ClipboardCheck,
  Users,
} from "lucide-react";

import type { ReportsSummary } from "./reportTypes";

interface StatsCardsProps {
  summary: ReportsSummary;
}

const StatsCards = ({ summary }: StatsCardsProps) => {
  const stats = [
    {
      title: "Total Employees",
      value: Number(
        summary.totalEmployees ?? 0
      ).toLocaleString("en-IN"),
      icon: Users,
      iconStyle: "bg-violet-100 text-violet-700",
      description: "Registered employees",
    },
    {
      title: "Attendance Rate",
      value: `${Number(
        summary.attendanceRate ?? 0
      ).toFixed(1)}%`,
      icon: ClipboardCheck,
      iconStyle: "bg-emerald-100 text-emerald-700",
      description: "Overall attendance",
    },
    {
      title: "Average Productivity",
      value: `${Number(
        summary.averageProductivity ??
          summary.productivityScore ??
          0
      ).toFixed(1)}%`,
      icon: Activity,
      iconStyle: "bg-indigo-100 text-indigo-700",
      description: "Employee productivity",
    },
    {
      title: "Total Work Hours",
      value: Number(
        summary.totalWorkHours ??
          summary.workingHours ??
          0
      ).toFixed(1),
      icon: Clock3,
      iconStyle: "bg-amber-100 text-amber-700",
      description: "Recorded working hours",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <div
            key={stat.title}
            className="premium-card rounded-2xl border border-white/80 bg-white p-5 shadow-[0_12px_30px_rgba(66,78,124,0.08)] transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  {stat.title}
                </p>

                <h3 className="mt-2 text-2xl font-bold text-[#10194d]">
                  {stat.value}
                </h3>
              </div>

              <div
                className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl ${stat.iconStyle}`}
              >
                <Icon size={22} />
              </div>
            </div>

            <p className="mt-3 text-xs text-slate-400">
              {stat.description}
            </p>
          </div>
        );
      })}
    </div>
  );
};

export default StatsCards;
