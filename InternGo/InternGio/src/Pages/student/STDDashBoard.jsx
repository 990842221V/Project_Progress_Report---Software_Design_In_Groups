import React, { useState, useEffect } from 'react';
import StudentLayout from '../../component/student/layout/StudentLayout';
import StatsCards from '../../component/student/dashboard/StatsCards';
import UpcomingDeadlines from '../../component/student/dashboard/UpcomingDeadlines';
import ApplicationStatus from '../../component/student/dashboard/ApplicationStatus';
import WelcomeBanner from '../../component/student/dashboard/WelcomeBanner';
import { FaSpinner } from 'react-icons/fa';

const STDDashBoard = () => {
  const [loading, setLoading] = useState(true);
  const [studentName, setStudentName] = useState("Student");
  
  // Real Data State
  const [stats, setStats] = useState({
    totalApplications: 0,
    interviews: 0,
    pending: 0,
    accepted: 0
  });
  const [recentApplications, setRecentApplications] = useState([]);
  const [upcomingDeadlines, setUpcomingDeadlines] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const storedUser = JSON.parse(localStorage.getItem('user'));
      
      if (!token || !storedUser) return;

      // 1. Get User Details from LocalStorage
      setStudentName(storedUser.fullName || "Student");

      // 2. Fetch All Applications (for stats & list)
      const appResponse = await fetch('https://interngo-backend-70jc.onrender.com/api/applications/student', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (!appResponse.ok) throw new Error("Failed to fetch applications");
      const apps = await appResponse.json();

      // 3. Calculate Stats & Format Data
      const total = apps.length;
      // Match status strings from your custom backend logic
      const interviews = apps.filter(a => ['interview', 'screening'].includes(a.status?.toLowerCase())).length;
      const pending = apps.filter(a => ['pending'].includes(a.status?.toLowerCase())).length;
      const accepted = apps.filter(a => ['accepted'].includes(a.status?.toLowerCase())).length;

      setStats({ totalApplications: total, interviews, pending, accepted });

      // Format for the UI component expectations (mapping companyName)
      const formattedApps = apps.slice(0, 5).map(app => ({
        id: app.id,
        status: app.status,
        applied_at: app.createdAt,
        internship: {
          id: app.internship?.id,
          title: app.internship?.title,
          company_name: app.internship?.companyName,
          location: app.internship?.location
        }
      }));
      setRecentApplications(formattedApps);

      // 4. Fetch Internships (for deadlines)
      const internResponse = await fetch('https://interngo-backend-70jc.onrender.com/api/internships');
      if (internResponse.ok) {
        const jobs = await internResponse.json();
        const today = new Date();
        
        // Filter and format for UpcomingDeadlines component
        const formattedJobs = jobs
          .filter(job => new Date(job.deadline) >= today)
          .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
          .slice(0, 5)
          .map(job => ({
            ...job,
            company_name: job.companyName
          }));
          
        setUpcomingDeadlines(formattedJobs);
      }

    } catch (error) {
      console.error("Error fetching dashboard:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <StudentLayout pageTitle="Dashboard">
        <div className="flex justify-center items-center h-[80vh]">
          <FaSpinner className="animate-spin text-4xl text-blue-600" />
        </div>
      </StudentLayout>
    );
  }

  return (
    <StudentLayout pageTitle="Dashboard">
      <div className="space-y-6">
        <WelcomeBanner studentName={studentName} />
        
        {/* Pass real stats to the cards */}
        <StatsCards stats={stats} />
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            {/* Pass real applications */}
            <ApplicationStatus applications={recentApplications} />
          </div>
          <div className="lg:col-span-1">
            {/* Pass real job deadlines */}
            <UpcomingDeadlines internships={upcomingDeadlines} />
          </div>
        </div>
      </div>
    </StudentLayout>
  );
};

export default STDDashBoard;