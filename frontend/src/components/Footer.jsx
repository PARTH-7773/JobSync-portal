import { useContext } from "react";
import { Link } from "react-router-dom";
import { GitCompareArrows } from "lucide-react";
import { UserDataContext } from "../context/UserContext";

function Footer() {
  const { user } = useContext(UserDataContext);

  return (
    <footer className="bg-light-inverse-surface text-light-inverse-on-surface mt-auto">
      <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg py-12 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-gutter-xl">
        <div className="flex flex-col gap-gutter-sm">
          <Link to="/" className="flex items-center gap-gutter-sm w-fit">
            <span className="w-7 h-7 rounded bg-light-primary text-light-on-primary flex items-center justify-center">
              <GitCompareArrows className="w-4 h-4" strokeWidth={2.2} />
            </span>
            <span className="font-headline text-headline-sm text-light-inverse-on-surface">
              JobSync
            </span>
          </Link>
          <p className="font-body text-body-sm text-light-surface-container-highest max-w-xs">
            High-trust career discovery and structured hiring workflows for
            modern engineering, product, and operations teams.
          </p>
        </div>

        <div className="flex flex-col gap-gutter-sm">
          <h3 className="font-label text-label-md text-light-inverse-on-surface">
            For Candidates
          </h3>
          <Link
            to="/browse-job"
            className="font-body text-body-sm text-light-surface-container-highest hover:text-light-inverse-on-surface transition-colors"
          >
            Browse Jobs
          </Link>
          <Link
            to="/companies"
            className="font-body text-body-sm text-light-surface-container-highest hover:text-light-inverse-on-surface transition-colors"
          >
            Verified Companies
          </Link>
          <Link
            to={user?.role === "seeker" ? "/my-applications" : "/signIn"}
            className="font-body text-body-sm text-light-surface-container-highest hover:text-light-inverse-on-surface transition-colors"
          >
            My Applications
          </Link>
        </div>

        <div className="flex flex-col gap-gutter-sm">
          <h3 className="font-label text-label-md text-light-inverse-on-surface">
            For Employers
          </h3>
          <Link
            to={user?.role === "employer" ? "/employer-dashboard" : "/signUp"}
            className="font-body text-body-sm text-light-surface-container-highest hover:text-light-inverse-on-surface transition-colors"
          >
            Employer Dashboard
          </Link>
          <Link
            to={user?.role === "employer" ? "/post-job" : "/signUp"}
            className="font-body text-body-sm text-light-surface-container-highest hover:text-light-inverse-on-surface transition-colors"
          >
            Post a Job
          </Link>
          <Link
            to={user?.role === "employer" ? "/company-profile" : "/signIn"}
            className="font-body text-body-sm text-light-surface-container-highest hover:text-light-inverse-on-surface transition-colors"
          >
            Company Profile
          </Link>
        </div>

        <div className="flex flex-col gap-gutter-sm">
          <h3 className="font-label text-label-md text-light-inverse-on-surface">
            Account
          </h3>
          {user ? (
            <>
              <Link
                to="/profile"
                className="font-body text-body-sm text-light-surface-container-highest hover:text-light-inverse-on-surface transition-colors"
              >
                User Profile
              </Link>
              <Link
                to="/notification"
                className="font-body text-body-sm text-light-surface-container-highest hover:text-light-inverse-on-surface transition-colors"
              >
                Notifications
              </Link>
            </>
          ) : (
            <>
              <Link
                to="/signIn"
                className="font-body text-body-sm text-light-surface-container-highest hover:text-light-inverse-on-surface transition-colors"
              >
                Sign In
              </Link>
              <Link
                to="/signUp"
                className="font-body text-body-sm text-light-surface-container-highest hover:text-light-inverse-on-surface transition-colors"
              >
                Create Account
              </Link>
            </>
          )}
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg py-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="font-body text-body-sm text-light-surface-container-highest">
            &copy; {new Date().getFullYear()} JobSync. All rights reserved.
          </p>
          <p className="font-body text-body-sm text-light-surface-container-highest">
            Built for transparent, high-trust hiring.
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
