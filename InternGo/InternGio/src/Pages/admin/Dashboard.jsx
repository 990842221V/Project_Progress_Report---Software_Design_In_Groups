import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminLayout from '../../component/admin/layout/AdminLayout';
import Card from '../../component/shared/Card';
import StatusBadge from '../../component/shared/StatusBadge';
import {
  FaBriefcase, FaCheckCircle, FaUserGraduate, FaBuilding,
  FaSpinner, FaArrowRight, FaClipboardList, FaUniversity, FaExclamationTriangle
} from 'react-icons/fa';

const Dashboard = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const res = await fetch('https://interngo-backend-70jc.onrender.com/api/admin/stats', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setData(await res.json());
      }
    } catch (err) {
      console.error('Error loading admin stats:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <AdminLayout pageTitle="Admin Dashboard" pageSubtitle="University & platform overview">
        <div className="flex justify-center items-center h-[60vh]">
          <FaSpinner className="animate-spin text-4xl text-purple-600" />
        </div>
      </AdminLayout>
    );
  }

  const campusName = data?.campusName;
  const totals = data?.totals || {};
  const appByStatus = data?.appByStatus || {};
  const totalApps = totals.applications || 0;

  const statCards = [
    {
      label: 'Campus Students',
      value: totals.students || 0,
      sub: `${totals.approvedStudents || 0} Approved • ${totals.pendingStudentApprovals || 0} Pending`,
      icon: <FaUserGraduate />,
      color: 'bg-purple-100 text-purple-600'
    },
    {
      label: 'Registered Companies',
      value: totals.companies || 0,
      sub: `${totals.activeInternships || 0} Active Internships`,
      icon: <FaBuilding />,
      color: 'bg-blue-100 text-blue-600'
    },
    {
      label: 'Intern Daily Logs',
      value: totals.dailyLogsCount || 0,
      sub: `${totals.pendingDailyFeedback || 0} Awaiting Feedback`,
      icon: <FaClipboardList />,
      color: 'bg-green-100 text-green-600'
    },
    {
      label: 'Pending Doc Reviews',
      value: totals.pendingVerifications || 0,
      sub: `Avg Feedback: ${totals.avgRating || 0} ★`,
      icon: <FaCheckCircle />,
      color: 'bg-amber-100 text-amber-600'
    }
  ];

  const pipeline = [
    { label: 'Pending', count: appByStatus.Pending || 0, bar: 'bg-amber-500' },
    { label: 'Screening', count: appByStatus.Screening || 0, bar: 'bg-blue-500' },
    { label: 'Interview', count: appByStatus.Interview || 0, bar: 'bg-purple-500' },
    { label: 'Accepted', count: appByStatus.Accepted || 0, bar: 'bg-green-500' },
    { label: 'Rejected', count: appByStatus.Rejected || 0, bar: 'bg-red-500' }
  ];

  return (
    <AdminLayout
      pageTitle="Admin Dashboard"
      pageSubtitle={campusName ? `Campus Portal • ${campusName}` : 'Monitor students, companies, daily logs, and verifications'}
    >
      {!campusName ? (
        <div className="mb-6 p-4 rounded-xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <FaExclamationTriangle className="text-amber-600 text-xl mt-0.5 flex-shrink-0" />
            <div className="text-sm text-amber-900">
              <p className="font-semibold">Set your University / Campus Name</p>
              <p>Enter your campus name in Admin Settings so students can select it in their profile and appear in your portal.</p>
            </div>
          </div>
          <button
            onClick={() => navigate('/admin/settings')}
            className="px-4 py-2 bg-purple-600 text-white rounded-lg text-sm font-medium hover:bg-purple-700"
          >
            Configure Campus
          </button>
        </div>
      ) : (
        <div className="mb-6 p-3.5 rounded-xl bg-purple-50 border border-purple-200 flex items-center gap-2 text-sm text-purple-900">
          <FaUniversity className="text-purple-600" />
          <span>Managing University Campus: <strong>{campusName}</strong></span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((card, i) => (
          <Card key={i} className="flex items-center p-5">
            <div className={`w-12 h-12 rounded-xl ${card.color} flex items-center justify-center text-xl mr-4 flex-shrink-0`}>
              {card.icon}
            </div>
            <div>
              <p className="text-sm text-gray-500">{card.label}</p>
              <h3 className="text-2xl font-bold text-gray-800">{card.value}</h3>
              <p className="text-xs text-gray-400 mt-0.5">{card.sub}</p>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <Card className="lg:col-span-2">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-gray-800">Application Pipeline</h3>
            <button
              onClick={() => navigate('/admin/reports')}
              className="text-sm text-purple-600 font-medium hover:underline flex items-center"
            >
              Full Report <FaArrowRight className="ml-1 text-xs" />
            </button>
          </div>

          <div className="space-y-4">
            {pipeline.map((stage) => {
              const pct = totalApps > 0 ? Math.round((stage.count / totalApps) * 100) : 0;
              return (
                <div key={stage.label}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-medium text-gray-700">{stage.label}</span>
                    <span className="text-gray-500">{stage.count} ({pct}%)</span>
                  </div>
                  <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
                    <div className={`h-full ${stage.bar} rounded-full transition-all`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <Card>
          <h3 className="text-lg font-bold text-gray-800 mb-4">Quick Actions</h3>
          <div className="space-y-3">
            <button
              onClick={() => navigate('/admin/users')}
              className="w-full p-3.5 rounded-xl border border-gray-200 hover:border-purple-400 hover:bg-purple-50 text-left flex items-center justify-between transition-colors"
            >
              <div className="flex items-center space-x-3">
                <FaUserGraduate className="text-blue-500 text-lg" />
                <div>
                  <p className="font-semibold text-sm text-gray-800">Approve Campus Students</p>
                  <p className="text-xs text-gray-500">{totals.pendingStudentApprovals || 0} awaiting approval</p>
                </div>
              </div>
              <FaArrowRight className="text-gray-400" />
            </button>

            <button
              onClick={() => navigate('/admin/daily-logs')}
              className="w-full p-3.5 rounded-xl border border-gray-200 hover:border-purple-400 hover:bg-purple-50 text-left flex items-center justify-between transition-colors"
            >
              <div className="flex items-center space-x-3">
                <FaClipboardList className="text-indigo-500 text-lg" />
                <div>
                  <p className="font-semibold text-sm text-gray-800">Review Intern Daily Logs</p>
                  <p className="text-xs text-gray-500">{totals.pendingDailyFeedback || 0} needing feedback</p>
                </div>
              </div>
              <FaArrowRight className="text-gray-400" />
            </button>

            <button
              onClick={() => navigate('/admin/companies')}
              className="w-full p-3.5 rounded-xl border border-gray-200 hover:border-purple-400 hover:bg-purple-50 text-left flex items-center justify-between transition-colors"
            >
              <div className="flex items-center space-x-3">
                <FaBuilding className="text-green-500 text-lg" />
                <div>
                  <p className="font-semibold text-sm text-gray-800">Registered Companies</p>
                  <p className="text-xs text-gray-500">{totals.companies || 0} companies</p>
                </div>
              </div>
              <FaArrowRight className="text-gray-400" />
            </button>

            <button
              onClick={() => navigate('/admin/verifications')}
              className="w-full p-3.5 rounded-xl border border-gray-200 hover:border-purple-400 hover:bg-purple-50 text-left flex items-center justify-between transition-colors"
            >
              <div className="flex items-center space-x-3">
                <FaBriefcase className="text-amber-500 text-lg" />
                <div>
                  <p className="font-semibold text-sm text-gray-800">Verify Student Documents</p>
                  <p className="text-xs text-gray-500">{totals.pendingVerifications || 0} pending review</p>
                </div>
              </div>
              <FaArrowRight className="text-gray-400" />
            </button>
          </div>
        </Card>
      </div>

      <Card>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold text-gray-800">Recent Campus Students</h3>
          <button onClick={() => navigate('/admin/users')} className="text-sm text-purple-600 font-medium hover:underline">
            View All Students
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b text-xs uppercase text-gray-500">
                <th className="py-3 px-4">Full Name</th>
                <th className="py-3 px-4">Registration No.</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4">Approval Status</th>
                <th className="py-3 px-4">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {(data?.recentStudents || []).map((s) => (
                <tr
                  key={s.id}
                  onClick={() => navigate(`/admin/students/${s.id}`)}
                  className="hover:bg-gray-50 cursor-pointer"
                >
                  <td className="py-3 px-4 font-medium text-gray-800">{s.fullName}</td>
                  <td className="py-3 px-4 text-sm text-gray-700">{s.profile?.registrationNumber || 'N/A'}</td>
                  <td className="py-3 px-4 text-sm text-gray-600">{s.email}</td>
                  <td className="py-3 px-4">
                    <StatusBadge status={s.profile?.universityApprovalStatus || 'pending'} />
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-500">
                    {new Date(s.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
              {(!data?.recentStudents || data.recentStudents.length === 0) && (
                <tr>
                  <td colSpan="5" className="py-6 text-center text-gray-500">
                    {campusName ? 'No students registered under your campus yet.' : 'Configure your campus name in Settings to see students.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </AdminLayout>
  );
};

export default Dashboard;
