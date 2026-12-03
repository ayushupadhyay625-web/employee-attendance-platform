import {
  AutoAwesomeRounded,
  GroupsRounded,
  InsightsRounded,
  PsychologyRounded,
  ReportProblemRounded,
  TrendingUpRounded,
} from "@mui/icons-material";
import { motion } from "framer-motion";

type AIInsightsProps = {
  totalEmployees: number;
  presentToday: number;
  absentToday: number;
  pendingLeaves: number;
  averageProductivity: number;
};

type InsightTone =
  | "blue"
  | "green"
  | "orange"
  | "purple"
  | "rose";

type InsightItem = {
  title: string;
  description: string;
  value: string;
  tone: InsightTone;
  icon: React.ReactNode;
};

const toneClasses: Record<
  InsightTone,
  {
    icon: string;
    badge: string;
    glow: string;
  }
> = {
  blue: {
    icon: "from-blue-500 to-indigo-600 shadow-blue-500/25",
    badge: "bg-blue-500/10 text-blue-700",
    glow: "bg-blue-500/15",
  },
  green: {
    icon: "from-emerald-500 to-green-600 shadow-emerald-500/25",
    badge: "bg-emerald-500/10 text-emerald-700",
    glow: "bg-emerald-500/15",
  },
  orange: {
    icon: "from-orange-500 to-amber-500 shadow-orange-500/25",
    badge: "bg-orange-500/10 text-orange-700",
    glow: "bg-orange-500/15",
  },
  purple: {
    icon: "from-violet-500 to-purple-600 shadow-violet-500/25",
    badge: "bg-violet-500/10 text-violet-700",
    glow: "bg-violet-500/15",
  },
  rose: {
    icon: "from-rose-500 to-pink-600 shadow-rose-500/25",
    badge: "bg-rose-500/10 text-rose-700",
    glow: "bg-rose-500/15",
  },
};

const clampPercentage = (value: number) =>
  Math.min(100, Math.max(0, value));

