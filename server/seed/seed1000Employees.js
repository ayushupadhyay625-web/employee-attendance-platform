import dotenv from "dotenv";
import mongoose from "mongoose";

import User from "../models/User.js";
import Attendance from "../models/Attendance.js";
import Productivity from "../models/Productivity.js";
import Leave from "../models/Leave.js";

dotenv.config();

/*
|--------------------------------------------------------------------------
| Configuration
|--------------------------------------------------------------------------
*/

const TOTAL_EMPLOYEES = 1000;
const HISTORY_DAYS = 30;
const USER_BATCH_SIZE = 25;
const RECORD_BATCH_SIZE = 2000;

const SEED_EMAIL_DOMAIN = "seed.local";
const DEFAULT_PASSWORD = "Password@123";

/*
|--------------------------------------------------------------------------
| Sample values
|--------------------------------------------------------------------------
*/

const firstNames = [
  "Aarav",
  "Aditi",
  "Aditya",
  "Akash",
  "Akshay",
  "Ananya",
  "Anjali",
  "Ankit",
  "Ankur",
  "Arjun",
  "Aryan",
  "Ayush",
  "Deepak",
  "Divya",
  "Gaurav",
  "Harsh",
  "Isha",
  "Kajal",
  "Karan",
  "Kavita",
  "Komal",
  "Krishna",
  "Manish",
  "Megha",
  "Mohit",
  "Muskan",
  "Neha",
  "Nikhil",
  "Nisha",
  "Pooja",
  "Pranav",
  "Priya",
  "Rahul",
  "Raj",
  "Rakesh",
  "Riya",
  "Rohan",
  "Rohit",
  "Sachin",
  "Sakshi",
  "Sandeep",
  "Shivam",
  "Shreya",
  "Simran",
  "Sneha",
  "Sonal",
  "Sourabh",
  "Tanvi",
  "Varun",
  "Vikas",
];

const lastNames = [
  "Agarwal",
  "Bansal",
  "Chauhan",
  "Gupta",
  "Jain",
  "Joshi",
  "Kapoor",
  "Khan",
  "Kumar",
  "Mehta",
  "Mishra",
  "Patel",
  "Rana",
  "Rao",
  "Saxena",
  "Shah",
  "Sharma",
  "Singh",
  "Sinha",
  "Srivastava",
  "Thakur",
  "Tiwari",
  "Tripathi",
  "Upadhyay",
  "Verma",
  "Yadav",
];

const departments = [
  "Engineering",
  "Human Resources",
  "Finance",
  "Marketing",
  "Sales",
  "Operations",
  "Customer Support",
  "Quality Assurance",
  "Information Technology",
  "Administration",
];

const designationsByDepartment = {
  Engineering: [
    "Software Engineer",
    "Senior Software Engineer",
    "Frontend Developer",
    "Backend Developer",
    "Full Stack Developer",
    "Technical Lead",
  ],

  "Human Resources": [
    "HR Executive",
    "HR Recruiter",
    "HR Specialist",
    "HR Manager",
  ],

  Finance: [
    "Accountant",
    "Finance Executive",
    "Financial Analyst",
    "Finance Manager",
  ],

  Marketing: [
    "Marketing Executive",
    "Content Specialist",
    "SEO Analyst",
    "Marketing Manager",
  ],

  Sales: [
    "Sales Executive",
    "Business Development Executive",
    "Account Manager",
    "Sales Manager",
  ],

  Operations: [
    "Operations Executive",
    "Operations Analyst",
    "Process Coordinator",
    "Operations Manager",
  ],

  "Customer Support": [
    "Customer Support Executive",
    "Support Specialist",
    "Customer Success Executive",
    "Support Manager",
  ],

  "Quality Assurance": [
    "QA Engineer",
    "Test Engineer",
    "Senior QA Engineer",
    "QA Manager",
  ],

  "Information Technology": [
    "IT Executive",
    "System Administrator",
    "Network Engineer",
    "IT Manager",
  ],

  Administration: [
    "Administration Executive",
    "Office Coordinator",
    "Facility Executive",
    "Administration Manager",
  ],
};

