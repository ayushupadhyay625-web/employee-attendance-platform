import express from "express";

import {
  checkIn,
  checkOut,
  createAttendance,
  deleteAttendance,
  getAttendance,
  getAttendanceStatus,
  getMyAttendance,
  getTodayAttendance,
  updateAttendance,
} from "../controllers/attendanceController.js";

import {
  authorize,
  protect,
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

/*
|--------------------------------------------------------------------------
| Routes available to every logged-in role
|--------------------------------------------------------------------------
*/

router.get(
  "/",
  authorize(
    "admin",
    "team_lead",
    "teamlead",
    "team lead",
    "employee"
  ),
  getAttendance
);

router.get(
  "/today",
  authorize(
    "admin",
    "team_lead",
    "teamlead",
    "team lead",
    "employee"
  ),
  getTodayAttendance
);

router.get(
  "/my",
  authorize(
    "admin",
    "team_lead",
    "teamlead",
    "team lead",
    "employee"
  ),
  getMyAttendance
);

router.get(
  "/status",
  authorize(
    "admin",
    "team_lead",
    "teamlead",
    "team lead",
    "employee"
  ),
  getAttendanceStatus
);

router.post(
  "/check-in",
  authorize(
    "admin",
    "team_lead",
    "teamlead",
    "team lead",
    "employee"
  ),
  checkIn
);

router.post(
  "/check-out",
  authorize(
    "admin",
    "team_lead",
    "teamlead",
    "team lead",
    "employee"
  ),
  checkOut
);

/*
|--------------------------------------------------------------------------
| Admin and team lead routes
|--------------------------------------------------------------------------
*/

router.post(
  "/",
  authorize(
    "admin",
    "team_lead",
    "teamlead",
    "team lead"
  ),
  createAttendance
);

router.put(
  "/:id",
  authorize(
    "admin",
    "team_lead",
    "teamlead",
    "team lead"
  ),
  updateAttendance
);

/*
|--------------------------------------------------------------------------
| Admin-only route
|--------------------------------------------------------------------------
*/

router.delete(
  "/:id",
  authorize("admin"),
  deleteAttendance
);

export default router;