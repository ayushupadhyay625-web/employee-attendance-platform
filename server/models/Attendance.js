import mongoose from "mongoose";

const attendanceSchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    date: {
      type: Date,
      required: true,
      default: Date.now,
      index: true,
    },

    checkIn: {
      type: Date,
      default: null,
    },

    checkOut: {
      type: Date,
      default: null,
    },

    workMinutes: {
      type: Number,
      default: 0,
      min: 0,
    },

    status: {
      type: String,
      enum: [
        "present",
        "late",
        "half-day",
        "absent",
      ],
      default: "present",
    },

    attendanceMethod: {
      type: String,
      enum: [
        "manual",
        "gps",
        "qr",
        "login",
      ],
      default: "manual",
    },

    location: {
      latitude: {
        type: Number,
      },

      longitude: {
        type: Number,
      },

      address: {
        type: String,
        trim: true,
      },
    },
  },
  {
    timestamps: true,
  }
);

attendanceSchema.index({
  employee: 1,
  date: -1,
});

const Attendance = mongoose.model(
  "Attendance",
  attendanceSchema
);

export default Attendance;