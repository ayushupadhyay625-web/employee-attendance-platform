import {
  AccessTimeRounded,
  CalendarMonthRounded,
  ErrorOutlineRounded,
  GroupsRounded,
  PersonAddAlt1Rounded,
  RefreshRounded,
  TrendingUpRounded,
} from "@mui/icons-material";
import { motion } from "framer-motion";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import api from "../api/axios";
import AIInsights from "../components/dashboard/AIInsights";
import AttendanceChart, {
  type AttendanceTrendItem,
} from "../components/dashboard/AttendanceChart";
import DashboardHeader from "../components/dashboard/DashboardHeader";
import DashboardStatCard from "../components/dashboard/DashboardStatCard";
import OrganizationChart, {
  type OrganizationChartItem,
} from "../components/dashboard/OrganizationChart";
import QuickActions from "../components/dashboard/QuickActions";
import RecentActivity, {
  type RecentActivityItem,
} from "../components/dashboard/RecentActivity";

import "./Dashboard.css";

interface DashboardData {
  employees: number;
  totalEmployees: number;
  presentToday: number;
  absentToday: number;
  pendingLeaves: number;
  approvedLeaves: number;
  averageProductivity: number;
  averageHours: number;
  totalWorkHours: number;
}

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

type StatCardTone =
  | "blue"
  | "green"
  | "orange"
  | "purple"
  | "cyan";

interface DashboardCard {
  title: string;
  value: number;
  suffix?: string;
  note: string;
  delta: string;
  deltaLabel: string;
  tone: StatCardTone;
  icon: React.ReactNode;
}

const initialDashboardData: DashboardData = {
  employees: 0,
  totalEmployees: 0,
  presentToday: 0,
  absentToday: 0,
  pendingLeaves: 0,
  approvedLeaves: 0,
  averageProductivity: 0,
  averageHours: 0,
  totalWorkHours: 0,
};

const normalizeNumber = (
  value: unknown,
): number => {
  const parsedValue = Number(value);

  return Number.isFinite(parsedValue)
    ? parsedValue
    : 0;
};

const normalizeAttendanceTrend = (
  data: AttendanceTrendItem[],
): AttendanceTrendItem[] =>
  data.map((item) => ({
    date: String(item.date ?? ""),
    day: String(
      item.day ||
        (item.date
          ? new Date(item.date).toLocaleDateString(
              undefined,
              {
                weekday: "short",
              },
            )
          : ""),
    ),
    present: normalizeNumber(item.present),
    absent: normalizeNumber(item.absent),
    late: normalizeNumber(item.late),
    halfDay: normalizeNumber(item.halfDay),
  }));