const projectNames = [
  "Employee Attendance Platform",
  "Payroll Integration",
  "Employee Management Portal",
  "Productivity Analytics",
  "HR Dashboard",
  "Mobile Attendance Application",
  "Leave Management System",
  "Performance Analytics",
  "Internal CRM",
  "Customer Support Platform",
];

const leaveReasons = [
  "Medical appointment",
  "Personal work",
  "Family function",
  "Family emergency",
  "Not feeling well",
  "Travel requirement",
  "Personal commitment",
  "Rest and recovery",
];

const productivityNotes = [
  "Completed assigned tasks",
  "Worked on priority activities",
  "Project development and testing",
  "Documentation and review completed",
  "Client-related work completed",
  "Team collaboration activities completed",
];

/*
|--------------------------------------------------------------------------
| General utility functions
|--------------------------------------------------------------------------
*/

const randomInteger = (minimum, maximum) =>
  Math.floor(
    Math.random() * (maximum - minimum + 1)
  ) + minimum;

const randomDecimal = (
  minimum,
  maximum,
  decimalPlaces = 2
) =>
  Number(
    (
      Math.random() * (maximum - minimum) +
      minimum
    ).toFixed(decimalPlaces)
  );

const randomItem = (items) =>
  items[randomInteger(0, items.length - 1)];

const randomBoolean = (probability = 0.5) =>
  Math.random() < probability;

const addDays = (value, days) => {
  const date = new Date(value);
  date.setDate(date.getDate() + days);
  return date;
};

const startOfDay = (value = new Date()) => {
  const date = new Date(value);
  date.setHours(0, 0, 0, 0);
  return date;
};

const randomDate = (start, end) =>
  new Date(
    start.getTime() +
      Math.random() *
        (end.getTime() - start.getTime())
  );

const createName = () =>
  `${randomItem(firstNames)} ${randomItem(lastNames)}`;

const createEmployeeId = (index) =>
  `EMP${String(index + 1).padStart(4, "0")}`;

const calculateHours = (checkIn, checkOut) =>
  Number(
    (
      (checkOut.getTime() - checkIn.getTime()) /
      (1000 * 60 * 60)
    ).toFixed(2)
  );

const calculateProductivityScore = ({
  tasksAssigned,
  tasksCompleted,
  hoursWorked,
  productiveHours,
}) => {
  const taskCompletionScore =
    tasksAssigned > 0
      ? (tasksCompleted / tasksAssigned) * 100
      : 0;

  const productiveTimeScore =
    hoursWorked > 0
      ? (productiveHours / hoursWorked) * 100
      : 0;

  return Number(
    Math.min(
      100,
      taskCompletionScore * 0.6 +
        productiveTimeScore * 0.4
    ).toFixed(2)
  );
};

/*
|--------------------------------------------------------------------------
| Schema helpers
|--------------------------------------------------------------------------
*/

const hasPath = (model, path) =>
  Boolean(model.schema.path(path));

const getEnumValues = (model, path) => {
  const schemaPath = model.schema.path(path);

  if (!schemaPath) {
    return [];
  }

  return Array.isArray(schemaPath.enumValues)
    ? schemaPath.enumValues
    : [];
};

const setIfSupported = (
  model,
  target,
  path,
  value
) => {
  if (
    hasPath(model, path) &&
    value !== undefined
  ) {
    target[path] = value;
  }
};

const setObjectIfSupported = (
  model,
  target,
  path,
  objectValue
) => {
  const parentExists = hasPath(model, path);

  const childExists = Object.keys(
    objectValue
  ).some((key) =>
    hasPath(model, `${path}.${key}`)
  );

  if (parentExists || childExists) {
    target[path] = objectValue;
  }
};

const chooseEnum = (
  allowedValues,
  preferredValues,
  fallback
) => {
  if (allowedValues.length === 0) {
    return fallback;
  }

  for (const preferred of preferredValues) {
    if (allowedValues.includes(preferred)) {
      return preferred;
    }
  }

  return allowedValues[0];
};

