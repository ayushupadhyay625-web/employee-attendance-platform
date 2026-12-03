import asyncHandler from "express-async-handler";
import mongoose from "mongoose";

import User from "../models/User.js";

const allowedRoles = [
  "admin",
  "teamLead",
  "employee",
];

const escapeRegex = (value = "") =>
  String(value).replace(
    /[.*+?^${}()|[\]\\]/g,
    "\\$&"
  );

const parseBoolean = (value) => {
  if (
    value === true ||
    value === "true"
  ) {
    return true;
  }

  if (
    value === false ||
    value === "false"
  ) {
    return false;
  }

  return null;
};

/*
|--------------------------------------------------------------------------
| GET /api/employees
|--------------------------------------------------------------------------
*/

export const getEmployees = asyncHandler(
  async (req, res) => {
    const {
      search = "",
      department = "",
      role = "",
      isActive = "",
      page = "1",
      limit = "25",
      sortBy = "createdAt",
      sortOrder = "desc",
    } = req.query;

    const filter = {};

    const searchText =
      String(search).trim();

    if (searchText) {
      const safeSearch =
        escapeRegex(searchText);

      filter.$or = [
        {
          name: {
            $regex: safeSearch,
            $options: "i",
          },
        },
        {
          email: {
            $regex: safeSearch,
            $options: "i",
          },
        },
        {
          employeeId: {
            $regex: safeSearch,
            $options: "i",
          },
        },
        {
          department: {
            $regex: safeSearch,
            $options: "i",
          },
        },
        {
          designation: {
            $regex: safeSearch,
            $options: "i",
          },
        },
      ];
    }

    if (department) {
      filter.department = {
        $regex: `^${escapeRegex(
          String(department).trim()
        )}$`,
        $options: "i",
      };
    }

    if (
      role &&
      allowedRoles.includes(
        String(role)
      )
    ) {
      filter.role = String(role);
    }

    const parsedActiveStatus =
      parseBoolean(isActive);

    if (parsedActiveStatus !== null) {
      filter.isActive =
        parsedActiveStatus;
    }

    const parsedPage = Math.max(
      Number.parseInt(
        String(page),
        10
      ) || 1,
      1
    );

    const parsedLimit = Math.min(
      Math.max(
        Number.parseInt(
          String(limit),
          10
        ) || 25,
        1
      ),
      100
    );

    const allowedSortFields = [
      "createdAt",
      "name",
      "email",
      "employeeId",
      "department",
      "designation",
      "role",
      "isActive",
    ];

    const selectedSortField =
      allowedSortFields.includes(
        String(sortBy)
      )
        ? String(sortBy)
        : "createdAt";

    const selectedSortOrder =
      String(sortOrder).toLowerCase() ===
      "asc"
        ? 1
        : -1;

    const skip =
      (parsedPage - 1) *
      parsedLimit;

    const [employees, total] =
      await Promise.all([
        User.find(filter)
          .select("-password")
          .sort({
            [selectedSortField]:
              selectedSortOrder,
          })
          .skip(skip)
          .limit(parsedLimit)
          .lean(),

        User.countDocuments(filter),
      ]);

    const pages = Math.max(
      1,
      Math.ceil(
        total / parsedLimit
      )
    );

    res.status(200).json({
      success: true,
      count: employees.length,
      employees,
      data: employees,

      pagination: {
        page: parsedPage,
        limit: parsedLimit,
        total,
        pages,
        hasNextPage:
          parsedPage < pages,
        hasPreviousPage:
          parsedPage > 1,
      },
    });
  }
);

/*
|--------------------------------------------------------------------------
| GET /api/employees/options
|--------------------------------------------------------------------------
*/

export const getEmployeeOptions =
  asyncHandler(async (req, res) => {
    const departments =
      await User.distinct(
        "department",
        {
          department: {
            $nin: [
              null,
              "",
            ],
          },
        }
      );

    const cleanedDepartments =
      departments
        .map((item) =>
          String(item).trim()
        )
        .filter(Boolean)
        .sort((first, second) =>
          first.localeCompare(second)
        );

    res.status(200).json({
      success: true,

      data: {
        departments:
          cleanedDepartments,

        roles: allowedRoles,
      },
    });
  });

