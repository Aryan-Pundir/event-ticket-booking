import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { errorMessage } from "../lib/format.js";

const input = "mt-1 w-full rounded-lg border border-ink/15 bg-white px-3 py-3";

/** Shared form for the login and registration pages. */
export default function AuthForm({ mode }) {
  const isLogin = mode === "login";
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      if (isLogin) await login(form.username, form.password);
      else await register(form.username, form.email, form.password);
      navigate("/");
    } catch (err) {
      setError(err?.response?.status === 401 ? "Wrong username or password." : errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto mt-10 max-w-md rounded-2xl bg-white p-8 shadow-sm">
      <h1 className="text-3xl font-extrabold">{isLogin ? "Welcome back" : "Create your account"}</h1>
      <p className="mt-1 text-sm text-mute">{isLogin ? "Log in to book tickets and see your bookings." : "It takes a few seconds."}</p>
      <form onSubmit={submit} className="mt-6 space-y-4">
        <label className="block text-sm font-semibold">Username
          <input className={input} value={form.username} onChange={set("username")} required autoComplete="username" /></label>
        {!isLogin && (
          <label className="block text-sm font-semibold">Email (optional)
            <input type="email" className={input} value={form.email} onChange={set("email")} autoComplete="email" /></label>
        )}
        <label className="block text-sm font-semibold">Password
          <input type="password" className={input} value={form.password} onChange={set("password")} required minLength={isLogin ? 1 : 8}
            autoComplete={isLogin ? "current-password" : "new-password"} /></label>
        {error && <p role="alert" className="rounded-lg bg-rose/10 p-3 text-sm font-medium text-rose">{error}</p>}
        <button disabled={busy} className="w-full rounded-lg bg-violet py-3 font-semibold text-white hover:bg-violet-dark disabled:opacity-60">
          {busy ? "Please wait…" : isLogin ? "Log in" : "Create account"}
        </button>
      </form>
      <p className="mt-5 text-sm text-mute">
        {isLogin ? "New here? " : "Already have an account? "}
        <Link className="font-semibold text-violet-dark underline" to={isLogin ? "/register" : "/login"}>
          {isLogin ? "Create an account" : "Log in"}
        </Link>
      </p>
    </div>
  );
}
