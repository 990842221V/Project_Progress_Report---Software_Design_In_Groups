import React, { useState, useEffect } from 'react';
import HRLayout from '../../component/hr/layout/HRLayout';
import { FaPlus, FaSearch, FaFilter, FaCalendarAlt, FaMapMarkerAlt, FaMoneyBillWave, FaSpinner } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

const ManageInternships = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [internships, setInternships] = useState([]);

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [departmentFilter, setDepartmentFilter] = useState('all');

  useEffect(() => {
    fetchInternships();
  }, []);

  const fetchInternships = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const userStr = localStorage.getItem('user');
      const user = userStr ? JSON.parse(userStr) : null;
      if (!token || !user) return;

      const response = await fetch('https://interngo-backend-70jc.onrender.com/api/internships', {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!response.ok) throw new Error('Failed to fetch internships');
      const data = await response.json();

      const myInternships = data.filter(item => item.hrId === user.id);

      const formattedData = myInternships.map(item => ({
        id: item.id,
        title: item.title,
        department: item.department || 'General',
        type: item.type || 'Internship',
        location: item.location || 'Remote',
        salary: item.salary || 'Unpaid',
        applications: item.applicationsCount || 0,
        deadline: item.deadline,
        isActive: item.isActive !== false,
        status: item.isActive !== false ? 'active' : 'closed',
        createdDate: item.createdAt
      }));

      setInternships(formattedData);
    } catch (error) {
      console.error('Error fetching internships:', error.message);
    } finally {
      setLoading(false);
    }
  };

  const departments = ['All Departments', 'Engineering', 'Marketing', 'Design', 'Data Science', 'General', 'Sales', 'HR'];

  const filteredInternships = internships.filter(internship => {
    const matchesSearch =
      internship.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      internship.department.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || internship.status === statusFilter;
    const matchesDepartment = departmentFilter === 'all' || internship.department === departmentFilter;

    return matchesSearch && matchesStatus && matchesDepartment;
  });

  const handleToggleStatus = async (internship) => {
    try {
      const token = localStorage.getItem('token');
      const nextActive = !internship.isActive;
      const res = await fetch(`https://interngo-backend-70jc.onrender.com/api/internships/${internship.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ isActive: nextActive })
      });
      if (!res.ok) throw new Error('Failed to update status');
      setInternships(prev =>
        prev.map(item =>
          item.id === internship.id
            ? { ...item, isActive: nextActive, status: nextActive ? 'active' : 'closed' }
            : item
        )
      );
    } catch (error) {
      alert(error.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this internship? This action cannot be undone.')) return;
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`https://interngo-backend-70jc.onrender.com/api/internships/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!response.ok) throw new Error('Failed to delete internship');
      setInternships(prev => prev.filter(item => item.id !== id));
      alert('Internship deleted successfully');
    } catch (error) {
      console.error('Error deleting internship:', error);
      alert('Failed to delete internship.');
    }
  };

  const getStatusBadge = (status) => {
    const styles = {
      active: 'bg-green-100 text-green-800',
      closed: 'bg-red-100 text-red-800'
    };
    return (
      <span className={`px-3 py-1 rounded-full text-xs font-medium ${styles[status] || styles.closed}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  return (
    <HRLayout pageTitle="Manage Internships">
      <div className="mb-6">
        <div className="flex justify-between items-center mb-6 flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Internship Management</h1>
            <p className="text-gray-600">Create, edit, and manage internship postings</p>
          </div>
          <button
            onClick={() => navigate('/hr/create-internship')}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center shadow-sm transition-all"
          >
            <FaPlus className="mr-2" />
            Create New Internship
          </button>
        </div>

        <div className="bg-white rounded-lg shadow p-4 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <FaSearch className="absolute left-3 top-3 text-gray-400" />
              <input
                type="text"
                placeholder="Search internships..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="closed">Closed</option>
            </select>

            <select
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            >
              <option value="all">All Departments</option>
              {departments.slice(1).map(dept => (
                <option key={dept} value={dept}>{dept}</option>
              ))}
            </select>

            <button
              onClick={() => { setSearchTerm(''); setStatusFilter('all'); setDepartmentFilter('all'); }}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center justify-center text-gray-600"
            >
              <FaFilter className="mr-2" />
              Reset Filters
            </button>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow overflow-hidden min-h-[400px]">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-64 text-gray-500">
              <FaSpinner className="animate-spin text-4xl text-blue-600 mb-4" />
              <p>Loading internships...</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="py-3 px-4 text-left text-sm font-medium text-gray-600">Title</th>
                    <th className="py-3 px-4 text-left text-sm font-medium text-gray-600">Department</th>
                    <th className="py-3 px-4 text-left text-sm font-medium text-gray-600">Location</th>
                    <th className="py-3 px-4 text-left text-sm font-medium text-gray-600">Salary</th>
                    <th className="py-3 px-4 text-left text-sm font-medium text-gray-600">Applications</th>
                    <th className="py-3 px-4 text-left text-sm font-medium text-gray-600">Deadline</th>
                    <th className="py-3 px-4 text-left text-sm font-medium text-gray-600">Status</th>
                    <th className="py-3 px-4 text-left text-sm font-medium text-gray-600">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredInternships.map((internship) => (
                    <tr key={internship.id} className="hover:bg-gray-50 transition-colors">
                      <td className="py-4 px-4">
                        <p className="font-medium text-gray-900">{internship.title}</p>
                        <p className="text-sm text-gray-500">{internship.type}</p>
                      </td>
                      <td className="py-4 px-4">
                        <span className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-xs border border-blue-100">
                          {internship.department}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center text-sm text-gray-600">
                          <FaMapMarkerAlt className="text-gray-400 mr-2" />
                          {internship.location}
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center text-sm text-gray-600">
                          <FaMoneyBillWave className="text-green-500 mr-2" />
                          {internship.salary}
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <button
                          onClick={() => navigate(`/hr/applications?internshipId=${internship.id}`)}
                          className="text-blue-600 hover:text-blue-800 font-medium text-sm hover:underline"
                        >
                          {internship.applications} {internship.applications === 1 ? 'applicant' : 'applicants'}
                        </button>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center text-sm text-gray-600">
                          <FaCalendarAlt className="text-gray-400 mr-2" />
                          {internship.deadline ? new Date(internship.deadline).toLocaleDateString() : 'No Deadline'}
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        {getStatusBadge(internship.status)}
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex space-x-3 text-sm font-medium">
                          <button
                            onClick={() => navigate(`/hr/edit-internship/${internship.id}`)}
                            className="text-blue-600 hover:text-blue-800"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleToggleStatus(internship)}
                            className="text-amber-600 hover:text-amber-800"
                          >
                            {internship.isActive ? 'Close' : 'Reopen'}
                          </button>
                          <button
                            onClick={() => handleDelete(internship.id)}
                            className="text-red-600 hover:text-red-800"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {filteredInternships.length === 0 && (
                <div className="text-center py-12">
                  <div className="text-gray-400 mb-4">
                    <FaSearch className="text-4xl mx-auto" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No internships found</h3>
                  <p className="text-gray-500">Try adjusting your filters or create a new internship.</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </HRLayout>
  );
};

export default ManageInternships;
