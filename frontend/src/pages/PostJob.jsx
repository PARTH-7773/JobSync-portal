import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, BriefcaseBusiness } from "lucide-react";
import Hearder from "../components/Hearder";
import Footer from "../components/Footer";
import JobsHook from "../hooks/jobs";

const CATEGORIES = [
  "technology",
  "engineering",
  "finance",
  "marketing",
  "healthcare",
  "education",
  "sales",
];

function PostJob() {
  const { createJob, error } = JobsHook();
  const [title, setTitle] = useState("");
  const [jobType, setJobType] = useState("full-time");
  const [category, setCategory] = useState("technology");
  const [location, setLocation] = useState("");
  const [salary, setSalary] = useState("");
  const [description, setDescription] = useState("");
  const [requirements, setRequirements] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const res = await createJob({
      title: title.trim(),
      description: description.trim(),
      requirements: requirements.trim(),
      location: location.trim(),
      salary_range: salary.trim(),
      job_type: jobType,
      category: category.toLowerCase(),
    });
    setSubmitting(false);

    if (res?.success) {
      navigate("/employer-dashboard", { replace: true });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <Hearder />

      <main className="flex-1 max-w-3xl w-full mx-auto px-gutter-md sm:px-gutter-lg py-gutter-xl flex flex-col gap-gutter-lg">
        <Link
          to="/employer-dashboard"
          className="inline-flex items-center gap-1.5 font-label text-label-md text-light-on-surface-variant hover:text-light-primary w-fit"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </Link>

        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-xl shadow-sm flex flex-col gap-gutter-lg">
          <header className="flex items-center gap-gutter-md pb-gutter-md border-b border-light-outline-variant">
            <div className="w-11 h-11 rounded bg-light-primary-container text-light-on-primary-container flex items-center justify-center shrink-0">
              <BriefcaseBusiness className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-headline text-headline-md text-light-on-surface">
                Post a New Job
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Publish a verified opening to start receiving candidate
                applications.
              </p>
            </div>
          </header>

          {error && (
            <div className="rounded border border-light-error/30 bg-light-error-container text-light-on-error-container px-4 py-3 font-body text-body-md">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">
                Job Title *
              </span>
              <input
                type="text"
                required
                minLength={5}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Senior Frontend Engineer"
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary-container focus:outline-none"
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface">
                  Job Type *
                </span>
                <select
                  required
                  value={jobType}
                  onChange={(e) => setJobType(e.target.value)}
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                >
                  <option value="full-time">Full-time</option>
                  <option value="part-time">Part-time</option>
                  <option value="contract">Contract</option>
                  <option value="internship">Internship</option>
                </select>
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface">
                  Category *
                </span>
                <select
                  required
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2.5 font-body text-body-md text-light-on-surface capitalize focus:border-light-primary focus:outline-none"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat} className="capitalize">
                      {cat}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface">
                  Location *
                </span>
                <input
                  type="text"
                  required
                  minLength={3}
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="San Francisco, CA · Hybrid or Remote"
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary-container focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface">
                  Salary Range *
                </span>
                <input
                  type="text"
                  required
                  value={salary}
                  onChange={(e) => setSalary(e.target.value)}
                  placeholder="e.g. $120k - $150k / yr"
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary-container focus:outline-none"
                />
              </label>
            </div>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">
                Job Description *
              </span>
              <textarea
                rows={5}
                required
                minLength={10}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the role, team, and key responsibilities..."
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest p-3 font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary-container focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">
                Requirements &amp; Qualifications *
              </span>
              <textarea
                rows={4}
                required
                minLength={10}
                value={requirements}
                onChange={(e) => setRequirements(e.target.value)}
                placeholder="List required experience, technical stack, or qualifications..."
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest p-3 font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary-container focus:outline-none"
              />
            </label>

            <div className="flex items-center justify-end gap-gutter-sm pt-gutter-md border-t border-light-outline-variant">
              <Link
                to="/employer-dashboard"
                className="px-gutter-md py-2.5 rounded border border-light-outline-variant text-light-on-surface font-headline text-label-lg hover:bg-light-surface-container-low"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={submitting}
                className="px-gutter-lg py-2.5 rounded bg-light-primary text-light-on-primary font-headline text-label-lg hover:bg-brand-indigo-hover transition-colors disabled:opacity-60 cursor-pointer"
              >
                {submitting ? "Publishing..." : "Publish Job"}
              </button>
            </div>
          </form>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default PostJob;
