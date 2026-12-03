import {
  CheckRounded,
  CloseRounded,
  EditOutlined,
} from "@mui/icons-material";
import { motion } from "framer-motion";
import LeaveStatusBadge from "./LeaveStatusBadge";
import type { LeaveStatus } from "./LeaveStatusBadge";

export interface LeaveRecord {
  _id: string;

  employeeName: string;
  employeeId: string;

  leaveType: string;

  startDate: string;
  endDate: string;

  days: number;

  reason: string;

  status: LeaveStatus;

  createdAt?: string;
}

export interface LeavePagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

type LeaveTableProps = {
  leaves: LeaveRecord[];

  pagination: LeavePagination;

  page: number;
  limit: number;

  visiblePages: number[];

  updatingId: string | null;

  pageSizeOptions: number[];

  canApprove: boolean;

  onApprove: (
    leave: LeaveRecord
  ) => void;

  onReject: (
    leave: LeaveRecord
  ) => void;

  onEdit: (
    leave: LeaveRecord
  ) => void;

  onPageChange: (
    page: number
  ) => void;

  onLimitChange: (
    limit: number
  ) => void;
};

const LeaveTable = ({
  leaves,
  pagination,
  page,
  limit,
  visiblePages,
  updatingId,
  pageSizeOptions,
  canApprove,
  onApprove,
  onReject,
  onEdit,
  onPageChange,
  onLimitChange,
}: LeaveTableProps) => {
  const firstRecord =
    pagination.total === 0
      ? 0
      : (page - 1) * limit + 1;

  const lastRecord = Math.min(
    page * limit,
    pagination.total
  );

  return (
    <section className="overflow-hidden rounded-[28px] border border-white/70 bg-white/85 shadow-[0_18px_45px_rgba(15,23,42,0.08)] backdrop-blur-2xl">
      <div className="overflow-x-auto">
        <table className="min-w-full">
          <thead className="bg-slate-50">
            <tr className="text-left text-xs uppercase tracking-[0.12em] text-slate-500">
              <th className="px-6 py-4">
                Employee
              </th>

              <th className="px-6 py-4">
                Leave Type
              </th>

              <th className="px-6 py-4">
                Duration
              </th>

              <th className="px-6 py-4">
                Days
              </th>

              <th className="px-6 py-4">
                Status
              </th>

              <th className="px-6 py-4 text-right">
                Actions
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {leaves.map(
              (
                leave,
                index
              ) => (
                <motion.tr
                  key={leave._id}
                  initial={{
                    opacity: 0,
                    y: 10,
                  }}
                  animate={{
                    opacity: 1,
                    y: 0,
                  }}
                  transition={{
                    delay:
                      index * 0.05,
                  }}
                  className="hover:bg-slate-50/70"
                >
                  <td className="px-6 py-5">
                    <div>
                      <p className="font-semibold text-slate-900">
                        {
                          leave.employeeName
                        }
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        {
                          leave.employeeId
                        }
                      </p>
                    </div>
                  </td>

                  <td className="px-6 py-5 font-medium text-slate-700">
                    {leave.leaveType}
                  </td>

                  <td className="px-6 py-5 text-sm text-slate-600">
                    <div>
                      {leave.startDate}
                    </div>

                    <div className="text-slate-400">
                      to
                    </div>

                    <div>
                      {leave.endDate}
                    </div>
                  </td>

                  <td className="px-6 py-5">
                    <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
                      {leave.days} Days
                    </span>
                  </td>

                  <td className="px-6 py-5">
                    <LeaveStatusBadge
                      status={
                        leave.status
                      }
                    />
                  </td>

                  <td className="px-6 py-5">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() =>
                          onEdit(
                            leave
                          )
                        }
                        className="rounded-xl border border-indigo-200 bg-indigo-50 p-2 text-indigo-700 transition hover:bg-indigo-100"
                      >
                        <EditOutlined fontSize="small" />
                      </button>

                      {canApprove &&
                        leave.status ===
                          "pending" && (
                          <>
                            <button
                              disabled={
                                updatingId ===
                                leave._id
                              }
                              onClick={() =>
                                onApprove(
                                  leave
                                )
                              }
                              className="rounded-xl border border-emerald-200 bg-emerald-50 p-2 text-emerald-700 transition hover:bg-emerald-100 disabled:opacity-50"
                            >
                              <CheckRounded fontSize="small" />
                            </button>

                            <button
                              disabled={
                                updatingId ===
                                leave._id
                              }
                              onClick={() =>
                                onReject(
                                  leave
                                )
                              }
                              className="rounded-xl border border-rose-200 bg-rose-50 p-2 text-rose-700 transition hover:bg-rose-100 disabled:opacity-50"
                            >
                              <CloseRounded fontSize="small" />
                            </button>
                          </>
                        )}
                    </div>
                  </td>
                </motion.tr>
              )
            )}
          </tbody>
        </table>
      </div>

      <footer className="flex flex-col gap-4 border-t border-slate-200 px-6 py-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="text-sm text-slate-500">
          Showing{" "}
          <strong>
            {firstRecord}
          </strong>{" "}
          to{" "}
          <strong>
            {lastRecord}
          </strong>{" "}
          of{" "}
          <strong>
            {pagination.total}
          </strong>{" "}
          requests
        </div>

        <div className="flex items-center gap-3">
          <select
            value={limit}
            onChange={(e) =>
              onLimitChange(
                Number(
                  e.target.value
                )
              )
            }
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
          >
            {pageSizeOptions.map(
              (size) => (
                <option
                  key={size}
                  value={size}
                >
                  {size}
                </option>
              )
            )}
          </select>

          <div className="flex gap-2">
            {visiblePages.map(
              (
                pageNumber
              ) => (
                <button
                  key={pageNumber}
                  onClick={() =>
                    onPageChange(
                      pageNumber
                    )
                  }
                  className={`h-9 min-w-9 rounded-xl text-sm font-bold ${
                    page ===
                    pageNumber
                      ? "bg-indigo-600 text-white"
                      : "border border-slate-200 bg-white text-slate-700"
                  }`}
                >
                  {pageNumber}
                </button>
              )
            )}
          </div>
        </div>
      </footer>
    </section>
     
  );
};

export default LeaveTable;