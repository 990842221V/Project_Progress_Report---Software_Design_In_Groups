import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
// import './App.css';

// HR Pages
import HRDashboard from './Pages/hr/Dashboard';
import HRManageInternships from './Pages/hr/ManageInternships';
import HRApplications from './Pages/hr/Applications';
import HRFeedback from './Pages/hr/Feedback';
import HRMessages from './Pages/hr/Messages';
import HRCompanyProfile from './Pages/hr/CompanyProfile';
import HRSettings from './Pages/hr/Settings';
import CreateInternship from './Pages/hr/CreateInternship';

// KEY FIX: Import as 'Login' (Uppercase), even if the file is 'login.jsx'
import Login from './Pages/auth/Login';
import SignUp from './Pages/auth/SignUp';
import Dashboard from './Pages/student/Dashboard';
import InternshipSearch from './Pages/student/InternshipSearch';
import Applications from './Pages/student/Applications';
import Documents from './Pages/student/Documents';
import Messages from './Pages/student/Messages';
import Profile from './Pages/student/Profile';
import Settings from './Pages/student/Settings';
import InternshipDetails from './Pages/student/InternshipDetails';
import StudentFeedback from './Pages/student/Feedback';



function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* FIX: Navigate to the route URL "/login", NOT the folder path */}
        <Route path="/" element={<Navigate to="/login" replace />} />

        {/* HR Routes */}
        <Route path="/hr/dashboard" element={<HRDashboard />} />
        <Route path="/hr/manage-internships" element={<HRManageInternships />} />
        <Route path="/hr/create-internship" element={<CreateInternship />} />
        <Route path="/hr/applications" element={<HRApplications />} />
        <Route path="/hr/feedback" element={<HRFeedback />} />
        <Route path="/hr/messages" element={<HRMessages />} />
        <Route path="/hr/company-profile" element={<HRCompanyProfile />} />
        <Route path="/hr/settings" element={<HRSettings />} />

        {/* FIX: Use the capitalized <Login /> component */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/student/dashboard" element={<Dashboard />} />
        <Route path="/student/internship-search" element={<InternshipSearch />} />
        <Route path="/student/applications" element={<Applications />} />
        <Route path="/student/documents" element={<Documents />} />
        <Route path="/student/messages" element={<Messages />} />
        <Route path="/student/profile" element={<Profile />} />
        <Route path="/student/settings" element={<Settings />} />
        <Route path="/student/internships/:id" element={<InternshipDetails />} />
        <Route path="/student/feedback" element={<StudentFeedback />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;