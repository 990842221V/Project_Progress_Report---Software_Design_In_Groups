import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import HRLayout from '../../component/hr/layout/HRLayout';
import StatsCards from '../../component/hr/dashboard/StatsCards';
import RecentInternships from '../../component/hr/dashboard/RecentInternships';
import RecentApplications from '../../component/hr/dashboard/RecentApplications';
import Notifications from '../../component/hr/dashboard/Notifications';
import { FaSpinner } from 'react-icons/fa';

const Dashboard = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    activeJobs: 0,
    totalApplications: 0,
    interviewsScheduled: 0,
    newThisWeek: 0
  });
  const [recentInternships, setRecentInternships] = useState([]);
  const [recentApplications, setRecentApplications] = useState([]);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      if (!token) return;

      const userStr = localStorage.getItem('user');
      const user = userStr ? JSON.parse(userStr) : null;

      const [jobsResponse, appsResponse, notifResponse] = await Promise.all([
        fetch('https://interngo-backend-70jc.onrender.com/api/internships', {
          headers: { Authorization: `Bearer ${token}` }
        }),
        fetch('https://interngo-backend-70jc.onrender.com/api/applications/hr', {
          headers: { Authorization: `Bearer ${token}` }
        }),
        fetch('https://interngo-backend-70jc.onrender.com/api/notifications', {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);

      const allJobs = jobsResponse.ok ? await jobsResponse.json() : [];
      const myJobs = allJobs.filter(job => job.hrId === user?.id);

      const myApps = appsResponse.ok ? await appsResponse.json() : [];

      const activeJobsCount = myJobs.filter(j => j.isActive !== false).length;
      const totalApps = myApps.length;
      const interviews = myApps.filter(a =>
        ['interview', 'screening'].includes(a.status?.toLowerCase())
      ).length;

      const oneWeekAgo = new Date();
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
      const newAppsCount = myApps.filter(a => new Date(a.createdAt) > oneWeekAgo).length;

      setStats({
        activeJobs: activeJobsCount,
        totalApplications: totalApps,
        interviewsScheduled: interviews,
        newThisWeek: newAppsCount
      });

      setRecentInternships(
        myJobs.slice(0, 5).map(job => ({
          ...job,
          company_name: job.companyName,
          posted_at: job.createdAt
        }))
      );

      setRecentApplications(
        myApps.slice(0, 5).map(app => ({
          id: app.id,
          status: app.status,
          applied_at: app.createdAt,
          student: {
            full_name: app.student?.fullName,
            avatar_url: app.student?.profile?.avatarUrl || null
          },
          internship: {
            title: app.internship?.title
          }
        }))
      );

      if (notifResponse.ok) {
        const notifData = await notifResponse.json();
        setNotifications((notifData.notifications || []).slice(0, 5));
      }
    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      const token = localStorage.getItem('token');
      await fetch('https://interngo-backend-70jc.onrender.com/api/notifications/read-all', {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` }
      });
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    } catch (err) {
      console.error(err);
    }
  };

  const handleNotificationClick = async (notif) => {
    try {
      const token = localStorage.getItem('token');
      if (!notif.isRead) {
        await fetch(`https://interngo-backend-70jc.onrender.com/api/notifications/${notif.id}/read`, {
          method: 'PUT',
          headers: { Authorization: `Bearer ${token}` }
        });
        setNotifications(prev => prev.map(n => (n.id === notif.id ? { ...n, isRead: true } : n)));
      }
      if (notif.link) navigate(notif.link);
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <HRLayout pageTitle="Dashboard">
        <div className="flex justify-center items-center h-[80vh]">
          <FaSpinner className="animate-spin text-4xl text-blue-600" />
        </div>
      </HRLayout>
    );
  }

  return (
    <HRLayout pageTitle="Dashboard">
      <div className="space-y-6">
        <StatsCards stats={stats} />

        <RecentInternships internships={recentInternships} />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <RecentApplications applications={recentApplications} />
          <Notifications
            notifications={notifications}
            onMarkAllRead={handleMarkAllRead}
            onNotificationClick={handleNotificationClick}
          />
        </div>
      </div>
    </HRLayout>
  );
};

export default Dashboard;
