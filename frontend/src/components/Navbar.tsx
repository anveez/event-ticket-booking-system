
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const navClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-lg px-4 py-2 text-sm font-medium transition ${
      isActive
        ? "bg-aurora-400 text-charcoal-950"
        : "text-white hover:bg-charcoal-800 hover:text-aurora-400"
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-charcoal-800 bg-charcoal-950/95 backdrop-blur">
      <nav className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-4">
        <Link
          to="/dashboard"
          className="text-xl font-bold tracking-wide text-aurora-400"
        >
          Ticket<span className="text-white">Hub</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <NavLink to="/dashboard" className={navClass}>
            Events
          </NavLink>

          <NavLink to="/bookings" className={navClass}>
            My Bookings
          </NavLink>

          {user?.role === "ADMIN" && (
            <NavLink to="/admin" className={navClass}>
              Admin Panel
            </NavLink>
          )}

          <span className="hidden text-sm text-gray-300 sm:inline">
            {user?.name}
          </span>

          <button
            onClick={handleLogout}
            className="rounded-lg border border-aurora-400 px-4 py-2 text-sm font-semibold text-aurora-400 transition hover:bg-aurora-400 hover:text-charcoal-950"
          >
            Logout
          </button>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
