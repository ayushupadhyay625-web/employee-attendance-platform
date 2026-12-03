import { useEffect, useState } from "react";

import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

type ProfileData = {
  _id: string;
  name: string;
  email: string;
  employeeId?: string;
  department?: string;
  designation?: string;
  role: string;
  isActive?: boolean;
  createdAt?: string;
};

type ProfileFieldProps = {
  label: string;
  value?: string;
  capitalize?: boolean;
};

const ProfileField = ({
  label,
  value,
  capitalize = false,
}: ProfileFieldProps) => {
  return (
    <div>
      <p className="text-sm font-medium text-slate-500">
        {label}
      </p>

      <p
        className={`mt-2 font-semibold text-slate-900 ${
          capitalize ? "capitalize" : ""
        }`}
      >
        {value || "--"}
      </p>
    </div>
  );
};

const Profile = () => {
  const { user } = useAuth();

  const [profile, setProfile] =
    useState<ProfileData | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/auth/me");

        const profileData =
          response.data.user ||
          response.data.employee ||
          response.data;

        setProfile(profileData);
      } catch (error: any) {
        setError(
          error.response?.data?.message ||
            "Unable to load profile."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  if (loading) {
    return (
      <div className="rounded-2xl bg-white p-8 shadow">
        <p className="text-lg font-semibold text-slate-700">
          Loading profile...
        </p>
      </div>
    );
  }

  const displayProfile: ProfileData | null =
    profile ||
    (user
      ? {
          _id: "",
          name: user.name,
          email: user.email,
          role: user.role,
        }
      : null);

  const initials =
    displayProfile?.name
      ?.split(" ")
      .map((word) => word.charAt(0))
      .join("")
      .slice(0, 2)
      .toUpperCase() || "U";

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">
          My Profile
        </h1>

        <p className="mt-1 text-slate-500">
          View your personal and employment information
        </p>
      </div>

      {error && (
        <div className="mb-6 rounded-lg bg-red-100 p-4 text-red-700">
          {error}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl bg-white p-6 shadow">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-24 w-24 items-center justify-center rounded-full bg-blue-600 text-3xl font-bold text-white">
              {initials}
            </div>

            <h2 className="mt-5 text-2xl font-bold text-slate-900">
              {displayProfile?.name || "User"}
            </h2>

            <p className="mt-1 break-all text-slate-500">
              {displayProfile?.email || "--"}
            </p>

            <span className="mt-4 rounded-full bg-blue-100 px-4 py-1 text-sm font-semibold capitalize text-blue-700">
              {displayProfile?.role?.replace("_", " ") ||
                "user"}
            </span>

            <span
              className={`mt-3 rounded-full px-4 py-1 text-sm font-semibold ${
                displayProfile?.isActive === false
                  ? "bg-red-100 text-red-700"
                  : "bg-green-100 text-green-700"
              }`}
            >
              {displayProfile?.isActive === false
                ? "Inactive"
                : "Active"}
            </span>
          </div>
        </div>

        <div className="rounded-2xl bg-white p-6 shadow lg:col-span-2">
          <h2 className="mb-6 text-xl font-semibold text-slate-900">
            Account Information
          </h2>

          <div className="grid gap-6 sm:grid-cols-2">
            <ProfileField
              label="Full Name"
              value={displayProfile?.name}
            />

            <ProfileField
              label="Email Address"
              value={displayProfile?.email}
            />

            <ProfileField
              label="Employee ID"
              value={displayProfile?.employeeId}
            />

            <ProfileField
              label="Department"
              value={displayProfile?.department}
            />

            <ProfileField
              label="Designation"
              value={displayProfile?.designation}
            />

            <ProfileField
              label="Role"
              value={displayProfile?.role?.replace("_", " ")}
              capitalize
            />

            <ProfileField
              label="Account Status"
              value={
                displayProfile?.isActive === false
                  ? "Inactive"
                  : "Active"
              }
            />

            <ProfileField
              label="Joined On"
              value={
                displayProfile?.createdAt
                  ? new Date(
                      displayProfile.createdAt
                    ).toLocaleDateString()
                  : undefined
              }
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;