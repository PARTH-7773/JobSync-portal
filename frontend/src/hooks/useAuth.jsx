import { useCallback, useContext } from "react";
import api from "../lib/api";
import { UserDataContext } from "../context/UserContext";
import toast from "react-hot-toast";
import { JobdataContext } from "../context/JobContext";
import { signInWithGooglePopup } from "../lib/firebase";

function useAuth() {
  const { setUser, setSeekerProfile } = useContext(UserDataContext);
  const { setSeekerJobApplications, setApplications } =
    useContext(JobdataContext);

  const register = useCallback(
    async (data) => {
      try {
        const response = await api.post("/api/v1/user/register", data);
        if (response.status === 201 && response.data?.success) {
          setUser(response.data.data);
        }
        return response;
      } catch (error) {
        return error.response ? error.response : { data: { message: error.message } };
      }
    },
    [setUser]
  );

  const login = useCallback(
    async (data) => {
      try {
        const response = await api.post("/api/v1/user/login", data);
        if (response.status === 200 && response.data?.success) {
          setUser(response.data.data);
        }
        return response;
      } catch (error) {
        return error.response ? error.response : { data: { message: error.message } };
      }
    },
    [setUser]
  );

  const loginWithGoogle = useCallback(
    async (role = "seeker") => {
      try {
        const { idToken } = await signInWithGooglePopup();
        const response = await api.post("/api/v1/user/google-auth", {
          idToken,
          role,
        });
        if (response.status === 200 && response.data?.success) {
          setUser(response.data.data);
        }
        return response;
      } catch (error) {
        if (error?.response) return error.response;
        return { data: { success: false, message: error?.message || "Google Sign-In failed" } };
      }
    },
    [setUser]
  );

  const logout = useCallback(async () => {
    try {
      const response = await api.get("/api/v1/user/logout");
      if (response.status === 200 && response.data?.success) {
        setUser(null);
        setSeekerProfile(null);
        setSeekerJobApplications(null);
        setApplications(null);
        return response.data;
      }
      return response.data;
    } catch (error) {
      return error.response?.data || { success: false, message: error.message };
    }
  }, [setUser, setSeekerProfile, setSeekerJobApplications, setApplications]);

  const updateSeekerProfile = useCallback(async (data) => {
    try {
      const res = await api.patch("/api/v1/user/update-profile", data);
      if (res.status === 200 && res.data?.success) {
        setSeekerProfile(res.data.data);
        toast.success("Profile updated successfully");
      }
      return res.data;
    } catch (error) {
      const msg = error.response?.data?.message || "Failed to update profile";
      toast.error(msg);
      return error.response?.data || { success: false, message: msg };
    }
  }, [setSeekerProfile]);

  const updateAccount = useCallback(
    async (data) => {
      try {
        const res = await api.patch("/api/v1/user/account", data);
        if (res.status === 200 && res.data?.success) {
          setUser(res.data.data);
          toast.success("Account updated successfully");
        }
        return res.data;
      } catch (error) {
        const msg = error.response?.data?.message || "Failed to update account";
        toast.error(msg);
        return error.response?.data || { success: false, message: msg };
      }
    },
    [setUser]
  );

  const getSeekerProfile = useCallback(
    async (signal) => {
      try {
        const res = await api.get("/api/v1/user/seeker-profile", { signal });
        if (res.status === 200 && res.data?.success) {
          setSeekerProfile(res.data.data);
          return res.data.data;
        }
        return null;
      } catch (error) {
        if (error?.name !== "CanceledError" && error?.code !== "ERR_CANCELED") {
          return null;
        }
        return null;
      }
    },
    [setSeekerProfile]
  );

  return {
    register,
    login,
    loginWithGoogle,
    logout,
    updateSeekerProfile,
    updateAccount,
    getSeekerProfile,
  };
}

export default useAuth;
