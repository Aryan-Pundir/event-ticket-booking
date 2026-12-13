import axios from "axios";

const TOKEN_KEY = "doorlist.auth";

export const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000" });

export const loadSession = () => {
  try { return JSON.parse(localStorage.getItem(TOKEN_KEY)); } catch { return null; }
};
export const saveSession = (s) => localStorage.setItem(TOKEN_KEY, JSON.stringify(s));
export const clearSession = () => localStorage.removeItem(TOKEN_KEY);

// Attach the JWT to every request.
api.interceptors.request.use((config) => {
  const session = loadSession();
  if (session?.access) config.headers.Authorization = `Bearer ${session.access}`;
  return config;
});

// Expired token -> clear the session and tell the app to send the user to the login page.
api.interceptors.response.use(
  (r) => r,
  (error) => {
    const isAuthCall = error.config?.url?.includes("/api/auth/");
    if (error.response?.status === 401 && !isAuthCall) {
      clearSession();
      window.dispatchEvent(new Event("doorlist:unauthorized"));
    }
    return Promise.reject(error);
  },
);
