import asyncHandler from "express-async-handler";
import mongoose from "mongoose";

import Leave, {
  LEAVE_STATUSES,
  LEAVE_TYPES,
  calculateTotalDays,
} from "../models/Leave.js";

import User from "../models/User.js";

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

const getUserId = (req) =>
  req.user?._id ||
  req.user?.id ||
  req.user?.userId;

const normalizeRole = (role) =>
  String(role || "")
    .trim()
    .replace(/[\s_-]+/g, "")
    .toLowerCase();

const isAdmin = (role) =>
  normalizeRole(role) === "admin";

const isTeamLead = (role) =>
  normalizeRole(role) === "teamlead";

const isManager = (role) =>
  isAdmin(role) ||
  isTeamLead(role);

const isValidObjectId = (value) =>
  mongoose.Types.ObjectId.isValid(
    value
  );

const parsePositiveInteger = (
  value,
  fallback
) => {
  const parsed = Number.parseInt(
    value,
    10
  );

  return Number.isInteger(parsed) &&
    parsed > 0
    ? parsed
    : fallback;
};

const escapeRegex = (
  value = ""
) =>
  String(value).replace(
    /[.*+?^${}()|[\]\\]/g,
    "\\$&"
  );

const startOfDay = (value) => {
  const date = new Date(value);

  if (
    Number.isNaN(
      date.getTime()
    )
  ) {
    return null;
  }

  date.setHours(
    0,
    0,
    0,
    0
  );

  return date;
};

const endOfDay = (value) => {
  const date = new Date(value);

  if (
    Number.isNaN(
      date.getTime()
    )
  ) {
    return null;
  }

  date.setHours(
    23,
    59,
    59,
    999
  );

  return date;
};

const sendServerError = (
  res,
  message,
  error
) => {
  console.error(
    message,
    error
  );

  return res
    .status(500)
    .json({
      success: false,
      message,
      error:
        process.env.NODE_ENV ===
        "development"
          ? error.message
          : undefined,
    });
};

const populateLeave = (
  query
) =>
  query
    .populate(
      "employee",
      [
        "name",
        "fullName",
        "email",
        "employeeId",
        "employeeCode",
        "department",
        "designation",
        "role",
        "isActive",
      ].join(" ")
    )
    .populate(
      "reviewedBy",
      [
        "name",
        "fullName",
        "email",
        "employeeId",
        "employeeCode",
        "role",
      ].join(" ")
    );

const validationMessage = (
  error
) =>
  Object.values(
    error.errors || {}
  )
    .map(
      (item) =>
        item.message
    )
    .join(", ");

/* -------------------------------------------------------------------------- */
/* Team access helpers                                                        */
/* -------------------------------------------------------------------------- */

const getAccessibleEmployeeIds =
  async (req) => {
    const userId =
      getUserId(req);

    if (
      isAdmin(
        req.user?.role
      )
    ) {
      return null;
    }

    if (
      !isTeamLead(
        req.user?.role
      )
    ) {
      return [userId];
    }

    const teamMembers =
      await User.find({
        $or: [
          {
            teamLead:
              userId,
          },
          {
            manager:
              userId,
          },
          {
            reportingManager:
              userId,
          },
          {
            supervisor:
              userId,
          },
        ],
      })
        .select("_id")
        .lean();

    return [
      userId,
      ...teamMembers.map(
        (employee) =>
          employee._id
      ),
    ];
  };

const canAccessLeave =
  async (req, leave) => {
    const userId =
      getUserId(req);

    if (
      isAdmin(
        req.user?.role
      )
    ) {
      return true;
    }

    if (
      String(
        leave.employee
      ) === String(userId)
    ) {
      return true;
    }

    if (
      !isTeamLead(
        req.user?.role
      )
    ) {
      return false;
    }

    const employee =
      await User.findById(
        leave.employee
      )
        .select(
          "teamLead manager reportingManager supervisor"
        )
        .lean();

    if (!employee) {
      return false;
    }

    const managers = [
      employee.teamLead,
      employee.manager,
      employee.reportingManager,
      employee.supervisor,
    ];

    return managers.some(
      (managerId) =>
        managerId &&
        String(
          managerId
        ) ===
          String(
            userId
          )
    );
  };

const findOverlappingLeave =
  async ({
    employee,
    startDate,
    endDate,
    excludeLeaveId,
  }) => {
    const filter = {
      employee,
      status: {
        $in: [
          "pending",
          "approved",
        ],
      },
      startDate: {
        $lte: endDate,
      },
      endDate: {
        $gte: startDate,
      },
    };

    if (
      excludeLeaveId
    ) {
      filter._id = {
        $ne: excludeLeaveId,
      };
    }

    return Leave.findOne(
      filter
    )
      .select(
        "_id startDate endDate status"
      )
      .lean();
  };

