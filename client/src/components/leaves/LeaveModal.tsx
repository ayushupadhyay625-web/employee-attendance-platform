import {
  AccessTimeRounded,
  CalendarMonthRounded,
  CloseRounded,
  EventNoteRounded,
  PersonOutlineRounded,
} from "@mui/icons-material";
import {
  AnimatePresence,
  motion,
} from "framer-motion";
import {
  useEffect,
  useMemo,
  type FormEvent,
} from "react";

import type {
  LeaveRecord,
} from "./LeaveTable";

export type LeaveDurationType =
  | "full-day"
  | "first-half"
  | "second-half";

export interface LeaveFormData {
  employeeId: string;
  leaveType: string;
  startDate: string;
  endDate: string;
  durationType: LeaveDurationType;
  reason: string;
}

export interface LeaveEmployeeOption {
  _id: string;
  employeeId: string;
  name: string;
  email?: string;
  department?: string;
}

type LeaveModalProps = {
  open: boolean;
  editingLeave: LeaveRecord | null;

  formData: LeaveFormData;

  leaveTypes: string[];
  employees?: LeaveEmployeeOption[];

  submitting: boolean;
  error: string;

  canSelectEmployee?: boolean;

  onClose: () => void;

  onSubmit: (
    event: FormEvent<HTMLFormElement>
  ) => void;

  onChange: (
    field: keyof LeaveFormData,
    value: string
  ) => void;
};

