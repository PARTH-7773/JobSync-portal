import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  BadgeCheck,
  Building2,
  ExternalLink,
  MapPin,
  Search,
} from "lucide-react";
import Hearder from "../components/Hearder";
import Footer from "../components/Footer";
import useCompany from "../hooks/company";
import { getInitials } from "../utils/utils";

function Companies() {
  const { getPublicCompanies } = useCompany();
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    setLoading(true);
    getPublicCompanies(controller.signal)
      .then((list) => {
        if (active) setCompanies(list || []);
      })
      .catch(() => {
        if (active && !controller.signal.aborted) setCompanies([]);
      })
      .finally(() => {
        if (active && !controller.signal.aborted) setLoading(false);
      });
    return () => {
      active = false;
      controller.abort();
    };
  }, [getPublicCompanies]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return companies;
    return companies.filter(
      (c) =>
        (c.company_name || "").toLowerCase().includes(q) ||
        (c.industry || "").toLowerCase().includes(q) ||
        (c.location || "").toLowerCase().includes(q)
    );
  }, [companies, query]);

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <Hearder />

      <main className="flex-1 max-w-7xl w-full mx-auto px-gutter-md sm:px-gutter-lg py-gutter-xl flex flex-col gap-gutter-lg">
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <h1 className="font-headline text-headline-lg text-light-on-surface">
              Verified Companies
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Discover teams actively hiring on JobSync and explore their open
              positions.
            </p>
          </div>

          <div className="relative flex items-center w-full md:w-80">
            <Search className="w-4 h-4 text-light-outline absolute left-3 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search company, industry, city..."
              className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest pl-9 pr-3 py-2 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-2 focus:ring-light-primary-container focus:outline-none"
            />
          </div>
        </section>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-56 rounded-md border border-light-outline-variant bg-light-surface-container-lowest animate-pulse"
              />
            ))}
          </div>
        ) : filtered.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-md items-stretch">
            {filtered.map((company) => (
              <article
                key={company._id}
                className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg shadow-sm hover:border-light-primary transition-colors flex flex-col justify-between gap-gutter-md"
              >
                <div className="flex flex-col gap-gutter-md">
                  <header className="flex items-start justify-between gap-gutter-sm">
                    <div className="flex items-center gap-gutter-sm">
                      <div className="w-11 h-11 rounded bg-light-primary-container text-light-on-primary-container flex items-center justify-center font-headline text-title-md shrink-0">
                        {getInitials(company.company_name)}
                      </div>
                      <div>
                        <h2 className="font-headline text-title-md text-light-on-surface">
                          {company.company_name}
                        </h2>
                        <p className="font-body text-body-sm text-light-on-surface-variant capitalize">
                          {company.industry === "eduction"
                            ? "education"
                            : company.industry}
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                      <BadgeCheck className="w-3.5 h-3.5" />
                      Verified
                    </span>
                  </header>

                  <p className="font-body text-body-md text-light-on-surface-variant line-clamp-3">
                    {company.description}
                  </p>

                  <div className="flex items-center gap-1.5 text-light-on-surface-variant font-body text-body-sm">
                    <MapPin className="w-3.5 h-3.5 text-light-outline shrink-0" />
                    <span>{company.location}</span>
                  </div>
                </div>

                <footer className="flex items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
                  <Link
                    to={`/browse-job?search=${encodeURIComponent(
                      company.company_name
                    )}`}
                    className="px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-sm tabular-nums hover:bg-light-tertiary-container transition-colors"
                  >
                    {company.activeJobCount || 0} open{" "}
                    {company.activeJobCount === 1 ? "role" : "roles"}
                  </Link>

                  {company.website && (
                    <a
                      href={
                        company.website.startsWith("http")
                          ? company.website
                          : `https://${company.website}`
                      }
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-label text-label-md text-light-primary hover:underline"
                    >
                      <span>Website</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </footer>
              </article>
            ))}
          </div>
        ) : (
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
            <Building2 className="w-8 h-8 text-light-outline" />
            <h2 className="font-headline text-title-md text-light-on-surface">
              No companies found
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Try clearing your search or check back once employers complete
              their profiles.
            </p>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

export default Companies;
