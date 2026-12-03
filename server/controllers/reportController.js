import mongoose from "mongoose";

import Attendance from "../models/Attendance.js";
import Leave from "../models/Leave.js";
import Productivity from "../models/Productivity.js";
import User from "../models/User.js";

/*
|--------------------------------------------------------------------------
| Shared helpers
|--------------------------------------------------------------------------
*/

const normalizeRole = (role) =>
  String(role || "")
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_");

const isManagementRole = (role) =>
  ["admin", "team_lead"].includes(
    normalizeRole(role)
  );

const getAuthenticatedUserId = (req) =>
  req.user?._id ||
  req.user?.id ||
  req.user?.userId ||
  null;

const startOfDay = (value = new Date()) => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  date.setHours(0, 0, 0, 0);
  return date;
};

const endOfDay = (value = new Date()) => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  date.setHours(23, 59, 59, 999);
  return date;
};

const startOfMonth = (value = new Date()) => {
  const date = new Date(value);

  return new Date(
    date.getFullYear(),
    date.getMonth(),
    1,
    0,
    0,
    0,
    0
  );
};

const endOfMonth = (value = new Date()) => {
  const date = new Date(value);

  return new Date(
    date.getFullYear(),
    date.getMonth() + 1,
    0,
    23,
    59,
    59,
    999
  );
};

const getDateRange = (query = {}) => {
  const defaultFrom = startOfMonth();
  const defaultTo = endOfMonth();

  const from = query.from
    ? startOfDay(query.from)
    : defaultFrom;

  const to = query.to
    ? endOfDay(query.to)
    : defaultTo;

  return {
    from: from || defaultFrom,
    to: to || defaultTo,
  };
};

const getEmployeeFilter = (req) => {
  const filter = {};

  if (!isManagementRole(req.user?.role)) {
    const userId =
      getAuthenticatedUserId(req);

    if (userId) {
      filter.employee =
        new mongoose.Types.ObjectId(
          String(userId)
        );
    }

    return filter;
  }

  if (
    req.query.employee &&
    mongoose.Types.ObjectId.isValid(
      req.query.employee
    )
  ) {
    filter.employee =
      new mongoose.Types.ObjectId(
        req.query.employee
      );
  }

  return filter;
};

const employeeRoleValues = [
  "employee",
  "team_lead",
  "teamlead",
  "team lead",
];

const sendServerError = (
  res,
  message,
  error
) => {
  console.error(message, error);

  return res.status(500).json({
    success: false,
    message,
    error:
      process.env.NODE_ENV ===
      "development"
        ? error.message
        : undefined,
  });
};

/*
|--------------------------------------------------------------------------
| Reports summary
| GET /api/reports/summary
|--------------------------------------------------------------------------
*/