const formatDateForInput = (
  value: string
): string => {
  if (!value) {
    return "";
  }

  const date = new Date(value);

  if (
    Number.isNaN(
      date.getTime()
    )
  ) {
    return value.slice(0, 10);
  }

  const year =
    date.getFullYear();

  const month = String(
    date.getMonth() + 1
  ).padStart(2, "0");

  const day = String(
    date.getDate()
  ).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const calculateLeaveDays = (
  startDate: string,
  endDate: string,
  durationType: LeaveDurationType
): number => {
  if (
    !startDate ||
    !endDate
  ) {
    return 0;
  }

  const start =
    new Date(
      `${startDate}T00:00:00`
    );

  const end =
    new Date(
      `${endDate}T00:00:00`
    );

  if (
    Number.isNaN(
      start.getTime()
    ) ||
    Number.isNaN(
      end.getTime()
    ) ||
    end < start
  ) {
    return 0;
  }

  if (
    durationType !==
    "full-day"
  ) {
    return 0.5;
  }

  const millisecondsPerDay =
    1000 * 60 * 60 * 24;

  const difference =
    Math.floor(
      (end.getTime() -
        start.getTime()) /
        millisecondsPerDay
    );

  return difference + 1;
};

const LeaveModal = ({
  open,
  editingLeave,
  formData,
  leaveTypes,
  employees = [],
  submitting,
  error,
  canSelectEmployee = false,
  onClose,
  onSubmit,
  onChange,
}: LeaveModalProps) => {
  const today = useMemo(
    () =>
      new Date()
        .toISOString()
        .slice(0, 10),
    []
  );

  const normalizedStartDate =
    formatDateForInput(
      formData.startDate
    );

  const normalizedEndDate =
    formatDateForInput(
      formData.endDate
    );

  const calculatedDays =
    calculateLeaveDays(
      normalizedStartDate,
      normalizedEndDate,
      formData.durationType
    );

  const selectedEmployee =
    useMemo(
      () =>
        employees.find(
          (employee) =>
            employee._id ===
              formData.employeeId ||
            employee.employeeId ===
              formData.employeeId
        ),
      [
        employees,
        formData.employeeId,
      ]
    );

  useEffect(() => {
    if (!open) {
      return;
    }

    const handleKeyDown = (
      event: KeyboardEvent
    ) => {
      if (
        event.key ===
          "Escape" &&
        !submitting
      ) {
        onClose();
      }
    };

    window.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      window.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, [
    open,
    submitting,
    onClose,
  ]);

  useEffect(() => {
    if (
      formData.durationType !==
        "full-day" &&
      normalizedStartDate &&
      normalizedEndDate !==
        normalizedStartDate
    ) {
      onChange(
        "endDate",
        normalizedStartDate
      );
    }
  }, [
    formData.durationType,
    normalizedStartDate,
    normalizedEndDate,
    onChange,
  ]);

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
          className="fixed inset-0 z-[120] flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-md"
          onMouseDown={(
            event
          ) => {
            if (
              event.target ===
                event.currentTarget &&
              !submitting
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
              y: 20,
              scale: 0.97,
            }}
            transition={{
              duration: 0.28,
              ease: "easeOut",
            }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="leave-modal-title"
            className="relative my-auto max-h-[94vh] w-full max-w-3xl overflow-y-auto rounded-[30px] border border-white/70 bg-white/95 shadow-[0_30px_100px_rgba(15,23,42,0.3)]"
          >
            <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-indigo-500/15 blur-[80px]" />

            <div className="pointer-events-none absolute -bottom-24 -left-20 h-64 w-64 rounded-full bg-cyan-400/10 blur-[90px]" />

            <header className="sticky top-0 z-20 flex items-start justify-between gap-4 border-b border-slate-200/70 bg-white/90 px-6 py-6 backdrop-blur-2xl sm:px-8">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/25">
                  <EventNoteRounded className="!text-[25px]" />
                </div>

                <div>
                  <h2
                    id="leave-modal-title"
                    className="text-xl font-bold tracking-[-0.03em] text-slate-900 sm:text-2xl"
                  >
                    {editingLeave
                      ? "Edit Leave Request"
                      : "Apply for Leave"}
                  </h2>

                  <p className="mt-1 max-w-xl text-sm leading-6 text-slate-500">
                    {editingLeave
                      ? "Update the leave dates, type, duration, or reason."
                      : "Enter the required details to submit a new leave request."}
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
                aria-label="Close leave modal"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-500 shadow-sm transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <CloseRounded />
              </motion.button>
            </header>

            <form
              onSubmit={onSubmit}
              className="relative z-10 px-6 py-6 sm:px-8"
            >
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
                  className="mb-6 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700"
                >
                  {error}
                </motion.div>
              ) : null}

              <div className="grid gap-5 md:grid-cols-2">
                {canSelectEmployee ? (
                  <label className="space-y-2 md:col-span-2">
                    <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.1em] text-slate-500">
                      <PersonOutlineRounded className="!text-[17px]" />
                      Employee
                    </span>

                    <select
                      required
                      value={
                        formData.employeeId
                      }
                      onChange={(
                        event
                      ) =>
                        onChange(
                          "employeeId",
                          event.target
                            .value
                        )
                      }
                      disabled={
                        submitting
                      }
                      className="min-h-[52px] w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 text-sm font-semibold text-slate-700 outline-none transition focus:border-indigo-300 focus:bg-white focus:shadow-[0_10px_28px_rgba(99,102,241,0.12)] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <option value="">
                        Select an employee
                      </option>

                      {employees.map(
                        (
                          employee
                        ) => (
                          <option
                            key={
                              employee._id
                            }
                            value={
                              employee._id
                            }
                          >
                            {
                              employee.name
                            }{" "}
                            (
                            {
                              employee.employeeId
                            }
                            )
                          </option>
                        )
                      )}
                    </select>

                    {selectedEmployee ? (
                      <p className="text-xs text-slate-500">
                        {selectedEmployee.department ||
                          "No department specified"}
                        {selectedEmployee.email
                          ? ` • ${selectedEmployee.email}`
                          : ""}
                      </p>
                    ) : null}
                  </label>
                ) : null}

                <label className="space-y-2 md:col-span-2">
                  <span className="text-xs font-bold uppercase tracking-[0.1em] text-slate-500">
                    Leave Type
                  </span>

                  <select
                    required
                    value={
                      formData.leaveType
                    }
                    onChange={(
                      event
                    ) =>
                      onChange(
                        "leaveType",
                        event.target
                          .value
                      )
                    }
                    disabled={
                      submitting
                    }
                    className="min-h-[52px] w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 text-sm font-semibold text-slate-700 outline-none transition focus:border-indigo-300 focus:bg-white focus:shadow-[0_10px_28px_rgba(99,102,241,0.12)] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <option value="">
                      Select leave type
                    </option>

                    {leaveTypes.map(
                      (
                        leaveType
                      ) => (
                        <option
                          key={
                            leaveType
                          }
                          value={
                            leaveType
                          }
                        >
                          {
                            leaveType
                          }
                        </option>
                      )
                    )}
                  </select>
                </label>

                <label className="space-y-2">
                  <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.1em] text-slate-500">
                    <CalendarMonthRounded className="!text-[17px]" />
                    Start Date
                  </span>

                  <input
                    required
                    type="date"
                    min={
                      editingLeave
                        ? undefined
                        : today
                    }
                    value={
                      normalizedStartDate
                    }
                    onChange={(
                      event
                    ) => {
                      const value =
                        event.target
                          .value;

                      onChange(
                        "startDate",
                        value
                      );

                      if (
                        !normalizedEndDate ||
                        normalizedEndDate <
                          value ||
                        formData.durationType !==
                          "full-day"
                      ) {
                        onChange(
                          "endDate",
                          value
                        );
                      }
                    }}
                    disabled={
                      submitting
                    }
                    className="min-h-[52px] w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 text-sm font-semibold text-slate-700 outline-none transition focus:border-indigo-300 focus:bg-white focus:shadow-[0_10px_28px_rgba(99,102,241,0.12)] disabled:cursor-not-allowed disabled:opacity-60"
                  />
                </label>

                <label className="space-y-2">
                  <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.1em] text-slate-500">
                    <CalendarMonthRounded className="!text-[17px]" />
                    End Date
                  </span>

                  <input
                    required
                    type="date"
                    min={
                      normalizedStartDate ||
                      (editingLeave
                        ? undefined
                        : today)
                    }
                    value={
                      normalizedEndDate
                    }
                    onChange={(
                      event
                    ) =>
                      onChange(
                        "endDate",
                        event.target
                          .value
                      )
                    }
                    disabled={
                      submitting ||
                      formData.durationType !==
                        "full-day"
                    }
                    className="min-h-[52px] w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 text-sm font-semibold text-slate-700 outline-none transition focus:border-indigo-300 focus:bg-white focus:shadow-[0_10px_28px_rgba(99,102,241,0.12)] disabled:cursor-not-allowed disabled:opacity-60"
                  />
                </label>

                <fieldset className="space-y-3 md:col-span-2">
                  <legend className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.1em] text-slate-500">
                    <AccessTimeRounded className="!text-[17px]" />
                    Leave Duration
                  </legend>

                  <div className="grid gap-3 sm:grid-cols-3">
                    {[
                      {
                        value:
                          "full-day",
                        label:
                          "Full Day",
                        description:
                          "Complete working day",
                      },
                      {
                        value:
                          "first-half",
                        label:
                          "First Half",
                        description:
                          "Morning half-day",
                      },
                      {
                        value:
                          "second-half",
                        label:
                          "Second Half",
                        description:
                          "Afternoon half-day",
                      },
                    ].map(
                      (
                        option
                      ) => {
                        const selected =
                          formData.durationType ===
                          option.value;

                        return (
                          <label
                            key={
                              option.value
                            }
                            className={`cursor-pointer rounded-2xl border p-4 transition ${
                              selected
                                ? "border-indigo-300 bg-indigo-50 shadow-[0_10px_25px_rgba(99,102,241,0.1)]"
                                : "border-slate-200 bg-slate-50/70 hover:border-slate-300 hover:bg-white"
                            } ${
                              submitting
                                ? "cursor-not-allowed opacity-60"
                                : ""
                            }`}
                          >
                            <input
                              type="radio"
                              name="durationType"
                              value={
                                option.value
                              }
                              checked={
                                selected
                              }
                              disabled={
                                submitting
                              }
                              onChange={(
                                event
                              ) =>
                                onChange(
                                  "durationType",
                                  event.target
                                    .value
                                )
                              }
                              className="sr-only"
                            />

                            <span
                              className={`text-sm font-bold ${
                                selected
                                  ? "text-indigo-700"
                                  : "text-slate-800"
                              }`}
                            >
                              {
                                option.label
                              }
                            </span>

                            <span className="mt-1 block text-xs leading-5 text-slate-500">
                              {
                                option.description
                              }
                            </span>
                          </label>
                        );
                      }
                    )}
                  </div>
                </fieldset>

                <label className="space-y-2 md:col-span-2">
                  <span className="text-xs font-bold uppercase tracking-[0.1em] text-slate-500">
                    Reason for Leave
                  </span>

                  <textarea
                    required
                    rows={5}
                    minLength={5}
                    maxLength={500}
                    value={
                      formData.reason
                    }
                    onChange={(
                      event
                    ) =>
                      onChange(
                        "reason",
                        event.target
                          .value
                      )
                    }
                    disabled={
                      submitting
                    }
                    placeholder="Briefly explain the reason for your leave request..."
                    className="w-full resize-none rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-4 text-sm font-medium leading-6 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-300 focus:bg-white focus:shadow-[0_10px_28px_rgba(99,102,241,0.12)] disabled:cursor-not-allowed disabled:opacity-60"
                  />

                  <div className="flex justify-end">
                    <span
                      className={`text-xs ${
                        formData.reason
                          .length >
                        450
                          ? "font-semibold text-amber-600"
                          : "text-slate-400"
                      }`}
                    >
                      {
                        formData.reason
                          .length
                      }
                      /500
                    </span>
                  </div>
                </label>
              </div>

              <div className="mt-6 rounded-2xl border border-indigo-100 bg-indigo-50/70 p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.1em] text-indigo-500">
                      Requested Duration
                    </p>

                    <p className="mt-1 text-sm font-semibold text-slate-700">
                      {normalizedStartDate &&
                      normalizedEndDate
                        ? `${normalizedStartDate} to ${normalizedEndDate}`
                        : "Select the leave dates"}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-white px-4 py-3 text-center shadow-sm">
                    <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">
                      Total
                    </p>

                    <p className="mt-1 text-lg font-bold text-indigo-700">
                      {calculatedDays}{" "}
                      {calculatedDays ===
                      1
                        ? "Day"
                        : "Days"}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-7 flex flex-col-reverse gap-3 border-t border-slate-200/70 pt-6 sm:flex-row sm:justify-end">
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
                  disabled={
                    submitting ||
                    calculatedDays <= 0
                  }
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
                  className="min-h-[48px] rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 text-sm font-bold text-white shadow-lg shadow-indigo-500/25 transition disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting
                    ? "Saving Request..."
                    : editingLeave
                      ? "Update Request"
                      : "Submit Request"}
                </motion.button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
};

export default LeaveModal;