/* -------------------------------------------------------------------------- */
/* Filter builder                                                             */
/* -------------------------------------------------------------------------- */

const buildLeaveFilter =
  async (req) => {
    const filter = {};

    const accessibleIds =
      await getAccessibleEmployeeIds(
        req
      );

    if (
      Array.isArray(
        accessibleIds
      )
    ) {
      filter.employee = {
        $in: accessibleIds,
      };
    }

    if (
      req.query.employee
    ) {
      if (
        !isManager(
          req.user?.role
        )
      ) {
        const error =
          new Error(
            "You are not allowed to filter by employee."
          );

        error.statusCode =
          403;

        throw error;
      }

      if (
        !isValidObjectId(
          req.query.employee
        )
      ) {
        const error =
          new Error(
            "Invalid employee ID."
          );

        error.statusCode =
          400;

        throw error;
      }

      if (
        Array.isArray(
          accessibleIds
        ) &&
        !accessibleIds.some(
          (id) =>
            String(id) ===
            String(
              req.query.employee
            )
        )
      ) {
        const error =
          new Error(
            "You cannot access this employee's leave records."
          );

        error.statusCode =
          403;

        throw error;
      }

      filter.employee =
        req.query.employee;
    }

    if (
      req.query.status
    ) {
      const status =
        String(
          req.query.status
        ).toLowerCase();

      if (
        !LEAVE_STATUSES.includes(
          status
        )
      ) {
        const error =
          new Error(
            "Invalid leave status."
          );

        error.statusCode =
          400;

        throw error;
      }

      filter.status =
        status;
    }

    if (
      req.query.leaveType
    ) {
      const leaveType =
        String(
          req.query.leaveType
        ).toLowerCase();

      if (
        !LEAVE_TYPES.includes(
          leaveType
        )
      ) {
        const error =
          new Error(
            "Invalid leave type."
          );

        error.statusCode =
          400;

        throw error;
      }

      filter.leaveType =
        leaveType;
    }

    if (
      req.query.startDate
    ) {
      const date =
        startOfDay(
          req.query.startDate
        );

      if (!date) {
        const error =
          new Error(
            "Invalid start date."
          );

        error.statusCode =
          400;

        throw error;
      }

      filter.endDate = {
        ...(filter.endDate ||
          {}),
        $gte: date,
      };
    }

    if (
      req.query.endDate
    ) {
      const date =
        endOfDay(
          req.query.endDate
        );

      if (!date) {
        const error =
          new Error(
            "Invalid end date."
          );

        error.statusCode =
          400;

        throw error;
      }

      filter.startDate = {
        ...(filter.startDate ||
          {}),
        $lte: date,
      };
    }

    if (
      req.query.search
    ) {
      const search =
        new RegExp(
          escapeRegex(
            req.query.search
          ),
          "i"
        );

      const users =
        await User.find({
          $or: [
            {
              name: search,
            },
            {
              fullName:
                search,
            },
            {
              email: search,
            },
            {
              employeeId:
                search,
            },
            {
              employeeCode:
                search,
            },
            {
              department:
                search,
            },
            {
              designation:
                search,
            },
          ],
        })
          .select("_id")
          .lean();

      const matchedIds =
        users.map(
          (user) =>
            user._id
        );

      if (
        filter.employee
          ?.$in
      ) {
        filter.employee = {
          $in:
            filter.employee.$in.filter(
              (id) =>
                matchedIds.some(
                  (
                    matchedId
                  ) =>
                    String(
                      matchedId
                    ) ===
                    String(
                      id
                    )
                )
            ),
        };
      } else if (
        filter.employee
      ) {
        const matches =
          matchedIds.some(
            (id) =>
              String(id) ===
              String(
                filter.employee
              )
          );

        filter.employee = {
          $in: matches
            ? [
                filter.employee,
              ]
            : [],
        };
      } else {
        filter.employee = {
          $in: matchedIds,
        };
      }
    }

    return filter;
  };

/* -------------------------------------------------------------------------- */
/* Get leave records                                                          */
/* -------------------------------------------------------------------------- */

