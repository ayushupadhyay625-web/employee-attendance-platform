import type { FormEvent } from "react";
import CalendarTodayOutlinedIcon from "@mui/icons-material/CalendarTodayOutlined";
import AccessTimeOutlinedIcon from "@mui/icons-material/AccessTimeOutlined";
import SubjectOutlinedIcon from "@mui/icons-material/SubjectOutlined";
import AssignmentTurnedInRoundedIcon from "@mui/icons-material/AssignmentTurnedInRounded";
import CalendarMonthOutlinedIcon from "@mui/icons-material/CalendarMonthOutlined";
import "./LeaveManagement.css";
import { useAuth } from "../context/AuthContext";
import {
  useCallback,
  useEffect,
  useState,
} from "react";
import {
  AddCircleOutlineRounded,
  CalendarMonthRounded,
  CheckCircleOutlineRounded,
  GroupsRounded,
  HourglassEmptyRounded,
} from "@mui/icons-material";

import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  InputLabel,
  MenuItem,
  Pagination,
  Select,
  Snackbar,
  Stack,
  TextField,
  Typography,
} from "@mui/material";

import api from "../api/axios";

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

type UserRole = "admin" | "teamLead" | "employee";

type LeaveStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "cancelled";

type LeaveType =
  | "casual"
  | "sick"
  | "earned"
  | "maternity"
  | "paternity"
  | "unpaid"
  | "other";

interface CurrentUser {
  _id?: string;
  id?: string;
  userId?: string;
  name?: string;
  email?: string;
  role?: UserRole | string;
}

interface Employee {
  _id: string;
  name?: string;
  fullName?: string;
  email?: string;
  employeeId?: string;
  employeeCode?: string;
  department?: string;
  designation?: string;
  role?: UserRole | string;

  avatar?: string;
  profileImage?: string;
  profilePicture?: string;
  image?: string;
}

interface LeaveRecord {
  _id: string;
  employee: Employee | string;
  leaveType: LeaveType;
  startDate: string;
  endDate: string;
  totalDays: number;
  reason: string;
  status: LeaveStatus;
  reviewComment?: string;
  reviewedBy?: Employee | string;
  reviewedAt?: string;
  cancellationReason?: string;
  cancelledAt?: string;
  createdAt: string;
  updatedAt: string;
}

interface LeaveListResponse {
  success: boolean;
  count: number;
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  data: LeaveRecord[];
}

interface LeaveOptionsResponse {
  success: boolean;
  data: {
    leaveTypes: LeaveType[];
    leaveStatuses: LeaveStatus[];
    employees: Employee[];
    departments: string[];
  };
}

interface StatusStats {
  count: number;
  totalDays: number;
}

interface LeaveStatsResponse {
  success: boolean;
  data: {
    totalRequests: number;
    totalDays: number;
    employeesOnLeaveToday: number;
    byStatus: Partial<Record<LeaveStatus, StatusStats>>;
    byLeaveType: Array<{
      leaveType: LeaveType;
      count: number;
      totalDays: number;
    }>;
  };
}

interface LeaveFormData {
  employee: string;
  leaveType: LeaveType;
  startDate: string;
  endDate: string;
  reason: string;
}

interface NotificationState {
  open: boolean;
  message: string;
  severity: "success" | "error" | "warning" | "info";
}

/* -------------------------------------------------------------------------- */
/* Constants                                                                  */
/* -------------------------------------------------------------------------- */

const PAGE_SIZE = 10;

const DEFAULT_LEAVE_TYPES: LeaveType[] = [
  "casual",
  "sick",
  "earned",
  "maternity",
  "paternity",
  "unpaid",
  "other",
];

const DEFAULT_FORM: LeaveFormData = {
  employee: "",
  leaveType: "casual",
  startDate: "",
  endDate: "",
  reason: "",
};

const DEFAULT_STATS = {
  totalRequests: 0,
  totalDays: 0,
  employeesOnLeaveToday: 0,
  pending: 0,
  approved: 0,
  rejected: 0,
  cancelled: 0,
};

/* -------------------------------------------------------------------------- */
/* Utility functions                                                          */
/* -------------------------------------------------------------------------- */

const normalizeRole = (role?: string): string =>
  String(role || "")
    .trim()
    .replace(/[\s_-]+/g, "")
    .toLowerCase();

