import { useContext, useEffect } from "react";
import { UserDataContext } from "../context/UserContext";
import { useNavigate } from "react-router-dom";
import Hearder from "../components/Hearder";

function EmployerProfileWrapper({ children }) {
  const { loading, user } = useContext(UserDataContext);
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading) {
      if (!user) {
        navigate("/signIn", { replace: true });
      } else if (user.role !== "employer") {
        navigate("/", { replace: true });
      }
    }
  }, [user, loading, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-light-surface">
        <Hearder />
        <div className="flex-1 flex justify-center items-center">
          <span className="font-headline text-title-md text-light-on-surface-variant">
            Verifying session...
          </span>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

export default EmployerProfileWrapper;
