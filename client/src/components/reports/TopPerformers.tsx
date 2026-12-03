import {
  ArrowRight,
  Crown,
  Download,
  Medal,
  Trophy,
  UserRound,
} from "lucide-react";

import type { TopEmployee } from "../../pages/Reports";

type TopPerformersProps = {
  employees: TopEmployee[];
  loading: boolean;
  onExport: () => void;
};

const initials = (name: string): string =>
  name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

const rankStyles = [
  {
    icon: Crown,
    iconClass: "bg-amber-100 text-amber-600",
    badgeClass: "border-amber-200 bg-amber-50 text-amber-700",
    rowClass:
      "border-amber-100 bg-gradient-to-r from-amber-50/80 to-white hover:border-amber-200",
    label: "1st",
  },
  {
    icon: Medal,
    iconClass: "bg-slate-100 text-slate-500",
    badgeClass: "border-slate-200 bg-slate-50 text-slate-600",
    rowClass:
      "border-slate-100 bg-gradient-to-r from-slate-50/80 to-white hover:border-slate-200",
    label: "2nd",
  },
  {
    icon: Trophy,
    iconClass: "bg-orange-100 text-orange-600",
    badgeClass: "border-orange-200 bg-orange-50 text-orange-700",
    rowClass:
      "border-orange-100 bg-gradient-to-r from-orange-50/70 to-white hover:border-orange-200",
    label: "3rd",
  },
];

const TopPerformers = ({
  employees,
  loading,
  onExport,
}: TopPerformersProps) => {
  const topEmployees = employees.slice(0, 3);

  return (
    <section className="premium-card relative overflow-hidden rounded-[24px] border border-white/80 bg-white p-5 shadow-[0_16px_40px_rgba(66,78,124,0.10)]">
      <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-amber-100/50 blur-3xl" />

      <div className="premium-card-content relative z-10">
        <div className="mb-5 flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-lg shadow-amber-200">
              <Trophy size={20} />
            </div>

            <div>
              <h2 className="font-bold text-[#10194d]">
                Top Performers
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Highest employee productivity scores
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onExport}
            disabled={employees.length === 0}
            className="grid h-10 w-10 place-items-center rounded-xl border border-slate-200 bg-white text-slate-500 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-violet-200 hover:bg-violet-50 hover:text-violet-700 disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Export top performers"
            title="Export top performers"
          >
            <Download size={16} />
          </button>
        </div>

        {loading ? (
          <div className="flex min-h-[250px] flex-col items-center justify-center gap-3">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-amber-100 border-t-amber-500" />

            <p className="text-sm text-slate-400">
              Loading top performers...
            </p>
          </div>
        ) : topEmployees.length === 0 ? (
          <div className="flex min-h-[250px] flex-col items-center justify-center text-center">
            <div className="grid h-14 w-14 place-items-center rounded-2xl bg-slate-100 text-slate-400">
              <UserRound size={24} />
            </div>

            <p className="mt-3 text-sm font-semibold text-slate-500">
              No employee data available
            </p>

            <p className="mt-1 max-w-[230px] text-xs leading-5 text-slate-400">
              Employee performance results will appear here after
              productivity data is recorded.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {topEmployees.map((employee, index) => {
              const style = rankStyles[index] ?? rankStyles[2];
              const RankIcon = style.icon;

              const productivity = Math.min(
                100,
                Math.max(
                  0,
                  Number(employee.averageProductivity || 0),
                ),
              );

              return (
                <article
                  key={employee.employeeId}
                  className={`group rounded-2xl border p-3.5 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_12px_28px_rgba(71,85,105,0.12)] ${style.rowClass}`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl transition duration-300 group-hover:scale-105 ${style.iconClass}`}
                    >
                      <RankIcon size={18} />
                    </div>

                    <div className="relative">
                      <div className="grid h-11 w-11 place-items-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-xs font-bold text-white shadow-md shadow-violet-200 ring-4 ring-white">
                        {initials(employee.name)}
                      </div>

                      <span className="absolute -bottom-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full border-2 border-white bg-[#10194d] px-1 text-[8px] font-bold text-white">
                        {index + 1}
                      </span>
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-[#10194d]">
                            {employee.name}
                          </p>

                          <p className="mt-0.5 truncate text-[11px] text-slate-400">
                            {employee.department || "No department"}
                          </p>
                        </div>

                        <span
                          className={`rounded-full border px-2.5 py-1 text-[10px] font-bold ${style.badgeClass}`}
                        >
                          {style.label}
                        </span>
                      </div>

                      <div className="mt-3 flex items-center gap-3">
                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-violet-500 to-indigo-500 transition-all duration-1000"
                            style={{
                              width: `${productivity}%`,
                            }}
                          />
                        </div>

                        <span className="min-w-[46px] text-right text-xs font-bold text-emerald-600">
                          {productivity.toFixed(1)}%
                        </span>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {!loading && topEmployees.length > 0 && (
          <div className="mt-4 rounded-2xl border border-violet-100 bg-gradient-to-r from-violet-50 to-indigo-50 p-3">
            <div className="flex items-center gap-3">
              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white text-violet-600 shadow-sm">
                <Crown size={16} />
              </div>

              <div className="min-w-0">
                <p className="text-xs font-bold text-[#10194d]">
                  Current Leader
                </p>

                <p className="mt-1 truncate text-[11px] text-slate-500">
                  {topEmployees[0].name} leads with{" "}
                  {Number(
                    topEmployees[0].averageProductivity || 0,
                  ).toFixed(1)}
                  % productivity.
                </p>
              </div>
            </div>
          </div>
        )}

        <button
          type="button"
          className="group mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-violet-100 bg-violet-50 px-4 py-3 text-xs font-semibold text-violet-700 transition duration-300 hover:-translate-y-0.5 hover:border-violet-200 hover:bg-violet-100"
        >
          View All Employees
          <ArrowRight
            size={15}
            className="transition-transform duration-300 group-hover:translate-x-1"
          />
        </button>
      </div>
    </section>
  );
};

export default TopPerformers;