import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import morgan from "morgan";

dotenv.config();

import qrRoutes from "./routes/qrRoutes.js";
import connectDB from "./config/db.js";

import attendanceRoutes from "./routes/attendanceRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import employeeRoutes from "./routes/employeeRoutes.js";
import leaveRoutes from "./routes/leaveRoutes.js";
import productivityRoutes from "./routes/productivityRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";

const app = express();

/*
|--------------------------------------------------------------------------
| Database connection
|--------------------------------------------------------------------------
*/

connectDB();

/*
|--------------------------------------------------------------------------
| Middleware
|--------------------------------------------------------------------------
*/

const allowedOrigins = [
  process.env.CLIENT_URL,

  // Local development
  "https://workforce360-frontend-6ugb.onrender.com",
  "http://localhost:5173",
  "http://localhost:5174",
  "http://localhost:5175",
  "http://localhost:5176",
  "http://localhost:5177",
].filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      // Allow requests without an Origin header
      // such as Postman/server-to-server requests.
      if (!origin) {
        return callback(null, true);
      }

      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(
        new Error(
          `CORS blocked request from: ${origin}`,
        ),
      );
    },

    credentials: true,

    methods: [
      "GET",
      "POST",
      "PUT",
      "PATCH",
      "DELETE",
      "OPTIONS",
    ],

    allowedHeaders: [
      "Content-Type",
      "Authorization",
    ],
  }),
);

/*
|--------------------------------------------------------------------------
| Body Parsers
|--------------------------------------------------------------------------
*/

app.use(
  express.json({
    limit: "10mb",
  }),
);

app.use(
  express.urlencoded({
    extended: true,
    limit: "10mb",
  }),
);

/*
|--------------------------------------------------------------------------
| Logging
|--------------------------------------------------------------------------
*/

if (process.env.NODE_ENV !== "test") {
  app.use(morgan("dev"));
}

/*
|--------------------------------------------------------------------------
| QR Routes
|--------------------------------------------------------------------------
*/

app.use("/api/qr", qrRoutes);

/*
|--------------------------------------------------------------------------
| Health-check routes
|--------------------------------------------------------------------------
*/

app.get("/", (_req, res) => {
  return res.status(200).json({
    success: true,
    message:
      "Employee Attendance and Productivity API is running.",
  });
});

app.get("/api/health", (_req, res) => {
  return res.status(200).json({
    success: true,
    message: "Server is healthy.",
    environment:
      process.env.NODE_ENV ||
      "development",
    timestamp: new Date().toISOString(),
  });
});

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

app.use("/api/auth", authRoutes);

app.use(
  "/api/employees",
  employeeRoutes,
);

app.use(
  "/api/attendance",
  attendanceRoutes,
);

app.use(
  "/api/leaves",
  leaveRoutes,
);

app.use(
  "/api/productivity",
  productivityRoutes,
);

app.use(
  "/api/reports",
  reportRoutes,
);

/*
|--------------------------------------------------------------------------
| 404 Handler
|--------------------------------------------------------------------------
*/

app.use((req, res) => {
  return res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

/*
|--------------------------------------------------------------------------
| Global Error Handler
|--------------------------------------------------------------------------
*/

app.use(
  (error, _req, res, _next) => {
    console.error(
      "Server error:",
      error,
    );

    /*
    |--------------------------------------------------------------------------
    | CORS Error
    |--------------------------------------------------------------------------
    */

    if (
      error.message?.startsWith(
        "CORS blocked",
      )
    ) {
      return res.status(403).json({
        success: false,
        message: error.message,
      });
    }

    /*
    |--------------------------------------------------------------------------
    | Mongoose Validation Error
    |--------------------------------------------------------------------------
    */

    if (
      error.name ===
      "ValidationError"
    ) {
      const validationErrors =
        Object.values(
          error.errors || {},
        ).map(
          (item) => item.message,
        );

      return res.status(400).json({
        success: false,
        message:
          "Validation failed.",
        errors: validationErrors,
      });
    }

    /*
    |--------------------------------------------------------------------------
    | Mongoose Cast Error
    |--------------------------------------------------------------------------
    */

    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: `Invalid ${error.path}: ${error.value}`,
      });
    }

    /*
    |--------------------------------------------------------------------------
    | MongoDB Duplicate Key Error
    |--------------------------------------------------------------------------
    */

    if (error.code === 11000) {
      const duplicateField =
        Object.keys(
          error.keyValue || {},
        )[0] || "field";

      return res.status(409).json({
        success: false,
        message: `${duplicateField} already exists.`,
      });
    }

    /*
    |--------------------------------------------------------------------------
    | General Error
    |--------------------------------------------------------------------------
    */

    return res
      .status(
        error.statusCode ||
          error.status ||
          500,
      )
      .json({
        success: false,

        message:
          error.message ||
          "Internal server error.",

        ...(process.env.NODE_ENV ===
          "development" && {
          stack: error.stack,
        }),
      });
  },
);

/*
|--------------------------------------------------------------------------
| Start Server
|--------------------------------------------------------------------------
|
| Render provides the PORT environment variable.
| For local development, it falls back to port 5000.
|
| 0.0.0.0 allows Render to receive external traffic.
|--------------------------------------------------------------------------
*/

const PORT =
  Number(process.env.PORT) || 5000;

const server = app.listen(
  PORT,
  "0.0.0.0",
  () => {
    console.log(
      `Server running on port ${PORT}`,
    );
  },
);

/*
|--------------------------------------------------------------------------
| Process Error Handling
|--------------------------------------------------------------------------
*/

process.on(
  "unhandledRejection",
  (reason) => {
    console.error(
      "Unhandled promise rejection:",
      reason,
    );

    server.close(() => {
      process.exit(1);
    });
  },
);

process.on(
  "uncaughtException",
  (error) => {
    console.error(
      "Uncaught exception:",
      error,
    );

    process.exit(1);
  },
);

/*
|--------------------------------------------------------------------------
| Graceful Shutdown
|--------------------------------------------------------------------------
*/

process.on("SIGTERM", () => {
  console.log(
    "SIGTERM received. Closing server.",
  );

  server.close(() => {
    process.exit(0);
  });
});

export default app;