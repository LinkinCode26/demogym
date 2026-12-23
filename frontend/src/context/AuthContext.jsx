import { createContext, useContext, useEffect, useState } from "react";
import { api, getToken } from "../api/client.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem("lg_user");
    return raw ? JSON.parse(raw) : null;
  });
  const [ready, setReady] = useState(false);

  // Al arrancar, validamos el token contra el backend
  useEffect(() => {
    (async () => {
      if (!getToken()) return setReady(true);
      try {
        const fresh = await api("/auth/me");
        setUser((prev) => {
          const next = { ...prev, points: fresh.points, membershipStatus: fresh.membershipStatus, name: fresh.name };
          localStorage.setItem("lg_user", JSON.stringify(next));
          return next;
        });
      } catch {
        logout();
      } finally {
        setReady(true);
      }
    })();
  }, []);

  function login(token, userData) {
    localStorage.setItem("lg_token", token);
    localStorage.setItem("lg_user", JSON.stringify(userData));
    setUser(userData);
  }

  function logout() {
    localStorage.removeItem("lg_token");
    localStorage.removeItem("lg_user");
    setUser(null);
  }

  function refreshUser(userData) {
    localStorage.setItem("lg_user", JSON.stringify(userData));
    setUser(userData);
  }

  return (
    <AuthContext.Provider value={{ user, ready, login, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
