import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AccessTimeRounded,
  AssignmentTurnedInRounded,
  BeachAccessRounded,
  GroupsRounded,
} from "@mui/icons-material";
import toast from "react-hot-toast";

import api from "../services/api";

import ReportsHeader from "../components/reports/ReportsHeader";
import ReportsStatCard from "../components/reports/ReportsStatCard";
import ReportsToolbar from "../components/reports/ReportsToolbar";
import AttendanceTrendChart from "../components/reports/AttendanceTrendChart";
import ProductivityTrendChart from "../components/reports/ProductivityTrendChart";
import LeaveAnalyticsChart from "../components/reports/LeaveAnalyticsChart";
import DepartmentPerformanceTable from "../components/reports/DepartmentPerformanceTable";
import ReportsSkeleton from "../components/reports/ReportsSkeleton";

import type {
  ReportRange,
  ReportScope,
} from "../components/reports/ReportsToolbar";

import type {
  AttendanceTrendPoint,
} from "../components/reports/AttendanceTrendChart";

import type {
  ProductivityTrendPoint,
} from "../components/reports/ProductivityTrendChart";

import type {
  LeaveAnalyticsPoint,
} from "../components/reports/LeaveAnalyticsChart";

import type {
  DepartmentPerformance,
} from "../components/reports/DepartmentPerformanceTable";

interface ReportsSummary {
  totalEmployees: number;
  attendanceRate: number;
  productivityScore: number;
  totalLeaveRequests: number;
  completedTasks: number;
  workingHours: number;
}

interface RawProductivityTrendPoint {
  date?: string;
  label?: string;
  productivityScore?: number;
  tasksCompleted?: number;
  completedTasks?: number;
  tasksAssigned?: number;
  pendingTasks?: number;
  workingHours?: number;
  totalHours?: number;
}

interface ReportsPayload {
  summary?: Partial<ReportsSummary>;
  attendanceTrend?: AttendanceTrendPoint[];
  productivityTrend?: RawProductivityTrendPoint[];
  leaveAnalytics?: LeaveAnalyticsPoint[];
  departmentPerformance?: DepartmentPerformance[];
  departments?: string[];
}

interface ReportsApiResponse extends ReportsPayload {
  success?: boolean;
  data?: ReportsPayload;
}

const initialSummary: ReportsSummary = {
  totalEmployees: 0,
  attendanceRate: 0,
  productivityScore: 0,
  totalLeaveRequests: 0,
  completedTasks: 0,
  workingHours: 0,
};

const safeNumber = (
  value: unknown,
  fallback = 0
): number => {
  const parsedValue = Number(value);

  return Number.isFinite(parsedValue)
    ? parsedValue
    : fallback;
};

const normalizeProductivityTrend = (
  records: RawProductivityTrendPoint[]
): ProductivityTrendPoint[] => {
  return records.map((item, index) => {
    const completedTasks = safeNumber(
      item.completedTasks ??
        item.tasksCompleted
    );

    const assignedTasks = safeNumber(
      item.tasksAssigned
    );

    const pendingTasks =
      item.pendingTasks !== undefined
        ? safeNumber(item.pendingTasks)
        : Math.max(
            assignedTasks -
              completedTasks,
            0
          );

    return {
      label:
        item.label ||
        item.date ||
        `Record ${index + 1}`,
      productivityScore: safeNumber(
        item.productivityScore
      ),
      completedTasks,
      pendingTasks,
      totalHours: safeNumber(
        item.totalHours ??
          item.workingHours
      ),
    };
  });
};

const escapeCsvValue = (
  value: string | number
): string => {
  const text = String(value ?? "");

  if (
    text.includes(",") ||
    text.includes('"') ||
    text.includes("\n")
  ) {
    return `"${text.replace(/"/g, '""')}"`;
  }

  return text;
};

const downloadCsv = (
  filename: string,
  rows: Array<Array<string | number>>
): void => {
  const csvContent = rows
    .map((row) =>
      row
        .map((value) => escapeCsvValue(value))
        .join(",")
    )
    .join("\n");

  const blob = new Blob(
    [csvContent],
    {
      type: "text/csv;charset=utf-8;",
    }
  );

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = filename;

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);
};

