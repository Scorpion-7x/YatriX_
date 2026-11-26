import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../auth.jsx";

const links = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/discover", label: "Discover" },
  { to: "/trips", label: "My Trips" },
  { to: "/explore", label: "Explore" },
  { to: "/places", label: "Saved Places" },
  { to: "/weather", label: "Weather" },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const linkClass = ({ isActive }) =>
    `rounded-full px-3.5 py-2 text-sm font-bold transition ${
      isActive ? "bg-ink text-sand" : "text-ink-soft hover:bg-line/60 hover:text-ink"
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-sand/90 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3">
        <Link to={user ? "/dashboard" : "/"} className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-clay text-lg text-white">🧭</span>
          <span className="font-display text-2xl font-bold tracking-tight">
            Yatri<span className="text-clay">X</span>
          </span>
        </Link>

        {user ? (
          <>
            <div className="hidden items-center gap-1 lg:flex">
              {links.map((l) => (
                <NavLink key={l.to} to={l.to} className={linkClass}>
                  {l.label}
                </NavLink>
              ))}
            </div>
            <div className="hidden items-center gap-2 lg:flex">
              <NavLink to="/profile" className={linkClass}>
                👤 {user.name.split(" ")[0]}
              </NavLink>
              <button onClick={handleLogout} className="btn-ghost !px-4 !py-2">
                Log out
              </button>
            </div>
            <button className="btn-ghost !px-3 !py-2 lg:hidden" onClick={() => setOpen(!open)} aria-label="Menu">
              ☰
            </button>
          </>
        ) : (
          <div className="flex items-center gap-2">
            <Link to="/login" className="btn-ghost">
              Log in
            </Link>
            <Link to="/register" className="btn-primary">
              Sign up
            </Link>
          </div>
        )}
      </nav>

      {user && open && (
        <div className="flex flex-col gap-1 border-t border-line px-5 py-3 lg:hidden" onClick={() => setOpen(false)}>
          {[...links, { to: "/profile", label: "Profile" }].map((l) => (
            <NavLink key={l.to} to={l.to} className={linkClass}>
              {l.label}
            </NavLink>
          ))}
          <button onClick={handleLogout} className="btn-ghost mt-2">
            Log out
          </button>
        </div>
      )}
    </header>
  );
}