export const getReportsSummary = async (
  req,
  res
) => {
  try {
    const { from, to } = getDateRange(
      req.query
    );

    const employeeFilter =
      getEmployeeFilter(req);

    const attendanceFilter = {
      date: {
        $gte: from,
        $lte: to,
      },
      ...employeeFilter,
    };

    const productivityFilter = {
      date: {
        $gte: from,
        $lte: to,
      },
      ...employeeFilter,
    };

    const [
      totalEmployees,
      attendanceRecords,
      productivitySummary,
    ] = await Promise.all([
      User.countDocuments({
        role: {
          $in: employeeRoleValues,
        },
      }),

      Attendance.find(
        attendanceFilter
      ).select("status"),

      Productivity.aggregate([
        {
          $match:
            productivityFilter,
        },
        {
          $group: {
            _id: null,

            averageProductivity: {
              $avg:
                "$productivityScore",
            },

            totalTasksAssigned: {
              $sum: "$tasksAssigned",
            },

            totalTasksCompleted: {
              $sum:
                "$tasksCompleted",
            },

            totalWorkHours: {
              $sum: "$hoursWorked",
            },

            totalProductiveHours: {
              $sum:
                "$productiveHours",
            },
          },
        },
      ]),
    ]);

    const presentCount =
      attendanceRecords.filter(
        (record) => {
          const status = String(
            record.status || ""
          )
            .trim()
            .toLowerCase();

          return [
            "present",
            "late",
          ].includes(status);
        }
      ).length;

    const attendanceRate =
      attendanceRecords.length > 0
        ? Number(
            (
              (presentCount /
                attendanceRecords.length) *
              100
            ).toFixed(2)
          )
        : 0;

    const productivity =
      productivitySummary[0] || {};

    const averageProductivity =
      Number(
        (
          productivity.averageProductivity ||
          0
        ).toFixed(2)
      );

    const totalTasksAssigned =
      Number(
        productivity.totalTasksAssigned ||
          0
      );

    const totalTasksCompleted =
      Number(
        productivity.totalTasksCompleted ||
          0
      );

    const taskCompletionRate =
      totalTasksAssigned > 0
        ? Number(
            (
              (totalTasksCompleted /
                totalTasksAssigned) *
              100
            ).toFixed(2)
          )
        : 0;

    return res.status(200).json({
      success: true,
      data: {
        totalEmployees,
        attendanceRate,
        averageProductivity,
        taskCompletionRate,

        totalWorkHours: Number(
          (
            productivity.totalWorkHours ||
            0
          ).toFixed(2)
        ),

        totalProductiveHours:
          Number(
            (
              productivity.totalProductiveHours ||
              0
            ).toFixed(2)
          ),

        totalTasksAssigned,
        totalTasksCompleted,
      },
    });
  } catch (error) {
    return sendServerError(
      res,
      "Unable to generate reports summary.",
      error
    );
  }
};

/*
|--------------------------------------------------------------------------
| Dashboard report
| GET /api/reports/dashboard
|--------------------------------------------------------------------------
*/

export const getDashboardReport = async (
  req,
  res
) => {
  try {
    const todayStart = startOfDay();
    const todayEnd = endOfDay();

    const [
      totalEmployees,
      presentToday,
      lateToday,
      onLeaveToday,
      pendingLeaves,
      productivitySummary,
    ] = await Promise.all([
      User.countDocuments({
        role: {
          $in: employeeRoleValues,
        },
      }),

      Attendance.countDocuments({
        date: {
          $gte: todayStart,
          $lte: todayEnd,
        },
        status: {
          $in: ["present", "late"],
        },
      }),

      Attendance.countDocuments({
        date: {
          $gte: todayStart,
          $lte: todayEnd,
        },
        status: "late",
      }),

      Leave.countDocuments({
        startDate: {
          $lte: todayEnd,
        },
        endDate: {
          $gte: todayStart,
        },
        status: "approved",
      }),

      Leave.countDocuments({
        status: "pending",
      }),

      Productivity.aggregate([
        {
          $group: {
            _id: null,

            averageProductivity: {
              $avg:
                "$productivityScore",
            },

            totalTasksCompleted: {
              $sum:
                "$tasksCompleted",
            },
          },
        },
      ]),
    ]);

    const productivity =
      productivitySummary[0] || {};

    const absentToday = Math.max(
      totalEmployees -
        presentToday -
        onLeaveToday,
      0
    );

    return res.status(200).json({
      success: true,
      data: {
        totalEmployees,
        presentToday,
        absentToday,
        onLeaveToday,
        lateToday,
        pendingLeaves,

        averageProductivity:
          Number(
            (
              productivity.averageProductivity ||
              0
            ).toFixed(2)
          ),

        totalTasksCompleted:
          Number(
            productivity.totalTasksCompleted ||
              0
          ),
      },
    });
  } catch (error) {
    return sendServerError(
      res,
      "Unable to generate dashboard report.",
      error
    );
  }
};

/*
|--------------------------------------------------------------------------
| Attendance trend
| GET /api/reports/attendance/trend
|--------------------------------------------------------------------------
*/

