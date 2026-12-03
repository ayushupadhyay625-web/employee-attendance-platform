import mongoose from "mongoose";

import Attendance from "../models/Attendance.js";
import User from "../models/User.js";

/*
|--------------------------------------------------------------------------
| Date helpers
|--------------------------------------------------------------------------
*/

const parseLocalDate = (value = new Date()) => {
  if (value instanceof Date) {
    return new Date(value);
  }

  const text = String(value || "").trim();

  /*
  |--------------------------------------------------------------------------
  | Parse YYYY-MM-DD as local time
  |
  | new Date("2026-07-16") is interpreted as UTC and can become the previous
  | or next date depending on timezone. This prevents that date shift.
  |--------------------------------------------------------------------------
  */

  const dateOnlyMatch = text.match(
    /^(\d{4})-(\d{2})-(\d{2})$/
  );

  if (dateOnlyMatch) {
    const [, year, month, day] =
      dateOnlyMatch;

    return new Date(
      Number(year),
      Number(month) - 1,
      Number(day)
    );
  }

  return new Date(value);
};

const startOfDay = (value = new Date()) => {
  const date = parseLocalDate(value);
  date.setHours(0, 0, 0, 0);

  return date;
};

const endOfDay = (value = new Date()) => {
  const date = parseLocalDate(value);
  date.setHours(23, 59, 59, 999);

  return date;
};

/*
|--------------------------------------------------------------------------
| Authentication and role helpers
|--------------------------------------------------------------------------
*/

const getAuthenticatedUserId = (req) =>
  req.user?._id ||
  req.user?.id ||
  req.user?.userId ||
  null;

const normalizeRole = (role) =>
  String(role || "")
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_");

const isManagementUser = (role) => {
  const normalizedRole =
    normalizeRole(role);

  return [
    "admin",
    "teamlead",
    "team_lead",
  ].includes(normalizedRole);
};

/*
|--------------------------------------------------------------------------
| General helpers
|--------------------------------------------------------------------------
*/

const calculateWorkMinutes = (
  checkIn,
  checkOut
) => {
  if (!checkIn || !checkOut) {
    return 0;
  }

  const checkInMilliseconds =
    new Date(checkIn).getTime();

  const checkOutMilliseconds =
    new Date(checkOut).getTime();

  if (
    Number.isNaN(checkInMilliseconds) ||
    Number.isNaN(checkOutMilliseconds) ||
    checkOutMilliseconds <=
      checkInMilliseconds
  ) {
    return 0;
  }

  return Math.max(
    0,
    Math.round(
      (checkOutMilliseconds -
        checkInMilliseconds) /
        (1000 * 60)
    )
  );
};

const getEmployeeQuery = (
  employeeId
) => ({
  employee: employeeId,
});

const populateAttendance = (query) =>
  query.populate(
    "employee",
    "name email employeeId department designation role isActive"
  );

const formatAttendance = (record) => {
  const attendance =
    record?.toObject?.() || record;

  if (!attendance) {
    return attendance;
  }

  const employee =
    attendance.employee || null;

  const workMinutes = Number(
    attendance.workMinutes || 0
  );

  return {
    ...attendance,

    employeeDetails: employee,

    employeeName:
      employee?.name ||
      "Unknown Employee",

    employeeCode:
      employee?.employeeId ||
      "N/A",

    department:
      employee?.department ||
      "Unassigned",

    designation:
      employee?.designation || "",

    checkIn:
      attendance.checkIn || null,

    checkOut:
      attendance.checkOut || null,

    workMinutes,

    workHours: Number(
      (workMinutes / 60).toFixed(2)
    ),

    method:
      attendance.attendanceMethod ||
      "manual",

    attendanceMethod:
      attendance.attendanceMethod ||
      "manual",
  };
};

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

const buildDateFilter = ({
  date,
  from,
  to,
}) => {
  if (date) {
    const selectedDate =
      parseLocalDate(date);

    if (
      !Number.isNaN(
        selectedDate.getTime()
      )
    ) {
      return {
        $gte: startOfDay(
          selectedDate
        ),

        $lte: endOfDay(
          selectedDate
        ),
      };
    }
  }

  if (from || to) {
    const dateFilter = {};

    if (from) {
      const fromDate =
        parseLocalDate(from);

      if (
        !Number.isNaN(
          fromDate.getTime()
        )
      ) {
        dateFilter.$gte =
          startOfDay(fromDate);
      }
    }

    if (to) {
      const toDate =
        parseLocalDate(to);

      if (
        !Number.isNaN(
          toDate.getTime()
        )
      ) {
        dateFilter.$lte =
          endOfDay(toDate);
      }
    }

    if (
      Object.keys(dateFilter).length >
      0
    ) {
      return dateFilter;
    }
  }

  return null;
};

