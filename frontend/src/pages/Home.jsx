import { useContext, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Bookmark,
  ChevronRight,
  Code2,
  DollarSign,
  GraduationCap,
  Heart,
  Laptop,
  MapPin,
  Megaphone,
  Search,
} from "lucide-react";
import { JobdataContext } from "../context/JobContext";
import Footer from "../components/Footer";
import Hearder from "../components/Hearder";
import { formatRelativeDate, getInitials } from "../utils/utils";

const CATEGORIES = [
  {
    key: "technology",
    label: "Technology",
    icon: Laptop,
    boxClass: "bg-light-primary-container text-light-on-primary-container",
  },
  {
    key: "healthcare",
    label: "Healthcare",
    icon: Heart,
    boxClass: "bg-light-secondary-container text-light-on-secondary-container",
  },
  {
    key: "finance",
    label: "Finance",
    icon: DollarSign,
    boxClass: "bg-light-tertiary-container text-light-on-tertiary-container",
  },
  {
    key: "marketing",
    label: "Marketing",
    icon: Megaphone,
    boxClass: "bg-light-warning-container text-light-on-warning-container",
  },
  {
    key: "education",
    label: "Education",
    icon: GraduationCap,
    boxClass: "bg-light-surface-container-low text-light-on-surface",
  },
  {
    key: "engineering",
    label: "Engineering",
    icon: Code2,
    boxClass: "bg-light-primary-container text-light-on-primary-container",
  },
];

const QUICK_FILTERS = [
  { label: "Remote", param: "work_mode=Remote" },
  { label: "Full-time", param: "job_type=full-time" },
  { label: "Internship", param: "job_type=internship" },
];

