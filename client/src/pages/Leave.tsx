import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";

import {
  CalendarMonthRounded,
  CancelOutlined,
  CheckCircleOutlineRounded,
  EventAvailableRounded,
  HourglassTopRounded,
} from "@mui/icons-material";

import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

import LeaveHeader from "../components/leaves/LeaveHeader";
import LeaveModal, {
  type LeaveFormData,
} from "../components/leaves/LeaveModalTemp";
import LeaveSkeleton from "../components/leaves/LeaveSkeleton";
import LeaveStatCard from "../components/leaves/LeaveStatCard";
import LeaveStatusBadge, {
  type LeaveStatus,
} from "../components/leaves/LeaveStatusBadge";
import LeaveTable, {
  type LeavePagination,
  type LeaveRecord,
} from "../components/leaves/LeaveTable";
import LeaveToolbar, {
  type LeaveSortMode,
  type LeaveViewMode,
} from "../components/leaves/LeaveToolbar";

interface ApiEmployee {
  _id: string;
  employeeId: string;
  name: string;
  email: string;
  department: string;
}

interface ApiLeaveRecord {
  _id: string;

  employee?: ApiEmployee;

  leaveType: string;
  startDate: string;
  endDate: string;
  reason: string;

  status: LeaveStatus;

  reviewComment?: string;
  createdAt: string;
  updatedAt?: string;
}

interface LeaveApiResponse {
  success?: boolean;
  count?: number;

  leaves?: ApiLeaveRecord[];
  data?: ApiLeaveRecord[] | {
    leaves?: ApiLeaveRecord[];
  };

  message?: string;
}

interface RequestError {
  response?: {
    data?: {
      message?: string;
    };
  };
}

type LeaveTypeOption = {
  value: string;
  label: string;
};

const LEAVE_TYPES: LeaveTypeOption[] = [
  {
    value: "casual",
    label: "Casual Leave",
  },
  {
    value: "sick",
    label: "Sick Leave",
  },
  {
    value: "earned",
    label: "Earned Leave",
  },
  {
    value: "unpaid",
    label: "Unpaid Leave",
  },
];

const PAGE_SIZE_OPTIONS = [
  10,
  25,
  50,
  100,
];

const initialFormData: LeaveFormData = {
  employeeId: "",
  leaveType: "casual",
  startDate: "",
  endDate: "",
  durationType: "full-day",
  reason: "",
};

const normalizeRole = (
  role?: string
): string => {
  return role
    ?.trim()
    .toLowerCase()
    .replace(/[-\s]/g, "_") ?? "";
};

const formatLeaveType = (
  value: string
): string => {
  const knownType =
    LEAVE_TYPES.find(
      (item) =>
        item.value === value
    );

  if (knownType) {
    return knownType.label;
  }

  return value
    .replace(/[_-]/g, " ")
    .replace(/\b\w/g, (letter) =>
      letter.toUpperCase()
    );
};

const formatDate = (
  value: string
): string => {
  if (!value) {
    return "—";
  }

  const date = new Date(value);

  if (
    Number.isNaN(
      date.getTime()
    )
  ) {
    return value;
  }

  return date.toLocaleDateString(
    undefined,
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }
  );
};


const calculateLeaveDays = (
  startDate: string,
  endDate: string
): number => {
  if (
    !startDate ||
    !endDate
  ) {
    return 0;
  }

  const start =
    new Date(startDate);

  const end =
    new Date(endDate);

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

  const millisecondsPerDay =
    1000 * 60 * 60 * 24;

  return (
    Math.floor(
      (end.getTime() -
        start.getTime()) /
        millisecondsPerDay
    ) + 1
  );
};

const getApiLeaves = (
  responseData: LeaveApiResponse | ApiLeaveRecord[]
): ApiLeaveRecord[] => {
  if (
    Array.isArray(responseData)
  ) {
    return responseData;
  }

  if (
    Array.isArray(
      responseData.leaves
    )
  ) {
    return responseData.leaves;
  }

  if (
    Array.isArray(
      responseData.data
    )
  ) {
    return responseData.data;
  }

  if (
    responseData.data &&
    !Array.isArray(
      responseData.data
    ) &&
    Array.isArray(
      responseData.data.leaves
    )
  ) {
    return responseData.data.leaves;
  }

  return [];
};