/*
|--------------------------------------------------------------------------
| Exact User roles from your User schema
|--------------------------------------------------------------------------
*/

const getUserRole = (index) => {
  if (index === 0) {
    return "admin";
  }

  if (index <= 49) {
    return "teamLead";
  }

  return "employee";
};

/*
|--------------------------------------------------------------------------
| Model enum configuration
|--------------------------------------------------------------------------
*/

const attendanceStatusValues =
  getEnumValues(Attendance, "status");

const attendanceMethodValues =
  getEnumValues(Attendance, "method").length
    ? getEnumValues(Attendance, "method")
    : getEnumValues(
        Attendance,
        "attendanceMethod"
      );

const leaveStatusValues = getEnumValues(
  Leave,
  "status"
);

const leaveTypeValues = getEnumValues(
  Leave,
  "leaveType"
);

const presentStatus = chooseEnum(
  attendanceStatusValues,
  ["present", "Present"],
  "present"
);

const absentStatus = chooseEnum(
  attendanceStatusValues,
  ["absent", "Absent"],
  presentStatus
);

const lateStatus = chooseEnum(
  attendanceStatusValues,
  ["late", "Late"],
  presentStatus
);

const halfDayStatus = chooseEnum(
  attendanceStatusValues,
  [
    "halfDay",
    "half-day",
    "half_day",
    "Half Day",
  ],
  presentStatus
);

const manualMethod = chooseEnum(
  attendanceMethodValues,
  ["manual", "Manual"],
  "manual"
);

const gpsMethod = chooseEnum(
  attendanceMethodValues,
  ["gps", "GPS", "location"],
  manualMethod
);

const qrMethod = chooseEnum(
  attendanceMethodValues,
  ["qr", "QR", "qrCode", "qr_code"],
  manualMethod
);

const loginMethod = chooseEnum(
  attendanceMethodValues,
  ["login", "loginBased", "login_based"],
  manualMethod
);

const attendanceMethods = [
  manualMethod,
  gpsMethod,
  qrMethod,
  loginMethod,
].filter(
  (value, index, values) =>
    value && values.indexOf(value) === index
);

const pendingLeaveStatus = chooseEnum(
  leaveStatusValues,
  ["pending", "Pending"],
  "pending"
);

const approvedLeaveStatus = chooseEnum(
  leaveStatusValues,
  ["approved", "Approved"],
  pendingLeaveStatus
);

const rejectedLeaveStatus = chooseEnum(
  leaveStatusValues,
  ["rejected", "Rejected"],
  pendingLeaveStatus
);

const cancelledLeaveStatus = chooseEnum(
  leaveStatusValues,
  [
    "cancelled",
    "canceled",
    "Cancelled",
    "Canceled",
  ],
  pendingLeaveStatus
);

const availableLeaveStatuses = [
  pendingLeaveStatus,
  approvedLeaveStatus,
  approvedLeaveStatus,
  approvedLeaveStatus,
  rejectedLeaveStatus,
  cancelledLeaveStatus,
];

const availableLeaveTypes =
  leaveTypeValues.length > 0
    ? leaveTypeValues
    : [
        "casual",
        "sick",
        "earned",
        "unpaid",
      ];

/*
|--------------------------------------------------------------------------
| Print detected schema information
|--------------------------------------------------------------------------
*/

const printConfiguration = () => {
  console.log("");
  console.log(
    "============================================"
  );
  console.log("DETECTED MODEL CONFIGURATION");
  console.log(
    "============================================"
  );

  console.log(
    "User roles:",
    ["admin", "teamLead", "employee"]
  );

  console.log(
    "Attendance statuses:",
    attendanceStatusValues.length
      ? attendanceStatusValues
      : "No enum configured"
  );

  console.log(
    "Attendance methods:",
    attendanceMethodValues.length
      ? attendanceMethodValues
      : "No enum configured"
  );

  console.log(
    "Leave statuses:",
    leaveStatusValues.length
      ? leaveStatusValues
      : "No enum configured"
  );

  console.log(
    "Leave types:",
    leaveTypeValues.length
      ? leaveTypeValues
      : "No enum configured"
  );

  console.log(
    "============================================"
  );
  console.log("");
};