const Dashboard = () => {
  const [dashboard, setDashboard] =
    useState<DashboardData>(
      initialDashboardData,
    );

  const [attendanceTrend, setAttendanceTrend] =
    useState<AttendanceTrendItem[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [error, setError] =
    useState("");

  const fetchDashboard = useCallback(
    async (isRefresh = false) => {
      if (isRefresh && refreshing) {
        return;
      }

      try {
        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError("");

        const [
          dashboardResponse,
          attendanceResponse,
        ] = await Promise.all([
          api.get<ApiResponse<DashboardData>>(
            "/reports/dashboard",
          ),

          api.get<
            ApiResponse<AttendanceTrendItem[]>
          >("/reports/attendance"),
        ]);

        const dashboardData =
          dashboardResponse.data.data ??
          initialDashboardData;

        setDashboard({
          employees: normalizeNumber(
            dashboardData.employees ??
              dashboardData.totalEmployees,
          ),

          totalEmployees: normalizeNumber(
            dashboardData.totalEmployees ??
              dashboardData.employees,
          ),

          presentToday: normalizeNumber(
            dashboardData.presentToday,
          ),

          absentToday: normalizeNumber(
            dashboardData.absentToday,
          ),

          pendingLeaves: normalizeNumber(
            dashboardData.pendingLeaves,
          ),

          approvedLeaves: normalizeNumber(
            dashboardData.approvedLeaves,
          ),

          averageProductivity:
            normalizeNumber(
              dashboardData.averageProductivity,
            ),

          averageHours: normalizeNumber(
            dashboardData.averageHours,
          ),

          totalWorkHours: normalizeNumber(
            dashboardData.totalWorkHours,
          ),
        });

        const attendanceData =
          attendanceResponse.data.data;

        setAttendanceTrend(
          Array.isArray(attendanceData)
            ? normalizeAttendanceTrend(
                attendanceData,
              )
            : [],
        );
      } catch (requestError: unknown) {
        console.error(
          "Dashboard fetch error:",
          requestError,
        );

        const fallbackMessage =
          "Unable to load dashboard data. Please check your server connection and try again.";

        if (
          typeof requestError === "object" &&
          requestError !== null &&
          "response" in requestError
        ) {
          const responseError =
            requestError as {
              response?: {
                data?: {
                  message?: string;
                };
              };
            };

          setError(
            responseError.response?.data
              ?.message || fallbackMessage,
          );
        } else {
          setError(fallbackMessage);
        }
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [refreshing],
  );

  useEffect(() => {
    void fetchDashboard();
  }, [fetchDashboard]);

  const totalEmployees =
    dashboard.totalEmployees ||
    dashboard.employees;

  const attendanceRate =
    totalEmployees > 0
      ? (dashboard.presentToday /
          totalEmployees) *
        100
      : 0;

  const absenceRate =
    totalEmployees > 0
      ? (dashboard.absentToday /
          totalEmployees) *
        100
      : 0;

  const pendingLeaveRate =
    totalEmployees > 0
      ? (dashboard.pendingLeaves /
          totalEmployees) *
        100
      : 0;

  const organizationChartData =
    useMemo<OrganizationChartItem[]>(
      () => [
        {
          name: "Employees",
          value: totalEmployees,
        },
        {
          name: "Present",
          value: dashboard.presentToday,
        },
        {
          name: "Leaves",
          value: dashboard.pendingLeaves,
        },
        {
          name: "Productivity",
          value:
            dashboard.averageProductivity,
        },
        {
          name: "Work Hours",
          value: dashboard.totalWorkHours,
        },
      ],
      [
        dashboard.averageProductivity,
        dashboard.pendingLeaves,
        dashboard.presentToday,
        dashboard.totalWorkHours,
        totalEmployees,
      ],
    );

  const cards =
    useMemo<DashboardCard[]>(
      () => [
        {
          title: "Total Employees",
          value: totalEmployees,
          note: "Organization workforce",
          delta: "Active",
          deltaLabel: "employee records",
          tone: "blue",
          icon: <GroupsRounded />,
        },
        {
          title: "Present Today",
          value: dashboard.presentToday,
          note: `${attendanceRate.toFixed(
            1,
          )}% attendance rate`,
          delta:
            attendanceRate >= 80
              ? "Healthy"
              : "Review",
          deltaLabel: "today's attendance",
          tone: "green",
          icon: <PersonAddAlt1Rounded />,
        },
        {
          title: "Pending Leaves",
          value: dashboard.pendingLeaves,
          note: `${pendingLeaveRate.toFixed(
            1,
          )}% of workforce`,
          delta:
            dashboard.pendingLeaves > 0
              ? "Pending"
              : "Clear",
          deltaLabel: "approval requests",
          tone: "orange",
          icon: <CalendarMonthRounded />,
        },
        {
          title: "Average Productivity",
          value:
            dashboard.averageProductivity,
          suffix: "%",
          note: "Team productivity score",
          delta:
            dashboard.averageProductivity >=
            75
              ? "Strong"
              : "Improve",
          deltaLabel: "performance level",
          tone: "purple",
          icon: <TrendingUpRounded />,
        },
        {
          title: "Total Work Hours",
          value: dashboard.totalWorkHours,
          note:
            dashboard.averageHours > 0
              ? `${dashboard.averageHours.toFixed(
                  1,
                )} average hours`
              : "Total logged hours",
          delta: "Today",
          deltaLabel: "recorded work time",
          tone: "cyan",
          icon: <AccessTimeRounded />,
        },
      ],
      [
        attendanceRate,
        dashboard.averageHours,
        dashboard.averageProductivity,
        dashboard.pendingLeaves,
        dashboard.presentToday,
        dashboard.totalWorkHours,
        pendingLeaveRate,
        totalEmployees,
      ],
    );

  const recentActivities =
    useMemo<RecentActivityItem[]>(
      () => {
        const activities: RecentActivityItem[] =
          [];

        if (dashboard.presentToday > 0) {
          activities.push({
            id: "attendance-today",
            title: "Today's attendance updated",
            description: `${dashboard.presentToday} employee${
              dashboard.presentToday === 1
                ? ""
                : "s"
            } marked present today.`,
            time: "Today",
            type: "check-in",
          });
        }

        if (dashboard.absentToday > 0) {
          activities.push({
            id: "absence-today",
            title: "Absence records detected",
            description: `${dashboard.absentToday} employee${
              dashboard.absentToday === 1
                ? " is"
                : "s are"
            } currently marked absent.`,
            time: "Today",
            type: "general",
          });
        }

        if (dashboard.pendingLeaves > 0) {
          activities.push({
            id: "pending-leaves",
            title: "Leave requests need review",
            description: `${dashboard.pendingLeaves} leave request${
              dashboard.pendingLeaves === 1
                ? ""
                : "s"
            } awaiting approval.`,
            time: "Today",
            type: "leave",
          });
        }

        if (
          dashboard.averageProductivity > 0
        ) {
          activities.push({
            id: "productivity-update",
            title:
              "Productivity metrics updated",
            description: `The current organization productivity score is ${dashboard.averageProductivity.toFixed(
              1,
            )}%.`,
            time: "Recently",
            type: "productivity",
          });
        }

        if (dashboard.totalWorkHours > 0) {
          activities.push({
            id: "work-hours-update",
            title: "Work hours synchronized",
            description: `${dashboard.totalWorkHours.toLocaleString()} total work hours are currently recorded.`,
            time: "Recently",
            type: "task",
          });
        }

        return activities;
      },
      [dashboard],
    );

  const hasAttendanceData =
    attendanceTrend.some(
      (item) =>
        item.present > 0 ||
        item.absent > 0 ||
        item.late > 0 ||
        item.halfDay > 0,
    );

  const hasOrganizationData =
    organizationChartData.some(
      (item) => item.value > 0,
    );

  if (loading) {
    return (
      <div className="relative min-h-[70vh] overflow-hidden rounded-[30px] bg-slate-50">
        <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-blue-500/15 blur-[100px]" />

        <div className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-violet-500/15 blur-[100px]" />

        <div className="relative z-10 flex min-h-[70vh] flex-col items-center justify-center px-6 text-center">
          <motion.div
            animate={{
              rotate: 360,
            }}
            transition={{
              duration: 1.1,
              repeat: Infinity,
              ease: "linear",
            }}
            className="h-14 w-14 rounded-full border-4 border-indigo-100 border-t-indigo-600"
          />

          <motion.h2
            initial={{
              opacity: 0,
              y: 8,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            className="mt-6 text-lg font-bold text-slate-800"
          >
            Preparing your dashboard
          </motion.h2>

          <p className="mt-2 text-sm text-slate-500">
            Loading attendance, leave, and
            productivity analytics.
          </p>

          <div className="mt-8 grid w-full max-w-4xl gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({
              length: 4,
            }).map((_, index) => (
              <motion.div
                key={index}
                animate={{
                  opacity: [0.45, 0.85, 0.45],
                }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  delay: index * 0.12,
                }}
                className="h-32 rounded-3xl border border-white/70 bg-white/70 shadow-sm backdrop-blur-xl"
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <motion.main
      initial={{
        opacity: 0,
      }}
      animate={{
        opacity: 1,
      }}
      transition={{
        duration: 0.35,
      }}
      className="relative min-h-full overflow-hidden rounded-[30px] bg-gradient-to-br from-slate-50 via-blue-50/40 to-violet-50/50 p-3 sm:p-5 lg:p-6"
    >
      <div className="pointer-events-none fixed -left-32 top-28 h-96 w-96 rounded-full bg-blue-500/10 blur-[120px]" />

      <div className="pointer-events-none fixed -right-32 bottom-10 h-96 w-96 rounded-full bg-violet-500/10 blur-[120px]" />

      <div className="relative z-10 mx-auto max-w-[1600px] space-y-6">
        <DashboardHeader
          onRefresh={() =>
            void fetchDashboard(true)
          }
          subtitle={
            refreshing
              ? "Refreshing your latest workforce analytics."
              : "Monitor attendance, productivity, leave activity, and workforce performance in real time."
          }
        />

        {refreshing && (
          <motion.div
            initial={{
              opacity: 0,
              y: -8,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            className="flex items-center gap-3 rounded-2xl border border-indigo-200/70 bg-indigo-50/80 px-4 py-3 text-sm font-medium text-indigo-700 shadow-sm backdrop-blur-xl"
          >
            <RefreshRounded className="animate-spin" />

            <span>
              Refreshing dashboard data...
            </span>
          </motion.div>
        )}

        {error && (
          <motion.div
            initial={{
              opacity: 0,
              y: -10,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            className="flex flex-col gap-4 rounded-2xl border border-rose-200 bg-rose-50/90 p-4 shadow-sm backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-500 text-white shadow-lg shadow-rose-500/20">
                <ErrorOutlineRounded />
              </div>

              <div>
                <p className="text-sm font-bold text-rose-800">
                  Dashboard data unavailable
                </p>

                <p className="mt-1 text-xs leading-5 text-rose-600">
                  {error}
                </p>
              </div>
            </div>

            <motion.button
              type="button"
              whileHover={{
                y: -2,
              }}
              whileTap={{
                scale: 0.97,
              }}
              onClick={() =>
                void fetchDashboard(true)
              }
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-rose-500/20"
            >
              <RefreshRounded />
              Try Again
            </motion.button>
          </motion.div>
        )}

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {cards.map((card, index) => (
            <DashboardStatCard
              key={card.title}
              title={card.title}
              value={card.value}
              suffix={card.suffix}
              note={card.note}
              delta={card.delta}
              deltaLabel={card.deltaLabel}
              tone={card.tone}
              icon={card.icon}
              index={index}
              decimals={
                card.title ===
                "Average Productivity"
                  ? 1
                  : 0
              }
            />
          ))}
        </section>

        <section className="grid gap-6 xl:grid-cols-[1.45fr_1fr]">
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
              duration: 0.5,
              delay: 0.18,
            }}
            className="relative overflow-hidden rounded-[26px] border border-white/70 bg-white/75 p-5 shadow-[0_18px_48px_rgba(15,23,42,0.09)] backdrop-blur-2xl sm:p-6"
          >
            <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-emerald-500/10 blur-[70px]" />

            <div className="relative z-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-bold tracking-[-0.025em] text-slate-900">
                  Attendance Overview
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Daily present, absent, late,
                  and half-day records.
                </p>
              </div>

              <div className="flex items-center gap-2 rounded-full bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                {attendanceRate.toFixed(1)}%
                present
              </div>
            </div>

            <div className="relative z-10 mt-5">
              {hasAttendanceData ? (
                <AttendanceChart
                  data={attendanceTrend}
                />
              ) : (
                <div className="flex h-[350px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white/60 px-6 text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-green-600 text-white shadow-lg shadow-emerald-500/20">
                    <CalendarMonthRounded />
                  </div>

                  <h3 className="mt-5 text-base font-bold text-slate-800">
                    No attendance data yet
                  </h3>

                  <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
                    Attendance trends will
                    appear here after employees
                    begin checking in.
                  </p>
                </div>
              )}
            </div>
          </motion.article>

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
              duration: 0.5,
              delay: 0.25,
            }}
            className="relative overflow-hidden rounded-[26px] border border-white/70 bg-white/75 p-5 shadow-[0_18px_48px_rgba(15,23,42,0.09)] backdrop-blur-2xl sm:p-6"
          >
            <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-violet-500/10 blur-[70px]" />

            <div className="relative z-10 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold tracking-[-0.025em] text-slate-900">
                  Organization Analytics
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Current workforce performance
                  indicators.
                </p>
              </div>

              <span className="rounded-full bg-violet-500/10 px-3 py-1.5 text-xs font-semibold text-violet-700">
                Live
              </span>
            </div>

            <div className="relative z-10 mt-5">
              {hasOrganizationData ? (
                <OrganizationChart
                  data={organizationChartData}
                />
              ) : (
                <div className="flex h-[350px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white/60 px-6 text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 text-white shadow-lg shadow-violet-500/20">
                    <TrendingUpRounded />
                  </div>

                  <h3 className="mt-5 text-base font-bold text-slate-800">
                    Analytics are being prepared
                  </h3>

                  <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
                    Organization metrics will
                    appear after employee data is
                    recorded.
                  </p>
                </div>
              )}
            </div>
          </motion.article>
        </section>

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <motion.div
            whileHover={{
              y: -4,
            }}
            className="rounded-2xl border border-white/70 bg-white/70 p-5 shadow-[0_12px_35px_rgba(15,23,42,0.06)] backdrop-blur-xl"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">
              Attendance Rate
            </p>

            <p className="mt-3 text-2xl font-bold text-emerald-600">
              {attendanceRate.toFixed(1)}%
            </p>

            <div className="mt-4 h-2 overflow-hidden rounded-full bg-emerald-100">
              <motion.div
                initial={{
                  width: 0,
                }}
                animate={{
                  width: `${Math.min(
                    100,
                    attendanceRate,
                  )}%`,
                }}
                transition={{
                  duration: 1,
                  delay: 0.4,
                }}
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-green-500"
              />
            </div>
          </motion.div>

          <motion.div
            whileHover={{
              y: -4,
            }}
            className="rounded-2xl border border-white/70 bg-white/70 p-5 shadow-[0_12px_35px_rgba(15,23,42,0.06)] backdrop-blur-xl"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">
              Absence Rate
            </p>

            <p className="mt-3 text-2xl font-bold text-rose-600">
              {absenceRate.toFixed(1)}%
            </p>

            <div className="mt-4 h-2 overflow-hidden rounded-full bg-rose-100">
              <motion.div
                initial={{
                  width: 0,
                }}
                animate={{
                  width: `${Math.min(
                    100,
                    absenceRate,
                  )}%`,
                }}
                transition={{
                  duration: 1,
                  delay: 0.5,
                }}
                className="h-full rounded-full bg-gradient-to-r from-rose-500 to-pink-500"
              />
            </div>
          </motion.div>

          <motion.div
            whileHover={{
              y: -4,
            }}
            className="rounded-2xl border border-white/70 bg-white/70 p-5 shadow-[0_12px_35px_rgba(15,23,42,0.06)] backdrop-blur-xl"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">
              Approved Leaves
            </p>

            <p className="mt-3 text-2xl font-bold text-indigo-600">
              {dashboard.approvedLeaves}
            </p>

            <p className="mt-3 text-xs text-slate-500">
              Successfully reviewed requests
            </p>
          </motion.div>

          <motion.div
            whileHover={{
              y: -4,
            }}
            className="rounded-2xl border border-white/70 bg-white/70 p-5 shadow-[0_12px_35px_rgba(15,23,42,0.06)] backdrop-blur-xl"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">
              Average Hours
            </p>

            <p className="mt-3 text-2xl font-bold text-cyan-600">
              {dashboard.averageHours.toFixed(
                1,
              )}
            </p>

            <p className="mt-3 text-xs text-slate-500">
              Average recorded working time
            </p>
          </motion.div>
        </section>

        <AIInsights
          totalEmployees={totalEmployees}
          presentToday={
            dashboard.presentToday
          }
          absentToday={dashboard.absentToday}
          pendingLeaves={
            dashboard.pendingLeaves
          }
          averageProductivity={
            dashboard.averageProductivity
          }
        />

        <section className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
          <QuickActions />

          <RecentActivity
            activities={recentActivities}
            maxItems={5}
          />
        </section>
      </div>
    </motion.main>
  );
};

export default Dashboard;