import { createContext, useCallback, useEffect, useState } from "react";
import api from "../lib/api";

export const JobdataContext = createContext();

function JobContext({ children }) {
  const [jobs, setJobs] = useState([]);
  const [loadingJobs, setLoading] = useState(true);
  const [seekerJobApplications, setSeekerJobApplications] = useState(null);
  const [Applications, setApplications] = useState(null);
  const [browseAllJobs, setBrowseAllJobs] = useState([]);

  const refreshJobs = useCallback(async (signal) => {
    setLoading(true);
    try {
      const [latestRes, browseRes] = await Promise.all([
        api.get("/api/v1/job/get-all-jobs", { signal }),
        api.get("/api/v1/job/browse-all-jobs", { signal }),
      ]);
      if (latestRes.status === 200 && latestRes.data?.success) {
        setJobs(latestRes.data.data || []);
      }
      if (browseRes.status === 200 && browseRes.data?.success) {
        setBrowseAllJobs(browseRes.data.data || []);
      }
    } catch (error) {
      if (error?.name !== "CanceledError" && error?.code !== "ERR_CANCELED") {
        setJobs([]);
        setBrowseAllJobs([]);
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    refreshJobs(controller.signal);
    return () => controller.abort();
  }, [refreshJobs]);

  return (
    <JobdataContext.Provider
      value={{
        jobs,
        setJobs,
        loadingJobs,
        setLoading,
        seekerJobApplications,
        setSeekerJobApplications,
        Applications,
        setApplications,
        browseAllJobs,
        setBrowseAllJobs,
        refreshJobs,
      }}
    >
      {children}
    </JobdataContext.Provider>
  );
}

export default JobContext;