/*
|--------------------------------------------------------------------------
| Delete previous generated data
|--------------------------------------------------------------------------
*/

const deletePreviousSeedData = async () => {
  console.log(
    "Removing previously generated seed data..."
  );

  const seededUsers = await User.find({
    email: {
      $regex: `@${SEED_EMAIL_DOMAIN}$`,
      $options: "i",
    },
  }).select("_id");

  const employeeIds = seededUsers.map(
    (user) => user._id
  );

  if (employeeIds.length > 0) {
    await Promise.all([
      Attendance.deleteMany({
        employee: {
          $in: employeeIds,
        },
      }),

      Productivity.deleteMany({
        employee: {
          $in: employeeIds,
        },
      }),

      Leave.deleteMany({
        employee: {
          $in: employeeIds,
        },
      }),
    ]);

    await User.deleteMany({
      _id: {
        $in: employeeIds,
      },
    });
  }

  console.log(
    `Removed ${employeeIds.length} previous seeded employees.`
  );
};

/*
|--------------------------------------------------------------------------
| Create 1,000 users
|--------------------------------------------------------------------------
*/

const createUserData = (index) => {
  const employeeId = createEmployeeId(index);

  const department =
    departments[index % departments.length];

  return {
    name: createName(),

    email: `employee${String(
      index + 1
    ).padStart(
      4,
      "0"
    )}@${SEED_EMAIL_DOMAIN}`,

    password: DEFAULT_PASSWORD,

    role: getUserRole(index),

    employeeId,

    department,

    designation: randomItem(
      designationsByDepartment[department]
    ),

    isActive: true,
  };
};

const createUsers = async () => {
  console.log(
    `Creating ${TOTAL_EMPLOYEES} employees...`
  );

  const createdUsers = [];

  for (
    let startIndex = 0;
    startIndex < TOTAL_EMPLOYEES;
    startIndex += USER_BATCH_SIZE
  ) {
    const endIndex = Math.min(
      startIndex + USER_BATCH_SIZE,
      TOTAL_EMPLOYEES
    );

    const userPromises = [];

    for (
      let index = startIndex;
      index < endIndex;
      index += 1
    ) {
      const user = new User(
        createUserData(index)
      );

      userPromises.push(user.save());
    }

    const batchUsers =
      await Promise.all(userPromises);

    createdUsers.push(...batchUsers);

    console.log(
      `Employees created: ${createdUsers.length}/${TOTAL_EMPLOYEES}`
    );
  }

  return createdUsers;
};

/*
|--------------------------------------------------------------------------
| Create attendance records
|--------------------------------------------------------------------------
*/

