import { useCallback, useState } from "react";
import api from "../lib/api";
import toast from "react-hot-toast";

function useCompany() {
  const [success, setSuccess] = useState("");
  const [errors, setErrors] = useState("");
  const [data, setData] = useState(null);

  const createCompanieProfile = useCallback(async (profileData) => {
    setErrors("");
    setSuccess("");
    try {
      const res = await api.post("/api/v1/companies/create-companie", profileData);
      if (res.status === 200 && res.data?.success) {
        setData(res.data.data);
        setSuccess(res.data.message);
        toast.success(res.data.message);
        return res.data;
      }
      return null;
    } catch (error) {
      const msg =
        error.response?.data?.errors?.[0]?.msg ||
        error.response?.data?.message ||
        "Failed to save company profile";
      setErrors(msg);
      toast.error(msg);
      return null;
    }
  }, []);

  const getComapanyProfile = useCallback(async (signal) => {
    try {
      const res = await api.get("/api/v1/companies/get-coompanie-profile", {
        signal,
      });
      if (res.data?.success) {
        setData(res.data.data || null);
        return res.data.data || null;
      }
      return null;
    } catch (error) {
      if (error?.name !== "CanceledError" && error?.code !== "ERR_CANCELED") {
        return null;
      }
      return null;
    }
  }, []);

  const getPublicCompanies = useCallback(async (signal) => {
    const res = await api.get("/api/v1/companies/public", { signal });
    return res.data?.data || [];
  }, []);

  return {
    createCompanieProfile,
    getComapanyProfile,
    getPublicCompanies,
    success,
    errors,
    data,
  };
}

export default useCompany;
