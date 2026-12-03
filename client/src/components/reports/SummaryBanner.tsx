
import {
  CalendarCheck2,
  FileClock,
  TrendingUp,
  UsersRound,
} from "lucide-react";

import type { ReportsSummary } from "./reportTypes";

type SummaryBannerProps = {
  summary: ReportsSummary;
  loading: boolean;
};

const SummaryBanner = ({
  summary,
  loading,
}: SummaryBannerProps) => {
  const attendanceRate = Number(
    summary.attendanceRate ?? 0
  );

  const productivity = Number(
    summary.averageProductivity ??
      summary.productivityScore ??
      0
  );

  const totalEmployees = Number(
    summary.totalEmployees ?? 0
  );

  const metrics = [
    {
      title: "Overall Attendance",
      value: `${attendanceRate.toFixed(1)}%`,
      change: "8.2%",
      description: "from last month",
      icon: CalendarCheck2,
      gradient: "from-indigo-500 to-blue-600",
      glow: "shadow-indigo-200",
      badge: "bg-indigo-50 text-indigo-700",
      progress: attendanceRate,
    },
    {
      title: "Active Employees",
      value: totalEmployees.toLocaleString("en-IN"),
      change: "12",
      description: "new this week",
      icon: UsersRound,
      gradient: "from-emerald-400 to-teal-600",
      glow: "shadow-emerald-200",
      badge: "bg-emerald-50 text-emerald-700",
      progress: 84,
    },
    {
      title: "Productivity Score",
      value: `${productivity.toFixed(1)}%`,
      change: "6.7%",
      description: "from last month",
      icon: TrendingUp,
      gradient: "from-orange-400 to-rose-500",
      glow: "shadow-orange-200",
      badge: "bg-orange-50 text-orange-700",
      progress: productivity,
    },
    {
      title: "Pending Leaves",
      value: "7",
      change: "Review",
      description: "leave requests",
      icon: FileClock,
      gradient: "from-pink-500 to-rose-600",
      glow: "shadow-pink-200",
      badge: "bg-pink-50 text-pink-700",
      progress: 35,
    },
  ];

  return (
    <section className="relative mb-6 overflow-hidden rounded-[32px] border border-white/70 bg-[linear-gradient(120deg,#f4efff_0%,#edf5ff_42%,#fff0f7_100%)] p-5 shadow-[0_24px_70px_rgba(94,72,160,0.16)] md:p-7">
      <div className="pointer-events-none absolute -left-24 -top-24 h-64 w-64 rounded-full bg-violet-300/30 blur-3xl" />

      <div className="pointer-events-none absolute -bottom-28 left-1/2 h-64 w-64 rounded-full bg-blue-300/25 blur-3xl" />

      <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-pink-300/30 blur-3xl" />

      <div className="relative mb-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-violet-600">
            Workforce Overview
          </p>

          <h2 className="mt-1 text-2xl font-bold text-[#10194d]">
            Team performance snapshot
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Key attendance and productivity indicators for the selected period.
          </p>
        </div>

        <div className="w-fit rounded-full border border-white/80 bg-white/70 px-4 py-2 text-xs font-semibold text-slate-600 shadow-sm backdrop-blur-md">
          Updated just now
        </div>
      </div>

      <div className="relative grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {metrics.map(
          ({
            title,
            value,
            change,
            description,
            icon: Icon,
            gradient,
            glow,
            badge,
            progress,
          }) => (
            <article
              key={title}
              className="premium-card group rounded-[24px] border border-white/80 bg-white/75 p-5 shadow-[0_14px_35px_rgba(68,77,130,0.09)] backdrop-blur-xl"
            >
              <div className="premium-card-content">
                <div
                  className={`pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-gradient-to-br ${gradient} opacity-[0.08] blur-xl transition duration-500 group-hover:scale-150 group-hover:opacity-[0.18]`}
                />

                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-500 transition-colors duration-300 group-hover:text-slate-700">
                      {title}
                    </p>

                    <p className="mt-3 origin-left text-3xl font-extrabold tracking-tight text-[#11194f] transition-all duration-300 group-hover:scale-105">
                      {loading ? "..." : value}
                    </p>
                  </div>

                  <div
                    className={`relative grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-gradient-to-br ${gradient} text-white shadow-xl ${glow} transition-all duration-500 group-hover:rotate-6 group-hover:scale-110 group-hover:shadow-2xl`}
                  >
                    <Icon size={27} strokeWidth={2.2} />

                    <span className="absolute -bottom-1 -right-1 h-4 w-4 rounded-full border-[3px] border-white bg-emerald-400 shadow-sm" />
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition-all duration-300 group-hover:scale-105 ${badge}`}
                  >
                    ▲ {change}
                  </span>

                  <span className="text-[11px] text-slate-400">
                    {description}
                  </span>
                </div>

                <div className="mt-5">
                  <div className="mb-2 flex items-center justify-between text-[10px] font-medium text-slate-400">
                    <span>Performance</span>

                    <span>
                      {Math.round(
                        Math.min(
                          Math.max(Number(progress) || 0, 0),
                          100
                        )
                      )}%
                    </span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`relative h-full overflow-hidden rounded-full bg-gradient-to-r ${gradient} transition-all duration-1000`}
                      style={{
                        width: `${Math.min(
                          Math.max(Number(progress) || 0, 0),
                          100
                        )}%`,
                      }}
                    >
                      <div className="absolute inset-y-0 -left-full w-16 skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/60 to-transparent transition-all duration-1000 group-hover:left-[130%]" />
                    </div>
                  </div>
                </div>

                <div
                  className={`absolute bottom-0 left-1/2 h-[3px] w-0 -translate-x-1/2 rounded-full bg-gradient-to-r ${gradient} transition-all duration-500 group-hover:w-[75%]`}
                />
              </div>
            </article>
          )
        )}
      </div>
    </section>
  );
};

export default SummaryBanner;