export const getAttendanceTrend = async (
  req,
  res
) => {
  try {
    const { from, to } = getDateRange(
      req.query
    );

    const records =
      await Attendance.find({
        date: {
          $gte: from,
          $lte: to,
        },
        ...getEmployeeFilter(req),
      })
        .select("date status")
        .sort({
          date: 1,
        });

    const groupedData = {};

    records.forEach((record) => {
      const recordDate = new Date(
        record.date
      );

      if (
        Number.isNaN(
          recordDate.getTime()
        )
      ) {
        return;
      }

      const key = recordDate
        .toISOString()
        .slice(0, 10);

      if (!groupedData[key]) {
        groupedData[key] = {
          date: key,
          present: 0,
          absent: 0,
          late: 0,
          halfDay: 0,
        };
      }

      const status = String(
        record.status || ""
      )
        .trim()
        .toLowerCase()
        .replace(/[\s_]+/g, "-");

      if (status === "present") {
        groupedData[key].present += 1;
      } else if (status === "absent") {
        groupedData[key].absent += 1;
      } else if (status === "late") {
        groupedData[key].late += 1;
      } else if (
        status === "half-day"
      ) {
        groupedData[key].halfDay += 1;
      }
    });

    return res.status(200).json({
      success: true,
      count:
        Object.keys(groupedData).length,
      data: Object.values(
        groupedData
      ),
    });
  } catch (error) {
    return sendServerError(
      res,
      "Unable to generate attendance trend.",
      error
    );
  }
};

/*
|--------------------------------------------------------------------------
| Full attendance report
| GET /api/reports/attendance
|--------------------------------------------------------------------------
*/

export const getAttendanceReport = async (
  req,
  res
) => {
  try {
    const { from, to } = getDateRange(
      req.query
    );

    const filter = {
      date: {
        $gte: from,
        $lte: to,
      },
      ...getEmployeeFilter(req),
    };

    if (req.query.status) {
      filter.status =
        req.query.status;
    }

    const records =
      await Attendance.find(filter)
        .populate(
          "employee",
          "name fullName email employeeId employeeCode department role"
        )
        .sort({
          date: -1,
          createdAt: -1,
        });

    const summary = {
      total: records.length,
      present: 0,
      absent: 0,
      late: 0,
      halfDay: 0,
    };

    records.forEach((record) => {
      const status = String(
        record.status || ""
      )
        .trim()
        .toLowerCase()
        .replace(/[\s_]+/g, "-");

      if (status === "present") {
        summary.present += 1;
      } else if (status === "absent") {
        summary.absent += 1;
      } else if (status === "late") {
        summary.late += 1;
      } else if (
        status === "half-day"
      ) {
        summary.halfDay += 1;
      }
    });

    return res.status(200).json({
      success: true,
      count: records.length,
      summary,
      data: records,
    });
  } catch (error) {
    return sendServerError(
      res,
      "Unable to generate attendance report.",
      error
    );
  }
};

/*
|--------------------------------------------------------------------------
| Productivity by department
| GET /api/reports/productivity/department
|--------------------------------------------------------------------------
*/

export const getProductivityByDepartment =
  async (req, res) => {
    try {
      const { from, to } =
        getDateRange(req.query);

      const records =
        await Productivity.aggregate([
          {
            $match: {
              date: {
                $gte: from,
                $lte: to,
              },
              ...getEmployeeFilter(req),
            },
          },
          {
            $lookup: {
              from: "users",
              localField: "employee",
              foreignField: "_id",
              as: "employeeDetails",
            },
          },
          {
            $unwind: {
              path:
                "$employeeDetails",
              preserveNullAndEmptyArrays:
                true,
            },
          },
          {
            $group: {
              _id: {
                $ifNull: [
                  "$employeeDetails.department",
                  "Unassigned",
                ],
              },

              averageProductivity: {
                $avg:
                  "$productivityScore",
              },

              totalTasksAssigned: {
                $sum:
                  "$tasksAssigned",
              },

              totalTasksCompleted: {
                $sum:
                  "$tasksCompleted",
              },

              totalWorkHours: {
                $sum: "$hoursWorked",
              },
            },
          },
          {
            $project: {
              _id: 0,

              department: "$_id",

              averageProductivity: {
                $round: [
                  {
                    $ifNull: [
                      "$averageProductivity",
                      0,
                    ],
                  },
                  2,
                ],
              },

              totalTasksAssigned: 1,
              totalTasksCompleted: 1,

              totalWorkHours: {
                $round: [
                  {
                    $ifNull: [
                      "$totalWorkHours",
                      0,
                    ],
                  },
                  2,
                ],
              },
            },
          },
          {
            $sort: {
              averageProductivity: -1,
            },
          },
        ]);

      return res.status(200).json({
        success: true,
        count: records.length,
        data: records,
      });
    } catch (error) {
      return sendServerError(
        res,
        "Unable to generate department productivity report.",
        error
      );
    }
  };

