import { Route, Routes } from "react-router-dom";
import { Toaster } from "react-hot-toast";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Jobs from "./pages/Jobs";
import JobDetails from "./pages/JobDetails";
import Companies from "./pages/Companies";
import Profile from "./pages/Profile";
import PostJob from "./pages/PostJob";
import UserProfileWrapper from "./pages/UserProfileWrapper";
import MyApplications from "./pages/MyApplications";
import CompanyProfile from "./pages/CompanyProfile";
import EmployerProfileWrapper from "./pages/EmployerProfileWrapper";
import Notification from "./pages/Notification";
import Employer_Dashboard from "./pages/Employer_Dashboard";
import View_applications from "./pages/View_applications";
import NotFound from "./pages/NotFound";

function App() {
  return (
    <div>
      <Toaster position="bottom-center" reverseOrder={false} />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/signIn" element={<Login />} />
        <Route path="/signUp" element={<Register />} />
        <Route path="/browse-job" element={<Jobs />} />
        <Route path="/companies" element={<Companies />} />
        <Route path="/job-details/:id" element={<JobDetails />} />

        {/* Authenticated User Routes */}
        <Route
          path="/profile"
          element={
            <UserProfileWrapper requiredRole={null}>
              <Profile />
            </UserProfileWrapper>
          }
        />
        <Route
          path="/notification"
          element={
            <UserProfileWrapper requiredRole={null}>
              <Notification />
            </UserProfileWrapper>
          }
        />

        {/* Seeker Routes */}
        <Route
          path="/my-applications"
          element={
            <UserProfileWrapper requiredRole="seeker">
              <MyApplications />
            </UserProfileWrapper>
          }
        />

        {/* Employer Routes */}
        <Route
          path="/company-profile"
          element={
            <EmployerProfileWrapper>
              <CompanyProfile />
            </EmployerProfileWrapper>
          }
        />
        <Route
          path="/post-job"
          element={
            <EmployerProfileWrapper>
              <PostJob />
            </EmployerProfileWrapper>
          }
        />
        <Route
          path="/employer-dashboard"
          element={
            <EmployerProfileWrapper>
              <Employer_Dashboard />
            </EmployerProfileWrapper>
          }
        />
        <Route
          path="/view-applications"
          element={
            <EmployerProfileWrapper>
              <View_applications />
            </EmployerProfileWrapper>
          }
        />  

      <Route path="*" element={<NotFound />} />
      </Routes>
    </div>
  );
}

export default App;
