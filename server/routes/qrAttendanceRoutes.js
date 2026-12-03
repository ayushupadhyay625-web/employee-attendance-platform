import express from "express";

import {
  generateAttendanceQR,
  getQRAttendanceStatus,
  scanAttendanceQR,
} from "../controllers/qrAttendanceController.js";

import {
  protect,
  authorize,
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.post(
  "/generate",
  authorize(
    "admin",
    "team_lead",
    "teamlead",
    "team lead"
  ),
  generateAttendanceQR
);

router.post(
  "/scan",
  scanAttendanceQR
);

router.get(
  "/status",
  getQRAttendanceStatus
);

export default router;