export const getLeaves =
  async (req, res) => {
    try {
      const userId =
        getUserId(req);

      if (!userId) {
        return res
          .status(401)
          .json({
            success: false,
            message:
              "Authenticated user was not found.",
          });
      }

      let filter;

      try {
        filter =
          await buildLeaveFilter(
            req
          );
      } catch (error) {
        return res
          .status(
            error.statusCode ||
              400
          )
          .json({
            success: false,
            message:
              error.message,
          });
      }

      const page =
        parsePositiveInteger(
          req.query.page,
          1
        );

      const limit =
        Math.min(
          parsePositiveInteger(
            req.query.limit,
            20
          ),
          100
        );

      const skip =
        (page - 1) *
        limit;

      const allowedSortFields =
        [
          "createdAt",
          "updatedAt",
          "startDate",
          "endDate",
          "totalDays",
          "status",
          "leaveType",
        ];

      const sortBy =
        allowedSortFields.includes(
          req.query.sortBy
        )
          ? req.query.sortBy
          : "createdAt";

      const sortOrder =
        String(
          req.query
            .sortOrder
        ).toLowerCase() ===
        "asc"
          ? 1
          : -1;

      const [
        leaves,
        total,
      ] =
        await Promise.all(
          [
            populateLeave(
              Leave.find(
                filter
              )
                .sort({
                  [sortBy]:
                    sortOrder,
                  _id: -1,
                })
                .skip(skip)
                .limit(
                  limit
                )
            ),

            Leave.countDocuments(
              filter
            ),
          ]
        );

      const totalPages =
        Math.max(
          Math.ceil(
            total / limit
          ),
          1
        );

      return res
        .status(200)
        .json({
          success: true,
          count:
            leaves.length,
          total,
          page,
          limit,
          totalPages,
          hasNextPage:
            page <
            totalPages,
          hasPreviousPage:
            page > 1,
          data: leaves,
        });
    } catch (error) {
      return sendServerError(
        res,
        "Unable to retrieve leave records.",
        error
      );
    }
  };

/* -------------------------------------------------------------------------- */
/* Get current user's leaves                                                  */
/* -------------------------------------------------------------------------- */

export const getMyLeaves =
  async (req, res) => {
    try {
      const userId =
        getUserId(req);

      if (!userId) {
        return res
          .status(401)
          .json({
            success: false,
            message:
              "Authenticated user was not found.",
          });
      }

      const page =
        parsePositiveInteger(
          req.query.page,
          1
        );

      const limit =
        Math.min(
          parsePositiveInteger(
            req.query.limit,
            20
          ),
          100
        );

      const skip =
        (page - 1) *
        limit;

      const filter = {
        employee: userId,
      };

      if (
        req.query.status
      ) {
        const status =
          String(
            req.query.status
          ).toLowerCase();

        if (
          !LEAVE_STATUSES.includes(
            status
          )
        ) {
          return res
            .status(400)
            .json({
              success:
                false,
              message:
                "Invalid leave status.",
            });
        }

        filter.status =
          status;
      }

      if (
        req.query.leaveType
      ) {
        const leaveType =
          String(
            req.query
              .leaveType
          ).toLowerCase();

        if (
          !LEAVE_TYPES.includes(
            leaveType
          )
        ) {
          return res
            .status(400)
            .json({
              success:
                false,
              message:
                "Invalid leave type.",
            });
        }

        filter.leaveType =
          leaveType;
      }

      const [
        leaves,
        total,
      ] =
        await Promise.all(
          [
            populateLeave(
              Leave.find(
                filter
              )
                .sort({
                  createdAt:
                    -1,
                  _id: -1,
                })
                .skip(skip)
                .limit(
                  limit
                )
            ),

            Leave.countDocuments(
              filter
            ),
          ]
        );

      const totalPages =
        Math.max(
          Math.ceil(
            total / limit
          ),
          1
        );

      return res
        .status(200)
        .json({
          success: true,
          count:
            leaves.length,
          total,
          page,
          limit,
          totalPages,
          hasNextPage:
            page <
            totalPages,
          hasPreviousPage:
            page > 1,
          data: leaves,
        });
    } catch (error) {
      return sendServerError(
        res,
        "Unable to retrieve your leave records.",
        error
      );
    }
  };

/* -------------------------------------------------------------------------- */
/* Get leave by ID                                                            */
/* -------------------------------------------------------------------------- */