/*
|--------------------------------------------------------------------------
| GET /api/employees/:id
|--------------------------------------------------------------------------
*/

export const getEmployeeById =
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    if (
      !mongoose.Types.ObjectId.isValid(
        id
      )
    ) {
      res.status(400);
      throw new Error(
        "Invalid employee ID"
      );
    }

    const employee =
      await User.findById(id)
        .select("-password")
        .lean();

    if (!employee) {
      res.status(404);
      throw new Error(
        "Employee not found"
      );
    }

    res.status(200).json({
      success: true,
      employee,
      data: employee,
    });
  });

/*
|--------------------------------------------------------------------------
| POST /api/employees
|--------------------------------------------------------------------------
*/

export const createEmployee =
  asyncHandler(async (req, res) => {
    const {
      name,
      email,
      password,
      role = "employee",
      employeeId,
      department = "",
      designation = "",
      isActive = true,
    } = req.body;

    if (
      !name ||
      !email ||
      !password ||
      !employeeId
    ) {
      res.status(400);

      throw new Error(
        "Name, email, password, and employee ID are required"
      );
    }

    if (
      !allowedRoles.includes(role)
    ) {
      res.status(400);

      throw new Error(
        "Role must be admin, teamLead, or employee"
      );
    }

    if (
      String(password).length < 6
    ) {
      res.status(400);

      throw new Error(
        "Password must contain at least 6 characters"
      );
    }

    const normalizedEmail =
      String(email)
        .trim()
        .toLowerCase();

    const normalizedEmployeeId =
      String(employeeId).trim();

    const existingEmployee =
      await User.findOne({
        $or: [
          {
            email:
              normalizedEmail,
          },
          {
            employeeId:
              normalizedEmployeeId,
          },
        ],
      });

    if (existingEmployee) {
      res.status(409);

      if (
        existingEmployee.email ===
        normalizedEmail
      ) {
        throw new Error(
          "A user with this email already exists"
        );
      }

      throw new Error(
        "Employee ID already exists"
      );
    }

    const employee =
      await User.create({
        name: String(name).trim(),
        email: normalizedEmail,
        password:
          String(password),
        role,
        employeeId:
          normalizedEmployeeId,
        department: String(
          department
        ).trim(),
        designation: String(
          designation
        ).trim(),
        isActive:
          typeof isActive ===
          "boolean"
            ? isActive
            : true,
      });

    res.status(201).json({
      success: true,
      message:
        "Employee created successfully",

      employee: {
        _id: employee._id,
        id: employee._id,
        name: employee.name,
        email: employee.email,
        role: employee.role,
        employeeId:
          employee.employeeId,
        department:
          employee.department,
        designation:
          employee.designation,
        isActive:
          employee.isActive,
        createdAt:
          employee.createdAt,
        updatedAt:
          employee.updatedAt,
      },
    });
  });

/*
|--------------------------------------------------------------------------
| PUT /api/employees/:id
|--------------------------------------------------------------------------
*/

