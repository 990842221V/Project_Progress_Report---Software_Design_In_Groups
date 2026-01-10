import React, { useState, useEffect } from 'react';
import { supabase } from '../../supabaseClient';
import StudentLayout from '../../component/student/layout/StudentLayout';
import WelcomeBanner from '../../component/student/dashboard/WelcomeBanner';
import StatsCards from '../../component/student/dashboard/StatsCards';
import InternshipList from '../../component/student/dashboard/InternshipList';
import ApplicationStatus from '../../component/student/dashboard/ApplicationStatus';
import UpcomingDeadlines from '../../component/student/dashboard/UpcomingDeadlines';
import Announcements from '../../component/student/dashboard/Announcements';
import QuickActions from '../../component/student/dashboard/QuickActions';

const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const [userName, setUserName] = useState("Student");
  
  // Real Data States
  const [stats, setStats] = useState({ 
    applied: 0, 
    interviews: 0, 
    documents: 0, 
    unread: 0 
  });
  const [recentInternships, setRecentInternships] = useState([]);
  const [recentApplications, setRecentApplications] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // 1. Get User Name
      const { data: userData } = await supabase
        .from('users')
        .select('full_name')
        .eq('id', user.id)
        .single();
      
      if (userData?.full_name) {
        setUserName(userData.full_name.split(' ')[0]);
      }

      // 2. Get Stats (Applications count)
      const { data: apps } = await supabase
        .from('applications')
        .select('id, status, applied_at, internships(title, company_name, location)')
        .eq('student_id', user.id)
        .order('applied_at', { ascending: false });

      if (apps) {
        setStats({
          applied: apps.length,
          interviews: apps.filter(a => a.status === 'Interview').length,
          documents: 5, // Placeholder if you don't have a docs table yet
          unread: 2     // Placeholder if you don't have messages yet
        });
        setRecentApplications(apps.slice(0, 3)); // Top 3 apps
      }

      // 3. Get Recent Internships
      const { data: jobs } = await supabase
        .from('internships')
        .select('*')
        .order('posted_at', { ascending: false })
        .limit(3); // Top 3 jobs

      setRecentInternships(jobs || []);

    } catch (error) {
      console.error("Error loading dashboard:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <StudentLayout 
      pageTitle="Dashboard" 
      pageSubtitle={`Welcome back, ${userName}! Here's your overview.`}
    >
      {/* Pass real name & stats */}
      <WelcomeBanner userName={userName} pendingCount={stats.applied} />
      <StatsCards statsData={stats} />
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column */}
        <div className="lg:col-span-2">
          {/* Pass real lists */}
          <InternshipList internships={recentInternships} />
          <ApplicationStatus applications={recentApplications} />
        </div>
        
        {/* Right Column (Static for now) */}
        <div className="space-y-8">
          <UpcomingDeadlines />
          <Announcements />
          <QuickActions />
        </div>
      </div>
    </StudentLayout>
  );
};

export default Dashboard;