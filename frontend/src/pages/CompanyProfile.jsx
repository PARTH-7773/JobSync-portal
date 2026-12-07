import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Building2, Save } from "lucide-react";
import Hearder from "../components/Hearder";
import Footer from "../components/Footer";
import useCompany from "../hooks/company";

const INDUSTRIES = [
  "technology",
  "healthcare",
  "finance",
  "education",
  "marketing",
  "manufacturing",
  "retail",
  "engineering",
  "other",
];

function CompanyProfile() {
  const { createCompanieProfile, getComapanyProfile, data, errors } =
    useCompany();

  const [companyName, setCompanyName] = useState("");
  const [industry, setIndustry] = useState("technology");
  const [location, setLocation] = useState("");
  const [website, setWebsite] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    getComapanyProfile(controller.signal);
    return () => controller.abort();
  }, [getComapanyProfile]);

  useEffect(() => {
    if (data) {
      setCompanyName(data.company_name || "");
      setIndustry(
        data.industry === "eduction"
          ? "education"
          : data.industry || "technology"
      );
      setLocation(data.location || "");
      setWebsite(data.website || "");
      setDescription(data.description || "");
    }
  }, [data]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    await createCompanieProfile({
      company_name: companyName.trim(),
      industry: industry.toLowerCase(),
      location: location.trim(),
      website: website.trim(),
      description: description.trim(),
    });
    setSaving(false);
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
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-headline text-headline-md text-light-on-surface">
                Manage Company Profile
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant">
                This profile appears on all your job postings and the Companies
                directory.
              </p>
            </div>
          </header>

          {errors && (
            <div className="rounded border border-light-error/30 bg-light-error-container text-light-on-error-container px-4 py-3 font-body text-body-md">
              {errors}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface">
                  Company Name *
                </span>
                <input
                  type="text"
                  required
                  minLength={5}
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="LinearScale Systems"
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary-container focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface">
                  Industry *
                </span>
                <select
                  required
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2.5 font-body text-body-md text-light-on-surface capitalize focus:border-light-primary focus:outline-none"
                >
                  {INDUSTRIES.map((ind) => (
                    <option key={ind} value={ind} className="capitalize">
                      {ind}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface">
                  Headquarters / Location *
                </span>
                <input
                  type="text"
                  required
                  minLength={3}
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="San Francisco, CA"
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary-container focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface">
                  Website *
                </span>
                <input
                  type="text"
                  required
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  placeholder="https://linearscale.io"
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary-container focus:outline-none"
                />
              </label>
            </div>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">
                About the Company *
              </span>
              <textarea
                rows={5}
                required
                minLength={10}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Share your mission, product, and engineering culture..."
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
                disabled={saving}
                className="inline-flex items-center gap-2 px-gutter-lg py-2.5 rounded bg-light-primary text-light-on-primary font-headline text-label-lg hover:bg-brand-indigo-hover transition-colors disabled:opacity-60 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? "Saving..." : "Save Company Profile"}</span>
              </button>
            </div>
          </form>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default CompanyProfile;
