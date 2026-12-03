import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  AccessTimeRounded,
  CalendarMonthRounded,
  CheckCircleRounded,
  TimerRounded,
} from "@mui/icons-material";
import { motion } from "framer-motion";

import api from "../api/axios";

import AttendanceHeader from "../components/attendance/AttendanceHeader";
import AttendanceStatCard from "../components/attendance/AttendanceStatCard";
import AttendanceToolbar from "../components/attendance/AttendanceToolbar";

import AttendanceTable, {
  type AttendancePaginationData,
  type AttendanceRecord,
} from "../components/attendance/AttendanceTable";

/*
|--------------------------------------------------------------------------
| API types
|--------------------------------------------------------------------------
*/

interface AttendanceApiResponse {
  success: boolean;
  count?: number;
  data?: AttendanceRecord[];

  pagination?: Partial<AttendancePaginationData>;

  message?: string;
}

interface BrowserLocation {
  latitude: number;
  longitude: number;
}

/*
|--------------------------------------------------------------------------
| Constants
|--------------------------------------------------------------------------
*/

const PAGE_SIZE_OPTIONS = [
  10,
  25,
  50,
  100,
];

const DEFAULT_PAGE_SIZE = 25;

/*
|--------------------------------------------------------------------------
| Date helpers
|--------------------------------------------------------------------------
*/

const getLocalDateInputValue = (
  value = new Date()
) => {
  const year =
    value.getFullYear();

  const month = String(
    value.getMonth() + 1
  ).padStart(2, "0");

  const day = String(
    value.getDate()
  ).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

/*
|--------------------------------------------------------------------------
| Attendance helpers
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

  if (
    checkInValue &&
    checkOutValue
  ) {
    const checkInTime =
      new Date(
        checkInValue
      ).getTime();

    const checkOutTime =
      new Date(
        checkOutValue
      ).getTime();

    if (
      Number.isFinite(
        checkInTime
      ) &&
      Number.isFinite(
        checkOutTime
      ) &&
      checkOutTime >
        checkInTime
    ) {
      return Math.round(
        (checkOutTime -
          checkInTime) /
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

const normalizeStatus = (
  value?: string
) => {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, "-");
};

/*
|--------------------------------------------------------------------------
| Browser location
|--------------------------------------------------------------------------
*/

const getCurrentLocation =
  (): Promise<BrowserLocation | null> =>
    new Promise((resolve) => {
      if (
        !navigator.geolocation
      ) {
        resolve(null);
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            latitude:
              position.coords
                .latitude,

            longitude:
              position.coords
                .longitude,
          });
        },

        () => {
          resolve(null);
        },

        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 30000,
        }
      );
    });

/*
|--------------------------------------------------------------------------
| Attendance page
|--------------------------------------------------------------------------
*/

