import type { ReactNode } from "react";
import { motion } from "framer-motion";

type LeaveStatTone =
  | "blue"
  | "amber"
  | "green"
  | "rose"
  | "purple";

type LeaveStatCardProps = {
  title: string;
  value: number;
  note: string;
  icon: ReactNode;
  tone?: LeaveStatTone;
  index?: number;
};

const toneStyles: Record<
  LeaveStatTone,
  {
    icon: string;
    glow: string;
    badge: string;
  }
> = {
  blue: {
    icon: "bg-blue-50 text-blue-600 ring-blue-100",
    glow: "bg-blue-400/15",
    badge: "bg-blue-50 text-blue-700",
  },

  amber: {
    icon: "bg-amber-50 text-amber-600 ring-amber-100",
    glow: "bg-amber-400/15",
    badge: "bg-amber-50 text-amber-700",
  },

  green: {
    icon: "bg-emerald-50 text-emerald-600 ring-emerald-100",
    glow: "bg-emerald-400/15",
    badge: "bg-emerald-50 text-emerald-700",
  },

  rose: {
    icon: "bg-rose-50 text-rose-600 ring-rose-100",
    glow: "bg-rose-400/15",
    badge: "bg-rose-50 text-rose-700",
  },

  purple: {
    icon: "bg-violet-50 text-violet-600 ring-violet-100",
    glow: "bg-violet-400/15",
    badge: "bg-violet-50 text-violet-700",
  },
};

const AnimatedValue = ({
  value,
}: {
  value: number;
}) => {
  return (
    <motion.span
      key={value}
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
      }}
    >
      {value.toLocaleString()}
    </motion.span>
  );
};

const LeaveStatCard = ({
  title,
  value,
  note,
  icon,
  tone = "blue",
  index = 0,
}: LeaveStatCardProps) => {
  const styles = toneStyles[tone];

  return (
    <motion.article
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
        delay: index * 0.06,
      }}
      whileHover={{
        y: -5,
      }}
      className="group relative overflow-hidden rounded-[24px] border border-white/70 bg-white/85 p-5 shadow-[0_16px_45px_rgba(15,23,42,0.07)] backdrop-blur-2xl"
    >
      <div
        className={`pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full blur-[45px] ${styles.glow}`}
      />

      <div className="relative z-10">
        <div className="flex items-start justify-between gap-4">
          <div
            className={`flex h-12 w-12 items-center justify-center rounded-2xl ring-1 transition-transform duration-300 group-hover:scale-105 ${styles.icon}`}
          >
            {icon}
          </div>

          <span
            className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] ${styles.badge}`}
          >
            Live
          </span>
        </div>

        <div className="mt-6">
          <p className="text-sm font-semibold text-slate-500">
            {title}
          </p>

          <h3 className="mt-2 text-3xl font-bold tracking-[-0.04em] text-slate-900">
            <AnimatedValue value={value} />
          </h3>

          <p className="mt-2 text-xs leading-5 text-slate-500">
            {note}
          </p>
        </div>
      </div>

      <div className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 rotate-12 bg-gradient-to-r from-transparent via-white/70 to-transparent opacity-0 transition-all duration-700 group-hover:left-[120%] group-hover:opacity-100" />
    </motion.article>
  );
};

export default LeaveStatCard;