/*
|--------------------------------------------------------------------------
| Top productive employees
| GET /api/reports/productivity/top-employees
|--------------------------------------------------------------------------
*/

export const getTopProductiveEmployees =
  async (req, res) => {
    try {
      const { from, to } =
        getDateRange(req.query);

      const requestedLimit =
        Number.parseInt(
          req.query.limit,
          10
        );

      const limit =
        Number.isFinite(
          requestedLimit
        ) && requestedLimit > 0
          ? Math.min(
              requestedLimit,
              50
            )
          : 10;

      const records =
        await Productivity.aggregate([
          {
            $match: {
              date: {
                $gte: from,
                $lte: to,
              },
              ...getEmployeeFilter(req),
            },
          },
          {
            $group: {
              _id: "$employee",

              averageProductivity: {
                $avg:
                  "$productivityScore",
              },

              tasksAssigned: {
                $sum:
                  "$tasksAssigned",
              },

              tasksCompleted: {
                $sum:
                  "$tasksCompleted",
              },

              hoursWorked: {
                $sum: "$hoursWorked",
              },

              productiveHours: {
                $sum:
                  "$productiveHours",
              },

              recordCount: {
                $sum: 1,
              },
            },
          },
          {
            $lookup: {
              from: "users",
              localField: "_id",
              foreignField: "_id",
              as: "employee",
            },
          },
          {
            $unwind: {
              path: "$employee",
              preserveNullAndEmptyArrays:
                true,
            },
          },
          {
            $project: {
              _id: 0,

              employeeId: "$_id",

              name: {
                $ifNull: [
                  "$employee.name",
                  {
                    $ifNull: [
                      "$employee.fullName",
                      "Unknown Employee",
                    ],
                  },
                ],
              },

              email:
                "$employee.email",

              employeeCode: {
                $ifNull: [
                  "$employee.employeeId",
                  {
                    $ifNull: [
                      "$employee.employeeCode",
                      "N/A",
                    ],
                  },
                ],
              },

              department: {
                $ifNull: [
                  "$employee.department",
                  "Unassigned",
                ],
              },

              averageProductivity: {
                $round: [
                  {
                    $ifNull: [
                      "$averageProductivity",
                      0,
                    ],
                  },
                  2,
                ],
              },

              tasksAssigned: 1,
              tasksCompleted: 1,

              hoursWorked: {
                $round: [
                  {
                    $ifNull: [
                      "$hoursWorked",
                      0,
                    ],
                  },
                  2,
                ],
              },

              productiveHours: {
                $round: [
                  {
                    $ifNull: [
                      "$productiveHours",
                      0,
                    ],
                  },
                  2,
                ],
              },

              recordCount: 1,
            },
          },
          {
            $sort: {
              averageProductivity: -1,
              tasksCompleted: -1,
            },
          },
          {
            $limit: limit,
          },
        ]);

      return res.status(200).json({
        success: true,
        count: records.length,
        data: records,
      });
    } catch (error) {
      return sendServerError(
        res,
        "Unable to retrieve top productive employees.",
        error
      );
    }
  };

/*
|--------------------------------------------------------------------------
| Full productivity report
| GET /api/reports/productivity
|--------------------------------------------------------------------------
*/

