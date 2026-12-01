import {
  createContext,
  useContext,
  useState,
  useMemo,
  useCallback,
} from "react";

import { apiRequest } from "../lib/api.js";

const AuthContext = createContext(null);

const STORAGE_KEY = "todo.auth";

function readStoredSession() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readStoredSession);

  // Register user
  const register = useCallback(async (credentials) => {
    return apiRequest("/auth/register", {
      method: "POST",
      body: credentials,
    });
  }, []);

  // Login user
  const login = useCallback(async (credentials) => {
    const response = await apiRequest("/auth/login", {
      method: "POST",
      body: credentials,
    });

    const nextSession = {
      token: response.data.accessToken,
      user: response.data.user,
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextSession));

    setSession(nextSession);

    return nextSession;
  }, []);

  // Logout user
  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setSession(null);
  }, []);

  const value = useMemo(
    () => ({
      token: session?.token || null,
      user: session?.user || null,
      isAuthenticated: Boolean(session?.token),
      register,
      login,
      logout,
    }),
    [session, register, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
