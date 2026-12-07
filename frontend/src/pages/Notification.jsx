import { useContext, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Bell, CheckCircle2, Clock } from "lucide-react";
import Hearder from "../components/Hearder";
import Footer from "../components/Footer";
import { UserDataContext } from "../context/UserContext";
import { JobdataContext } from "../context/JobContext";
import JobsHook from "../hooks/jobs";
import { formatRelativeDate } from "../utils/utils";

function Notification() {
  const { user } = useContext(UserDataContext);
  const { seekerJobApplications, Applications } = useContext(JobdataContext);
  const { getAllApplication, allApplications } = JobsHook();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    const controller = new AbortController();
    let active = true;
    const task =
      user.role === "employer"
        ? allApplications(controller.signal)
        : getAllApplication(controller.signal);

    Promise.resolve(task).finally(() => {
      if (active && !controller.signal.aborted) setLoading(false);
    });
    return () => {
      active = false;
      controller.abort();
    };
  }, [user, allApplications, getAllApplication]);

  const notifications = useMemo(() => {
    if (!user) return [];
    if (user.role === "employer") {
      const items = [];
      (Array.isArray(Applications) ? Applications : []).forEach((group) => {
        (group.application || []).forEach((app) => {
          items.push({
            id: app.applicationId,
            title: `${app.applicantName} applied for ${group.jobTitle}`,
            subtitle: `Status: ${app.status}`,
            date: app.appliedAt,
            link: `/view-applications?jobId=${group._id}`,
          });
        });
      });
      return items.slice(0, 12);
    }

    return (Array.isArray(seekerJobApplications) ? seekerJobApplications : [])
      .slice(0, 12)
      .map((app) => ({
        id: app._id,
        title: `Application for ${app.job_detail?.title || "role"} is ${
          app.status || "pending"
        }`,
        subtitle: app.job_detail?.company_detail?.company_name || "JobSync",
        date: app.updatedAt || app.applied_date,
        link: `/job-details/${app.job_id}`,
      }));
  }, [user, Applications, seekerJobApplications]);

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <Hearder />

      <main className="flex-1 max-w-3xl w-full mx-auto px-gutter-md sm:px-gutter-lg py-gutter-xl flex flex-col gap-gutter-lg">
        <div className="flex items-center gap-gutter-sm">
          <div className="w-10 h-10 rounded bg-light-primary-container text-light-on-primary-container flex items-center justify-center">
            <Bell className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-headline text-headline-lg text-light-on-surface">
              Notifications
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Recent activity across your applications and job postings.
            </p>
          </div>
        </div>

        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-sm divide-y divide-light-outline-variant overflow-hidden">
          {loading ? (
            <div className="p-gutter-xl text-center font-body text-body-md text-light-on-surface-variant">
              Loading activity...
            </div>
          ) : notifications.length > 0 ? (
            notifications.map((item) => (
              <div
                key={item.id}
                className="p-gutter-md sm:p-gutter-lg flex flex-wrap items-center justify-between gap-gutter-md hover:bg-light-surface transition-colors"
              >
                <div className="flex items-start gap-gutter-sm">
                  <CheckCircle2 className="w-5 h-5 text-light-primary shrink-0 mt-0.5" />
                  <div>
                    <p className="font-headline text-label-lg text-light-on-surface">
                      {item.title}
                    </p>
                    <p className="font-body text-body-sm text-light-on-surface-variant flex items-center gap-1.5 mt-0.5">
                      <span>{item.subtitle}</span>
                      <span>·</span>
                      <Clock className="w-3.5 h-3.5 text-light-outline" />
                      <span>{formatRelativeDate(item.date)}</span>
                    </p>
                  </div>
                </div>
                <Link
                  to={item.link}
                  className="px-3 py-1.5 rounded border border-light-outline-variant text-light-on-surface font-label text-label-md hover:bg-light-surface-container-low"
                >
                  View
                </Link>
              </div>
            ))
          ) : (
            <div className="p-gutter-xl text-center font-body text-body-md text-light-on-surface-variant">
              No notifications yet.
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default Notification;
