import { motion } from "framer-motion";
import type { ReactNode } from "react";

import AnimatedCounter from "../common/AnimatedCounter";

type AttendanceStatTone =
  | "blue"
  | "green"
  | "orange"
  | "purple"
  | "rose"
  | "cyan";

type AttendanceStatCardProps = {
  title: string;
  value: number;
  note: string;
  icon: ReactNode;
  tone?: AttendanceStatTone;
  suffix?: string;
  prefix?: string;
  decimals?: number;
  index?: number;
};

const toneStyles: Record<
  AttendanceStatTone,
  {
    icon: string;
    glow: string;
    line: string;
    badge: string;
  }
> = {
  blue: {
    icon: "from-blue-500 to-indigo-600 shadow-blue-500/25",
    glow: "bg-blue-500/18",
    line: "stroke-blue-500",
    badge: "bg-blue-500/10 text-blue-700",
  },
  green: {
    icon: "from-emerald-500 to-green-600 shadow-emerald-500/25",
    glow: "bg-emerald-500/18",
    line: "stroke-emerald-500",
    badge: "bg-emerald-500/10 text-emerald-700",
  },
  orange: {
    icon: "from-orange-500 to-amber-500 shadow-orange-500/25",
    glow: "bg-orange-500/18",
    line: "stroke-orange-500",
    badge: "bg-orange-500/10 text-orange-700",
  },
  purple: {
    icon: "from-violet-500 to-purple-600 shadow-violet-500/25",
    glow: "bg-violet-500/18",
    line: "stroke-violet-500",
    badge: "bg-violet-500/10 text-violet-700",
  },
  rose: {
    icon: "from-rose-500 to-pink-600 shadow-rose-500/25",
    glow: "bg-rose-500/18",
    line: "stroke-rose-500",
    badge: "bg-rose-500/10 text-rose-700",
  },
  cyan: {
    icon: "from-cyan-500 to-sky-600 shadow-cyan-500/25",
    glow: "bg-cyan-500/18",
    line: "stroke-cyan-500",
    badge: "bg-cyan-500/10 text-cyan-700",
  },
};

const AttendanceStatCard = ({
  title,
  value,
  note,
  icon,
  tone = "blue",
  suffix = "",
  prefix = "",
  decimals = 0,
  index = 0,
}: AttendanceStatCardProps) => {
  const styles = toneStyles[tone];

  return (
    <motion.article
      initial={{
        opacity: 0,
        y: 20,
      }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration: 0.45,
        delay: 0.12 + index * 0.08,
        ease: "easeOut",
      }}
      whileHover={{
        y: -6,
        scale: 1.01,
      }}
      className="group relative min-h-[180px] overflow-hidden rounded-[24px] border border-white/70 bg-white/78 p-5 shadow-[0_16px_45px_rgba(15,23,42,0.08)] backdrop-blur-2xl"
    >
      <motion.div
        animate={{
          scale: [1, 1.12, 1],
          opacity: [0.35, 0.65, 0.35],
        }}
        transition={{
          duration: 4,
          repeat: Infinity,
          delay: index * 0.2,
          ease: "easeInOut",
        }}
        className={`pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full blur-[45px] ${styles.glow}`}
      />

      <div className="relative z-10 flex items-start justify-between gap-4">
        <motion.div
          whileHover={{
            rotate: -7,
            scale: 1.08,
          }}
          transition={{
            type: "spring",
            stiffness: 300,
            damping: 17,
          }}
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-lg ${styles.icon} [&_svg]:text-[24px]`}
        >
          {icon}
        </motion.div>

        <span
          className={`rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] ${styles.badge}`}
        >
          Live
        </span>
      </div>

      <div className="relative z-10 mt-5">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">
          {title}
        </p>

        <div className="mt-2 text-3xl font-bold tracking-[-0.035em] text-slate-900">
          <AnimatedCounter
            value={Number.isFinite(value) ? value : 0}
            duration={900}
            prefix={prefix}
            suffix={suffix}
            decimals={decimals}
          />
        </div>

        <p className="mt-2 text-xs leading-5 text-slate-500">
          {note}
        </p>
      </div>

      <svg
        viewBox="0 0 240 48"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-12 w-full opacity-55"
      >
        <motion.path
          d="M2 34 C20 26, 37 35, 54 26 S84 32, 103 21 S132 28, 151 18 S180 25, 199 17 S225 20, 238 10"
          fill="none"
          strokeWidth="2.4"
          strokeLinecap="round"
          initial={{
            pathLength: 0,
            opacity: 0,
          }}
          animate={{
            pathLength: 1,
            opacity: 1,
          }}
          transition={{
            duration: 1.2,
            delay: 0.35 + index * 0.08,
            ease: "easeOut",
          }}
          className={styles.line}
        />
      </svg>

      <div className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 rotate-12 bg-gradient-to-r from-transparent via-white/60 to-transparent opacity-0 transition-all duration-700 group-hover:left-[120%] group-hover:opacity-100" />
    </motion.article>
  );
};

export default AttendanceStatCard;