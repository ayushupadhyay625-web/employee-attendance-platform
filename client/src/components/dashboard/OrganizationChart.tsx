import { motion } from "framer-motion";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import ChartTooltip from "./ChartTooltip";

export interface OrganizationChartItem {
  name: string;
  value: number;
}

type OrganizationChartProps = {
  data: OrganizationChartItem[];
};

const chartColors = [
  {
    start: "#60a5fa",
    middle: "#3b82f6",
    end: "#2563eb",
    glow: "#3b82f6",
  },
  {
    start: "#4ade80",
    middle: "#22c55e",
    end: "#16a34a",
    glow: "#22c55e",
  },
  {
    start: "#fb923c",
    middle: "#f97316",
    end: "#ea580c",
    glow: "#f97316",
  },
  {
    start: "#a78bfa",
    middle: "#8b5cf6",
    end: "#7c3aed",
    glow: "#8b5cf6",
  },
  {
    start: "#22d3ee",
    middle: "#06b6d4",
    end: "#0891b2",
    glow: "#06b6d4",
  },
];

const OrganizationChart = ({
  data,
}: OrganizationChartProps) => {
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
        delay: 0.28,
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
          barCategoryGap="28%"
          margin={{
            top: 24,
            right: 12,
            left: -10,
            bottom: 10,
          }}
        >
          <defs>
            {chartColors.map((color, index) => (
              <linearGradient
                key={`organization-gradient-${index}`}
                id={`organization-gradient-${index}`}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="0%"
                  stopColor={color.start}
                />

                <stop
                  offset="55%"
                  stopColor={color.middle}
                />

                <stop
                  offset="100%"
                  stopColor={color.end}
                />
              </linearGradient>
            ))}

            {chartColors.map((color, index) => (
              <filter
                key={`organization-glow-${index}`}
                id={`organization-glow-${index}`}
                x="-40%"
                y="-40%"
                width="180%"
                height="200%"
              >
                <feDropShadow
                  dx="0"
                  dy="8"
                  stdDeviation="7"
                  floodColor={color.glow}
                  floodOpacity="0.18"
                />
              </filter>
            ))}
          </defs>

          <CartesianGrid
            vertical={false}
            stroke="#e8ecf4"
            strokeDasharray="4 6"
          />

          <XAxis
            dataKey="name"
            axisLine={false}
            tickLine={false}
            interval={0}
            tick={{
              fill: "#64748b",
              fontSize: 11,
              fontWeight: 600,
            }}
            dy={12}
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
              <ChartTooltip title="Organization Analytics" />
            }
          />

          <Bar
            dataKey="value"
            name="Value"
            radius={[12, 12, 4, 4]}
            maxBarSize={48}
            animationBegin={150}
            animationDuration={1200}
            animationEasing="ease-out"
          >
            {data.map((_, index) => {
              const colorIndex =
                index % chartColors.length;

              return (
                <Cell
                  key={`organization-cell-${index}`}
                  fill={`url(#organization-gradient-${colorIndex})`}
                  style={{
                    filter: `url(#organization-glow-${colorIndex})`,
                    cursor: "pointer",
                    transition:
                      "opacity 0.2s ease, transform 0.2s ease",
                  }}
                />
              );
            })}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </motion.div>
  );
};

export default OrganizationChart;