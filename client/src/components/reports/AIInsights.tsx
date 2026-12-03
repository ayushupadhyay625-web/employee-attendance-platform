
import {
  Activity,
  ArrowRight,
  BadgeAlert,
  BrainCircuit,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from "lucide-react";

import type {
  ReportsSummary,
  TopEmployee,
} from "./reportTypes";

type AIInsightsProps = {
  summary: ReportsSummary;
  topEmployees: TopEmployee[];
};

type InsightItem = {
  title: string;
  text: string;
  icon: typeof ShieldCheck;
  badge: string;
  iconStyle: string;
  badgeStyle: string;
  borderStyle: string;
};

const AIInsights = ({
  summary,
  topEmployees,
}: AIInsightsProps) => {
  const topDepartment =
    topEmployees[0]?.department?.trim() ||
    "Not available";

  const attentionCount = Math.max(
    0,
    Math.round(
      (100 -
        Number(
          summary.productivityScore || 0
        )) / 10
    )
  );

  const items: InsightItem[] = [
    {
      title: "Attendance Performance",
      text: `Overall attendance currently stands at ${Number(
        summary.attendanceRate || 0
      ).toFixed(1)}%.`,
      icon: ShieldCheck,
      badge: "Healthy",
      iconStyle: "bg-violet-100 text-violet-700",
      badgeStyle:
        "border-violet-200 bg-violet-50 text-violet-700",
      borderStyle: "hover:border-violet-200",
    },
    {
      title: "Productivity Overview",
      text: `Average employee productivity is ${Number(
        summary.productivityScore || 0
      ).toFixed(1)}%.`,
      icon: TrendingUp,
      badge: "Improving",
      iconStyle: "bg-indigo-100 text-indigo-700",
      badgeStyle:
        "border-indigo-200 bg-indigo-50 text-indigo-700",
      borderStyle: "hover:border-indigo-200",
    },
    {
      title: "Review Recommended",
      text:
        attentionCount > 0
          ? `${attentionCount} employee${
              attentionCount === 1 ? "" : "s"
            } may require a performance review.`
          : "No urgent employee performance review is required.",
      icon: BadgeAlert,
      badge:
        attentionCount > 0 ? "Review" : "Stable",
      iconStyle:
        attentionCount > 0
          ? "bg-rose-100 text-rose-700"
          : "bg-emerald-100 text-emerald-700",
      badgeStyle:
        attentionCount > 0
          ? "border-rose-200 bg-rose-50 text-rose-700"
          : "border-emerald-200 bg-emerald-50 text-emerald-700",
      borderStyle:
        attentionCount > 0
          ? "hover:border-rose-200"
          : "hover:border-emerald-200",
    },
    {
      title: "Leading Department",
      text: `${topDepartment} currently has the strongest employee performance.`,
      icon: Activity,
      badge: "Top Team",
      iconStyle: "bg-blue-100 text-blue-700",
      badgeStyle:
        "border-blue-200 bg-blue-50 text-blue-700",
      borderStyle: "hover:border-blue-200",
    },
  ];

  return (
    <aside className="premium-card relative overflow-hidden rounded-[24px] border border-white/80 bg-white p-5 shadow-[0_16px_40px_rgba(66,78,124,0.10)]">
      <div className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-violet-100/60 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-16 -left-12 h-40 w-40 rounded-full bg-indigo-100/50 blur-3xl" />

      <div className="premium-card-content relative z-10">
        <div className="mb-5 flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="relative grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-200">
              <BrainCircuit size={20} />

              <span className="absolute -right-1 -top-1 grid h-4 w-4 place-items-center rounded-full bg-white shadow">
                <Sparkles
                  size={10}
                  className="text-violet-600"
                />
              </span>
            </div>

            <div>
              <h2 className="font-bold text-[#10194d]">
                AI Insights
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Smart analysis based on report data
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1 rounded-full border border-violet-200 bg-violet-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-violet-700">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-violet-600" />
            Beta
          </span>
        </div>

        <div className="space-y-3">
          {items.map(
            ({
              title,
              text,
              icon: Icon,
              badge,
              iconStyle,
              badgeStyle,
              borderStyle,
            }) => (
              <article
                key={title}
                className={`group rounded-2xl border border-slate-100 bg-gradient-to-br from-white to-slate-50/80 p-3.5 transition-all duration-300 hover:-translate-y-1 hover:bg-white hover:shadow-[0_12px_28px_rgba(71,85,105,0.12)] ${borderStyle}`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl transition duration-300 group-hover:scale-105 ${iconStyle}`}
                  >
                    <Icon size={18} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <p className="text-xs font-bold text-[#10194d]">
                        {title}
                      </p>

                      <span
                        className={`rounded-full border px-2 py-0.5 text-[9px] font-bold ${badgeStyle}`}
                      >
                        {badge}
                      </span>
                    </div>

                    <p className="mt-1.5 text-[11px] leading-5 text-slate-500">
                      {text}
                    </p>
                  </div>
                </div>
              </article>
            )
          )}
        </div>

        <div className="mt-4 rounded-2xl border border-violet-100 bg-gradient-to-r from-violet-50 to-indigo-50 p-3">
          <div className="flex items-start gap-3">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white text-violet-600 shadow-sm">
              <Sparkles size={16} />
            </div>

            <div>
              <p className="text-xs font-bold text-[#10194d]">
                AI Recommendation
              </p>

              <p className="mt-1 text-[11px] leading-5 text-slate-500">
                Focus on employees with lower productivity while
                maintaining attendance consistency across departments.
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          className="group mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-3 text-xs font-semibold text-white shadow-lg shadow-violet-200 transition duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-violet-200/80"
        >
          View Full AI Report
          <ArrowRight
            size={15}
            className="transition-transform duration-300 group-hover:translate-x-1"
          />
        </button>
      </div>
    </aside>
  );
};

export default AIInsights;