export const getLeaveById =
  async (req, res) => {
    try {
      const { id } =
        req.params;

      if (
        !isValidObjectId(
          id
        )
      ) {
        return res
          .status(400)
          .json({
            success: false,
            message:
              "Invalid leave request ID.",
          });
      }

      const leave =
        await Leave.findById(
          id
        );

      if (!leave) {
        return res
          .status(404)
          .json({
            success: false,
            message:
              "Leave request was not found.",
          });
      }

      const allowed =
        await canAccessLeave(
          req,
          leave
        );

      if (!allowed) {
        return res
          .status(403)
          .json({
            success: false,
            message:
              "You cannot access this leave request.",
          });
      }

      const populatedLeave =
        await populateLeave(
          Leave.findById(
            id
          )
        );

      return res
        .status(200)
        .json({
          success: true,
          data:
            populatedLeave,
        });
    } catch (error) {
      return sendServerError(
        res,
        "Unable to retrieve leave request.",
        error
      );
    }
  };

/* -------------------------------------------------------------------------- */
/* Create leave                                                               */
/* -------------------------------------------------------------------------- */

export const createLeave = asyncHandler(
  async (req, res, next) => {
    try {
      const {
        employee,
        leaveType,
        startDate,
        endDate,
        reason,
      } = req.body;

      const loggedInUserId =
        req.user?._id || req.user?.id;

      if (!loggedInUserId) {
        return res.status(401).json({
          success: false,
          message: "User authentication is required.",
        });
      }

      if (
        !leaveType ||
        !startDate ||
        !endDate ||
        !reason?.trim()
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Leave type, start date, end date and reason are required.",
        });
      }

      const parsedStartDate = new Date(startDate);
      const parsedEndDate = new Date(endDate);

      if (
        Number.isNaN(parsedStartDate.getTime()) ||
        Number.isNaN(parsedEndDate.getTime())
      ) {
        return res.status(400).json({
          success: false,
          message: "Please provide valid leave dates.",
        });
      }

      if (parsedEndDate < parsedStartDate) {
        return res.status(400).json({
          success: false,
          message:
            "End date cannot be before start date.",
        });
      }

      const normalizedRole = String(
        req.user?.role || "",
      )
        .replace(/[\s_-]+/g, "")
        .toLowerCase();

      const managerAccess =
        normalizedRole === "admin" ||
        normalizedRole === "teamlead";

      const employeeId =
        managerAccess && employee
          ? employee
          : loggedInUserId;

      const overlappingLeave = await Leave.findOne({
        employee: employeeId,
        status: {
          $in: ["pending", "approved"],
        },
        startDate: {
          $lte: parsedEndDate,
        },
        endDate: {
          $gte: parsedStartDate,
        },
      });

      if (overlappingLeave) {
        return res.status(409).json({
          success: false,
          message:
            "A pending or approved leave request already exists for these dates.",
        });
      }

      const leave = await Leave.create({
        employee: employeeId,
        leaveType,
        startDate: parsedStartDate,
        endDate: parsedEndDate,
        reason: reason.trim(),
        status: "pending",
      });

      const populatedLeave =
        await Leave.findById(leave._id)
          .populate(
            "employee",
            "name email employeeId employeeCode department designation role",
          )
          .populate(
            "reviewedBy",
            "name email role",
          );

      return res.status(201).json({
        success: true,
        message:
          "Leave request submitted successfully.",
        data: populatedLeave,
      });
    } catch (error) {
      console.error(
        "Create leave error:",
        error,
      );

      return next(error);
    }
  },
);

/* -------------------------------------------------------------------------- */
/* Update leave                                                               */
/* -------------------------------------------------------------------------- */

