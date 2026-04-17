// import React from 'react';
// import { Routes, Route } from 'react-router-dom';
// import DashboardLayout from './components/DashboardLayout';
// import ReviewResume from './pages/jobseeker/ReviewResume'; 
// // Auth & Standalone Pages
// import Login from './pages/Login';
// import SignUp from './pages/SignUp';
// import RoleSelection from './pages/RoleSelection';
// import Logout from './pages/Logout';
// import Landing from './pages/Landing';
// // Shared Pages
// import Settings from './pages/Settings';
// import History from './pages/History';
// import ProposalDetail from './pages/ProposalDetail';
// // Marketer Pages
// import Dashboard from './pages/marketer/Dashboard';
// import NewCampaign from './pages/marketer/NewCampaign';
// import CampaignProcessing from './pages/marketer/CampaignProcessing';
// import CampaignReview from './pages/marketer/CampaignReview';
// import CampaignDetails from './pages/marketer/CampaignDetails'; // <--- IMPORT ADDED HERE
// import CampaignAnalytics from './pages/marketer/CampaignAnalytics';

// // Job Seeker Pages
// import UploadResume from './pages/jobseeker/UploadResume';
// import JobSearch from './pages/jobseeker/JobSearch';
// import JobDetails from './pages/jobseeker/JobDetails';
// import ProposalViewer from './pages/jobseeker/ProposalViewer';

// function App() {
//   return (
//     <Routes>
//       <Route path="/" element={<Landing />} />
//       {/* Auth & Standalone Routes */}
//       <Route path="/" element={<Login />} />
//       <Route path="/signup" element={<SignUp />} />
//       <Route path="/role-selection" element={<RoleSelection />} />
//       <Route path="/logout" element={<Logout />} />

//       {/* Main App Routes with the Dashboard Layout */}
//       <Route element={<DashboardLayout />}>
//         {/* Marketer Flow Routes */}
//         <Route path="/dashboard" element={<Dashboard />} />
//         <Route path="/new-campaign" element={<NewCampaign />} />
//         <Route path="/campaign-processing" element={<CampaignProcessing />} />
//         <Route path="/campaign-review" element={<CampaignReview />} />
//         <Route path="/campaigns/:id" element={<CampaignDetails />} />
//         <Route path="/analytics" element={<CampaignAnalytics />} />

//         {/* Job Seeker Flow Routes */}
//         <Route path="/jobs" element={<UploadResume />} />
//         <Route path="/jobs/search" element={<JobSearch />} />
//         <Route path="/jobs/:jobId" element={<JobDetails />} />
//         <Route path="/proposal-processing" element={<CampaignProcessing />} />
//         <Route path="/jobs/:jobId/proposal" element={<ProposalViewer />} />
//         <Route path="/jobs/review" element={<ReviewResume />} />

//         {/* Shared Routes */}
//         <Route path="/settings" element={<Settings />} />
//         <Route path="/history" element={<History />} />
//         <Route path="/history/proposal/:id" element={<ProposalDetail />} />
//       </Route>
//     </Routes>
//   );
// }

// export default App;
import React, { useContext } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import AuthContext from './context/AuthContext';
import DashboardLayout from './components/DashboardLayout';

// Standalone Pages
import Landing from './pages/Landing';
import Login from './pages/Login';
import SignUp from './pages/SignUp';
import RoleSelection from './pages/RoleSelection';
import Logout from './pages/Logout';

// Shared Pages
import Settings from './pages/Settings';
import History from './pages/History';
import ProposalDetail from './pages/ProposalDetail';

// Marketer Pages
import Dashboard from './pages/marketer/Dashboard';
import NewCampaign from './pages/marketer/NewCampaign';
import CampaignProcessing from './pages/marketer/CampaignProcessing';
import CampaignReview from './pages/marketer/CampaignReview';
import CampaignDetails from './pages/marketer/CampaignDetails';
import CampaignAnalytics from './pages/marketer/CampaignAnalytics';

// Job Seeker Pages
import UploadResume from './pages/jobseeker/UploadResume';
import ReviewResume from './pages/jobseeker/ReviewResume'; 
import JobSearch from './pages/jobseeker/JobSearch';
import JobDetails from './pages/jobseeker/JobDetails';
import ProposalViewer from './pages/jobseeker/ProposalViewer';

function App() {
  const { token } = useContext(AuthContext);

  return (
    <Routes>
      {/* 1. PUBLIC ROUTES (Accessible by everyone) */}
      <Route path="/" element={<Landing />} />
      
      {/* 
         If user is already logged in, redirect them away from Login/Signup 
         to Role Selection automatically.
      */}
      <Route path="/login" element={token ? <Navigate to="/role-selection" /> : <Login />} />
      <Route path="/signup" element={token ? <Navigate to="/role-selection" /> : <SignUp />} />
      
      {/* 2. AUTH PROTECTED STANDALONE ROUTES */}
      <Route path="/role-selection" element={token ? <RoleSelection /> : <Navigate to="/login" />} />
      <Route path="/logout" element={<Logout />} />

      {/* 3. DASHBOARD ROUTES (Require Login & Layout) */}
      <Route element={token ? <DashboardLayout /> : <Navigate to="/login" />}>
        
        {/* Marketer Flow */}
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/new-campaign" element={<NewCampaign />} />
        <Route path="/campaign-processing" element={<CampaignProcessing />} />
        <Route path="/campaign-review" element={<CampaignReview />} />
        <Route path="/campaigns/:id" element={<CampaignDetails />} />
        <Route path="/analytics" element={<CampaignAnalytics />} />

        {/* Job Seeker Flow */}
        <Route path="/jobs" element={<UploadResume />} />
        <Route path="/jobs/review" element={<ReviewResume />} />
        <Route path="/jobs/search" element={<JobSearch />} />
        <Route path="/jobs/:jobId" element={<JobDetails />} />
        <Route path="/proposal-processing" element={<CampaignProcessing />} />
        <Route path="/jobs/:jobId/proposal" element={<ProposalViewer />} />

        {/* Shared History & Settings */}
        <Route path="/settings" element={<Settings />} />
        <Route path="/history" element={<History />} />
        <Route path="/history/proposal/:id" element={<ProposalDetail />} />
      </Route>

      {/* Fallback for broken links */}
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

export default App;