const Reports = () => {
  const [summary, setSummary] =
    useState<ReportsSummary>(initialSummary);

  const [
    attendanceTrend,
    setAttendanceTrend,
  ] = useState<AttendanceTrendPoint[]>([]);

  const [
    productivityTrend,
    setProductivityTrend,
  ] = useState<ProductivityTrendPoint[]>([]);

  const [
    leaveAnalytics,
    setLeaveAnalytics,
  ] = useState<LeaveAnalyticsPoint[]>([]);

  const [
    departmentPerformance,
    setDepartmentPerformance,
  ] = useState<DepartmentPerformance[]>([]);

  const [
    departments,
    setDepartments,
  ] = useState<string[]>([]);

  const [search, setSearch] =
    useState("");

  const [
    departmentFilter,
    setDepartmentFilter,
  ] = useState("");

  const [range, setRange] =
    useState<ReportRange>("30d");

  const [scope, setScope] =
    useState<ReportScope>("all");

  const [loading, setLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const fetchReports = useCallback(
    async (
      showRefreshMessage = false
    ): Promise<void> => {
      try {
        if (showRefreshMessage) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        const response =
          await api.get<ReportsApiResponse>(
            "/reports/overview",
            {
              params: {
                range,
                department:
                  departmentFilter ||
                  undefined,
              },
            }
          );

        const responseData =
          response.data.data ??
          response.data;

        const receivedSummary =
          responseData.summary ?? {};

        setSummary({
          totalEmployees: safeNumber(
            receivedSummary.totalEmployees
          ),

          attendanceRate: safeNumber(
            receivedSummary.attendanceRate
          ),

          productivityScore: safeNumber(
            receivedSummary.productivityScore
          ),

          totalLeaveRequests: safeNumber(
            receivedSummary.totalLeaveRequests
          ),

          completedTasks: safeNumber(
            receivedSummary.completedTasks
          ),

          workingHours: safeNumber(
            receivedSummary.workingHours
          ),
        });

        setAttendanceTrend(
          Array.isArray(
            responseData.attendanceTrend
          )
            ? responseData.attendanceTrend
            : []
        );

        const rawProductivityTrend =
          Array.isArray(
            responseData.productivityTrend
          )
            ? responseData.productivityTrend
            : [];

        setProductivityTrend(
          normalizeProductivityTrend(
            rawProductivityTrend
          )
        );

        setLeaveAnalytics(
          Array.isArray(
            responseData.leaveAnalytics
          )
            ? responseData.leaveAnalytics
            : []
        );

        setDepartmentPerformance(
          Array.isArray(
            responseData.departmentPerformance
          )
            ? responseData.departmentPerformance
            : []
        );

        const performanceData:
          DepartmentPerformance[] =
            Array.isArray(
              responseData.departmentPerformance
            )
              ? responseData.departmentPerformance
              : [];

        if (
          Array.isArray(
            responseData.departments
          )
        ) {
          setDepartments(
            responseData.departments.filter(
              (
                department
              ): department is string =>
                typeof department ===
                  "string" &&
                department.trim().length >
                  0
            )
          );
        } else {
          const uniqueDepartments:
            string[] = Array.from(
              new Set<string>(
                performanceData
                  .map(
                    (
                      item: DepartmentPerformance
                    ) =>
                      item.department
                  )
                  .filter(
                    (
                      department
                    ): department is string =>
                      typeof department ===
                        "string" &&
                      department.trim()
                        .length > 0
                  )
              )
            );

          setDepartments(
            uniqueDepartments
          );
        }

        if (showRefreshMessage) {
          toast.success(
            "Reports refreshed successfully."
          );
        }
      } catch (error) {
        console.error(
          "Unable to load reports:",
          error
        );

        setSummary(initialSummary);
        setAttendanceTrend([]);
        setProductivityTrend([]);
        setLeaveAnalytics([]);
        setDepartmentPerformance([]);

        toast.error(
          "Unable to load report analytics."
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [
      departmentFilter,
      range,
    ]
  );

  useEffect(() => {
    void fetchReports();
  }, [fetchReports]);

  const filteredDepartmentData =
    useMemo(() => {
      const normalizedSearch =
        search.trim().toLowerCase();

      return departmentPerformance.filter(
        (item) => {
          const matchesDepartment =
            !departmentFilter ||
            item.department ===
              departmentFilter;

          const matchesSearch =
            !normalizedSearch ||
            item.department
              .toLowerCase()
              .includes(
                normalizedSearch
              );

          return (
            matchesDepartment &&
            matchesSearch
          );
        }
      );
    }, [
      departmentFilter,
      departmentPerformance,
      search,
    ]);

  const hasActiveFilters =
    search.trim().length > 0 ||
    departmentFilter !== "" ||
    range !== "30d" ||
    scope !== "all";

  const clearFilters = (): void => {
    setSearch("");
    setDepartmentFilter("");
    setRange("30d");
    setScope("all");
  };

  const exportReport = (): void => {
    const generatedDate =
      new Date().toLocaleString();

    const rows: Array<
      Array<string | number>
    > = [
      [
        "Employee Attendance & Productivity Report",
      ],
      ["Generated", generatedDate],
      ["Report Range", range],
      [
        "Department",
        departmentFilter ||
          "All Departments",
      ],
      [],
      ["Summary"],
      [
        "Total Employees",
        summary.totalEmployees,
      ],
      [
        "Attendance Rate",
        `${summary.attendanceRate.toFixed(
          1
        )}%`,
      ],
      [
        "Productivity Score",
        `${summary.productivityScore.toFixed(
          1
        )}%`,
      ],
      [
        "Leave Requests",
        summary.totalLeaveRequests,
      ],
      [
        "Completed Tasks",
        summary.completedTasks,
      ],
      [
        "Working Hours",
        summary.workingHours.toFixed(1),
      ],
      [],
      [
        "Department",
        "Employees",
        "Attendance Rate",
        "Productivity Score",
        "Completed Tasks",
        "Pending Tasks",
        "Leave Requests",
        "Trend",
      ],
      ...filteredDepartmentData.map(
        (item) => [
          item.department,
          item.employeeCount,
          `${item.attendanceRate.toFixed(
            1
          )}%`,
          `${item.productivityScore.toFixed(
            1
          )}%`,
          item.completedTasks,
          item.pendingTasks,
          item.leaveRequests,
          `${item.trend.toFixed(1)}%`,
        ]
      ),
    ];

    const date =
      new Date()
        .toISOString()
        .split("T")[0];

    downloadCsv(
      `workforce-report-${date}.csv`,
      rows
    );

    toast.success(
      "Report exported successfully."
    );
  };

  if (loading) {
  return (
    <div className="min-h-screen bg-slate-50 px-4 py-5 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1600px]">
        <ReportsSkeleton />
      </div>
    </div>
  );
}

return (
  <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(99,102,241,0.10),_transparent_30%),radial-gradient(circle_at_top_right,_rgba(14,165,233,0.08),_transparent_28%),#f8fafc] px-4 py-5 sm:px-6 lg:px-8">
    <div className="mx-auto max-w-[1600px] space-y-6">
      <ReportsHeader
        totalEmployees={
          summary.totalEmployees
        }
        attendanceRate={
          summary.attendanceRate
        }
        productivityScore={
          summary.productivityScore
        }
        onExport={exportReport}
      />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <ReportsStatCard
          title="Total Employees"
          value={
            summary.totalEmployees
          }
          note="Employees included in the selected report period."
          icon={<GroupsRounded />}
          tone="blue"
          index={0}
        />

        <ReportsStatCard
          title="Attendance Rate"
          value={`${Number(
            summary.attendanceRate ?? 0
          ).toFixed(1)}%`}
          note="Average attendance across the selected workforce."
          icon={
            <AccessTimeRounded />
          }
          tone="green"
          index={1}
        />

        <ReportsStatCard
          title="Completed Tasks"
          value={
            summary.completedTasks
          }
          note={`${Number(
            summary.workingHours ?? 0
          ).toFixed(
            1
          )} working hours recorded.`}
          icon={
            <AssignmentTurnedInRounded />
          }
          tone="purple"
          index={2}
        />

        <ReportsStatCard
          title="Leave Requests"
          value={
            summary.totalLeaveRequests
          }
          note="Total leave requests submitted during this period."
          icon={
            <BeachAccessRounded />
          }
          tone="orange"
          index={3}
        />
      </section>

      <ReportsToolbar
        search={search}
        departmentFilter={
          departmentFilter
        }
        range={range}
        scope={scope}
        departments={departments}
        loading={refreshing}
        hasActiveFilters={
          hasActiveFilters
        }
        onSearchChange={setSearch}
        onDepartmentChange={
          setDepartmentFilter
        }
        onRangeChange={setRange}
        onScopeChange={setScope}
        onClearFilters={
          clearFilters
        }
        onRefresh={() =>
          void fetchReports(true)
        }
      />

      {(scope === "all" ||
        scope === "attendance" ||
        scope ===
          "productivity") && (
        <section
          className={`grid gap-6 ${
            scope === "all"
              ? "xl:grid-cols-2"
              : "grid-cols-1"
          }`}
        >
          {(scope === "all" ||
            scope ===
              "attendance") && (
            <AttendanceTrendChart
              data={
                attendanceTrend
              }
              loading={refreshing}
            />
          )}

          {(scope === "all" ||
            scope ===
              "productivity") && (
            <ProductivityTrendChart
              data={productivityTrend}
              loading={refreshing}
            />
          )}
        </section>
      )}

      {(scope === "all" ||
        scope === "leave") && (
        <LeaveAnalyticsChart
          data={leaveAnalytics}
          loading={refreshing}
        />
      )}

      <DepartmentPerformanceTable
        data={
          filteredDepartmentData
        }
        loading={refreshing}
      />
    </div>
  </main>
);
};

export default Reports;