const isManagerRole = (role?: string): boolean => {
  const normalizedRole = normalizeRole(role);

  return normalizedRole === "admin" || normalizedRole === "teamlead";
};



const getCurrentUserId = (user: CurrentUser): string =>
  String(user._id || user.id || user.userId || "");

const getEmployeeId = (employee: Employee | string): string =>
  typeof employee === "string" ? employee : employee._id;

const getEmployeeName = (
  employee: Employee | string,
): string => {
  if (typeof employee === "string") {
    return "Employee";
  }

  return (
    employee.fullName ||
    employee.name ||
    employee.email ||
    employee.employeeCode ||
    employee.employeeId ||
    "Employee"
  );
};

const getEmployeeAvatar = (
  employee: Employee | string,
): string | undefined => {
  if (typeof employee === "string") {
    return undefined;
  }

  return (
    employee.avatar ||
    employee.profileImage ||
    employee.profilePicture ||
    employee.image ||
    undefined
  );
};

const getEmployeeDepartment = (
  employee: Employee | string,
): string => {
  if (typeof employee === "string") {
    return "Department not assigned";
  }

  return employee.department || "Department not assigned";
};

const formatText = (value: string): string =>
  value
    .replace(/[_-]/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());

const formatDate = (value?: string): string => {
  if (!value) {
    return "-";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getErrorMessage = (
  error: unknown,
  fallbackMessage: string,
): string => {
  const apiError = error as {
    response?: {
      data?: {
        message?: string;
      };
    };
    message?: string;
  };

  return (
    apiError.response?.data?.message ||
    apiError.message ||
    fallbackMessage
  );
};

const getStatusColor = (
  status: LeaveStatus,
): "default" | "warning" | "success" | "error" => {
  switch (status) {
    case "pending":
      return "warning";

    case "approved":
      return "success";

    case "rejected":
      return "error";

    default:
      return "default";
  }
};

/* -------------------------------------------------------------------------- */
/* Component                                                                  */
/* -------------------------------------------------------------------------- */

export default function LeaveManagement() {
    const { user } = useAuth();

const currentUser: CurrentUser = {
  _id: user?._id,
  id: user?.id,
  name: user?.name,
  email: user?.email,
  role: user?.role,
};

const currentUserId = getCurrentUserId(currentUser);

const managerAccess = isManagerRole(currentUser.role);

const adminAccess =
  normalizeRole(currentUser.role) === "admin";

  const [leaves, setLeaves] = useState<LeaveRecord[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [leaveTypes, setLeaveTypes] =
    useState<LeaveType[]>(DEFAULT_LEAVE_TYPES);

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [leaveTypeFilter, setLeaveTypeFilter] = useState("");
  const [employeeFilter, setEmployeeFilter] = useState("");

  const [stats, setStats] = useState(DEFAULT_STATS);

  const [formOpen, setFormOpen] = useState(false);
  const [editingLeave, setEditingLeave] =
    useState<LeaveRecord | null>(null);
  const [formData, setFormData] =
    useState<LeaveFormData>(DEFAULT_FORM);

  const [reviewOpen, setReviewOpen] = useState(false);
  const [reviewingLeave, setReviewingLeave] =
    useState<LeaveRecord | null>(null);
  const [reviewStatus, setReviewStatus] =
    useState<"approved" | "rejected">("approved");
  const [reviewComment, setReviewComment] = useState("");

  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancellingLeave, setCancellingLeave] =
    useState<LeaveRecord | null>(null);
  const [cancellationReason, setCancellationReason] = useState("");

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletingLeave, setDeletingLeave] =
    useState<LeaveRecord | null>(null);

  const [notification, setNotification] =
    useState<NotificationState>({
      open: false,
      message: "",
      severity: "success",
    });

  /* ------------------------------------------------------------------------ */
  /* Notification helpers                                                     */
  /* ------------------------------------------------------------------------ */

  const showNotification = useCallback(
    (
      message: string,
      severity: NotificationState["severity"] = "success",
    ) => {
      setNotification({
        open: true,
        message,
        severity,
      });
    },
    [],
  );

  const closeNotification = () => {
    setNotification((previous) => ({
      ...previous,
      open: false,
    }));
  };

  /* ------------------------------------------------------------------------ */
  /* API calls                                                                */
  /* ------------------------------------------------------------------------ */

  const fetchLeaves = useCallback(async () => {
    try {
      setLoading(true);

      const response = await api.get<LeaveListResponse>("/leaves", {
        params: {
          page,
          limit: PAGE_SIZE,
          search: search || undefined,
          status: statusFilter || undefined,
          leaveType: leaveTypeFilter || undefined,
          employee:
            managerAccess && employeeFilter
              ? employeeFilter
              : undefined,
          sortBy: "createdAt",
          sortOrder: "desc",
        },
      });

      setLeaves(response.data.data || []);
      setTotalRecords(response.data.total || 0);
      setTotalPages(Math.max(response.data.totalPages || 1, 1));
    } catch (error) {
      setLeaves([]);

      showNotification(
        getErrorMessage(error, "Unable to load leave records."),
        "error",
      );
    } finally {
      setLoading(false);
    }
  }, [
    employeeFilter,
    leaveTypeFilter,
    managerAccess,
    page,
    search,
    showNotification,
    statusFilter,
  ]);

  const fetchOptions = useCallback(async () => {
    try {
      const response =
        await api.get<LeaveOptionsResponse>("/leaves/options");

      const options = response.data.data;

      setLeaveTypes(
        options.leaveTypes?.length
          ? options.leaveTypes
          : DEFAULT_LEAVE_TYPES,
      );

      setEmployees(options.employees || []);
    } catch (error) {
      console.error("Unable to load leave options:", error);
    }
  }, []);

  const fetchStats = useCallback(async () => {
    try {
      const response =
        await api.get<LeaveStatsResponse>("/leaves/stats");

      const data = response.data.data;

      setStats({
        totalRequests: data.totalRequests || 0,
        totalDays: data.totalDays || 0,
        employeesOnLeaveToday:
          data.employeesOnLeaveToday || 0,
        pending: data.byStatus?.pending?.count || 0,
        approved: data.byStatus?.approved?.count || 0,
        rejected: data.byStatus?.rejected?.count || 0,
        cancelled: data.byStatus?.cancelled?.count || 0,
      });
    } catch (error) {
      console.error("Unable to load leave statistics:", error);
    }
  }, []);

  const refreshData = useCallback(async () => {
    await Promise.all([fetchLeaves(), fetchStats()]);
  }, [fetchLeaves, fetchStats]);

  useEffect(() => {
    void fetchOptions();
  }, [fetchOptions]);

  useEffect(() => {
    void fetchLeaves();
  }, [fetchLeaves]);

  useEffect(() => {
    void fetchStats();
  }, [fetchStats]);

  /* ------------------------------------------------------------------------ */
  /* Search and filters                                                       */
  /* ------------------------------------------------------------------------ */

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  };

  const clearFilters = () => {
    setSearchInput("");
    setSearch("");
    setStatusFilter("");
    setLeaveTypeFilter("");
    setEmployeeFilter("");
    setPage(1);
  };

  /* ------------------------------------------------------------------------ */
  /* Form actions                                                             */
  /* ------------------------------------------------------------------------ */

  const openCreateForm = () => {
    setEditingLeave(null);
    setFormData(DEFAULT_FORM);
    setFormOpen(true);
  };

  const openEditForm = (leave: LeaveRecord) => {
    setEditingLeave(leave);

    setFormData({
      employee: getEmployeeId(leave.employee),
      leaveType: leave.leaveType,
      startDate: leave.startDate.slice(0, 10),
      endDate: leave.endDate.slice(0, 10),
      reason: leave.reason,
    });

    setFormOpen(true);
  };

  const closeForm = () => {
    if (actionLoading) {
      return;
    }

    setFormOpen(false);
    setEditingLeave(null);
    setFormData(DEFAULT_FORM);
  };

  const updateFormField = (
    field: keyof LeaveFormData,
    value: string,
  ) => {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const validateLeaveForm = (): string | null => {
    if (!formData.leaveType) {
      return "Please select a leave type.";
    }

    if (!formData.startDate) {
      return "Please select the start date.";
    }

    if (!formData.endDate) {
      return "Please select the end date.";
    }

    const startDate = new Date(formData.startDate);
    const endDate = new Date(formData.endDate);

    if (endDate < startDate) {
      return "End date cannot be before start date.";
    }

    if (formData.reason.trim().length < 3) {
      return "Please enter a valid leave reason.";
    }

    return null;
  };

  const submitLeaveForm = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    const validationError = validateLeaveForm();

    if (validationError) {
      showNotification(validationError, "warning");
      return;
    }

    try {
      setActionLoading(true);

      const payload = {
        leaveType: formData.leaveType,
        startDate: formData.startDate,
        endDate: formData.endDate,
        reason: formData.reason.trim(),
        ...(managerAccess && formData.employee
          ? { employee: formData.employee }
          : {}),
      };

      if (editingLeave) {
        await api.put(`/leaves/${editingLeave._id}`, payload);

        showNotification("Leave request updated successfully.");
      } else {
        await api.post("/leaves", payload);

        showNotification("Leave request submitted successfully.");
      }

      setFormOpen(false);
      setEditingLeave(null);
      setFormData(DEFAULT_FORM);

      await refreshData();
    } catch (error) {
      showNotification(
        getErrorMessage(error, "Unable to save leave request."),
        "error",
      );
    } finally {
      setActionLoading(false);
    }
  };

  /* ------------------------------------------------------------------------ */
  /* Review actions                                                           */
  /* ------------------------------------------------------------------------ */

  const openReviewDialog = (
    leave: LeaveRecord,
    status: "approved" | "rejected",
  ) => {
    setReviewingLeave(leave);
    setReviewStatus(status);
    setReviewComment("");
    setReviewOpen(true);
  };

  const closeReviewDialog = () => {
    if (actionLoading) {
      return;
    }

    setReviewOpen(false);
    setReviewingLeave(null);
    setReviewComment("");
  };

  const submitReview = async () => {
    if (!reviewingLeave) {
      return;
    }

    if (
      reviewStatus === "rejected" &&
      reviewComment.trim().length < 3
    ) {
      showNotification(
        "Please provide a valid rejection reason.",
        "warning",
      );

      return;
    }

    try {
      setActionLoading(true);

      await api.patch(`/leaves/${reviewingLeave._id}/review`, {
        status: reviewStatus,
        reviewComment: reviewComment.trim(),
      });

      showNotification(
        `Leave request ${reviewStatus} successfully.`,
      );

      setReviewOpen(false);
      setReviewingLeave(null);
      setReviewComment("");

      await refreshData();
    } catch (error) {
      showNotification(
        getErrorMessage(error, "Unable to review leave request."),
        "error",
      );
    } finally {
      setActionLoading(false);
    }
  };

  /* ------------------------------------------------------------------------ */
  /* Cancel actions                                                           */
  /* ------------------------------------------------------------------------ */

  const openCancelDialog = (leave: LeaveRecord) => {
    setCancellingLeave(leave);
    setCancellationReason("");
    setCancelOpen(true);
  };

  const closeCancelDialog = () => {
    if (actionLoading) {
      return;
    }

    setCancelOpen(false);
    setCancellingLeave(null);
    setCancellationReason("");
  };

  const submitCancellation = async () => {
    if (!cancellingLeave) {
      return;
    }

    try {
      setActionLoading(true);

      await api.patch(`/leaves/${cancellingLeave._id}/cancel`, {
        cancellationReason: cancellationReason.trim(),
      });

      showNotification("Leave request cancelled successfully.");

      setCancelOpen(false);
      setCancellingLeave(null);
      setCancellationReason("");

      await refreshData();
    } catch (error) {
      showNotification(
        getErrorMessage(error, "Unable to cancel leave request."),
        "error",
      );
    } finally {
      setActionLoading(false);
    }
  };

  /* ------------------------------------------------------------------------ */
  /* Delete actions                                                           */
  /* ------------------------------------------------------------------------ */

  const openDeleteDialog = (leave: LeaveRecord) => {
    setDeletingLeave(leave);
    setDeleteOpen(true);
  };

  const closeDeleteDialog = () => {
    if (actionLoading) {
      return;
    }

    setDeleteOpen(false);
    setDeletingLeave(null);
  };

  const submitDelete = async () => {
    if (!deletingLeave) {
      return;
    }

    try {
      setActionLoading(true);

      await api.delete(`/leaves/${deletingLeave._id}`);

      showNotification("Leave request deleted successfully.");

      setDeleteOpen(false);
      setDeletingLeave(null);

      if (leaves.length === 1 && page > 1) {
        setPage((previous) => previous - 1);
        await fetchStats();
      } else {
        await refreshData();
      }
    } catch (error) {
      showNotification(
        getErrorMessage(error, "Unable to delete leave request."),
        "error",
      );
    } finally {
      setActionLoading(false);
    }
  };

  /* ------------------------------------------------------------------------ */
  /* Permissions                                                              */
  /* ------------------------------------------------------------------------ */

  const isLeaveOwner = (leave: LeaveRecord): boolean =>
    Boolean(currentUserId) &&
    String(getEmployeeId(leave.employee)) === String(currentUserId);

  const canEditLeave = (leave: LeaveRecord): boolean =>
    leave.status === "pending" &&
    (managerAccess || isLeaveOwner(leave));

  const canCancelLeave = (leave: LeaveRecord): boolean =>
    ["pending", "approved"].includes(leave.status) &&
    (managerAccess || isLeaveOwner(leave));

  const canDeleteLeave = (leave: LeaveRecord): boolean => {
    if (adminAccess) {
      return true;
    }

    return (
      isLeaveOwner(leave) &&
      ["pending", "cancelled"].includes(leave.status)
    );
  };

  /* ------------------------------------------------------------------------ */
  /* Render                                                                   */
  /* ------------------------------------------------------------------------ */


  return (
    <Box className="leave-page">
      <Box className="leave-hero">
        <Box>
          <Typography className="leave-eyebrow">TEAM LEAVE OVERVIEW</Typography>
          <Typography className="leave-title" variant="h3">
            Leave Management
          </Typography>
          <Typography className="leave-subtitle">
            Apply for leave, monitor requests and manage approvals.
          </Typography>
        </Box>

<Button
  className="apply-leave-button"
  variant="contained"
  size="large"
  startIcon={<AddCircleOutlineRounded />}
  onClick={openCreateForm}
>
  Apply Leave
</Button>
      </Box>

      <Box className="leave-stats-grid">
        <Card className="leave-stat-card leave-stat-card--blue">
          <CardContent>
            <Box className="stat-icon stat-icon-blue">
    <CalendarMonthRounded />
</Box>
            <Box className="stat-content">
              <Typography className="stat-label">Total Requests</Typography>
              <Typography className="stat-value">{stats.totalRequests}</Typography>
              <Typography className="stat-note">
                {stats.totalDays} total leave days
              </Typography>
            </Box>
            <svg className="stat-line" viewBox="0 0 240 45" aria-hidden="true">
              <path d="M2 31 C24 28, 28 36, 48 27 S78 35, 94 24 S124 31, 139 18 S169 28, 187 20 S218 26, 238 12" />
            </svg>
          </CardContent>
        </Card>

        <Card className="leave-stat-card leave-stat-card--orange">
          <CardContent>
            <Box className="stat-icon stat-icon-purple">
    <GroupsRounded />
</Box>
            <Box className="stat-content">
              <Box className="stat-icon stat-icon-orange">
  <HourglassEmptyRounded />
</Box>
              <Typography className="stat-value">{stats.pending}</Typography>
              <Typography className="stat-note stat-note--orange">
                Awaiting review
              </Typography>
            </Box>
            <svg className="stat-line" viewBox="0 0 240 45" aria-hidden="true">
              <path d="M2 32 C20 22, 37 32, 53 29 S83 34, 102 31 S129 20, 148 26 S177 34, 195 22 S221 28, 238 16" />
            </svg>
          </CardContent>
        </Card>

        <Card className="leave-stat-card leave-stat-card--green">
          <CardContent>
            <Box className="stat-icon stat-icon-green">
    <CheckCircleOutlineRounded />
</Box>
            <Box className="stat-content">
              <Typography className="stat-label">Approved Requests</Typography>
              <Typography className="stat-value">{stats.approved}</Typography>
              <Typography className="stat-note stat-note--green">
                Successfully approved
              </Typography>
            </Box>
            <svg className="stat-line" viewBox="0 0 240 45" aria-hidden="true">
              <path d="M2 33 C22 26, 30 30, 48 20 S76 31, 95 22 S124 25, 141 16 S169 26, 189 17 S220 24, 238 10" />
            </svg>
          </CardContent>
        </Card>

        <Card className="leave-stat-card leave-stat-card--purple">
          <CardContent>
            <Box className="stat-icon stat-icon-orange">
    <HourglassEmptyRounded />
</Box>
            <Box className="stat-content">
              <Typography className="stat-label">On Leave Today</Typography>
              <Typography className="stat-value">{stats.employeesOnLeaveToday}</Typography>
              <Typography className="stat-note stat-note--purple">
                Active approved leaves
              </Typography>
            </Box>
            <svg className="stat-line" viewBox="0 0 240 45" aria-hidden="true">
              <path d="M2 25 C18 15, 35 30, 52 21 S82 31, 99 25 S126 34, 144 24 S173 15, 190 27 S218 21, 238 14" />
            </svg>
          </CardContent>
        </Card>
      </Box>

      <Card className="leave-filter-card">
        <CardContent>
          <Box component="form" onSubmit={handleSearch} className="leave-filter-grid">
            <TextField
              className="search-field"
              placeholder="Search employee by name, email or ID"
              size="small"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
             slotProps={{
  input: {
    startAdornment: (
      <span className="field-icon">⌕</span>
    ),
  },
}}
            />

            <FormControl size="small">
              <InputLabel id="leave-status-filter-label">Status</InputLabel>
              <Select
                labelId="leave-status-filter-label"
                value={statusFilter}
                label="Status"
                onChange={(event) => {
                  setStatusFilter(String(event.target.value));
                  setPage(1);
                }}
              >
                <MenuItem value="">All Status</MenuItem>
                <MenuItem value="pending">Pending</MenuItem>
                <MenuItem value="approved">Approved</MenuItem>
                <MenuItem value="rejected">Rejected</MenuItem>
                <MenuItem value="cancelled">Cancelled</MenuItem>
              </Select>
            </FormControl>

            <FormControl size="small">
              <InputLabel id="leave-type-filter-label">Leave Type</InputLabel>
              <Select
                labelId="leave-type-filter-label"
                value={leaveTypeFilter}
                label="Leave Type"
                onChange={(event) => {
                  setLeaveTypeFilter(String(event.target.value));
                  setPage(1);
                }}
              >
                <MenuItem value="">All Types</MenuItem>
                {leaveTypes.map((leaveType) => (
                  <MenuItem key={leaveType} value={leaveType}>
                    {formatText(leaveType)}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {managerAccess && (
              <FormControl size="small">
                <InputLabel id="employee-filter-label">Employee</InputLabel>
                <Select
                  labelId="employee-filter-label"
                  value={employeeFilter}
                  label="Employee"
                  onChange={(event) => {
                    setEmployeeFilter(String(event.target.value));
                    setPage(1);
                  }}
                >
                  <MenuItem value="">All Employees</MenuItem>
                  {employees.map((employee) => (
                    <MenuItem key={employee._id} value={employee._id}>
                      {getEmployeeName(employee)}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}

            <Button className="search-button" type="submit" variant="contained">
              <span className="button-icon">⌕</span>
              Search
            </Button>
            <Button className="clear-button" type="button" variant="outlined" onClick={clearFilters}>
              ↻ Clear
            </Button>
          </Box>
        </CardContent>
      </Card>

      <Card className="leave-list-card">
        <CardContent>
          <Box className="leave-list-header">
            <Box className="leave-list-title-wrap">
              <Box className="leave-list-icon">▣</Box>
              <Box className="leave-list-heading">
  <AssignmentTurnedInRoundedIcon className="leave-section-icon" />

  <Box className="leave-list-heading">
  <CalendarMonthOutlinedIcon className="leave-section-icon" />

  <Typography className="leave-list-title">
    Leave Requests
  </Typography>

  <Chip
    label={`${totalRecords} records`}
    size="small"
    className="record-chip"
  />
</Box>
</Box>
              <Chip className="record-chip" size="small" label={`${totalRecords} records`} />
            </Box>
            <Box className="sort-placeholder">Newest First⌄</Box>
          </Box>

          {loading ? (
            <Box className="state-box"><CircularProgress /></Box>
          ) : leaves.length === 0 ? (
            <Box className="state-box">
              <Typography variant="h6">No leave requests found</Typography>
              <Typography color="text.secondary">Apply for leave or change the current filters.</Typography>
            </Box>
          ) : (
            <Stack className="leave-request-list" spacing={2}>
              {leaves.map((leave) => (
                <Card
                  key={leave._id}
                  className={`leave-request-card leave-request-card--${leave.status}`}
                  variant="outlined"
                >
                  <CardContent>
                    <Box className="leave-request-main">
                     <Avatar
  className="leave-employee-avatar"
  
  src={getEmployeeAvatar(leave.employee)}
  alt={getEmployeeName(leave.employee)}
>
  {getEmployeeName(leave.employee)
    .charAt(0)
    .toUpperCase()}
</Avatar>

                      <Box className="leave-request-info">
                        <Box className="employee-heading-row">
                          <Typography variant="h6" className="employee-name">
                            {getEmployeeName(leave.employee)}
                          </Typography>
                          <Chip size="small" className="leave-type-chip" label={formatText(leave.leaveType)} />
                          <Chip
                            size="small"
                            color={getStatusColor(leave.status)}
                            className="status-chip"
                            label={formatText(leave.status)}
                          />
                        </Box>
                        <Typography className="department-text">
  {getEmployeeDepartment(leave.employee).toUpperCase()}
</Typography>

                        <Box className="leave-meta-row">
  <Box className="leave-meta-item">
    <CalendarTodayOutlinedIcon className="leave-meta-icon" />

    <Typography className="leave-date-text">
      {formatDate(leave.startDate)} –{" "}
      {formatDate(leave.endDate)}
    </Typography>
  </Box>

  <span className="meta-divider" />

  <Box className="leave-meta-item">
    <AccessTimeOutlinedIcon className="leave-meta-icon" />

    <Typography className="leave-days-text">
      {leave.totalDays} day
      {leave.totalDays === 1 ? "" : "s"}
    </Typography>
  </Box>
</Box>

<Box className="leave-reason-row">
  <SubjectOutlinedIcon className="leave-reason-icon" />

  <Typography className="reason-text">
    {leave.reason}
  </Typography>
</Box>

                        {leave.reviewComment && (
                          <Alert severity={leave.status === "rejected" ? "error" : "info"} className="inline-alert">
                            Review comment: {leave.reviewComment}
                          </Alert>
                        )}

                        {leave.cancellationReason && (
                          <Alert severity="warning" className="inline-alert">
                            Cancellation reason: {leave.cancellationReason}
                          </Alert>
                        )}

                        <Typography className="submitted-text">
                          Submitted on {formatDate(leave.createdAt)}
                        </Typography>
                      </Box>

                      <Box className="leave-actions">
                        {managerAccess && leave.status === "pending" && (
                          <>
                            <Button className="action-approve" variant="contained" color="success" onClick={() => openReviewDialog(leave, "approved")}>
                              ✓ Approve
                            </Button>
                            <Button className="action-reject" variant="contained" color="error" onClick={() => openReviewDialog(leave, "rejected")}>
                              × Reject
                            </Button>
                          </>
                        )}

                        {canEditLeave(leave) && (
                          <Button className="action-edit" variant="outlined" onClick={() => openEditForm(leave)}>
                            ✎ Edit
                          </Button>
                        )}

                        {canCancelLeave(leave) && (
                          <Button className="action-cancel" variant="outlined" color="warning" onClick={() => openCancelDialog(leave)}>
                            ⊘ Cancel
                          </Button>
                        )}

                        {canDeleteLeave(leave) && (
                          <Button className="action-delete" variant="outlined" color="error" onClick={() => openDeleteDialog(leave)}>
                            ♙ Delete
                          </Button>
                        )}
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              ))}
            </Stack>
          )}

          {!loading && totalPages > 1 && (
            <Box className="pagination-wrap">
              <Pagination page={page} count={totalPages} color="primary" onChange={(_event, selectedPage) => setPage(selectedPage)} />
            </Box>
          )}
        </CardContent>
      </Card>

      <Dialog open={formOpen} onClose={closeForm} fullWidth maxWidth="sm">
        <Box component="form" onSubmit={submitLeaveForm}>
          <DialogTitle>{editingLeave ? "Edit Leave Request" : "Apply for Leave"}</DialogTitle>
          <DialogContent>
            <Stack
              sx={{
                gap: 2,
                mt: 1,
              }}
            >
              {managerAccess && !editingLeave && (
                <FormControl fullWidth>
                  <InputLabel id="leave-employee-label">Employee</InputLabel>
                  <Select
                    labelId="leave-employee-label"
                    value={formData.employee}
                    label="Employee"
                    onChange={(event) => updateFormField("employee", String(event.target.value))}
                  >
                    <MenuItem value="">Apply for myself</MenuItem>
                    {employees.map((employee) => (
                      <MenuItem key={employee._id} value={employee._id}>
                        {getEmployeeName(employee)}{employee.department ? ` — ${employee.department}` : ""}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              )}

              <FormControl fullWidth required>
                <InputLabel id="leave-form-type-label">Leave Type</InputLabel>
                <Select
                  labelId="leave-form-type-label"
                  value={formData.leaveType}
                  label="Leave Type"
                  onChange={(event) => updateFormField("leaveType", String(event.target.value))}
                >
                  {leaveTypes.map((leaveType) => (
                    <MenuItem key={leaveType} value={leaveType}>{formatText(leaveType)}</MenuItem>
                  ))}
                </Select>
              </FormControl>

              <TextField required fullWidth type="date" label="Start Date" value={formData.startDate} onChange={(event) => updateFormField("startDate", event.target.value)} slotProps={{
                  inputLabel: {
                    shrink: true,
                  },
                }} />
              <TextField required fullWidth type="date" label="End Date" value={formData.endDate} onChange={(event) => updateFormField("endDate", event.target.value)} slotProps={{
                  inputLabel: {
                    shrink: true,
                  },
                }} />
              <TextField required fullWidth multiline minRows={4} label="Reason" value={formData.reason} onChange={(event) => updateFormField("reason", event.target.value)} slotProps={{
                  htmlInput: {
                    maxLength: 1000,
                  },
                }} helperText={`${formData.reason.length}/1000`} />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={closeForm} disabled={actionLoading}>Close</Button>
            <Button type="submit" variant="contained" disabled={actionLoading}>
              {actionLoading ? <CircularProgress size={22} /> : editingLeave ? "Update Request" : "Submit Request"}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      <Dialog open={reviewOpen} onClose={closeReviewDialog} fullWidth maxWidth="sm">
        <DialogTitle>{reviewStatus === "approved" ? "Approve Leave Request" : "Reject Leave Request"}</DialogTitle>
        <DialogContent>
          {reviewingLeave && (
            <Typography sx={{ mb: 2 }}>
              {getEmployeeName(reviewingLeave.employee)} requested {reviewingLeave.totalDays} leave day{reviewingLeave.totalDays === 1 ? "" : "s"}.
            </Typography>
          )}
          <TextField
            fullWidth
            multiline
            minRows={4}
            required={reviewStatus === "rejected"}
            label={reviewStatus === "rejected" ? "Rejection Reason" : "Review Comment"}
            value={reviewComment}
            onChange={(event) => setReviewComment(event.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={closeReviewDialog} disabled={actionLoading}>Close</Button>
          <Button variant="contained" color={reviewStatus === "approved" ? "success" : "error"} onClick={() => void submitReview()} disabled={actionLoading}>
            {actionLoading ? <CircularProgress size={22} /> : reviewStatus === "approved" ? "Approve" : "Reject"}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={cancelOpen} onClose={closeCancelDialog} fullWidth maxWidth="sm">
        <DialogTitle>Cancel Leave Request</DialogTitle>
        <DialogContent>
          <Typography sx={{ mb: 2 }}>Are you sure you want to cancel this leave request?</Typography>
          <TextField fullWidth multiline minRows={3} label="Cancellation Reason" value={cancellationReason} onChange={(event) => setCancellationReason(event.target.value)} />
        </DialogContent>
        <DialogActions>
          <Button onClick={closeCancelDialog} disabled={actionLoading}>Keep Request</Button>
          <Button variant="contained" color="warning" onClick={() => void submitCancellation()} disabled={actionLoading}>
            {actionLoading ? <CircularProgress size={22} /> : "Cancel Leave"}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={deleteOpen} onClose={closeDeleteDialog} fullWidth maxWidth="xs">
        <DialogTitle>Delete Leave Request</DialogTitle>
        <DialogContent>
          <Typography>This action permanently deletes the leave request. Are you sure you want to continue?</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={closeDeleteDialog} disabled={actionLoading}>Close</Button>
          <Button variant="contained" color="error" onClick={() => void submitDelete()} disabled={actionLoading}>
            {actionLoading ? <CircularProgress size={22} /> : "Delete"}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={notification.open} autoHideDuration={4000} onClose={closeNotification} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
        <Alert variant="filled" severity={notification.severity} onClose={closeNotification} sx={{ width: "100%" }}>
          {notification.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}