import express from "express";

import {
  createEmployee,
  deleteEmployee,
  getEmployeeById,
  getEmployeeOptions,
  getEmployees,
  updateEmployee,
  updateEmployeeStatus,
} from "../controllers/employeeController.js";

import {
  authorize,
  protect,
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

/*
|--------------------------------------------------------------------------
| Employee filter options
|--------------------------------------------------------------------------
*/

router.get(
  "/options",
  authorize(
    "admin",
    "teamLead"
  ),
  getEmployeeOptions
);

/*
|--------------------------------------------------------------------------
| Employee collection routes
|--------------------------------------------------------------------------
*/

router
  .route("/")
  .get(
    authorize(
      "admin",
      "teamLead"
    ),
    getEmployees
  )
  .post(
    authorize("admin"),
    createEmployee
  );

/*
|--------------------------------------------------------------------------
| Employee status route
|--------------------------------------------------------------------------
*/

router.patch(
  "/:id/status",
  authorize("admin"),
  updateEmployeeStatus
);

/*
|--------------------------------------------------------------------------
| Individual employee routes
|--------------------------------------------------------------------------
*/

router
  .route("/:id")
  .get(
    authorize(
      "admin",
      "teamLead"
    ),
    getEmployeeById
  )
  .put(
    authorize("admin"),
    updateEmployee
  )
  .delete(
    authorize("admin"),
    deleteEmployee
  );

export default router;