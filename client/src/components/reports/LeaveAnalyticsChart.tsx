import {
  BeachAccessRounded,
  CheckCircleRounded,
  PendingActionsRounded,
  CancelRounded,
} from "@mui/icons-material";
import { motion } from "framer-motion";

export interface LeaveAnalyticsPoint {
  label: string;
  approved: number;
  pending: number;
  rejected: number;
}

type LeaveAnalyticsChartProps = {
  data: LeaveAnalyticsPoint[];
  loading?: boolean;
};

const LeaveAnalyticsChart = ({
  data,
  loading = false,
}: LeaveAnalyticsChartProps) => {
  const totalApproved = data.reduce(
    (total, item) => total + item.approved,
    0
  );

  const totalPending = data.reduce(
    (total, item) => total + item.pending,
    0
  );

  const totalRejected = data.reduce(
    (total, item) => total + item.rejected,
    0
  );

  const grandTotal =
    totalApproved +
    totalPending +
    totalRejected;

  const getPercentage = (
    value: number
  ): number => {
    if (grandTotal === 0) {
      return 0;
    }

    return Math.max(
      0,
      Math.min(
        100,
        (value / grandTotal) * 100
      )
    );
  };

  const approvedPercentage =
    getPercentage(totalApproved);

  const pendingPercentage =
    getPercentage(totalPending);

  const rejectedPercentage =
    getPercentage(totalRejected);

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
        delay: 0.28,
      }}
      className="relative overflow-hidden rounded-[28px] border border-white/70 bg-white/85 p-5 shadow-[0_18px_50px_rgba(15,23,42,0.08)] backdrop-blur-2xl sm:p-6"
    >
      <div className="pointer-events-none absolute -right-14 -top-14 h-36 w-36 rounded-full bg-amber-400/10 blur-[55px]" />

      <div className="relative z-10">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 ring-1 ring-amber-100">
              <BeachAccessRounded />
            </div>

            <div>
              <h2 className="text-lg font-bold tracking-[-0.025em] text-slate-900">
                Leave Analytics
              </h2>

              <p className="mt-1 text-xs leading-5 text-slate-500">
                Review approved, pending, and rejected leave requests.
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-slate-50/80 px-4 py-3">
            <p className="text-[10px] font-bold uppercase tracking-[0.11em] text-slate-400">
              Total Requests
            </p>

            <p className="mt-1 text-xl font-bold text-slate-900">
              {grandTotal}
            </p>
          </div>
        </header>

        {loading ? (
          <div className="mt-7 space-y-4">
            {Array.from({
              length: 4,
            }).map((_, index) => (
              <div
                key={index}
                className="space-y-2"
              >
                <div className="flex justify-between">
                  <div className="h-3 w-24 animate-pulse rounded-full bg-slate-200" />

                  <div className="h-3 w-12 animate-pulse rounded-full bg-slate-100" />
                </div>

                <div className="h-9 animate-pulse rounded-xl bg-slate-100" />
              </div>
            ))}
          </div>
        ) : data.length === 0 ? (
          <div className="mt-7 flex min-h-[280px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 px-6 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
              <BeachAccessRounded />
            </div>

            <h3 className="mt-4 text-base font-bold text-slate-900">
              No leave analytics
            </h3>

            <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
              Leave statistics will appear once employee leave requests are available.
            </p>
          </div>
        ) : (
          <>
            <div className="mt-7 grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-emerald-100 bg-emerald-50/70 p-4">
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-emerald-600 shadow-sm">
                    <CheckCircleRounded />
                  </div>

                  <span className="rounded-full bg-white px-2.5 py-1 text-xs font-bold text-emerald-700">
                    {approvedPercentage.toFixed(1)}%
                  </span>
                </div>

                <p className="mt-4 text-xs font-semibold text-emerald-700">
                  Approved
                </p>

                <p className="mt-1 text-2xl font-bold text-slate-900">
                  {totalApproved}
                </p>
              </div>

              <div className="rounded-2xl border border-amber-100 bg-amber-50/70 p-4">
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-amber-600 shadow-sm">
                    <PendingActionsRounded />
                  </div>

                  <span className="rounded-full bg-white px-2.5 py-1 text-xs font-bold text-amber-700">
                    {pendingPercentage.toFixed(1)}%
                  </span>
                </div>

                <p className="mt-4 text-xs font-semibold text-amber-700">
                  Pending
                </p>

                <p className="mt-1 text-2xl font-bold text-slate-900">
                  {totalPending}
                </p>
              </div>

              <div className="rounded-2xl border border-rose-100 bg-rose-50/70 p-4">
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-rose-600 shadow-sm">
                    <CancelRounded />
                  </div>

                  <span className="rounded-full bg-white px-2.5 py-1 text-xs font-bold text-rose-700">
                    {rejectedPercentage.toFixed(1)}%
                  </span>
                </div>

                <p className="mt-4 text-xs font-semibold text-rose-700">
                  Rejected
                </p>

                <p className="mt-1 text-2xl font-bold text-slate-900">
                  {totalRejected}
                </p>
              </div>
            </div>

            <div className="mt-6 overflow-hidden rounded-full bg-slate-100">
              <div className="flex h-4 w-full">
                <motion.div
                  initial={{
                    width: 0,
                  }}
                  animate={{
                    width: `${approvedPercentage}%`,
                  }}
                  transition={{
                    duration: 0.65,
                    ease: "easeOut",
                  }}
                  className="h-full bg-emerald-500"
                />

                <motion.div
                  initial={{
                    width: 0,
                  }}
                  animate={{
                    width: `${pendingPercentage}%`,
                  }}
                  transition={{
                    duration: 0.65,
                    delay: 0.1,
                    ease: "easeOut",
                  }}
                  className="h-full bg-amber-500"
                />

                <motion.div
                  initial={{
                    width: 0,
                  }}
                  animate={{
                    width: `${rejectedPercentage}%`,
                  }}
                  transition={{
                    duration: 0.65,
                    delay: 0.2,
                    ease: "easeOut",
                  }}
                  className="h-full bg-rose-500"
                />
              </div>
            </div>

            <div className="mt-7 space-y-4">
              {data.map(
                (
                  item,
                  index
                ) => {
                  const total =
                    item.approved +
                    item.pending +
                    item.rejected;

                  const approvedRate =
                    total === 0
                      ? 0
                      : (
                          item.approved /
                          total
                        ) * 100;

                  const pendingRate =
                    total === 0
                      ? 0
                      : (
                          item.pending /
                          total
                        ) * 100;

                  const rejectedRate =
                    total === 0
                      ? 0
                      : (
                          item.rejected /
                          total
                        ) * 100;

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
                          index * 0.04,
                      }}
                      className="rounded-2xl border border-slate-100 bg-slate-50/60 p-4"
                    >
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <p className="text-sm font-bold text-slate-800">
                            {item.label}
                          </p>

                          <p className="mt-1 text-xs text-slate-500">
                            {total} total leave requests
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-2 text-xs font-semibold">
                          <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-emerald-700">
                            {item.approved} approved
                          </span>

                          <span className="rounded-full bg-amber-50 px-2.5 py-1 text-amber-700">
                            {item.pending} pending
                          </span>

                          <span className="rounded-full bg-rose-50 px-2.5 py-1 text-rose-700">
                            {item.rejected} rejected
                          </span>
                        </div>
                      </div>

                      <div className="mt-4 flex h-3 overflow-hidden rounded-full bg-slate-200">
                        <motion.div
                          initial={{
                            width: 0,
                          }}
                          animate={{
                            width: `${approvedRate}%`,
                          }}
                          transition={{
                            duration: 0.6,
                            delay:
                              0.08 +
                              index * 0.04,
                          }}
                          className="h-full bg-emerald-500"
                        />

                        <motion.div
                          initial={{
                            width: 0,
                          }}
                          animate={{
                            width: `${pendingRate}%`,
                          }}
                          transition={{
                            duration: 0.6,
                            delay:
                              0.13 +
                              index * 0.04,
                          }}
                          className="h-full bg-amber-500"
                        />

                        <motion.div
                          initial={{
                            width: 0,
                          }}
                          animate={{
                            width: `${rejectedRate}%`,
                          }}
                          transition={{
                            duration: 0.6,
                            delay:
                              0.18 +
                              index * 0.04,
                          }}
                          className="h-full bg-rose-500"
                        />
                      </div>
                    </motion.article>
                  );
                }
              )}
            </div>
          </>
        )}
      </div>
    </motion.section>
  );
};

export default LeaveAnalyticsChart;