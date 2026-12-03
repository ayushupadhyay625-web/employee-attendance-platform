import jwt from "jsonwebtoken";
import QRCode from "qrcode";

import Attendance from "../models/Attendance.js";
import User from "../models/User.js";

const startOfToday = () => {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  return date;
};

const endOfToday = () => {
  const date = new Date();
  date.setHours(23, 59, 59, 999);
  return date;
};

const getUserId = (req) =>
  req.user?._id ||
  req.user?.id ||
  req.user?.userId ||
  null;

const calculateWorkHours = (
  checkIn,
  checkOut
) => {
  if (!checkIn || !checkOut) {
    return 0;
  }

  const difference =
    new Date(checkOut).getTime() -
    new Date(checkIn).getTime();

  if (difference <= 0) {
    return 0;
  }

  return Number(
    (
      difference /
      (1000 * 60 * 60)
    ).toFixed(2)
  );
};

export const generateAttendanceQR = async (
  req,
  res
) => {
  try {
    const {
      expiresInMinutes = 5,
      locationName = "",
      latitude = null,
      longitude = null,
    } = req.body;

    const minutes = Math.min(
      Math.max(
        Number(expiresInMinutes) || 5,
        1
      ),
      30
    );

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({
        success: false,
        message:
          "JWT_SECRET is missing from the server environment.",
      });
    }

    const token = jwt.sign(
      {
        type: "qr_attendance",
        generatedBy: getUserId(req),
        locationName,
        latitude,
        longitude,
        generatedAt:
          new Date().toISOString(),
      },
      process.env.JWT_SECRET,
      {
        expiresIn: `${minutes}m`,
      }
    );

    const qrContent = JSON.stringify({
      type: "qr_attendance",
      token,
    });

    const qrCode =
      await QRCode.toDataURL(
        qrContent,
        {
          width: 420,
          margin: 2,
          errorCorrectionLevel: "H",
        }
      );

    return res.status(200).json({
      success: true,
      message:
        "QR code generated successfully.",
      data: {
        token,
        qrCode,
        expiresInMinutes: minutes,
        expiresAt: new Date(
          Date.now() +
            minutes * 60 * 1000
        ).toISOString(),
      },
    });
  } catch (error) {
    console.error(
      "Generate QR error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to generate QR code.",
      error:
        process.env.NODE_ENV ===
        "development"
          ? error.message
          : undefined,
    });
  }
};

export const scanAttendanceQR = async (
  req,
  res
) => {
  try {
    const {
      token,
      latitude = null,
      longitude = null,
      address = "",
    } = req.body;

    if (!token) {
      return res.status(400).json({
        success: false,
        message: "QR token is required.",
      });
    }

    let decoded;

    try {
      decoded = jwt.verify(
        token,
        process.env.JWT_SECRET
      );
    } catch (error) {
      return res.status(401).json({
        success: false,
        message:
          error.name ===
          "TokenExpiredError"
            ? "The QR code has expired."
            : "The QR code is invalid.",
      });
    }

    if (
      decoded.type !==
      "qr_attendance"
    ) {
      return res.status(400).json({
        success: false,
        message:
          "This QR code is not valid for attendance.",
      });
    }

    const userId = getUserId(req);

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
          "Employee was not found.",
      });
    }

    const attendanceQuery = {
      employee: userId,
      date: {
        $gte: startOfToday(),
        $lte: endOfToday(),
      },
    };

    let attendance =
      await Attendance.findOne(
        attendanceQuery
      );

    if (!attendance) {
      attendance =
        await Attendance.create({
          employee: userId,
          date: new Date(),
          checkIn: new Date(),
          status: "present",
          method: "qr",
          location: {
            latitude,
            longitude,
            address:
              address ||
              decoded.locationName ||
              "",
          },
        });

      return res.status(201).json({
        success: true,
        message:
          "QR check-in completed successfully.",
        data: {
          action: "check-in",
          attendance,
        },
      });
    }

    if (attendance.checkOut) {
      return res.status(409).json({
        success: false,
        message:
          "You have already checked out today.",
      });
    }

    const checkOut = new Date();

    attendance.checkOut = checkOut;
    attendance.workHours =
      calculateWorkHours(
        attendance.checkIn,
        checkOut
      );

    attendance.method =
      attendance.method || "qr";

    await attendance.save();

    return res.status(200).json({
      success: true,
      message:
        "QR check-out completed successfully.",
      data: {
        action: "check-out",
        attendance,
        totalHours:
          attendance.workHours,
      },
    });
  } catch (error) {
    console.error(
      "Scan QR error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to process QR attendance.",
      error:
        process.env.NODE_ENV ===
        "development"
          ? error.message
          : undefined,
    });
  }
};

export const getQRAttendanceStatus =
  async (req, res) => {
    try {
      const userId = getUserId(req);

      if (!userId) {
        return res.status(401).json({
          success: false,
          message:
            "Authenticated user was not found.",
        });
      }

      const attendance =
        await Attendance.findOne({
          employee: userId,
          date: {
            $gte: startOfToday(),
            $lte: endOfToday(),
          },
        }).sort({
          createdAt: -1,
        });

      if (!attendance) {
        return res.status(200).json({
          success: true,
          data: {
            status:
              "not-checked-in",
            attendance: null,
          },
        });
      }

      return res.status(200).json({
        success: true,
        data: {
          status:
            attendance.checkOut
              ? "checked-out"
              : "checked-in",
          attendance,
        },
      });
    } catch (error) {
      console.error(
        "QR status error:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Unable to retrieve QR attendance status.",
      });
    }
  };