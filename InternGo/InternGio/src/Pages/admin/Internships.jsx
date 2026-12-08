import React, { useState, useEffect } from 'react';
import AdminLayout from '../../component/admin/layout/AdminLayout';
import Card from '../../component/shared/Card';
import StatusBadge from '../../component/shared/StatusBadge';
import { FaSearch, FaTrash, FaSpinner, FaToggleOn, FaToggleOff } from 'react-icons/fa';

const Internships = () => {
  const [internships, setInternships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    fetchInternships();
  }, []);

  const fetchInternships = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const res = await fetch('https://interngo-backend-70jc.onrender.com/api/admin/internships', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setInternships(await res.json());
      }
    } catch (err) {
      console.error('Error loading internships:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = async (id) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`https://interngo-backend-70jc.onrender.com/api/admin/internships/${id}/toggle`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to toggle internship');
      const data = await res.json();
      setInternships(prev =>
        prev.map(i => (i.id === id ? { ...i, isActive: data.internship.isActive } : i))
      );
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDelete = async (job) => {
    if (!window.confirm(`Delete "${job.title}" at ${job.companyName}?`)) return;
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`https://interngo-backend-70jc.onrender.com/api/admin/internships/${job.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to delete internship');
      setInternships(prev => prev.filter(i => i.id !== job.id));
    } catch (err) {
      alert(err.message);
    }
  };

  const filtered = internships.filter(job => {
    const q = searchTerm.toLowerCase();
    const matchesSearch =
      job.title?.toLowerCase().includes(q) ||
      job.companyName?.toLowerCase().includes(q) ||
      job.department?.toLowerCase().includes(q);
    const isActive = job.isActive !== false;
    const matchesStatus =
      statusFilter === 'all' ||
      (statusFilter === 'active' && isActive) ||
      (statusFilter === 'closed' && !isActive);
    return matchesSearch && matchesStatus;
  });

  return (
    <AdminLayout pageTitle="Internship Monitoring" pageSubtitle="Audit and moderate all posted internships">
      <Card className="mb-6">
        <div className="flex flex-col md:flex-row gap-4 justify-between">
          <div className="relative flex-1">
            <FaSearch className="absolute left-3 top-3.5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by job title, company, or department..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>
          <div className="flex gap-2">
            {['all', 'active', 'closed'].map(s => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`px-4 py-2 rounded-lg text-sm font-medium capitalize ${
                  statusFilter === s
                    ? 'bg-purple-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </Card>

      <Card padding="p-0" className="overflow-hidden">
        {loading ? (
          <div className="py-12 text-center text-gray-500">
            <FaSpinner className="animate-spin inline mr-2" /> Loading internships...
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50 border-b">
                <tr className="text-xs uppercase text-gray-500">
                  <th className="py-3.5 px-6">Position</th>
                  <th className="py-3.5 px-6">Company / HR</th>
                  <th className="py-3.5 px-6">Type & Dept</th>
                  <th className="py-3.5 px-6">Applicants</th>
                  <th className="py-3.5 px-6">Status</th>
                  <th className="py-3.5 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="py-10 text-center text-gray-500">No internships found.</td>
                  </tr>
                ) : (
                  filtered.map((job) => {
                    const isActive = job.isActive !== false;
                    return (
                      <tr key={job.id} className="hover:bg-gray-50">
                        <td className="py-4 px-6">
                          <p className="font-semibold text-gray-800">{job.title}</p>
                          <p className="text-xs text-gray-500">{job.location || 'Remote'}</p>
                        </td>
                        <td className="py-4 px-6">
                          <p className="text-sm font-medium text-gray-800">{job.companyName}</p>
                          <p className="text-xs text-gray-500">{job.hrUser?.fullName || job.hrUser?.email || 'HR'}</p>
                        </td>
                        <td className="py-4 px-6 text-sm text-gray-600">
                          {job.type || 'Internship'} • {job.department || 'General'}
                        </td>
                        <td className="py-4 px-6 text-sm font-medium text-gray-700">
                          {(job.applications || []).length}
                        </td>
                        <td className="py-4 px-6">
                          <StatusBadge status={isActive ? 'active' : 'closed'} />
                        </td>
                        <td className="py-4 px-6 text-right space-x-3">
                          <button
                            onClick={() => handleToggle(job.id)}
                            className="text-purple-600 hover:text-purple-800 text-lg align-middle"
                            title={isActive ? 'Close posting' : 'Reopen posting'}
                          >
                            {isActive ? <FaToggleOn /> : <FaToggleOff className="text-gray-400" />}
                          </button>
                          <button
                            onClick={() => handleDelete(job)}
                            className="text-red-500 hover:text-red-700 align-middle"
                            title="Delete posting"
                          >
                            <FaTrash />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </AdminLayout>
  );
};

export default Internships;
