import jwt from "jsonwebtoken";
import User from "../models/User.js";

/*
|--------------------------------------------------------------------------
| Protect private routes
|--------------------------------------------------------------------------
*/

export const protect = async (req, res, next) => {
  try {
    let token;

    const authorizationHeader =
      req.headers.authorization;

    if (
      authorizationHeader &&
      authorizationHeader.startsWith("Bearer ")
    ) {
      token = authorizationHeader.split(" ")[1];
    }

    // Optional cookie support
    if (!token && req.cookies?.token) {
      token = req.cookies.token;
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message:
          "Authentication required. Please log in.",
      });
    }

    if (!process.env.JWT_SECRET) {
      console.error(
        "JWT_SECRET is missing from the .env file."
      );

      return res.status(500).json({
        success: false,
        message:
          "Server authentication configuration is missing.",
      });
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    const userId =
      decoded.id ||
      decoded.userId ||
      decoded._id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Invalid authentication token.",
      });
    }

    const user = await User.findById(
      userId
    ).select("-password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message:
          "The user associated with this token no longer exists.",
      });
    }

    if (
      user.status === "inactive" ||
      user.isActive === false
    ) {
      return res.status(403).json({
        success: false,
        message:
          "Your account is inactive. Contact the administrator.",
      });
    }

    req.user = user;

    next();
  } catch (error) {
    console.error(
      "Authentication middleware error:",
      error
    );

    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        success: false,
        message:
          "Your session has expired. Please log in again.",
      });
    }

    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({
        success: false,
        message: "Invalid authentication token.",
      });
    }

    return res.status(401).json({
      success: false,
      message:
        "Authentication failed. Please log in again.",
    });
  }
};

/*
|--------------------------------------------------------------------------
| Normalize roles
|--------------------------------------------------------------------------
*/

const normalizeRole = (role = "") => {
  return String(role)
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_");
};

/*
|--------------------------------------------------------------------------
| Role authorization
|--------------------------------------------------------------------------
*/

export const authorize = (...allowedRoles) => {
  const normalizedAllowedRoles =
    allowedRoles.map(normalizeRole);

  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const userRole = normalizeRole(
      req.user.role
    );

    if (
      !normalizedAllowedRoles.includes(
        userRole
      )
    ) {
      return res.status(403).json({
        success: false,
        message:
          "You are not authorized to access this resource.",
      });
    }

    next();
  };
};

/*
|--------------------------------------------------------------------------
| Alias for routes that import authorizeRoles
|--------------------------------------------------------------------------
*/

export const authorizeRoles = (
  ...allowedRoles
) => {
  return authorize(...allowedRoles);
};