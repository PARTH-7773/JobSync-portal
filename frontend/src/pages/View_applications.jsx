import { useContext, useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  FileText,
  Mail,
  Search,
  UserCheck,
  XCircle,
} from "lucide-react";
import Hearder from "../components/Hearder";
import Footer from "../components/Footer";
import JobsHook from "../hooks/jobs";
import { JobdataContext } from "../context/JobContext";
import { formatDate, formatRelativeDate, getInitials } from "../utils/utils";

const STATUS_BADGE = {
  pending: "bg-light-warning-container text-light-on-warning-container",
  reviewed: "bg-light-primary-container text-light-on-primary-container",
  accepted: "bg-light-secondary-container text-light-on-secondary-container",
  rejected: "bg-light-error-container text-light-on-error-container",
};

function View_applications() {
  const [searchParams, setSearchParams] = useSearchParams();
  const jobIdParam = searchParams.get("jobId") || "all";
  const { Applications } = useContext(JobdataContext);
  const { allApplications, updateApplicationStatus } = JobsHook();

  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    setLoading(true);
    allApplications(controller.signal).finally(() => {
      if (active && !controller.signal.aborted) setLoading(false);
    });
    return () => {
      active = false;
      controller.abort();
    };
  }, [allApplications]);

  const groups = useMemo(
    () => (Array.isArray(Applications) ? Applications : []),
    [Applications]
  );

  const flatApplications = useMemo(() => {
    const list = [];
    groups.forEach((group) => {
      (group.application || []).forEach((app) => {
        list.push({
          ...app,
          jobId: String(group._id),
          jobTitle: group.jobTitle,
          jobType: group.jobType,
          jobLocation: group.jobLocation,
          companyName: group.companyName,
        });
      });
    });
    return list;
  }, [groups]);

  const filtered = useMemo(() => {
    return flatApplications.filter((app) => {
      const matchJob = jobIdParam === "all" || app.jobId === jobIdParam;
      const matchStatus =
        statusFilter === "all" ||
        (app.status || "pending").toLowerCase() === statusFilter;
      const q = searchTerm.trim().toLowerCase();
      const matchSearch =
        !q ||
        (app.applicantName || "").toLowerCase().includes(q) ||
        (app.applicantEmail || "").toLowerCase().includes(q) ||
        (app.jobTitle || "").toLowerCase().includes(q);
      return matchJob && matchStatus && matchSearch;
    });
  }, [flatApplications, jobIdParam, statusFilter, searchTerm]);

  const selectedApp = useMemo(() => {
    if (filtered.length === 0) return null;
    return (
      filtered.find((a) => a.applicationId === selectedId) || filtered[0]
    );
  }, [filtered, selectedId]);

  const counts = useMemo(() => {
    const base = jobIdParam === "all"
      ? flatApplications
      : flatApplications.filter((a) => a.jobId === jobIdParam);
    return {
      total: base.length,
      pending: base.filter((a) => a.status === "pending").length,
      reviewed: base.filter((a) => a.status === "reviewed").length,
      accepted: base.filter((a) => a.status === "accepted").length,
    };
  }, [flatApplications, jobIdParam]);

  const handleStatusChange = async (applicationId, nextStatus) => {
    setUpdatingId(applicationId);
    await updateApplicationStatus(applicationId, nextStatus);
    setUpdatingId(null);
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <Hearder />

      <main className="flex-1 max-w-7xl w-full mx-auto px-gutter-md sm:px-gutter-lg py-gutter-xl flex flex-col gap-gutter-lg">
        {/* Top Bar */}
        <div className="flex flex-col gap-gutter-sm">
          <Link
            to="/employer-dashboard"
            className="inline-flex items-center gap-1.5 font-label text-label-md text-light-on-surface-variant hover:text-light-primary w-fit"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Employer Dashboard</span>
          </Link>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
            <div>
              <h1 className="font-headline text-headline-lg text-light-on-surface">
                Candidate Applications
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Review cover letters and update hiring pipeline decisions.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-gutter-sm">
              <div className="relative flex items-center">
                <Search className="w-4 h-4 text-light-outline absolute left-3 pointer-events-none" />
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search applicant or role..."
                  className="rounded border border-light-outline-variant bg-light-surface-container-lowest pl-9 pr-3 py-2 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none"
                />
              </div>

              <select
                value={jobIdParam}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === "all") setSearchParams({});
                  else setSearchParams({ jobId: val });
                }}
                className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
              >
                <option value="all">All Jobs</option>
                {groups.map((g) => (
                  <option key={g._id} value={g._id}>
                    {g.jobTitle} ({g.totalApplications})
                  </option>
                ))}
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
              >
                <option value="all">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="reviewed">Reviewed</option>
                <option value="accepted">Accepted</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
          </div>
        </div>

        {/* Mini KPI Strip */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md">
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md">
            <p className="font-label text-label-md text-light-on-surface-variant">
              Total Applicants
            </p>
            <p className="font-headline text-headline-md text-light-on-surface tabular-nums mt-1">
              {counts.total}
            </p>
          </div>
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md">
            <p className="font-label text-label-md text-light-on-surface-variant">
              Pending Review
            </p>
            <p className="font-headline text-headline-md text-light-warning tabular-nums mt-1">
              {counts.pending}
            </p>
          </div>
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md">
            <p className="font-label text-label-md text-light-on-surface-variant">
              Reviewed / Shortlisted
            </p>
            <p className="font-headline text-headline-md text-light-primary tabular-nums mt-1">
              {counts.reviewed}
            </p>
          </div>
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md">
            <p className="font-label text-label-md text-light-on-surface-variant">
              Accepted
            </p>
            <p className="font-headline text-headline-md text-light-secondary tabular-nums mt-1">
              {counts.accepted}
            </p>
          </div>
        </section>

        {/* Master-Detail Split View */}
        {loading ? (
          <div className="h-80 rounded-md border border-light-outline-variant bg-light-surface-container-lowest animate-pulse" />
        ) : filtered.length === 0 ? (
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
            <FileText className="w-8 h-8 text-light-outline" />
            <h2 className="font-headline text-title-md text-light-on-surface">
              No applications match these filters
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant max-w-md">
              When candidates apply to your posted roles, their profiles and
              cover letters will appear here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
            {/* Left Applicant List */}
            <div className="lg:col-span-5 flex flex-col gap-gutter-sm">
              {filtered.map((app) => {
                const isSelected =
                  selectedApp?.applicationId === app.applicationId;
                return (
                  <button
                    key={app.applicationId}
                    type="button"
                    onClick={() => setSelectedId(app.applicationId)}
                    className={`w-full text-left bg-light-surface-container-lowest border rounded-md p-gutter-md transition-colors duration-state-change cursor-pointer flex items-start justify-between gap-gutter-sm ${
                      isSelected
                        ? "border-light-primary ring-2 ring-light-primary-container"
                        : "border-light-outline-variant hover:border-light-primary/60"
                    }`}
                  >
                    <div className="flex items-start gap-gutter-sm min-w-0">
                      {app.applicantAvatar ? (
                        <img
                          src={app.applicantAvatar}
                          alt={app.applicantName}
                          className="w-10 h-10 rounded-full object-cover border border-light-outline-variant shrink-0"
                        />
                      ) : (
                        <span className="w-10 h-10 rounded-full bg-light-primary-container text-light-on-primary-container flex items-center justify-center font-headline text-label-md shrink-0">
                          {getInitials(app.applicantName)}
                        </span>
                      )}
                      <div className="min-w-0">
                        <p className="font-headline text-title-md text-light-on-surface truncate">
                          {app.applicantName}
                        </p>
                        <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                          {app.jobTitle}
                        </p>
                        <p className="font-body text-body-sm text-light-outline mt-0.5">
                          Applied {formatRelativeDate(app.appliedAt)}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`px-2.5 py-0.5 rounded-full font-label text-label-sm capitalize shrink-0 ${
                        STATUS_BADGE[app.status] || STATUS_BADGE.pending
                      }`}
                    >
                      {app.status}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Right Selected Applicant Inspector */}
            {selectedApp && (
              <section className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-xl shadow-sm flex flex-col gap-gutter-lg lg:sticky lg:top-24">
                <header className="flex flex-wrap items-start justify-between gap-gutter-md pb-gutter-md border-b border-light-outline-variant">
                  <div className="flex items-center gap-gutter-md">
                    {selectedApp.applicantAvatar ? (
                      <img
                        src={selectedApp.applicantAvatar}
                        alt={selectedApp.applicantName}
                        className="w-14 h-14 rounded-full object-cover border border-light-outline-variant"
                      />
                    ) : (
                      <span className="w-14 h-14 rounded-full bg-light-primary-container text-light-on-primary-container flex items-center justify-center font-headline text-headline-sm">
                        {getInitials(selectedApp.applicantName)}
                      </span>
                    )}
                    <div className="flex flex-col gap-gutter-xs">
                      <h2 className="font-headline text-headline-md text-light-on-surface">
                        {selectedApp.applicantName}
                      </h2>
                      <div className="flex flex-wrap items-center gap-gutter-md text-light-on-surface-variant font-body text-body-sm">
                        <span className="inline-flex items-center gap-1">
                          <Mail className="w-3.5 h-3.5" />
                          {selectedApp.applicantEmail}
                        </span>
                        {selectedApp.applicantUsername && (
                          <span className="font-mono text-mono-sm text-light-primary">
                            @{selectedApp.applicantUsername}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <span
                    className={`px-3 py-1 rounded-full font-label text-label-sm capitalize ${
                      STATUS_BADGE[selectedApp.status] || STATUS_BADGE.pending
                    }`}
                  >
                    {selectedApp.status}
                  </span>
                </header>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md bg-light-surface rounded p-gutter-md border border-light-outline-variant">
                  <div>
                    <p className="font-label text-label-sm text-light-outline">
                      Applied Role
                    </p>
                    <p className="font-headline text-label-lg text-light-on-surface">
                      {selectedApp.jobTitle}
                    </p>
                  </div>
                  <div>
                    <p className="font-label text-label-sm text-light-outline">
                      Submitted On
                    </p>
                    <p className="font-body text-body-md text-light-on-surface">
                      {formatDate(selectedApp.appliedAt)}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-gutter-xs">
                  <h3 className="font-headline text-title-md text-light-on-surface">
                    Cover Letter
                  </h3>
                  <div className="rounded border border-light-outline-variant bg-light-surface p-gutter-md font-body text-body-md text-light-on-surface-variant whitespace-pre-line leading-relaxed">
                    {selectedApp.cover_letter}
                  </div>
                </div>

                {/* Decision Action Bar */}
                <div className="flex flex-wrap items-center gap-gutter-sm pt-gutter-md border-t border-light-outline-variant">
                  <button
                    type="button"
                    disabled={updatingId === selectedApp.applicationId}
                    onClick={() =>
                      handleStatusChange(selectedApp.applicationId, "reviewed")
                    }
                    className="inline-flex items-center gap-1.5 px-gutter-md py-2 rounded bg-light-primary-container text-light-on-primary-container hover:bg-light-tertiary-container font-headline text-label-md transition-colors cursor-pointer disabled:opacity-60"
                  >
                    <Clock className="w-4 h-4" />
                    <span>Mark Reviewed</span>
                  </button>
                  <button
                    type="button"
                    disabled={updatingId === selectedApp.applicationId}
                    onClick={() =>
                      handleStatusChange(selectedApp.applicationId, "accepted")
                    }
                    className="inline-flex items-center gap-1.5 px-gutter-md py-2 rounded bg-light-secondary text-light-on-secondary hover:opacity-90 font-headline text-label-md transition-opacity cursor-pointer disabled:opacity-60"
                  >
                    <UserCheck className="w-4 h-4" />
                    <span>Accept Candidate</span>
                  </button>
                  <button
                    type="button"
                    disabled={updatingId === selectedApp.applicationId}
                    onClick={() =>
                      handleStatusChange(selectedApp.applicationId, "rejected")
                    }
                    className="inline-flex items-center gap-1.5 px-gutter-md py-2 rounded border border-light-error/30 bg-light-error-container text-light-on-error-container hover:bg-light-error hover:text-light-on-error font-headline text-label-md transition-colors cursor-pointer disabled:opacity-60"
                  >
                    <XCircle className="w-4 h-4" />
                    <span>Reject</span>
                  </button>
                  {selectedApp.status !== "pending" && (
                    <button
                      type="button"
                      disabled={updatingId === selectedApp.applicationId}
                      onClick={() =>
                        handleStatusChange(selectedApp.applicationId, "pending")
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container-low font-label text-label-md cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Reset Pending</span>
                    </button>
                  )}
                </div>
              </section>
            )}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

export default View_applications;