const createAttendanceRecord = (
  employee,
  attendanceDate
) => {
  const date = startOfDay(attendanceDate);

  const probability = Math.random();

  let status = presentStatus;

  if (probability < 0.05) {
    status = absentStatus;
  } else if (probability < 0.18) {
    status = lateStatus;
  } else if (probability < 0.22) {
    status = halfDayStatus;
  }

  const record = {};

  setIfSupported(
    Attendance,
    record,
    "employee",
    employee._id
  );

  setIfSupported(
    Attendance,
    record,
    "date",
    date
  );

  setIfSupported(
    Attendance,
    record,
    "status",
    status
  );

  const method = randomItem(
    attendanceMethods
  );

  setIfSupported(
    Attendance,
    record,
    "method",
    method
  );

  setIfSupported(
    Attendance,
    record,
    "attendanceMethod",
    method
  );

  if (status === absentStatus) {
    setIfSupported(
      Attendance,
      record,
      "workHours",
      0
    );

    setIfSupported(
      Attendance,
      record,
      "hoursWorked",
      0
    );

    setIfSupported(
      Attendance,
      record,
      "totalHours",
      0
    );

    setIfSupported(
      Attendance,
      record,
      "notes",
      "Employee absent"
    );

    return record;
  }

  const checkIn = new Date(date);

  if (status === lateStatus) {
    checkIn.setHours(
      10,
      randomInteger(5, 45),
      randomInteger(0, 59),
      0
    );
  } else {
    checkIn.setHours(
      8,
      randomInteger(40, 59),
      randomInteger(0, 59),
      0
    );
  }

  let duration;

  if (status === halfDayStatus) {
    duration = randomDecimal(3.5, 5);
  } else {
    duration = randomDecimal(7, 9.5);
  }

  const checkOut = new Date(
    checkIn.getTime() +
      duration * 60 * 60 * 1000
  );

  const workHours = calculateHours(
    checkIn,
    checkOut
  );

  setIfSupported(
    Attendance,
    record,
    "checkIn",
    checkIn
  );

  setIfSupported(
    Attendance,
    record,
    "checkInTime",
    checkIn
  );

  setIfSupported(
    Attendance,
    record,
    "checkOut",
    checkOut
  );

  setIfSupported(
    Attendance,
    record,
    "checkOutTime",
    checkOut
  );

  setIfSupported(
    Attendance,
    record,
    "workHours",
    workHours
  );

  setIfSupported(
    Attendance,
    record,
    "hoursWorked",
    workHours
  );

  setIfSupported(
    Attendance,
    record,
    "totalHours",
    workHours
  );

  const location = {
    latitude: randomDecimal(
      28.45,
      28.75,
      6
    ),

    longitude: randomDecimal(
      76.85,
      77.35,
      6
    ),

    address: "Corporate Office, India",
  };

  setObjectIfSupported(
    Attendance,
    record,
    "location",
    location
  );

  setObjectIfSupported(
    Attendance,
    record,
    "checkInLocation",
    location
  );

  setObjectIfSupported(
    Attendance,
    record,
    "checkOutLocation",
    location
  );

  setIfSupported(
    Attendance,
    record,
    "notes",
    "Seeded attendance record"
  );

  return record;
};

const createAttendanceRecords = async (
  employees
) => {
  console.log(
    "Creating attendance records..."
  );

  const records = [];
  const today = startOfDay();

  for (const employee of employees) {
    for (
      let offset = HISTORY_DAYS - 1;
      offset >= 0;
      offset -= 1
    ) {
      const date = addDays(today, -offset);

      const day = date.getDay();

      if (day === 0 || day === 6) {
        continue;
      }

      records.push(
        createAttendanceRecord(
          employee,
          date
        )
      );
    }
  }

  for (
    let index = 0;
    index < records.length;
    index += RECORD_BATCH_SIZE
  ) {
    const batch = records.slice(
      index,
      index + RECORD_BATCH_SIZE
    );

    await Attendance.insertMany(batch, {
      ordered: false,
    });

    console.log(
      `Attendance inserted: ${Math.min(
        index + RECORD_BATCH_SIZE,
        records.length
      )}/${records.length}`
    );
  }

  return records.length;
};

/*
|--------------------------------------------------------------------------
| Create productivity records
|--------------------------------------------------------------------------
*/

