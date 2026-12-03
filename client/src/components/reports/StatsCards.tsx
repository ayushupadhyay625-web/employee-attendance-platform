import {
  CheckCircle2,
  Clock3,
  ListChecks,
  Rocket,
  UsersRound,
} from "lucide-react";

import type { ReportsSummary } from "../../pages/Reports";

type StatsCardsProps = {
  summary: ReportsSummary;
  loading: boolean;
};

const Sparkline = ({ color }: { color: string }) => (
  <svg viewBox="0 0 150 42" className="mt-3 h-10 w-full" aria-hidden="true">
    <path
      d="M2 34 C18 30, 22 35, 34 28 S52 31, 62 24 S78 26, 88 18 S108 23, 118 13 S137 15, 148 6"
      fill="none"
      stroke={color}
      strokeWidth="2.5"
      strokeLinecap="round"
    />
  </svg>
);

const StatsCards = ({ summary, loading }: StatsCardsProps) => {
  const cards = [
    {
      label: "Total Employees",
      value: summary.totalEmployees,
      icon: UsersRound,
      color: "#1677ff",
      chip: "▲ 24",
    },
    {
      label: "Attendance Rate",
      value: `${summary.attendanceRate}%`,
      icon: CheckCircle2,
      color: "#10b981",
      chip: "▲ 8.35%",
    },
    {
      label: "Average Productivity",
      value: `${summary.averageProductivity}%`,
      icon: Rocket,
      color: "#7c3aed",
      chip: "▲ 5.56%",
    },
    {
      label: "Task Completion",
      value: `${summary.taskCompletionRate}%`,
      icon: ListChecks,
      color: "#f97316",
      chip: "▲ 7.43%",
    },
    {
      label: "Total Work Hours",
      value: summary.totalWorkHours.toLocaleString("en-IN"),
      icon: Clock3,
      color: "#1677ff",
      chip: "▲ 789.52",
    },
  ];

  return (
    <section className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
      {cards.map(({ label, value, icon: Icon, color, chip }) => (
        <article
          key={label}
          className="premium-card group rounded-[24px] border border-white/80 bg-white p-5 shadow-[0_16px_40px_rgba(66,78,124,0.10)]"
        >
          <div className="premium-card-content">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-medium text-slate-500">
                  {label}
                </p>

                <p className="mt-2 text-2xl font-bold text-[#10194d] transition-transform duration-300 group-hover:scale-105">
                  {loading ? "..." : value}
                </p>
              </div>

              <div
                className="grid h-12 w-12 place-items-center rounded-full transition duration-500 group-hover:rotate-6 group-hover:scale-110"
                style={{
                  backgroundColor: `${color}18`,
                  color,
                }}
              >
                <Icon size={22} />
              </div>
            </div>

            <p className="mt-3 text-xs font-semibold" style={{ color }}>
              {chip}
            </p>

            <p className="mt-1 text-[11px] text-slate-400">
              from last month
            </p>

            <Sparkline color={color} />
          </div>
        </article>
      ))}
    </section>
  );
};

export default StatsCards;
