import React, { useState, useEffect } from 'react';
import StudentLayout from '../../component/student/layout/StudentLayout';
import ApplicationStats from '../../component/student/applications/ApplicationStats';
import ApplicationTable from '../../component/student/applications/ApplicationTable';
import ApplicationTimeline from '../../component/student/applications/ApplicationTimeline';
import { supabase } from '../../supabaseClient';

const Applications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const { data: { user } } = await supabase.auth.getUser();
        
        if (user) {
          const { data, error } = await supabase
            .from('applications')
            .select(`
              id,
              status,
              applied_at,
              internships (
                title,
                company_name,
                location,
                type
              )
            `)
            .eq('student_id', user.id)
            .order('applied_at', { ascending: false });

          if (error) throw error;
          setApplications(data || []);
        }
      } catch (error) {
        console.error("Error fetching applications:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <StudentLayout 
      pageTitle="My Applications" 
      pageSubtitle="Track and manage your internship applications"
    >
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">My Applications</h1>
        <p className="text-gray-600">Track and manage your internship applications</p>
      </div>
      
      {/* I am passing the data as props here. 
          Your components need to be updated to accept them. */}
      <ApplicationStats applications={applications} />
      
      <ApplicationTable applications={applications} loading={loading} />
      
      <div className="mt-8">
        <ApplicationTimeline />
      </div>
    </StudentLayout>
  );
};

export default Applications;