const createProductivityRecord = (
  employee,
  productivityDate
) => {
  const tasksAssigned =
    randomInteger(3, 12);

  const tasksCompleted =
    randomInteger(
      Math.max(0, tasksAssigned - 4),
      tasksAssigned
    );

  const hoursWorked =
    randomDecimal(6.5, 9.5);

  const productiveHours =
    randomDecimal(
      Math.max(3, hoursWorked - 3),
      hoursWorked
    );

  const productivityScore =
    calculateProductivityScore({
      tasksAssigned,
      tasksCompleted,
      hoursWorked,
      productiveHours,
    });

  const record = {};

  setIfSupported(
    Productivity,
    record,
    "employee",
    employee._id
  );

  setIfSupported(
    Productivity,
    record,
    "date",
    startOfDay(productivityDate)
  );

  setIfSupported(
    Productivity,
    record,
    "tasksAssigned",
    tasksAssigned
  );

  setIfSupported(
    Productivity,
    record,
    "assignedTasks",
    tasksAssigned
  );

  setIfSupported(
    Productivity,
    record,
    "tasksCompleted",
    tasksCompleted
  );

  setIfSupported(
    Productivity,
    record,
    "completedTasks",
    tasksCompleted
  );

  setIfSupported(
    Productivity,
    record,
    "hoursWorked",
    hoursWorked
  );

  setIfSupported(
    Productivity,
    record,
    "workHours",
    hoursWorked
  );

  setIfSupported(
    Productivity,
    record,
    "productiveHours",
    productiveHours
  );

  setIfSupported(
    Productivity,
    record,
    "productivityScore",
    productivityScore
  );

  setIfSupported(
    Productivity,
    record,
    "score",
    productivityScore
  );

  setIfSupported(
    Productivity,
    record,
    "efficiency",
    productivityScore
  );

  setIfSupported(
    Productivity,
    record,
    "projectName",
    randomItem(projectNames)
  );

  setIfSupported(
    Productivity,
    record,
    "project",
    randomItem(projectNames)
  );

  setIfSupported(
    Productivity,
    record,
    "notes",
    randomItem(productivityNotes)
  );

  setIfSupported(
    Productivity,
    record,
    "createdBy",
    employee._id
  );

  return record;
};

const createProductivityRecords = async (
  employees
) => {
  console.log(
    "Creating productivity records..."
  );

  const records = [];
  const today = startOfDay();

  for (const employee of employees) {
    for (
      let offset = HISTORY_DAYS - 1;
      offset >= 0;
      offset -= 1
    ) {
      const date = addDays(today, -offset);

      const day = date.getDay();

      if (day === 0 || day === 6) {
        continue;
      }

      records.push(
        createProductivityRecord(
          employee,
          date
        )
      );
    }
  }

  for (
    let index = 0;
    index < records.length;
    index += RECORD_BATCH_SIZE
  ) {
    const batch = records.slice(
      index,
      index + RECORD_BATCH_SIZE
    );

    await Productivity.insertMany(batch, {
      ordered: false,
    });

    console.log(
      `Productivity inserted: ${Math.min(
        index + RECORD_BATCH_SIZE,
        records.length
      )}/${records.length}`
    );
  }

  return records.length;
};

/*
|--------------------------------------------------------------------------
| Create leave records
|--------------------------------------------------------------------------
*/

const createLeaveRecord = (
  employee,
  adminUser
) => {
  const startDate = startOfDay(
    randomDate(
      addDays(new Date(), -90),
      addDays(new Date(), 45)
    )
  );

  const totalDays = randomInteger(1, 5);

  const endDate = startOfDay(
    addDays(startDate, totalDays - 1)
  );

  const status = randomItem(
    availableLeaveStatuses
  );

  const leaveType = randomItem(
    availableLeaveTypes
  );

  const record = {};

  setIfSupported(
    Leave,
    record,
    "employee",
    employee._id
  );

  setIfSupported(
    Leave,
    record,
    "leaveType",
    leaveType
  );

  setIfSupported(
    Leave,
    record,
    "type",
    leaveType
  );

  setIfSupported(
    Leave,
    record,
    "startDate",
    startDate
  );

  setIfSupported(
    Leave,
    record,
    "fromDate",
    startDate
  );

  setIfSupported(
    Leave,
    record,
    "endDate",
    endDate
  );

  setIfSupported(
    Leave,
    record,
    "toDate",
    endDate
  );

  setIfSupported(
    Leave,
    record,
    "totalDays",
    totalDays
  );

  setIfSupported(
    Leave,
    record,
    "numberOfDays",
    totalDays
  );

  setIfSupported(
    Leave,
    record,
    "reason",
    randomItem(leaveReasons)
  );

  setIfSupported(
    Leave,
    record,
    "status",
    status
  );

  const reviewed =
    status === approvedLeaveStatus ||
    status === rejectedLeaveStatus;

  setIfSupported(
    Leave,
    record,
    "reviewedBy",
    reviewed ? adminUser._id : undefined
  );

  setIfSupported(
    Leave,
    record,
    "approvedBy",
    status === approvedLeaveStatus
      ? adminUser._id
      : undefined
  );

  setIfSupported(
    Leave,
    record,
    "reviewedAt",
    reviewed ? new Date() : undefined
  );

  setIfSupported(
    Leave,
    record,
    "reviewComment",
    status === approvedLeaveStatus
      ? "Leave request approved"
      : status === rejectedLeaveStatus
        ? "Leave request rejected"
        : ""
  );

  setIfSupported(
    Leave,
    record,
    "remarks",
    status === approvedLeaveStatus
      ? "Approved by administrator"
      : status === rejectedLeaveStatus
        ? "Rejected by administrator"
        : ""
  );

  return record;
};