export const updateLeave =
  async (req, res) => {
    try {
      const { id } =
        req.params;

      if (
        !isValidObjectId(
          id
        )
      ) {
        return res
          .status(400)
          .json({
            success: false,
            message:
              "Invalid leave request ID.",
          });
      }

      const leave =
        await Leave.findById(
          id
        );

      if (!leave) {
        return res
          .status(404)
          .json({
            success: false,
            message:
              "Leave request was not found.",
          });
      }

      const userId =
        getUserId(req);

      const ownsLeave =
        String(
          leave.employee
        ) ===
        String(userId);

      const allowed =
        ownsLeave ||
        (isManager(
          req.user?.role
        ) &&
          (await canAccessLeave(
            req,
            leave
          )));

      if (!allowed) {
        return res
          .status(403)
          .json({
            success: false,
            message:
              "You cannot update this leave request.",
          });
      }

      if (
        leave.status !==
        "pending"
      ) {
        return res
          .status(400)
          .json({
            success: false,
            message:
              "Only pending leave requests can be updated.",
          });
      }

      const nextType =
        req.body
          .leaveType !==
        undefined
          ? String(
              req.body
                .leaveType
            ).toLowerCase()
          : leave.leaveType;

      if (
        !LEAVE_TYPES.includes(
          nextType
        )
      ) {
        return res
          .status(400)
          .json({
            success: false,
            message:
              "Invalid leave type.",
          });
      }

      const nextStart =
        req.body
          .startDate !==
        undefined
          ? startOfDay(
              req.body
                .startDate
            )
          : startOfDay(
              leave.startDate
            );

      const nextEnd =
        req.body
          .endDate !==
        undefined
          ? startOfDay(
              req.body
                .endDate
            )
          : startOfDay(
              leave.endDate
            );

      if (
        !nextStart ||
        !nextEnd
      ) {
        return res
          .status(400)
          .json({
            success: false,
            message:
              "Please provide valid leave dates.",
          });
      }

      if (
        nextEnd <
        nextStart
      ) {
        return res
          .status(400)
          .json({
            success: false,
            message:
              "End date cannot be before start date.",
          });
      }

      const nextReason =
        req.body.reason !==
        undefined
          ? String(
              req.body
                .reason
            ).trim()
          : leave.reason;

      if (!nextReason) {
        return res
          .status(400)
          .json({
            success: false,
            message:
              "Leave reason is required.",
          });
      }

      const overlappingLeave =
        await findOverlappingLeave(
          {
            employee:
              leave.employee,
            startDate:
              nextStart,
            endDate:
              nextEnd,
            excludeLeaveId:
              leave._id,
          }
        );

      if (
        overlappingLeave
      ) {
        return res
          .status(409)
          .json({
            success: false,
            message:
              "Another pending or approved leave request already exists for these dates.",
            conflict:
              overlappingLeave,
          });
      }

      leave.leaveType =
        nextType;

      leave.startDate =
        nextStart;

      leave.endDate =
        nextEnd;

      leave.totalDays =
        calculateTotalDays(
          nextStart,
          nextEnd
        );

      leave.reason =
        nextReason;

      await leave.save();

      const populatedLeave =
        await populateLeave(
          Leave.findById(
            leave._id
          )
        );

      return res
        .status(200)
        .json({
          success: true,
          message:
            "Leave request updated successfully.",
          data:
            populatedLeave,
        });
    } catch (error) {
      if (
        error.name ===
        "ValidationError"
      ) {
        return res
          .status(400)
          .json({
            success: false,
            message:
              validationMessage(
                error
              ),
          });
      }

      return sendServerError(
        res,
        "Unable to update leave request.",
        error
      );
    }
  };

/* -------------------------------------------------------------------------- */
/* Cancel leave                                                               */
/* -------------------------------------------------------------------------- */

export const cancelLeave =
  async (req, res) => {
    try {
      const { id } =
        req.params;

      if (
        !isValidObjectId(
          id
        )
      ) {
        return res
          .status(400)
          .json({
            success: false,
            message:
              "Invalid leave request ID.",
          });
      }

      const leave =
        await Leave.findById(
          id
        );

      if (!leave) {
        return res
          .status(404)
          .json({
            success: false,
            message:
              "Leave request was not found.",
          });
      }

      const userId =
        getUserId(req);

      const ownsLeave =
        String(
          leave.employee
        ) ===
        String(userId);

      const allowed =
        ownsLeave ||
        (isManager(
          req.user?.role
        ) &&
          (await canAccessLeave(
            req,
            leave
          )));

      if (!allowed) {
        return res
          .status(403)
          .json({
            success: false,
            message:
              "You cannot cancel this leave request.",
          });
      }

      if (
        ![
          "pending",
          "approved",
        ].includes(
          leave.status
        )
      ) {
        return res
          .status(400)
          .json({
            success: false,
            message:
              "Only pending or approved leave requests can be cancelled.",
          });
      }

      leave.status =
        "cancelled";

      leave.cancelledAt =
        new Date();

      leave.cancellationReason =
        String(
          req.body
            .cancellationReason ||
            req.body.reason ||
            ""
        ).trim();

      await leave.save();

      const populatedLeave =
        await populateLeave(
          Leave.findById(
            leave._id
          )
        );

      return res
        .status(200)
        .json({
          success: true,
          message:
            "Leave request cancelled successfully.",
          data:
            populatedLeave,
        });
    } catch (error) {
      return sendServerError(
        res,
        "Unable to cancel leave request.",
        error
      );
    }
  };

/* -------------------------------------------------------------------------- */
/* Review leave                                                               */
/* -------------------------------------------------------------------------- */

