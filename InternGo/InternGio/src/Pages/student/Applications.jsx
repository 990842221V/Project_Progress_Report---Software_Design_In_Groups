import React, { useState, useEffect } from 'react';
import StudentLayout from '../../component/student/layout/StudentLayout';
import ApplicationStats from '../../component/student/applications/ApplicationStats';
import ApplicationTable from '../../component/student/applications/ApplicationTable';
import ApplicationTimeline from '../../component/student/applications/ApplicationTimeline';

const Applications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedApp, setSelectedApp] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await fetch('https://interngo-backend-70jc.onrender.com/api/applications/student', {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!response.ok) throw new Error('Failed to fetch applications');

      const data = await response.json();

      const formattedData = data.map(app => ({
        id: app.id,
        status: app.status,
        applied_at: app.createdAt,
        internship: {
          id: app.internship?.id,
          title: app.internship?.title,
          company_name: app.internship?.companyName,
          companyName: app.internship?.companyName,
          location: app.internship?.location,
          type: app.internship?.type
        }
      }));

      setApplications(formattedData);

      if (formattedData.length > 0) {
        setSelectedApp(formattedData[0]);
      } else {
        setSelectedApp(null);
      }
    } catch (error) {
      console.error('Error fetching applications:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleViewApp = (app) => {
    setSelectedApp(app);
    document.getElementById('timeline-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleWithdraw = async (appId) => {
    if (!window.confirm('Withdraw this pending application?')) return;
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`https://interngo-backend-70jc.onrender.com/api/applications/${appId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to withdraw');
      }
      setApplications(prev => {
        const next = prev.filter(a => a.id !== appId);
        if (selectedApp?.id === appId) setSelectedApp(next[0] || null);
        return next;
      });
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <StudentLayout
      pageTitle="My Applications"
      pageSubtitle="Track and manage your internship applications"
    >
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">My Applications</h1>
        <p className="text-gray-600">Track and manage your internship applications</p>
      </div>

      <ApplicationStats applications={applications} />

      <ApplicationTable
        applications={applications}
        loading={loading}
        onViewApplication={handleViewApp}
        onWithdraw={handleWithdraw}
        selectedAppId={selectedApp?.id}
      />

      <div id="timeline-section" className="mt-8 transition-all duration-500">
        <ApplicationTimeline application={selectedApp} />
      </div>
    </StudentLayout>
  );
};

export default Applications;
