import React, { useState, useEffect } from 'react';
import { supabase } from '../../supabaseClient';
import HRLayout from '../../component/hr/layout/HRLayout';
import StatsCards from '../../component/hr/dashboard/StatsCards';
import RecentInternships from '../../component/hr/dashboard/RecentInternships';
import RecentApplications from '../../component/hr/dashboard/RecentApplications';
import Notifications from '../../component/hr/dashboard/Notifications';
import { FaSpinner } from 'react-icons/fa';

const Dashboard = () => {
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
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // 1. Fetch Stats (Parallel Promises for speed)
      const jobsPromise = supabase
        .from('internships')
        .select('*', { count: 'exact' })
        .eq('hr_id', user.id)
        .eq('is_active', true);

      // Fetch Applications linked to MY internships
      const appsPromise = supabase
        .from('applications')
        .select('id, status, created_at, internships!inner(hr_id)', { count: 'exact' })
        .eq('internships.hr_id', user.id);

      // 2. Fetch Recent Data Lists
      const recentJobsPromise = supabase
        .from('internships')
        .select('*')
        .eq('hr_id', user.id)
        .order('posted_at', { ascending: false })
        .limit(4);

      const recentAppsPromise = supabase
        .from('applications')
        .select(`
          id, 
          status, 
          applied_at,
          student:users(full_name, avatar_url),
          internship:internships!inner(title, hr_id)
        `)
        .eq('internship.hr_id', user.id)
        .order('applied_at', { ascending: false })
        .limit(5);

      const notifsPromise = supabase
        .from('notifications')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(5);

      // Execute all requests
      const [jobsData, appsData, recentJobs, recentApps, notifs] = await Promise.all([
        jobsPromise,
        appsPromise,
        recentJobsPromise,
        recentAppsPromise,
        notifsPromise
      ]);

      // Process Stats
      const totalApps = appsData.count || 0;
      const interviews = appsData.data?.filter(a => a.status === 'Interview' || a.status === 'interview').length || 0;
      
      setStats({
        activeJobs: jobsData.count || 0,
        totalApplications: totalApps,
        interviewsScheduled: interviews,
        newThisWeek: 12 // Placeholder or calc from dates
      });

      setRecentInternships(recentJobs.data || []);
      setRecentApplications(recentApps.data || []);
      setNotifications(notifs.data || []);

    } catch (error) {
      console.error("Error loading dashboard:", error);
    } finally {
      setLoading(false);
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
        {/* Pass fetched data down as props */}
        <StatsCards stats={stats} />
        
        <RecentInternships internships={recentInternships} />
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <RecentApplications applications={recentApplications} />
          <Notifications notifications={notifications} />
        </div>
      </div>
    </HRLayout>
  );
};

export default Dashboard;