const AIInsights = ({
  totalEmployees,
  presentToday,
  absentToday,
  pendingLeaves,
  averageProductivity,
}: AIInsightsProps) => {
  const attendanceRate =
    totalEmployees > 0
      ? clampPercentage(
          (presentToday / totalEmployees) * 100,
        )
      : 0;

  const absenceRate =
    totalEmployees > 0
      ? clampPercentage(
          (absentToday / totalEmployees) * 100,
        )
      : 0;

  const leaveRisk =
    totalEmployees > 0
      ? clampPercentage(
          (pendingLeaves / totalEmployees) * 100,
        )
      : 0;

  const attendancePrediction =
    attendanceRate >= 90
      ? "Likely to remain strong"
      : attendanceRate >= 75
        ? "Expected to remain stable"
        : "May need management attention";

  const productivityTrend =
    averageProductivity >= 85
      ? "High-performing trend"
      : averageProductivity >= 70
        ? "Healthy and stable"
        : averageProductivity >= 50
          ? "Moderate improvement needed"
          : "Priority improvement area";

  const leaveRiskLabel =
    leaveRisk >= 20
      ? "High leave pressure"
      : leaveRisk >= 10
        ? "Moderate leave pressure"
        : "Low leave pressure";

  const employeeAttention =
    absentToday + pendingLeaves;

  const insights: InsightItem[] = [
    {
      title: "Attendance Prediction",
      description:
        attendanceRate >= 85
          ? "Current check-in behavior indicates a healthy attendance outlook."
          : "Attendance patterns suggest closer monitoring may be useful.",
      value: `${attendanceRate.toFixed(1)}%`,
      tone: "blue",
      icon: <InsightsRounded />,
    },
    {
      title: "Productivity Trend",
      description:
        averageProductivity >= 75
          ? "Team productivity is currently tracking above the healthy range."
          : "The current score suggests opportunities for coaching and task review.",
      value: `${averageProductivity.toFixed(1)}%`,
      tone: "green",
      icon: <TrendingUpRounded />,
    },
    {
      title: "Leave Risk Indicator",
      description:
        pendingLeaves > 0
          ? `${pendingLeaves} leave request${
              pendingLeaves === 1 ? "" : "s"
            } may affect near-term team availability.`
          : "There are no pending leave requests affecting workforce planning.",
      value: leaveRiskLabel,
      tone: "orange",
      icon: <ReportProblemRounded />,
    },
    {
      title: "Best Performing Area",
      description:
        averageProductivity >= attendanceRate
          ? "Productivity is currently the strongest organization indicator."
          : "Attendance is currently the strongest organization indicator.",
      value:
        averageProductivity >= attendanceRate
          ? "Productivity"
          : "Attendance",
      tone: "purple",
      icon: <AutoAwesomeRounded />,
    },
    {
      title: "Employees Needing Attention",
      description:
        employeeAttention > 0
          ? "Review absent employees and pending leave requests for possible scheduling impact."
          : "No immediate employee attendance or leave concerns were detected.",
      value: String(employeeAttention),
      tone: "rose",
      icon: <GroupsRounded />,
    },
  ];

  return (
    <motion.article
      initial={{
        opacity: 0,
        y: 22,
      }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration: 0.55,
        delay: 0.35,
        ease: "easeOut",
      }}
      className="relative overflow-hidden rounded-[26px] border border-white/70 bg-white/75 p-5 shadow-[0_18px_48px_rgba(15,23,42,0.09)] backdrop-blur-2xl sm:p-6"
    >
      <div className="pointer-events-none absolute -right-16 -top-20 h-52 w-52 rounded-full bg-violet-500/15 blur-[70px]" />

      <div className="pointer-events-none absolute -bottom-24 left-10 h-48 w-48 rounded-full bg-blue-500/10 blur-[70px]" />

      <div className="relative z-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <motion.div
            animate={{
              rotate: [0, 5, -5, 0],
              scale: [1, 1.04, 1],
            }}
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-500 text-white shadow-lg shadow-violet-500/25"
          >
            <PsychologyRounded />
          </motion.div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-bold tracking-[-0.025em] text-slate-900">
                AI Insights
              </h2>

              <span className="rounded-full bg-violet-500/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-violet-700">
                Demo insights
              </span>
            </div>

            <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-500">
              Automated observations generated from the
              current dashboard metrics. These insights are
              rule-based demo recommendations and are not yet
              produced by a live AI model.
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-white/70 bg-white/70 px-4 py-3 shadow-sm backdrop-blur-xl">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
            Overall status
          </p>

          <p className="mt-1 text-sm font-bold text-slate-800">
            {attendancePrediction}
          </p>
        </div>
      </div>

      <div className="relative z-10 mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        {insights.map((insight, index) => {
          const styles =
            toneClasses[insight.tone];

          return (
            <motion.div
              key={insight.title}
              initial={{
                opacity: 0,
                y: 18,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              transition={{
                duration: 0.4,
                delay: 0.45 + index * 0.08,
                ease: "easeOut",
              }}
              whileHover={{
                y: -5,
              }}
              className="group relative overflow-hidden rounded-2xl border border-slate-200/70 bg-white/80 p-4 shadow-[0_10px_30px_rgba(15,23,42,0.06)] backdrop-blur-xl"
            >
              <div
                className={`pointer-events-none absolute -right-6 -top-6 h-20 w-20 rounded-full blur-2xl ${styles.glow}`}
              />

              <div className="relative z-10 flex items-start justify-between gap-3">
                <motion.div
                  whileHover={{
                    rotate: -6,
                    scale: 1.08,
                  }}
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-lg ${styles.icon} [&_svg]:text-[21px]`}
                >
                  {insight.icon}
                </motion.div>

                <span
                  className={`max-w-[120px] rounded-full px-2.5 py-1 text-right text-[10px] font-semibold ${styles.badge}`}
                >
                  {insight.value}
                </span>
              </div>

              <h3 className="relative z-10 mt-4 text-sm font-bold text-slate-800">
                {insight.title}
              </h3>

              <p className="relative z-10 mt-2 text-xs leading-5 text-slate-500">
                {insight.description}
              </p>
            </motion.div>
          );
        })}
      </div>

      <div className="relative z-10 mt-5 grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/70 bg-white/65 p-4">
          <p className="text-xs font-medium text-slate-500">
            Attendance outlook
          </p>

          <p className="mt-1 text-sm font-bold text-slate-800">
            {attendancePrediction}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/70 bg-white/65 p-4">
          <p className="text-xs font-medium text-slate-500">
            Productivity outlook
          </p>

          <p className="mt-1 text-sm font-bold text-slate-800">
            {productivityTrend}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/70 bg-white/65 p-4">
          <p className="text-xs font-medium text-slate-500">
            Absence exposure
          </p>

          <p className="mt-1 text-sm font-bold text-slate-800">
            {absenceRate.toFixed(1)}%
          </p>
        </div>
      </div>
    </motion.article>
  );
};

export default AIInsights;