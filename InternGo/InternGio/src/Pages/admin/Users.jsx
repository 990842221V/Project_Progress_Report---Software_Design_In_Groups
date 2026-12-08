import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminLayout from '../../component/admin/layout/AdminLayout';
import Card from '../../component/shared/Card';
import StatusBadge from '../../component/shared/StatusBadge';
import {
  FaSearch, FaTrash, FaSpinner, FaUserGraduate, FaCheck,
  FaTimes, FaEye, FaIdCard, FaExclamationTriangle, FaUniversity
} from 'react-icons/fa';

const Users = () => {
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [campusName, setCampusName] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [regFilter, setRegFilter] = useState('');
  const [approvalFilter, setApprovalFilter] = useState('all');

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const res = await fetch('https://interngo-backend-70jc.onrender.com/api/admin/users', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setCampusName(data.campusName || null);
        setStudents(data.students || []);
      }
    } catch (err) {
      console.error('Error fetching students:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleApproval = async (studentId, status) => {
    let note = '';
    if (status === 'rejected') {
      const input = window.prompt('Optional rejection reason for the student:');
      if (input === null) return;
      note = input;
    }

    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`https://interngo-backend-70jc.onrender.com/api/admin/students/${studentId}/approval`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status, note })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update approval');

      setStudents(prev =>
        prev.map(s =>
          s.id === studentId
            ? {
                ...s,
                profile: {
                  ...s.profile,
                  universityApprovalStatus: status,
                  universityApprovalNote: data.profile?.universityApprovalNote ?? note
                }
              }
            : s
        )
      );
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDeleteUser = async (student) => {
    if (!window.confirm(`Remove student "${student.fullName}" (${student.email}) and all associated data?`)) return;
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`https://interngo-backend-70jc.onrender.com/api/admin/users/${student.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to remove student');
      setStudents(prev => prev.filter(u => u.id !== student.id));
    } catch (err) {
      alert(err.message);
    }
  };

  const filteredStudents = students.filter(s => {
    const q = searchTerm.toLowerCase();
    const regQ = regFilter.trim().toLowerCase();
    const regNo = (s.profile?.registrationNumber || '').toLowerCase();
    const approvalStatus = s.profile?.universityApprovalStatus || 'pending';

    const matchesSearch =
      !q ||
      s.fullName?.toLowerCase().includes(q) ||
      s.email?.toLowerCase().includes(q) ||
      s.profile?.major?.toLowerCase().includes(q) ||
      regNo.includes(q);

    const matchesReg = !regQ || regNo.includes(regQ);
    const matchesApproval = approvalFilter === 'all' || approvalStatus === approvalFilter;

    return matchesSearch && matchesReg && matchesApproval;
  });

  return (
    <AdminLayout
      pageTitle="Student Management"
      pageSubtitle={campusName ? `Manage and approve students enrolled at ${campusName}` : 'Manage and approve university students'}
    >
      {!loading && !campusName ? (
        <Card className="p-8 text-center border border-amber-200 bg-amber-50">
          <FaExclamationTriangle className="text-4xl text-amber-600 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-amber-900">Campus Name Not Configured</h3>
          <p className="text-sm text-amber-800 mt-1 mb-4">
            Set your university/campus name in Admin Settings first so students from your campus appear here for approval and inspection.
          </p>
          <button
            onClick={() => navigate('/admin/settings')}
            className="px-5 py-2.5 bg-purple-600 text-white rounded-lg hover:bg-purple-700 font-medium text-sm"
          >
            Go to Admin Settings
          </button>
        </Card>
      ) : (
        <>
          {campusName && (
            <div className="mb-4 flex items-center gap-2 text-sm text-purple-800 bg-purple-50 border border-purple-200 px-4 py-2.5 rounded-xl">
              <FaUniversity />
              <span>
                Showing students for campus: <strong>{campusName}</strong> ({students.length} total)
              </span>
            </div>
          )}

          <Card className="mb-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
              <div className="relative lg:col-span-4">
                <FaSearch className="absolute left-3 top-3.5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by name, email, or major..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div className="relative lg:col-span-4">
                <FaIdCard className="absolute left-3 top-3.5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Filter by Registration Number..."
                  value={regFilter}
                  onChange={(e) => setRegFilter(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div className="flex gap-2 flex-wrap lg:col-span-4 lg:justify-end">
                {['all', 'pending', 'approved', 'rejected'].map(status => (
                  <button
                    key={status}
                    onClick={() => setApprovalFilter(status)}
                    className={`px-3.5 py-2 rounded-lg text-sm font-medium capitalize ${
                      approvalFilter === status
                        ? 'bg-purple-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {status === 'all' ? 'All' : status}
                  </button>
                ))}
              </div>
            </div>
          </Card>

          <Card padding="p-0" className="overflow-hidden">
            {loading ? (
              <div className="py-12 text-center text-gray-500">
                <FaSpinner className="animate-spin inline mr-2" /> Loading students...
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-gray-50 border-b">
                    <tr className="text-xs uppercase text-gray-500">
                      <th className="py-3.5 px-6">Student</th>
                      <th className="py-3.5 px-6">Registration No.</th>
                      <th className="py-3.5 px-6">Major & GPA</th>
                      <th className="py-3.5 px-6">University Status</th>
                      <th className="py-3.5 px-6">Docs & Logs</th>
                      <th className="py-3.5 px-6 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {filteredStudents.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="py-10 text-center text-gray-500">
                          No students match the current filters.
                        </td>
                      </tr>
                    ) : (
                      filteredStudents.map((s) => {
                        const verifiedDocs = (s.documents || []).filter(d => d.verified || d.status === 'verified').length;
                        const totalLogs = (s.studentDailyLogs || []).length;
                        const approvalStatus = s.profile?.universityApprovalStatus || 'pending';

                        return (
                          <tr key={s.id} className="hover:bg-gray-50">
                            <td className="py-4 px-6">
                              <div className="flex items-center space-x-3">
                                <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0 overflow-hidden">
                                  {s.profile?.avatarUrl ? (
                                    <img src={s.profile.avatarUrl} alt="" className="w-full h-full object-cover" />
                                  ) : (
                                    <FaUserGraduate />
                                  )}
                                </div>
                                <div>
                                  <p className="font-semibold text-gray-800">{s.fullName}</p>
                                  <p className="text-xs text-gray-500">{s.email}</p>
                                </div>
                              </div>
                            </td>
                            <td className="py-4 px-6 text-sm font-medium text-gray-800">
                              {s.profile?.registrationNumber || <span className="text-amber-600 text-xs">Not provided</span>}
                            </td>
                            <td className="py-4 px-6 text-sm text-gray-600">
                              <div>{s.profile?.major || '—'}</div>
                              <div className="text-xs text-gray-400">GPA: {s.profile?.gpa || 'N/A'}</div>
                            </td>
                            <td className="py-4 px-6">
                              <StatusBadge status={approvalStatus} />
                            </td>
                            <td className="py-4 px-6 text-xs text-gray-600">
                              <div>Docs: {verifiedDocs}/{(s.documents || []).length} verified</div>
                              <div>Daily Logs: {totalLogs}</div>
                            </td>
                            <td className="py-4 px-6 text-right">
                              <div className="flex items-center justify-end gap-2">
                                <button
                                  onClick={() => navigate(`/admin/students/${s.id}`)}
                                  className="px-2.5 py-1.5 bg-purple-50 text-purple-700 hover:bg-purple-100 rounded-lg text-xs font-medium inline-flex items-center gap-1"
                                  title="View student documents, daily logs & profile"
                                >
                                  <FaEye /> Details
                                </button>
                                {approvalStatus !== 'approved' && (
                                  <button
                                    onClick={() => handleApproval(s.id, 'approved')}
                                    className="px-2.5 py-1.5 bg-green-600 text-white hover:bg-green-700 rounded-lg text-xs font-medium inline-flex items-center gap-1"
                                    title="Approve as university student"
                                  >
                                    <FaCheck /> Approve
                                  </button>
                                )}
                                {approvalStatus !== 'rejected' && (
                                  <button
                                    onClick={() => handleApproval(s.id, 'rejected')}
                                    className="px-2.5 py-1.5 bg-red-100 text-red-700 hover:bg-red-200 rounded-lg text-xs font-medium inline-flex items-center gap-1"
                                    title="Reject student verification"
                                  >
                                    <FaTimes /> Reject
                                  </button>
                                )}
                                <button
                                  onClick={() => handleDeleteUser(s)}
                                  className="text-red-500 hover:text-red-700 p-2"
                                  title="Remove student"
                                >
                                  <FaTrash />
                                </button>
                              </div>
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
        </>
      )}
    </AdminLayout>
  );
};

export default Users;
