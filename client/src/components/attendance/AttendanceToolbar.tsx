import {
  CalendarMonthRounded,
  CloseRounded,
  FilterAltRounded,
  RefreshRounded,
  SearchRounded,
} from "@mui/icons-material";
import { motion } from "framer-motion";

type AttendanceToolbarProps = {
  searchInput: string;
  selectedDate: string;
  loading?: boolean;
  onSearchChange: (value: string) => void;
  onDateChange: (value: string) => void;
  onClearSearch: () => void;
  onRefresh: () => void;
};

const AttendanceToolbar = ({
  searchInput,
  selectedDate,
  loading = false,
  onSearchChange,
  onDateChange,
  onClearSearch,
  onRefresh,
}: AttendanceToolbarProps) => {
  return (
    <motion.section
      initial={{
        opacity: 0,
        y: 18,
      }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration: 0.45,
        delay: 0.18,
        ease: "easeOut",
      }}
      className="relative overflow-hidden rounded-[26px] border border-white/70 bg-white/78 p-4 shadow-[0_16px_45px_rgba(15,23,42,0.07)] backdrop-blur-2xl sm:p-5"
    >
      <div className="pointer-events-none absolute -left-16 -top-16 h-36 w-36 rounded-full bg-indigo-500/10 blur-[55px]" />

      <div className="relative z-10 flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/20">
            <FilterAltRounded className="!text-[22px]" />
          </div>

          <div>
            <h2 className="text-base font-bold tracking-[-0.02em] text-slate-900">
              Attendance Filters
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Search employees or choose a specific attendance date.
            </p>
          </div>
        </div>

        <div className="grid w-full gap-3 lg:grid-cols-[minmax(260px,1fr)_210px_auto] xl:max-w-4xl">
          <label className="group flex min-h-[54px] items-center gap-3 rounded-2xl border border-slate-200/80 bg-white/75 px-4 shadow-sm transition-all focus-within:border-indigo-300 focus-within:shadow-[0_10px_28px_rgba(99,102,241,0.12)]">
            <SearchRounded className="shrink-0 text-slate-400 transition-colors group-focus-within:text-indigo-600" />

            <input
              type="search"
              value={searchInput}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Search employee, department, status or method..."
              className="min-w-0 flex-1 border-none bg-transparent text-sm font-medium text-slate-800 outline-none placeholder:text-slate-400"
            />

            {searchInput ? (
              <motion.button
                type="button"
                onClick={onClearSearch}
                whileHover={{
                  scale: 1.08,
                }}
                whileTap={{
                  scale: 0.92,
                }}
                aria-label="Clear attendance search"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-600"
              >
                <CloseRounded className="!text-[18px]" />
              </motion.button>
            ) : null}
          </label>

          <label className="group flex min-h-[54px] items-center gap-3 rounded-2xl border border-slate-200/80 bg-white/75 px-4 shadow-sm transition-all focus-within:border-blue-300 focus-within:shadow-[0_10px_28px_rgba(59,130,246,0.12)]">
            <CalendarMonthRounded className="shrink-0 text-slate-400 transition-colors group-focus-within:text-blue-600" />

            <div className="min-w-0 flex-1">
              <span className="block text-[9px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                Attendance date
              </span>

              <input
                type="date"
                value={selectedDate}
                onChange={(event) => onDateChange(event.target.value)}
                className="mt-0.5 w-full border-none bg-transparent text-sm font-semibold text-slate-800 outline-none"
              />
            </div>
          </label>

          <motion.button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            whileHover={
              loading
                ? undefined
                : {
                    y: -2,
                    scale: 1.02,
                  }
            }
            whileTap={
              loading
                ? undefined
                : {
                    scale: 0.96,
                  }
            }
            className="inline-flex min-h-[54px] items-center justify-center gap-2 rounded-2xl border border-indigo-200/80 bg-indigo-50/80 px-5 text-sm font-semibold text-indigo-700 shadow-sm transition-colors hover:bg-indigo-100 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <motion.span
              animate={
                loading
                  ? {
                      rotate: 360,
                    }
                  : {
                      rotate: 0,
                    }
              }
              transition={
                loading
                  ? {
                      duration: 0.9,
                      repeat: Infinity,
                      ease: "linear",
                    }
                  : {
                      duration: 0.2,
                    }
              }
              className="flex"
            >
              <RefreshRounded className="!text-[21px]" />
            </motion.span>

            <span>{loading ? "Refreshing..." : "Refresh"}</span>
          </motion.button>
        </div>
      </div>

      <div className="relative z-10 mt-4 flex flex-wrap items-center gap-2 border-t border-slate-200/70 pt-4">
        <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">
          Active filters
        </span>

        {selectedDate ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
            <CalendarMonthRounded className="!text-[15px]" />
            {selectedDate}
          </span>
        ) : null}

        {searchInput ? (
          <span className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700">
            <SearchRounded className="!text-[15px]" />

            <span className="max-w-[220px] truncate">
              {searchInput}
            </span>
          </span>
        ) : null}

        {!selectedDate && !searchInput ? (
          <span className="text-xs text-slate-400">
            No filters currently applied.
          </span>
        ) : null}
      </div>
    </motion.section>
  );
};

export default AttendanceToolbar;