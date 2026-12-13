import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api, clearSession, loadSession, saveSession } from "../api/client";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(loadSession);

  const login = useCallback(async (username, password) => {
    const { data } = await api.post("/api/auth/login", { username, password });
    const next = { access: data.access, username: data.username, isAdmin: data.is_admin };
    saveSession(next);
    setSession(next);
  }, []);

  const register = useCallback(
    async (username, email, password) => {
      await api.post("/api/auth/register", { username, email, password });
      await login(username, password);
    },
    [login],
  );

  const logout = useCallback(() => { clearSession(); setSession(null); }, []);

  useEffect(() => {
    window.addEventListener("doorlist:unauthorized", logout);
    return () => window.removeEventListener("doorlist:unauthorized", logout);
  }, [logout]);

  const value = useMemo(
    () => ({ session, isAuthenticated: !!session, isAdmin: !!session?.isAdmin, login, register, logout }),
    [session, login, register, logout],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
