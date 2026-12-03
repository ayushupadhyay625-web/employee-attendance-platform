import {
  AccessTimeRounded,
  TrendingUpRounded,
} from "@mui/icons-material";
import { motion } from "framer-motion";

export interface AttendanceTrendPoint {
  label: string;
  attendanceRate: number;
  present: number;
  absent: number;
  late: number;
}

type AttendanceTrendChartProps = {
  data: AttendanceTrendPoint[];
  loading?: boolean;
};

const clampPercentage = (
  value: number
) => {
  return Math.max(
    0,
    Math.min(100, value)
  );
};

const AttendanceTrendChart = ({
  data,
  loading = false,
}: AttendanceTrendChartProps) => {
  const averageAttendance =
    data.length === 0
      ? 0
      : data.reduce(
          (
            total,
            item
          ) =>
            total +
            item.attendanceRate,
          0
        ) / data.length;

  const highestAttendance =
    data.length === 0
      ? 0
      : Math.max(
          ...data.map(
            (item) =>
              item.attendanceRate
          )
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
        delay: 0.2,
      }}
      className="relative overflow-hidden rounded-[28px] border border-white/70 bg-white/85 p-5 shadow-[0_18px_50px_rgba(15,23,42,0.08)] backdrop-blur-2xl sm:p-6"
    >
      <div className="pointer-events-none absolute -right-14 -top-14 h-36 w-36 rounded-full bg-blue-400/10 blur-[55px]" />

      <div className="relative z-10">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 ring-1 ring-blue-100">
                <AccessTimeRounded />
              </div>

              <div>
                <h2 className="text-lg font-bold tracking-[-0.025em] text-slate-900">
                  Attendance Trend
                </h2>

                <p className="mt-1 text-xs leading-5 text-slate-500">
                  Daily attendance rate and workforce availability.
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <div className="rounded-2xl border border-slate-100 bg-slate-50/80 px-4 py-3">
              <p className="text-[10px] font-bold uppercase tracking-[0.11em] text-slate-400">
                Average
              </p>

              <p className="mt-1 text-lg font-bold text-slate-900">
                {averageAttendance.toFixed(1)}%
              </p>
            </div>

            <div className="rounded-2xl border border-emerald-100 bg-emerald-50/80 px-4 py-3">
              <p className="text-[10px] font-bold uppercase tracking-[0.11em] text-emerald-500">
                Highest
              </p>

              <p className="mt-1 text-lg font-bold text-emerald-700">
                {highestAttendance.toFixed(1)}%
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
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
              <TrendingUpRounded />
            </div>

            <h3 className="mt-4 text-base font-bold text-slate-900">
              No attendance data
            </h3>

            <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
              Attendance trend data will appear here once records are available.
            </p>
          </div>
        ) : (
          <div className="mt-7 space-y-5">
            {data.map(
              (
                item,
                index
              ) => {
                const rate =
                  clampPercentage(
                    item.attendanceRate
                  );

                return (
                  <motion.div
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
                    className="space-y-2.5"
                  >
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="text-sm font-bold text-slate-800">
                          {item.label}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          {item.present} present · {item.absent} absent · {item.late} late
                        </p>
                      </div>

                      <span className="self-start rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700 sm:self-auto">
                        {rate.toFixed(1)}%
                      </span>
                    </div>

                    <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                      <motion.div
                        initial={{
                          width: 0,
                        }}
                        animate={{
                          width: `${rate}%`,
                        }}
                        transition={{
                          duration: 0.65,
                          delay:
                            0.1 +
                            index *
                              0.04,
                          ease: "easeOut",
                        }}
                        className="h-full rounded-full bg-gradient-to-r from-blue-500 via-indigo-500 to-violet-500"
                      />
                    </div>
                  </motion.div>
                );
              }
            )}
          </div>
        )}
      </div>
    </motion.section>
  );
};

export default AttendanceTrendChart;