import express from "express";

import {
  getOverviewReport,
  getAttendanceReport,
  getAttendanceTrend,
  getDashboardReport,
  getEmployeePerformanceReport,
  getLeaveReport,
  getProductivityByDepartment,
  getProductivityReport,
  getReportsSummary,
  getTopProductiveEmployees,
} from "../controllers/reportController.js";

import {
  authorize,
  protect,
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

const allRoles = authorize(
  "admin",
  "team_lead",
  "teamlead",
  "team lead",
  "employee"
);

const managementRoles = authorize(
  "admin",
  "team_lead",
  "teamlead",
  "team lead"
);

/*
|--------------------------------------------------------------------------
| Dashboard and report summary
|--------------------------------------------------------------------------
*/

router.get(
  "/dashboard",
  allRoles,
  getDashboardReport
);

router.get(
  "/summary",
  allRoles,
  getReportsSummary
);

router.get(
  "/overview",
  allRoles,
  getOverviewReport
);
/*
|--------------------------------------------------------------------------
| Attendance reports
|--------------------------------------------------------------------------
*/

router.get(
  "/attendance/trend",
  allRoles,
  getAttendanceTrend
);

router.get(
  "/attendance",
  managementRoles,
  getAttendanceReport
);

/*
|--------------------------------------------------------------------------
| Productivity reports
|
| Specific routes must appear before "/productivity".
|--------------------------------------------------------------------------
*/

router.get(
  "/productivity/department",
  allRoles,
  getProductivityByDepartment
);

router.get(
  "/productivity/top-employees",
  managementRoles,
  getTopProductiveEmployees
);

router.get(
  "/productivity",
  managementRoles,
  getProductivityReport
);

/*
|--------------------------------------------------------------------------
| Leave and performance reports
|--------------------------------------------------------------------------
*/

router.get(
  "/leaves",
  managementRoles,
  getLeaveReport
);

router.get(
  "/employee-performance",
  managementRoles,
  getEmployeePerformanceReport
);

export default router;