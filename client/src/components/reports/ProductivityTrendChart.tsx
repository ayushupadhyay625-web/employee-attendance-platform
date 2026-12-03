import {
  BoltRounded,
  TaskAltRounded,
  TrendingUpRounded,
} from "@mui/icons-material";
import { motion } from "framer-motion";

export interface ProductivityTrendPoint {
  label: string;
  productivityScore: number;
  completedTasks: number;
  pendingTasks: number;
  totalHours: number;
}

type ProductivityTrendChartProps = {
  data: ProductivityTrendPoint[];
  loading?: boolean;
};

const clampPercentage = (
  value: number
): number => {
  return Math.max(
    0,
    Math.min(100, value)
  );
};

const ProductivityTrendChart = ({
  data,
  loading = false,
}: ProductivityTrendChartProps) => {
  const averageProductivity =
    data.length === 0
      ? 0
      : data.reduce(
          (
            total,
            item
          ) =>
            total +
            item.productivityScore,
          0
        ) / data.length;

  const totalCompletedTasks =
    data.reduce(
      (
        total,
        item
      ) =>
        total +
        item.completedTasks,
      0
    );

  const totalHours =
    data.reduce(
      (
        total,
        item
      ) =>
        total +
        item.totalHours,
      0
    );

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
        delay: 0.24,
      }}
      className="relative overflow-hidden rounded-[28px] border border-white/70 bg-white/85 p-5 shadow-[0_18px_50px_rgba(15,23,42,0.08)] backdrop-blur-2xl sm:p-6"
    >
      <div className="pointer-events-none absolute -right-14 -top-14 h-36 w-36 rounded-full bg-violet-400/10 blur-[55px]" />

      <div className="relative z-10">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-50 text-violet-600 ring-1 ring-violet-100">
              <BoltRounded />
            </div>

            <div>
              <h2 className="text-lg font-bold tracking-[-0.025em] text-slate-900">
                Productivity Trend
              </h2>

              <p className="mt-1 text-xs leading-5 text-slate-500">
                Task completion, working hours, and performance score.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-2xl border border-violet-100 bg-violet-50/80 px-3 py-3">
              <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-violet-500">
                Average
              </p>

              <p className="mt-1 text-base font-bold text-violet-700">
                {averageProductivity.toFixed(1)}%
              </p>
            </div>

            <div className="rounded-2xl border border-emerald-100 bg-emerald-50/80 px-3 py-3">
              <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-emerald-500">
                Completed
              </p>

              <p className="mt-1 text-base font-bold text-emerald-700">
                {totalCompletedTasks}
              </p>
            </div>

            <div className="rounded-2xl border border-blue-100 bg-blue-50/80 px-3 py-3">
              <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-blue-500">
                Hours
              </p>

              <p className="mt-1 text-base font-bold text-blue-700">
                {totalHours.toFixed(1)}
              </p>
            </div>
          </div>
        </header>

        {loading ? (
          <div className="mt-7 space-y-4">
            {Array.from({
              length: 6,
            }).map((_, index) => (
              <div
                key={index}
                className="space-y-2"
              >
                <div className="flex justify-between">
                  <div className="h-3 w-20 animate-pulse rounded-full bg-slate-200" />

                  <div className="h-3 w-12 animate-pulse rounded-full bg-slate-100" />
                </div>

                <div className="h-8 animate-pulse rounded-xl bg-slate-100" />
              </div>
            ))}
          </div>
        ) : data.length === 0 ? (
          <div className="mt-7 flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 px-6 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">
              <TrendingUpRounded />
            </div>

            <h3 className="mt-4 text-base font-bold text-slate-900">
              No productivity data
            </h3>

            <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
              Productivity analytics will appear after task and work-hour
              records become available.
            </p>
          </div>
        ) : (
          <div className="mt-7 space-y-5">
            {data.map(
              (
                item,
                index
              ) => {
                const score =
                  clampPercentage(
                    item.productivityScore
                  );

                const totalTasks =
                  item.completedTasks +
                  item.pendingTasks;

                const completionRate =
                  totalTasks === 0
                    ? 0
                    : clampPercentage(
                        (
                          item.completedTasks /
                          totalTasks
                        ) * 100
                      );

                return (
                  <motion.article
                    key={`${item.label}-${index}`}
                    initial={{
                      opacity: 0,
                      x: -12,
                    }}
                    animate={{
                      opacity: 1,
                      x: 0,
                    }}
                    transition={{
                      duration: 0.35,
                      delay:
                        0.05 +
                        index *
                          0.04,
                    }}
                    className="rounded-2xl border border-slate-100 bg-slate-50/60 p-4"
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="text-sm font-bold text-slate-800">
                          {item.label}
                        </p>

                        <div className="mt-2 flex flex-wrap gap-2 text-xs text-slate-500">
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-700">
                            <TaskAltRounded className="!text-[14px]" />
                            {item.completedTasks} completed
                          </span>

                          <span className="rounded-full bg-amber-50 px-2.5 py-1 font-semibold text-amber-700">
                            {item.pendingTasks} pending
                          </span>

                          <span className="rounded-full bg-blue-50 px-2.5 py-1 font-semibold text-blue-700">
                            {item.totalHours.toFixed(1)} hours
                          </span>
                        </div>
                      </div>

                      <span className="self-start rounded-full bg-violet-50 px-3 py-1 text-xs font-bold text-violet-700 sm:self-auto">
                        {score.toFixed(1)}%
                      </span>
                    </div>

                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                      <div>
                        <div className="mb-2 flex items-center justify-between text-xs">
                          <span className="font-semibold text-slate-500">
                            Productivity
                          </span>

                          <span className="font-bold text-violet-700">
                            {score.toFixed(1)}%
                          </span>
                        </div>

                        <div className="h-2.5 overflow-hidden rounded-full bg-slate-200">
                          <motion.div
                            initial={{
                              width: 0,
                            }}
                            animate={{
                              width: `${score}%`,
                            }}
                            transition={{
                              duration: 0.65,
                              delay:
                                0.1 +
                                index *
                                  0.04,
                              ease: "easeOut",
                            }}
                            className="h-full rounded-full bg-gradient-to-r from-violet-500 via-indigo-500 to-blue-500"
                          />
                        </div>
                      </div>

                      <div>
                        <div className="mb-2 flex items-center justify-between text-xs">
                          <span className="font-semibold text-slate-500">
                            Task Completion
                          </span>

                          <span className="font-bold text-emerald-700">
                            {completionRate.toFixed(1)}%
                          </span>
                        </div>

                        <div className="h-2.5 overflow-hidden rounded-full bg-slate-200">
                          <motion.div
                            initial={{
                              width: 0,
                            }}
                            animate={{
                              width: `${completionRate}%`,
                            }}
                            transition={{
                              duration: 0.65,
                              delay:
                                0.14 +
                                index *
                                  0.04,
                              ease: "easeOut",
                            }}
                            className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500"
                          />
                        </div>
                      </div>
                    </div>
                  </motion.article>
                );
              }
            )}
          </div>
        )}
      </div>
    </motion.section>
  );
};

export default ProductivityTrendChart;