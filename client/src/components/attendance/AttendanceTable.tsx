import {
  AccessTimeRounded,
  CalendarMonthRounded,
  CheckCircleRounded,
  FingerprintRounded,
  GpsFixedRounded,
  LoginRounded,
  QrCodeScannerRounded,
  ScheduleRounded,
} from "@mui/icons-material";
import { AnimatePresence, motion } from "framer-motion";

import AttendanceSkeleton from "./AttendanceSkeleton";

/*
|--------------------------------------------------------------------------
| Types
|--------------------------------------------------------------------------
*/

export type AttendanceStatus =
  | "present"
  | "late"
  | "half-day"
  | "absent"
  | string;

export type AttendanceMethod =
  | "manual"
  | "gps"
  | "qr"
  | "login"
  | string;

export interface AttendanceEmployeeDetails {
  _id?: string;
  name?: string;
  email?: string;
  employeeId?: string;
  department?: string;
  designation?: string;
  role?: string;
}

export interface AttendanceRecord {
  _id: string;

  employee?:
    | AttendanceEmployeeDetails
    | string
    | null;

  employeeDetails?:
    | AttendanceEmployeeDetails
    | null;

  employeeName?: string;
  employeeCode?: string;
  department?: string;
  designation?: string;

  date: string;

  checkIn:
    | string
    | {
        time?: string;
        method?: string;
      }
    | null;

  checkOut:
    | string
    | {
        time?: string;
        method?: string;
      }
    | null;

  workMinutes?: number;
  workHours?: number;

  status: AttendanceStatus;

  attendanceMethod?:
    | AttendanceMethod
    | string;

  method?:
    | AttendanceMethod
    | string;

  location?: {
    latitude?: number;
    longitude?: number;
    address?: string;
  };
}

export interface AttendancePaginationData {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

type AttendanceStatistics = {
  present: number;
  late: number;
  absent: number;
  halfDay: number;
  totalWorkHours: string;
};

type AttendanceTableProps = {
  records: AttendanceRecord[];
  loading: boolean;

  statistics: AttendanceStatistics;

  pagination: AttendancePaginationData;

  page: number;
  pageSize: number;

  pageSizeOptions?: number[];

  visiblePageNumbers: number[];

  firstRecordNumber: number;
  lastRecordNumber: number;

  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
};

/*
|--------------------------------------------------------------------------
| Helpers
|--------------------------------------------------------------------------
*/

const getAttendanceTimeValue = (
  value:
    | string
    | {
        time?: string;
      }
    | null
    | undefined
) => {
  if (!value) {
    return null;
  }

  if (typeof value === "string") {
    return value;
  }

  if (
    typeof value === "object" &&
    value.time
  ) {
    return value.time;
  }

  return null;
};

const formatTime = (
  value:
    | string
    | {
        time?: string;
      }
    | null
    | undefined
) => {
  const timeValue =
    getAttendanceTimeValue(value);

  if (!timeValue) {
    return "-";
  }

  const date = new Date(timeValue);

  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  return date.toLocaleTimeString(
    "en-IN",
    {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }
  );
};

const formatDisplayDate = (
  value?: string | null
) => {
  if (!value) {
    return "-";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  return date.toLocaleDateString(
    "en-IN",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }
  );
};

const getEmployeeDetails = (
  record: AttendanceRecord
): AttendanceEmployeeDetails => {
  if (
    record.employeeDetails &&
    typeof record.employeeDetails ===
      "object"
  ) {
    return record.employeeDetails;
  }

  if (
    record.employee &&
    typeof record.employee === "object"
  ) {
    return record.employee;
  }

  return {};
};

const getEmployeeName = (
  record: AttendanceRecord
) => {
  const employee =
    getEmployeeDetails(record);

  return (
    record.employeeName ||
    employee.name ||
    "Unknown Employee"
  );
};

const getEmployeeCode = (
  record: AttendanceRecord
) => {
  const employee =
    getEmployeeDetails(record);

  return (
    record.employeeCode ||
    employee.employeeId ||
    "N/A"
  );
};

const getDepartment = (
  record: AttendanceRecord
) => {
  const employee =
    getEmployeeDetails(record);

  return (
    record.department ||
    employee.department ||
    "Unassigned"
  );
};

const getAttendanceMethod = (
  record: AttendanceRecord
) => {
  const nestedCheckInMethod =
    typeof record.checkIn === "object"
      ? record.checkIn?.method
      : undefined;

  return (
    record.attendanceMethod ||
    record.method ||
    nestedCheckInMethod ||
    "manual"
  );
};

const getWorkMinutes = (
  record: AttendanceRecord
) => {
  const storedMinutes = Number(
    record.workMinutes
  );

  if (
    Number.isFinite(storedMinutes) &&
    storedMinutes > 0
  ) {
    return storedMinutes;
  }

  const checkInValue =
    getAttendanceTimeValue(
      record.checkIn
    );

  const checkOutValue =
    getAttendanceTimeValue(
      record.checkOut
    );

  if (checkInValue && checkOutValue) {
    const checkInTime = new Date(
      checkInValue
    ).getTime();

    const checkOutTime = new Date(
      checkOutValue
    ).getTime();

    if (
      Number.isFinite(checkInTime) &&
      Number.isFinite(checkOutTime) &&
      checkOutTime > checkInTime
    ) {
      return Math.round(
        (checkOutTime - checkInTime) /
          60000
      );
    }
  }

  const storedHours = Number(
    record.workHours
  );

  if (
    Number.isFinite(storedHours) &&
    storedHours > 0
  ) {
    return Math.round(
      storedHours * 60
    );
  }

  return 0;
};

const formatWorkHours = (
  record: AttendanceRecord
) => {
  return (
    getWorkMinutes(record) / 60
  ).toFixed(2);
};

const normalizeStatus = (
  value?: string
) => {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, "-");
};