export const getProductivityReport =
  async (req, res) => {
    try {
      const { from, to } =
        getDateRange(req.query);

      const filter = {
        date: {
          $gte: from,
          $lte: to,
        },
        ...getEmployeeFilter(req),
      };

      const records =
        await Productivity.find(filter)
          .populate(
            "employee",
            "name fullName email employeeId employeeCode department role"
          )
          .sort({
            date: -1,
            createdAt: -1,
          });

      const totals = records.reduce(
        (result, record) => {
          result.tasksAssigned +=
            Number(
              record.tasksAssigned || 0
            );

          result.tasksCompleted +=
            Number(
              record.tasksCompleted || 0
            );

          result.hoursWorked +=
            Number(
              record.hoursWorked || 0
            );

          result.productiveHours +=
            Number(
              record.productiveHours ||
                0
            );

          result.totalScore +=
            Number(
              record.productivityScore ||
                0
            );

          return result;
        },
        {
          tasksAssigned: 0,
          tasksCompleted: 0,
          hoursWorked: 0,
          productiveHours: 0,
          totalScore: 0,
        }
      );

      const averageProductivity =
        records.length > 0
          ? Number(
              (
                totals.totalScore /
                records.length
              ).toFixed(2)
            )
          : 0;

      const taskCompletionRate =
        totals.tasksAssigned > 0
          ? Number(
              (
                (totals.tasksCompleted /
                  totals.tasksAssigned) *
                100
              ).toFixed(2)
            )
          : 0;

      return res.status(200).json({
        success: true,
        count: records.length,

        summary: {
          tasksAssigned:
            totals.tasksAssigned,

          tasksCompleted:
            totals.tasksCompleted,

          hoursWorked: Number(
            totals.hoursWorked.toFixed(
              2
            )
          ),

          productiveHours: Number(
            totals.productiveHours.toFixed(
              2
            )
          ),

          averageProductivity,
          taskCompletionRate,
        },

        data: records,
      });
    } catch (error) {
      return sendServerError(
        res,
        "Unable to generate productivity report.",
        error
      );
    }
  };

/*
|--------------------------------------------------------------------------
| Leave report
| GET /api/reports/leaves
|--------------------------------------------------------------------------
*/

export const getLeaveReport = async (
  req,
  res
) => {
  try {
    const { from, to } = getDateRange(
      req.query
    );

    const filter = {
      startDate: {
        $lte: to,
      },
      endDate: {
        $gte: from,
      },
    };

    if (!isManagementRole(req.user?.role)) {
      filter.employee =
        getAuthenticatedUserId(req);
    } else if (
      req.query.employee &&
      mongoose.Types.ObjectId.isValid(
        req.query.employee
      )
    ) {
      filter.employee =
        req.query.employee;
    }

    if (req.query.status) {
      filter.status =
        req.query.status;
    }

    if (req.query.leaveType) {
      filter.leaveType =
        req.query.leaveType;
    }

    const records =
      await Leave.find(filter)
        .populate(
          "employee",
          "name fullName email employeeId employeeCode department role"
        )
        .populate(
          "reviewedBy",
          "name fullName email role"
        )
        .sort({
          createdAt: -1,
        });

    return res.status(200).json({
      success: true,
      count: records.length,
      data: records,
    });
  } catch (error) {
    return sendServerError(
      res,
      "Unable to generate leave report.",
      error
    );
  }
};

