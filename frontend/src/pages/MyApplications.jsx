import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Briefcase, MapPin } from "lucide-react";
import Hearder from "../components/Hearder";
import Footer from "../components/Footer";
import { JobdataContext } from "../context/JobContext";
import JobsHook from "../hooks/jobs";
import { formatDate, getInitials } from "../utils/utils";

const STATUS_STYLES = {
  pending: "bg-light-warning-container text-light-on-warning-container",
  reviewed: "bg-light-primary-container text-light-on-primary-container",
  accepted: "bg-light-secondary-container text-light-on-secondary-container",
  rejected: "bg-light-error-container text-light-on-error-container",
};

function MyApplications() {
  const { seekerJobApplications } = useContext(JobdataContext);
  const { getAllApplication } = JobsHook();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    setLoading(true);
    getAllApplication(controller.signal).finally(() => {
      if (active && !controller.signal.aborted) setLoading(false);
    });
    return () => {
      active = false;
      controller.abort();
    };
  }, [getAllApplication]);

  const applications = Array.isArray(seekerJobApplications)
    ? seekerJobApplications
    : [];

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <Hearder />

      <main className="flex-1 max-w-7xl w-full mx-auto px-gutter-md sm:px-gutter-lg py-gutter-xl flex flex-col gap-gutter-lg">
        <div className="flex flex-wrap items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <h1 className="font-headline text-headline-lg text-light-on-surface">
              My Applications
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Track the real-time status of your submitted job applications.
            </p>
          </div>
          <Link
            to="/browse-job"
            className="inline-flex items-center gap-1.5 font-headline text-label-lg text-light-primary hover:underline"
          >
            <span>Browse more roles</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-52 rounded-md border border-light-outline-variant bg-light-surface-container-lowest animate-pulse"
              />
            ))}
          </div>
        ) : applications.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-md items-stretch">
            {applications.map((app) => {
              const job = app.job_detail || {};
              const companyName =
                job.company_detail?.company_name || "Hiring Team";
              const status = (app.status || "pending").toLowerCase();
              return (
                <article
                  key={app._id}
                  className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md"
                >
                  <div className="flex flex-col gap-gutter-md">
                    <header className="flex items-start justify-between gap-gutter-sm">
                      <div className="flex items-center gap-gutter-sm">
                        <div className="w-10 h-10 rounded bg-light-primary-container text-light-on-primary-container flex items-center justify-center font-headline text-label-lg shrink-0">
                          {getInitials(companyName)}
                        </div>
                        <div>
                          <p className="font-label text-label-md text-light-on-surface-variant">
                            {companyName}
                          </p>
                          <p className="font-body text-body-sm text-light-outline capitalize">
                            {job.job_type || "Full-time"}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`px-2.5 py-0.5 rounded-full font-label text-label-sm capitalize ${
                          STATUS_STYLES[status] || STATUS_STYLES.pending
                        }`}
                      >
                        {status}
                      </span>
                    </header>

                    <h2 className="font-headline text-title-md text-light-on-surface">
                      {job.title || "Untitled Position"}
                    </h2>

                    <div className="flex flex-col gap-gutter-xs text-light-on-surface-variant">
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-light-outline shrink-0" />
                        <span className="font-body text-body-sm">
                          {job.location || "Remote"}
                        </span>
                      </div>
                      <p className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                        {job.salary_range}
                      </p>
                    </div>
                  </div>

                  <footer className="flex items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
                    <span className="font-body text-body-sm text-light-outline">
                      Applied {formatDate(app.applied_date || app.createdAt)}
                    </span>
                    <Link
                      to={`/job-details/${app.job_id}`}
                      className="font-headline text-label-md text-light-primary hover:underline"
                    >
                      View Job
                    </Link>
                  </footer>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
            <Briefcase className="w-8 h-8 text-light-outline" />
            <h2 className="font-headline text-title-md text-light-on-surface">
              No applications submitted yet
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant max-w-md">
              Explore open roles and submit your first application to track it
              here.
            </p>
            <Link
              to="/browse-job"
              className="mt-2 px-gutter-lg py-2.5 rounded bg-light-primary text-light-on-primary font-headline text-label-lg hover:bg-brand-indigo-hover"
            >
              Browse Open Jobs
            </Link>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

export default MyApplications;
