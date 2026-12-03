import {
  ApartmentRounded,
  GroupsRounded,
  MoreHorizRounded,
  TrendingDownRounded,
  TrendingUpRounded,
} from "@mui/icons-material";
import { motion } from "framer-motion";

export interface DepartmentPerformance {
  _id?: string;
  id?: string;
  department: string;
  employeeCount: number;
  attendanceRate: number;
  productivityScore: number;
  completedTasks: number;
  pendingTasks: number;
  leaveRequests: number;
  trend: number;
}

type DepartmentPerformanceTableProps = {
  data: DepartmentPerformance[];
  loading?: boolean;
};

const clampPercentage = (value: number): number => {
  return Math.max(0, Math.min(100, value));
};

const getPerformanceLabel = (
  attendanceRate: number,
  productivityScore: number
): {
  label: string;
  className: string;
} => {
  const average =
    (attendanceRate + productivityScore) / 2;

  if (average >= 85) {
    return {
      label: "Excellent",
      className:
        "bg-emerald-50 text-emerald-700 ring-emerald-100",
    };
  }

  if (average >= 70) {
    return {
      label: "Good",
      className:
        "bg-blue-50 text-blue-700 ring-blue-100",
    };
  }

  if (average >= 55) {
    return {
      label: "Average",
      className:
        "bg-amber-50 text-amber-700 ring-amber-100",
    };
  }

  return {
    label: "Needs Attention",
    className:
      "bg-rose-50 text-rose-700 ring-rose-100",
  };
};

