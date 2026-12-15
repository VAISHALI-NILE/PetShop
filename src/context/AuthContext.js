import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import Swal from "sweetalert2";
import { api, AUTH_EXPIRED_EVENT, TOKEN_KEY } from "../utils/api";
import { apiAuth } from "../utils/url";

const AuthContext = createContext(null);

const read = () => {
  const token = localStorage.getItem(TOKEN_KEY);
  const userId = localStorage.getItem("userId");
  return token && userId ? { token, userId, name: localStorage.getItem("userName") || "" } : null;
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(read);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem("userId");
    localStorage.removeItem("userName");
    setUser(null);
  }, []);

  const login = useCallback(async (email, password) => {
    const res = await api.post(apiAuth.login, { email, password });
    localStorage.setItem(TOKEN_KEY, res.token);
    localStorage.setItem("userId", res.userId);
    localStorage.setItem("userName", res.name || "");
    setUser({ token: res.token, userId: res.userId, name: res.name || "" });
    return res;
  }, []);

  // A 401 from any request means the token expired or is invalid.
  useEffect(() => {
    const onExpired = () => {
      logout();
      Swal.fire({
        icon: "info",
        title: "Session expired",
        text: "Please log in again to continue.",
        confirmButtonColor: "#492710",
      });
    };
    window.addEventListener(AUTH_EXPIRED_EVENT, onExpired);
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, onExpired);
  }, [logout]);

  // Keep tabs in sync.
  useEffect(() => {
    const onStorage = () => setUser(read());
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const value = useMemo(() => ({ user, isLoggedIn: !!user, login, logout }), [user, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
