import {
  CloseRounded,
  PersonAddAltRounded,
} from "@mui/icons-material";
import {
  AnimatePresence,
  motion,
} from "framer-motion";
import type {
  FormEvent,
} from "react";

import type {
  EmployeeRecord,
  EmployeeRole,
} from "./EmployeesTable";

export interface EmployeeFormData {
  employeeId: string;
  name: string;
  email: string;
  department: string;
  designation: string;
  role: EmployeeRole;
  password: string;
}

type EmployeeModalProps = {
  open: boolean;
  editingEmployee: EmployeeRecord | null;
  formData: EmployeeFormData;
  submitting: boolean;
  error: string;

  onClose: () => void;
  onSubmit: (
    event: FormEvent<HTMLFormElement>
  ) => void;
  onChange: (
    field: keyof EmployeeFormData,
    value: string
  ) => void;
};

const EmployeeModal = ({
  open,
  editingEmployee,
  formData,
  submitting,
  error,
  onClose,
  onSubmit,
  onChange,
}: EmployeeModalProps) => {
  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          initial={{
            opacity: 0,
          }}
          animate={{
            opacity: 1,
          }}
          exit={{
            opacity: 0,
          }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-md"
          onMouseDown={(event) => {
            if (
              event.target ===
              event.currentTarget
            ) {
              onClose();
            }
          }}
        >
          <motion.div
            initial={{
              opacity: 0,
              y: 28,
              scale: 0.96,
            }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
            }}
            exit={{
              opacity: 0,
              y: 24,
              scale: 0.96,
            }}
            transition={{
              duration: 0.28,
              ease: "easeOut",
            }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="employee-modal-title"
            className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-[30px] border border-white/70 bg-white/95 shadow-[0_30px_100px_rgba(15,23,42,0.25)]"
          >
            <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-indigo-500/14 blur-[70px]" />

            <header className="relative z-10 flex items-start justify-between gap-4 border-b border-slate-200/70 px-6 py-6 sm:px-8">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/20">
                  <PersonAddAltRounded className="!text-[24px]" />
                </div>

                <div>
                  <h2
                    id="employee-modal-title"
                    className="text-xl font-bold tracking-[-0.025em] text-slate-900"
                  >
                    {editingEmployee
                      ? "Edit Employee"
                      : "Add Employee"}
                  </h2>

                  <p className="mt-1 text-sm leading-6 text-slate-500">
                    {editingEmployee
                      ? "Update employee account details, role, and department."
                      : "Create a new employee account for your organization."}
                  </p>
                </div>
              </div>

              <motion.button
                type="button"
                onClick={onClose}
                disabled={submitting}
                whileHover={{
                  rotate: 6,
                  scale: 1.05,
                }}
                whileTap={{
                  scale: 0.94,
                }}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-500 shadow-sm transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-50"
                aria-label="Close"
              >
                <CloseRounded />
              </motion.button>
            </header>

            <div className="relative z-10 px-6 py-6 sm:px-8">
              {error ? (
                <motion.div
                  initial={{
                    opacity: 0,
                    y: -6,
                  }}
                  animate={{
                    opacity: 1,
                    y: 0,
                  }}
                  className="mb-5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
                >
                  {error}
                </motion.div>
              ) : null}

              <form
                onSubmit={onSubmit}
                className="grid gap-5 md:grid-cols-2"
              >
                <label className="space-y-2">
                  <span className="text-xs font-bold uppercase tracking-[0.1em] text-slate-500">
                    Employee ID
                  </span>

                  <input
                    required
                    value={
                      formData.employeeId
                    }
                    onChange={(event) =>
                      onChange(
                        "employeeId",
                        event.target.value
                      )
                    }
                    placeholder="EMP-001"
                    className="min-h-[52px] w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 text-sm font-medium text-slate-800 outline-none transition focus:border-indigo-300 focus:bg-white focus:shadow-[0_10px_28px_rgba(99,102,241,0.12)]"
                  />
                </label>

                <label className="space-y-2">
                  <span className="text-xs font-bold uppercase tracking-[0.1em] text-slate-500">
                    Full Name
                  </span>

                  <input
                    required
                    value={formData.name}
                    onChange={(event) =>
                      onChange(
                        "name",
                        event.target.value
                      )
                    }
                    placeholder="Employee full name"
                    className="min-h-[52px] w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 text-sm font-medium text-slate-800 outline-none transition focus:border-indigo-300 focus:bg-white focus:shadow-[0_10px_28px_rgba(99,102,241,0.12)]"
                  />
                </label>

                <label className="space-y-2 md:col-span-2">
                  <span className="text-xs font-bold uppercase tracking-[0.1em] text-slate-500">
                    Email Address
                  </span>

                  <input
                    required
                    type="email"
                    value={formData.email}
                    onChange={(event) =>
                      onChange(
                        "email",
                        event.target.value
                      )
                    }
                    placeholder="employee@company.com"
                    className="min-h-[52px] w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 text-sm font-medium text-slate-800 outline-none transition focus:border-indigo-300 focus:bg-white focus:shadow-[0_10px_28px_rgba(99,102,241,0.12)]"
                  />
                </label>

                <label className="space-y-2">
                  <span className="text-xs font-bold uppercase tracking-[0.1em] text-slate-500">
                    Department
                  </span>

                  <input
                    required
                    value={
                      formData.department
                    }
                    onChange={(event) =>
                      onChange(
                        "department",
                        event.target.value
                      )
                    }
                    placeholder="Engineering"
                    className="min-h-[52px] w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 text-sm font-medium text-slate-800 outline-none transition focus:border-indigo-300 focus:bg-white focus:shadow-[0_10px_28px_rgba(99,102,241,0.12)]"
                  />
                </label>

                <label className="space-y-2">
                  <span className="text-xs font-bold uppercase tracking-[0.1em] text-slate-500">
                    Designation
                  </span>

                  <input
                    required
                    value={
                      formData.designation
                    }
                    onChange={(event) =>
                      onChange(
                        "designation",
                        event.target.value
                      )
                    }
                    placeholder="Software Engineer"
                    className="min-h-[52px] w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 text-sm font-medium text-slate-800 outline-none transition focus:border-indigo-300 focus:bg-white focus:shadow-[0_10px_28px_rgba(99,102,241,0.12)]"
                  />
                </label>

                <label className="space-y-2">
                  <span className="text-xs font-bold uppercase tracking-[0.1em] text-slate-500">
                    Role
                  </span>

                  <select
                    value={formData.role}
                    onChange={(event) =>
                      onChange(
                        "role",
                        event.target
                          .value as EmployeeRole
                      )
                    }
                    className="min-h-[52px] w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 text-sm font-semibold text-slate-700 outline-none transition focus:border-indigo-300 focus:bg-white"
                  >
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
                </label>

                <label className="space-y-2">
                  <span className="text-xs font-bold uppercase tracking-[0.1em] text-slate-500">
                    Password
                  </span>

                  <input
                    type="password"
                    required={
                      !editingEmployee
                    }
                    minLength={6}
                    value={
                      formData.password
                    }
                    onChange={(event) =>
                      onChange(
                        "password",
                        event.target.value
                      )
                    }
                    placeholder={
                      editingEmployee
                        ? "Leave blank to keep unchanged"
                        : "Minimum 6 characters"
                    }
                    className="min-h-[52px] w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 text-sm font-medium text-slate-800 outline-none transition focus:border-indigo-300 focus:bg-white focus:shadow-[0_10px_28px_rgba(99,102,241,0.12)]"
                  />
                </label>

                <div className="md:col-span-2 flex flex-col-reverse gap-3 border-t border-slate-200/70 pt-5 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={onClose}
                    disabled={submitting}
                    className="min-h-[48px] rounded-2xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-600 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Cancel
                  </button>

                  <motion.button
                    type="submit"
                    disabled={submitting}
                    whileHover={
                      submitting
                        ? undefined
                        : {
                            y: -2,
                          }
                    }
                    whileTap={
                      submitting
                        ? undefined
                        : {
                            scale: 0.97,
                          }
                    }
                    className="min-h-[48px] rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {submitting
                      ? "Saving..."
                      : editingEmployee
                        ? "Update Employee"
                        : "Add Employee"}
                  </motion.button>
                </div>
              </form>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
};

export default EmployeeModal;