const createLeaveRecords = async (
  employees
) => {
  console.log("Creating leave records...");

  const records = [];
  const adminUser = employees[0];

  for (const employee of employees) {
    if (!randomBoolean(0.45)) {
      continue;
    }

    const leaveCount = randomInteger(1, 3);

    for (
      let index = 0;
      index < leaveCount;
      index += 1
    ) {
      records.push(
        createLeaveRecord(
          employee,
          adminUser
        )
      );
    }
  }

  if (records.length > 0) {
    await Leave.insertMany(records, {
      ordered: false,
    });
  }

  console.log(
    `Leave records inserted: ${records.length}`
  );

  return records.length;
};

/*
|--------------------------------------------------------------------------
| Main function
|--------------------------------------------------------------------------
*/

const seedDatabase = async () => {
  try {
    const mongoUri =
      process.env.MONGO_URI ||
      process.env.MONGODB_URI;

    if (!mongoUri) {
      throw new Error(
        "MONGO_URI or MONGODB_URI is missing in the server .env file."
      );
    }

    await mongoose.connect(mongoUri);

    console.log(
      `MongoDB connected: ${mongoose.connection.host}/${mongoose.connection.name}`
    );

    printConfiguration();

    await deletePreviousSeedData();

    const employees = await createUsers();

    const attendanceCount =
      await createAttendanceRecords(
        employees
      );

    const productivityCount =
      await createProductivityRecords(
        employees
      );

    const leaveCount =
      await createLeaveRecords(employees);

    console.log("");
    console.log(
      "============================================"
    );
    console.log(
      "SEEDING COMPLETED SUCCESSFULLY"
    );
    console.log(
      "============================================"
    );

    console.log(
      `Employees created: ${employees.length}`
    );

    console.log(
      `Attendance records: ${attendanceCount}`
    );

    console.log(
      `Productivity records: ${productivityCount}`
    );

    console.log(
      `Leave records: ${leaveCount}`
    );

    console.log("");
    console.log("Admin login:");
    console.log(
      `Email: employee0001@${SEED_EMAIL_DOMAIN}`
    );
    console.log(
      `Password: ${DEFAULT_PASSWORD}`
    );

    console.log("");
    console.log("Team Lead login:");
    console.log(
      `Email: employee0002@${SEED_EMAIL_DOMAIN}`
    );
    console.log(
      `Password: ${DEFAULT_PASSWORD}`
    );

    console.log("");
    console.log("Employee login:");
    console.log(
      `Email: employee0051@${SEED_EMAIL_DOMAIN}`
    );
    console.log(
      `Password: ${DEFAULT_PASSWORD}`
    );

    console.log(
      "============================================"
    );
  } catch (error) {
    console.error("");
    console.error(
      "DATABASE SEEDING FAILED"
    );
    console.error(
      "============================================"
    );

    if (error?.errors) {
      Object.entries(error.errors).forEach(
        ([field, fieldError]) => {
          console.error(
            `${field}: ${fieldError.message}`
          );
        }
      );
    } else if (
      error?.writeErrors?.length
    ) {
      error.writeErrors
        .slice(0, 5)
        .forEach((writeError) => {
          console.error(
            writeError.err?.errmsg ||
              writeError.message
          );
        });
    } else {
      console.error(error);
    }

    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();

    console.log("MongoDB disconnected.");
  }
};

void seedDatabase();