/*
|--------------------------------------------------------------------------
| Employee performance
| GET /api/reports/employee-performance
|--------------------------------------------------------------------------
*/
export const getOverviewReport = async (
  req,
  res,
) => {
  try {
    const { from, to } = getDateRange(
      req.query,
    );

    const employeeFilter =
      getEmployeeFilter(req);

    const attendanceFilter = {
      date: {
        $gte: from,
        $lte: to,
      },
      ...employeeFilter,
    };

    const productivityFilter = {
      date: {
        $gte: from,
        $lte: to,
      },
      ...employeeFilter,
    };

    const leaveFilter = {
      startDate: {
        $lte: to,
      },
      endDate: {
        $gte: from,
      },
    };

    if (
      !isManagementRole(
        req.user?.role,
      )
    ) {
      const userId =
        getAuthenticatedUserId(req);

      if (userId) {
        leaveFilter.employee =
          new mongoose.Types.ObjectId(
            String(userId),
          );
      }
    } else if (
      req.query.employee &&
      mongoose.Types.ObjectId.isValid(
        req.query.employee,
      )
    ) {
      leaveFilter.employee =
        new mongoose.Types.ObjectId(
          req.query.employee,
        );
    }

    const [
      totalEmployees,
      attendanceRecords,
      productivityRecords,
      leaveRecords,
      departmentEmployees,
    ] = await Promise.all([
      User.countDocuments({
        role: {
          $in: employeeRoleValues,
        },
      }),

      Attendance.find(
        attendanceFilter,
      )
        .select(
          "employee date status",
        )
        .lean(),

      Productivity.find(
        productivityFilter,
      )
        .select(
          "employee date productivityScore tasksAssigned tasksCompleted hoursWorked productiveHours",
        )
        .lean(),

      Leave.find(leaveFilter)
        .select(
          "employee startDate endDate status leaveType",
        )
        .lean(),

      User.find({
        role: {
          $in: employeeRoleValues,
        },
      })
        .select(
          "_id department name fullName",
        )
        .lean(),
    ]);

    /*
    |--------------------------------------------------------------------------
    | Summary
    |--------------------------------------------------------------------------
    */

    const presentCount =
      attendanceRecords.filter(
        (record) => {
          const status = String(
            record.status || "",
          )
            .trim()
            .toLowerCase();

          return [
            "present",
            "late",
          ].includes(status);
        },
      ).length;

    const attendanceRate =
      attendanceRecords.length > 0
        ? Number(
            (
              (presentCount /
                attendanceRecords.length) *
              100
            ).toFixed(2),
          )
        : 0;

    const productivityTotals =
      productivityRecords.reduce(
        (result, record) => {
          result.totalScore += Number(
            record.productivityScore ||
              0,
          );

          result.tasksAssigned +=
            Number(
              record.tasksAssigned || 0,
            );

          result.tasksCompleted +=
            Number(
              record.tasksCompleted ||
                0,
            );

          result.workingHours +=
            Number(
              record.hoursWorked || 0,
            );

          result.productiveHours +=
            Number(
              record.productiveHours ||
                0,
            );

          return result;
        },
        {
          totalScore: 0,
          tasksAssigned: 0,
          tasksCompleted: 0,
          workingHours: 0,
          productiveHours: 0,
        },
      );

    const productivityScore =
      productivityRecords.length > 0
        ? Number(
            (
              productivityTotals.totalScore /
              productivityRecords.length
            ).toFixed(2),
          )
        : 0;

    const summary = {
      totalEmployees,
      attendanceRate,
      productivityScore,
      totalLeaveRequests:
        leaveRecords.length,
      completedTasks:
        productivityTotals.tasksCompleted,
      workingHours: Number(
        productivityTotals.workingHours.toFixed(
          2,
        ),
      ),
      productiveHours: Number(
        productivityTotals.productiveHours.toFixed(
          2,
        ),
      ),
      assignedTasks:
        productivityTotals.tasksAssigned,
    };

    /*
    |--------------------------------------------------------------------------
    | Attendance trend
    |--------------------------------------------------------------------------
    */

    const attendanceTrendMap = {};

    attendanceRecords.forEach(
      (record) => {
        const recordDate = new Date(
          record.date,
        );

        if (
          Number.isNaN(
            recordDate.getTime(),
          )
        ) {
          return;
        }

        const dateKey = recordDate
          .toISOString()
          .slice(0, 10);

        if (
          !attendanceTrendMap[
            dateKey
          ]
        ) {
          attendanceTrendMap[
            dateKey
          ] = {
            date: dateKey,
            present: 0,
            absent: 0,
            late: 0,
            halfDay: 0,
          };
        }

        const status = String(
          record.status || "",
        )
          .trim()
          .toLowerCase()
          .replace(/[\s_]+/g, "-");

        if (status === "present") {
          attendanceTrendMap[
            dateKey
          ].present += 1;
        } else if (
          status === "absent"
        ) {
          attendanceTrendMap[
            dateKey
          ].absent += 1;
        } else if (
          status === "late"
        ) {
          attendanceTrendMap[
            dateKey
          ].late += 1;
        } else if (
          status === "half-day"
        ) {
          attendanceTrendMap[
            dateKey
          ].halfDay += 1;
        }
      },
    );

    const attendanceTrend =
      Object.values(
        attendanceTrendMap,
      ).sort(
        (first, second) =>
          new Date(first.date) -
          new Date(second.date),
      );

    /*
    |--------------------------------------------------------------------------
    | Productivity trend
    |--------------------------------------------------------------------------
    */

    const productivityTrendMap = {};

    productivityRecords.forEach(
      (record) => {
        const recordDate = new Date(
          record.date,
        );

        if (
          Number.isNaN(
            recordDate.getTime(),
          )
        ) {
          return;
        }

        const dateKey = recordDate
          .toISOString()
          .slice(0, 10);

        if (
          !productivityTrendMap[
            dateKey
          ]
        ) {
          productivityTrendMap[
            dateKey
          ] = {
            date: dateKey,
            scoreTotal: 0,
            recordCount: 0,
            tasksCompleted: 0,
            tasksAssigned: 0,
            workingHours: 0,
          };
        }

        productivityTrendMap[
          dateKey
        ].scoreTotal += Number(
          record.productivityScore ||
            0,
        );

        productivityTrendMap[
          dateKey
        ].recordCount += 1;

        productivityTrendMap[
          dateKey
        ].tasksCompleted += Number(
          record.tasksCompleted || 0,
        );

        productivityTrendMap[
          dateKey
        ].tasksAssigned += Number(
          record.tasksAssigned || 0,
        );

        productivityTrendMap[
          dateKey
        ].workingHours += Number(
          record.hoursWorked || 0,
        );
      },
    );

    const productivityTrend =
      Object.values(
        productivityTrendMap,
      )
        .map((item) => ({
          date: item.date,

          productivityScore:
            item.recordCount > 0
              ? Number(
                  (
                    item.scoreTotal /
                    item.recordCount
                  ).toFixed(2),
                )
              : 0,

          tasksCompleted:
            item.tasksCompleted,

          tasksAssigned:
            item.tasksAssigned,

          workingHours: Number(
            item.workingHours.toFixed(
              2,
            ),
          ),
        }))
        .sort(
          (first, second) =>
            new Date(first.date) -
            new Date(second.date),
        );

    /*
    |--------------------------------------------------------------------------
    | Leave analytics
    |--------------------------------------------------------------------------
    */

    const leaveAnalyticsMap = {};

    leaveRecords.forEach(
      (record) => {
        const leaveType =
          String(
            record.leaveType ||
              "Other",
          ).trim() || "Other";

        if (
          !leaveAnalyticsMap[
            leaveType
          ]
        ) {
          leaveAnalyticsMap[
            leaveType
          ] = {
            leaveType,
            total: 0,
            approved: 0,
            pending: 0,
            rejected: 0,
          };
        }

        leaveAnalyticsMap[
          leaveType
        ].total += 1;

        const status = String(
          record.status || "",
        )
          .trim()
          .toLowerCase();

        if (
          status === "approved"
        ) {
          leaveAnalyticsMap[
            leaveType
          ].approved += 1;
        } else if (
          status === "pending"
        ) {
          leaveAnalyticsMap[
            leaveType
          ].pending += 1;
        } else if (
          status === "rejected"
        ) {
          leaveAnalyticsMap[
            leaveType
          ].rejected += 1;
        }
      },
    );

    const leaveAnalytics =
      Object.values(
        leaveAnalyticsMap,
      ).sort(
        (first, second) =>
          second.total -
          first.total,
      );

    /*
    |--------------------------------------------------------------------------
    | Department performance
    |--------------------------------------------------------------------------
    */

    const employeeDepartmentMap =
      {};

    departmentEmployees.forEach(
      (employee) => {
        employeeDepartmentMap[
          String(employee._id)
        ] =
          employee.department ||
          "Unassigned";
      },
    );

    const departmentMap = {};

    const createDepartment = (
      department,
    ) => {
      if (
        !departmentMap[department]
      ) {
        departmentMap[department] = {
          department,
          employeeIds: new Set(),
          attendanceRecords: 0,
          presentRecords: 0,
          productivityScoreTotal: 0,
          productivityRecords: 0,
          tasksAssigned: 0,
          tasksCompleted: 0,
          workingHours: 0,
        };
      }

      return departmentMap[
        department
      ];
    };

    departmentEmployees.forEach(
      (employee) => {
        const department =
          employee.department ||
          "Unassigned";

        const departmentData =
          createDepartment(
            department,
          );

        departmentData.employeeIds.add(
          String(employee._id),
        );
      },
    );

    attendanceRecords.forEach(
      (record) => {
        const employeeId = String(
          record.employee || "",
        );

        const department =
          employeeDepartmentMap[
            employeeId
          ] || "Unassigned";

        const departmentData =
          createDepartment(
            department,
          );

        departmentData.attendanceRecords +=
          1;

        const status = String(
          record.status || "",
        )
          .trim()
          .toLowerCase();

        if (
          [
            "present",
            "late",
          ].includes(status)
        ) {
          departmentData.presentRecords +=
            1;
        }
      },
    );

    productivityRecords.forEach(
      (record) => {
        const employeeId = String(
          record.employee || "",
        );

        const department =
          employeeDepartmentMap[
            employeeId
          ] || "Unassigned";

        const departmentData =
          createDepartment(
            department,
          );

        departmentData.productivityScoreTotal +=
          Number(
            record.productivityScore ||
              0,
          );

        departmentData.productivityRecords +=
          1;

        departmentData.tasksAssigned +=
          Number(
            record.tasksAssigned || 0,
          );

        departmentData.tasksCompleted +=
          Number(
            record.tasksCompleted ||
              0,
          );

        departmentData.workingHours +=
          Number(
            record.hoursWorked || 0,
          );
      },
    );

    const departmentPerformance =
      Object.values(
        departmentMap,
      )
        .map((item) => {
          const departmentAttendanceRate =
            item.attendanceRecords >
            0
              ? Number(
                  (
                    (item.presentRecords /
                      item.attendanceRecords) *
                    100
                  ).toFixed(2),
                )
              : 0;

          const averageProductivity =
            item.productivityRecords >
            0
              ? Number(
                  (
                    item.productivityScoreTotal /
                    item.productivityRecords
                  ).toFixed(2),
                )
              : 0;

          const taskCompletionRate =
            item.tasksAssigned > 0
              ? Number(
                  (
                    (item.tasksCompleted /
                      item.tasksAssigned) *
                    100
                  ).toFixed(2),
                )
              : 0;

          return {
            department:
              item.department,

            totalEmployees:
              item.employeeIds.size,

            attendanceRate:
              departmentAttendanceRate,

            averageProductivity,

            productivityScore:
              averageProductivity,

            tasksAssigned:
              item.tasksAssigned,

            tasksCompleted:
              item.tasksCompleted,

            taskCompletionRate,

            workingHours: Number(
              item.workingHours.toFixed(
                2,
              ),
            ),
          };
        })
        .sort(
          (first, second) =>
            second.averageProductivity -
            first.averageProductivity,
        );

    const departments =
      departmentPerformance
        .map(
          (item) =>
            item.department,
        )
        .filter(Boolean);

    return res.status(200).json({
      success: true,

      filters: {
        from,
        to,
      },

      data: {
        summary,
        attendanceTrend,
        productivityTrend,
        leaveAnalytics,
        departmentPerformance,
        departments,
      },
    });
  } catch (error) {
    return sendServerError(
      res,
      "Unable to generate overview report.",
      error,
    );
  }
};

export const getEmployeePerformanceReport =
  getTopProductiveEmployees;