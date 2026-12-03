import type { ReactNode } from "react";
import { motion } from "framer-motion";

import AnimatedCounter from "../common/AnimatedCounter";

type DashboardStatCardProps = {
  title: string;
  value: number;
  icon: ReactNode;
  tone:
    | "blue"
    | "green"
    | "orange"
    | "purple"
    | "cyan";
  note: string;
  delta: string;
  deltaLabel: string;
  suffix?: string;
  prefix?: string;
  decimals?: number;
  index?: number;
};

const toneClasses = {
  blue: {
    background:
      "from-blue-500/15 via-indigo-500/10 to-transparent",
    icon:
      "from-blue-500 to-indigo-600 shadow-blue-500/25",
    text: "text-blue-600",
    badge: "bg-blue-500/10 text-blue-600",
    glow: "bg-blue-500/20",
    line: "#3b82f6",
  },
  green: {
    background:
      "from-emerald-500/15 via-green-500/10 to-transparent",
    icon:
      "from-emerald-500 to-green-600 shadow-emerald-500/25",
    text: "text-emerald-600",
    badge:
      "bg-emerald-500/10 text-emerald-600",
    glow: "bg-emerald-500/20",
    line: "#10b981",
  },
  orange: {
    background:
      "from-orange-500/15 via-amber-500/10 to-transparent",
    icon:
      "from-orange-500 to-amber-500 shadow-orange-500/25",
    text: "text-orange-600",
    badge:
      "bg-orange-500/10 text-orange-600",
    glow: "bg-orange-500/20",
    line: "#f97316",
  },
  purple: {
    background:
      "from-violet-500/15 via-purple-500/10 to-transparent",
    icon:
      "from-violet-500 to-purple-600 shadow-violet-500/25",
    text: "text-violet-600",
    badge:
      "bg-violet-500/10 text-violet-600",
    glow: "bg-violet-500/20",
    line: "#8b5cf6",
  },
  cyan: {
    background:
      "from-cyan-500/15 via-sky-500/10 to-transparent",
    icon:
      "from-cyan-500 to-sky-600 shadow-cyan-500/25",
    text: "text-cyan-600",
    badge:
      "bg-cyan-500/10 text-cyan-600",
    glow: "bg-cyan-500/20",
    line: "#06b6d4",
  },
};

const DashboardStatCard = ({
  title,
  value,
  icon,
  tone,
  note,
  delta,
  deltaLabel,
  suffix = "",
  prefix = "",
  decimals = 0,
  index = 0,
}: DashboardStatCardProps) => {
  const styles = toneClasses[tone];

  return (
    <motion.article
      initial={{
        opacity: 0,
        y: 24,
        scale: 0.97,
      }}
      animate={{
        opacity: 1,
        y: 0,
        scale: 1,
      }}
      transition={{
        duration: 0.45,
        delay: index * 0.08,
        ease: "easeOut",
      }}
      whileHover={{
        y: -8,
        scale: 1.015,
      }}
      className="group relative min-h-[245px] overflow-hidden rounded-[24px] border border-white/70 bg-white/75 p-5 shadow-[0_18px_45px_rgba(15,23,42,0.08)] backdrop-blur-2xl"
    >
      <div
        className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${styles.background}`}
      />

      <motion.div
        className={`pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full blur-3xl ${styles.glow}`}
        animate={{
          scale: [1, 1.15, 1],
          opacity: [0.45, 0.7, 0.45],
        }}
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />

      <div className="relative z-10 flex items-start justify-between">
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
          className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-lg ${styles.icon} [&_svg]:text-[28px]`}
        >
          {icon}
        </motion.div>

        <span
          className={`rounded-full px-3 py-1 text-[11px] font-semibold ${styles.badge}`}
        >
          ↑ {delta}
        </span>
      </div>

      <div className="relative z-10 mt-5">
        <p className="text-sm font-medium text-slate-500">
          {title}
        </p>

        <div className="mt-2 text-[34px] font-bold tracking-[-0.045em] text-slate-900">
          <AnimatedCounter
            value={value}
            prefix={prefix}
            suffix={suffix}
            decimals={decimals}
            duration={1.6}
          />
        </div>

        <p
          className={`mt-2 text-xs font-medium ${styles.text}`}
        >
          {note}
        </p>
      </div>

      <svg
        className="absolute bottom-10 left-4 h-12 w-[calc(100%-2rem)] opacity-80 transition-transform duration-300 group-hover:-translate-y-1 group-hover:scale-[1.03]"
        viewBox="0 0 240 48"
        aria-hidden="true"
      >
        <defs>
          <linearGradient
            id={`line-gradient-${tone}`}
            x1="0"
            y1="0"
            x2="1"
            y2="0"
          >
            <stop
              offset="0%"
              stopColor={styles.line}
              stopOpacity="0.15"
            />
            <stop
              offset="50%"
              stopColor={styles.line}
              stopOpacity="0.9"
            />
            <stop
              offset="100%"
              stopColor={styles.line}
              stopOpacity="0.25"
            />
          </linearGradient>
        </defs>

        <motion.path
          d="M2 34 C18 27, 31 36, 48 26 S77 32, 94 20 S122 29, 139 17 S169 25, 186 18 S214 22, 238 10"
          fill="none"
          stroke={`url(#line-gradient-${tone})`}
          strokeWidth="2.5"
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
            ease: "easeInOut",
          }}
        />
      </svg>

      <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between">
        <span className="text-[11px] text-slate-400">
          {deltaLabel}
        </span>

        <span
          className={`h-2 w-2 rounded-full ${styles.glow}`}
        />
      </div>

      <div className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 rotate-12 bg-gradient-to-r from-transparent via-white/60 to-transparent opacity-0 transition-all duration-700 group-hover:left-[120%] group-hover:opacity-100" />
    </motion.article>
  );
};

export default DashboardStatCard;