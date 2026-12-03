import express from "express";

import {
  getLeaves,
  getMyLeaves,
  getLeaveById,
  createLeave,
  updateLeave,
  cancelLeave,
  reviewLeave,
  approveLeave,
  rejectLeave,
  deleteLeave,
  getLeaveStats,
  getLeaveDashboard,
  getLeaveOptions,
} from "../controllers/leaveController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// All routes require login
router.use(protect);

/*
|--------------------------------------------------------------------------
| Dashboard & Options
|--------------------------------------------------------------------------
*/

router.get("/dashboard", getLeaveDashboard);
router.get("/stats", getLeaveStats);
router.get("/options", getLeaveOptions);

/*
|--------------------------------------------------------------------------
| Employee Routes
|--------------------------------------------------------------------------
*/

router.get("/my", getMyLeaves);

/*
|--------------------------------------------------------------------------
| CRUD
|--------------------------------------------------------------------------
*/

router
  .route("/")
  .get(getLeaves)
  .post(createLeave);

router
  .route("/:id")
  .get(getLeaveById)
  .put(updateLeave)
  .delete(deleteLeave);

/*
|--------------------------------------------------------------------------
| Workflow
|--------------------------------------------------------------------------
*/

router.patch("/:id/cancel", cancelLeave);

router.patch("/:id/review", reviewLeave);

router.patch("/:id/approve", approveLeave);

router.patch("/:id/reject", rejectLeave);

export default router;