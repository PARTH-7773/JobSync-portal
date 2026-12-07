import { useContext, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Briefcase,
  Building2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Eye,
  Plus,
  Trash2,
  Users,
  CheckCircle2,
} from "lucide-react";
import Hearder from "../components/Hearder";
import Footer from "../components/Footer";
import useCompany from "../hooks/company";
import JobsHook from "../hooks/jobs";
import { JobdataContext } from "../context/JobContext";
import { formatDate, formatRelativeDate, getInitials } from "../utils/utils";

const PAGE_SIZE = 5;

const STATUS_BADGE = {
  pending: "bg-light-warning-container text-light-on-warning-container",
  reviewed: "bg-light-primary-container text-light-on-primary-container",
  accepted: "bg-light-secondary-container text-light-on-secondary-container",
  rejected: "bg-light-error-container text-light-on-error-container",
};

function Employer_Dashboard() {
  const { Applications } = useContext(JobdataContext);
  const { getComapanyProfile, data: company } = useCompany();
  const {
    activeJobs,
    dashboardJobs,
    allApplications,
    updateJob,
    deleteJob,
  } = JobsHook();

  const [expandedGroups, setExpandedGroups] = useState({});
  const [tablePage, setTablePage] = useState(1);

  useEffect(() => {
    const controller = new AbortController();
    (async () => {
      const profile = await getComapanyProfile(controller.signal);
      if (profile?._id && !controller.signal.aborted) {
        await Promise.all([
          activeJobs(profile._id, controller.signal),
          allApplications(controller.signal),
        ]);
      } else if (!controller.signal.aborted) {
        await allApplications(controller.signal);
      }
    })();
    return () => controller.abort();
  }, [getComapanyProfile, activeJobs, allApplications]);

  const appGroups = useMemo(
    () => (Array.isArray(Applications) ? Applications : []),
    [Applications]
  );

  const appCountByJobId = useMemo(() => {
    const map = {};
    appGroups.forEach((group) => {
      map[String(group._id)] = group.totalApplications || 0;
    });
    return map;
  }, [appGroups]);

  const statusBreakdown = useMemo(() => {
    const counts = { pending: 0, reviewed: 0, accepted: 0, rejected: 0 };
    appGroups.forEach((group) => {
      (group.application || []).forEach((item) => {
        const key = (item.status || "pending").toLowerCase();
        if (counts[key] !== undefined) counts[key] += 1;
      });
    });
    const total =
      counts.pending + counts.reviewed + counts.accepted + counts.rejected;
    return { ...counts, total };
  }, [appGroups]);

  const activeJobsCount = useMemo(
    () => (dashboardJobs || []).filter((j) => j.status === "active").length,
    [dashboardJobs]
  );

  const totalPages = Math.max(
    1,
    Math.ceil((dashboardJobs || []).length / PAGE_SIZE)
  );
  const currentPage = Math.min(tablePage, totalPages);
  const paginatedJobs = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return (dashboardJobs || []).slice(start, start + PAGE_SIZE);
  }, [dashboardJobs, currentPage]);

  const topChartBars = useMemo(() => {
    const list = appGroups.slice(0, 6);
    const maxCount = Math.max(
      1,
      ...list.map((g) => g.totalApplications || 0)
    );
    return list.map((g) => ({
      id: g._id,
      label: g.jobTitle.split(" ").slice(0, 2).join(" "),
      count: g.totalApplications || 0,
      heightPct: Math.max(12, Math.round(((g.totalApplications || 0) / maxCount) * 100)),
    }));
  }, [appGroups]);

  // SVG Donut Calculations (r = 60, C = 377)
  const C = 377;
  const donutSegments = useMemo(() => {
    const total = statusBreakdown.total;
    if (!total) return [];
    const items = [
      { key: "pending", count: statusBreakdown.pending, color: "#F59E0B" },
      { key: "reviewed", count: statusBreakdown.reviewed, color: "#4F46E5" },
      { key: "accepted", count: statusBreakdown.accepted, color: "#10B981" },
      { key: "rejected", count: statusBreakdown.rejected, color: "#94A3B8" },
    ];
    let offset = 0;
    return items.map((item) => {
      const length = (item.count / total) * C;
      const seg = { ...item, length, offset: -offset };
      offset += length;
      return seg;
    });
  }, [statusBreakdown]);

  const toggleGroup = (id) => {
    setExpandedGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleToggleJobStatus = async (job) => {
    const nextStatus = job.status === "active" ? "closed" : "active";
    await updateJob(job._id, { status: nextStatus });
  };

  const handleDeleteJob = async (job) => {
    if (!window.confirm(`Delete "${job.title}"? This action cannot be undone.`)) {
      return;
    }
    await deleteJob(job._id);
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <Hearder />

      <main className="flex-1 max-w-7xl w-full mx-auto px-gutter-md sm:px-gutter-lg py-gutter-xl flex flex-col gap-gutter-xl">
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <h1 className="font-headline text-headline-lg text-light-on-surface">
              Employer Dashboard
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {company?.company_name
                ? `${company.company_name} · Manage posted openings and review incoming candidates.`
                : "Complete your company profile to start posting verified roles."}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <Link
              to="/company-profile"
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant font-headline text-label-lg hover:bg-light-surface-container-low transition-colors duration-state-change"
            >
              <Building2 className="w-4 h-4" />
              <span>Manage Company</span>
            </Link>
            <Link
              to="/post-job"
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded bg-light-primary text-light-on-primary font-headline text-label-lg shadow-sm hover:bg-brand-indigo-hover transition-colors duration-state-change"
            >
              <Plus className="w-4 h-4" strokeWidth={2.2} />
              <span>Post New Job</span>
            </Link>
          </div>
        </div>

        {/* Company setup reminder if missing */}
        {company === null && (
          <div className="rounded-md border border-light-warning/30 bg-light-warning-container text-light-on-warning-container p-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
            <p className="font-body text-body-md">
              You haven&apos;t set up a company profile yet. Add your company details before publishing jobs.
            </p>
            <Link
              to="/company-profile"
              className="px-gutter-md py-2 rounded bg-light-primary text-light-on-primary font-headline text-label-md"
            >
              Setup Company Profile
            </Link>
          </div>
        )}

        {/* 4 KPI Summary Cards */}
        <section
          aria-label="Hiring overview"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch"
        >
          <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg shadow-sm flex items-start justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-label text-label-md text-light-on-surface-variant">
                Active Jobs
              </h2>
              <p className="font-headline text-display-lg-mobile sm:text-display-lg text-light-on-surface tabular-nums">
                {activeJobsCount}
              </p>
              <p className="font-body text-body-sm text-light-on-secondary-container">
                Accepting applications
              </p>
            </div>
            <div className="w-10 h-10 rounded bg-light-primary-container text-light-on-primary-container flex items-center justify-center shrink-0">
              <Briefcase className="w-5 h-5" />
            </div>
          </article>

          <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg shadow-sm flex items-start justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-label text-label-md text-light-on-surface-variant">
                Total Applications
              </h2>
              <p className="font-headline text-display-lg-mobile sm:text-display-lg text-light-on-surface tabular-nums">
                {statusBreakdown.total}
              </p>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Across {appGroups.length} active roles
              </p>
            </div>
            <div className="w-10 h-10 rounded bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </div>
          </article>

          <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg shadow-sm flex items-start justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-label text-label-md text-light-on-surface-variant">
                Shortlisted / Accepted
              </h2>
              <p className="font-headline text-display-lg-mobile sm:text-display-lg text-light-on-surface tabular-nums">
                {statusBreakdown.reviewed + statusBreakdown.accepted}
              </p>
              <p className="font-body text-body-sm text-light-on-secondary-container">
                {statusBreakdown.total > 0
                  ? `${Math.round(
                      ((statusBreakdown.reviewed + statusBreakdown.accepted) /
                        statusBreakdown.total) *
                        100
                    )}% shortlist rate`
                  : "0% shortlist rate"}
              </p>
            </div>
            <div className="w-10 h-10 rounded bg-light-tertiary-container text-light-on-tertiary-container flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </article>

          <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg shadow-sm flex items-start justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-label text-label-md text-light-on-surface-variant">
                Total Postings
              </h2>
              <p className="font-headline text-display-lg-mobile sm:text-display-lg text-light-on-surface tabular-nums">
                {(dashboardJobs || []).length}
              </p>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Active &amp; closed combined
              </p>
            </div>
            <div className="w-10 h-10 rounded bg-light-surface-container-low text-light-on-surface flex items-center justify-center shrink-0">
              <Eye className="w-5 h-5" />
            </div>
          </article>
        </section>

        {/* Analytics Row */}
        <section
          aria-label="Hiring analytics"
          className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md items-stretch"
        >
          {/* Applications by Job Bar Chart */}
          <article className="lg:col-span-7 h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-lg">
            <header className="flex items-center justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <h2 className="font-headline text-title-md text-light-on-surface">
                  Applications by Job
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Candidate volume across posted roles
                </p>
              </div>
              <Link
                to="/view-applications"
                className="px-2.5 py-1 rounded-full bg-light-surface-container-low text-light-on-surface-variant hover:text-light-primary font-label text-label-sm"
              >
                Review Pipeline
              </Link>
            </header>

            {topChartBars.length > 0 ? (
              <div className="flex flex-col gap-gutter-sm pt-gutter-sm">
                <div
                  className="grid gap-gutter-sm sm:gap-gutter-md items-end h-48 border-b border-light-outline-variant pb-2 px-1"
                  style={{
                    gridTemplateColumns: `repeat(${topChartBars.length}, minmax(0, 1fr))`,
                  }}
                >
                  {topChartBars.map((bar, idx) => (
                    <div
                      key={bar.id}
                      className="flex flex-col items-center justify-end h-full gap-1.5"
                    >
                      <span className="font-label text-label-sm text-light-on-surface tabular-nums">
                        {bar.count}
                      </span>
                      <div
                        className="w-full max-w-[44px] rounded-t bg-light-primary transition-all"
                        style={{
                          height: `${bar.heightPct}%`,
                          opacity: Math.max(0.45, 1 - idx * 0.1),
                        }}
                      />
                    </div>
                  ))}
                </div>
                <div
                  className="grid gap-gutter-sm sm:gap-gutter-md text-center"
                  style={{
                    gridTemplateColumns: `repeat(${topChartBars.length}, minmax(0, 1fr))`,
                  }}
                >
                  {topChartBars.map((bar) => (
                    <span
                      key={bar.id}
                      className="font-body text-body-sm text-light-on-surface-variant truncate"
                    >
                      {bar.label}
                    </span>
                  ))}
                </div>
              </div>
            ) : (
              <div className="h-44 flex items-center justify-center text-light-outline font-body text-body-md">
                Application volume chart will appear once candidates apply.
              </div>
            )}
          </article>

          {/* Application Status Donut Chart */}
          <article className="lg:col-span-5 h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-lg">
            <header className="flex flex-col gap-gutter-xs">
              <h2 className="font-headline text-title-md text-light-on-surface">
                Application Status
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Pipeline distribution across {statusBreakdown.total} candidates
              </p>
            </header>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-gutter-lg my-auto">
              <div className="relative w-40 h-40 shrink-0 flex items-center justify-center">
                <svg
                  className="w-40 h-40 -rotate-90"
                  viewBox="0 0 160 160"
                  role="img"
                  aria-label="Application status donut chart"
                >
                  <circle
                    cx="80"
                    cy="80"
                    r="60"
                    fill="none"
                    stroke="#F1F5F9"
                    strokeWidth="20"
                  />
                  {donutSegments.map((seg) => (
                    <circle
                      key={seg.key}
                      cx="80"
                      cy="80"
                      r="60"
                      fill="none"
                      stroke={seg.color}
                      strokeWidth="20"
                      strokeDasharray={`${seg.length} ${C}`}
                      strokeDashoffset={seg.offset}
                    />
                  ))}
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="font-headline text-headline-md text-light-on-surface tabular-nums">
                    {statusBreakdown.total}
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    Total
                  </span>
                </div>
              </div>

              <ul className="flex-1 w-full flex flex-col gap-gutter-sm">
                {[
                  { label: "Pending", count: statusBreakdown.pending, dot: "bg-brand-amber" },
                  { label: "Reviewed", count: statusBreakdown.reviewed, dot: "bg-brand-indigo" },
                  { label: "Accepted", count: statusBreakdown.accepted, dot: "bg-brand-emerald" },
                  {
                    label: "Rejected",
                    count: statusBreakdown.rejected,
                    dot: "bg-light-surface-container-highest",
                  },
                ].map((row) => {
                  const pct =
                    statusBreakdown.total > 0
                      ? Math.round((row.count / statusBreakdown.total) * 100)
                      : 0;
                  return (
                    <li
                      key={row.label}
                      className="flex items-center justify-between gap-gutter-sm"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className={`w-2.5 h-2.5 rounded-full ${row.dot} shrink-0`}
                        />
                        <span className="font-body text-body-md text-light-on-surface">
                          {row.label}
                        </span>
                      </div>
                      <span className="font-label text-label-md text-light-on-surface tabular-nums">
                        {row.count} ({pct}%)
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </article>
        </section>

        {/* Recent Job Postings Table */}
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden shadow-sm">
          <header className="px-gutter-lg py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md border-b border-light-outline-variant">
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-headline text-title-md text-light-on-surface">
                Posted Jobs
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Click an applicant count pill to review candidates for that role.
              </p>
            </div>
            <Link
              to="/view-applications"
              className="font-headline text-label-md text-light-primary hover:underline"
            >
              Open Application Pipeline
            </Link>
          </header>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-light-outline-variant bg-light-surface">
                  <th className="px-gutter-lg py-3 font-label text-label-md text-light-on-surface-variant">
                    Job Title
                  </th>
                  <th className="px-gutter-lg py-3 font-label text-label-md text-light-on-surface-variant">
                    Posted Date
                  </th>
                  <th className="px-gutter-lg py-3 font-label text-label-md text-light-on-surface-variant">
                    Applicants
                  </th>
                  <th className="px-gutter-lg py-3 font-label text-label-md text-light-on-surface-variant">
                    Status
                  </th>
                  <th className="px-gutter-lg py-3 font-label text-label-md text-light-on-surface-variant text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {paginatedJobs.length > 0 ? (
                  paginatedJobs.map((job) => {
                    const count = appCountByJobId[String(job._id)] || 0;
                    const isActive = job.status === "active";
                    return (
                      <tr
                        key={job._id}
                        className="hover:bg-light-surface transition-colors duration-state-change"
                      >
                        <td className="px-gutter-lg py-gutter-md">
                          <div className="flex flex-col">
                            <span className="font-headline text-label-lg text-light-on-surface">
                              {job.title}
                            </span>
                            <span className="font-body text-body-sm text-light-on-surface-variant capitalize">
                              {job.category} · {job.job_type}
                            </span>
                          </div>
                        </td>
                        <td className="px-gutter-lg py-gutter-md whitespace-nowrap">
                          <span className="font-body text-body-md text-light-on-surface-variant tabular-nums">
                            {formatDate(job.createdAt || job.posted_date)}
                          </span>
                        </td>
                        <td className="px-gutter-lg py-gutter-md whitespace-nowrap">
                          <Link
                            to={`/view-applications?jobId=${job._id}`}
                            className="inline-flex items-center px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container hover:bg-light-tertiary-container font-label text-label-sm tabular-nums transition-colors"
                          >
                            {count} {count === 1 ? "Applicant" : "Applicants"}
                          </Link>
                        </td>
                        <td className="px-gutter-lg py-gutter-md whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => handleToggleJobStatus(job)}
                            title="Click to toggle Active / Closed"
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-label text-label-sm capitalize cursor-pointer ${
                              isActive
                                ? "bg-light-secondary-container text-light-on-secondary-container"
                                : "bg-light-surface-container-low text-light-on-surface-variant"
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                isActive ? "bg-brand-emerald" : "bg-light-outline"
                              }`}
                            />
                            {job.status}
                          </button>
                        </td>
                        <td className="px-gutter-lg py-gutter-md whitespace-nowrap text-right">
                          <div className="inline-flex items-center justify-end gap-1">
                            <Link
                              to={`/view-applications?jobId=${job._id}`}
                              aria-label={`View applications for ${job.title}`}
                              className="p-1.5 rounded text-light-on-surface-variant hover:text-light-primary hover:bg-light-primary-container transition-colors"
                            >
                              <Eye className="w-4 h-4" />
                            </Link>
                            <button
                              type="button"
                              onClick={() => handleDeleteJob(job)}
                              aria-label={`Delete ${job.title}`}
                              className="p-1.5 rounded text-light-on-surface-variant hover:text-light-error hover:bg-light-error-container transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-gutter-lg py-gutter-xl text-center font-body text-body-md text-light-on-surface-variant"
                    >
                      You haven&apos;t posted any jobs yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="border-t border-light-outline-variant px-gutter-lg py-gutter-md flex items-center justify-between">
              <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                Page {currentPage} of {totalPages}
              </p>
              <div className="flex items-center gap-gutter-xs">
                <button
                  type="button"
                  disabled={currentPage <= 1}
                  onClick={() => setTablePage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-light-outline-variant font-label text-label-md disabled:opacity-50 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Previous
                </button>
                <button
                  type="button"
                  disabled={currentPage >= totalPages}
                  onClick={() =>
                    setTablePage((p) => Math.min(totalPages, p + 1))
                  }
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-light-outline-variant font-label text-label-md disabled:opacity-50 cursor-pointer"
                >
                  Next
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Grouped Applications Preview */}
        {appGroups.length > 0 && (
          <section className="flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Recent Candidate Breakdown
              </h2>
              <Link
                to="/view-applications"
                className="font-label text-label-md text-light-primary hover:underline"
              >
                View all candidates
              </Link>
            </div>

            {appGroups.slice(0, 3).map((group, idx) => {
              const isOpen =
                expandedGroups[group._id] !== undefined
                  ? expandedGroups[group._id]
                  : idx === 0;
              return (
                <div
                  key={group._id}
                  className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-sm overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => toggleGroup(group._id)}
                    className="w-full px-gutter-lg py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md hover:bg-light-surface-container-low transition-colors text-left cursor-pointer"
                  >
                    <div className="flex flex-col gap-gutter-xs">
                      <div className="flex flex-wrap items-center gap-gutter-sm">
                        <h3 className="font-headline text-title-md text-light-on-surface">
                          {group.jobTitle}
                        </h3>
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-sm tabular-nums">
                          {group.totalApplications} Applicants
                        </span>
                      </div>
                      <p className="font-body text-body-sm text-light-on-surface-variant capitalize">
                        {group.jobType} · {group.jobLocation}
                      </p>
                    </div>
                    {isOpen ? (
                      <ChevronUp className="w-5 h-5 text-light-on-surface-variant" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-light-on-surface-variant" />
                    )}
                  </button>

                  {isOpen && (
                    <div className="border-t border-light-outline-variant divide-y divide-light-outline-variant">
                      {(group.application || []).slice(0, 4).map((app) => (
                        <div
                          key={app.applicationId}
                          className="px-gutter-lg py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md"
                        >
                          <div className="flex items-center gap-gutter-md">
                            {app.applicantAvatar ? (
                              <img
                                src={app.applicantAvatar}
                                alt={app.applicantName}
                                className="w-10 h-10 rounded-full object-cover border border-light-outline-variant"
                              />
                            ) : (
                              <span className="w-10 h-10 rounded-full bg-light-primary-container text-light-on-primary-container flex items-center justify-center font-headline text-label-md">
                                {getInitials(app.applicantName)}
                              </span>
                            )}
                            <div className="flex flex-col gap-gutter-xs">
                              <p className="font-headline text-label-lg text-light-on-surface">
                                {app.applicantName}
                              </p>
                              <p className="font-body text-body-sm text-light-on-surface-variant">
                                {app.applicantEmail} · Applied{" "}
                                {formatRelativeDate(app.appliedAt)}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-gutter-sm">
                            <span
                              className={`px-2.5 py-1 rounded-full font-label text-label-sm capitalize ${
                                STATUS_BADGE[app.status] || STATUS_BADGE.pending
                              }`}
                            >
                              {app.status}
                            </span>
                            <Link
                              to={`/view-applications?jobId=${group._id}`}
                              className="px-3 py-1.5 rounded border border-light-outline-variant text-light-on-surface font-label text-label-md hover:bg-light-surface-container-low transition-colors"
                            >
                              Review
                            </Link>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}

export default Employer_Dashboard;