export const reviewLeave =
  async (req, res) => {
    try {
      const reviewerId =
        getUserId(req);

      const { id } =
        req.params;

      const status =
        String(
          req.body.status ||
            ""
        ).toLowerCase();

      const reviewComment =
        String(
          req.body
            .reviewComment ||
            ""
        ).trim();

      if (!reviewerId) {
        return res
          .status(401)
          .json({
            success: false,
            message:
              "Authenticated user was not found.",
          });
      }

      if (
        !isManager(
          req.user?.role
        )
      ) {
        return res
          .status(403)
          .json({
            success: false,
            message:
              "Only an admin or team lead can review leave requests.",
          });
      }

      if (
        !isValidObjectId(
          id
        )
      ) {
        return res
          .status(400)
          .json({
            success: false,
            message:
              "Invalid leave request ID.",
          });
      }

      if (
        ![
          "approved",
          "rejected",
        ].includes(status)
      ) {
        return res
          .status(400)
          .json({
            success: false,
            message:
              "Status must be approved or rejected.",
          });
      }

      if (
        status ===
          "rejected" &&
        reviewComment.length <
          3
      ) {
        return res
          .status(400)
          .json({
            success: false,
            message:
              "A rejection reason of at least 3 characters is required.",
          });
      }

      const leave =
        await Leave.findById(
          id
        );

      if (!leave) {
        return res
          .status(404)
          .json({
            success: false,
            message:
              "Leave request was not found.",
          });
      }

      const allowed =
        await canAccessLeave(
          req,
          leave
        );

      if (!allowed) {
        return res
          .status(403)
          .json({
            success: false,
            message:
              "You cannot review this leave request.",
          });
      }

      const reviewingOwnLeave =
        String(
          leave.employee
        ) ===
        String(
          reviewerId
        );

      // Allow admins to review their own leave.
      // Team leads cannot review their own leave.
      if (
        reviewingOwnLeave &&
        !isAdmin(
          req.user?.role
        )
      ) {
        return res
          .status(400)
          .json({
            success: false,
            message:
              "Team leads cannot review their own leave request.",
          });
      }

      if (
        leave.status !==
        "pending"
      ) {
        return res
          .status(400)
          .json({
            success: false,
            message:
              "Only pending leave requests can be reviewed.",
          });
      }

      leave.status =
        status;

      leave.reviewedBy =
        reviewerId;

      leave.reviewedAt =
        new Date();

      leave.reviewComment =
        reviewComment;

      await leave.save();

      const populatedLeave =
        await populateLeave(
          Leave.findById(
            leave._id
          )
        );

      return res
        .status(200)
        .json({
          success: true,
          message: `Leave request ${status} successfully.`,
          data:
            populatedLeave,
        });
    } catch (error) {
      if (
        error.name ===
        "ValidationError"
      ) {
        return res
          .status(400)
          .json({
            success: false,
            message:
              validationMessage(
                error
              ),
          });
      }

      return sendServerError(
        res,
        "Unable to review leave request.",
        error
      );
    }
  };

export const approveLeave =
  async (req, res) => {
    req.body.status =
      "approved";

    return reviewLeave(
      req,
      res
    );
  };

export const rejectLeave =
  async (req, res) => {
    req.body.status =
      "rejected";

    return reviewLeave(
      req,
      res
    );
  };

/* -------------------------------------------------------------------------- */
/* Delete leave                                                               */
/* -------------------------------------------------------------------------- */

export const deleteLeave =
  async (req, res) => {
    try {
      const { id } =
        req.params;

      if (
        !isValidObjectId(
          id
        )
      ) {
        return res
          .status(400)
          .json({
            success: false,
            message:
              "Invalid leave request ID.",
          });
      }

      const leave =
        await Leave.findById(
          id
        );

      if (!leave) {
        return res
          .status(404)
          .json({
            success: false,
            message:
              "Leave request was not found.",
          });
      }

      const userId =
        getUserId(req);

      const ownsLeave =
        String(
          leave.employee
        ) ===
        String(userId);

      if (
        !isAdmin(
          req.user?.role
        )
      ) {
        if (!ownsLeave) {
          return res
            .status(403)
            .json({
              success:
                false,
              message:
                "You cannot delete this leave request.",
            });
        }

        if (
          ![
            "pending",
            "cancelled",
          ].includes(
            leave.status
          )
        ) {
          return res
            .status(400)
            .json({
              success:
                false,
              message:
                "Employees can delete only pending or cancelled leave requests.",
            });
        }
      }

      await leave.deleteOne();

      return res
        .status(200)
        .json({
          success: true,
          message:
            "Leave request deleted successfully.",
        });
    } catch (error) {
      return sendServerError(
        res,
        "Unable to delete leave request.",
        error
      );
    }
  };

/* -------------------------------------------------------------------------- */
/* Leave statistics                                                          */
/* -------------------------------------------------------------------------- */