function Home() {
  const { jobs, browseAllJobs, loadingJobs } = useContext(JobdataContext);
  const navigate = useNavigate();
  const [keyword, setKeyword] = useState("");
  const [location, setLocation] = useState("");
  const [savedIds, setSavedIds] = useState(() => new Set());

  const categoryCounts = useMemo(() => {
    const counts = {};
    (browseAllJobs || []).forEach((job) => {
      let cat = (job.category || "").toLowerCase();
      if (cat === "eduction") cat = "education";
      if (cat === "headlthcare") cat = "healthcare";
      counts[cat] = (counts[cat] || 0) + 1;
    });
    return counts;
  }, [browseAllJobs]);

  const totalOpenCount = (browseAllJobs || []).length || (jobs || []).length;

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (keyword.trim()) params.set("search", keyword.trim());
    if (location.trim()) params.set("location", location.trim());
    navigate(`/browse-job${params.toString() ? `?${params.toString()}` : ""}`);
  };

  const toggleSave = (id) => {
    setSavedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const latestJobs = (jobs || []).slice(0, 6);

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <Hearder />

      <main className="flex-1 flex flex-col">
        {/* Hero Section */}
        <section className="hero-mesh border-b border-light-outline-variant py-14 sm:py-20 px-gutter-md sm:px-gutter-lg">
          <div className="max-w-4xl mx-auto flex flex-col items-center text-center gap-gutter-lg">
            <span
              role="status"
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm"
            >
              <span
                className="w-1.5 h-1.5 rounded-full bg-brand-emerald"
                aria-hidden="true"
              />
              <span>
                {totalOpenCount > 0
                  ? `${totalOpenCount} verified ${
                      totalOpenCount === 1 ? "role" : "roles"
                    } hiring now`
                  : "Verified roles hiring now"}
              </span>
            </span>

            <div className="flex flex-col gap-gutter-md items-center">
              <h1 className="font-headline text-display-xl-mobile sm:text-display-xl text-light-on-surface text-balance max-w-3xl">
                Find the Job That Fits Your Life
              </h1>
              <p className="font-body text-body-lg text-light-on-surface-variant text-pretty max-w-xl">
                Connect directly with high-growth technology, engineering, and
                product teams. Transparent compensation, verified employers, zero
                clutter.
              </p>
            </div>

            {/* Unified Search Bar */}
            <form
              onSubmit={handleSearch}
              className="w-full max-w-3xl bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-2 shadow-sm flex flex-col md:flex-row items-stretch md:items-center gap-2"
            >
              <div className="flex-1 flex items-center gap-2.5 px-3 py-2">
                <Search
                  className="w-4 h-4 text-light-outline shrink-0"
                  strokeWidth={1.8}
                />
                <input
                  type="search"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  aria-label="Job title, keyword, or company"
                  placeholder="Job title, skill, or company..."
                  className="w-full border-0 bg-transparent p-0 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:ring-0 focus:outline-none"
                />
              </div>

              <div className="hidden md:block w-px h-7 bg-light-outline-variant" />

              <div className="flex-1 flex items-center gap-2.5 px-3 py-2 border-t md:border-t-0 border-light-outline-variant">
                <MapPin
                  className="w-4 h-4 text-light-outline shrink-0"
                  strokeWidth={1.8}
                />
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  aria-label="City, state, or remote"
                  placeholder="San Francisco, Remote..."
                  className="w-full border-0 bg-transparent p-0 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:ring-0 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="inline-flex items-center justify-center px-gutter-lg py-2.5 rounded bg-light-primary text-light-on-primary font-headline text-label-lg hover:bg-brand-indigo-hover transition-colors duration-state-change shrink-0 cursor-pointer"
              >
                Search Jobs
              </button>
            </form>

            {/* Quick-Filter Chips */}
            <div className="flex flex-wrap items-center justify-center gap-gutter-sm">
              <span className="font-body text-body-sm text-light-on-surface-variant">
                Popular filters:
              </span>
              {QUICK_FILTERS.map((chip) => (
                <Link
                  key={chip.label}
                  to={`/browse-job?${chip.param}`}
                  className="px-3.5 py-1.5 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:border-light-primary hover:text-light-primary font-label text-label-md transition-colors duration-state-change"
                >
                  {chip.label}
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Popular Categories Grid */}
        <section className="max-w-7xl w-full mx-auto px-gutter-md sm:px-gutter-lg py-gutter-xl flex flex-col gap-gutter-lg">
          <div className="flex flex-wrap items-end justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Popular Categories
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Browse open positions by discipline and industry.
              </p>
            </div>
            <Link
              to="/browse-job"
              className="inline-flex items-center gap-1 font-headline text-label-lg text-light-primary hover:underline"
            >
              <span>All categories</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md items-stretch">
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              const count = categoryCounts[cat.key] || 0;
              return (
                <Link
                  key={cat.key}
                  to={`/browse-job?category=${encodeURIComponent(cat.key)}`}
                  className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg hover:border-light-primary transition-colors duration-state-change flex items-center justify-between gap-gutter-md"
                >
                  <div className="flex items-center gap-gutter-md">
                    <div
                      className={`w-11 h-11 rounded ${cat.boxClass} flex items-center justify-center shrink-0`}
                    >
                      <Icon className="w-5 h-5" strokeWidth={1.8} />
                    </div>
                    <div className="flex flex-col gap-gutter-xs">
                      <h3 className="font-headline text-title-md text-light-on-surface">
                        {cat.label}
                      </h3>
                      <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                        {count} open {count === 1 ? "role" : "roles"}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-light-outline shrink-0" />
                </Link>
              );
            })}
          </div>
        </section>

        {/* Latest Job Openings */}
        <section className="max-w-7xl w-full mx-auto px-gutter-md sm:px-gutter-lg pb-16 flex flex-col gap-gutter-lg">
          <div className="flex flex-wrap items-end justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Latest Job Openings
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Freshly published roles from verified hiring teams.
              </p>
            </div>
            <Link
              to="/browse-job"
              className="inline-flex items-center gap-1 font-headline text-label-lg text-light-primary hover:underline"
            >
              <span>Browse all jobs</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {loadingJobs ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-52 rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg animate-pulse"
                />
              ))}
            </div>
          ) : latestJobs.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-md items-stretch">
              {latestJobs.map((job) => {
                const companyName =
                  job?.company_detail?.company_name ||
                  job?.company_name ||
                  "Hiring Team";
                const isSaved = savedIds.has(job._id);
                const isContract =
                  (job.job_type || "").toLowerCase() === "contract";
                return (
                  <article
                    key={job._id}
                    className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg hover:border-light-primary transition-colors duration-state-change flex flex-col justify-between gap-gutter-md"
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
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded-full font-label text-label-sm capitalize ${
                                isContract
                                  ? "bg-light-warning-container text-light-on-warning-container"
                                  : "bg-light-secondary-container text-light-on-secondary-container"
                              }`}
                            >
                              {job.job_type}
                            </span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleSave(job._id)}
                          aria-label={`Bookmark ${job.title}`}
                          className={`p-1.5 rounded transition-colors duration-state-change ${
                            isSaved
                              ? "text-light-primary bg-light-primary-container"
                              : "text-light-outline hover:text-light-primary hover:bg-light-surface-container-low"
                          }`}
                        >
                          <Bookmark
                            className="w-4 h-4"
                            fill={isSaved ? "currentColor" : "none"}
                          />
                        </button>
                      </header>

                      <h3 className="font-headline text-title-md text-light-on-surface">
                        {job.title}
                      </h3>

                      <div className="flex flex-col gap-gutter-xs text-light-on-surface-variant">
                        <div className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-light-outline shrink-0" />
                          <span className="font-body text-body-sm truncate">
                            {job.location}
                          </span>
                        </div>
                        <p className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                          {job.salary_range}
                        </p>
                      </div>
                    </div>

                    <footer className="flex items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
                      <span className="font-body text-body-sm text-light-outline">
                        {formatRelativeDate(job.createdAt || job.posted_date)}
                      </span>
                      <Link
                        to={`/job-details/${job._id}`}
                        className="px-3 py-1.5 rounded border border-light-outline-variant text-light-on-surface hover:border-light-primary hover:text-light-primary font-headline text-label-md transition-colors duration-state-change"
                      >
                        View Details
                      </Link>
                    </footer>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-xl text-center">
              <p className="font-headline text-title-md text-light-on-surface">
                No jobs posted yet
              </p>
              <p className="font-body text-body-md text-light-on-surface-variant mt-1">
                Check back soon or post the first role from an employer account.
              </p>
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default Home;