const Leave = () => {
  const { user } = useAuth();

  const normalizedRole =
    normalizeRole(user?.role);

  const isManager =
    normalizedRole ===
      "admin" ||
    normalizedRole ===
      "team_lead" ||
    normalizedRole ===
      "teamlead";

  const [
    apiLeaves,
    setApiLeaves,
  ] = useState<ApiLeaveRecord[]>(
    []
  );

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    submitting,
    setSubmitting,
  ] = useState(false);

  const [
    updatingId,
    setUpdatingId,
  ] = useState<string | null>(
    null
  );

  const [
    message,
    setMessage,
  ] = useState("");

  const [
    error,
    setError,
  ] = useState("");

  const [
    modalOpen,
    setModalOpen,
  ] = useState(false);

  const [
    editingLeave,
    setEditingLeave,
  ] = useState<LeaveRecord | null>(
    null
  );

  const [
    formData,
    setFormData,
  ] = useState<LeaveFormData>({
    ...initialFormData,
  });

  const [
    search,
    setSearch,
  ] = useState("");

  const [
    statusFilter,
    setStatusFilter,
  ] = useState("");

  const [
    leaveTypeFilter,
    setLeaveTypeFilter,
  ] = useState("");

  const [
    employeeFilter,
    setEmployeeFilter,
  ] = useState("");

  const [
    sortMode,
    setSortMode,
  ] = useState<LeaveSortMode>(
    "newest"
  );

  const [
    viewMode,
    setViewMode,
  ] = useState<LeaveViewMode>(
    "table"
  );

  const [
    page,
    setPage,
  ] = useState(1);

  const [
    limit,
    setLimit,
  ] = useState(10);

  const fetchLeaves =
    useCallback(async () => {
      try {
        setLoading(true);
        setError("");

        const endpoint =
          isManager
            ? "/leaves"
            : "/leaves/my";

        const response =
          await api.get<
            LeaveApiResponse |
            ApiLeaveRecord[]
          >(endpoint, {
            params: {
              _ts: Date.now(),
            },
          });

        setApiLeaves(
          getApiLeaves(
            response.data
          )
        );
      } catch (
        requestError: unknown
      ) {
        const typedError =
          requestError as RequestError;

        console.error(
          "Unable to load leave records:",
          requestError
        );

        setApiLeaves([]);

        setError(
          typedError.response?.data
            ?.message ||
            "Unable to load leave records."
        );
      } finally {
        setLoading(false);
      }
    }, [isManager]);

  useEffect(() => {
    void fetchLeaves();
  }, [fetchLeaves]);

  useEffect(() => {
    setPage(1);
  }, [
    search,
    statusFilter,
    leaveTypeFilter,
    employeeFilter,
    sortMode,
    limit,
  ]);

  const employeeNames =
    useMemo(() => {
      return Array.from(
        new Set(
          apiLeaves
            .map(
              (leave) =>
                leave.employee
                  ?.name
            )
            .filter(
              (
                name
              ): name is string =>
                Boolean(name)
            )
        )
      ).sort((first, second) =>
        first.localeCompare(
          second
        )
      );
    }, [apiLeaves]);

  const leaveTypeLabels =
    useMemo(() => {
      const apiTypes =
        apiLeaves
          .map((leave) =>
            formatLeaveType(
              leave.leaveType
            )
          )
          .filter(Boolean);

      const configuredTypes =
        LEAVE_TYPES.map(
          (item) =>
            item.label
        );

      return Array.from(
        new Set([
          ...configuredTypes,
          ...apiTypes,
        ])
      ).sort((first, second) =>
        first.localeCompare(
          second
        )
      );
    }, [apiLeaves]);

  const statistics =
    useMemo(() => {
      const pending =
        apiLeaves.filter(
          (leave) =>
            leave.status ===
            "pending"
        ).length;

      const approved =
        apiLeaves.filter(
          (leave) =>
            leave.status ===
            "approved"
        ).length;

      const rejected =
        apiLeaves.filter(
          (leave) =>
            leave.status ===
            "rejected"
        ).length;

      const totalDays =
        apiLeaves.reduce(
          (
            total,
            leave
          ) =>
            total +
            calculateLeaveDays(
              leave.startDate,
              leave.endDate
            ),
          0
        );

      return {
        total:
          apiLeaves.length,
        pending,
        approved,
        rejected,
        totalDays,
      };
    }, [apiLeaves]);

  const filteredApiLeaves =
    useMemo(() => {
      const keyword =
        search
          .trim()
          .toLowerCase();

      const nextLeaves =
        apiLeaves.filter(
          (leave) => {
            const employee =
              leave.employee;

            const formattedType =
              formatLeaveType(
                leave.leaveType
              );

            const matchesSearch =
              !keyword ||
              [
                employee
                  ?.employeeId,
                employee?.name,
                employee?.email,
                employee
                  ?.department,
                leave.leaveType,
                formattedType,
                leave.reason,
                leave.status,
                leave.reviewComment,
              ].some((value) =>
                value
                  ?.toString()
                  .toLowerCase()
                  .includes(
                    keyword
                  )
              );

            const matchesStatus =
              !statusFilter ||
              leave.status ===
                statusFilter;

            const matchesType =
              !leaveTypeFilter ||
              formattedType ===
                leaveTypeFilter ||
              leave.leaveType ===
                leaveTypeFilter;

            const matchesEmployee =
              !employeeFilter ||
              employee?.name ===
                employeeFilter;

            return (
              matchesSearch &&
              matchesStatus &&
              matchesType &&
              matchesEmployee
            );
          }
        );

      return nextLeaves.sort(
        (first, second) => {
          if (
            sortMode ===
            "employee"
          ) {
            return (
              first.employee
                ?.name || ""
            ).localeCompare(
              second.employee
                ?.name || ""
            );
          }

          const firstDate =
            new Date(
              first.createdAt
            ).getTime();

          const secondDate =
            new Date(
              second.createdAt
            ).getTime();

          if (
            sortMode ===
            "oldest"
          ) {
            return (
              firstDate -
              secondDate
            );
          }

          return (
            secondDate -
            firstDate
          );
        }
      );
    }, [
      apiLeaves,
      search,
      statusFilter,
      leaveTypeFilter,
      employeeFilter,
      sortMode,
    ]);

  const pagination =
    useMemo<LeavePagination>(
      () => {
        const total =
          filteredApiLeaves.length;

        const pages =
          Math.max(
            1,
            Math.ceil(
              total / limit
            )
          );

        return {
          page,
          limit,
          total,
          pages,
        };
      },
      [
        filteredApiLeaves.length,
        page,
        limit,
      ]
    );

  useEffect(() => {
    if (
      page >
      pagination.pages
    ) {
      setPage(
        pagination.pages
      );
    }
  }, [
    page,
    pagination.pages,
  ]);

  const paginatedApiLeaves =
    useMemo(() => {
      const start =
        (page - 1) * limit;

      return filteredApiLeaves.slice(
        start,
        start + limit
      );
    }, [
      filteredApiLeaves,
      page,
      limit,
    ]);

  const displayedLeaves =
    useMemo<LeaveRecord[]>(
      () => {
        return paginatedApiLeaves.map(
          (leave) => ({
            _id:
              leave._id,

            employeeName:
              leave.employee
                ?.name ||
              user?.name ||
              "Employee",

         employeeId:
  leave.employee?.employeeId ||
  "—",

            leaveType:
              formatLeaveType(
                leave.leaveType
              ),

            startDate:
              formatDate(
                leave.startDate
              ),

            endDate:
              formatDate(
                leave.endDate
              ),

            days:
              calculateLeaveDays(
                leave.startDate,
                leave.endDate
              ),

            reason:
              leave.reason,

            status:
              leave.status,

            createdAt:
              leave.createdAt,
          })
        );
      },
      [
        paginatedApiLeaves,
        user,
      ]
    );

  const visiblePages =
    useMemo(() => {
      const totalPages =
        pagination.pages;

      const start =
        Math.max(
          1,
          Math.min(
            page - 2,
            totalPages - 4
          )
        );

      const end =
        Math.min(
          totalPages,
          start + 4
        );

      const pages: number[] =
        [];

      for (
        let currentPage =
          start;
        currentPage <= end;
        currentPage += 1
      ) {
        pages.push(
          currentPage
        );
      }

      return pages;
    }, [
      page,
      pagination.pages,
    ]);

  const openApplyModal = () => {
    if (isManager) {
      return;
    }

    setEditingLeave(null);

    setFormData({
      ...initialFormData,
      employeeId:
        user?._id || "",
    });

    setError("");
    setMessage("");
    setModalOpen(true);
  };

  const closeModal =
    useCallback(() => {
      if (submitting) {
        return;
      }

      setModalOpen(false);
      setEditingLeave(null);

      setFormData({
        ...initialFormData,
      });

      setError("");
    }, [submitting]);

  const handleFormChange =
    useCallback(
      (
        field:
          keyof LeaveFormData,
        value: string
      ) => {
        setFormData(
          (current) => ({
            ...current,
            [field]: value,
          })
        );
      },
      []
    );

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (editingLeave) {
      setError(
        "Editing an existing leave request is not available in the current backend API."
      );

      return;
    }

    if (
      !formData.leaveType ||
      !formData.startDate ||
      !formData.endDate ||
      !formData.reason.trim()
    ) {
      setError(
        "Please complete all required fields."
      );

      return;
    }

    if (
      new Date(
        formData.endDate
      ) <
      new Date(
        formData.startDate
      )
    ) {
      setError(
        "End date cannot be before the start date."
      );

      return;
    }

    try {
      setSubmitting(true);
      setError("");
      setMessage("");

      await api.post(
        "/leaves",
        {
          leaveType:
            formData.leaveType,

          startDate:
            formData.startDate,

          endDate:
            formData.endDate,

          reason:
            formData.reason.trim(),
        }
      );

      setModalOpen(false);

      setFormData({
        ...initialFormData,
      });

      setMessage(
        "Leave application submitted successfully."
      );

      setPage(1);

      await fetchLeaves();
    } catch (
      requestError: unknown
    ) {
      const typedError =
        requestError as RequestError;

      console.error(
        "Unable to submit leave application:",
        requestError
      );

      setError(
        typedError.response?.data
          ?.message ||
          "Unable to submit leave application."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const updateLeaveStatus =
    async (
      leave: LeaveRecord,
      status:
        | "approved"
        | "rejected"
    ) => {
      if (!isManager) {
        setError(
          "You do not have permission to review leave requests."
        );

        return;
      }

      const action =
        status ===
        "approved"
          ? "approve"
          : "reject";

      const confirmed =
        window.confirm(
          `Are you sure you want to ${action} ${leave.employeeName}'s leave request?`
        );

      if (!confirmed) {
        return;
      }

      const reviewComment =
        window.prompt(
          "Add an optional review comment:"
        ) || "";

      try {
        setUpdatingId(
          leave._id
        );

        setError("");
        setMessage("");

        await api.put(
          `/leaves/${leave._id}/status`,
          {
            status,
            reviewComment:
              reviewComment.trim(),
          }
        );

        setMessage(
          `Leave request ${status} successfully.`
        );

        await fetchLeaves();
      } catch (
        requestError: unknown
      ) {
        const typedError =
          requestError as RequestError;

        console.error(
          "Unable to update leave status:",
          requestError
        );

        setError(
          typedError.response?.data
            ?.message ||
            "Unable to update leave status."
        );
      } finally {
        setUpdatingId(
          null
        );
      }
    };

  const handleApprove = (
    leave: LeaveRecord
  ) => {
    void updateLeaveStatus(
      leave,
      "approved"
    );
  };

  const handleReject = (
    leave: LeaveRecord
  ) => {
    void updateLeaveStatus(
      leave,
      "rejected"
    );
  };

  const handleEdit = (
    leave: LeaveRecord
  ) => {
    const originalLeave =
      apiLeaves.find(
        (item) =>
          item._id ===
          leave._id
      );

    if (!originalLeave) {
      setError(
        "Unable to find this leave request."
      );

      return;
    }

    if (isManager) {
      setError(
        "Managers can approve or reject pending requests. Editing employee requests is not supported by the current API."
      );

      return;
    }

    if (
      originalLeave.status !==
      "pending"
    ) {
      setError(
        "Only pending leave requests can be edited."
      );

      return;
    }

    /*
     * The existing backend only exposes:
     * POST /leaves
     * GET /leaves
     * GET /leaves/my
     * PUT /leaves/:id/status
     *
     * There is currently no endpoint for editing a leave request.
     */
    setError(
      "Editing a leave request requires a PUT /leaves/:id backend endpoint."
    );
  };

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("");
    setLeaveTypeFilter("");
    setEmployeeFilter("");
    setPage(1);
  };

  const hasActiveFilters =
    Boolean(
      search ||
        statusFilter ||
        leaveTypeFilter ||
        employeeFilter
    );

  const handleRefresh = () => {
    setMessage("");
    void fetchLeaves();
  };

  const handlePageChange = (
    nextPage: number
  ) => {
    const safePage =
      Math.min(
        Math.max(
          nextPage,
          1
        ),
        pagination.pages
      );

    setPage(safePage);
  };

  const handleLimitChange = (
    nextLimit: number
  ) => {
    setLimit(nextLimit);
    setPage(1);
  };

  const firstGridRecord =
    pagination.total === 0
      ? 0
      : (page - 1) *
          limit +
        1;

  const lastGridRecord =
    Math.min(
      page * limit,
      pagination.total
    );

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-50/70 px-4 py-5 sm:px-6 lg:px-8">
      <div className="pointer-events-none fixed -left-44 top-24 h-[430px] w-[430px] rounded-full bg-indigo-400/10 blur-[130px]" />

      <div className="pointer-events-none fixed -right-44 top-[38%] h-[430px] w-[430px] rounded-full bg-cyan-400/10 blur-[130px]" />

      <div className="relative z-10 mx-auto max-w-[1700px] space-y-6">
        <LeaveHeader
          totalRequests={
            statistics.total
          }
          pendingRequests={
            statistics.pending
          }
          approvedRequests={
            statistics.approved
          }
          canApplyLeave={
            !isManager
          }
          onApplyLeave={
            openApplyModal
          }
        />

        {message ? (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/90 px-4 py-3 text-sm font-semibold text-emerald-700 shadow-sm">
            {message}
          </div>
        ) : null}

        {error &&
        !modalOpen ? (
          <div className="flex flex-col gap-3 rounded-2xl border border-rose-200 bg-rose-50/90 px-4 py-3 text-sm font-semibold text-rose-700 shadow-sm sm:flex-row sm:items-center sm:justify-between">
            <span>
              {error}
            </span>

            <button
              type="button"
              onClick={() =>
                setError("")
              }
              className="self-start rounded-xl border border-rose-200 bg-white px-3 py-1.5 text-xs font-bold text-rose-700 transition hover:bg-rose-100 sm:self-auto"
            >
              Dismiss
            </button>
          </div>
        ) : null}

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <LeaveStatCard
            title="Total Requests"
            value={
              statistics.total
            }
            note={
              isManager
                ? "All employee leave requests"
                : "Your submitted requests"
            }
            icon={
              <CalendarMonthRounded />
            }
            tone="blue"
            index={0}
          />

          <LeaveStatCard
            title="Pending"
            value={
              statistics.pending
            }
            note="Waiting for manager review"
            icon={
              <HourglassTopRounded />
            }
            tone="amber"
            index={1}
          />

          <LeaveStatCard
            title="Approved"
            value={
              statistics.approved
            }
            note="Requests approved"
            icon={
              <CheckCircleOutlineRounded />
            }
            tone="green"
            index={2}
          />

          <LeaveStatCard
            title="Rejected"
            value={
              statistics.rejected
            }
            note="Requests not approved"
            icon={
              <CancelOutlined />
            }
            tone="rose"
            index={3}
          />

          <LeaveStatCard
            title="Requested Days"
            value={
              statistics.totalDays
            }
            note="Total calendar leave days"
            icon={
              <EventAvailableRounded />
            }
            tone="purple"
            index={4}
          />
        </section>

        <LeaveToolbar
          search={search}
          statusFilter={
            statusFilter
          }
          leaveTypeFilter={
            leaveTypeFilter
          }
          employeeFilter={
            employeeFilter
          }
          sortMode={
            sortMode
          }
          viewMode={
            viewMode
          }
          employees={
            employeeNames
          }
          leaveTypes={
            leaveTypeLabels
          }
          loading={
            loading
          }
          hasActiveFilters={
            hasActiveFilters
          }
          onSearchChange={
            setSearch
          }
          onStatusChange={
            setStatusFilter
          }
          onLeaveTypeChange={
            setLeaveTypeFilter
          }
          onEmployeeChange={
            setEmployeeFilter
          }
          onSortChange={
            setSortMode
          }
          onViewModeChange={
            setViewMode
          }
          onClearFilters={
            clearFilters
          }
          onRefresh={
            handleRefresh
          }
        />

        {loading ? (
          <section className="overflow-hidden rounded-[28px] border border-white/70 bg-white/85 shadow-[0_18px_45px_rgba(15,23,42,0.08)] backdrop-blur-2xl">
            <LeaveSkeleton />
          </section>
        ) : displayedLeaves.length ===
          0 ? (
          <section className="flex min-h-[330px] flex-col items-center justify-center rounded-[28px] border border-dashed border-slate-300 bg-white/80 px-6 text-center shadow-[0_18px_45px_rgba(15,23,42,0.06)] backdrop-blur-2xl">
            <div className="flex h-16 w-16 items-center justify-center rounded-[22px] bg-indigo-50 text-indigo-600">
              <CalendarMonthRounded className="!text-[31px]" />
            </div>

            <h2 className="mt-5 text-xl font-bold text-slate-900">
              No leave requests found
            </h2>

            <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
              {hasActiveFilters
                ? "No leave requests match the current search and filters."
                : isManager
                  ? "There are currently no employee leave requests."
                  : "You have not submitted any leave requests yet."}
            </p>

            {hasActiveFilters ? (
              <button
                type="button"
                onClick={
                  clearFilters
                }
                className="mt-5 rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-500/20 transition hover:-translate-y-0.5 hover:bg-indigo-700"
              >
                Clear Filters
              </button>
            ) : !isManager ? (
              <button
                type="button"
                onClick={
                  openApplyModal
                }
                className="mt-5 rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-500/20 transition hover:-translate-y-0.5 hover:bg-indigo-700"
              >
                Apply for Leave
              </button>
            ) : null}
          </section>
        ) : viewMode ===
          "table" ? (
          <LeaveTable
            leaves={
              displayedLeaves
            }
            pagination={
              pagination
            }
            page={page}
            limit={limit}
            visiblePages={
              visiblePages
            }
            updatingId={
              updatingId
            }
            pageSizeOptions={
              PAGE_SIZE_OPTIONS
            }
            canApprove={
              isManager
            }
            onApprove={
              handleApprove
            }
            onReject={
              handleReject
            }
            onEdit={
              handleEdit
            }
            onPageChange={
              handlePageChange
            }
            onLimitChange={
              handleLimitChange
            }
          />
        ) : (
          <div className="space-y-5">
            <section className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
              {displayedLeaves.map(
                (
                  leave,
                  index
                ) => (
                  <article
                    key={
                      leave._id
                    }
                    className="group relative overflow-hidden rounded-[26px] border border-white/70 bg-white/85 p-5 shadow-[0_18px_50px_rgba(15,23,42,0.08)] backdrop-blur-2xl transition duration-300 hover:-translate-y-1.5"
                    style={{
                      animationDelay: `${index * 50}ms`,
                    }}
                  >
                    <div className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full bg-indigo-500/10 blur-[50px]" />

                    <div className="relative z-10">
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <p className="truncate text-lg font-bold text-slate-900">
                            {
                              leave.employeeName
                            }
                          </p>

                          <p className="mt-1 text-xs font-semibold text-slate-500">
                            {
                              leave.employeeId
                            }
                          </p>
                        </div>

                        <LeaveStatusBadge
                          status={
                            leave.status
                          }
                        />
                      </div>

                      <div className="mt-5 rounded-2xl border border-indigo-100 bg-indigo-50/70 p-4">
                        <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-indigo-500">
                          Leave Type
                        </p>

                        <p className="mt-2 font-bold text-indigo-800">
                          {
                            leave.leaveType
                          }
                        </p>
                      </div>

                      <div className="mt-4 grid grid-cols-2 gap-3">
                        <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-3">
                          <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-slate-400">
                            Start Date
                          </p>

                          <p className="mt-2 text-sm font-semibold text-slate-700">
                            {
                              leave.startDate
                            }
                          </p>
                        </div>

                        <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-3">
                          <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-slate-400">
                            End Date
                          </p>

                          <p className="mt-2 text-sm font-semibold text-slate-700">
                            {
                              leave.endDate
                            }
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 rounded-2xl border border-slate-100 bg-slate-50/80 p-4">
                        <div className="flex items-center justify-between gap-3">
                          <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-slate-400">
                            Duration
                          </p>

                          <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-bold text-violet-700">
                            {
                              leave.days
                            }{" "}
                            {leave.days ===
                            1
                              ? "Day"
                              : "Days"}
                          </span>
                        </div>

                        <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-600">
                          {
                            leave.reason
                          }
                        </p>
                      </div>

                      <div className="mt-5 flex flex-wrap justify-end gap-2 border-t border-slate-200/70 pt-4">
                        {!isManager ? (
                          <button
                            type="button"
                            onClick={() =>
                              handleEdit(
                                leave
                              )
                            }
                            className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2 text-xs font-bold text-indigo-700 transition hover:bg-indigo-100"
                          >
                            Edit
                          </button>
                        ) : null}

                        {isManager &&
                        leave.status ===
                          "pending" ? (
                          <>
                            <button
                              type="button"
                              disabled={
                                updatingId ===
                                leave._id
                              }
                              onClick={() =>
                                handleApprove(
                                  leave
                                )
                              }
                              className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-700 transition hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              Approve
                            </button>

                            <button
                              type="button"
                              disabled={
                                updatingId ===
                                leave._id
                              }
                              onClick={() =>
                                handleReject(
                                  leave
                                )
                              }
                              className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-bold text-rose-700 transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              Reject
                            </button>
                          </>
                        ) : null}
                      </div>
                    </div>
                  </article>
                )
              )}
            </section>

            <footer className="flex flex-col gap-4 rounded-[24px] border border-white/70 bg-white/85 px-5 py-4 shadow-[0_16px_45px_rgba(15,23,42,0.07)] backdrop-blur-2xl xl:flex-row xl:items-center xl:justify-between">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <p className="text-xs text-slate-500">
                  Showing{" "}
                  <strong className="text-slate-800">
                    {
                      firstGridRecord
                    }
                  </strong>{" "}
                  to{" "}
                  <strong className="text-slate-800">
                    {
                      lastGridRecord
                    }
                  </strong>{" "}
                  of{" "}
                  <strong className="text-slate-800">
                    {
                      pagination.total
                    }
                  </strong>{" "}
                  requests
                </p>

                <label className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                  <span>
                    Rows:
                  </span>

                  <select
                    value={
                      limit
                    }
                    onChange={(
                      event
                    ) =>
                      handleLimitChange(
                        Number(
                          event
                            .target
                            .value
                        )
                      )
                    }
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 outline-none"
                  >
                    {PAGE_SIZE_OPTIONS.map(
                      (
                        size
                      ) => (
                        <option
                          key={
                            size
                          }
                          value={
                            size
                          }
                        >
                          {
                            size
                          }
                        </option>
                      )
                    )}
                  </select>
                </label>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={
                    page <= 1
                  }
                  onClick={() =>
                    handlePageChange(
                      1
                    )
                  }
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 shadow-sm transition hover:border-indigo-200 hover:text-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  First
                </button>

                <button
                  type="button"
                  disabled={
                    page <= 1
                  }
                  onClick={() =>
                    handlePageChange(
                      page - 1
                    )
                  }
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 shadow-sm transition hover:border-indigo-200 hover:text-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Previous
                </button>

                {visiblePages.map(
                  (
                    pageNumber
                  ) => (
                    <button
                      key={
                        pageNumber
                      }
                      type="button"
                      onClick={() =>
                        handlePageChange(
                          pageNumber
                        )
                      }
                      className={`h-9 min-w-9 rounded-xl px-3 text-xs font-bold transition ${
                        pageNumber ===
                        page
                          ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-500/20"
                          : "border border-slate-200 bg-white text-slate-600 hover:border-indigo-200 hover:text-indigo-700"
                      }`}
                    >
                      {
                        pageNumber
                      }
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
                    handlePageChange(
                      page + 1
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
                    handlePageChange(
                      pagination.pages
                    )
                  }
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 shadow-sm transition hover:border-indigo-200 hover:text-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Last
                </button>
              </div>
            </footer>
          </div>
        )}
      </div>

      <LeaveModal
        open={
          modalOpen
        }
        editingLeave={
          editingLeave
        }
        formData={
          formData
        }
        leaveTypes={
          LEAVE_TYPES.map(
            (item) =>
              item.value
          )
        }
        employees={[]}
        submitting={
          submitting
        }
        error={
          modalOpen
            ? error
            : ""
        }
        canSelectEmployee={
          false
        }
        onClose={
          closeModal
        }
        onSubmit={
          handleSubmit
        }
        onChange={
          handleFormChange
        }
      />
    </div>
  );
};

export default Leave;