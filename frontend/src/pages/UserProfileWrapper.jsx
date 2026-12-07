import { useContext, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { UserDataContext } from "../context/UserContext";
import Hearder from "../components/Hearder";

function UserProfileWrapper({ children, requiredRole = "seeker" }) {
  const { loading, user } = useContext(UserDataContext);
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading) {
      if (!user) {
        navigate("/signIn", { replace: true });
      } else if (requiredRole && user.role !== requiredRole) {
        navigate(
          user.role === "employer" ? "/employer-dashboard" : "/browse-job",
          { replace: true }
        );
      }
    }
  }, [user, loading, requiredRole, navigate]);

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

export default UserProfileWrapper;
