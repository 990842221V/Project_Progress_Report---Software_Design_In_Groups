import React, { useState, useEffect } from 'react';
import { supabase } from '../../supabaseClient';
import HRLayout from '../../component/hr/layout/HRLayout';
import { FaPlus, FaSearch, FaFilter, FaCalendarAlt, FaMapMarkerAlt, FaMoneyBillWave, FaSpinner } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

const ManageInternships = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [internships, setInternships] = useState([]);
  
  // Filters state
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [departmentFilter, setDepartmentFilter] = useState('all');

  useEffect(() => {
    fetchInternships();
  }, []);

  const fetchInternships = async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) return;

      // Fetch internships posted by this HR user
      // We also fetch the count of applications for each internship
      const { data, error } = await supabase
        .from('internships')
        .select(`
          *,
          applications(count)
        `)
        .eq('hr_id', user.id)
        .order('posted_at', { ascending: false });

      if (error) throw error;

      // Map Supabase data to the UI format
      const formattedData = data.map(item => ({
        id: item.id,
        title: item.title,
        // Default to "General" if the column is empty or null
        department: item.department || "General", 
        type: item.type || "Internship",
        location: item.location || "Remote",
        salary: item.salary || "Unpaid",
        // Extract count from the joined subquery safely
        applications: item.applications ? item.applications[0].count : 0,
        deadline: item.deadline,
        // Logic: if is_active is true -> 'active', else 'closed'
        status: item.is_active ? 'active' : 'closed', 
        createdDate: item.posted_at
      }));

      setInternships(formattedData);

    } catch (error) {
      console.error('Error fetching internships:', error.message);
    } finally {
      setLoading(false);
    }
  };

  const departments = ["All Departments", "Engineering", "Marketing", "Design", "Data Science", "General", "Sales", "HR"];

  const filteredInternships = internships.filter(internship => {
    const matchesSearch = internship.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          internship.department.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || internship.status === statusFilter;
    const matchesDepartment = departmentFilter === 'all' || internship.department === departmentFilter;
    
    return matchesSearch && matchesStatus && matchesDepartment;
  });

  const handleCreateInternship = () => {
    // Navigates to the CreateInternship.jsx page
    navigate('/hr/create-internship');
  };

  const handleEdit = (id) => {
    // Placeholder for future edit page
    // navigate(`/hr/edit-internship/${id}`);
    alert(`Edit feature coming soon for ID: ${id}`);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this internship? This action cannot be undone.")) {
      try {
        const { error } = await supabase
          .from('internships')
          .delete()
          .eq('id', id);

        if (error) throw error;

        // Remove from UI immediately so user doesn't have to refresh
        setInternships(prev => prev.filter(item => item.id !== id));
        alert("Internship deleted successfully");

      } catch (error) {
        console.error("Error deleting internship:", error);
        alert("Failed to delete internship. Check if you have the 'DELETE' policy enabled in Supabase.");
      }
    }
  };

  const handleViewApplications = (id) => {
    // Navigate to applications page filtered by this internship
    navigate(`/hr/applications?internshipId=${id}`);
  };

  const getStatusBadge = (status) => {
    const styles = {
      active: "bg-green-100 text-green-800",
      draft: "bg-yellow-100 text-yellow-800",
      closed: "bg-red-100 text-red-800"
    };
    
    return (
      <span className={`px-3 py-1 rounded-full text-xs font-medium ${styles[status] || styles.draft}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  return (
    <HRLayout pageTitle="Manage Internships">
      <div className="mb-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Internship Management</h1>
            <p className="text-gray-600">Create, edit, and manage internship postings</p>
          </div>
          <button
            onClick={handleCreateInternship}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center shadow-sm transition-all"
          >
            <FaPlus className="mr-2" />
            Create New Internship
          </button>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow p-4 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Search */}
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
            
            {/* Status Filter */}
            <div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="closed">Closed</option>
              </select>
            </div>
            
            {/* Department Filter */}
            <div>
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
            </div>
            
            {/* Reset / More Filters Button */}
            <div>
              <button 
                onClick={() => { setSearchTerm(''); setStatusFilter('all'); setDepartmentFilter('all'); }}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center justify-center text-gray-600"
              >
                <FaFilter className="mr-2" />
                Reset Filters
              </button>
            </div>
          </div>
        </div>

        {/* Internships Table */}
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
                        <div>
                          <p className="font-medium text-gray-900">{internship.title}</p>
                          <p className="text-sm text-gray-500">{internship.type}</p>
                        </div>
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
                          onClick={() => handleViewApplications(internship.id)}
                          className="text-blue-600 hover:text-blue-800 font-medium text-sm hover:underline"
                        >
                          {internship.applications} applicants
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
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleEdit(internship.id)}
                            className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(internship.id)}
                            className="text-red-600 hover:text-red-800 text-sm font-medium"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              
              {/* Empty State */}
              {filteredInternships.length === 0 && (
                <div className="text-center py-12">
                  <div className="text-gray-400 mb-4">
                    <FaSearch className="text-4xl mx-auto" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No internships found</h3>
                  <p className="text-gray-500">Try adjusting your search or filter criteria, or create a new internship.</p>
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