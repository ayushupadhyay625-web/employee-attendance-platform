import asyncHandler from "express-async-handler";
import QRCode from "../models/QRCode.js";
import Attendance from "../models/Attendance.js";
import { v4 as uuidv4 } from "uuid";
import QRCodeGenerator from "qrcode";

const getTodayDateRange = () => {
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const endOfDay = new Date();
  endOfDay.setHours(23, 59, 59, 999);

  return {
    startOfDay,
    endOfDay,
  };
};

export const generateQRCode = asyncHandler(
  async (req, res) => {
    await QRCode.updateMany(
      { isActive: true },
      { isActive: false }
    );

    const token = uuidv4();

    const expiresAt = new Date(
      Date.now() + 5 * 60 * 1000
    );

    const qrRecord = await QRCode.create({
      token,
      expiresAt,
      createdBy: req.user?._id,
      isActive: true,
    });

    const qrData = JSON.stringify({
      token: qrRecord.token,
      type: "attendance",
    });

    const qrImage =
      await QRCodeGenerator.toDataURL(qrData);

    res.status(201).json({
      success: true,
      message:
        "QR code generated successfully.",
      data: {
        id: qrRecord._id,
        token: qrRecord.token,
        qrImage,
        expiresAt:
          qrRecord.expiresAt,
      },
    });
  }
);

export const getCurrentQRCode = asyncHandler(
  async (req, res) => {
    const qrRecord = await QRCode.findOne({
      isActive: true,
      expiresAt: {
        $gt: new Date(),
      },
    }).sort({
      createdAt: -1,
    });

    if (!qrRecord) {
      return res.status(404).json({
        success: false,
        message:
          "No active QR code found.",
      });
    }

    const qrData = JSON.stringify({
      token: qrRecord.token,
      type: "attendance",
    });

    const qrImage =
      await QRCodeGenerator.toDataURL(qrData);

    res.status(200).json({
      success: true,
      data: {
        id: qrRecord._id,
        token: qrRecord.token,
        qrImage,
        expiresAt:
          qrRecord.expiresAt,
      },
    });
  }
);

export const scanQRCode = asyncHandler(
  async (req, res) => {
    const { token } = req.body;

    if (!token) {
      res.status(400);
      throw new Error(
        "QR token is required."
      );
    }

    const qrRecord =
      await QRCode.findOne({
        token,
        isActive: true,
      });

    if (!qrRecord) {
      res.status(400);
      throw new Error(
        "Invalid QR code."
      );
    }

    if (
      new Date() >
      new Date(qrRecord.expiresAt)
    ) {
      qrRecord.isActive = false;
      await qrRecord.save();

      res.status(400);
      throw new Error(
        "QR code has expired."
      );
    }

    const { startOfDay, endOfDay } =
      getTodayDateRange();

    const existingAttendance =
      await Attendance.findOne({
        employee: req.user._id,
        date: {
          $gte: startOfDay,
          $lte: endOfDay,
        },
      });

    if (existingAttendance) {
      res.status(400);
      throw new Error(
        "Attendance is already marked for today."
      );
    }

    const now = new Date();

    const attendance =
      await Attendance.create({
        employee: req.user._id,
        date: now,
        checkIn: now,
        status: "present",
        attendanceMethod: "qr",
      });

    res.status(201).json({
      success: true,
      message:
        "Attendance marked successfully.",
      data: attendance,
    });
  }
);