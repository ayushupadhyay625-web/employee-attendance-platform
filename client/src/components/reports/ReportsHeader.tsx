import {
  AssessmentRounded,
  DownloadRounded,
  InsightsRounded,
} from "@mui/icons-material";
import { motion } from "framer-motion";

type ReportsHeaderProps = {
  totalEmployees: number;
  attendanceRate: number;
  productivityScore: number;
  onExport: () => void;
};

const ReportsHeader = ({
  totalEmployees,
  attendanceRate,
  productivityScore,
  onExport,
}: ReportsHeaderProps) => {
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
        duration: 0.45,
      }}
      className="relative overflow-hidden rounded-[30px] border border-white/70 bg-gradient-to-br from-slate-950 via-indigo-950 to-violet-950 px-6 py-7 shadow-[0_24px_70px_rgba(30,41,59,0.24)] sm:px-8 lg:px-10"
    >
      <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-indigo-400/20 blur-[90px]" />

      <div className="pointer-events-none absolute -bottom-24 left-[30%] h-64 w-64 rounded-full bg-cyan-400/10 blur-[90px]" />

      <div className="relative z-10 flex flex-col gap-7 xl:flex-row xl:items-center xl:justify-between">
        <div className="max-w-3xl">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-indigo-100 backdrop-blur-xl">
            <AssessmentRounded className="!text-[17px]" />
            Reports & Analytics
          </div>

          <h1 className="text-3xl font-bold tracking-[-0.04em] text-white sm:text-4xl">
            Turn workforce data into better decisions
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">
            Monitor attendance, productivity, leave trends, and department
            performance through clear workforce insights.
          </p>
        </div>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="grid grid-cols-3 gap-3">
            <div className="min-w-[100px] rounded-2xl border border-white/10 bg-white/10 px-4 py-3 backdrop-blur-xl">
              <p className="text-[10px] font-semibold uppercase tracking-[0.13em] text-slate-400">
                Employees
              </p>

              <p className="mt-1 text-2xl font-bold text-white">
                {totalEmployees}
              </p>
            </div>

            <div className="min-w-[100px] rounded-2xl border border-emerald-300/15 bg-emerald-400/10 px-4 py-3 backdrop-blur-xl">
              <p className="text-[10px] font-semibold uppercase tracking-[0.13em] text-emerald-200">
                Attendance
              </p>

              <p className="mt-1 text-2xl font-bold text-white">
                {attendanceRate.toFixed(1)}%
              </p>
            </div>

            <div className="min-w-[100px] rounded-2xl border border-violet-300/15 bg-violet-400/10 px-4 py-3 backdrop-blur-xl">
              <p className="text-[10px] font-semibold uppercase tracking-[0.13em] text-violet-200">
                Productivity
              </p>

              <p className="mt-1 text-2xl font-bold text-white">
                {productivityScore.toFixed(1)}%
              </p>
            </div>
          </div>

          <motion.button
            type="button"
            onClick={onExport}
            whileHover={{
              y: -3,
              scale: 1.01,
            }}
            whileTap={{
              scale: 0.97,
            }}
            className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-2xl bg-white px-5 text-sm font-bold text-indigo-700 shadow-[0_16px_35px_rgba(255,255,255,0.16)] transition hover:bg-indigo-50"
          >
            <DownloadRounded />
            Export Report
          </motion.button>
        </div>
      </div>

      <div className="relative z-10 mt-6 inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-xs font-semibold text-slate-300 backdrop-blur-xl">
        <InsightsRounded className="!text-[18px] text-cyan-300" />
        Analytics are generated from attendance, leave, and productivity data.
      </div>
    </motion.section>
  );
};

export default ReportsHeader;