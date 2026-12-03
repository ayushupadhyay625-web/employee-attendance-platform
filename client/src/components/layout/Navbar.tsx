import {
  KeyboardArrowDown,
  Menu as MenuIcon,
  NotificationsNoneOutlined,
  SearchOutlined,
} from "@mui/icons-material";
import { motion } from "framer-motion";

import { useAuth } from "../../context/AuthContext";

type NavbarProps = {
  onMenuClick: () => void;
};

const Navbar = ({ onMenuClick }: NavbarProps) => {
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-40 px-4 pt-5 sm:px-6 lg:px-8">
      <motion.div
        initial={{ y: -15, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.35 }}
        className="rounded-3xl border border-white/60 bg-white/70 px-6 py-4 shadow-[0_12px_35px_rgba(15,23,42,0.08)] backdrop-blur-xl"
      >
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          {/* Left */}
          <div className="flex items-start gap-4">
            <button
              type="button"
              onClick={onMenuClick}
              aria-label="Open Sidebar"
              className="rounded-2xl border border-slate-200 bg-white p-2.5 shadow-sm transition-all hover:scale-105 hover:bg-slate-50 lg:hidden"
            >
              <MenuIcon />
            </button>

            <div>
              <p className="text-sm text-slate-500">
                Welcome back,
              </p>

              <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
                {user?.name || "User"} 👋
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Here's what's happening with your team today.
              </p>
            </div>
          </div>

          {/* Right */}
          <div className="flex flex-wrap items-center gap-4">
            {/* Search */}
            <motion.div
              whileHover={{ y: -2 }}
              className="hidden min-w-[360px] items-center rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm md:flex"
            >
              <SearchOutlined className="text-slate-400" />

              <input
                type="text"
                placeholder="Search employees, reports..."
                className="ml-3 flex-1 bg-transparent text-sm outline-none placeholder:text-slate-400"
              />

              <span className="rounded-lg bg-slate-100 px-2 py-1 text-xs text-slate-500">
                Ctrl K
              </span>
            </motion.div>

            {/* Notification */}
            <motion.button
              whileHover={{
                y: -2,
                scale: 1.04,
              }}
              whileTap={{
                scale: 0.96,
              }}
              type="button"
              className="relative flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-white shadow-sm"
            >
              <NotificationsNoneOutlined />

              <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-r from-rose-500 to-pink-500 text-[10px] font-bold text-white">
                8
              </span>
            </motion.button>

            {/* Profile */}
            <motion.button
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-3 py-2 shadow-sm"
            >
              <div className="relative">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 via-violet-500 to-pink-500 font-bold text-white shadow-lg">
                  {user?.name?.charAt(0).toUpperCase() ||
                    "U"}
                </div>

                <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-emerald-500" />
              </div>

              <div className="hidden text-left md:block">
                <p className="text-sm font-semibold text-slate-800">
                  {user?.name || "User"}
                </p>

                <p className="text-xs text-slate-500">
                  {user?.role || "Employee"}
                </p>
              </div>

              <KeyboardArrowDown className="text-slate-500" />
            </motion.button>
          </div>
        </div>
      </motion.div>
    </header>
  );
};

export default Navbar;