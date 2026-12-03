import type { ReactNode } from "react";
import { motion } from "framer-motion";

type ReportsTone =
  | "blue"
  | "green"
  | "orange"
  | "purple"
  | "rose";

type ReportsStatCardProps = {
  title: string;
  value: number | string;
  note: string;
  icon: ReactNode;
  tone?: ReportsTone;
  index?: number;
};

const toneStyles: Record<
  ReportsTone,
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

  green: {
    icon: "bg-emerald-50 text-emerald-600 ring-emerald-100",
    glow: "bg-emerald-400/15",
    badge: "bg-emerald-50 text-emerald-700",
  },

  orange: {
    icon: "bg-amber-50 text-amber-600 ring-amber-100",
    glow: "bg-amber-400/15",
    badge: "bg-amber-50 text-amber-700",
  },

  purple: {
    icon: "bg-violet-50 text-violet-600 ring-violet-100",
    glow: "bg-violet-400/15",
    badge: "bg-violet-50 text-violet-700",
  },

  rose: {
    icon: "bg-rose-50 text-rose-600 ring-rose-100",
    glow: "bg-rose-400/15",
    badge: "bg-rose-50 text-rose-700",
  },
};

const ReportsStatCard = ({
  title,
  value,
  note,
  icon,
  tone = "blue",
  index = 0,
}: ReportsStatCardProps) => {
  const style = toneStyles[tone];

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
        duration: 0.4,
        delay: index * 0.06,
      }}
      whileHover={{
        y: -5,
      }}
      className="group relative overflow-hidden rounded-[24px] border border-white/70 bg-white/85 p-5 shadow-[0_18px_45px_rgba(15,23,42,0.07)] backdrop-blur-2xl"
    >
      <div
        className={`pointer-events-none absolute -right-12 -top-12 h-28 w-28 rounded-full blur-[45px] ${style.glow}`}
      />

      <div className="relative z-10">
        <div className="flex items-start justify-between">
          <div
            className={`flex h-12 w-12 items-center justify-center rounded-2xl ring-1 transition group-hover:scale-105 ${style.icon}`}
          >
            {icon}
          </div>

          <span
            className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] ${style.badge}`}
          >
            Live
          </span>
        </div>

        <div className="mt-6">
          <p className="text-sm font-semibold text-slate-500">
            {title}
          </p>

          <h3 className="mt-2 text-3xl font-bold tracking-[-0.04em] text-slate-900">
            {value}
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

export default ReportsStatCard;