/*
|--------------------------------------------------------------------------
| Get attendance records
| GET /api/attendance
|--------------------------------------------------------------------------
*/

export const getAttendance = async (
  req,
  res
) => {
  try {
    const userId =
      getAuthenticatedUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message:
          "Authenticated user was not found.",
      });
    }

    const {
      date,
      from,
      to,
      status,
      method,
      employee,
      search,
      page = "1",
      limit = "1000",
    } = req.query;

    const filter = {};

    /*
    |--------------------------------------------------------------------------
    | Role-based employee filtering
    |--------------------------------------------------------------------------
    */

    if (
      !isManagementUser(
        req.user?.role
      )
    ) {
      Object.assign(
        filter,
        getEmployeeQuery(userId)
      );
    } else if (
      employee &&
      mongoose.Types.ObjectId.isValid(
        employee
      )
    ) {
      Object.assign(
        filter,
        getEmployeeQuery(employee)
      );
    }

    /*
    |--------------------------------------------------------------------------
    | Date filtering
    |--------------------------------------------------------------------------
    */

    const dateFilter =
      buildDateFilter({
        date,
        from,
        to,
      });

    if (dateFilter) {
      filter.date = dateFilter;
    }

    /*
    |--------------------------------------------------------------------------
    | Status filtering
    |--------------------------------------------------------------------------
    */

    if (status) {
      filter.status = String(
        status
      ).toLowerCase();
    }

    /*
    |--------------------------------------------------------------------------
    | Attendance method filtering
    |--------------------------------------------------------------------------
    */

    if (method) {
      filter.attendanceMethod =
        String(method).toLowerCase();
    }

    /*
    |--------------------------------------------------------------------------
    | Pagination
    |--------------------------------------------------------------------------
    */

    const parsedPage = Math.max(
      1,
      Number.parseInt(page, 10) || 1
    );

    const parsedLimit = Math.min(
      1000,
      Math.max(
        1,
        Number.parseInt(limit, 10) ||
          100
      )
    );

    const skip =
      (parsedPage - 1) *
      parsedLimit;

    let records =
      await populateAttendance(
        Attendance.find(filter)
          .sort({
            date: -1,
            checkIn: -1,
            createdAt: -1,
          })
          .skip(skip)
          .limit(parsedLimit)
      );

    let formattedRecords =
      records.map(formatAttendance);

    /*
    |--------------------------------------------------------------------------
    | Search populated employee information
    |--------------------------------------------------------------------------
    */

    if (search) {
      const searchText = String(
        search
      )
        .trim()
        .toLowerCase();

      formattedRecords =
        formattedRecords.filter(
          (record) =>
            [
              record.employeeName,
              record.employeeCode,
              record.department,
              record.designation,
              record.status,
              record.method,
            ].some((value) =>
              String(value || "")
                .toLowerCase()
                .includes(searchText)
            )
        );
    }

    const total =
      await Attendance.countDocuments(
        filter
      );

    return res.status(200).json({
      success: true,

      count:
        formattedRecords.length,

      data: formattedRecords,

      pagination: {
        page: parsedPage,
        limit: parsedLimit,
        total,
        pages: Math.max(
          1,
          Math.ceil(
            total / parsedLimit
          )
        ),
      },
    });
  } catch (error) {
    return sendServerError(
      res,
      "Unable to retrieve attendance records.",
      error
    );
  }
};

export const getAttendanceRecords =
  getAttendance;

/*
|--------------------------------------------------------------------------
| Get today's attendance
| GET /api/attendance/today
|--------------------------------------------------------------------------
*/

export const getTodayAttendance =
  async (req, res) => {
    try {
      const userId =
        getAuthenticatedUserId(req);

      if (!userId) {
        return res.status(401).json({
          success: false,
          message:
            "Authenticated user was not found.",
        });
      }

      const filter = {
        date: {
          $gte: startOfDay(),
          $lte: endOfDay(),
        },
      };

      if (
        !isManagementUser(
          req.user?.role
        )
      ) {
        Object.assign(
          filter,
          getEmployeeQuery(userId)
        );
      }

      const records =
        await populateAttendance(
          Attendance.find(filter).sort({
            checkIn: -1,
            createdAt: -1,
          })
        );

      return res.status(200).json({
        success: true,
        count: records.length,
        data: records.map(
          formatAttendance
        ),
      });
    } catch (error) {
      return sendServerError(
        res,
        "Unable to retrieve today's attendance.",
        error
      );
    }
  };

