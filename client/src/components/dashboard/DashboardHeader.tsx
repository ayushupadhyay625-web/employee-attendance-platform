import {
  AutoAwesomeRounded,
  CalendarMonthRounded,
  RefreshRounded,
} from "@mui/icons-material";
import { motion } from "framer-motion";

type DashboardHeaderProps = {
  userName?: string;
  title?: string;
  subtitle?: string;
  onRefresh?: () => void;
};

const DashboardHeader = ({
  userName = "Administrator",
  title = "Dashboard Overview",
  subtitle = "Monitor attendance, productivity, and workforce performance in real time.",
  onRefresh,
}: DashboardHeaderProps) => {
  const today = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <motion.section
      initial={{ opacity: 0, y: -18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className="relative overflow-hidden rounded-[30px] border border-white/70 bg-white/70 p-6 shadow-[0_20px_55px_rgba(15,23,42,0.08)] backdrop-blur-2xl lg:p-8"
    >
      {/* Background Glows */}
      <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-blue-500/10 blur-[90px]" />
      <div className="pointer-events-none absolute -bottom-28 left-10 h-64 w-64 rounded-full bg-violet-500/10 blur-[90px]" />

      <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        {/* Left */}
        <div>
          <motion.div
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.15 }}
            className="inline-flex items-center gap-2 rounded-full bg-indigo-500/10 px-3 py-1"
          >
            <AutoAwesomeRounded
              fontSize="small"
              className="text-indigo-600"
            />
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-indigo-700">
              Employee Analytics Platform
            </span>
          </motion.div>

          <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 lg:text-4xl">
            {title}
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-500">
            Welcome back,
            <span className="font-semibold text-slate-800">
              {" "}
              {userName}
            </span>
            . {subtitle}
          </p>
        </div>

        {/* Right */}
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="flex items-center gap-3 rounded-2xl border border-white/60 bg-white/70 px-5 py-4 shadow-sm backdrop-blur-xl">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-lg">
              <CalendarMonthRounded />
            </div>

            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                Today
              </p>

              <p className="mt-1 text-sm font-bold text-slate-800">
                {today}
              </p>
            </div>
          </div>

          <motion.button
            whileHover={{
              scale: 1.03,
              y: -2,
            }}
            whileTap={{
              scale: 0.97,
            }}
            onClick={onRefresh}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 px-6 py-4 font-semibold text-white shadow-lg shadow-indigo-500/25 transition-all hover:shadow-xl"
          >
            <RefreshRounded />
            Refresh
          </motion.button>
        </div>
      </div>

      {/* Bottom Summary */}
      <div className="relative z-10 mt-8 grid gap-4 sm:grid-cols-3">
        <motion.div
          whileHover={{ y: -4 }}
          className="rounded-2xl border border-slate-200/70 bg-white/65 p-4 backdrop-blur-xl"
        >
          <p className="text-xs uppercase tracking-wide text-slate-400">
            System Status
          </p>

          <p className="mt-2 text-lg font-bold text-emerald-600">
            Operational
          </p>
        </motion.div>

        <motion.div
          whileHover={{ y: -4 }}
          className="rounded-2xl border border-slate-200/70 bg-white/65 p-4 backdrop-blur-xl"
        >
          <p className="text-xs uppercase tracking-wide text-slate-400">
            Live Analytics
          </p>

          <p className="mt-2 text-lg font-bold text-indigo-600">
            Enabled
          </p>
        </motion.div>

        <motion.div
          whileHover={{ y: -4 }}
          className="rounded-2xl border border-slate-200/70 bg-white/65 p-4 backdrop-blur-xl"
        >
          <p className="text-xs uppercase tracking-wide text-slate-400">
            Data Sync
          </p>

          <p className="mt-2 text-lg font-bold text-sky-600">
            Real-time
          </p>
        </motion.div>
      </div>
    </motion.section>
  );
};

export default DashboardHeader;