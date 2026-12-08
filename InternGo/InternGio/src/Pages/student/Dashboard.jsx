import React, { useState, useEffect } from 'react';
import StudentLayout from '../../component/student/layout/StudentLayout';
import WelcomeBanner from '../../component/student/dashboard/WelcomeBanner';
import StatsCards from '../../component/student/dashboard/StatsCards';
import InternshipList from '../../component/student/dashboard/InternshipList';
import ApplicationStatus from '../../component/student/dashboard/ApplicationStatus';
import UpcomingDeadlines from '../../component/student/dashboard/UpcomingDeadlines';
import Announcements from '../../component/student/dashboard/Announcements';
import QuickActions from '../../component/student/dashboard/QuickActions';
import { FaSpinner } from 'react-icons/fa';

const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const [userName, setUserName] = useState('Student');

  const [stats, setStats] = useState({
    totalApplications: 0,
    interviews: 0,
    pending: 0,
    accepted: 0
  });

  const [recentInternships, setRecentInternships] = useState([]);
  const [recentApplications, setRecentApplications] = useState([]);
  const [upcomingDeadlines, setUpcomingDeadlines] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const userStr = localStorage.getItem('user');

      if (!token || !userStr) return;

      const user = JSON.parse(userStr);
      if (user.fullName) {
        setUserName(user.fullName.split(' ')[0]);
      }

      const [appResponse, jobsResponse] = await Promise.all([
        fetch('https://interngo-backend-70jc.onrender.com/api/applications/student', {
          headers: { Authorization: `Bearer ${token}` }
        }),
        fetch('https://interngo-backend-70jc.onrender.com/api/internships', {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);

      if (appResponse.ok) {
        const apps = await appResponse.json();
        const total = apps.length;
        const interviews = apps.filter(a => ['interview', 'shortlisted'].includes(a.status?.toLowerCase())).length;
        const pending = apps.filter(a => ['pending', 'screening', 'review', 'reviewing', 'new'].includes(a.status?.toLowerCase())).length;
        const accepted = apps.filter(a => ['accepted', 'approved', 'hired'].includes(a.status?.toLowerCase())).length;

        setStats({ totalApplications: total, interviews, pending, accepted });

        const formattedApps = apps.slice(0, 4).map(app => ({
          id: app.id,
          status: app.status,
          applied_at: app.createdAt,
          internship: {
            title: app.internship?.title,
            company_name: app.internship?.companyName,
            location: app.internship?.location
          }
        }));
        setRecentApplications(formattedApps);
      }

      if (jobsResponse.ok) {
        const jobs = await jobsResponse.json();
        const activeJobs = jobs.filter(job => job.isActive !== false);

        setRecentInternships(
          activeJobs.slice(0, 3).map(job => ({
            ...job,
            company_name: job.companyName,
            posted_at: job.createdAt
          }))
        );

        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const deadlines = activeJobs
          .filter(job => job.deadline && new Date(job.deadline) >= today)
          .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
          .slice(0, 4)
          .map(job => ({ ...job, company_name: job.companyName }));
        setUpcomingDeadlines(deadlines);
      }
    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <StudentLayout pageTitle="Dashboard" pageSubtitle={`Welcome back, ${userName}!`}>
        <div className="flex justify-center items-center h-[60vh]">
          <FaSpinner className="animate-spin text-4xl text-blue-600" />
        </div>
      </StudentLayout>
    );
  }

  return (
    <StudentLayout
      pageTitle="Dashboard"
      pageSubtitle={`Welcome back, ${userName}! Here's your overview.`}
    >
      <WelcomeBanner userName={userName} pendingCount={stats.totalApplications} />

      <div className="mb-8">
        <StatsCards stats={stats} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <InternshipList internships={recentInternships} />
          <ApplicationStatus applications={recentApplications} />
        </div>

        <div className="space-y-8">
          <UpcomingDeadlines internships={upcomingDeadlines} />
          <Announcements />
          <QuickActions />
        </div>
      </div>
    </StudentLayout>
  );
};

export default Dashboard;
