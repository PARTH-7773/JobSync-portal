import { useContext, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  BadgeCheck,
  Building2,
  Edit3,
  Lock,
  Save,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import Hearder from "../components/Hearder";
import Footer from "../components/Footer";
import { UserDataContext } from "../context/UserContext";
import useAuth from "../hooks/useAuth";
import useCompany from "../hooks/company";
import { getInitials } from "../utils/utils";

function Profile() {
  const { user, seekerProfile } = useContext(UserDataContext);
  const {
    getSeekerProfile,
    updateSeekerProfile,
    updateAccount,
    loginWithGoogle,
  } = useAuth();
  const { getComapanyProfile, data: companyData } = useCompany();

  const [editingAccount, setEditingAccount] = useState(false);
  const [fullname, setFullname] = useState("");
  const [phone, setPhone] = useState("");

  const [skills, setSkills] = useState("");
  const [education, setEducation] = useState("");
  const [experience, setExperience] = useState("");
  const [savingSeeker, setSavingSeeker] = useState(false);
  const [linkingGoogle, setLinkingGoogle] = useState(false);

  useEffect(() => {
    if (user) {
      setFullname(user.fullname || "");
      setPhone(user.phone || "");
    }
  }, [user]);

  useEffect(() => {
    if (!user) return;
    const controller = new AbortController();
    if (user.role === "seeker") {
      getSeekerProfile(controller.signal);
    } else if (user.role === "employer") {
      getComapanyProfile(controller.signal);
    }
    return () => controller.abort();
  }, [user, getSeekerProfile, getComapanyProfile]);
  useEffect(() => {
    if (seekerProfile) {
      setSkills(seekerProfile.skills || "");
      setEducation(seekerProfile.education || "");
      setExperience(seekerProfile.experience || "");
    }
  }, [seekerProfile]);

  const providers = useMemo(() => {
    if (Array.isArray(user?.authProviders) && user.authProviders.length > 0) {
      return user.authProviders;
    }
    return user?.googleUid ? ["google"] : ["local"];
  }, [user]);

  const hasLocal = providers.includes("local");
  const hasGoogle = providers.includes("google");

  const profileCompleteness = useMemo(() => {
    if (user?.role !== "seeker") return 100;
    let score = 20; // account exists
    if (user?.phone) score += 20;
    if (skills?.trim()) score += 20;
    if (education?.trim()) score += 20;
    if (experience?.trim()) score += 20;
    return score;
  }, [user, skills, education, experience]);

  const handleAccountSave = async (e) => {
    e.preventDefault();
    const res = await updateAccount({ fullname, phone });
    if (res?.success) {
      setEditingAccount(false);
    }
  };

  const handleSeekerSave = async (e) => {
    e.preventDefault();
    if (!skills.trim() || !education.trim() || !experience.trim()) {
      toast.error("Please fill in skills, education, and experience.");
      return;
    }
    setSavingSeeker(true);
    await updateSeekerProfile({
      phone,
      skills: skills.trim(),
      education: education.trim(),
      experience: experience.trim(),
    });
    setSavingSeeker(false);
  };

  const handleConnectGoogle = async () => {
    setLinkingGoogle(true);
    const res = await loginWithGoogle(user?.role || "seeker");
    setLinkingGoogle(false);
    if (res?.status === 200 && res?.data?.success) {
      toast.success("Google account connected");
    } else if (res?.data?.message) {
      toast.error(res.data.message);
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <Hearder />

      <main className="flex-1 max-w-4xl w-full mx-auto px-gutter-md sm:px-gutter-lg py-gutter-xl flex flex-col gap-gutter-lg">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg text-light-on-surface">
            User Profile
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Manage your JobSync identity, role details, and connected sign-in
            providers.
          </p>
        </div>

        {/* Identity Card */}
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-xl shadow-sm flex flex-col gap-gutter-lg">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-lg">
            <div className="flex flex-col sm:flex-row sm:items-center gap-gutter-lg">
              {user.avatar ? (
                <img
                  src={user?.avatar}
                  alt={user?.fullname}
                  className="w-20 h-20 rounded-full object-cover border border-light-outline-variant shrink-0"
                />
              ) : (
                <span className="w-20 h-20 rounded-full bg-light-primary-container text-light-on-primary-container flex items-center justify-center font-headline text-headline-md border border-light-outline-variant shrink-0">
                  {getInitials(user.fullname || user.email)}
                </span>
              )}

              <div className="flex flex-col gap-gutter-xs">
                <div className="flex flex-wrap items-center gap-gutter-sm">
                  <h2 className="font-headline text-headline-md text-light-on-surface">
                    {user.fullname}
                  </h2>
                  <span
                    role="status"
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm capitalize"
                  >
                    <BadgeCheck className="w-3.5 h-3.5" />
                    <span>
                      {user.role === "seeker" ? "Job Seeker" : user.role}
                    </span>
                  </span>
                </div>
                <p className="font-mono text-mono-sm text-light-primary">
                  @{user.username}
                </p>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  {user.email}
                  {user.phone ? ` · ${user.phone}` : ""}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setEditingAccount((v) => !v)}
              className="self-start sm:self-center inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant font-headline text-label-lg hover:bg-light-surface-container-low transition-colors duration-state-change cursor-pointer"
            >
              {editingAccount ? (
                <>
                  <X className="w-4 h-4" />
                  <span>Cancel</span>
                </>
              ) : (
                <>
                  <Edit3 className="w-4 h-4" />
                  <span>Edit Profile</span>
                </>
              )}
            </button>
          </div>

          {editingAccount && (
            <form
              onSubmit={handleAccountSave}
              className="pt-gutter-md border-t border-light-outline-variant grid grid-cols-1 sm:grid-cols-2 gap-gutter-md"
            >
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface">
                  Full Name
                </span>
                <input
                  type="text"
                  required
                  minLength={3}
                  value={fullname}
                  onChange={(e) => setFullname(e.target.value)}
                  className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface">
                  Phone Number
                </span>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 (555) 000-0000"
                  className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                />
              </label>

              <div className="sm:col-span-2 flex justify-end">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-gutter-lg py-2 rounded bg-light-primary text-light-on-primary font-headline text-label-lg hover:bg-brand-indigo-hover cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Identity</span>
                </button>
              </div>
            </form>
          )}
        </section>

        {/* Connected Sign-In Providers */}
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-xl shadow-sm flex flex-col gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              Connected Sign-In Providers
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              You can sign in to JobSync using any connected method below.
            </p>
          </div>

          <div className="divide-y divide-light-outline-variant border-t border-light-outline-variant">
            {/* Local Email / Username + Password */}
            <div className="py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
              <div className="flex items-center gap-gutter-md">
                <div className="w-10 h-10 rounded bg-light-primary-container text-light-on-primary-container flex items-center justify-center shrink-0">
                  <Lock className="w-5 h-5" />
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <div className="flex items-center gap-gutter-sm">
                    <h3 className="font-headline text-title-md text-light-on-surface">
                      Email / Username &amp; Password
                    </h3>
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                        hasLocal
                          ? "bg-light-secondary-container text-light-on-secondary-container"
                          : "bg-light-surface-container-low text-light-on-surface-variant"
                      }`}
                    >
                      {hasLocal ? "Connected" : "Not configured"}
                    </span>
                  </div>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {user.email} · @{user.username}
                  </p>
                </div>
              </div>
            </div>

            {/* Google Provider */}
            <div className="py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
              <div className="flex items-center gap-gutter-md">
                <div className="w-10 h-10 rounded bg-light-surface-container-low border border-light-outline-variant flex items-center justify-center shrink-0">
                  <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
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
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <div className="flex items-center gap-gutter-sm">
                    <h3 className="font-headline text-title-md text-light-on-surface">
                      Google
                    </h3>
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                        hasGoogle
                          ? "bg-light-secondary-container text-light-on-secondary-container"
                          : "bg-light-surface-container-low text-light-on-surface-variant"
                      }`}
                    >
                      {hasGoogle ? "Connected" : "Not connected"}
                    </span>
                  </div>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {hasGoogle
                      ? `${user.email} · Single Sign-On enabled`
                      : "Link your Google account for one-click sign-in."}
                  </p>
                </div>
              </div>

              {!hasGoogle && (
                <button
                  type="button"
                  disabled={linkingGoogle}
                  onClick={handleConnectGoogle}
                  className="px-3 py-1.5 rounded border border-light-outline-variant text-light-on-surface font-label text-label-md hover:bg-light-surface-container-low transition-colors cursor-pointer disabled:opacity-60"
                >
                  {linkingGoogle ? "Connecting..." : "Connect Google"}
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Seeker Resume & Professional Details */}
        {user.role === "seeker" && (
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-xl shadow-sm flex flex-col gap-gutter-lg">
            <div className="flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between">
                <h2 className="font-headline text-headline-sm text-light-on-surface">
                  Candidate Profile &amp; Strength
                </h2>
                <span className="font-headline text-label-lg text-light-primary tabular-nums">
                  {profileCompleteness}%
                </span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-light-surface-container-low overflow-hidden">
                <div
                  className="h-full bg-light-primary transition-all duration-300"
                  style={{ width: `${profileCompleteness}%` }}
                />
              </div>
            </div>

            <form
              onSubmit={handleSeekerSave}
              className="flex flex-col gap-gutter-md"
            >
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface">
                  Key Skills{" "}
                  <span className="text-light-outline font-normal">
                    (comma separated)
                  </span>
                </span>
                <input
                  type="text"
                  required
                  value={skills}
                  onChange={(e) => setSkills(e.target.value)}
                  placeholder="React, TypeScript, Node.js, Tailwind CSS"
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-2 focus:ring-light-primary-container focus:outline-none"
                />
              </label>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-light-on-surface">
                    Education History
                  </span>
                  <textarea
                    rows={4}
                    required
                    value={education}
                    onChange={(e) => setEducation(e.target.value)}
                    placeholder="B.Tech in Computer Science, University..."
                    className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest p-3 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-2 focus:ring-light-primary-container focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-light-on-surface">
                    Work Experience
                  </span>
                  <textarea
                    rows={4}
                    required
                    value={experience}
                    onChange={(e) => setExperience(e.target.value)}
                    placeholder="Frontend Engineer at LinearScale (2 years)..."
                    className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest p-3 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-2 focus:ring-light-primary-container focus:outline-none"
                  />
                </label>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={savingSeeker}
                  className="inline-flex items-center gap-2 px-gutter-lg py-2.5 rounded bg-light-primary text-light-on-primary font-headline text-label-lg hover:bg-brand-indigo-hover transition-colors disabled:opacity-60 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>{savingSeeker ? "Saving..." : "Save Changes"}</span>
                </button>
              </div>
            </form>
          </section>
        )}

        {/* Employer Company Quick Link */}
        {user.role === "employer" && (
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-xl shadow-sm flex flex-wrap items-center justify-between gap-gutter-md">
            <div className="flex items-center gap-gutter-md">
              <div className="w-11 h-11 rounded bg-light-primary-container text-light-on-primary-container flex items-center justify-center shrink-0">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-headline text-title-md text-light-on-surface">
                  {companyData?.company_name || "Company Profile"}
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {companyData
                    ? `${companyData.industry} · ${companyData.location}`
                    : "Configure your hiring company details to publish jobs."}
                </p>
              </div>
            </div>
            <Link
              to="/company-profile"
              className="px-gutter-md py-2 rounded border border-light-outline-variant text-light-on-surface font-headline text-label-lg hover:bg-light-surface-container-low"
            >
              Manage Company Profile
            </Link>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}

export default Profile;
