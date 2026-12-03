import {
  EditOutlined,
  MailOutlineRounded,
  ToggleOffOutlined,
  ToggleOnOutlined,
} from "@mui/icons-material";
import { motion } from "framer-motion";

import type {
  EmployeeRecord,
} from "./EmployeesTable";

type EmployeesGridProps = {
  employees: EmployeeRecord[];
  updatingStatusId: string | null;

  onEdit: (employee: EmployeeRecord) => void;
  onToggleStatus: (employee: EmployeeRecord) => void;
};

const getRoleLabel = (
  role: EmployeeRecord["role"]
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

const EmployeesGrid = ({
  employees,
  updatingStatusId,
  onEdit,
  onToggleStatus,
}: EmployeesGridProps) => {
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
      className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3"
    >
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
            <motion.article
              key={employee._id}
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
                delay:
                  0.06 +
                  index * 0.055,
              }}
              whileHover={{
                y: -6,
              }}
              className="group relative overflow-hidden rounded-[26px] border border-white/70 bg-white/80 p-5 shadow-[0_18px_50px_rgba(15,23,42,0.08)] backdrop-blur-2xl"
            >
              <div className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full bg-indigo-500/12 blur-[50px]" />

              <div className="relative z-10">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-[22px] bg-gradient-to-br from-indigo-500 to-violet-600 text-lg font-bold text-white shadow-lg shadow-indigo-500/20">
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
                </div>

                <div className="mt-5">
                  <h3 className="truncate text-lg font-bold tracking-[-0.025em] text-slate-900">
                    {employee.name}
                  </h3>

                  <div className="mt-2 flex min-w-0 items-center gap-2 text-sm text-slate-500">
                    <MailOutlineRounded className="!text-[18px] shrink-0 text-slate-400" />

                    <span className="truncate">
                      {employee.email}
                    </span>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div className="rounded-2xl border border-slate-100 bg-slate-50/75 p-3">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.11em] text-slate-400">
                      Employee ID
                    </p>

                    <p className="mt-2 truncate text-sm font-bold text-slate-800">
                      {
                        employee.employeeId
                      }
                    </p>
                  </div>

                  <div className="rounded-2xl border border-slate-100 bg-slate-50/75 p-3">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.11em] text-slate-400">
                      Department
                    </p>

                    <p className="mt-2 truncate text-sm font-bold text-slate-800">
                      {employee.department ||
                        "-"}
                    </p>
                  </div>

                  <div className="col-span-2 rounded-2xl border border-slate-100 bg-slate-50/75 p-3">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.11em] text-slate-400">
                      Designation
                    </p>

                    <p className="mt-2 truncate text-sm font-bold text-slate-800">
                      {employee.designation ||
                        "-"}
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-200/70 pt-4">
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

                  <div className="flex items-center gap-2">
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
                      className={`inline-flex h-[38px] w-[38px] items-center justify-center rounded-xl border transition disabled:cursor-not-allowed disabled:opacity-50 ${
                        employee.isActive
                          ? "border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
                          : "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                      }`}
                      aria-label={
                        employee.isActive
                          ? "Deactivate employee"
                          : "Activate employee"
                      }
                    >
                      {employee.isActive ? (
                        <ToggleOffOutlined className="!text-[20px]" />
                      ) : (
                        <ToggleOnOutlined className="!text-[20px]" />
                      )}
                    </motion.button>
                  </div>
                </div>
              </div>

              <div className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 rotate-12 bg-gradient-to-r from-transparent via-white/60 to-transparent opacity-0 transition-all duration-700 group-hover:left-[120%] group-hover:opacity-100" />
            </motion.article>
          );
        }
      )}
    </motion.section>
  );
};

export default EmployeesGrid;