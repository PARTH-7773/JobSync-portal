import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  BadgeCheck,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Search,
  X,
} from "lucide-react";
import Hearder from "../components/Hearder";
import Footer from "../components/Footer";
import JobsHook from "../hooks/jobs";
import { formatRelativeDate, getInitials } from "../utils/utils";

const CATEGORIES = [
  { value: "all", label: "All Categories" },
  { value: "technology", label: "Technology" },
  { value: "engineering", label: "Engineering" },
  { value: "finance", label: "Finance" },
  { value: "marketing", label: "Marketing" },
  { value: "healthcare", label: "Healthcare" },
  { value: "education", label: "Education" },
  { value: "sales", label: "Sales" },
];

const WORK_MODES = ["all", "Remote", "Hybrid", "On-site"];

const JOB_TYPES = [
  { value: "all", label: "Any Type" },
  { value: "full-time", label: "Full-time" },
  { value: "part-time", label: "Part-time" },
  { value: "contract", label: "Contract" },
  { value: "internship", label: "Internship" },
];

function Jobs() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { browseJobsQuery } = JobsHook();

  // Primitive URL-synchronized params
  const urlSearch = searchParams.get("search") || "";
  const urlLocation = searchParams.get("location") || "";
  const urlCategory = (searchParams.get("category") || "all").toLowerCase();
  const urlWorkMode = searchParams.get("work_mode") || "all";
  const urlJobType = (searchParams.get("job_type") || "all").toLowerCase();
  const urlSort = searchParams.get("sort") || "newest";
  const urlPage = Math.max(1, parseInt(searchParams.get("page") || "1", 10) || 1);
  const urlLimit = Math.max(
    1,
    Math.min(24, parseInt(searchParams.get("limit") || "6", 10) || 6)
  );

  // Local controlled inputs for search bar before submission
  const [keywordInput, setKeywordInput] = useState(urlSearch);
  const [locationInput, setLocationInput] = useState(urlLocation);

  const [jobList, setJobList] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: urlPage,
    limit: urlLimit,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [drawerJob, setDrawerJob] = useState(null);

  useEffect(() => {
    setKeywordInput(urlSearch);
  }, [urlSearch]);

  useEffect(() => {
    setLocationInput(urlLocation);
  }, [urlLocation]);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    const loadJobs = async () => {
      setLoading(true);
      try {
        const params = {
          page: urlPage,
          limit: urlLimit,
          sort: urlSort,
        };
        if (urlSearch) params.search = urlSearch;
        if (urlLocation) params.location = urlLocation;
        if (urlCategory && urlCategory !== "all") params.category = urlCategory;
        if (urlWorkMode && urlWorkMode !== "all") params.work_mode = urlWorkMode;
        if (urlJobType && urlJobType !== "all") params.job_type = urlJobType;

        const data = await browseJobsQuery(params, controller.signal);
        if (active && data?.success) {
          setJobList(data.data || []);
          if (data.pagination) {
            setPagination(data.pagination);
          }
        }
      } catch (error) {
        if (error?.name !== "CanceledError" && error?.code !== "ERR_CANCELED") {
          if (active) setJobList([]);
        }
      } finally {
        if (active && !controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadJobs();
    return () => {
      active = false;
      controller.abort();
    };
  }, [
    browseJobsQuery,
    urlSearch,
    urlLocation,
    urlCategory,
    urlWorkMode,
    urlJobType,
    urlSort,
    urlPage,
    urlLimit,
  ]);

  const updateParams = (updates, resetPage = true) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, val]) => {
      if (!val || val === "all") {
        next.delete(key);
      } else {
        next.set(key, String(val));
      }
    });
    if (resetPage && updates.page === undefined) {
      next.set("page", "1");
    }
    if (!next.get("limit")) {
      next.set("limit", String(urlLimit));
    }
    setSearchParams(next);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateParams({
      search: keywordInput.trim(),
      location: locationInput.trim(),
    });
  };

  const handleResetFilters = () => {
    setKeywordInput("");
    setLocationInput("");
    setSearchParams({ page: "1", limit: String(urlLimit) });
  };

  const pageNumbers = useMemo(() => {
    const total = pagination.totalPages || 1;
    const current = pagination.page || 1;
    const pages = [];
    for (let i = 1; i <= total; i++) {
      if (i === 1 || i === total || Math.abs(i - current) <= 1) {
        pages.push(i);
      } else if (pages[pages.length - 1] !== "...") {
        pages.push("...");
      }
    }
    return pages;
  }, [pagination.totalPages, pagination.page]);

  const startIndex =
    pagination.total === 0 ? 0 : (pagination.page - 1) * pagination.limit + 1;
  const endIndex = Math.min(
    pagination.total,
    pagination.page * pagination.limit
  );

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <Hearder />

      <main className="flex-1 max-w-7xl w-full mx-auto px-gutter-md sm:px-gutter-lg py-gutter-xl flex flex-col gap-gutter-lg">
        {/* Page Header & Search Bar */}
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <h1 className="font-headline text-headline-lg text-light-on-surface">
                Discover your next role
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Explore {pagination.total} verified openings across engineering,
                product, finance, and operations teams.
              </p>
            </div>
            <span
              role="status"
              className="inline-flex items-center gap-1 self-start md:self-auto px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm"
            >
              <BadgeCheck className="w-3.5 h-3.5" />
              <span>All employers verified</span>
            </span>
          </div>

          <form
            onSubmit={handleSearchSubmit}
            className="grid grid-cols-1 md:grid-cols-12 gap-gutter-sm items-end"
          >
            <div className="md:col-span-5">
              <label className="flex flex-col gap-gutter-xs w-full">
                <span className="font-label text-label-md text-light-on-surface">
                  Role or keyword
                </span>
                <div className="relative flex items-center">
                  <Search className="w-4 h-4 text-light-outline absolute left-3 pointer-events-none" />
                  <input
                    type="search"
                    value={keywordInput}
                    onChange={(e) => setKeywordInput(e.target.value)}
                    placeholder="Frontend engineer, React, Product..."
                    className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest pl-10 pr-gutter-md py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-2 focus:ring-light-primary-container focus:outline-none transition-colors duration-state-change"
                  />
                </div>
              </label>
            </div>

            <div className="md:col-span-4">
              <label className="flex flex-col gap-gutter-xs w-full">
                <span className="font-label text-label-md text-light-on-surface">
                  Location
                </span>
                <div className="relative flex items-center">
                  <MapPin className="w-4 h-4 text-light-outline absolute left-3 pointer-events-none" />
                  <input
                    type="text"
                    value={locationInput}
                    onChange={(e) => setLocationInput(e.target.value)}
                    placeholder="San Francisco, Remote, Ahmedabad..."
                    className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest pl-10 pr-gutter-md py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-2 focus:ring-light-primary-container focus:outline-none transition-colors duration-state-change"
                  />
                </div>
              </label>
            </div>

            <div className="md:col-span-3">
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-2.5 rounded bg-light-primary text-light-on-primary font-headline text-label-lg shadow-sm hover:bg-brand-indigo-hover transition-colors duration-state-change cursor-pointer"
              >
                Search Jobs
              </button>
            </div>
          </form>
        </section>

        {/* Filters + Listings Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
          {/* Left Filter Sidebar */}
          <aside className="lg:col-span-3 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg shadow-sm flex flex-col gap-gutter-lg">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-title-md text-light-on-surface">
                Filters
              </h2>
              <button
                type="button"
                onClick={handleResetFilters}
                className="font-label text-label-md text-light-primary hover:underline cursor-pointer"
              >
                Reset all
              </button>
            </div>

            {/* Category / Role */}
            <div className="flex flex-col gap-gutter-sm">
              <h3 className="font-label text-label-md text-light-on-surface-variant">
                Category / Role
              </h3>
              <div className="flex flex-col gap-gutter-xs">
                {CATEGORIES.map((cat) => (
                  <label
                    key={cat.value}
                    className="flex items-center gap-gutter-sm cursor-pointer py-1"
                  >
                    <input
                      type="radio"
                      name="category"
                      value={cat.value}
                      checked={
                        urlCategory === cat.value ||
                        (cat.value === "education" && urlCategory === "eduction") ||
                        (cat.value === "healthcare" &&
                          urlCategory === "headlthcare")
                      }
                      onChange={() => updateParams({ category: cat.value })}
                      className="text-light-primary focus:ring-light-primary border-light-outline-variant"
                    />
                    <span className="font-body text-body-md text-light-on-surface">
                      {cat.label}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* Work Mode */}
            <div className="flex flex-col gap-gutter-sm pt-gutter-md border-t border-light-outline-variant">
              <h3 className="font-label text-label-md text-light-on-surface-variant">
                Work Mode
              </h3>
              <div className="flex flex-wrap gap-gutter-xs">
                {WORK_MODES.map((mode) => {
                  const active =
                    urlWorkMode.toLowerCase() === mode.toLowerCase();
                  return (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => updateParams({ work_mode: mode })}
                      className={`px-3 py-1.5 rounded-full font-label text-label-sm transition-colors duration-state-change cursor-pointer ${
                        active
                          ? "bg-light-primary text-light-on-primary"
                          : "bg-light-surface-container-low text-light-on-surface-variant hover:text-light-on-surface"
                      }`}
                    >
                      {mode === "all" ? "All" : mode}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Job Type */}
            <div className="flex flex-col gap-gutter-sm pt-gutter-md border-t border-light-outline-variant">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface-variant">
                  Job Type
                </span>
                <select
                  value={urlJobType}
                  onChange={(e) => updateParams({ job_type: e.target.value })}
                  className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary-container focus:outline-none"
                >
                  {JOB_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </aside>

          {/* Right Job Feed */}
          <section className="lg:col-span-9 flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
              <p className="font-body text-body-md text-light-on-surface-variant tabular-nums">
                Showing {startIndex}–{endIndex} of {pagination.total} open roles
              </p>
              <div className="flex items-center gap-gutter-sm">
                <label className="flex items-center gap-2">
                  <span className="font-body text-body-sm text-light-outline">
                    Sort by:
                  </span>
                  <select
                    value={urlSort}
                    onChange={(e) => updateParams({ sort: e.target.value })}
                    className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-2.5 py-1.5 font-label text-label-md text-light-on-surface focus:border-light-primary focus:outline-none"
                  >
                    <option value="newest">Most Recent</option>
                    <option value="oldest">Oldest First</option>
                    <option value="title">Title (A–Z)</option>
                  </select>
                </label>
              </div>
            </div>

            {loading ? (
              <div className="flex flex-col gap-gutter-md">
                {[1, 2, 3].map((item) => (
                  <div
                    key={item}
                    className="h-44 rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg animate-pulse"
                  />
                ))}
              </div>
            ) : jobList.length > 0 ? (
              <div className="flex flex-col gap-gutter-md">
                {jobList.map((job) => {
                  const companyName =
                    job?.company_detail?.company_name || "Hiring Team";
                  return (
                    <article
                      key={job._id}
                      className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg shadow-sm hover:border-light-primary transition-colors duration-state-change flex flex-col gap-gutter-md"
                    >
                      <header className="flex flex-wrap items-start justify-between gap-gutter-md">
                        <div className="flex items-start gap-gutter-md">
                          <div className="w-11 h-11 rounded bg-light-primary-container text-light-on-primary-container flex items-center justify-center font-headline text-title-md shrink-0">
                            {getInitials(companyName)}
                          </div>
                          <div className="flex flex-col gap-gutter-xs">
                            <h3 className="font-headline text-title-md text-light-on-surface">
                              {job.title}
                            </h3>
                            <p className="font-body text-body-md text-light-on-surface-variant">
                              {companyName} · {job.location}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-gutter-xs">
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                            <BadgeCheck className="w-3.5 h-3.5" />
                            <span>Verified</span>
                          </span>
                          <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-light-surface-container-low text-light-on-surface-variant font-label text-label-sm capitalize">
                            {job.job_type}
                          </span>
                        </div>
                      </header>

                      <div className="flex flex-wrap items-center gap-gutter-md">
                        <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                          {job.salary_range}
                        </span>
                        <span className="font-body text-body-sm text-light-on-surface-variant capitalize">
                          {job.category === "eduction"
                            ? "education"
                            : job.category === "headlthcare"
                            ? "healthcare"
                            : job.category}
                        </span>
                        <span className="font-body text-body-sm text-light-outline">
                          Posted{" "}
                          {formatRelativeDate(job.createdAt || job.posted_date)}
                        </span>
                      </div>

                      <footer className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
                        <p className="font-body text-body-sm text-light-on-surface-variant line-clamp-1 max-w-xl">
                          {job.description}
                        </p>
                        <div className="flex items-center gap-gutter-sm shrink-0">
                          <button
                            type="button"
                            onClick={() => setDrawerJob(job)}
                            className="px-gutter-md py-2 rounded border border-light-outline-variant text-light-on-surface font-headline text-label-lg hover:bg-light-surface-container-low transition-colors duration-state-change cursor-pointer"
                          >
                            Quick View
                          </button>
                          <Link
                            to={`/job-details/${job._id}`}
                            className="px-gutter-md py-2 rounded bg-light-primary text-light-on-primary font-headline text-label-lg hover:bg-brand-indigo-hover transition-colors duration-state-change"
                          >
                            Apply Now
                          </Link>
                        </div>
                      </footer>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
                <h3 className="font-headline text-title-md text-light-on-surface">
                  No matching roles found
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant max-w-md">
                  Try broadening your keywords or clearing active filters.
                </p>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="mt-2 px-gutter-md py-2 rounded bg-light-primary text-light-on-primary font-headline text-label-lg hover:bg-brand-indigo-hover cursor-pointer"
                >
                  Clear All Filters
                </button>
              </div>
            )}

            {/* Pagination Bar */}
            {pagination.totalPages > 1 && (
              <nav
                aria-label="Pagination"
                className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md px-gutter-lg py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md"
              >
                <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                  Page {pagination.page} of {pagination.totalPages}
                </p>
                <div className="flex items-center gap-gutter-xs">
                  <button
                    type="button"
                    disabled={pagination.page <= 1}
                    onClick={() =>
                      updateParams({ page: pagination.page - 1 }, false)
                    }
                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded border border-light-outline-variant font-label text-label-md ${
                      pagination.page <= 1
                        ? "text-light-outline cursor-not-allowed"
                        : "text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
                    }`}
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Previous</span>
                  </button>

                  {pageNumbers.map((num, idx) =>
                    num === "..." ? (
                      <span
                        key={`ellipsis-${idx}`}
                        className="px-1 text-light-outline font-body text-body-sm"
                      >
                        …
                      </span>
                    ) : (
                      <button
                        key={num}
                        type="button"
                        onClick={() => updateParams({ page: num }, false)}
                        aria-current={
                          num === pagination.page ? "page" : undefined
                        }
                        className={`w-8 h-8 rounded font-label text-label-md tabular-nums cursor-pointer ${
                          num === pagination.page
                            ? "bg-light-primary text-light-on-primary"
                            : "border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low"
                        }`}
                      >
                        {num}
                      </button>
                    )
                  )}

                  <button
                    type="button"
                    disabled={pagination.page >= pagination.totalPages}
                    onClick={() =>
                      updateParams({ page: pagination.page + 1 }, false)
                    }
                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded border border-light-outline-variant font-label text-label-md ${
                      pagination.page >= pagination.totalPages
                        ? "text-light-outline cursor-not-allowed"
                        : "text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
                    }`}
                  >
                    <span>Next</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </nav>
            )}
          </section>
        </div>
      </main>

      {/* Slide-Over Quick View Drawer */}
      {drawerJob && (
        <div
          className="fixed inset-0 z-50"
          role="dialog"
          aria-modal="true"
          aria-labelledby="drawer-title"
        >
          <div
            className="fixed inset-0 bg-light-scrim/30"
            onClick={() => setDrawerJob(null)}
          />
          <div className="fixed inset-y-0 right-0 max-w-lg w-full bg-light-surface-container-lowest border-l border-light-outline-variant shadow-xl p-gutter-xl flex flex-col justify-between overflow-y-auto">
            <div className="flex flex-col gap-gutter-lg">
              <div className="flex items-start justify-between gap-gutter-md">
                <div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm mb-gutter-xs">
                    Verified Role
                  </span>
                  <h2
                    id="drawer-title"
                    className="font-headline text-headline-md text-light-on-surface"
                  >
                    {drawerJob.title}
                  </h2>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    {drawerJob.company_detail?.company_name || "Hiring Team"} ·{" "}
                    {drawerJob.location} · {drawerJob.job_type}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label="Close drawer"
                  onClick={() => setDrawerJob(null)}
                  className="inline-flex items-center justify-center w-9 h-9 rounded bg-light-surface-container-lowest text-light-on-surface-variant border border-light-outline-variant hover:bg-light-surface-container-low cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <p className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                {drawerJob.salary_range}
              </p>

              <div className="flex flex-col gap-gutter-xs">
                <h3 className="font-headline text-title-md text-light-on-surface">
                  Overview
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant whitespace-pre-line">
                  {drawerJob.description}
                </p>
              </div>

              {drawerJob.requirements && (
                <div className="flex flex-col gap-gutter-xs">
                  <h3 className="font-headline text-title-md text-light-on-surface">
                    Requirements
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant whitespace-pre-line">
                    {drawerJob.requirements}
                  </p>
                </div>
              )}
            </div>

            <div className="flex items-center gap-gutter-sm pt-gutter-lg border-t border-light-outline-variant mt-gutter-lg">
              <Link
                to={`/job-details/${drawerJob._id}`}
                className="flex-1 inline-flex items-center justify-center px-gutter-lg py-2.5 rounded bg-light-primary text-light-on-primary font-headline text-label-lg hover:bg-brand-indigo-hover transition-colors"
              >
                Open Full Role &amp; Apply
              </Link>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}

export default Jobs;
