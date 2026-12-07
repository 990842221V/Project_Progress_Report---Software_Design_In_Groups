import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './component/shared/ProtectedRoute';

// Auth Pages
import Login from './Pages/auth/Login';
import SignUp from './Pages/auth/SignUp';

// HR Pages
import HRDashboard from './Pages/hr/Dashboard';
import HRManageInternships from './Pages/hr/ManageInternships';
import HRApplications from './Pages/hr/Applications';
import HRFeedback from './Pages/hr/Feedback';
import HRMessages from './Pages/hr/Messages';
import HRCompanyProfile from './Pages/hr/CompanyProfile';
import HRSettings from './Pages/hr/Settings';
import CreateInternship from './Pages/hr/CreateInternship';
import HRDailyLogs from './Pages/hr/DailyLogs';

// Student Pages
import Dashboard from './Pages/student/Dashboard';
import InternshipSearch from './Pages/student/InternshipSearch';
import Applications from './Pages/student/Applications';
import Documents from './Pages/student/Documents';
import Messages from './Pages/student/Messages';
import Profile from './Pages/student/Profile';
import Settings from './Pages/student/Settings';
import InternshipDetails from './Pages/student/InternshipDetails';
import StudentFeedback from './Pages/student/Feedback';
import StudentDailyLogs from './Pages/student/DailyLogs';

// Admin Pages
import AdminDashboard from './Pages/admin/Dashboard';
import AdminUsers from './Pages/admin/Users';
import AdminStudentDetails from './Pages/admin/StudentDetails';
import AdminCompanies from './Pages/admin/Companies';
import AdminCompanyDetails from './Pages/admin/CompanyDetails';
import AdminDailyLogs from './Pages/admin/DailyLogs';
import AdminVerifications from './Pages/admin/Verifications';
import AdminInternships from './Pages/admin/Internships';
import AdminReports from './Pages/admin/Reports';
import AdminSettings from './Pages/admin/Settings';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<SignUp />} />

        {/* HR Routes */}
        <Route path="/hr/dashboard" element={<ProtectedRoute allowedRoles={['hr']}><HRDashboard /></ProtectedRoute>} />
        <Route path="/hr/manage-internships" element={<ProtectedRoute allowedRoles={['hr']}><HRManageInternships /></ProtectedRoute>} />
        <Route path="/hr/create-internship" element={<ProtectedRoute allowedRoles={['hr']}><CreateInternship /></ProtectedRoute>} />
        <Route path="/hr/edit-internship/:id" element={<ProtectedRoute allowedRoles={['hr']}><CreateInternship /></ProtectedRoute>} />
        <Route path="/hr/applications" element={<ProtectedRoute allowedRoles={['hr']}><HRApplications /></ProtectedRoute>} />
        <Route path="/hr/daily-logs" element={<ProtectedRoute allowedRoles={['hr']}><HRDailyLogs /></ProtectedRoute>} />
        <Route path="/hr/feedback" element={<ProtectedRoute allowedRoles={['hr']}><HRFeedback /></ProtectedRoute>} />
        <Route path="/hr/messages" element={<ProtectedRoute allowedRoles={['hr']}><HRMessages /></ProtectedRoute>} />
        <Route path="/hr/company-profile" element={<ProtectedRoute allowedRoles={['hr']}><HRCompanyProfile /></ProtectedRoute>} />
        <Route path="/hr/settings" element={<ProtectedRoute allowedRoles={['hr']}><HRSettings /></ProtectedRoute>} />

        {/* Student Routes */}
        <Route path="/student/dashboard" element={<ProtectedRoute allowedRoles={['student']}><Dashboard /></ProtectedRoute>} />
        <Route path="/student/internship-search" element={<ProtectedRoute allowedRoles={['student']}><InternshipSearch /></ProtectedRoute>} />
        <Route path="/student/applications" element={<ProtectedRoute allowedRoles={['student']}><Applications /></ProtectedRoute>} />
        <Route path="/student/daily-logs" element={<ProtectedRoute allowedRoles={['student']}><StudentDailyLogs /></ProtectedRoute>} />
        <Route path="/student/documents" element={<ProtectedRoute allowedRoles={['student']}><Documents /></ProtectedRoute>} />
        <Route path="/student/messages" element={<ProtectedRoute allowedRoles={['student']}><Messages /></ProtectedRoute>} />
        <Route path="/student/profile" element={<ProtectedRoute allowedRoles={['student']}><Profile /></ProtectedRoute>} />
        <Route path="/student/settings" element={<ProtectedRoute allowedRoles={['student']}><Settings /></ProtectedRoute>} />
        <Route path="/student/internships/:id" element={<ProtectedRoute allowedRoles={['student']}><InternshipDetails /></ProtectedRoute>} />
        <Route path="/student/feedback" element={<ProtectedRoute allowedRoles={['student']}><StudentFeedback /></ProtectedRoute>} />

        {/* Admin Routes */}
        <Route path="/admin/dashboard" element={<ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/users" element={<ProtectedRoute allowedRoles={['admin']}><AdminUsers /></ProtectedRoute>} />
        <Route path="/admin/students/:id" element={<ProtectedRoute allowedRoles={['admin']}><AdminStudentDetails /></ProtectedRoute>} />
        <Route path="/admin/companies" element={<ProtectedRoute allowedRoles={['admin']}><AdminCompanies /></ProtectedRoute>} />
        <Route path="/admin/companies/:id" element={<ProtectedRoute allowedRoles={['admin']}><AdminCompanyDetails /></ProtectedRoute>} />
        <Route path="/admin/daily-logs" element={<ProtectedRoute allowedRoles={['admin']}><AdminDailyLogs /></ProtectedRoute>} />
        <Route path="/admin/verifications" element={<ProtectedRoute allowedRoles={['admin']}><AdminVerifications /></ProtectedRoute>} />
        <Route path="/admin/internships" element={<ProtectedRoute allowedRoles={['admin']}><AdminInternships /></ProtectedRoute>} />
        <Route path="/admin/reports" element={<ProtectedRoute allowedRoles={['admin']}><AdminReports /></ProtectedRoute>} />
        <Route path="/admin/settings" element={<ProtectedRoute allowedRoles={['admin']}><AdminSettings /></ProtectedRoute>} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
