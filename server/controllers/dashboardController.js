import asyncHandler from "express-async-handler";
import User from "../models/User.js";
import Attendance from "../models/Attendance.js";
import Leave from "../models/Leave.js";
import Productivity from "../models/Productivity.js";

export const getDashboardStats = asyncHandler(async (req, res) => {
  const totalEmployees = await User.countDocuments({
    role: "employee",
  });

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const presentToday = await Attendance.countDocuments({
    date: today,
    status: "present",
  });

  const pendingLeaves = await Leave.countDocuments({
    status: "pending",
  });

  const productivity = await Productivity.find();

  const averageProductivity =
    productivity.length > 0
      ? (
          productivity.reduce(
            (sum, item) => sum + item.productivityScore,
            0
          ) / productivity.length
        ).toFixed(2)
      : 0;

  const totalWorkHours =
    productivity.reduce(
      (sum, item) => sum + item.hoursWorked,
      0
    );

  res.status(200).json({
    success: true,
    dashboard: {
      totalEmployees,
      presentToday,
      pendingLeaves,
      averageProductivity,
      totalWorkHours,
    },
  });
});