/*
|--------------------------------------------------------------------------
| Get logged-in employee attendance
| GET /api/attendance/my
|--------------------------------------------------------------------------
*/

export const getMyAttendance = async (
  req,
  res
) => {
  try {
    const userId =
      getAuthenticatedUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message:
          "Authenticated user was not found.",
      });
    }

    const {
      date,
      from,
      to,
      page = "1",
      limit = "100",
    } = req.query;

    const filter =
      getEmployeeQuery(userId);

    const dateFilter =
      buildDateFilter({
        date,
        from,
        to,
      });

    if (dateFilter) {
      filter.date = dateFilter;
    }

    const parsedPage = Math.max(
      1,
      Number.parseInt(page, 10) || 1
    );

    const parsedLimit = Math.min(
      500,
      Math.max(
        1,
        Number.parseInt(limit, 10) ||
          100
      )
    );

    const skip =
      (parsedPage - 1) *
      parsedLimit;

    const [records, total] =
      await Promise.all([
        populateAttendance(
          Attendance.find(filter)
            .sort({
              date: -1,
              createdAt: -1,
            })
            .skip(skip)
            .limit(parsedLimit)
        ),

        Attendance.countDocuments(
          filter
        ),
      ]);

    return res.status(200).json({
      success: true,
      count: records.length,

      data: records.map(
        formatAttendance
      ),

      pagination: {
        page: parsedPage,
        limit: parsedLimit,
        total,
        pages: Math.max(
          1,
          Math.ceil(
            total / parsedLimit
          )
        ),
      },
    });
  } catch (error) {
    return sendServerError(
      res,
      "Unable to retrieve your attendance.",
      error
    );
  }
};

/*
|--------------------------------------------------------------------------
| Attendance status
| GET /api/attendance/status
|--------------------------------------------------------------------------
*/

export const getAttendanceStatus =
  async (req, res) => {
    try {
      const userId =
        getAuthenticatedUserId(req);

      if (!userId) {
        return res.status(401).json({
          success: false,
          message:
            "Authenticated user was not found.",
        });
      }

      const record =
        await Attendance.findOne({
          employee: userId,

          date: {
            $gte: startOfDay(),
            $lte: endOfDay(),
          },
        }).sort({
          createdAt: -1,
        });

      if (!record) {
        return res.status(200).json({
          success: true,

          data: {
            status:
              "not-checked-in",

            attendance: null,
          },
        });
      }

      const checkedOut = Boolean(
        record.checkOut
      );

      return res.status(200).json({
        success: true,

        data: {
          status: checkedOut
            ? "checked-out"
            : "checked-in",

          attendance:
            formatAttendance(record),
        },
      });
    } catch (error) {
      return sendServerError(
        res,
        "Unable to retrieve attendance status.",
        error
      );
    }
  };

/*
|--------------------------------------------------------------------------
| Check in
| POST /api/attendance/check-in
|--------------------------------------------------------------------------
*/

export const checkIn = async (
  req,
  res
) => {
  try {
    const userId =
      getAuthenticatedUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message:
          "Authenticated user was not found.",
      });
    }

    const user =
      await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message:
          "Employee account was not found.",
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message:
          "Your account is inactive.",
      });
    }

    const existingAttendance =
      await Attendance.findOne({
        employee: userId,

        date: {
          $gte: startOfDay(),
          $lte: endOfDay(),
        },
      });

    if (existingAttendance) {
      return res.status(409).json({
        success: false,

        message:
          existingAttendance.checkOut
            ? "You have already completed attendance for today."
            : "You have already checked in today.",

        data: formatAttendance(
          existingAttendance
        ),
      });
    }

    const now = new Date();

    const requestLocation =
      req.body?.location || {};

    const latitude =
      requestLocation.latitude ??
      req.body?.latitude ??
      null;

    const longitude =
      requestLocation.longitude ??
      req.body?.longitude ??
      null;

    const address =
      requestLocation.address ??
      req.body?.address ??
      "";

    const requestedMethod =
      req.body?.attendanceMethod ||
      req.body?.method ||
      "manual";

    const allowedMethods = [
      "manual",
      "gps",
      "qr",
      "login",
    ];

    const attendanceMethod =
      allowedMethods.includes(
        String(
          requestedMethod
        ).toLowerCase()
      )
        ? String(
            requestedMethod
          ).toLowerCase()
        : "manual";

    const attendance =
      await Attendance.create({
        employee: userId,
        date: now,
        checkIn: now,
        checkOut: null,
        workMinutes: 0,
        status: "present",
        attendanceMethod,

        location: {
          latitude:
            latitude !== null
              ? Number(latitude)
              : undefined,

          longitude:
            longitude !== null
              ? Number(longitude)
              : undefined,

          address,
        },
      });

    const populatedAttendance =
      await populateAttendance(
        Attendance.findById(
          attendance._id
        )
      );

    return res.status(201).json({
      success: true,
      message:
        "Check-in completed successfully.",

      data: formatAttendance(
        populatedAttendance ||
          attendance
      ),
    });
  } catch (error) {
    return sendServerError(
      res,
      "Unable to complete check-in.",
      error
    );
  }
};