export const getLeaveStats =
  async (req, res) => {
    try {
      const userId =
        getUserId(req);

      if (!userId) {
        return res
          .status(401)
          .json({
            success: false,
            message:
              "Authenticated user was not found.",
          });
      }

      let filter;

      try {
        filter =
          await buildLeaveFilter(
            req
          );
      } catch (error) {
        return res
          .status(
            error.statusCode ||
              400
          )
          .json({
            success: false,
            message:
              error.message,
          });
      }

      const now =
        new Date();

      const todayStart =
        new Date(now);

      todayStart.setHours(
        0,
        0,
        0,
        0
      );

      const todayEnd =
        new Date(now);

      todayEnd.setHours(
        23,
        59,
        59,
        999
      );

      const [
        statusStats,
        typeStats,
        totals,
        onLeaveToday,
      ] =
        await Promise.all(
          [
            Leave.aggregate(
              [
                {
                  $match:
                    filter,
                },
                {
                  $group: {
                    _id:
                      "$status",
                    count: {
                      $sum: 1,
                    },
                    totalDays:
                      {
                        $sum:
                          "$totalDays",
                      },
                  },
                },
              ]
            ),

            Leave.aggregate(
              [
                {
                  $match:
                    filter,
                },
                {
                  $group: {
                    _id:
                      "$leaveType",
                    count: {
                      $sum: 1,
                    },
                    totalDays:
                      {
                        $sum:
                          "$totalDays",
                      },
                  },
                },
                {
                  $sort: {
                    count:
                      -1,
                  },
                },
              ]
            ),

            Leave.aggregate(
              [
                {
                  $match:
                    filter,
                },
                {
                  $group: {
                    _id: null,
                    totalRequests:
                      {
                        $sum:
                          1,
                      },
                    totalDays:
                      {
                        $sum:
                          "$totalDays",
                      },
                  },
                },
              ]
            ),

            Leave.countDocuments(
              {
                ...filter,
                status:
                  "approved",
                startDate: {
                  $lte:
                    todayEnd,
                },
                endDate: {
                  $gte:
                    todayStart,
                },
              }
            ),
          ]
        );

      const byStatus =
        LEAVE_STATUSES.reduce(
          (
            result,
            status
          ) => {
            result[
              status
            ] = {
              count: 0,
              totalDays:
                0,
            };

            return result;
          },
          {}
        );

      statusStats.forEach(
        (item) => {
          byStatus[
            item._id
          ] = {
            count:
              item.count,
            totalDays:
              item.totalDays,
          };
        }
      );

      const summary =
        totals[0] || {
          totalRequests:
            0,
          totalDays: 0,
        };

      return res
        .status(200)
        .json({
          success: true,
          data: {
            totalRequests:
              summary.totalRequests,
            totalDays:
              summary.totalDays,
            employeesOnLeaveToday:
              onLeaveToday,
            byStatus,
            byLeaveType:
              typeStats.map(
                (item) => ({
                  leaveType:
                    item._id,
                  count:
                    item.count,
                  totalDays:
                    item.totalDays,
                })
              ),
          },
        });
    } catch (error) {
      return sendServerError(
        res,
        "Unable to retrieve leave statistics.",
        error
      );
    }
  };

/* -------------------------------------------------------------------------- */
/* Dashboard data                                                             */
/* -------------------------------------------------------------------------- */

