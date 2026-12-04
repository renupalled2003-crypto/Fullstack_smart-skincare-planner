import { createContext, useContext, useEffect, useState } from "react";
import { apiRequest } from "./api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const token = localStorage.getItem("glowToken");
      const storedUser = localStorage.getItem("glowUser");
      return token && storedUser ? JSON.parse(storedUser) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("glowToken");
    if (!token || !user) {
      setLoading(false);
      return;
    }

    let active = true;
    apiRequest("/auth/me")
      .then(data => {
        if (active) {
          setUser(data.user);
          localStorage.setItem("glowUser", JSON.stringify(data.user));
        }
      })
      .catch(error => {
        if (active && (error.status === 401 || error.status === 404)) {
          localStorage.removeItem("glowToken");
          localStorage.removeItem("glowUser");
          setUser(null);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, []);

  const login = data => {
    localStorage.setItem("glowToken", data.token);
    localStorage.setItem("glowUser", JSON.stringify(data.user));
    setUser(data.user);
  };
  const updateUser = nextUser => {
    localStorage.setItem("glowUser", JSON.stringify(nextUser));
    setUser(nextUser);
  };
  const logout = () => {
    localStorage.removeItem("glowToken");
    localStorage.removeItem("glowUser");
    setUser(null);
  };

  return <AuthContext.Provider value={{ user, loading, login, updateUser, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() { return useContext(AuthContext); }
