import {
  EditOutlined,
  GroupsOutlined,
  ToggleOffOutlined,
  ToggleOnOutlined,
} from "@mui/icons-material";
import { motion } from "framer-motion";

export type EmployeeRole =
  | "admin"
  | "teamLead"
  | "employee";

export interface EmployeeRecord {
  _id: string;
  employeeId: string;
  name: string;
  email: string;
  department: string;
  designation: string;
  role: EmployeeRole;
  isActive: boolean;
  createdAt?: string;
  avatar?: string;
  profileImage?: string;
  profilePicture?: string;
  image?: string;
}

export interface EmployeePaginationData {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

type EmployeesTableProps = {
  employees: EmployeeRecord[];
  pagination: EmployeePaginationData;
  page: number;
  limit: number;
  visiblePages: number[];
  updatingStatusId: string | null;
  pageSizeOptions: number[];

  onEdit: (employee: EmployeeRecord) => void;
  onToggleStatus: (employee: EmployeeRecord) => void;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
};

const getRoleLabel = (
  role: EmployeeRole
) => {
  if (role === "teamLead") {
    return "Team Lead";
  }

  return (
    role.charAt(0).toUpperCase() +
    role.slice(1)
  );
};

const getEmployeeAvatar = (
  employee: EmployeeRecord
): string | undefined =>
  employee.avatar ||
  employee.profileImage ||
  employee.profilePicture ||
  employee.image ||
  undefined;

const getInitials = (
  name: string
): string => {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (parts.length === 0) {
    return "U";
  }

  if (parts.length === 1) {
    return parts[0]
      .charAt(0)
      .toUpperCase();
  }

  return `${parts[0].charAt(0)}${parts[
    parts.length - 1
  ].charAt(0)}`.toUpperCase();
};

const EmployeesTable = ({
  employees,
  pagination,
  page,
  limit,
  visiblePages,
  updatingStatusId,
  pageSizeOptions,
  onEdit,
  onToggleStatus,
  onPageChange,
  onLimitChange,
}: EmployeesTableProps) => {
  const firstRecordNumber =
    pagination.total === 0
      ? 0
      : (page - 1) *
          limit +
        1;

  const lastRecordNumber =
    Math.min(
      page * limit,
      pagination.total
    );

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
        delay: 0.24,
      }}
      className="overflow-hidden rounded-[28px] border border-white/70 bg-white/80 shadow-[0_18px_50px_rgba(15,23,42,0.08)] backdrop-blur-2xl"
    >
      <header className="flex flex-col gap-4 border-b border-slate-200/70 px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/20">
            <GroupsOutlined className="!text-[22px]" />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-bold tracking-[-0.025em] text-slate-900">
                Employees
              </h2>

              <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-700">
                {pagination.total} records
              </span>
            </div>

            <p className="mt-1 text-xs text-slate-500">
              Manage employee accounts, roles, and status.
            </p>
          </div>
        </div>
      </header>

      <div className="overflow-x-auto">
        <table className="min-w-[1180px] w-full border-collapse">
          <thead>
            <tr className="border-b border-slate-200/80 bg-slate-50/80">
              {[
                "Employee",
                "Employee ID",
                "Department",
                "Designation",
                "Role",
                "Status",
                "Actions",
              ].map((heading) => (
                <th
                  key={heading}
                  className="px-5 py-4 text-left text-[10px] font-bold uppercase tracking-[0.13em] text-slate-400"
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {employees.map(
              (
                employee,
                index
              ) => {
                const avatar =
                  getEmployeeAvatar(
                    employee
                  );

                return (
                  <motion.tr
                    key={employee._id}
                    initial={{
                      opacity: 0,
                      y: 8,
                    }}
                    animate={{
                      opacity: 1,
                      y: 0,
                    }}
                    transition={{
                      duration: 0.3,
                      delay:
                        index * 0.035,
                    }}
                    className="group border-b border-slate-100 transition-colors last:border-b-0 hover:bg-indigo-50/35"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-sm font-bold text-white shadow-md shadow-indigo-500/15">
                          {avatar ? (
                            <img
                              src={avatar}
                              alt={employee.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <span>
                              {getInitials(
                                employee.name
                              )}
                            </span>
                          )}
                        </div>

                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-slate-800">
                            {
                              employee.name
                            }
                          </p>

                          <p className="mt-1 max-w-[220px] truncate text-xs text-slate-400">
                            {
                              employee.email
                            }
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <span className="inline-flex rounded-full border border-blue-100 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
                        {
                          employee.employeeId
                        }
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span className="inline-flex rounded-full border border-cyan-100 bg-cyan-50 px-3 py-1.5 text-xs font-semibold text-cyan-700">
                        {employee.department ||
                          "-"}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-sm font-medium text-slate-600">
                      {employee.designation ||
                        "-"}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ${
                          employee.role ===
                          "admin"
                            ? "bg-violet-50 text-violet-700"
                            : employee.role ===
                                "teamLead"
                              ? "bg-amber-50 text-amber-700"
                              : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {getRoleLabel(
                          employee.role
                        )}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${
                          employee.isActive
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-rose-50 text-rose-700"
                        }`}
                      >
                        <span
                          className={`h-2 w-2 rounded-full ${
                            employee.isActive
                              ? "bg-emerald-500"
                              : "bg-rose-500"
                          }`}
                        />

                        {employee.isActive
                          ? "Active"
                          : "Inactive"}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <motion.button
                          type="button"
                          onClick={() =>
                            onEdit(
                              employee
                            )
                          }
                          whileHover={{
                            y: -2,
                          }}
                          whileTap={{
                            scale: 0.96,
                          }}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100"
                        >
                          <EditOutlined className="!text-[17px]" />
                          Edit
                        </motion.button>

                        <motion.button
                          type="button"
                          disabled={
                            updatingStatusId ===
                            employee._id
                          }
                          onClick={() =>
                            onToggleStatus(
                              employee
                            )
                          }
                          whileHover={{
                            y: -2,
                          }}
                          whileTap={{
                            scale: 0.96,
                          }}
                          className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                            employee.isActive
                              ? "border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
                              : "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                          }`}
                        >
                          {employee.isActive ? (
                            <ToggleOffOutlined className="!text-[18px]" />
                          ) : (
                            <ToggleOnOutlined className="!text-[18px]" />
                          )}

                          {updatingStatusId ===
                          employee._id
                            ? "Updating..."
                            : employee.isActive
                              ? "Deactivate"
                              : "Activate"}
                        </motion.button>
                      </div>
                    </td>
                  </motion.tr>
                );
              }
            )}
          </tbody>
        </table>
      </div>

      <footer className="flex flex-col gap-4 border-t border-slate-200/70 bg-slate-50/55 px-5 py-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <p className="text-xs text-slate-500">
            Showing{" "}
            <strong className="text-slate-800">
              {firstRecordNumber}
            </strong>{" "}
            to{" "}
            <strong className="text-slate-800">
              {lastRecordNumber}
            </strong>{" "}
            of{" "}
            <strong className="text-slate-800">
              {pagination.total}
            </strong>{" "}
            employees
          </p>

          <label className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <span>Rows:</span>

            <select
              value={limit}
              onChange={(event) =>
                onLimitChange(
                  Number(
                    event.target.value
                  )
                )
              }
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 outline-none"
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
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() =>
              onPageChange(1)
            }
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 shadow-sm transition hover:border-indigo-200 hover:text-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            First
          </button>

          <button
            type="button"
            disabled={page <= 1}
            onClick={() =>
              onPageChange(
                Math.max(
                  1,
                  page - 1
                )
              )
            }
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 shadow-sm transition hover:border-indigo-200 hover:text-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Previous
          </button>

          {visiblePages.map(
            (pageNumber) => (
              <button
                key={pageNumber}
                type="button"
                onClick={() =>
                  onPageChange(
                    pageNumber
                  )
                }
                className={`h-9 min-w-9 rounded-xl px-3 text-xs font-bold transition ${
                  pageNumber === page
                    ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-500/20"
                    : "border border-slate-200 bg-white text-slate-600 hover:border-indigo-200 hover:text-indigo-700"
                }`}
              >
                {pageNumber}
              </button>
            )
          )}

          <button
            type="button"
            disabled={
              page >=
              pagination.pages
            }
            onClick={() =>
              onPageChange(
                Math.min(
                  pagination.pages,
                  page + 1
                )
              )
            }
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 shadow-sm transition hover:border-indigo-200 hover:text-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next
          </button>

          <button
            type="button"
            disabled={
              page >=
              pagination.pages
            }
            onClick={() =>
              onPageChange(
                pagination.pages
              )
            }
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 shadow-sm transition hover:border-indigo-200 hover:text-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Last
          </button>
        </div>
      </footer>
    </motion.section>
  );
};

export default EmployeesTable;