/*
|--------------------------------------------------------------------------
| Check out
| POST /api/attendance/check-out
|--------------------------------------------------------------------------
*/

export const checkOut = async (
  req,
  res
) => {
  try {
    const employeeId =
      getAuthenticatedUserId(req);

    if (!employeeId) {
      return res.status(401).json({
        success: false,
        message:
          "Authentication required.",
      });
    }

    const attendance =
      await Attendance.findOne({
        employee: employeeId,

        date: {
          $gte: startOfDay(),
          $lte: endOfDay(),
        },
      }).sort({
        createdAt: -1,
      });

    if (!attendance) {
      return res.status(404).json({
        success: false,
        message:
          "No check-in record was found for today.",
      });
    }

    if (attendance.checkOut) {
      return res.status(409).json({
        success: false,
        message:
          "You have already checked out today.",

        data: formatAttendance(
          attendance
        ),
      });
    }

    if (!attendance.checkIn) {
      return res.status(400).json({
        success: false,
        message:
          "The attendance record does not contain a check-in time.",
      });
    }

    const checkInTime = new Date(
      attendance.checkIn
    );

    if (
      Number.isNaN(
        checkInTime.getTime()
      )
    ) {
      return res.status(400).json({
        success: false,
        message:
          "The stored check-in time is invalid.",
      });
    }

    const checkOutTime =
      new Date();

    attendance.checkOut =
      checkOutTime;

    attendance.workMinutes =
      calculateWorkMinutes(
        checkInTime,
        checkOutTime
      );

    /*
    |--------------------------------------------------------------------------
    | Optional location
    |--------------------------------------------------------------------------
    */

    const requestLocation =
      req.body?.location || {};

    const latitude =
      requestLocation.latitude ??
      req.body?.latitude ??
      null;

    const longitude =
      requestLocation.longitude ??
      req.body?.longitude ??
      null;

    const address =
      requestLocation.address ??
      req.body?.address ??
      "";

    const hasValidLocation =
      latitude !== null &&
      longitude !== null &&
      Number.isFinite(
        Number(latitude)
      ) &&
      Number.isFinite(
        Number(longitude)
      );

    if (hasValidLocation) {
      attendance.location = {
        latitude: Number(latitude),
        longitude: Number(longitude),
        address,
      };
    }

    await attendance.save();

    const populatedAttendance =
      await populateAttendance(
        Attendance.findById(
          attendance._id
        )
      );

    return res.status(200).json({
      success: true,
      message:
        "Check-out completed successfully.",

      data: formatAttendance(
        populatedAttendance ||
          attendance
      ),
    });
  } catch (error) {
    return sendServerError(
      res,
      "Unable to complete check-out.",
      error
    );
  }
};

/*
|--------------------------------------------------------------------------
| Create attendance manually
| POST /api/attendance
|--------------------------------------------------------------------------
*/

