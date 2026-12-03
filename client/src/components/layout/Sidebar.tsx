import {
  AssessmentOutlined,
  CalendarMonthOutlined,
  Close,
  DashboardOutlined,
  GroupsOutlined,
  LogoutOutlined,
  PersonOutlined,
  TaskAltOutlined,
  TrendingUpOutlined,
} from "@mui/icons-material";
import { AnimatePresence, motion } from "framer-motion";
import type { ReactNode } from "react";
import {
  NavLink,
  useLocation,
  useNavigate,
} from "react-router-dom";
import toast from "react-hot-toast";

import { useAuth } from "../../context/AuthContext";

type SidebarProps = {
  isOpen: boolean;
  onClose: () => void;
};

type NavigationItem = {
  name: string;
  path: string;
  icon: ReactNode;
  roles?: string[];
};

const normalizeRole = (
  role?: string,
): string => {
  const normalized = String(role || "")
    .trim()
    .replace(/[\s_-]+/g, "")
    .toLowerCase();

  if (normalized === "teamlead") {
    return "teamLead";
  }

  if (normalized === "admin") {
    return "admin";
  }

  return "employee";
};

const Sidebar = ({
  isOpen,
  onClose,
}: SidebarProps) => {
  const { user, logout } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();

  const currentRole = normalizeRole(
    user?.role,
  );

  const navigationItems: NavigationItem[] = [
    {
      name: "Dashboard",
      path: "/dashboard",
      icon: <DashboardOutlined />,
    },
    {
      name: "Employees",
      path: "/employees",
      icon: <GroupsOutlined />,
      roles: ["admin", "teamLead"],
    },
    {
      name: "Attendance",
      path: "/attendance",
      icon: <CalendarMonthOutlined />,
    },
    {
      name: "Leave Management",
      path: "/leaves",
      icon: <TaskAltOutlined />,
    },
    {
      name: "Productivity",
      path: "/productivity",
      icon: <TrendingUpOutlined />,
    },
    {
      name: "Reports",
      path: "/reports",
      icon: <AssessmentOutlined />,
      roles: ["admin", "teamLead"],
    },
    {
      name: "Profile",
      path: "/profile",
      icon: <PersonOutlined />,
    },
  ];

  const visibleItems =
    navigationItems.filter((item) => {
      if (!item.roles) {
        return true;
      }

      return item.roles.includes(
        currentRole,
      );
    });

  const handleLogout = () => {
    logout();
    onClose();

    toast.success(
      "You have been logged out successfully.",
    );

    navigate("/login", {
      replace: true,
    });
  };

  const getRoleLabel = () => {
    if (currentRole === "teamLead") {
      return "Team Lead";
    }

    if (currentRole === "admin") {
      return "Administrator";
    }

    return "Employee";
  };

  const userInitial =
    user?.name?.trim().charAt(0).toUpperCase() ||
    "U";

  return (
    <AnimatePresence>
      {(isOpen ||
        window.innerWidth >= 1024) && (
        <motion.aside
          initial={{
            x: -280,
            opacity: 0,
          }}
          animate={{
            x: 0,
            opacity: 1,
          }}
          exit={{
            x: -280,
            opacity: 0,
          }}
          transition={{
            duration: 0.3,
            ease: "easeOut",
          }}
          className={`fixed left-0 top-0 z-50 flex h-screen w-[270px] flex-col overflow-hidden border-r border-white/10 bg-[#07113f] text-white shadow-[18px_0_55px_rgba(15,23,42,0.22)] lg:translate-x-0 ${
            isOpen
              ? "translate-x-0"
              : "-translate-x-full lg:translate-x-0"
          }`}
        >
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_18%_8%,rgba(59,130,246,0.28),transparent_28%),radial-gradient(circle_at_85%_36%,rgba(147,51,234,0.22),transparent_30%),radial-gradient(circle_at_40%_85%,rgba(236,72,153,0.13),transparent_30%)]" />

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/[0.04] via-transparent to-black/10" />

          <div className="pointer-events-none absolute bottom-16 left-0 right-0 opacity-50">
            <svg
              viewBox="0 0 270 160"
              className="h-[160px] w-full"
              aria-hidden="true"
            >
              <path
                d="M0 92 C42 55, 70 128, 112 90 S188 46, 270 103"
                fill="none"
                stroke="rgba(99,102,241,0.42)"
                strokeWidth="2"
              />

              <path
                d="M0 109 C48 69, 81 139, 122 101 S194 59, 270 117"
                fill="none"
                stroke="rgba(168,85,247,0.28)"
                strokeWidth="1.5"
              />

              <path
                d="M0 126 C44 87, 83 149, 133 113 S208 75, 270 130"
                fill="none"
                stroke="rgba(59,130,246,0.2)"
                strokeWidth="1"
              />
            </svg>
          </div>

          <div className="relative z-10 flex h-[100px] shrink-0 items-center justify-between border-b border-white/10 px-5">
            <div className="flex items-center gap-3">
              <motion.div
                whileHover={{
                  scale: 1.06,
                  rotate: -4,
                }}
                transition={{
                  type: "spring",
                  stiffness: 300,
                  damping: 18,
                }}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 via-violet-500 to-fuchsia-500 shadow-lg shadow-violet-950/40"
              >
                <GroupsOutlined />
              </motion.div>

              <div className="min-w-0">
                <h1 className="truncate text-[19px] font-semibold tracking-[-0.025em]">
                  Employee Portal
                </h1>

                <p className="truncate text-xs text-slate-300">
                  Attendance & Productivity
                </p>
              </div>
            </div>

            <button
              type="button"
              aria-label="Close sidebar"
              onClick={onClose}
              className="rounded-xl p-2 text-slate-300 transition-all duration-200 hover:bg-white/10 hover:text-white active:scale-95 lg:hidden"
            >
              <Close fontSize="small" />
            </button>
          </div>

          <div className="relative z-10 shrink-0 px-3 pt-4">
            <motion.div
              whileHover={{
                y: -2,
              }}
              transition={{
                duration: 0.2,
              }}
              className="rounded-2xl border border-white/10 bg-white/[0.06] p-4 shadow-[0_18px_40px_rgba(0,0,0,0.2)] backdrop-blur-xl"
            >
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 via-indigo-500 to-violet-600 text-xl font-bold shadow-lg shadow-violet-950/40">
                    {userInitial}
                  </div>

                  <span className="absolute bottom-0 right-0 h-4 w-4 rounded-full border-2 border-[#111b4e] bg-emerald-400" />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-[16px] font-semibold text-white">
                    {user?.name || "User"}
                  </p>

                  <p className="mt-1 truncate text-xs text-slate-300">
                    {user?.email ||
                      "employee@company.com"}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between">
                <span className="inline-flex rounded-full bg-gradient-to-r from-indigo-500 to-violet-600 px-3 py-1 text-xs font-semibold text-white shadow-md shadow-violet-950/30">
                  {getRoleLabel()}
                </span>

                <span className="flex items-center gap-1 text-[11px] font-medium text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Online
                </span>
              </div>
            </motion.div>
          </div>

          <nav className="relative z-10 mt-2 flex-1 overflow-y-auto px-3 py-3">
            <p className="mb-3 px-4 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">
              Main menu
            </p>

            <ul className="space-y-1.5">
              {visibleItems.map((item) => {
                const isActive =
                  location.pathname === item.path ||
                  location.pathname.startsWith(
                    `${item.path}/`,
                  );

                return (
                  <li key={item.path}>
                    <NavLink
                      to={item.path}
                      onClick={onClose}
                      className="group relative block"
                    >
                      <motion.div
                        whileHover={{
                          x: 3,
                        }}
                        whileTap={{
                          scale: 0.98,
                        }}
                        transition={{
                          duration: 0.18,
                        }}
                        className={`relative flex items-center gap-3 overflow-hidden rounded-xl px-4 py-3.5 text-[14px] font-medium transition-all duration-200 ${
                          isActive
                            ? "text-white shadow-lg shadow-violet-950/30"
                            : "text-slate-300 hover:bg-white/[0.08] hover:text-white"
                        }`}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="sidebar-active-background"
                            className="absolute inset-0 rounded-xl bg-gradient-to-r from-blue-600 via-violet-600 to-fuchsia-500"
                            transition={{
                              type: "spring",
                              stiffness: 320,
                              damping: 28,
                            }}
                          />
                        )}

                        {isActive && (
                          <motion.span
                            layoutId="sidebar-active-line"
                            className="absolute left-0 top-1/2 h-7 w-1 -translate-y-1/2 rounded-r-full bg-white"
                          />
                        )}

                        <span
                          className={`relative z-10 flex items-center transition-transform duration-200 [&_svg]:text-[22px] ${
                            isActive
                              ? "scale-105 text-white"
                              : "text-slate-300 group-hover:scale-105 group-hover:text-white"
                          }`}
                        >
                          {item.icon}
                        </span>

                        <span className="relative z-10">
                          {item.name}
                        </span>

                        {isActive && (
                          <motion.span
                            initial={{
                              opacity: 0,
                              scale: 0.6,
                            }}
                            animate={{
                              opacity: 1,
                              scale: 1,
                            }}
                            className="relative z-10 ml-auto h-1.5 w-1.5 rounded-full bg-white shadow-[0_0_10px_rgba(255,255,255,0.9)]"
                          />
                        )}
                      </motion.div>
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="relative z-10 shrink-0 border-t border-white/10 p-4">
            <motion.button
              type="button"
              onClick={handleLogout}
              whileHover={{
                x: 3,
              }}
              whileTap={{
                scale: 0.98,
              }}
              className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold text-rose-300 transition-colors duration-200 hover:bg-rose-500/10 hover:text-rose-200"
            >
              <LogoutOutlined fontSize="small" />

              <span>Logout</span>
            </motion.button>

            <p className="mt-3 text-center text-[10px] text-slate-500">
              Employee Portal v1.0
            </p>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
};

export default Sidebar;