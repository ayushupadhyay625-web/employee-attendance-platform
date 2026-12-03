import mongoose from "mongoose";

const productivitySchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    date: {
      type: Date,
      required: true,
      default: Date.now,
    },

    tasksAssigned: {
      type: Number,
      default: 0,
    },

    tasksCompleted: {
      type: Number,
      default: 0,
    },

    projectName: {
      type: String,
      trim: true,
    },

    hoursWorked: {
      type: Number,
      default: 0,
    },

    productivityScore: {
      type: Number,
      default: 0,
    },

    remarks: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

const Productivity = mongoose.model("Productivity", productivitySchema);

export default Productivity;