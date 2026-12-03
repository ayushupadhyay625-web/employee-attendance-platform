import type { ReactNode } from "react";

import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Download } from "lucide-react";
import type { AttendanceTrendItem } from "../../pages/Reports";

type AttendanceChartProps = {
  data: AttendanceTrendItem[];
  loading: boolean;
  onExport: () => void;
};

const formatDate = (value: ReactNode): string => {
  if (value === null || value === undefined) {
    return "";
  }

  const textValue = String(value);
  const date = new Date(textValue);

  return Number.isNaN(date.getTime())
    ? textValue
    : date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
      });
};

const AttendanceChart = ({
  data,
  loading,
  onExport,
}: AttendanceChartProps) => {
  return (
    <section className="premium-card rounded-[24px] border border-white/80 bg-white p-5 shadow-[0_16px_40px_rgba(66,78,124,0.10)]">
      <div className="premium-card-content">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h2 className="font-bold text-[#10194d]">
              Attendance Trend
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Present, absent and late employees
            </p>
          </div>

          <button
            type="button"
            onClick={onExport}
            disabled={data.length === 0}
            className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Export
            <Download size={14} />
          </button>
        </div>

        <div className="h-[320px]">
          {loading ? (
            <div className="grid h-full place-items-center text-sm text-slate-400">
              Loading attendance data...
            </div>
          ) : data.length === 0 ? (
            <div className="grid h-full place-items-center text-sm text-slate-400">
              No attendance data available.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={data}
                margin={{
                  top: 10,
                  right: 8,
                  left: -18,
                  bottom: 0,
                }}
              >
                <defs>
                  <linearGradient
                    id="presentFill"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="0%"
                      stopColor="#22c55e"
                      stopOpacity={0.28}
                    />

                    <stop
                      offset="100%"
                      stopColor="#22c55e"
                      stopOpacity={0.02}
                    />
                  </linearGradient>

                  <linearGradient
                    id="absentFill"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="0%"
                      stopColor="#fb7185"
                      stopOpacity={0.16}
                    />

                    <stop
                      offset="100%"
                      stopColor="#fb7185"
                      stopOpacity={0.01}
                    />
                  </linearGradient>

                  <linearGradient
                    id="lateFill"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="0%"
                      stopColor="#f97316"
                      stopOpacity={0.16}
                    />

                    <stop
                      offset="100%"
                      stopColor="#f97316"
                      stopOpacity={0.01}
                    />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  stroke="#e8ebf4"
                  strokeDasharray="4 4"
                  vertical={false}
                />

                <XAxis
                  dataKey="date"
                  tickFormatter={(value) => formatDate(value)}
                  tick={{
                    fontSize: 11,
                    fill: "#7b849f",
                  }}
                  axisLine={false}
                  tickLine={false}
                  minTickGap={20}
                />

                <YAxis
                  tick={{
                    fontSize: 11,
                    fill: "#7b849f",
                  }}
                  axisLine={false}
                  tickLine={false}
                />

                <Tooltip
                  labelFormatter={(label) => formatDate(label)}
                  contentStyle={{
                    borderRadius: 14,
                    border: "1px solid #edf0f7",
                    backgroundColor: "rgba(255,255,255,0.96)",
                    boxShadow: "0 12px 30px rgba(71,85,105,0.14)",
                  }}
                  labelStyle={{
                    color: "#10194d",
                    fontWeight: 700,
                    marginBottom: 6,
                  }}
                  itemStyle={{
                    fontSize: 12,
                    fontWeight: 600,
                  }}
                  cursor={{
                    stroke: "#c4b5fd",
                    strokeWidth: 1,
                    strokeDasharray: "4 4",
                  }}
                />

                <Legend
                  iconType="circle"
                  wrapperStyle={{
                    fontSize: 12,
                    paddingTop: 10,
                  }}
                />

                <Area
                  type="monotone"
                  dataKey="present"
                  name="Present"
                  stroke="#16a34a"
                  strokeWidth={2.8}
                  fill="url(#presentFill)"
                  activeDot={{
                    r: 6,
                    strokeWidth: 3,
                    stroke: "#ffffff",
                    fill: "#16a34a",
                  }}
                  animationDuration={1000}
                />

                <Area
                  type="monotone"
                  dataKey="absent"
                  name="Absent"
                  stroke="#fb7185"
                  strokeWidth={2.2}
                  fill="url(#absentFill)"
                  activeDot={{
                    r: 6,
                    strokeWidth: 3,
                    stroke: "#ffffff",
                    fill: "#fb7185",
                  }}
                  animationDuration={1100}
                />

                <Area
                  type="monotone"
                  dataKey="late"
                  name="Late"
                  stroke="#f97316"
                  strokeWidth={2.2}
                  fill="url(#lateFill)"
                  activeDot={{
                    r: 6,
                    strokeWidth: 3,
                    stroke: "#ffffff",
                    fill: "#f97316",
                  }}
                  animationDuration={1200}
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </section>
  );
};

export default AttendanceChart;