import {
  CachedRounded,
  ClearRounded,
  FilterAltRounded,
  GridViewRounded,
  SearchRounded,
  TableRowsRounded,
} from "@mui/icons-material";
import { motion } from "framer-motion";

export type LeaveViewMode =
  | "table"
  | "grid";

export type LeaveSortMode =
  | "newest"
  | "oldest"
  | "employee";

type LeaveToolbarProps = {
  search: string;
  statusFilter: string;
  leaveTypeFilter: string;
  employeeFilter: string;

  sortMode: LeaveSortMode;
  viewMode: LeaveViewMode;

  employees: string[];
  leaveTypes: string[];

  loading: boolean;
  hasActiveFilters: boolean;

  onSearchChange: (
    value: string
  ) => void;

  onStatusChange: (
    value: string
  ) => void;

  onLeaveTypeChange: (
    value: string
  ) => void;

  onEmployeeChange: (
    value: string
  ) => void;

  onSortChange: (
    value: LeaveSortMode
  ) => void;

  onViewModeChange: (
    value: LeaveViewMode
  ) => void;

  onClearFilters: () => void;
  onRefresh: () => void;
};

const LeaveToolbar = ({
  search,
  statusFilter,
  leaveTypeFilter,
  employeeFilter,
  sortMode,
  viewMode,
  employees,
  leaveTypes,
  loading,
  hasActiveFilters,
  onSearchChange,
  onStatusChange,
  onLeaveTypeChange,
  onEmployeeChange,
  onSortChange,
  onViewModeChange,
  onClearFilters,
  onRefresh,
}: LeaveToolbarProps) => {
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
        <div className="flex flex-1 items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
          <SearchRounded className="text-slate-400" />

          <input
            value={search}
            onChange={(e) =>
              onSearchChange(
                e.target.value
              )
            }
            placeholder="Search employee..."
            className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={statusFilter}
            onChange={(e) =>
              onStatusChange(
                e.target.value
              )
            }
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm"
          >
            <option value="">
              All Status
            </option>

            <option value="pending">
              Pending
            </option>

            <option value="approved">
              Approved
            </option>

            <option value="rejected">
              Rejected
            </option>
          </select>

          <select
            value={leaveTypeFilter}
            onChange={(e) =>
              onLeaveTypeChange(
                e.target.value
              )
            }
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm"
          >
            <option value="">
              Leave Type
            </option>

            {leaveTypes.map(
              (type) => (
                <option
                  key={type}
                  value={type}
                >
                  {type}
                </option>
              )
            )}
          </select>

          <select
            value={employeeFilter}
            onChange={(e) =>
              onEmployeeChange(
                e.target.value
              )
            }
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm"
          >
            <option value="">
              Employee
            </option>

            {employees.map(
              (employee) => (
                <option
                  key={employee}
                  value={employee}
                >
                  {employee}
                </option>
              )
            )}
          </select>

          <select
            value={sortMode}
            onChange={(e) =>
              onSortChange(
                e.target
                  .value as LeaveSortMode
              )
            }
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm"
          >
            <option value="newest">
              Newest
            </option>

            <option value="oldest">
              Oldest
            </option>

            <option value="employee">
              Employee
            </option>
          </select>

          <div className="flex overflow-hidden rounded-xl border border-slate-200">
            <button
              type="button"
              onClick={() =>
                onViewModeChange(
                  "table"
                )
              }
              className={`px-4 py-3 ${
                viewMode ===
                "table"
                  ? "bg-indigo-600 text-white"
                  : "bg-white text-slate-600"
              }`}
            >
              <TableRowsRounded fontSize="small" />
            </button>

            <button
              type="button"
              onClick={() =>
                onViewModeChange(
                  "grid"
                )
              }
              className={`px-4 py-3 ${
                viewMode ===
                "grid"
                  ? "bg-indigo-600 text-white"
                  : "bg-white text-slate-600"
              }`}
            >
              <GridViewRounded fontSize="small" />
            </button>
          </div>

          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="rounded-xl border border-slate-200 bg-white p-3 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <CachedRounded />
          </button>
        </div>
      </div>

      {hasActiveFilters && (
        <div className="mt-4 flex items-center justify-between rounded-2xl border border-indigo-100 bg-indigo-50 px-4 py-3">
          <div className="flex items-center gap-2 text-sm font-medium text-indigo-700">
            <FilterAltRounded fontSize="small" />
            Filters are active
          </div>

          <button
            type="button"
            onClick={onClearFilters}
            className="inline-flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
          >
            <ClearRounded fontSize="small" />
            Clear
          </button>
        </div>
      )}
    </motion.section>
  );
};

export default LeaveToolbar;