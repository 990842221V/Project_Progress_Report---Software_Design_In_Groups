import React, { useState, useEffect } from 'react';
import AdminLayout from '../../component/admin/layout/AdminLayout';
import Card from '../../component/shared/Card';
import StatusBadge from '../../component/shared/StatusBadge';
import { FaSpinner, FaChartPie, FaBriefcase, FaCheckCircle } from 'react-icons/fa';

const Reports = () => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [applications, setApplications] = useState([]);

  useEffect(() => {
    fetchReportData();
  }, []);

  const fetchReportData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const [statsRes, appsRes] = await Promise.all([
        fetch('https://interngo-backend-70jc.onrender.com/api/admin/stats', {
          headers: { Authorization: `Bearer ${token}` }
        }),
        fetch('https://interngo-backend-70jc.onrender.com/api/admin/applications', {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);
      if (statsRes.ok) setStats(await statsRes.json());
      if (appsRes.ok) setApplications(await appsRes.json());
    } catch (err) {
      console.error('Error fetching reports:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <AdminLayout pageTitle="Reports & Analytics" pageSubtitle="Platform activity and eligibility metrics">
        <div className="flex justify-center items-center h-[60vh]">
          <FaSpinner className="animate-spin text-4xl text-purple-600" />
        </div>
      </AdminLayout>
    );
  }

  const departmentEntries = Object.entries(stats?.departmentCounts || {});
  const typeEntries = Object.entries(stats?.typeCounts || {});
  const docStats = stats?.docStats || { total: 0, pending: 0, verified: 0, rejected: 0 };

  return (
    <AdminLayout pageTitle="Reports & Analytics" pageSubtitle="Platform activity, department distribution, and application ledger">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <Card>
          <div className="flex items-center gap-2 mb-4">
            <FaBriefcase className="text-purple-600" />
            <h3 className="font-bold text-gray-800">Internships by Department</h3>
          </div>
          {departmentEntries.length === 0 ? (
            <p className="text-sm text-gray-500">No internship data yet.</p>
          ) : (
            <div className="space-y-3">
              {departmentEntries.map(([dept, count]) => (
                <div key={dept} className="flex justify-between items-center text-sm p-2.5 bg-gray-50 rounded-lg">
                  <span className="font-medium text-gray-700">{dept}</span>
                  <span className="px-2.5 py-0.5 bg-purple-100 text-purple-700 rounded-full font-semibold">{count}</span>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card>
          <div className="flex items-center gap-2 mb-4">
            <FaChartPie className="text-blue-600" />
            <h3 className="font-bold text-gray-800">Work Type Breakdown</h3>
          </div>
          {typeEntries.length === 0 ? (
            <p className="text-sm text-gray-500">No work type data yet.</p>
          ) : (
            <div className="space-y-3">
              {typeEntries.map(([type, count]) => (
                <div key={type} className="flex justify-between items-center text-sm p-2.5 bg-gray-50 rounded-lg">
                  <span className="font-medium text-gray-700">{type}</span>
                  <span className="px-2.5 py-0.5 bg-blue-100 text-blue-700 rounded-full font-semibold">{count}</span>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card>
          <div className="flex items-center gap-2 mb-4">
            <FaCheckCircle className="text-green-600" />
            <h3 className="font-bold text-gray-800">Document Verification Health</h3>
          </div>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between p-2.5 bg-gray-50 rounded-lg">
              <span>Total Documents</span>
              <span className="font-bold">{docStats.total}</span>
            </div>
            <div className="flex justify-between p-2.5 bg-green-50 rounded-lg text-green-800">
              <span>Verified</span>
              <span className="font-bold">{docStats.verified}</span>
            </div>
            <div className="flex justify-between p-2.5 bg-yellow-50 rounded-lg text-yellow-800">
              <span>Pending Review</span>
              <span className="font-bold">{docStats.pending}</span>
            </div>
            <div className="flex justify-between p-2.5 bg-red-50 rounded-lg text-red-800">
              <span>Rejected</span>
              <span className="font-bold">{docStats.rejected}</span>
            </div>
          </div>
        </Card>
      </div>

      <Card>
        <h3 className="text-lg font-bold text-gray-800 mb-4">All Platform Applications ({applications.length})</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b text-xs uppercase text-gray-500">
                <th className="py-3 px-4">Student</th>
                <th className="py-3 px-4">Internship</th>
                <th className="py-3 px-4">Company</th>
                <th className="py-3 px-4">Applied Date</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {applications.length === 0 ? (
                <tr>
                  <td colSpan="5" className="py-8 text-center text-gray-500">No applications recorded yet.</td>
                </tr>
              ) : (
                applications.map((app) => (
                  <tr key={app.id} className="hover:bg-gray-50">
                    <td className="py-3 px-4">
                      <p className="font-medium text-gray-800">{app.student?.fullName || 'Unknown'}</p>
                      <p className="text-xs text-gray-500">{app.student?.email}</p>
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-700">{app.internship?.title || 'N/A'}</td>
                    <td className="py-3 px-4 text-sm text-gray-600">{app.internship?.companyName || 'N/A'}</td>
                    <td className="py-3 px-4 text-sm text-gray-500">
                      {new Date(app.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge status={app.status} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </AdminLayout>
  );
};

export default Reports;
