import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import api from "../api/axios";

export type UserRole =
  | "admin"
  | "teamLead"
  | "team_lead"
  | "employee";

export type User = {
  id: string;
  _id?: string;
  name: string;
  email: string;
  role: UserRole | string;
};

type LoginData = {
  email: string;
  password: string;
};

type AuthContextType = {
  user: User | null;
  loading: boolean;
  login: (data: LoginData) => Promise<User>;
  logout: () => void;
  refreshUser: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(
  undefined,
);

const normalizeUser = (userData: any): User => {
  return {
    id: String(
      userData?.id ||
        userData?._id ||
        userData?.userId ||
        "",
    ),
    _id: userData?._id
      ? String(userData._id)
      : undefined,
    name:
      userData?.name ||
      userData?.fullName ||
      "User",
    email: userData?.email || "",
    role: userData?.role || "employee",
  };
};

const getStoredUser = (): User | null => {
  try {
    const storedUser = localStorage.getItem("user");

    if (!storedUser) {
      return null;
    }

    return normalizeUser(JSON.parse(storedUser));
  } catch {
    localStorage.removeItem("user");
    return null;
  }
};

export const AuthProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const [user, setUser] = useState<User | null>(
    () => getStoredUser(),
  );

  const [loading, setLoading] = useState(true);

  const saveUser = (userData: any) => {
    const normalizedUser = normalizeUser(userData);

    setUser(normalizedUser);

    localStorage.setItem(
      "user",
      JSON.stringify(normalizedUser),
    );

    return normalizedUser;
  };

  const clearAuthentication = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("authUser");
    localStorage.removeItem("currentUser");

    setUser(null);
  };

  const refreshUser = async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      clearAuthentication();
      return;
    }

    try {
      const response = await api.get("/auth/me");

      const responseUser =
        response.data?.user ||
        response.data?.data ||
        response.data;

      saveUser(responseUser);
    } catch (error) {
      console.error(
        "Unable to load current user:",
        error,
      );

      clearAuthentication();
      throw error;
    }
  };

  useEffect(() => {
    const loadCurrentUser = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        clearAuthentication();
        setLoading(false);
        return;
      }

      try {
        await refreshUser();
      } catch {
        // Authentication is already cleared in refreshUser.
      } finally {
        setLoading(false);
      }
    };

    void loadCurrentUser();
  }, []);

  const login = async (
    data: LoginData,
  ): Promise<User> => {
    const response = await api.post(
      "/auth/login",
      data,
    );

    const token =
      response.data?.token ||
      response.data?.accessToken;

    const loggedInUser =
      response.data?.user ||
      response.data?.data?.user ||
      response.data?.data;

    if (!token) {
      throw new Error(
        "Authentication token was not returned by the server.",
      );
    }

    if (!loggedInUser) {
      throw new Error(
        "User information was not returned by the server.",
      );
    }

    localStorage.setItem("token", token);

    return saveUser(loggedInUser);
  };

  const logout = () => {
    clearAuthentication();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider",
    );
  }

  return context;
};