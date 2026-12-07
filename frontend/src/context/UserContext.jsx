import { createContext, useCallback, useEffect, useState } from "react";
import api from "../lib/api";

export const UserDataContext = createContext();

const UserContext = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [seekerProfile, setSeekerProfile] = useState(null);

  const refreshUser = useCallback(async (signal) => {
    try {
      const res = await api.get("/api/v1/user/profile", { signal });
      if (res.status === 200 && res.data?.success) {
        setUser(res.data.data || null);
      } else {
        setUser(null);
      }
    } catch (error) {
      if (error?.name !== "CanceledError" && error?.code !== "ERR_CANCELED") {
        setUser(null);
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    refreshUser(controller.signal);
    return () => controller.abort();
  }, [refreshUser]);

  return (
    <UserDataContext.Provider
      value={{
        user,
        setUser,
        loading,
        seekerProfile,
        setSeekerProfile,
        refreshUser,
      }}
    >
      {children}
    </UserDataContext.Provider>
  );
};

export default UserContext;