const DepartmentPerformanceTable = ({
  data,
  loading = false,
}: DepartmentPerformanceTableProps) => {
  return (
    <motion.section
      initial={{
        opacity: 0,
        y: 18,
      }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration: 0.42,
        delay: 0.32,
      }}
      className="overflow-hidden rounded-[28px] border border-white/70 bg-white/85 shadow-[0_18px_50px_rgba(15,23,42,0.08)] backdrop-blur-2xl"
    >
      <header className="flex flex-col gap-4 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100">
            <ApartmentRounded />
          </div>

          <div>
            <h2 className="text-lg font-bold tracking-[-0.025em] text-slate-900">
              Department Performance
            </h2>

            <p className="mt-1 text-xs leading-5 text-slate-500">
              Compare attendance, productivity, tasks, and leave activity.
            </p>
          </div>
        </div>

        <div className="inline-flex self-start items-center gap-2 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-600 sm:self-auto">
          <GroupsRounded className="!text-[16px]" />
          {data.length} Departments
        </div>
      </header>

      {loading ? (
        <div className="space-y-3 p-5 sm:p-6">
          {Array.from({
            length: 5,
          }).map((_, index) => (
            <div
              key={index}
              className="grid animate-pulse gap-3 rounded-2xl border border-slate-100 p-4 md:grid-cols-6"
            >
              <div className="h-10 rounded-xl bg-slate-200 md:col-span-2" />
              <div className="h-10 rounded-xl bg-slate-100" />
              <div className="h-10 rounded-xl bg-slate-100" />
              <div className="h-10 rounded-xl bg-slate-100" />
              <div className="h-10 rounded-xl bg-slate-100" />
            </div>
          ))}
        </div>
      ) : data.length === 0 ? (
        <div className="flex min-h-[300px] flex-col items-center justify-center px-6 py-12 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
            <ApartmentRounded />
          </div>

          <h3 className="mt-4 text-base font-bold text-slate-900">
            No department performance data
          </h3>

          <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
            Department analytics will appear once employee, attendance, and
            productivity information is available.
          </p>
        </div>
      ) : (
        <>
          <div className="hidden overflow-x-auto lg:block">
            <table className="min-w-full">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-left">
                  <th className="px-6 py-4 text-[11px] font-bold uppercase tracking-[0.11em] text-slate-400">
                    Department
                  </th>

                  <th className="px-4 py-4 text-[11px] font-bold uppercase tracking-[0.11em] text-slate-400">
                    Attendance
                  </th>

                  <th className="px-4 py-4 text-[11px] font-bold uppercase tracking-[0.11em] text-slate-400">
                    Productivity
                  </th>

                  <th className="px-4 py-4 text-[11px] font-bold uppercase tracking-[0.11em] text-slate-400">
                    Tasks
                  </th>

                  <th className="px-4 py-4 text-[11px] font-bold uppercase tracking-[0.11em] text-slate-400">
                    Leave
                  </th>

                  <th className="px-4 py-4 text-[11px] font-bold uppercase tracking-[0.11em] text-slate-400">
                    Trend
                  </th>

                  <th className="px-4 py-4 text-[11px] font-bold uppercase tracking-[0.11em] text-slate-400">
                    Status
                  </th>

                  <th className="px-6 py-4 text-right text-[11px] font-bold uppercase tracking-[0.11em] text-slate-400">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody>
                {data.map((item, index) => {
                  const attendanceRate =
                    clampPercentage(item.attendanceRate);

                  const productivityScore =
                    clampPercentage(item.productivityScore);

                  const performance =
                    getPerformanceLabel(
                      attendanceRate,
                      productivityScore
                    );

                  const totalTasks =
                    item.completedTasks +
                    item.pendingTasks;

                  return (
                      <motion.tr
    key={`desktop-${
      item._id ??
      item.id ??
      item.department ??
      "department"
    }-${index}`}
    initial={{
      opacity: 0,
      y: 8,
    }}
                      animate={{
                        opacity: 1,
                        y: 0,
                      }}
                      transition={{
                        duration: 0.3,
                        delay: index * 0.04,
                      }}
                      className="border-b border-slate-100 transition last:border-b-0 hover:bg-slate-50/70"
                    >
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                            <ApartmentRounded />
                          </div>

                          <div>
                            <p className="font-bold text-slate-900">
                              {item.department}
                            </p>

                            <p className="mt-1 text-xs text-slate-500">
                              {item.employeeCount} employees
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-5">
                        <div className="min-w-[120px]">
                          <div className="mb-2 flex items-center justify-between text-xs">
                            <span className="font-semibold text-slate-500">
                              Rate
                            </span>

                            <span className="font-bold text-blue-700">
                              {attendanceRate.toFixed(1)}%
                            </span>
                          </div>

                          <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-500"
                              style={{
                                width: `${attendanceRate}%`,
                              }}
                            />
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-5">
                        <div className="min-w-[120px]">
                          <div className="mb-2 flex items-center justify-between text-xs">
                            <span className="font-semibold text-slate-500">
                              Score
                            </span>

                            <span className="font-bold text-violet-700">
                              {productivityScore.toFixed(1)}%
                            </span>
                          </div>

                          <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500"
                              style={{
                                width: `${productivityScore}%`,
                              }}
                            />
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-5">
                        <p className="text-sm font-bold text-slate-900">
                          {item.completedTasks}/{totalTasks}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          {item.pendingTasks} pending
                        </p>
                      </td>

                      <td className="px-4 py-5">
                        <span className="inline-flex min-w-9 justify-center rounded-full bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-700">
                          {item.leaveRequests}
                        </span>
                      </td>

                      <td className="px-4 py-5">
                        <div
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-bold ${
                            item.trend >= 0
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-rose-50 text-rose-700"
                          }`}
                        >
                          {item.trend >= 0 ? (
                            <TrendingUpRounded className="!text-[16px]" />
                          ) : (
                            <TrendingDownRounded className="!text-[16px]" />
                          )}

                          {Math.abs(item.trend).toFixed(1)}%
                        </div>
                      </td>

                      <td className="px-4 py-5">
                        <span
                          className={`inline-flex rounded-full px-3 py-1.5 text-xs font-bold ring-1 ${performance.className}`}
                        >
                          {performance.label}
                        </span>
                      </td>

                      <td className="px-6 py-5 text-right">
                        <button
                          type="button"
                          className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                          aria-label={`View ${item.department} details`}
                        >
                          <MoreHorizRounded />
                        </button>
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="grid gap-4 p-5 lg:hidden">
            {data.map((item, index) => {
              const attendanceRate =
                clampPercentage(item.attendanceRate);

              const productivityScore =
                clampPercentage(item.productivityScore);

              const performance =
                getPerformanceLabel(
                  attendanceRate,
                  productivityScore
                );

              return (
                <motion.article
    key={`mobile-${
      item._id ??
      item.id ??
      item.department ??
      "department"
    }-${index}`}
    initial={{
      opacity: 0,
      y: 10,
    }}
                  animate={{
                    opacity: 1,
                    y: 0,
                  }}
                  transition={{
                    duration: 0.3,
                    delay: index * 0.04,
                  }}
                  className="rounded-2xl border border-slate-100 bg-slate-50/60 p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                        <ApartmentRounded />
                      </div>

                      <div>
                        <p className="font-bold text-slate-900">
                          {item.department}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          {item.employeeCount} employees
                        </p>
                      </div>
                    </div>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold ring-1 ${performance.className}`}
                    >
                      {performance.label}
                    </span>
                  </div>

                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <div>
                      <div className="mb-2 flex justify-between text-xs">
                        <span className="font-semibold text-slate-500">
                          Attendance
                        </span>

                        <span className="font-bold text-blue-700">
                          {attendanceRate.toFixed(1)}%
                        </span>
                      </div>

                      <div className="h-2 overflow-hidden rounded-full bg-slate-200">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-500"
                          style={{
                            width: `${attendanceRate}%`,
                          }}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="mb-2 flex justify-between text-xs">
                        <span className="font-semibold text-slate-500">
                          Productivity
                        </span>

                        <span className="font-bold text-violet-700">
                          {productivityScore.toFixed(1)}%
                        </span>
                      </div>

                      <div className="h-2 overflow-hidden rounded-full bg-slate-200">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500"
                          style={{
                            width: `${productivityScore}%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 grid grid-cols-3 gap-3">
                    <div className="rounded-xl bg-white p-3">
                      <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-slate-400">
                        Completed
                      </p>

                      <p className="mt-1 text-base font-bold text-slate-900">
                        {item.completedTasks}
                      </p>
                    </div>

                    <div className="rounded-xl bg-white p-3">
                      <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-slate-400">
                        Pending
                      </p>

                      <p className="mt-1 text-base font-bold text-slate-900">
                        {item.pendingTasks}
                      </p>
                    </div>

                    <div className="rounded-xl bg-white p-3">
                      <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-slate-400">
                        Leave
                      </p>

                      <p className="mt-1 text-base font-bold text-slate-900">
                        {item.leaveRequests}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between">
                    <div
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-bold ${
                        item.trend >= 0
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-rose-50 text-rose-700"
                      }`}
                    >
                      {item.trend >= 0 ? (
                        <TrendingUpRounded className="!text-[16px]" />
                      ) : (
                        <TrendingDownRounded className="!text-[16px]" />
                      )}

                      {Math.abs(item.trend).toFixed(1)}%
                    </div>

                    <button
                      type="button"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition hover:bg-white hover:text-slate-700"
                      aria-label={`View ${item.department} details`}
                    >
                      <MoreHorizRounded />
                    </button>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </>
      )}
    </motion.section>
  );
};

export default DepartmentPerformanceTable;