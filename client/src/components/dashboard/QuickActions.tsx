import {
  AssessmentRounded,
  CalendarMonthRounded,
  GroupsRounded,
  PersonAddAlt1Rounded,
  TaskAltRounded,
  TrendingUpRounded,
} from "@mui/icons-material";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

type QuickActionTone =
  | "blue"
  | "green"
  | "orange"
  | "purple"
  | "cyan"
  | "rose";

type QuickActionItem = {
  title: string;
  description: string;
  path: string;
  icon: React.ReactNode;
  tone: QuickActionTone;
};

const toneClasses: Record<
  QuickActionTone,
  {
    background: string;
    icon: string;
    glow: string;
    text: string;
  }
> = {
  blue: {
    background:
      "from-blue-500/15 via-indigo-500/10 to-transparent",
    icon:
      "from-blue-500 to-indigo-600 shadow-blue-500/25",
    glow: "bg-blue-500/20",
    text: "text-blue-700",
  },
  green: {
    background:
      "from-emerald-500/15 via-green-500/10 to-transparent",
    icon:
      "from-emerald-500 to-green-600 shadow-emerald-500/25",
    glow: "bg-emerald-500/20",
    text: "text-emerald-700",
  },
  orange: {
    background:
      "from-orange-500/15 via-amber-500/10 to-transparent",
    icon:
      "from-orange-500 to-amber-500 shadow-orange-500/25",
    glow: "bg-orange-500/20",
    text: "text-orange-700",
  },
  purple: {
    background:
      "from-violet-500/15 via-purple-500/10 to-transparent",
    icon:
      "from-violet-500 to-purple-600 shadow-violet-500/25",
    glow: "bg-violet-500/20",
    text: "text-violet-700",
  },
  cyan: {
    background:
      "from-cyan-500/15 via-sky-500/10 to-transparent",
    icon:
      "from-cyan-500 to-sky-600 shadow-cyan-500/25",
    glow: "bg-cyan-500/20",
    text: "text-cyan-700",
  },
  rose: {
    background:
      "from-rose-500/15 via-pink-500/10 to-transparent",
    icon:
      "from-rose-500 to-pink-600 shadow-rose-500/25",
    glow: "bg-rose-500/20",
    text: "text-rose-700",
  },
};

const QuickActions = () => {
  const navigate = useNavigate();

  const actions: QuickActionItem[] = [
    {
      title: "Manage Employees",
      description:
        "View employee records, roles, and workforce details.",
      path: "/employees",
      icon: <GroupsRounded />,
      tone: "blue",
    },
    {
      title: "Add Employee",
      description:
        "Create a new employee profile and assign access.",
      path: "/employees",
      icon: <PersonAddAlt1Rounded />,
      tone: "green",
    },
    {
      title: "Attendance",
      description:
        "Review check-ins, absences, late entries, and work hours.",
      path: "/attendance",
      icon: <CalendarMonthRounded />,
      tone: "cyan",
    },
    {
      title: "Leave Requests",
      description:
        "Review pending requests and employee leave history.",
      path: "/leaves",
      icon: <TaskAltRounded />,
      tone: "orange",
    },
    {
      title: "Productivity",
      description:
        "Track assignments, completion rates, and performance.",
      path: "/productivity",
      icon: <TrendingUpRounded />,
      tone: "purple",
    },
    {
      title: "View Reports",
      description:
        "Open attendance, leave, and productivity analytics.",
      path: "/reports",
      icon: <AssessmentRounded />,
      tone: "rose",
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
        delay: 0.42,
        ease: "easeOut",
      }}
      className="relative overflow-hidden rounded-[26px] border border-white/70 bg-white/75 p-5 shadow-[0_18px_48px_rgba(15,23,42,0.09)] backdrop-blur-2xl sm:p-6"
    >
      <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-blue-500/10 blur-[80px]" />

      <div className="pointer-events-none absolute -bottom-24 left-12 h-48 w-48 rounded-full bg-violet-500/10 blur-[70px]" />

      <div className="relative z-10">
        <div>
          <h2 className="text-lg font-bold tracking-[-0.025em] text-slate-900">
            Quick Actions
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Access commonly used HR and workforce management
            tools.
          </p>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {actions.map((action, index) => {
            const styles =
              toneClasses[action.tone];

            return (
              <motion.button
                key={action.title}
                type="button"
                onClick={() =>
                  navigate(action.path)
                }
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
                  delay:
                    0.5 + index * 0.07,
                  ease: "easeOut",
                }}
                whileHover={{
                  y: -6,
                  scale: 1.01,
                }}
                whileTap={{
                  scale: 0.97,
                }}
                className="group relative overflow-hidden rounded-2xl border border-slate-200/70 bg-white/80 p-4 text-left shadow-[0_10px_30px_rgba(15,23,42,0.06)] backdrop-blur-xl transition-colors hover:border-white"
              >
                <div
                  className={`pointer-events-none absolute inset-0 bg-gradient-to-br opacity-70 ${styles.background}`}
                />

                <motion.div
                  className={`pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full blur-3xl ${styles.glow}`}
                  animate={{
                    scale: [1, 1.12, 1],
                    opacity: [0.4, 0.7, 0.4],
                  }}
                  transition={{
                    duration: 4,
                    repeat: Infinity,
                    delay: index * 0.2,
                    ease: "easeInOut",
                  }}
                />

                <div className="relative z-10 flex items-start gap-4">
                  <motion.div
                    whileHover={{
                      rotate: -6,
                      scale: 1.1,
                    }}
                    transition={{
                      type: "spring",
                      stiffness: 300,
                      damping: 16,
                    }}
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-lg ${styles.icon} [&_svg]:text-[24px]`}
                  >
                    {action.icon}
                  </motion.div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="text-sm font-bold text-slate-800">
                        {action.title}
                      </h3>

                      <span
                        className={`text-lg font-semibold transition-transform duration-200 group-hover:translate-x-1 ${styles.text}`}
                      >
                        →
                      </span>
                    </div>

                    <p className="mt-2 text-xs leading-5 text-slate-500">
                      {action.description}
                    </p>
                  </div>
                </div>

                <div className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 rotate-12 bg-gradient-to-r from-transparent via-white/65 to-transparent opacity-0 transition-all duration-700 group-hover:left-[120%] group-hover:opacity-100" />
              </motion.button>
            );
          })}
        </div>
      </div>
    </motion.article>
  );
};

export default QuickActions;