export default function Attendance() {
  const [
    records,
    setRecords,
  ] = useState<
    AttendanceRecord[]
  >([]);

  const [
    selectedDate,
    setSelectedDate,
  ] = useState(
    getLocalDateInputValue()
  );

  const [
    searchInput,
    setSearchInput,
  ] = useState("");

  const [
    debouncedSearch,
    setDebouncedSearch,
  ] = useState("");

  const [
    page,
    setPage,
  ] = useState(1);

  const [
    pageSize,
    setPageSize,
  ] = useState(
    DEFAULT_PAGE_SIZE
  );

  const [
    pagination,
    setPagination,
  ] =
    useState<AttendancePaginationData>(
      {
        page: 1,
        limit:
          DEFAULT_PAGE_SIZE,
        total: 0,
        pages: 1,
      }
    );

  const [
    loading,
    setLoading,
  ] = useState(false);

  const [
    actionLoading,
    setActionLoading,
  ] = useState<
    | "check-in"
    | "check-out"
    | null
  >(null);

  const [
    error,
    setError,
  ] = useState("");

  const [
    success,
    setSuccess,
  ] = useState("");

  /*
  |--------------------------------------------------------------------------
  | Search debounce
  |--------------------------------------------------------------------------
  */

  useEffect(() => {
    const timeoutId =
      window.setTimeout(
        () => {
          setDebouncedSearch(
            searchInput.trim()
          );
        },
        350
      );

    return () => {
      window.clearTimeout(
        timeoutId
      );
    };
  }, [searchInput]);

  /*
  |--------------------------------------------------------------------------
  | Reset page when filters change
  |--------------------------------------------------------------------------
  */

  useEffect(() => {
    setPage(1);
  }, [
    selectedDate,
    debouncedSearch,
    pageSize,
  ]);

  /*
  |--------------------------------------------------------------------------
  | Fetch attendance
  |--------------------------------------------------------------------------
  */

  const fetchAttendance =
    useCallback(
      async () => {
        try {
          setLoading(true);
          setError("");

          const response =
            await api.get<AttendanceApiResponse>(
              "/attendance",
              {
                params: {
                  date:
                    selectedDate ||
                    undefined,

                  search:
                    debouncedSearch ||
                    undefined,

                  page,

                  limit: pageSize,

                  _ts: Date.now(),
                },
              }
            );

          const responseData =
            response.data;

          const nextRecords =
            Array.isArray(
              responseData?.data
            )
              ? responseData.data
              : [];

          setRecords(
            nextRecords
          );

          const receivedPagination =
            responseData
              ?.pagination;

          const total = Number(
            receivedPagination?.total ??
              responseData?.count ??
              nextRecords.length
          );

          const calculatedPages =
            Math.max(
              1,
              Math.ceil(
                total /
                  pageSize
              )
            );

          const pages =
            Math.max(
              1,
              Number(
                receivedPagination?.pages ??
                  calculatedPages
              )
            );

          const currentPage =
            Math.max(
              1,
              Number(
                receivedPagination?.page ??
                  page
              )
            );

          const receivedLimit =
            Math.max(
              1,
              Number(
                receivedPagination?.limit ??
                  pageSize
              )
            );

          setPagination({
            page: currentPage,
            limit:
              receivedLimit,
            total,
            pages,
          });

          if (
            page > pages
          ) {
            setPage(pages);
          }
        } catch (
          requestError: any
        ) {
          console.error(
            "Attendance fetch failed:",
            requestError
          );

          setRecords([]);

          setPagination({
            page: 1,
            limit: pageSize,
            total: 0,
            pages: 1,
          });

          setError(
            requestError
              ?.response?.data
              ?.message ||
              requestError?.message ||
              "Unable to load attendance records."
          );
        } finally {
          setLoading(false);
        }
      },
      [
        selectedDate,
        debouncedSearch,
        page,
        pageSize,
      ]
    );

  useEffect(() => {
    void fetchAttendance();
  }, [fetchAttendance]);

  /*
  |--------------------------------------------------------------------------
  | Clear temporary messages
  |--------------------------------------------------------------------------
  */

  useEffect(() => {
    if (
      !success &&
      !error
    ) {
      return;
    }

    const timeoutId =
      window.setTimeout(
        () => {
          setSuccess("");
          setError("");
        },
        5000
      );

    return () => {
      window.clearTimeout(
        timeoutId
      );
    };
  }, [success, error]);

  /*
  |--------------------------------------------------------------------------
  | Statistics
  |--------------------------------------------------------------------------
  */

  const statistics =
    useMemo(() => {
      let present = 0;
      let late = 0;
      let absent = 0;
      let halfDay = 0;

      let totalWorkMinutes =
        0;

      records.forEach(
        (record) => {
          const normalizedStatus =
            normalizeStatus(
              record.status
            );

          if (
            normalizedStatus ===
            "present"
          ) {
            present += 1;
          } else if (
            normalizedStatus ===
            "late"
          ) {
            late += 1;
          } else if (
            normalizedStatus ===
            "absent"
          ) {
            absent += 1;
          } else if (
            normalizedStatus ===
            "half-day"
          ) {
            halfDay += 1;
          }

          totalWorkMinutes +=
            getWorkMinutes(
              record
            );
        }
      );

      return {
        present,
        late,
        absent,
        halfDay,

        totalWorkHours: (
          totalWorkMinutes /
          60
        ).toFixed(2),
      };
    }, [records]);

  /*
  |--------------------------------------------------------------------------
  | Messages
  |--------------------------------------------------------------------------
  */

  const clearMessages =
    () => {
      setError("");
      setSuccess("");
    };

  /*
  |--------------------------------------------------------------------------
  | Check in
  |--------------------------------------------------------------------------
  */

  const handleCheckIn =
    async () => {
      try {
        clearMessages();

        setActionLoading(
          "check-in"
        );

        const location =
          await getCurrentLocation();

        await api.post(
          "/attendance/check-in",
          {
            attendanceMethod:
              location
                ? "gps"
                : "manual",

            location,
          }
        );

        setSuccess(
          "Check-in completed successfully."
        );

        setSelectedDate(
          getLocalDateInputValue()
        );

        setPage(1);

        await fetchAttendance();
      } catch (
        requestError: any
      ) {
        console.error(
          "Check-in failed:",
          requestError
        );

        setError(
          requestError
            ?.response?.data
            ?.message ||
            "Unable to complete check-in."
        );
      } finally {
        setActionLoading(
          null
        );
      }
    };

  /*
  |--------------------------------------------------------------------------
  | Check out
  |--------------------------------------------------------------------------
  */

  const handleCheckOut =
    async () => {
      try {
        clearMessages();

        setActionLoading(
          "check-out"
        );

        const location =
          await getCurrentLocation();

        await api.post(
          "/attendance/check-out",
          {
            location,
          }
        );

        setSuccess(
          "Check-out completed successfully."
        );

        setSelectedDate(
          getLocalDateInputValue()
        );

        setPage(1);

        await fetchAttendance();
      } catch (
        requestError: any
      ) {
        console.error(
          "Check-out failed:",
          requestError
        );

        setError(
          requestError
            ?.response?.data
            ?.message ||
            "Unable to complete check-out."
        );
      } finally {
        setActionLoading(
          null
        );
      }
    };

  /*
  |--------------------------------------------------------------------------
  | Pagination
  |--------------------------------------------------------------------------
  */

  const firstRecordNumber =
    pagination.total === 0
      ? 0
      : (page - 1) *
          pageSize +
        1;

  const lastRecordNumber =
    Math.min(
      page * pageSize,
      pagination.total
    );

  const visiblePageNumbers =
    useMemo(() => {
      const totalPages =
        pagination.pages;

      const possibleStart =
        page - 2;

      const maximumStart =
        totalPages - 4;

      const start =
        Math.max(
          1,
          Math.min(
            possibleStart,
            maximumStart
          )
        );

      const end =
        Math.min(
          totalPages,
          start + 4
        );

      const pageNumbers: number[] =
        [];

      for (
        let pageNumber =
          start;
        pageNumber <= end;
        pageNumber += 1
      ) {
        pageNumbers.push(
          pageNumber
        );
      }

      return pageNumbers;
    }, [
      page,
      pagination.pages,
    ]);

  /*
  |--------------------------------------------------------------------------
  | Statistic cards
  |--------------------------------------------------------------------------
  */

  const statCards = [
    {
      title:
        "Total Records",

      value:
        pagination.total,

      note:
        "Attendance entries matching the current filters.",

      tone:
        "blue" as const,

      icon: (
        <CalendarMonthRounded />
      ),

      decimals: 0,
    },

    {
      title:
        "Present Today",

      value:
        statistics.present,

      note:
        "Employees marked present on the current page.",

      tone:
        "green" as const,

      icon: (
        <CheckCircleRounded />
      ),

      decimals: 0,
    },

    {
      title:
        "Late Arrivals",

      value:
        statistics.late,

      note:
        "Employees who arrived after the expected time.",

      tone:
        "orange" as const,

      icon: (
        <TimerRounded />
      ),

      decimals: 0,
    },

    {
      title:
        "Logged Hours",

      value: Number(
        statistics.totalWorkHours
      ),

      note:
        "Total calculated working hours on the current page.",

      tone:
        "purple" as const,

      icon: (
        <AccessTimeRounded />
      ),

      decimals: 2,

      suffix: " hrs",
    },
  ];

  /*
  |--------------------------------------------------------------------------
  | Render
  |--------------------------------------------------------------------------
  */

  return (
    <motion.div
      initial={{
        opacity: 0,
      }}
      animate={{
        opacity: 1,
      }}
      transition={{
        duration: 0.35,
      }}
      className="relative min-h-full space-y-6 pb-8"
    >
      <div className="pointer-events-none absolute -left-40 top-10 h-96 w-96 rounded-full bg-blue-500/5 blur-[120px]" />

      <div className="pointer-events-none absolute -right-48 top-72 h-[420px] w-[420px] rounded-full bg-violet-500/5 blur-[130px]" />

      <AttendanceHeader
        selectedDate={
          selectedDate
        }
        onDateChange={
          setSelectedDate
        }
        onCheckIn={() => {
          void handleCheckIn();
        }}
        onCheckOut={() => {
          void handleCheckOut();
        }}
        actionLoading={
          actionLoading
        }
      />

      {error ? (
        <motion.div
          initial={{
            opacity: 0,
            y: -8,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          role="alert"
          className="relative overflow-hidden rounded-2xl border border-rose-200 bg-rose-50/90 px-5 py-4 text-sm font-medium text-rose-700 shadow-sm backdrop-blur-xl"
        >
          <div className="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-rose-500 to-red-600" />

          {error}
        </motion.div>
      ) : null}

      {success ? (
        <motion.div
          initial={{
            opacity: 0,
            y: -8,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          role="status"
          className="relative overflow-hidden rounded-2xl border border-emerald-200 bg-emerald-50/90 px-5 py-4 text-sm font-medium text-emerald-700 shadow-sm backdrop-blur-xl"
        >
          <div className="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-emerald-500 to-green-600" />

          {success}
        </motion.div>
      ) : null}

      <AttendanceToolbar
        searchInput={
          searchInput
        }
        selectedDate={
          selectedDate
        }
        loading={loading}
        onSearchChange={
          setSearchInput
        }
        onDateChange={
          setSelectedDate
        }
        onClearSearch={() =>
          setSearchInput("")
        }
        onRefresh={() => {
          void fetchAttendance();
        }}
      />

      <section className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
        {statCards.map(
          (
            card,
            index
          ) => (
            <AttendanceStatCard
              key={
                card.title
              }
              title={
                card.title
              }
              value={
                card.value
              }
              note={
                card.note
              }
              tone={
                card.tone
              }
              icon={
                card.icon
              }
              decimals={
                card.decimals
              }
              suffix={
                card.suffix
              }
              index={index}
            />
          )
        )}
      </section>

      <AttendanceTable
        records={records}
        loading={loading}
        statistics={
          statistics
        }
        pagination={
          pagination
        }
        page={page}
        pageSize={
          pageSize
        }
        pageSizeOptions={
          PAGE_SIZE_OPTIONS
        }
        visiblePageNumbers={
          visiblePageNumbers
        }
        firstRecordNumber={
          firstRecordNumber
        }
        lastRecordNumber={
          lastRecordNumber
        }
        onPageChange={
          setPage
        }
        onPageSizeChange={
          setPageSize
        }
      />
    </motion.div>
  );
}