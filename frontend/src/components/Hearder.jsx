import { useContext, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  Bell,
  GitCompareArrows,
  LogOut,
  Menu,
  Plus,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import { UserDataContext } from "../context/UserContext";
import useAuth from "../hooks/useAuth";
import { getInitials } from "../utils/utils";

function Hearder() {
  const { user } = useContext(UserDataContext);
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    const res = await logout();
    if (res?.success) {
      toast.success("Signed out successfully");
      setMobileOpen(false);
      navigate("/");
    }
  };

  const navLinkClass = ({ isActive }) =>
    `px-3 py-2 rounded font-headline text-label-lg transition-colors duration-state-change ${
      isActive
        ? "bg-light-primary-container text-light-on-primary-container"
        : "text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container-low"
    }`;

  const mobileNavClass = ({ isActive }) =>
    `block px-3 py-2.5 rounded font-headline text-label-lg transition-colors duration-state-change ${
      isActive
        ? "bg-light-primary-container text-light-on-primary-container"
        : "text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container-low"
    }`;

  return (
    <header className="sticky top-0 z-30 bg-light-surface-container-lowest/90 backdrop-blur-md border-b border-light-outline-variant">
      <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg h-16 flex items-center justify-between gap-gutter-md">
        {/* Left: Brand + Primary Nav */}
        <div className="flex items-center gap-gutter-xl">
          <Link
            to="/"
            className="flex items-center gap-gutter-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded"
          >
            <span className="w-8 h-8 rounded bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
              <GitCompareArrows className="w-4 h-4" strokeWidth={2.2} />
            </span>
            <span className="font-headline text-headline-sm text-light-on-surface">
              JobSync
            </span>
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-gutter-xs"
          >
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/browse-job" className={navLinkClass}>
              Browse Jobs
            </NavLink>
            <NavLink to="/companies" className={navLinkClass}>
              Companies
            </NavLink>
            {user?.role === "employer" && (
              <>
                <NavLink to="/employer-dashboard" className={navLinkClass}>
                  Employer Dashboard
                </NavLink>
                <NavLink to="/view-applications" className={navLinkClass}>
                  Applications
                </NavLink>
              </>
            )}
            {user?.role === "seeker" && (
              <NavLink to="/my-applications" className={navLinkClass}>
                Applications
              </NavLink>
            )}
          </nav>
        </div>

        {/* Right: Actions & User Controls */}
        <div className="flex items-center gap-gutter-sm">
          {user && (
            <Link
              to="/notification"
              aria-label="Notifications"
              className="relative inline-flex items-center justify-center w-9 h-9 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container-low transition-colors duration-state-change"
            >
              <Bell className="w-4 h-4" strokeWidth={1.8} />
              <span
                role="status"
                aria-label="Notifications indicator"
                className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-brand-emerald ring-2 ring-light-surface-container-lowest"
              />
            </Link>
          )}

          {!user ? (
            <>
              <Link
                to="/signIn"
                className="hidden sm:inline-flex items-center px-3.5 py-2 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low font-headline text-label-lg transition-colors duration-state-change"
              >
                Sign In
              </Link>
              <Link
                to="/signUp"
                className="inline-flex items-center justify-center px-gutter-md py-2 rounded-full bg-light-primary text-light-on-primary font-headline text-label-lg shadow-sm hover:bg-brand-indigo-hover transition-colors duration-state-change"
              >
                Get Started
              </Link>
            </>
          ) : (
            <div className="flex items-center gap-gutter-sm">
              {user.role === "employer" && (
                <Link
                  to="/post-job"
                  className="hidden sm:inline-flex items-center gap-1.5 px-gutter-md py-2 rounded-full bg-light-primary text-light-on-primary font-headline text-label-lg shadow-sm hover:bg-brand-indigo-hover transition-colors duration-state-change"
                >
                  <Plus className="w-4 h-4" strokeWidth={2.2} />
                  <span>Post a Job</span>
                </Link>
              )}

              <Link
                to="/profile"
                aria-label={`${user.fullname || user.username} profile`}
                className="flex items-center gap-gutter-sm pl-gutter-sm border-l border-light-outline-variant group"
              >
                {user.avatar ? (
                  <img
                    src={user.avatar}
                    alt={user.fullname || user.username}
                    className="w-8 h-8 rounded-full object-cover border border-light-outline-variant group-hover:border-light-primary transition-colors"
                  />
                ) : (
                  <span className="w-8 h-8 rounded-full bg-light-primary-container text-light-on-primary-container flex items-center justify-center font-headline text-label-md border border-light-outline-variant group-hover:border-light-primary transition-colors">
                    {getInitials(user.fullname || user.email)}
                  </span>
                )}
                <div className="hidden lg:flex flex-col text-left leading-tight">
                  <span className="font-label text-label-md text-light-on-surface group-hover:text-light-primary transition-colors">
                    @{user.username}
                  </span>
                  <span className="font-body text-[11px] text-light-outline capitalize">
                    {user.role}
                  </span>
                </div>
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                title="Sign out"
                aria-label="Sign out"
                className="hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:text-light-error hover:border-light-error/40 hover:bg-light-error-container transition-colors duration-state-change"
              >
                <LogOut className="w-4 h-4" strokeWidth={1.8} />
              </button>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-md flex flex-col gap-1">
          <NavLink
            to="/"
            end
            className={mobileNavClass}
            onClick={() => setMobileOpen(false)}
          >
            Home
          </NavLink>
          <NavLink
            to="/browse-job"
            className={mobileNavClass}
            onClick={() => setMobileOpen(false)}
          >
            Browse Jobs
          </NavLink>
          <NavLink
            to="/companies"
            className={mobileNavClass}
            onClick={() => setMobileOpen(false)}
          >
            Companies
          </NavLink>
          {user?.role === "employer" && (
            <>
              <NavLink
                to="/employer-dashboard"
                className={mobileNavClass}
                onClick={() => setMobileOpen(false)}
              >
                Employer Dashboard
              </NavLink>
              <NavLink
                to="/view-applications"
                className={mobileNavClass}
                onClick={() => setMobileOpen(false)}
              >
                Applications
              </NavLink>
              <NavLink
                to="/post-job"
                className={mobileNavClass}
                onClick={() => setMobileOpen(false)}
              >
                Post a Job
              </NavLink>
              <NavLink
                to="/company-profile"
                className={mobileNavClass}
                onClick={() => setMobileOpen(false)}
              >
                Company Profile
              </NavLink>
            </>
          )}
          {user?.role === "seeker" && (
            <NavLink
              to="/my-applications"
              className={mobileNavClass}
              onClick={() => setMobileOpen(false)}
            >
              My Applications
            </NavLink>
          )}
          {user ? (
            <>
              <NavLink
                to="/profile"
                className={mobileNavClass}
                onClick={() => setMobileOpen(false)}
              >
                User Profile (@{user.username})
              </NavLink>
              <button
                type="button"
                onClick={handleLogout}
                className="mt-2 w-full inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded border border-light-outline-variant text-light-error hover:bg-light-error-container font-headline text-label-lg"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </>
          ) : (
            <div className="mt-2 pt-2 border-t border-light-outline-variant flex gap-2">
              <Link
                to="/signIn"
                onClick={() => setMobileOpen(false)}
                className="flex-1 text-center px-3 py-2 rounded border border-light-outline-variant font-headline text-label-lg text-light-on-surface"
              >
                Sign In
              </Link>
              <Link
                to="/signUp"
                onClick={() => setMobileOpen(false)}
                className="flex-1 text-center px-3 py-2 rounded bg-light-primary text-light-on-primary font-headline text-label-lg"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}

export default Hearder;
