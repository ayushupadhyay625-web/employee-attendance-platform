
export interface ReportsSummary {
  totalEmployees: number;
  attendanceRate: number;
  productivityScore: number;
  totalLeaveRequests: number;
  completedTasks: number;
  workingHours: number;

  // Optional compatibility fields
  averageProductivity?: number;
  taskCompletionRate?: number;
  totalWorkHours?: number;
}
export interface TopEmployee {
  employeeId: string;
  name: string;
  department?: string;
  averageProductivity: number | string;
}

export interface AttendanceTrendItem {
  date: string;
  day: string;
  present: number;
  absent: number;
  late: number;
  halfDay: number;
}