export const createAttendance =
  async (req, res) => {
    try {
      const {
        employee,
        date = new Date(),
        checkIn,
        checkOut,
        status = "present",
        method,
        attendanceMethod,
        location,
      } = req.body;

      if (!employee) {
        return res.status(400).json({
          success: false,
          message:
            "Employee ID is required.",
        });
      }

      if (
        !mongoose.Types.ObjectId.isValid(
          employee
        )
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Employee ID is invalid.",
        });
      }

      const user =
        await User.findById(employee);

      if (!user) {
        return res.status(404).json({
          success: false,
          message:
            "Employee was not found.",
        });
      }

      const selectedDate =
        parseLocalDate(date);

      if (
        Number.isNaN(
          selectedDate.getTime()
        )
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Attendance date is invalid.",
        });
      }

      const existingAttendance =
        await Attendance.findOne({
          employee,

          date: {
            $gte: startOfDay(
              selectedDate
            ),

            $lte: endOfDay(
              selectedDate
            ),
          },
        });

      if (existingAttendance) {
        return res.status(409).json({
          success: false,
          message:
            "Attendance already exists for this employee on the selected date.",
        });
      }

      const checkInValue = checkIn
        ? new Date(checkIn)
        : null;

      const checkOutValue = checkOut
        ? new Date(checkOut)
        : null;

      const workMinutes =
        calculateWorkMinutes(
          checkInValue,
          checkOutValue
        );

      const selectedMethod =
        attendanceMethod ||
        method ||
        "manual";

      const attendance =
        await Attendance.create({
          employee,
          date: selectedDate,
          checkIn: checkInValue,
          checkOut: checkOutValue,
          workMinutes,
          status,

          attendanceMethod:
            selectedMethod,

          location:
            location || undefined,
        });

      const populatedAttendance =
        await populateAttendance(
          Attendance.findById(
            attendance._id
          )
        );

      return res.status(201).json({
        success: true,
        message:
          "Attendance record created successfully.",

        data: formatAttendance(
          populatedAttendance ||
            attendance
        ),
      });
    } catch (error) {
      return sendServerError(
        res,
        "Unable to create attendance record.",
        error
      );
    }
  };

/*
|--------------------------------------------------------------------------
| Update attendance
| PUT /api/attendance/:id
|--------------------------------------------------------------------------
*/

export const updateAttendance =
  async (req, res) => {
    try {
      const { id } = req.params;

      if (
        !mongoose.Types.ObjectId.isValid(
          id
        )
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Attendance record ID is invalid.",
        });
      }

      const attendance =
        await Attendance.findById(id);

      if (!attendance) {
        return res.status(404).json({
          success: false,
          message:
            "Attendance record was not found.",
        });
      }

      const editableFields = [
        "status",
        "attendanceMethod",
        "location",
      ];

      editableFields.forEach(
        (field) => {
          if (
            req.body[field] !==
            undefined
          ) {
            attendance[field] =
              req.body[field];
          }
        }
      );

      if (
        req.body.date !== undefined
      ) {
        const parsedDate =
          parseLocalDate(
            req.body.date
          );

        if (
          Number.isNaN(
            parsedDate.getTime()
          )
        ) {
          return res.status(400).json({
            success: false,
            message:
              "Attendance date is invalid.",
          });
        }

        attendance.date =
          parsedDate;
      }

      if (
        req.body.checkIn !==
        undefined
      ) {
        attendance.checkIn =
          req.body.checkIn
            ? new Date(
                req.body.checkIn
              )
            : null;
      }

      if (
        req.body.checkOut !==
        undefined
      ) {
        attendance.checkOut =
          req.body.checkOut
            ? new Date(
                req.body.checkOut
              )
            : null;
      }

      attendance.workMinutes =
        calculateWorkMinutes(
          attendance.checkIn,
          attendance.checkOut
        );

      await attendance.save();

      const populatedAttendance =
        await populateAttendance(
          Attendance.findById(
            attendance._id
          )
        );

      return res.status(200).json({
        success: true,
        message:
          "Attendance record updated successfully.",

        data: formatAttendance(
          populatedAttendance ||
            attendance
        ),
      });
    } catch (error) {
      return sendServerError(
        res,
        "Unable to update attendance record.",
        error
      );
    }
  };

/*
|--------------------------------------------------------------------------
| Delete attendance
| DELETE /api/attendance/:id
|--------------------------------------------------------------------------
*/

export const deleteAttendance =
  async (req, res) => {
    try {
      const { id } = req.params;

      if (
        !mongoose.Types.ObjectId.isValid(
          id
        )
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Attendance record ID is invalid.",
        });
      }

      const attendance =
        await Attendance.findById(id);

      if (!attendance) {
        return res.status(404).json({
          success: false,
          message:
            "Attendance record was not found.",
        });
      }

      await attendance.deleteOne();

      return res.status(200).json({
        success: true,
        message:
          "Attendance record deleted successfully.",
      });
    } catch (error) {
      return sendServerError(
        res,
        "Unable to delete attendance record.",
        error
      );
    }
  };