const formatStatusLabel = (
  status?: string
) => {
  const normalized =
    normalizeStatus(status);

  if (normalized === "half-day") {
    return "Half Day";
  }

  if (!normalized) {
    return "Unknown";
  }

  return (
    normalized.charAt(0).toUpperCase() +
    normalized.slice(1)
  );
};

const normalizeMethod = (
  value?: string
) => {
  return String(value || "manual")
    .trim()
    .toLowerCase();
};

const formatMethodLabel = (
  value?: string
) => {
  const normalized =
    normalizeMethod(value);

  if (normalized === "qr") {
    return "QR";
  }

  if (normalized === "gps") {
    return "GPS";
  }

  return (
    normalized.charAt(0).toUpperCase() +
    normalized.slice(1)
  );
};

const getMethodIcon = (
  method: string
) => {
  const normalized =
    normalizeMethod(method);

  if (normalized === "gps") {
    return <GpsFixedRounded />;
  }

  if (normalized === "qr") {
    return <QrCodeScannerRounded />;
  }

  if (normalized === "login") {
    return <LoginRounded />;
  }

  return <FingerprintRounded />;
};

const getInitials = (
  name: string
) => {
  const words = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (words.length === 0) {
    return "?";
  }

  if (words.length === 1) {
    return words[0]
      .slice(0, 2)
      .toUpperCase();
  }

  return `${words[0][0]}${
    words[words.length - 1][0]
  }`.toUpperCase();
};

/*
|--------------------------------------------------------------------------
| Component
|--------------------------------------------------------------------------
*/

