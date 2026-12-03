import { Toaster } from "react-hot-toast";
import {
  Navigate,
  Route,
  Routes,
} from "react-router-dom";

import Layout from "./components/layout/Layout";
import Attendance from "./pages/Attendance";
import Dashboard from "./pages/Dashboard";
import Employees from "./pages/Employees";
import GenerateQR from "./pages/GenerateQR";
import LeaveManagement from "./pages/LeaveManagement";
import Login from "./pages/Login";
import Productivity from "./pages/Productivity";
import Profile from "./pages/Profile";
import Reports from "./pages/Reports";
import ScanQR from "./pages/ScanQR";

import ProtectedRoute from "./routes/ProtectedRoute";
import RoleRoute from "./routes/RoleRoute";

const App = () => {
  return (
    <>
      <Toaster
        position="top-right"
        reverseOrder={false}
        gutter={10}
        containerStyle={{
          top: 20,
          right: 20,
        }}
        toastOptions={{
          duration: 3500,
          style: {
            minWidth: "280px",
            maxWidth: "420px",
            padding: "14px 16px",
            border: "1px solid rgba(255, 255, 255, 0.08)",
            borderRadius: "14px",
            background: "rgba(15, 23, 42, 0.96)",
            color: "#ffffff",
            boxShadow:
              "0 18px 45px rgba(15, 23, 42, 0.28)",
            backdropFilter: "blur(16px)",
            fontSize: "14px",
            fontWeight: 500,
          },
          success: {
            duration: 3000,
            iconTheme: {
              primary: "#22c55e",
              secondary: "#ffffff",
            },
          },
          error: {
            duration: 4500,
            iconTheme: {
              primary: "#ef4444",
              secondary: "#ffffff",
            },
          },
          loading: {
            duration: Infinity,
            iconTheme: {
              primary: "#818cf8",
              secondary: "#ffffff",
            },
          },
        }}
      />

      <Routes>
        {/* Public route */}
        <Route path="/login" element={<Login />} />

        {/* Protected routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<Layout />}>
            <Route
              index
              element={
                <Navigate
                  to="/dashboard"
                  replace
                />
              }
            />

            <Route
              path="dashboard"
              element={<Dashboard />}
            />

            <Route
              path="attendance"
              element={<Attendance />}
            />
            

            <Route
              path="attendance/scan-qr"
              element={<ScanQR />}
            />

            <Route
              path="leave"
              element={<LeaveManagement />}
            />

            <Route
              path="leaves"
              element={<LeaveManagement />}
            />

            <Route
              path="productivity"
              element={<Productivity />}
            />

            <Route
              path="profile"
              element={<Profile />}
            />

            {/* Admin and Team Lead routes */}
            <Route
              element={
                <RoleRoute
                  allowedRoles={[
                    "admin",
                    "teamLead",
                  ]}
                />
              }
            >
              <Route
                path="employees"
                element={<Employees />}
              />

              <Route
                path="reports"
                element={<Reports />}
              />

              <Route
                path="attendance/generate-qr"
                element={<GenerateQR />}
              />
            </Route>
          </Route>
        </Route>

        {/* Unknown routes */}
        <Route
          path="*"
          element={
            <Navigate
              to="/dashboard"
              replace
            />
          }
        />
      </Routes>
    </>
  );
};

export default App;