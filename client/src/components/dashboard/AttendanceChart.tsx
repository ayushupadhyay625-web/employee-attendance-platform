import { motion } from "framer-motion";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import ChartTooltip from "./ChartTooltip";

export interface AttendanceTrendItem {
  date: string;
  day: string;
  present: number;
  absent: number;
  late: number;
  halfDay: number;
}

type AttendanceChartProps = {
  data: AttendanceTrendItem[];
};

const AttendanceChart = ({
  data,
}: AttendanceChartProps) => {
  return (
    <motion.div
      initial={{
        opacity: 0,
        y: 18,
      }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration: 0.5,
        delay: 0.2,
        ease: "easeOut",
      }}
      className="h-[350px] w-full"
    >
      <ResponsiveContainer
        width="100%"
        height="100%"
      >
        <BarChart
          data={data}
          barGap={8}
          barCategoryGap="26%"
          margin={{
            top: 20,
            right: 10,
            left: -12,
            bottom: 4,
          }}
        >
          <defs>
            <linearGradient
              id="presentBarGradient"
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop
                offset="0%"
                stopColor="#34d399"
              />
              <stop
                offset="55%"
                stopColor="#10b981"
              />
              <stop
                offset="100%"
                stopColor="#059669"
              />
            </linearGradient>

            <linearGradient
              id="absentBarGradient"
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop
                offset="0%"
                stopColor="#fb7185"
              />
              <stop
                offset="55%"
                stopColor="#f43f5e"
              />
              <stop
                offset="100%"
                stopColor="#e11d48"
              />
            </linearGradient>

            <linearGradient
              id="lateBarGradient"
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop
                offset="0%"
                stopColor="#fbbf24"
              />
              <stop
                offset="55%"
                stopColor="#f59e0b"
              />
              <stop
                offset="100%"
                stopColor="#d97706"
              />
            </linearGradient>

            <linearGradient
              id="halfDayBarGradient"
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop
                offset="0%"
                stopColor="#a78bfa"
              />
              <stop
                offset="55%"
                stopColor="#8b5cf6"
              />
              <stop
                offset="100%"
                stopColor="#7c3aed"
              />
            </linearGradient>

            <filter
              id="attendanceBarGlow"
              x="-30%"
              y="-30%"
              width="160%"
              height="180%"
            >
              <feDropShadow
                dx="0"
                dy="7"
                stdDeviation="6"
                floodColor="#6366f1"
                floodOpacity="0.14"
              />
            </filter>
          </defs>

          <CartesianGrid
            vertical={false}
            stroke="#e8ecf4"
            strokeDasharray="4 6"
          />

          <XAxis
            dataKey="day"
            axisLine={false}
            tickLine={false}
            tick={{
              fill: "#64748b",
              fontSize: 12,
              fontWeight: 600,
            }}
            dy={10}
          />

          <YAxis
            allowDecimals={false}
            axisLine={false}
            tickLine={false}
            tick={{
              fill: "#94a3b8",
              fontSize: 11,
              fontWeight: 500,
            }}
            width={45}
          />

          <Tooltip
            cursor={{
              fill: "rgba(99, 102, 241, 0.05)",
              radius: 12,
            }}
            content={
              <ChartTooltip title="Attendance Summary" />
            }
          />

          <Legend
            verticalAlign="top"
            align="right"
            iconType="circle"
            iconSize={8}
            wrapperStyle={{
              paddingBottom: "18px",
              fontSize: "12px",
              fontWeight: 600,
              color: "#64748b",
            }}
          />

          <Bar
            dataKey="present"
            name="Present"
            fill="url(#presentBarGradient)"
            radius={[10, 10, 3, 3]}
            maxBarSize={32}
            animationBegin={100}
            animationDuration={1100}
            animationEasing="ease-out"
            style={{
              filter:
                "url(#attendanceBarGlow)",
            }}
          />

          <Bar
            dataKey="absent"
            name="Absent"
            fill="url(#absentBarGradient)"
            radius={[10, 10, 3, 3]}
            maxBarSize={32}
            animationBegin={200}
            animationDuration={1100}
            animationEasing="ease-out"
            style={{
              filter:
                "url(#attendanceBarGlow)",
            }}
          />

          <Bar
            dataKey="late"
            name="Late"
            fill="url(#lateBarGradient)"
            radius={[10, 10, 3, 3]}
            maxBarSize={32}
            animationBegin={300}
            animationDuration={1100}
            animationEasing="ease-out"
            style={{
              filter:
                "url(#attendanceBarGlow)",
            }}
          />

          <Bar
            dataKey="halfDay"
            name="Half Day"
            fill="url(#halfDayBarGradient)"
            radius={[10, 10, 3, 3]}
            maxBarSize={32}
            animationBegin={400}
            animationDuration={1100}
            animationEasing="ease-out"
            style={{
              filter:
                "url(#attendanceBarGlow)",
            }}
          />
        </BarChart>
      </ResponsiveContainer>
    </motion.div>
  );
};

export default AttendanceChart;