export const updateEmployee =
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    if (
      !mongoose.Types.ObjectId.isValid(
        id
      )
    ) {
      res.status(400);
      throw new Error(
        "Invalid employee ID"
      );
    }

    const employee =
      await User.findById(id);

    if (!employee) {
      res.status(404);
      throw new Error(
        "Employee not found"
      );
    }

    const {
      name,
      email,
      password,
      role,
      employeeId,
      department,
      designation,
      isActive,
    } = req.body;

    if (
      role !== undefined &&
      !allowedRoles.includes(role)
    ) {
      res.status(400);

      throw new Error(
        "Role must be admin, teamLead, or employee"
      );
    }

    if (email !== undefined) {
      const normalizedEmail =
        String(email)
          .trim()
          .toLowerCase();

      if (
        normalizedEmail !==
        employee.email
      ) {
        const emailExists =
          await User.findOne({
            email: normalizedEmail,

            _id: {
              $ne: employee._id,
            },
          });

        if (emailExists) {
          res.status(409);

          throw new Error(
            "A user with this email already exists"
          );
        }
      }

      employee.email =
        normalizedEmail;
    }

    if (
      employeeId !== undefined
    ) {
      const normalizedEmployeeId =
        String(employeeId).trim();

      if (
        normalizedEmployeeId !==
        employee.employeeId
      ) {
        const employeeIdExists =
          await User.findOne({
            employeeId:
              normalizedEmployeeId,

            _id: {
              $ne: employee._id,
            },
          });

        if (employeeIdExists) {
          res.status(409);

          throw new Error(
            "Employee ID already exists"
          );
        }
      }

      employee.employeeId =
        normalizedEmployeeId;
    }

    if (name !== undefined) {
      employee.name =
        String(name).trim();
    }

    if (role !== undefined) {
      employee.role = role;
    }

    if (
      department !== undefined
    ) {
      employee.department =
        String(department).trim();
    }

    if (
      designation !== undefined
    ) {
      employee.designation =
        String(designation).trim();
    }

    if (
      typeof isActive ===
      "boolean"
    ) {
      employee.isActive =
        isActive;
    }

    if (
      password &&
      String(password).trim()
    ) {
      if (
        String(password).length < 6
      ) {
        res.status(400);

        throw new Error(
          "Password must contain at least 6 characters"
        );
      }

      employee.password =
        String(password);
    }

    const updatedEmployee =
      await employee.save();

    res.status(200).json({
      success: true,
      message:
        "Employee updated successfully",

      employee: {
        _id:
          updatedEmployee._id,
        id:
          updatedEmployee._id,
        name:
          updatedEmployee.name,
        email:
          updatedEmployee.email,
        role:
          updatedEmployee.role,
        employeeId:
          updatedEmployee.employeeId,
        department:
          updatedEmployee.department,
        designation:
          updatedEmployee.designation,
        isActive:
          updatedEmployee.isActive,
        createdAt:
          updatedEmployee.createdAt,
        updatedAt:
          updatedEmployee.updatedAt,
      },
    });
  });

/*
|--------------------------------------------------------------------------
| PATCH /api/employees/:id/status
|--------------------------------------------------------------------------
*/

export const updateEmployeeStatus =
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { isActive } = req.body;

    if (
      !mongoose.Types.ObjectId.isValid(
        id
      )
    ) {
      res.status(400);
      throw new Error(
        "Invalid employee ID"
      );
    }

    if (
      typeof isActive !==
      "boolean"
    ) {
      res.status(400);

      throw new Error(
        "isActive must be true or false"
      );
    }

    const employee =
      await User.findById(id);

    if (!employee) {
      res.status(404);
      throw new Error(
        "Employee not found"
      );
    }

    const authenticatedUserId =
      req.user?._id ||
      req.user?.id;

    if (
      authenticatedUserId &&
      employee._id.toString() ===
        authenticatedUserId.toString() &&
      isActive === false
    ) {
      res.status(400);

      throw new Error(
        "You cannot deactivate your own account"
      );
    }

    employee.isActive =
      isActive;

    await employee.save();

    res.status(200).json({
      success: true,

      message: isActive
        ? "Employee activated successfully"
        : "Employee deactivated successfully",

      employee: {
        _id: employee._id,
        id: employee._id,
        name: employee.name,
        email: employee.email,
        role: employee.role,
        employeeId:
          employee.employeeId,
        department:
          employee.department,
        designation:
          employee.designation,
        isActive:
          employee.isActive,
      },
    });
  });

/*
|--------------------------------------------------------------------------
| DELETE /api/employees/:id
|--------------------------------------------------------------------------
*/

export const deleteEmployee =
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    if (
      !mongoose.Types.ObjectId.isValid(
        id
      )
    ) {
      res.status(400);
      throw new Error(
        "Invalid employee ID"
      );
    }

    const employee =
      await User.findById(id);

    if (!employee) {
      res.status(404);
      throw new Error(
        "Employee not found"
      );
    }

    const authenticatedUserId =
      req.user?._id ||
      req.user?.id;

    if (
      authenticatedUserId &&
      employee._id.toString() ===
        authenticatedUserId.toString()
    ) {
      res.status(400);

      throw new Error(
        "You cannot delete your own account"
      );
    }

    await employee.deleteOne();

    res.status(200).json({
      success: true,
      message:
        "Employee deleted successfully",
    });
  });