import { useContext, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BadgeCheck,
  Bookmark,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  MapPin,
  Wallet,
} from "lucide-react";
import Hearder from "../components/Hearder";
import Footer from "../components/Footer";
import { UserDataContext } from "../context/UserContext";
import JobsHook from "../hooks/jobs";
import api from "../lib/api";
import { formatRelativeDate, getInitials } from "../utils/utils";

function JobDetails() {
  const { id } = useParams();
  const { user } = useContext(UserDataContext);
  const { getJobById, applyJob } = JobsHook();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [alreadyApplied, setAlreadyApplied] = useState(false);
  const [coverLetter, setCoverLetter] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    const loadJob = async () => {
      setLoading(true);
      try {
        const fetched = await getJobById(id, controller.signal);
        if (active) setJob(fetched);
      } catch {
        if (active && !controller.signal.aborted) setJob(null);
      } finally {
        if (active && !controller.signal.aborted) setLoading(false);
      }
    };

    loadJob();
    return () => {
      active = false;
      controller.abort();
    };
  }, [id, getJobById]);

  useEffect(() => {
    if (!user || user.role !== "seeker" || !id) return;
    const controller = new AbortController();
    let active = true;

    api
      .get(`/api/v1/application/me-applied/${id}`, {
        signal: controller.signal,
      })
      .then(({ data }) => {
        if (active && data?.success) {
          setAlreadyApplied(true);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
      controller.abort();
    };
  }, [id, user]);

  const handleApplication = async (e) => {
    e.preventDefault();
    if (!job || submitting) return;
    setSubmitting(true);
    const res = await applyJob({
      job_id: job._id,
      cover_letter: coverLetter,
    });
    if (res?.success) {
      setAlreadyApplied(true);
    }
    setSubmitting(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-light-surface">
        <Hearder />
        <main className="flex-1 max-w-7xl w-full mx-auto px-gutter-md sm:px-gutter-lg py-gutter-xl">
          <div className="h-80 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest animate-pulse" />
        </main>
        <Footer />
      </div>
    );
  }

  if (!job) {
    return (
      <div className="min-h-screen flex flex-col bg-light-surface">
        <Hearder />
        <main className="flex-1 max-w-3xl w-full mx-auto px-gutter-md py-gutter-xl flex flex-col items-center justify-center text-center gap-gutter-md">
          <h1 className="font-headline text-headline-lg text-light-on-surface">
            Job not found
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            This role may have been closed or removed by the hiring team.
          </p>
          <Link
            to="/browse-job"
            className="inline-flex items-center gap-2 px-gutter-lg py-2.5 rounded bg-light-primary text-light-on-primary font-headline text-label-lg"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Browse Jobs
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  const company = job.company_detail || {};
  const companyName = company.company_name || "Hiring Team";
  const requirementLines = (job.requirements || "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <Hearder />

      <main className="flex-1 max-w-7xl w-full mx-auto px-gutter-md sm:px-gutter-lg py-gutter-xl flex flex-col gap-gutter-lg">
        <div>
          <Link
            to="/browse-job"
            className="inline-flex items-center gap-1.5 font-label text-label-lg text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Browse Jobs</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
          {/* Left Main Role Detail */}
          <section className="lg:col-span-8 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-xl shadow-sm flex flex-col gap-gutter-xl">
            <header className="flex flex-col gap-gutter-md pb-gutter-lg border-b border-light-outline-variant">
              <div className="flex flex-wrap items-start justify-between gap-gutter-md">
                <div className="flex items-start gap-gutter-md">
                  <div className="w-14 h-14 rounded-md bg-light-primary-container text-light-on-primary-container flex items-center justify-center font-headline text-headline-sm shrink-0">
                    {getInitials(companyName)}
                  </div>
                  <div className="flex flex-col gap-gutter-xs">
                    <div className="flex flex-wrap items-center gap-gutter-sm">
                      <h1 className="font-headline text-headline-lg text-light-on-surface">
                        {job.title}
                      </h1>
                      <span
                        role="status"
                        className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm"
                      >
                        <BadgeCheck className="w-3.5 h-3.5" />
                        <span>Verified Employer</span>
                      </span>
                    </div>
                    <p className="font-body text-body-lg text-light-on-surface-variant">
                      {companyName} · {job.location}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-gutter-lg pt-gutter-xs">
                <div className="flex items-center gap-1.5 text-light-on-surface">
                  <Wallet className="w-4 h-4 text-light-outline" />
                  <span className="font-mono text-mono-sm tabular-nums">
                    {job.salary_range}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-light-on-surface-variant">
                  <Clock className="w-4 h-4 text-light-outline" />
                  <span className="font-body text-body-md capitalize">
                    {job.job_type}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-light-on-surface-variant">
                  <MapPin className="w-4 h-4 text-light-outline" />
                  <span className="font-body text-body-md">{job.location}</span>
                </div>
                <div className="flex items-center gap-1.5 text-light-on-surface-variant">
                  <Calendar className="w-4 h-4 text-light-outline" />
                  <span className="font-body text-body-md">
                    Posted {formatRelativeDate(job.createdAt || job.posted_date)}
                  </span>
                </div>
              </div>
            </header>

            {alreadyApplied && (
              <div
                role="status"
                className="rounded-md border border-brand-emerald bg-light-secondary-container p-gutter-md flex items-start gap-gutter-sm"
              >
                <CheckCircle2 className="w-5 h-5 text-light-on-secondary-container shrink-0 mt-0.5" />
                <div className="flex flex-col gap-gutter-xs">
                  <h2 className="font-headline text-title-md text-light-on-secondary-container">
                    Application Submitted
                  </h2>
                  <p className="font-body text-body-md text-light-on-secondary-container">
                    Your profile and cover letter were sent to {companyName}. Track
                    status updates anytime in{" "}
                    <Link
                      to="/my-applications"
                      className="underline font-semibold"
                    >
                      My Applications
                    </Link>
                    .
                  </p>
                </div>
              </div>
            )}

            <section className="flex flex-col gap-gutter-sm">
              <h2 className="font-headline text-headline-sm text-light-on-surface">
                Role Summary
              </h2>
              <p className="font-body text-body-lg text-light-on-surface-variant max-w-prose whitespace-pre-line">
                {job.description}
              </p>
            </section>

            <section className="flex flex-col gap-gutter-sm">
              <h2 className="font-headline text-headline-sm text-light-on-surface">
                Skills &amp; Requirements
              </h2>
              {requirementLines.length > 1 ? (
                <ul className="flex flex-col gap-gutter-sm list-disc pl-5 text-light-on-surface-variant font-body text-body-md max-w-prose">
                  {requirementLines.map((line, i) => (
                    <li key={i}>{line.replace(/^[-•*]\s*/, "")}</li>
                  ))}
                </ul>
              ) : (
                <p className="font-body text-body-md text-light-on-surface-variant max-w-prose whitespace-pre-line">
                  {job.requirements}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-gutter-xs pt-gutter-xs">
                <span className="px-3 py-1 rounded-full bg-light-surface-container-low text-light-on-surface font-label text-label-md capitalize">
                  {job.category === "eduction"
                    ? "education"
                    : job.category === "headlthcare"
                    ? "healthcare"
                    : job.category}
                </span>
                <span className="px-3 py-1 rounded-full bg-light-surface-container-low text-light-on-surface font-label text-label-md capitalize">
                  {job.job_type}
                </span>
              </div>
            </section>
          </section>

          {/* Right Apply CTA & Company Snapshot */}
          <aside className="lg:col-span-4 flex flex-col gap-gutter-lg lg:sticky lg:top-24">
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
              <h2 className="font-headline text-title-md text-light-on-surface">
                {alreadyApplied ? "Application Status" : "Ready to apply?"}
              </h2>

              {!user ? (
                <>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    Sign in as a Job Seeker to submit your application and track
                    responses in real time.
                  </p>
                  <Link
                    to="/signIn"
                    className="w-full inline-flex items-center justify-center px-gutter-lg py-3 rounded bg-light-primary text-light-on-primary font-headline text-label-lg shadow-sm hover:bg-brand-indigo-hover transition-colors"
                  >
                    Sign In to Apply
                  </Link>
                </>
              ) : user.role !== "seeker" ? (
                <p className="font-body text-body-md text-light-on-surface-variant">
                  You are signed in as an <strong>Employer</strong> (@
                  {user.username}). Switch to a Job Seeker account to apply for
                  roles.
                </p>
              ) : alreadyApplied ? (
                <div className="flex flex-col gap-gutter-sm">
                  <button
                    type="button"
                    disabled
                    className="w-full inline-flex items-center justify-center gap-2 px-gutter-lg py-3 rounded bg-light-surface-container text-light-outline font-headline text-label-lg cursor-not-allowed"
                  >
                    <CheckCircle2 className="w-4 h-4 text-brand-emerald" />
                    Application Submitted
                  </button>
                  <Link
                    to="/my-applications"
                    className="w-full inline-flex items-center justify-center px-gutter-md py-2.5 rounded border border-light-outline-variant text-light-on-surface font-headline text-label-lg hover:bg-light-surface-container-low transition-colors"
                  >
                    View My Applications
                  </Link>
                </div>
              ) : (
                <form
                  onSubmit={handleApplication}
                  className="flex flex-col gap-gutter-md"
                >
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    Applying as{" "}
                    <strong className="text-light-on-surface">
                      {user.fullname}
                    </strong>{" "}
                    (@{user.username}) with your saved JobSync profile.
                  </p>

                  <label className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-md text-light-on-surface">
                      Cover Letter
                    </span>
                    <textarea
                      rows={5}
                      required
                      minLength={10}
                      value={coverLetter}
                      onChange={(e) => setCoverLetter(e.target.value)}
                      placeholder="Introduce yourself and highlight relevant experience (min. 10 characters)..."
                      className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest p-3 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-2 focus:ring-light-primary-container focus:outline-none"
                    />
                  </label>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded bg-light-primary text-light-on-primary font-headline text-label-lg shadow-sm hover:bg-brand-indigo-hover transition-colors disabled:opacity-60 cursor-pointer"
                  >
                    {submitting ? "Submitting..." : "Apply Now"}
                  </button>
                </form>
              )}

              <button
                type="button"
                onClick={() => setSaved((s) => !s)}
                className={`w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded border font-headline text-label-lg transition-colors cursor-pointer ${
                  saved
                    ? "bg-light-primary-container border-light-primary text-light-on-primary-container"
                    : "bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant hover:bg-light-surface-container-low"
                }`}
              >
                <Bookmark
                  className="w-4 h-4"
                  fill={saved ? "currentColor" : "none"}
                />
                <span>{saved ? "Role Saved" : "Save Role"}</span>
              </button>
            </div>

            {/* Company Snapshot */}
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between gap-gutter-sm">
                <h2 className="font-headline text-title-md text-light-on-surface">
                  Company Snapshot
                </h2>
                <span className="px-2.5 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                  Verified
                </span>
              </div>
              <p className="font-body text-body-md text-light-on-surface-variant">
                {company.description ||
                  "Verified employer hiring directly on JobSync."}
              </p>
              <dl className="grid grid-cols-2 gap-gutter-md pt-gutter-sm border-t border-light-outline-variant">
                <div>
                  <dt className="font-label text-label-sm text-light-outline">
                    Industry
                  </dt>
                  <dd className="font-body text-body-md text-light-on-surface capitalize">
                    {company.industry || "Technology"}
                  </dd>
                </div>
                <div>
                  <dt className="font-label text-label-sm text-light-outline">
                    Headquarters
                  </dt>
                  <dd className="font-body text-body-md text-light-on-surface">
                    {company.location || job.location}
                  </dd>
                </div>
                {company.website && (
                  <div className="col-span-2">
                    <dt className="font-label text-label-sm text-light-outline">
                      Website
                    </dt>
                    <dd className="font-body text-body-md">
                      <a
                        href={
                          company.website.startsWith("http")
                            ? company.website
                            : `https://${company.website}`
                        }
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-light-primary hover:underline"
                      >
                        <span>{company.website}</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </dd>
                  </div>
                )}
              </dl>
            </div>
          </aside>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default JobDetails;
