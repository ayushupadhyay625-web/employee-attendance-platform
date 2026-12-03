import express from "express";

import {
  generateQRCode,
  getCurrentQRCode,
  scanQRCode,
} from "../controllers/qrController.js";

import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.post(
  "/generate",
  protect,
  authorizeRoles("admin"),
  generateQRCode
);

router.get(
  "/current",
  protect,
  authorizeRoles(
    "admin",
    "teamLead"
  ),
  getCurrentQRCode
);

router.post(
  "/scan",
  protect,
  authorizeRoles("employee"),
  scanQRCode
);

export default router;