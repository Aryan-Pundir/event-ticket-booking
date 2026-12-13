import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const link = ({ isActive }) =>
  `rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
    isActive ? "bg-ink text-white" : "text-ink hover:bg-ink/10"
  }`;

export default function Navbar() {
  const { session, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-30 border-b border-ink/10 bg-canvas/90 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 px-4 py-3 sm:px-6" aria-label="Main">
        <NavLink to="/" className="mr-auto font-display text-2xl font-extrabold tracking-tight">
          Door<span className="text-violet">list</span>
        </NavLink>
        {isAuthenticated ? (
          <>
            <NavLink to="/" end className={link}>Events</NavLink>
            <NavLink to="/bookings" className={link}>My bookings</NavLink>
            {isAdmin && <NavLink to="/admin" className={link}>Manage events</NavLink>}
            <span className="hidden px-2 text-sm text-mute sm:inline">Signed in as {session.username}</span>
            <button
              onClick={() => { logout(); navigate("/login"); }}
              className="rounded-lg border border-ink/20 px-3 py-2 text-sm font-semibold hover:bg-ink hover:text-white"
            >
              Log out
            </button>
          </>
        ) : (
          <>
            <NavLink to="/login" className={link}>Log in</NavLink>
            <NavLink to="/register" className={link}>Create account</NavLink>
          </>
        )}
      </nav>
    </header>
  );
}
