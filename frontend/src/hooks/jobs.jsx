import { useCallback, useContext, useState } from "react";
import { JobdataContext } from "../context/JobContext";
import api from "../lib/api";
import toast from "react-hot-toast";

function Jobs() {
  const {
    jobs,
    setJobs,
    setApplications,
    seekerJobApplications,
    setSeekerJobApplications,
    refreshJobs,
  } = useContext(JobdataContext);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [dashboardJobs, setDashboardJobs] = useState([]);

  const getAllJobs = useCallback(async () => {
    try {
      const res = await api.get("/api/v1/job/get-all-jobs");
      if (res.status === 200 && res.data?.success) {
        setJobs(res.data.data || []);
        return res.data.data;
      }
    } catch {
      return jobs;
    }
    return jobs;
  }, [jobs, setJobs]);

  const browseJobsQuery = useCallback(async (params, signal) => {
    const res = await api.get("/api/v1/job/browse-all-jobs", {
      params,
      signal,
    });
    return res.data;
  }, []);

  const getJobById = useCallback(async (id, signal) => {
    const res = await api.get(`/api/v1/job/get-job/${id}`, { signal });
    return res.data?.data || null;
  }, []);

  const createJob = useCallback(
    async (data) => {
      setError("");
      setSuccess("");
      try {
        const res = await api.post("/api/v1/job/new-job", data);
        if (res.status === 201 && res.data?.success) {
          toast.success(res.data.message);
          setSuccess(res.data.message);
          refreshJobs();
          return res.data;
        }
        return null;
      } catch (err) {
        const msg =
          err.response?.data?.errors?.[0]?.msg ||
          err.response?.data?.message ||
          "Failed to post job";
        setError(msg);
        toast.error(msg);
        return null;
      }
    },
    [refreshJobs]
  );

  const updateJob = useCallback(
    async (jobId, updates) => {
      try {
        const res = await api.patch(`/api/v1/job/${jobId}`, updates);
        if (res.status === 200 && res.data?.success) {
          setDashboardJobs((prev) =>
            prev.map((j) => (j._id === jobId ? res.data.data : j))
          );
          toast.success(res.data.message || "Job updated");
          refreshJobs();
          return res.data.data;
        }
        return null;
      } catch (err) {
        toast.error(err.response?.data?.message || "Failed to update job");
        return null;
      }
    },
    [refreshJobs]
  );

  const deleteJob = useCallback(
    async (jobId) => {
      try {
        const res = await api.delete(`/api/v1/job/${jobId}`);
        if (res.status === 200 && res.data?.success) {
          setDashboardJobs((prev) => prev.filter((j) => j._id !== jobId));
          toast.success("Job deleted");
          refreshJobs();
          return true;
        }
        return false;
      } catch (err) {
        toast.error(err.response?.data?.message || "Failed to delete job");
        return false;
      }
    },
    [refreshJobs]
  );

  const applyJob = useCallback(async (data) => {
    try {
      const application = await api.post("/api/v1/application/apply-job", data);
      if (application.status === 201 && application.data?.success) {
        toast.success("Application submitted successfully.");
        return application.data;
      }
      return null;
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to submit application");
      return null;
    }
  }, []);

  const activeJobs = useCallback(async (company_id, signal) => {
    if (!company_id) return [];
    try {
      const res = await api.get(`/api/v1/job/active-jobs/${company_id}`, {
        signal,
      });
      if (res.status === 200 && res.data?.success) {
        const list = res.data.data || [];
        setDashboardJobs(list);
        return list;
      }
      setDashboardJobs([]);
      return [];
    } catch (err) {
      if (err?.name !== "CanceledError" && err?.code !== "ERR_CANCELED") {
        setDashboardJobs([]);
      }
      return [];
    }
  }, []);

  const getAllApplication = useCallback(
    async (signal) => {
      try {
        const applications = await api.get(
          "/api/v1/application/get-all-application",
          { signal }
        );
        if (applications.status === 200 && applications.data?.success) {
          const list = applications.data.data || [];
          setSeekerJobApplications(list);
          return list;
        }
        return [];
      } catch (err) {
        if (err?.name !== "CanceledError" && err?.code !== "ERR_CANCELED") {
          setSeekerJobApplications([]);
        }
        return [];
      }
    },
    [setSeekerJobApplications]
  );

  const allApplications = useCallback(
    async (signal) => {
      try {
        const res = await api.get(
          "/api/v1/application/get-all-jobs-application",
          { signal }
        );
        if (res.status === 200 && res.data?.success) {
          const apps = res.data.applications || [];
          setApplications(apps);
          return apps;
        }
        return [];
      } catch (err) {
        if (err?.name !== "CanceledError" && err?.code !== "ERR_CANCELED") {
          setApplications([]);
        }
        return [];
      }
    },
    [setApplications]
  );

  const updateApplicationStatus = useCallback(
    async (applicationId, status) => {
      try {
        const res = await api.patch(
          `/api/v1/application/status/${applicationId}`,
          { status }
        );
        if (res.status === 200 && res.data?.success) {
          toast.success(`Candidate marked as ${status}`);
          setApplications((prev) =>
            Array.isArray(prev)
              ? prev.map((group) => ({
                  ...group,
                  application: (group.application || []).map((item) =>
                    item.applicationId === applicationId
                      ? { ...item, status }
                      : item
                  ),
                }))
              : prev
          );
          return res.data.data;
        }
        return null;
      } catch (err) {
        toast.error(err.response?.data?.message || "Failed to update status");
        return null;
      }
    },
    [setApplications]
  );

  return {
    getAllJobs,
    browseJobsQuery,
    getJobById,
    createJob,
    updateJob,
    deleteJob,
    activeJobs,
    applyJob,
    getAllApplication,
    allApplications,
    updateApplicationStatus,
    error,
    success,
    dashboardJobs,
    seekerJobApplications,
  };
}

export default Jobs;
