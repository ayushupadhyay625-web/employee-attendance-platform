import mongoose from "mongoose";

import Productivity from "../models/Productivity.js";

const getUserId = (req) =>
  req.user?._id ||
  req.user?.id ||
  req.user?.userId;

const normalizeRole = (role) =>
  String(role || "")
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_");

const isManager = (role) =>
  ["admin", "team_lead"].includes(
    normalizeRole(role)
  );

const startOfDay = (value) => {
  const date = new Date(value);
  date.setHours(0, 0, 0, 0);
  return date;
};

const endOfDay = (value) => {
  const date = new Date(value);
  date.setHours(23, 59, 59, 999);
  return date;
};

const calculateScore = ({
  tasksAssigned,
  tasksCompleted,
  hoursWorked,
  productiveHours,
}) => {
  const taskScore =
    tasksAssigned > 0
      ? Math.min(
          100,
          (tasksCompleted /
            tasksAssigned) *
            100
        )
      : 0;

  const timeScore =
    hoursWorked > 0
      ? Math.min(
          100,
          (productiveHours /
            hoursWorked) *
            100
        )
      : 0;

  return Number(
    (
      taskScore * 0.6 +
      timeScore * 0.4
    ).toFixed(2)
  );
};

const populateProductivity = (
  query
) =>
  query
    .populate(
      "employee",
      "name fullName email employeeId employeeCode department role"
    )
    .populate(
      "createdBy",
      "name fullName email role"
    );

export const getProductivity = async (
  req,
  res
) => {
  try {
    const userId = getUserId(req);
    const filter = {};

    if (!isManager(req.user?.role)) {
      filter.employee = userId;
    } else if (
      req.query.employee
    ) {
      if (
        !mongoose.Types.ObjectId.isValid(
          req.query.employee
        )
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Invalid employee ID.",
        });
      }

      filter.employee =
        req.query.employee;
    }

    if (
      req.query.from ||
      req.query.to
    ) {
      filter.date = {};

      if (req.query.from) {
        filter.date.$gte =
          startOfDay(req.query.from);
      }

      if (req.query.to) {
        filter.date.$lte =
          endOfDay(req.query.to);
      }
    }

    const records =
      await populateProductivity(
        Productivity.find(filter).sort({
          date: -1,
          createdAt: -1,
        })
      );

    return res.status(200).json({
      success: true,
      count: records.length,
      data: records,
    });
  } catch (error) {
    console.error(
      "Unable to retrieve productivity records.",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to retrieve productivity records.",
      error:
        process.env.NODE_ENV ===
        "development"
          ? error.message
          : undefined,
    });
  }
};

export const getMyProductivity =
  async (req, res) => {
    try {
      const userId = getUserId(req);

      const records =
        await populateProductivity(
          Productivity.find({
            employee: userId,
          }).sort({
            date: -1,
            createdAt: -1,
          })
        );

      return res.status(200).json({
        success: true,
        count: records.length,
        data: records,
      });
    } catch (error) {
      console.error(
        "Unable to retrieve your productivity records.",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Unable to retrieve your productivity records.",
      });
    }
  };

export const createProductivity =
  async (req, res) => {
    try {
      const loggedInUserId =
        getUserId(req);

      const employeeId =
        isManager(req.user?.role) &&
        req.body.employee
          ? req.body.employee
          : loggedInUserId;

      const {
        date = new Date(),
        tasksAssigned = 0,
        tasksCompleted = 0,
        hoursWorked = 0,
        productiveHours = 0,
        projectName = "",
        notes = "",
      } = req.body;

      if (
        Number(tasksCompleted) >
        Number(tasksAssigned)
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Completed tasks cannot exceed assigned tasks.",
        });
      }

      if (
        Number(productiveHours) >
        Number(hoursWorked)
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Productive hours cannot exceed total hours worked.",
        });
      }

      const selectedDate =
        new Date(date);

      const existingRecord =
        await Productivity.findOne({
          employee: employeeId,
          date: {
            $gte:
              startOfDay(selectedDate),
            $lte:
              endOfDay(selectedDate),
          },
        });

      if (existingRecord) {
        return res.status(409).json({
          success: false,
          message:
            "A productivity record already exists for this date.",
        });
      }

      const productivityScore =
        calculateScore({
          tasksAssigned:
            Number(tasksAssigned),
          tasksCompleted:
            Number(tasksCompleted),
          hoursWorked:
            Number(hoursWorked),
          productiveHours:
            Number(productiveHours),
        });

      const record =
        await Productivity.create({
          employee: employeeId,
          date: selectedDate,
          tasksAssigned:
            Number(tasksAssigned),
          tasksCompleted:
            Number(tasksCompleted),
          hoursWorked:
            Number(hoursWorked),
          productiveHours:
            Number(productiveHours),
          projectName,
          notes,
          productivityScore,
          createdBy:
            loggedInUserId,
        });

      const populatedRecord =
        await populateProductivity(
          Productivity.findById(
            record._id
          )
        );

      return res.status(201).json({
        success: true,
        message:
          "Productivity record created successfully.",
        data: populatedRecord,
      });
    } catch (error) {
      console.error(
        "Unable to create productivity record.",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Unable to create productivity record.",
        error:
          process.env.NODE_ENV ===
          "development"
            ? error.message
            : undefined,
      });
    }
  };

export const updateProductivity =
  async (req, res) => {
    try {
      const userId = getUserId(req);

      const record =
        await Productivity.findById(
          req.params.id
        );

      if (!record) {
        return res.status(404).json({
          success: false,
          message:
            "Productivity record was not found.",
        });
      }

      const isOwner =
        String(record.employee) ===
        String(userId);

      if (
        !isOwner &&
        !isManager(req.user?.role)
      ) {
        return res.status(403).json({
          success: false,
          message:
            "You cannot update this productivity record.",
        });
      }

      const fields = [
        "date",
        "tasksAssigned",
        "tasksCompleted",
        "hoursWorked",
        "productiveHours",
        "projectName",
        "notes",
      ];

      fields.forEach((field) => {
        if (
          req.body[field] !==
          undefined
        ) {
          record[field] =
            req.body[field];
        }
      });

      if (
        Number(record.tasksCompleted) >
        Number(record.tasksAssigned)
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Completed tasks cannot exceed assigned tasks.",
        });
      }

      if (
        Number(record.productiveHours) >
        Number(record.hoursWorked)
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Productive hours cannot exceed total hours worked.",
        });
      }

      record.productivityScore =
        calculateScore({
          tasksAssigned:
            Number(
              record.tasksAssigned
            ),
          tasksCompleted:
            Number(
              record.tasksCompleted
            ),
          hoursWorked:
            Number(record.hoursWorked),
          productiveHours:
            Number(
              record.productiveHours
            ),
        });

      await record.save();

      return res.status(200).json({
        success: true,
        message:
          "Productivity record updated successfully.",
        data: record,
      });
    } catch (error) {
      console.error(
        "Unable to update productivity record.",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Unable to update productivity record.",
      });
    }
  };

export const deleteProductivity =
  async (req, res) => {
    try {
      const record =
        await Productivity.findById(
          req.params.id
        );

      if (!record) {
        return res.status(404).json({
          success: false,
          message:
            "Productivity record was not found.",
        });
      }

      await record.deleteOne();

      return res.status(200).json({
        success: true,
        message:
          "Productivity record deleted successfully.",
      });
    } catch (error) {
      console.error(
        "Unable to delete productivity record.",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Unable to delete productivity record.",
      });
    }
  };