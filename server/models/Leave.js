import mongoose from "mongoose";

const LEAVE_TYPES = [
  "casual",
  "sick",
  "earned",
  "unpaid",
  "maternity",
  "paternity",
  "other",
];

const LEAVE_STATUSES = [
  "pending",
  "approved",
  "rejected",
  "cancelled",
];

const normalizeDate = (value) => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  date.setHours(0, 0, 0, 0);

  return date;
};

const calculateTotalDays = (
  startDate,
  endDate,
) => {
  const start =
    normalizeDate(startDate);

  const end =
    normalizeDate(endDate);

  if (!start || !end) {
    return 0;
  }

  const millisecondsPerDay =
    1000 * 60 * 60 * 24;

  return (
    Math.floor(
      (end.getTime() -
        start.getTime()) /
        millisecondsPerDay,
    ) + 1
  );
};

const leaveSchema =
  new mongoose.Schema(
    {
      employee: {
        type:
          mongoose.Schema.Types
            .ObjectId,

        ref: "User",

        required: [
          true,
          "Employee is required",
        ],

        index: true,
      },

      leaveType: {
        type: String,

        enum: {
          values: LEAVE_TYPES,

          message:
            "{VALUE} is not a valid leave type",
        },

        default: "casual",

        required: [
          true,
          "Leave type is required",
        ],

        trim: true,
        lowercase: true,
      },

      startDate: {
        type: Date,

        required: [
          true,
          "Start date is required",
        ],

        index: true,
      },

      endDate: {
        type: Date,

        required: [
          true,
          "End date is required",
        ],

        index: true,
      },

      totalDays: {
        type: Number,

        min: [
          1,
          "Total leave days must be at least 1",
        ],

        required: [
          true,
          "Total leave days are required",
        ],
      },

      reason: {
        type: String,

        required: [
          true,
          "Leave reason is required",
        ],

        trim: true,

        minlength: [
          5,
          "Leave reason must contain at least 5 characters",
        ],

        maxlength: [
          1000,
          "Leave reason cannot exceed 1000 characters",
        ],
      },

      status: {
        type: String,

        enum: {
          values: LEAVE_STATUSES,

          message:
            "{VALUE} is not a valid leave status",
        },

        default: "pending",

        index: true,
        lowercase: true,
      },

      reviewedBy: {
        type:
          mongoose.Schema.Types
            .ObjectId,

        ref: "User",

        default: null,
      },

      reviewedAt: {
        type: Date,

        default: null,
      },

      reviewComment: {
        type: String,

        trim: true,

        maxlength: [
          1000,
          "Review comment cannot exceed 1000 characters",
        ],

        default: "",
      },

      cancelledAt: {
        type: Date,

        default: null,
      },

      cancellationReason: {
        type: String,

        trim: true,

        maxlength: [
          1000,
          "Cancellation reason cannot exceed 1000 characters",
        ],

        default: "",
      },
    },
    {
      timestamps: true,

      toJSON: {
        virtuals: true,
      },

      toObject: {
        virtuals: true,
      },
    },
  );

/*
|--------------------------------------------------------------------------
| Compound indexes
|--------------------------------------------------------------------------
*/

leaveSchema.index({
  employee: 1,
  startDate: -1,
});

leaveSchema.index({
  employee: 1,
  status: 1,
  startDate: -1,
});

leaveSchema.index({
  status: 1,
  createdAt: -1,
});

leaveSchema.index({
  leaveType: 1,
  status: 1,
});

leaveSchema.index({
  startDate: 1,
  endDate: 1,
});

/*
|--------------------------------------------------------------------------
| Virtual fields
|--------------------------------------------------------------------------
*/

leaveSchema.virtual(
  "isPending",
).get(function () {
  return this.status === "pending";
});

leaveSchema.virtual(
  "isApproved",
).get(function () {
  return this.status === "approved";
});

leaveSchema.virtual(
  "isRejected",
).get(function () {
  return this.status === "rejected";
});

leaveSchema.virtual(
  "isCancelled",
).get(function () {
  return this.status === "cancelled";
});

/*
|--------------------------------------------------------------------------
| Validation and automatic calculations
|--------------------------------------------------------------------------
*/

leaveSchema.pre(
  "validate",
  function () {
    if (
      this.startDate &&
      this.endDate
    ) {
      const start =
        normalizeDate(
          this.startDate,
        );

      const end =
        normalizeDate(
          this.endDate,
        );

      if (!start || !end) {
        this.invalidate(
          "startDate",
          "Please provide valid leave dates",
        );

        return;
      }

      if (
        end.getTime() <
        start.getTime()
      ) {
        this.invalidate(
          "endDate",
          "End date cannot be earlier than start date",
        );

        return;
      }

      this.startDate = start;
      this.endDate = end;

      this.totalDays =
        calculateTotalDays(
          start,
          end,
        );
    }

    if (
      this.status === "approved" ||
      this.status === "rejected"
    ) {
      if (!this.reviewedBy) {
        this.invalidate(
          "reviewedBy",
          "Reviewer is required when approving or rejecting leave",
        );
      }

      if (!this.reviewedAt) {
        this.reviewedAt =
          new Date();
      }
    }

    if (
      this.status === "rejected"
    ) {
      if (
        !this.reviewComment ||
        this.reviewComment.trim()
          .length < 3
      ) {
        this.invalidate(
          "reviewComment",
          "A rejection reason is required",
        );
      }
    }

    if (
      this.status === "cancelled" &&
      !this.cancelledAt
    ) {
      this.cancelledAt =
        new Date();
    }
  },
);

/*
|--------------------------------------------------------------------------
| Static helpers
|--------------------------------------------------------------------------
*/

leaveSchema.statics.leaveTypes =
  LEAVE_TYPES;

leaveSchema.statics.leaveStatuses =
  LEAVE_STATUSES;

leaveSchema.statics.calculateTotalDays =
  calculateTotalDays;

const Leave =
  mongoose.models.Leave ||
  mongoose.model(
    "Leave",
    leaveSchema,
  );

export {
  LEAVE_STATUSES,
  LEAVE_TYPES,
  calculateTotalDays,
};

export default Leave;