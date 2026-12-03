import {
  AccessTimeRounded,
  AutoAwesomeRounded,
  CalendarMonthRounded,
  CheckCircleRounded,
  GpsFixedRounded,
} from "@mui/icons-material";
import { motion } from "framer-motion";

type AttendanceHeaderProps = {
  selectedDate: string;
  onDateChange: (value: string) => void;
  onCheckIn: () => void;
  onCheckOut: () => void;
  actionLoading?: "check-in" | "check-out" | null;
};

const formatHeaderDate = (value: string) => {
  if (!value) {
    return "Select a date";
  }

  const date = new Date(`${value}T00:00:00`);

  if (Number.isNaN(date.getTime())) {
    return "Select a date";
  }

  return date.toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const AttendanceHeader = ({
  selectedDate,
  onDateChange,
  onCheckIn,
  onCheckOut,
  actionLoading = null,
}: AttendanceHeaderProps) => {
  const isBusy = actionLoading !== null;

  return (
    <motion.section
      initial={{
        opacity: 0,
        y: -18,
      }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration: 0.45,
        ease: "easeOut",
      }}
      className="relative overflow-hidden rounded-[30px] border border-white/70 bg-white/75 p-6 shadow-[0_22px_60px_rgba(15,23,42,0.09)] backdrop-blur-2xl lg:p-8"
    >
      <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-emerald-500/12 blur-[95px]" />

      <div className="pointer-events-none absolute -bottom-28 left-12 h-64 w-64 rounded-full bg-blue-500/10 blur-[90px]" />

      <div className="relative z-10 flex flex-col gap-7 xl:flex-row xl:items-center xl:justify-between">
        <div className="max-w-3xl">
          <motion.div
            initial={{
              opacity: 0,
              x: -12,
            }}
            animate={{
              opacity: 1,
              x: 0,
            }}
            transition={{
              delay: 0.12,
              duration: 0.4,
            }}
            className="inline-flex items-center gap-2 rounded-full bg-emerald-500/10 px-3 py-1.5"
          >
            <AutoAwesomeRounded className="!text-[18px] text-emerald-600" />

            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-700">
              Workforce Attendance
            </span>
          </motion.div>

          <h1 className="mt-4 text-3xl font-bold tracking-[-0.035em] text-slate-900 lg:text-4xl">
            Attendance Management
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-500">
            Track daily check-ins, check-outs, work hours, attendance
            methods, and employee availability from one central workspace.
          </p>

          <div className="mt-5 inline-flex items-center gap-3 rounded-2xl border border-slate-200/70 bg-white/65 px-4 py-3 shadow-sm backdrop-blur-xl">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-500/20">
              <CalendarMonthRounded className="!text-[21px]" />
            </div>

            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                Viewing date
              </p>

              <p className="mt-1 text-sm font-bold text-slate-800">
                {formatHeaderDate(selectedDate)}
              </p>
            </div>
          </div>
        </div>

        <div className="flex w-full flex-col gap-3 xl:w-auto">
          <label className="group flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white/75 px-4 py-3 shadow-sm backdrop-blur-xl transition-all focus-within:border-indigo-300 focus-within:shadow-[0_12px_30px_rgba(99,102,241,0.12)]">
            <CalendarMonthRounded className="text-slate-400 transition-colors group-focus-within:text-indigo-600" />

            <div className="min-w-0 flex-1">
              <span className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                Select date
              </span>

              <input
                type="date"
                value={selectedDate}
                onChange={(event) => onDateChange(event.target.value)}
                className="mt-1 w-full border-none bg-transparent text-sm font-semibold text-slate-800 outline-none"
              />
            </div>
          </label>

          <div className="grid gap-3 sm:grid-cols-2">
            <motion.button
              type="button"
              onClick={onCheckIn}
              disabled={isBusy}
              whileHover={
                isBusy
                  ? undefined
                  : {
                      y: -3,
                      scale: 1.01,
                    }
              }
              whileTap={
                isBusy
                  ? undefined
                  : {
                      scale: 0.97,
                    }
              }
              className="group relative inline-flex min-h-[58px] items-center justify-center gap-3 overflow-hidden rounded-2xl bg-gradient-to-r from-emerald-500 to-green-600 px-5 py-4 font-semibold text-white shadow-lg shadow-emerald-500/25 transition-opacity disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 rotate-12 bg-gradient-to-r from-transparent via-white/60 to-transparent opacity-0 transition-all duration-700 group-hover:left-[120%] group-hover:opacity-100" />

              <motion.span
                animate={
                  actionLoading === "check-in"
                    ? {
                        rotate: 360,
                      }
                    : undefined
                }
                transition={
                  actionLoading === "check-in"
                    ? {
                        duration: 1,
                        repeat: Infinity,
                        ease: "linear",
                      }
                    : undefined
                }
                className="relative z-10 flex h-9 w-9 items-center justify-center rounded-xl bg-white/15"
              >
                {actionLoading === "check-in" ? (
                  <AccessTimeRounded className="!text-[21px]" />
                ) : (
                  <CheckCircleRounded className="!text-[21px]" />
                )}
              </motion.span>

              <span className="relative z-10">
                {actionLoading === "check-in"
                  ? "Checking In..."
                  : "Check In"}
              </span>
            </motion.button>

            <motion.button
              type="button"
              onClick={onCheckOut}
              disabled={isBusy}
              whileHover={
                isBusy
                  ? undefined
                  : {
                      y: -3,
                      scale: 1.01,
                    }
              }
              whileTap={
                isBusy
                  ? undefined
                  : {
                      scale: 0.97,
                    }
              }
              className="group relative inline-flex min-h-[58px] items-center justify-center gap-3 overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-4 font-semibold text-white shadow-lg shadow-indigo-500/25 transition-opacity disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 rotate-12 bg-gradient-to-r from-transparent via-white/60 to-transparent opacity-0 transition-all duration-700 group-hover:left-[120%] group-hover:opacity-100" />

              <motion.span
                animate={
                  actionLoading === "check-out"
                    ? {
                        rotate: 360,
                      }
                    : undefined
                }
                transition={
                  actionLoading === "check-out"
                    ? {
                        duration: 1,
                        repeat: Infinity,
                        ease: "linear",
                      }
                    : undefined
                }
                className="relative z-10 flex h-9 w-9 items-center justify-center rounded-xl bg-white/15"
              >
                {actionLoading === "check-out" ? (
                  <AccessTimeRounded className="!text-[21px]" />
                ) : (
                  <GpsFixedRounded className="!text-[21px]" />
                )}
              </motion.span>

              <span className="relative z-10">
                {actionLoading === "check-out"
                  ? "Checking Out..."
                  : "Check Out"}
              </span>
            </motion.button>
          </div>

          <p className="text-center text-xs leading-5 text-slate-400 xl:text-left">
            Location access is used when available for GPS-based attendance.
          </p>
        </div>
      </div>
    </motion.section>
  );
};

export default AttendanceHeader;