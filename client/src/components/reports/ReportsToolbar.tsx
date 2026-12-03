import {
  CachedRounded,
  CalendarMonthRounded,
  ClearRounded,
  FilterAltRounded,
  SearchRounded,
} from "@mui/icons-material";
import { motion } from "framer-motion";

export type ReportRange =
  | "7d"
  | "30d"
  | "90d"
  | "6m"
  | "1y";

export type ReportScope =
  | "all"
  | "attendance"
  | "productivity"
  | "leave";

type ReportsToolbarProps = {
  search: string;
  departmentFilter: string;
  range: ReportRange;
  scope: ReportScope;

  departments: string[];

  loading: boolean;
  hasActiveFilters: boolean;

  onSearchChange: (
    value: string
  ) => void;

  onDepartmentChange: (
    value: string
  ) => void;

  onRangeChange: (
    value: ReportRange
  ) => void;

  onScopeChange: (
    value: ReportScope
  ) => void;

  onClearFilters: () => void;
  onRefresh: () => void;
};

const ReportsToolbar = ({
  search,
  departmentFilter,
  range,
  scope,
  departments,
  loading,
  hasActiveFilters,
  onSearchChange,
  onDepartmentChange,
  onRangeChange,
  onScopeChange,
  onClearFilters,
  onRefresh,
}: ReportsToolbarProps) => {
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
        duration: 0.4,
        delay: 0.15,
      }}
      className="rounded-[28px] border border-white/70 bg-white/85 p-5 shadow-[0_18px_45px_rgba(15,23,42,0.08)] backdrop-blur-2xl"
    >
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex min-h-[52px] flex-1 items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4">
          <SearchRounded className="text-slate-400" />

          <input
            type="search"
            value={search}
            onChange={(event) =>
              onSearchChange(
                event.target.value
              )
            }
            placeholder="Search department or report data..."
            className="w-full bg-transparent text-sm font-medium text-slate-700 outline-none placeholder:text-slate-400"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={departmentFilter}
            onChange={(event) =>
              onDepartmentChange(
                event.target.value
              )
            }
            className="min-h-[48px] rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 outline-none transition focus:border-indigo-300"
          >
            <option value="">
              All Departments
            </option>

            {departments.map(
              (department) => (
                <option
                  key={department}
                  value={department}
                >
                  {department}
                </option>
              )
            )}
          </select>

          <select
            value={scope}
            onChange={(event) =>
              onScopeChange(
                event.target
                  .value as ReportScope
              )
            }
            className="min-h-[48px] rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 outline-none transition focus:border-indigo-300"
          >
            <option value="all">
              All Analytics
            </option>

            <option value="attendance">
              Attendance
            </option>

            <option value="productivity">
              Productivity
            </option>

            <option value="leave">
              Leave
            </option>
          </select>

          <label className="flex min-h-[48px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-4">
            <CalendarMonthRounded className="!text-[19px] text-slate-400" />

            <select
              value={range}
              onChange={(event) =>
                onRangeChange(
                  event.target
                    .value as ReportRange
                )
              }
              className="bg-transparent text-sm font-semibold text-slate-700 outline-none"
            >
              <option value="7d">
                Last 7 Days
              </option>

              <option value="30d">
                Last 30 Days
              </option>

              <option value="90d">
                Last 90 Days
              </option>

              <option value="6m">
                Last 6 Months
              </option>

              <option value="1y">
                Last 1 Year
              </option>
            </select>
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
                  }
            }
            whileTap={
              loading
                ? undefined
                : {
                    scale: 0.96,
                  }
            }
            className="flex h-12 w-12 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Refresh reports"
          >
            <CachedRounded
              className={
                loading
                  ? "animate-spin"
                  : ""
              }
            />
          </motion.button>
        </div>
      </div>

      {hasActiveFilters ? (
        <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-indigo-100 bg-indigo-50/80 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-sm font-semibold text-indigo-700">
            <FilterAltRounded fontSize="small" />
            Report filters are active
          </div>

          <button
            type="button"
            onClick={onClearFilters}
            className="inline-flex self-start items-center gap-2 rounded-xl bg-white px-3 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 sm:self-auto"
          >
            <ClearRounded fontSize="small" />
            Clear Filters
          </button>
        </div>
      ) : null}
    </motion.section>
  );
};

export default ReportsToolbar;