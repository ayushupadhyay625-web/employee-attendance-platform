import {
  ClearRounded,
  FilterAltRounded,
  GridViewRounded,
  RefreshRounded,
  SearchRounded,
  ViewListRounded,
} from "@mui/icons-material";
import { motion } from "framer-motion";

type SortMode =
  | "newest"
  | "name"
  | "employeeId";

type ViewMode =
  | "table"
  | "grid";

type EmployeesToolbarProps = {
  search: string;
  departmentFilter: string;
  roleFilter: string;
  statusFilter: string;

  departments: string[];

  sortMode: SortMode;
  viewMode: ViewMode;

  loading?: boolean;
  hasActiveFilters: boolean;

  onSearchChange: (value: string) => void;
  onDepartmentChange: (value: string) => void;
  onRoleChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  onSortChange: (value: SortMode) => void;
  onViewModeChange: (value: ViewMode) => void;

  onClearFilters: () => void;
  onRefresh: () => void;
};

const EmployeesToolbar = ({
  search,
  departmentFilter,
  roleFilter,
  statusFilter,
  departments,
  sortMode,
  viewMode,
  loading = false,
  hasActiveFilters,
  onSearchChange,
  onDepartmentChange,
  onRoleChange,
  onStatusChange,
  onSortChange,
  onViewModeChange,
  onClearFilters,
  onRefresh,
}: EmployeesToolbarProps) => {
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

      <div className="relative z-10 flex flex-col gap-5">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/20">
              <FilterAltRounded className="!text-[22px]" />
            </div>

            <div>
              <h2 className="text-base font-bold tracking-[-0.02em] text-slate-900">
                Employee Filters
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Search, filter, sort, and switch employee views.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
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
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-2xl border border-indigo-200/80 bg-indigo-50/80 px-4 text-sm font-semibold text-indigo-700 shadow-sm transition-colors hover:bg-indigo-100 disabled:cursor-not-allowed disabled:opacity-60"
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
                <RefreshRounded className="!text-[20px]" />
              </motion.span>

              <span>
                {loading
                  ? "Refreshing..."
                  : "Refresh"}
              </span>
            </motion.button>

            <button
              type="button"
              onClick={onClearFilters}
              disabled={!hasActiveFilters}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-600 shadow-sm transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ClearRounded className="!text-[20px]" />
              <span>Clear</span>
            </button>

            <div className="flex rounded-2xl border border-slate-200 bg-slate-50 p-1 shadow-inner">
              <button
                type="button"
                aria-label="Table view"
                onClick={() =>
                  onViewModeChange(
                    "table"
                  )
                }
                className={`flex h-9 w-9 items-center justify-center rounded-xl transition ${
                  viewMode === "table"
                    ? "bg-white text-indigo-700 shadow-sm"
                    : "text-slate-400 hover:text-slate-700"
                }`}
              >
                <ViewListRounded className="!text-[20px]" />
              </button>

              <button
                type="button"
                aria-label="Grid view"
                onClick={() =>
                  onViewModeChange(
                    "grid"
                  )
                }
                className={`flex h-9 w-9 items-center justify-center rounded-xl transition ${
                  viewMode === "grid"
                    ? "bg-white text-indigo-700 shadow-sm"
                    : "text-slate-400 hover:text-slate-700"
                }`}
              >
                <GridViewRounded className="!text-[20px]" />
              </button>
            </div>
          </div>
        </div>

        <div className="grid gap-3 xl:grid-cols-[minmax(280px,1.5fr)_repeat(4,minmax(150px,1fr))]">
          <label className="group flex min-h-[54px] items-center gap-3 rounded-2xl border border-slate-200/80 bg-white/75 px-4 shadow-sm transition-all focus-within:border-indigo-300 focus-within:shadow-[0_10px_28px_rgba(99,102,241,0.12)]">
            <SearchRounded className="shrink-0 text-slate-400 transition-colors group-focus-within:text-indigo-600" />

            <input
              type="search"
              value={search}
              onChange={(event) =>
                onSearchChange(
                  event.target.value
                )
              }
              placeholder="Search by name, email, ID or designation..."
              className="min-w-0 flex-1 border-none bg-transparent text-sm font-medium text-slate-800 outline-none placeholder:text-slate-400"
            />
          </label>

          <select
            value={departmentFilter}
            onChange={(event) =>
              onDepartmentChange(
                event.target.value
              )
            }
            className="min-h-[54px] rounded-2xl border border-slate-200/80 bg-white/75 px-4 text-sm font-semibold text-slate-700 shadow-sm outline-none transition focus:border-indigo-300"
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
            value={roleFilter}
            onChange={(event) =>
              onRoleChange(
                event.target.value
              )
            }
            className="min-h-[54px] rounded-2xl border border-slate-200/80 bg-white/75 px-4 text-sm font-semibold text-slate-700 shadow-sm outline-none transition focus:border-indigo-300"
          >
            <option value="">
              All Roles
            </option>

            <option value="employee">
              Employee
            </option>

            <option value="teamLead">
              Team Lead
            </option>

            <option value="admin">
              Admin
            </option>
          </select>

          <select
            value={statusFilter}
            onChange={(event) =>
              onStatusChange(
                event.target.value
              )
            }
            className="min-h-[54px] rounded-2xl border border-slate-200/80 bg-white/75 px-4 text-sm font-semibold text-slate-700 shadow-sm outline-none transition focus:border-indigo-300"
          >
            <option value="">
              All Statuses
            </option>

            <option value="true">
              Active
            </option>

            <option value="false">
              Inactive
            </option>
          </select>

          <select
            value={sortMode}
            onChange={(event) =>
              onSortChange(
                event.target
                  .value as SortMode
              )
            }
            className="min-h-[54px] rounded-2xl border border-slate-200/80 bg-white/75 px-4 text-sm font-semibold text-slate-700 shadow-sm outline-none transition focus:border-indigo-300"
          >
            <option value="newest">
              Newest First
            </option>

            <option value="name">
              Name A–Z
            </option>

            <option value="employeeId">
              Employee ID
            </option>
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-t border-slate-200/70 pt-4">
          <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">
            Active filters
          </span>

          {search ? (
            <span className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700">
              <SearchRounded className="!text-[15px]" />

              <span className="max-w-[220px] truncate">
                {search}
              </span>
            </span>
          ) : null}

          {departmentFilter ? (
            <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
              {departmentFilter}
            </span>
          ) : null}

          {roleFilter ? (
            <span className="rounded-full bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-700">
              {roleFilter ===
              "teamLead"
                ? "Team Lead"
                : roleFilter
                    .charAt(0)
                    .toUpperCase() +
                  roleFilter.slice(1)}
            </span>
          ) : null}

          {statusFilter ? (
            <span
              className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                statusFilter ===
                "true"
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-rose-50 text-rose-700"
              }`}
            >
              {statusFilter ===
              "true"
                ? "Active"
                : "Inactive"}
            </span>
          ) : null}

          {!hasActiveFilters ? (
            <span className="text-xs text-slate-400">
              No filters currently applied.
            </span>
          ) : null}
        </div>
      </div>
    </motion.section>
  );
};

export default EmployeesToolbar;