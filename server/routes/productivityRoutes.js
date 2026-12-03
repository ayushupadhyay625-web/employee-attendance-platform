import express from "express";

import {
  authorize,
  protect,
} from "../middleware/authMiddleware.js";

import {
  createProductivity,
  deleteProductivity,
  getMyProductivity,
  getProductivity,
  updateProductivity,
} from "../controllers/productivityController.js";

const router = express.Router();

router.use(protect);

router.get(
  "/",
  authorize(
    "admin",
    "team_lead",
    "employee"
  ),
  getProductivity
);

router.get(
  "/my",
  authorize(
    "admin",
    "team_lead",
    "employee"
  ),
  getMyProductivity
);

router.post(
  "/",
  authorize(
    "admin",
    "team_lead",
    "employee"
  ),
  createProductivity
);

router.put(
  "/:id",
  authorize(
    "admin",
    "team_lead",
    "employee"
  ),
  updateProductivity
);

router.patch(
  "/:id",
  authorize(
    "admin",
    "team_lead",
    "employee"
  ),
  updateProductivity
);

router.delete(
  "/:id",
  authorize("admin"),
  deleteProductivity
);

export default router;