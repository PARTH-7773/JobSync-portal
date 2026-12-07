import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  Eye,
  EyeOff,
  GitCompareArrows,
  UserSearch,
} from "lucide-react";
import toast from "react-hot-toast";
import useAuth from "../hooks/useAuth";
import { isFirebaseConfigured } from "../lib/firebase";

function AuthCard({ initialMode = "signin" }) {
  const [mode, setMode] = useState(initialMode);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  // Sign In state (Email or Username + Password)
  const [identifier, setIdentifier] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showLoginPwd, setShowLoginPwd] = useState(false);

  // Sign Up state
  const [role, setRole] = useState("seeker");
  const [fullname, setFullname] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showSignupPwd, setShowSignupPwd] = useState(false);

  const { login, register, loginWithGoogle } = useAuth();
  const navigate = useNavigate();

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError("");
    navigate(nextMode === "signin" ? "/signIn" : "/signUp", { replace: true });
  };

  const handleSignIn = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    const response = await login({
      identifier: identifier.trim(),
      password: loginPassword,
    });
    setSubmitting(false);

    if (response?.status === 200 && response?.data?.success) {
      toast.success("Signed in successfully");
      const loggedUser = response.data.data;
      navigate(
        loggedUser?.role === "employer" ? "/employer-dashboard" : "/browse-job"
      );
      return;
    }

    const msg =
      response?.data?.errors?.[0]?.msg ||
      response?.data?.message ||
      "Invalid credentials";
    setError(msg);
    toast.error(msg);
  };

  const handleSignUp = async (e) => {
    e.preventDefault();
    setError("");
    if (password !== confirmPassword) {
      const msg = "Passwords do not match";
      setError(msg);
      return;
    }

    setSubmitting(true);
    const response = await register({
      fullname: fullname.trim(),
      username: username.trim().replace(/^@+/, ""),
      email: email.trim().toLowerCase(),
      password,
      role,
    });
    setSubmitting(false);

    if (response?.status === 201 && response?.data?.success) {
      toast.success("Account created successfully");
      navigate(role === "employer" ? "/company-profile" : "/browse-job");
      return;
    }

    const msg =
      response?.data?.errors?.[0]?.msg ||
      response?.data?.data?.[0]?.msg ||
      response?.data?.message ||
      "Unable to create account";
    setError(msg);
    toast.error(msg);
  };

  const handleGoogleContinue = async () => {
    setError("");
    setGoogleLoading(true);
    const response = await loginWithGoogle(role);
    setGoogleLoading(false);

    if (response?.status === 200 && response?.data?.success) {
      toast.success("Signed in with Google");
      const loggedUser = response.data.data;
      navigate(
        loggedUser?.role === "employer" ? "/employer-dashboard" : "/browse-job"
      );
      return;
    }

    const msg = response?.data?.message || "Google sign-in was cancelled or failed";
    setError(msg);
    toast.error(msg);
  };

  return (
    <div className="min-h-screen bg-light-surface text-light-on-surface flex flex-col justify-center items-center px-gutter-md py-gutter-xl">
      {/* Brand Header */}
      <div className="w-full max-w-md flex items-center justify-between mb-gutter-lg">
        <Link to="/" className="flex items-center gap-gutter-sm">
          <span className="w-8 h-8 rounded bg-light-primary text-light-on-primary flex items-center justify-center">
            <GitCompareArrows className="w-4 h-4" strokeWidth={2.2} />
          </span>
          <span className="font-headline text-headline-sm text-light-on-surface">
            JobSync
          </span>
        </Link>
        <Link
          to="/browse-job"
          className="inline-flex items-center gap-1 font-label text-label-md text-light-on-surface-variant hover:text-light-primary transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Browse Jobs</span>
        </Link>
      </div>

      {/* Centered Auth Card */}
      <main className="w-full max-w-md bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-xl shadow-sm flex flex-col gap-gutter-lg">
        <div className="flex flex-col gap-gutter-xs text-center">
          <h1 className="font-headline text-headline-md text-light-on-surface">
            Welcome to JobSync
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant text-balance">
            Sign in or create an account to manage applications and roles.
          </p>
        </div>

        {/* Tabs: Sign In / Create Account */}
        <div className="w-full flex flex-col gap-gutter-lg">
          <div
            role="tablist"
            aria-label="Authentication mode"
            className="grid grid-cols-2 p-1 rounded bg-light-surface-container-low border border-light-outline-variant"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === "signin"}
              onClick={() => switchMode("signin")}
              className={`py-2 px-gutter-md rounded-sm font-headline text-label-lg transition-colors duration-state-change cursor-pointer ${
                mode === "signin"
                  ? "bg-light-surface-container-lowest text-light-on-surface shadow-sm"
                  : "text-light-on-surface-variant hover:text-light-on-surface"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "signup"}
              onClick={() => switchMode("signup")}
              className={`py-2 px-gutter-md rounded-sm font-headline text-label-lg transition-colors duration-state-change cursor-pointer ${
                mode === "signup"
                  ? "bg-light-surface-container-lowest text-light-on-surface shadow-sm"
                  : "text-light-on-surface-variant hover:text-light-on-surface"
              }`}
            >
              Create Account
            </button>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded border border-light-error/30 bg-light-error-container text-light-on-error-container px-3.5 py-2.5 flex items-start gap-2 font-body text-body-sm"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Role selector shown above Google button when creating account */}
          {mode === "signup" && (
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">
                I am joining as a
              </span>
              <div className="grid grid-cols-2 gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => setRole("seeker")}
                  className={`inline-flex items-center justify-center gap-gutter-xs py-2.5 px-3 rounded border font-headline text-label-md transition-colors cursor-pointer ${
                    role === "seeker"
                      ? "border-light-primary bg-light-primary-container text-light-on-primary-container"
                      : "border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:text-light-on-surface"
                  }`}
                >
                  <UserSearch className="w-4 h-4" />
                  <span>Job Seeker</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRole("employer")}
                  className={`inline-flex items-center justify-center gap-gutter-xs py-2.5 px-3 rounded border font-headline text-label-md transition-colors cursor-pointer ${
                    role === "employer"
                      ? "border-light-primary bg-light-primary-container text-light-on-primary-container"
                      : "border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:text-light-on-surface"
                  }`}
                >
                  <Building2 className="w-4 h-4" />
                  <span>Employer</span>
                </button>
              </div>
            </div>
          )}

          {/* Continue with Google */}
          <button
            type="button"
            disabled={googleLoading}
            onClick={handleGoogleContinue}
            title={
              isFirebaseConfigured
                ? "Sign in using your Google account"
                : "Configure VITE_FIREBASE_* env keys to enable Google Sign-In"
            }
            className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-headline text-label-lg hover:bg-light-surface-container-low transition-colors duration-state-change disabled:opacity-60 cursor-pointer"
          >
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
              />
            </svg>
            <span>
              {googleLoading ? "Connecting to Google..." : "Continue with Google"}
            </span>
          </button>

          <div className="relative flex items-center justify-center">
            <div className="w-full border-t border-light-outline-variant" />
            <span className="px-3 bg-light-surface-container-lowest font-body text-body-sm text-light-outline whitespace-nowrap">
              or use email or username
            </span>
            <div className="w-full border-t border-light-outline-variant" />
          </div>

          {mode === "signin" ? (
            <form onSubmit={handleSignIn} className="flex flex-col gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs w-full">
                <span className="font-label text-label-md text-light-on-surface">
                  Email or Username
                </span>
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="you@company.com or @username"
                  autoComplete="username"
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-2 focus:ring-light-primary-container focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-gutter-xs w-full">
                <span className="font-label text-label-md text-light-on-surface">
                  Password
                </span>
                <div className="relative flex items-center">
                  <input
                    type={showLoginPwd ? "text" : "password"}
                    required
                    minLength={6}
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md pr-10 py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-2 focus:ring-light-primary-container focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPwd((v) => !v)}
                    aria-label={showLoginPwd ? "Hide password" : "Show password"}
                    className="absolute right-3 text-light-outline hover:text-light-on-surface cursor-pointer"
                  >
                    {showLoginPwd ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </label>

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center px-gutter-lg py-2.5 rounded bg-light-primary text-light-on-primary font-headline text-label-lg shadow-sm hover:bg-brand-indigo-hover transition-colors duration-state-change disabled:opacity-60 cursor-pointer"
              >
                {submitting ? "Signing In..." : "Sign In to JobSync"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleSignUp} className="flex flex-col gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs w-full">
                <span className="font-label text-label-md text-light-on-surface">
                  Full Name
                </span>
                <input
                  type="text"
                  required
                  minLength={3}
                  value={fullname}
                  onChange={(e) => setFullname(e.target.value)}
                  placeholder="Elena Rostova"
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-2 focus:ring-light-primary-container focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-gutter-xs w-full">
                <span className="font-label text-label-md text-light-on-surface">
                  Username
                </span>
                <input
                  type="text"
                  required
                  minLength={3}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="@elena.rostova"
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-2 focus:ring-light-primary-container focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-gutter-xs w-full">
                <span className="font-label text-label-md text-light-on-surface">
                  Email Address
                </span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="elena@company.com"
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-2 focus:ring-light-primary-container focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-gutter-xs w-full">
                <span className="font-label text-label-md text-light-on-surface">
                  Password
                </span>
                <div className="relative flex items-center">
                  <input
                    type={showSignupPwd ? "text" : "password"}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="new-password"
                    placeholder="Minimum 6 characters"
                    className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md pr-10 py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-2 focus:ring-light-primary-container focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowSignupPwd((v) => !v)}
                    aria-label={showSignupPwd ? "Hide password" : "Show password"}
                    className="absolute right-3 text-light-outline hover:text-light-on-surface cursor-pointer"
                  >
                    {showSignupPwd ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </label>

              <label className="flex flex-col gap-gutter-xs w-full">
                <span className="font-label text-label-md text-light-on-surface">
                  Confirm Password
                </span>
                <input
                  type={showSignupPwd ? "text" : "password"}
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                  placeholder="Re-enter password"
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-2 focus:ring-light-primary-container focus:outline-none"
                />
              </label>

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center px-gutter-lg py-2.5 rounded bg-light-primary text-light-on-primary font-headline text-label-lg shadow-sm hover:bg-brand-indigo-hover transition-colors duration-state-change disabled:opacity-60 cursor-pointer"
              >
                {submitting ? "Creating Account..." : "Create Account"}
              </button>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}

export default AuthCard;
