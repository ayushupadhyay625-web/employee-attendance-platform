import mongoose from "mongoose";

const productivitySchema =
  new mongoose.Schema(
    {
      employee: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        index: true,
      },

      date: {
        type: Date,
        default: Date.now,
        required: true,
        index: true,
      },

      tasksAssigned: {
        type: Number,
        min: 0,
        default: 0,
      },

      tasksCompleted: {
        type: Number,
        min: 0,
        default: 0,
      },

      hoursWorked: {
        type: Number,
        min: 0,
        default: 0,
      },

      productiveHours: {
        type: Number,
        min: 0,
        default: 0,
      },

      projectName: {
        type: String,
        trim: true,
        default: "",
      },

      notes: {
        type: String,
        trim: true,
        default: "",
      },

      productivityScore: {
        type: Number,
        min: 0,
        max: 100,
        default: 0,
      },

      createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null,
      },
    },
    {
      timestamps: true,
    }
  );

productivitySchema.index(
  {
    employee: 1,
    date: 1,
  },
  {
    unique: true,
  }
);

const Productivity = mongoose.model(
  "Productivity",
  productivitySchema
);

export default Productivity;