export const getLeaveDashboard =
  async (req, res) => {
    try {
      const userId =
        getUserId(req);

      if (!userId) {
        return res
          .status(401)
          .json({
            success: false,
            message:
              "Authenticated user was not found.",
          });
      }

      const accessibleIds =
        await getAccessibleEmployeeIds(
          req
        );

      const baseFilter =
        {};

      if (
        Array.isArray(
          accessibleIds
        )
      ) {
        baseFilter.employee =
          {
            $in:
              accessibleIds,
          };
      }

      const now =
        new Date();

      const todayStart =
        new Date(now);

      todayStart.setHours(
        0,
        0,
        0,
        0
      );

      const todayEnd =
        new Date(now);

      todayEnd.setHours(
        23,
        59,
        59,
        999
      );

      const monthStart =
        new Date(
          now.getFullYear(),
          now.getMonth(),
          1
        );

      const monthEnd =
        new Date(
          now.getFullYear(),
          now.getMonth() +
            1,
          0,
          23,
          59,
          59,
          999
        );

      const trendStart =
        new Date(
          now.getFullYear(),
          now.getMonth() -
            11,
          1
        );

      const [
        total,
        pending,
        approved,
        rejected,
        cancelled,
        onLeaveToday,
        approvedThisMonth,
        monthlyTrend,
        recentLeaves,
      ] =
        await Promise.all(
          [
            Leave.countDocuments(
              baseFilter
            ),

            Leave.countDocuments(
              {
                ...baseFilter,
                status:
                  "pending",
              }
            ),

            Leave.countDocuments(
              {
                ...baseFilter,
                status:
                  "approved",
              }
            ),

            Leave.countDocuments(
              {
                ...baseFilter,
                status:
                  "rejected",
              }
            ),

            Leave.countDocuments(
              {
                ...baseFilter,
                status:
                  "cancelled",
              }
            ),

            Leave.countDocuments(
              {
                ...baseFilter,
                status:
                  "approved",
                startDate: {
                  $lte:
                    todayEnd,
                },
                endDate: {
                  $gte:
                    todayStart,
                },
              }
            ),

            Leave.countDocuments(
              {
                ...baseFilter,
                status:
                  "approved",
                startDate: {
                  $lte:
                    monthEnd,
                },
                endDate: {
                  $gte:
                    monthStart,
                },
              }
            ),

            Leave.aggregate(
              [
                {
                  $match: {
                    ...baseFilter,
                    createdAt:
                      {
                        $gte:
                          trendStart,
                      },
                  },
                },
                {
                  $group: {
                    _id: {
                      year: {
                        $year:
                          "$createdAt",
                      },
                      month:
                        {
                          $month:
                            "$createdAt",
                        },
                    },
                    requests:
                      {
                        $sum:
                          1,
                      },
                    totalDays:
                      {
                        $sum:
                          "$totalDays",
                      },
                    approved:
                      {
                        $sum: {
                          $cond:
                            [
                              {
                                $eq: [
                                  "$status",
                                  "approved",
                                ],
                              },
                              1,
                              0,
                            ],
                        },
                      },
                    rejected:
                      {
                        $sum: {
                          $cond:
                            [
                              {
                                $eq: [
                                  "$status",
                                  "rejected",
                                ],
                              },
                              1,
                              0,
                            ],
                        },
                      },
                  },
                },
                {
                  $sort: {
                    "_id.year":
                      1,
                    "_id.month":
                      1,
                  },
                },
              ]
            ),

            populateLeave(
              Leave.find(
                baseFilter
              )
                .sort({
                  createdAt:
                    -1,
                })
                .limit(8)
            ),
          ]
        );

      return res
        .status(200)
        .json({
          success: true,
          data: {
            summary: {
              total,
              pending,
              approved,
              rejected,
              cancelled,
              onLeaveToday,
              approvedThisMonth,
            },

            monthlyTrend:
              monthlyTrend.map(
                (item) => ({
                  year:
                    item._id
                      .year,
                  month:
                    item._id
                      .month,
                  requests:
                    item.requests,
                  totalDays:
                    item.totalDays,
                  approved:
                    item.approved,
                  rejected:
                    item.rejected,
                })
              ),

            recentLeaves,
          },
        });
    } catch (error) {
      return sendServerError(
        res,
        "Unable to retrieve leave dashboard data.",
        error
      );
    }
  };

/* -------------------------------------------------------------------------- */
/* Leave form options                                                         */
/* -------------------------------------------------------------------------- */

export const getLeaveOptions =
  async (req, res) => {
    try {
      let employees =
        [];

      if (
        isManager(
          req.user?.role
        )
      ) {
        const accessibleIds =
          await getAccessibleEmployeeIds(
            req
          );

        const filter = {
          isActive: {
            $ne: false,
          },
        };

        if (
          Array.isArray(
            accessibleIds
          )
        ) {
          filter._id = {
            $in:
              accessibleIds,
          };
        }

        employees =
          await User.find(
            filter
          )
            .select(
              [
                "name",
                "fullName",
                "email",
                "employeeId",
                "employeeCode",
                "department",
                "designation",
                "role",
              ].join(" ")
            )
            .sort({
              name: 1,
              fullName: 1,
            })
            .lean();
      }

      const departments =
        [
          ...new Set(
            employees
              .map(
                (
                  employee
                ) =>
                  employee.department
              )
              .filter(
                Boolean
              )
          ),
        ].sort();

      return res
        .status(200)
        .json({
          success: true,
          data: {
            leaveTypes:
              LEAVE_TYPES,
            leaveStatuses:
              LEAVE_STATUSES,
            employees,
            departments,
          },
        });
    } catch (error) {
      return sendServerError(
        res,
        "Unable to retrieve leave options.",
        error
      );
    }
  };