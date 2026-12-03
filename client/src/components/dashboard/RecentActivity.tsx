import {
  AccessTimeRounded,
  AssignmentTurnedInRounded,
  CalendarMonthRounded,
  CheckCircleRounded,
  GroupsRounded,
  LoginRounded,
  LogoutRounded,
  PersonAddAlt1Rounded,
  TrendingUpRounded,
} from "@mui/icons-material";
import { motion } from "framer-motion";

export type ActivityType =
  | "check-in"
  | "check-out"
  | "leave"
  | "employee"
  | "productivity"
  | "task"
  | "general";

export interface RecentActivityItem {
  id: string;
  title: string;
  description: string;
  time: string;
  type?: ActivityType;
  employeeName?: string;
}

type RecentActivityProps = {
  activities?: RecentActivityItem[];
  maxItems?: number;
};

type ActivityStyle = {
  icon: React.ReactNode;
  iconClass: string;
  badgeClass: string;
  label: string;
};

const activityStyles: Record<ActivityType, ActivityStyle> = {
  "check-in": {
    icon: <LoginRounded />,
    iconClass:
      "from-emerald-500 to-green-600 shadow-emerald-500/25",
    badgeClass:
      "bg-emerald-500/10 text-emerald-700",
    label: "Check in",
  },
  "check-out": {
    icon: <LogoutRounded />,
    iconClass:
      "from-blue-500 to-indigo-600 shadow-blue-500/25",
    badgeClass:
      "bg-blue-500/10 text-blue-700",
    label: "Check out",
  },
  leave: {
    icon: <CalendarMonthRounded />,
    iconClass:
      "from-orange-500 to-amber-500 shadow-orange-500/25",
    badgeClass:
      "bg-orange-500/10 text-orange-700",
    label: "Leave",
  },
  employee: {
    icon: <PersonAddAlt1Rounded />,
    iconClass:
      "from-violet-500 to-purple-600 shadow-violet-500/25",
    badgeClass:
      "bg-violet-500/10 text-violet-700",
    label: "Employee",
  },
  productivity: {
    icon: <TrendingUpRounded />,
    iconClass:
      "from-cyan-500 to-sky-600 shadow-cyan-500/25",
    badgeClass:
      "bg-cyan-500/10 text-cyan-700",
    label: "Productivity",
  },
  task: {
    icon: <AssignmentTurnedInRounded />,
    iconClass:
      "from-rose-500 to-pink-600 shadow-rose-500/25",
    badgeClass:
      "bg-rose-500/10 text-rose-700",
    label: "Task",
  },
  general: {
    icon: <CheckCircleRounded />,
    iconClass:
      "from-slate-500 to-slate-700 shadow-slate-500/25",
    badgeClass:
      "bg-slate-500/10 text-slate-700",
    label: "Update",
  },
};

const fallbackActivities: RecentActivityItem[] = [
  {
    id: "activity-1",
    title: "Morning attendance recorded",
    description:
      "Employees have started checking in for the day.",
    time: "Recently",
    type: "check-in",
  },
  {
    id: "activity-2",
    title: "Leave requests require review",
    description:
      "Pending leave requests are waiting for manager action.",
    time: "Today",
    type: "leave",
  },
  {
    id: "activity-3",
    title: "Productivity data updated",
    description:
      "Latest task and performance metrics are now available.",
    time: "Today",
    type: "productivity",
  },
];

const RecentActivity = ({
  activities = [],
  maxItems = 6,
}: RecentActivityProps) => {
  const displayActivities =
    activities.length > 0
      ? activities.slice(0, maxItems)
      : fallbackActivities.slice(0, maxItems);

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
        delay: 0.48,
        ease: "easeOut",
      }}
      className="relative overflow-hidden rounded-[26px] border border-white/70 bg-white/75 p-5 shadow-[0_18px_48px_rgba(15,23,42,0.09)] backdrop-blur-2xl sm:p-6"
    >
      <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-indigo-500/10 blur-[75px]" />

      <div className="relative z-10 flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold tracking-[-0.025em] text-slate-900">
            Recent Activity
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Latest employee, attendance, leave, and productivity updates.
          </p>
        </div>

        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/25">
          <AccessTimeRounded />
        </div>
      </div>

      <div className="relative z-10 mt-6">
        {displayActivities.length > 0 ? (
          <div className="space-y-3">
            {displayActivities.map((activity, index) => {
              const activityType =
                activity.type ?? "general";

              const styles =
                activityStyles[activityType];

              return (
                <motion.div
                  key={activity.id}
                  initial={{
                    opacity: 0,
                    x: -16,
                  }}
                  animate={{
                    opacity: 1,
                    x: 0,
                  }}
                  transition={{
                    duration: 0.4,
                    delay:
                      0.55 + index * 0.07,
                    ease: "easeOut",
                  }}
                  whileHover={{
                    x: 4,
                  }}
                  className="group relative flex items-start gap-4 overflow-hidden rounded-2xl border border-slate-200/70 bg-white/80 p-4 shadow-[0_8px_25px_rgba(15,23,42,0.05)] backdrop-blur-xl transition-colors hover:border-white"
                >
                  {index <
                    displayActivities.length -
                      1 && (
                    <span className="pointer-events-none absolute left-[35px] top-[58px] h-[calc(100%+12px)] w-px bg-gradient-to-b from-slate-200 to-transparent" />
                  )}

                  <motion.div
                    whileHover={{
                      rotate: -6,
                      scale: 1.08,
                    }}
                    transition={{
                      type: "spring",
                      stiffness: 280,
                      damping: 16,
                    }}
                    className={`relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-lg ${styles.iconClass} [&_svg]:text-[22px]`}
                  >
                    {styles.icon}
                  </motion.div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-bold text-slate-800">
                          {activity.title}
                        </h3>

                        {activity.employeeName && (
                          <div className="mt-1 flex items-center gap-1.5 text-xs font-medium text-slate-500">
                            <GroupsRounded className="!text-[15px]" />

                            <span className="truncate">
                              {activity.employeeName}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        <span
                          className={`rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] ${styles.badgeClass}`}
                        >
                          {styles.label}
                        </span>

                        <span className="text-[11px] font-medium text-slate-400">
                          {activity.time}
                        </span>
                      </div>
                    </div>

                    <p className="mt-2 text-xs leading-5 text-slate-500">
                      {activity.description}
                    </p>
                  </div>

                  <div className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 rotate-12 bg-gradient-to-r from-transparent via-white/60 to-transparent opacity-0 transition-all duration-700 group-hover:left-[120%] group-hover:opacity-100" />
                </motion.div>
              );
            })}
          </div>
        ) : (
          <div className="flex min-h-[260px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white/60 px-6 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
              <AccessTimeRounded />
            </div>

            <h3 className="mt-4 text-sm font-bold text-slate-800">
              No recent activity
            </h3>

            <p className="mt-2 max-w-sm text-xs leading-5 text-slate-500">
              Attendance, employee, leave, and productivity updates will appear here.
            </p>
          </div>
        )}
      </div>
    </motion.article>
  );
};

export default RecentActivity;