const AttendanceTable = ({
  records,
  loading,
  statistics,
  pagination,
  page,
  pageSize,
  pageSizeOptions = [
    10,
    25,
    50,
    100,
  ],
  visiblePageNumbers,
  firstRecordNumber,
  lastRecordNumber,
  onPageChange,
  onPageSizeChange,
}: AttendanceTableProps) => {
  return (
    <motion.section
      initial={{
        opacity: 0,
        y: 20,
      }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration: 0.5,
        delay: 0.25,
        ease: "easeOut",
      }}
      className="relative overflow-hidden rounded-[28px] border border-white/70 bg-white/80 shadow-[0_20px_60px_rgba(15,23,42,0.08)] backdrop-blur-2xl"
    >
      <div className="pointer-events-none absolute -right-20 -top-20 h-44 w-44 rounded-full bg-indigo-500/10 blur-[65px]" />

      <header className="relative z-10 flex flex-col gap-5 border-b border-slate-200/70 px-5 py-6 sm:px-6 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-lg shadow-indigo-500/20">
            <CalendarMonthRounded className="!text-[24px]" />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-bold tracking-[-0.025em] text-slate-900">
                Attendance Records
              </h2>

              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-slate-500">
                {pagination.total} records
              </span>
            </div>

            <p className="mt-1.5 text-sm text-slate-500">
              Daily check-in, check-out and work-hour details.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">
            <CheckCircleRounded className="!text-[17px]" />
            {statistics.present} Present
          </div>

          <div className="inline-flex items-center gap-2 rounded-full bg-orange-50 px-3 py-2 text-xs font-semibold text-orange-700">
            <ScheduleRounded className="!text-[17px]" />
            {statistics.late} Late
          </div>

          <div className="inline-flex items-center gap-2 rounded-full bg-violet-50 px-3 py-2 text-xs font-semibold text-violet-700">
            <AccessTimeRounded className="!text-[17px]" />
            {statistics.totalWorkHours} hrs
          </div>
        </div>
      </header>

      <AnimatePresence mode="wait">
        {loading ? (
          <motion.div
            key="attendance-loading"
            initial={{
              opacity: 0,
            }}
            animate={{
              opacity: 1,
            }}
            exit={{
              opacity: 0,
            }}
          >
            <AttendanceSkeleton rows={6} />
          </motion.div>
        ) : records.length === 0 ? (
          <motion.div
            key="attendance-empty"
            initial={{
              opacity: 0,
              scale: 0.97,
            }}
            animate={{
              opacity: 1,
              scale: 1,
            }}
            exit={{
              opacity: 0,
            }}
            className="flex min-h-[390px] flex-col items-center justify-center px-6 py-16 text-center"
          >
            <motion.div
              animate={{
                y: [0, -7, 0],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="flex h-20 w-20 items-center justify-center rounded-[26px] bg-gradient-to-br from-indigo-50 to-blue-100 text-indigo-600 shadow-[0_16px_40px_rgba(79,70,229,0.14)]"
            >
              <CalendarMonthRounded className="!text-[38px]" />
            </motion.div>

            <h3 className="mt-6 text-xl font-bold tracking-[-0.025em] text-slate-900">
              No attendance records found
            </h3>

            <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
              There are no attendance entries matching the selected date
              and search filters.
            </p>
          </motion.div>
        ) : (
          <motion.div
            key="attendance-records"
            initial={{
              opacity: 0,
            }}
            animate={{
              opacity: 1,
            }}
            exit={{
              opacity: 0,
            }}
            className="overflow-x-auto"
          >
            <table className="w-full min-w-[1120px] border-collapse">
              <thead>
                <tr className="border-b border-slate-200/70 bg-slate-50/70">
                  {[
                    "Employee",
                    "Department",
                    "Date",
                    "Check In",
                    "Check Out",
                    "Work Hours",
                    "Status",
                    "Method",
                  ].map((heading) => (
                    <th
                      key={heading}
                      className="whitespace-nowrap px-5 py-4 text-left text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400 first:pl-6 last:pr-6"
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-200/65">
                {records.map(
                  (
                    record,
                    index
                  ) => {
                    const employeeName =
                      getEmployeeName(record);

                    const method =
                      getAttendanceMethod(
                        record
                      );

                    const normalizedMethod =
                      normalizeMethod(method);

                    const normalizedStatus =
                      normalizeStatus(
                        record.status
                      );

                    const workMinutes =
                      getWorkMinutes(record);

                    const workPercentage =
                      Math.min(
                        100,
                        (workMinutes /
                          (8 * 60)) *
                          100
                      );

                    return (
                      <motion.tr
                        key={record._id}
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
                            Math.min(
                              index,
                              10
                            ) * 0.035,
                        }}
                        className="group transition-colors hover:bg-indigo-50/35"
                      >
                        <td className="px-5 py-4 pl-6">
                          <div className="flex items-center gap-3">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-blue-600 text-xs font-bold text-white shadow-md shadow-indigo-500/20 transition-transform group-hover:scale-105">
                              {getInitials(
                                employeeName
                              )}
                            </div>

                            <div className="min-w-0">
                              <p className="max-w-[190px] truncate text-sm font-bold text-slate-800">
                                {employeeName}
                              </p>

                              <p className="mt-1 text-xs font-medium text-slate-400">
                                {getEmployeeCode(
                                  record
                                )}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <span className="inline-flex max-w-[160px] truncate rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600">
                            {getDepartment(
                              record
                            )}
                          </span>
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 text-sm font-semibold text-slate-600">
                          {formatDisplayDate(
                            record.date
                          )}
                        </td>

                        <td className="whitespace-nowrap px-5 py-4">
                          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700">
                            <ScheduleRounded className="!text-[17px] text-emerald-500" />

                            {formatTime(
                              record.checkIn
                            )}
                          </span>
                        </td>

                        <td className="whitespace-nowrap px-5 py-4">
                          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700">
                            <ScheduleRounded className="!text-[17px] text-indigo-500" />

                            {formatTime(
                              record.checkOut
                            )}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <div className="w-28">
                            <div className="flex items-center justify-between">
                              <strong className="text-sm text-slate-800">
                                {formatWorkHours(
                                  record
                                )}
                              </strong>

                              <span className="text-[10px] font-semibold text-slate-400">
                                hrs
                              </span>
                            </div>

                            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100">
                              <motion.span
                                initial={{
                                  width: 0,
                                }}
                                animate={{
                                  width: `${workPercentage}%`,
                                }}
                                transition={{
                                  duration: 0.7,
                                  delay:
                                    index *
                                    0.03,
                                }}
                                className="block h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-600"
                              />
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex items-center gap-2 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-bold ${
                              normalizedStatus ===
                              "present"
                                ? "bg-emerald-50 text-emerald-700"
                                : normalizedStatus ===
                                    "late"
                                  ? "bg-orange-50 text-orange-700"
                                  : normalizedStatus ===
                                      "half-day"
                                    ? "bg-violet-50 text-violet-700"
                                    : normalizedStatus ===
                                        "absent"
                                      ? "bg-rose-50 text-rose-700"
                                      : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            <span
                              className={`h-2 w-2 rounded-full ${
                                normalizedStatus ===
                                "present"
                                  ? "bg-emerald-500"
                                  : normalizedStatus ===
                                      "late"
                                    ? "bg-orange-500"
                                    : normalizedStatus ===
                                        "half-day"
                                      ? "bg-violet-500"
                                      : normalizedStatus ===
                                          "absent"
                                        ? "bg-rose-500"
                                        : "bg-slate-400"
                              }`}
                            />

                            {formatStatusLabel(
                              record.status
                            )}
                          </span>
                        </td>

                        <td className="px-5 py-4 pr-6">
                          <span
                            className={`inline-flex items-center gap-2 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-bold [&_svg]:text-[16px] ${
                              normalizedMethod ===
                              "gps"
                                ? "bg-blue-50 text-blue-700"
                                : normalizedMethod ===
                                    "qr"
                                  ? "bg-violet-50 text-violet-700"
                                  : normalizedMethod ===
                                      "login"
                                    ? "bg-cyan-50 text-cyan-700"
                                    : "bg-slate-100 text-slate-700"
                            }`}
                          >
                            {getMethodIcon(
                              method
                            )}

                            {formatMethodLabel(
                              method
                            )}
                          </span>
                        </td>
                      </motion.tr>
                    );
                  }
                )}
              </tbody>
            </table>
          </motion.div>
        )}
      </AnimatePresence>

      <footer className="relative z-10 flex flex-col gap-4 border-t border-slate-200/70 bg-slate-50/45 px-5 py-5 sm:px-6 xl:flex-row xl:items-center xl:justify-between">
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
            records
          </p>

          <label className="inline-flex w-fit items-center gap-2 text-xs font-medium text-slate-500">
            <span>Rows:</span>

            <select
              value={pageSize}
              onChange={(event) =>
                onPageSizeChange(
                  Number(
                    event.target.value
                  )
                )
              }
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 font-semibold text-slate-700 outline-none transition focus:border-indigo-300"
            >
              {pageSizeOptions.map(
                (option) => (
                  <option
                    key={option}
                    value={option}
                  >
                    {option}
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

          {visiblePageNumbers.map(
            (pageNumber) => (
              <motion.button
                key={pageNumber}
                type="button"
                whileTap={{
                  scale: 0.92,
                }}
                onClick={() =>
                  onPageChange(
                    pageNumber
                  )
                }
                className={`flex h-9 min-w-9 items-center justify-center rounded-xl px-2 text-xs font-bold transition ${
                  pageNumber === page
                    ? "bg-gradient-to-r from-indigo-600 to-blue-600 text-white shadow-lg shadow-indigo-500/20"
                    : "border border-slate-200 bg-white text-slate-600 hover:border-indigo-200 hover:text-indigo-700"
                }`}
              >
                {pageNumber}
              </motion.button>
            )
          )}

          <button
            type="button"
            disabled={
              page >= pagination.pages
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
              page >= pagination.pages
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

export default AttendanceTable;