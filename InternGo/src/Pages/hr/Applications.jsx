import React, { useState, useEffect } from 'react';
import { supabase } from '../../supabaseClient';
import HRLayout from '../../component/hr/layout/HRLayout';
import { FaSearch, FaCalendar, FaEnvelope, FaPhone, FaDownload, FaStar, FaEye, FaTimes } from 'react-icons/fa';

const Applications = () => {
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedApplication, setSelectedApplication] = useState(null);
  
  const [applications, setApplications] = useState([]);

  // 1. Fetch Data from Supabase
  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('applications')
        .select(`
          id,
          status,
          applied_at,
          internship:internships!inner (
            title,
            department,
            deadline,
            hr_id
          ),
          student:users (
            id,
            full_name,
            email,
            avatar_url
          )
        `)
        .eq('internship.hr_id', user.id)
        .order('applied_at', { ascending: false });

      if (error) throw error;

      // Transform DB data to match YOUR EXACT UI structure
      const formattedApps = await Promise.all(data.map(async (app) => {
        const { data: profile } = await supabase
          .from('student_profiles')
          .select('*')
          .eq('user_id', app.student.id)
          .single();
          
        const { data: docs } = await supabase
          .from('student_documents')
          .select('*')
          .eq('student_id', app.student.id);

        let uiStatus = app.status ? app.status.toLowerCase() : 'new';
        if (uiStatus === 'pending') uiStatus = 'new';
        if (uiStatus === 'reviewing') uiStatus = 'review';
        if (uiStatus === 'rejected') uiStatus = 'rejected';

        return {
          id: app.id,
          student: {
            name: app.student.full_name || "Unknown",
            avatar: app.student.avatar_url || "https://via.placeholder.com/150",
            email: app.student.email,
            phone: profile?.phone || "N/A",
            university: profile?.university || "N/A",
            major: profile?.major || "N/A",
            gpa: profile?.gpa || "N/A",
            graduation: profile?.graduation_date || "N/A"
          },
          internship: {
            title: app.internship.title,
            department: app.internship.department || "General",
            appliedDate: new Date(app.applied_at).toLocaleDateString(),
            deadline: app.internship.deadline ? new Date(app.internship.deadline).toLocaleDateString() : "Open"
          },
          status: uiStatus,
          rating: 0, 
          documents: docs || [], 
          skills: profile?.skills || [], 
          experience: profile?.experience || []
        };
      }));

      setApplications(formattedApps);
    } catch (error) {
      console.error("Error loading apps:", error);
    } finally {
      setLoading(false);
    }
  };

  // 2. Action Handlers
  const handleStatusChange = async (appId, newStatus) => {
    try {
      let dbStatus = newStatus;
      if (newStatus === 'new') dbStatus = 'Pending';
      if (newStatus === 'review') dbStatus = 'Review';
      if (newStatus === 'interview') dbStatus = 'Interview';
      if (newStatus === 'accepted') dbStatus = 'Accepted';
      if (newStatus === 'rejected') dbStatus = 'Rejected';
      
      const { error } = await supabase
        .from('applications')
        .update({ status: dbStatus })
        .eq('id', appId);

      if (error) throw error;

      setApplications(prev => prev.map(app => 
        app.id === appId ? { ...app, status: newStatus } : app
      ));

      if (selectedApplication?.id === appId) {
        setSelectedApplication(prev => ({ ...prev, status: newStatus }));
      }
    } catch (error) {
      alert("Failed to update status");
    }
  };

  const handleScheduleInterview = (appId) => {
    handleStatusChange(appId, 'interview');
  };

  const handleViewDetails = (application) => {
    setSelectedApplication(application);
  };

  const handleSendMessage = (email) => {
    window.location.href = `mailto:${email}`;
  };

  const statuses = [
    { value: "all", label: "All Applications", color: "gray" },
    { value: "new", label: "New", color: "blue" },
    { value: "review", label: "Under Review", color: "yellow" },
    { value: "interview", label: "Interview", color: "purple" },
    { value: "accepted", label: "Accepted", color: "green" },
    { value: "rejected", label: "Rejected", color: "red" }
  ];

  const filteredApplications = applications.filter(app => {
    const matchesSearch = app.student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         app.internship.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         app.student.university.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || app.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status) => {
    const statusConfig = statuses.find(s => s.value === status);
    const colorMap = {
      blue: "bg-blue-100 text-blue-800",
      yellow: "bg-yellow-100 text-yellow-800",
      purple: "bg-purple-100 text-purple-800",
      green: "bg-green-100 text-green-800",
      red: "bg-red-100 text-red-800",
      gray: "bg-gray-100 text-gray-800"
    };
    
    return (
      <span className={`px-3 py-1 rounded-full text-xs font-medium ${colorMap[statusConfig?.color || 'gray']}`}>
        {statusConfig?.label || status}
      </span>
    );
  };

  return (
    <HRLayout pageTitle="Applications">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Applications List */}
        <div className="lg:col-span-2">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-800 mb-2">Application Management</h1>
            <p className="text-gray-600">Review and manage internship applications</p>
          </div>

          {/* Filters */}
          <div className="bg-white rounded-lg shadow p-4 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="relative">
                <FaSearch className="absolute left-3 top-3 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by name, university, or position..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              
              <div className="flex space-x-2 overflow-x-auto pb-2">
                {statuses.map(status => (
                  <button
                    key={status.value}
                    onClick={() => setStatusFilter(status.value)}
                    className={`px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap ${
                      statusFilter === status.value
                        ? 'bg-primary text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {status.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Applications List */}
          <div className="space-y-4">
            {loading ? (
                <div className="text-center py-10 text-gray-500">Loading applications...</div>
            ) : filteredApplications.length === 0 ? (
                <div className="text-center py-10 bg-white rounded-lg shadow text-gray-500">No applications found.</div>
            ) : (
                filteredApplications.map(app => (
                <div key={app.id} className="bg-white rounded-lg shadow p-6">
                    <div className="flex justify-between items-start mb-4">
                    <div className="flex items-start space-x-4">
                        <img
                        src={app.student.avatar}
                        alt={app.student.name}
                        className="rounded-full w-16 h-16 object-cover"
                        />
                        <div>
                        <h3 className="text-lg font-semibold">{app.student.name}</h3>
                        <p className="text-gray-600">{app.internship.title}</p>
                        <div className="flex items-center mt-2 space-x-4 flex-wrap">
                            <span className="text-sm text-gray-500">
                            <FaCalendar className="inline mr-1" />
                            Applied: {app.internship.appliedDate}
                            </span>
                            <span className="text-sm text-gray-500">
                            {app.student.university}
                            </span>
                            <span className="text-sm font-medium">
                            GPA: {app.student.gpa}
                            </span>
                        </div>
                        </div>
                    </div>
                    
                    <div className="flex flex-col items-end space-y-2">
                        {getStatusBadge(app.status)}
                        <div className="flex items-center">
                        <FaStar className="text-yellow-500 mr-1" />
                        <span className="font-medium">{app.rating}</span>
                        </div>
                    </div>
                    </div>

                    {/* Skills */}
                    <div className="mb-4">
                    <h4 className="text-sm font-medium text-gray-700 mb-2">Skills</h4>
                    <div className="flex flex-wrap gap-2">
                        {app.skills.map((skill, index) => (
                        <span
                            key={index}
                            className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-xs"
                        >
                            {typeof skill === 'string' ? skill : skill.label}
                        </span>
                        ))}
                    </div>
                    </div>

                    {/* Actions */}
                    <div className="flex justify-between items-center flex-wrap gap-4">
                    <div className="flex space-x-3">
                        <button
                        onClick={() => handleViewDetails(app)}
                        className="text-primary hover:underline flex items-center"
                        >
                        <FaEye className="mr-2" />
                        View
                        </button>
                        <button
                        onClick={() => handleSendMessage(app.student.email)}
                        className="text-gray-600 hover:text-gray-800 flex items-center"
                        >
                        <FaEnvelope className="mr-2" />
                        Message
                        </button>
                    </div>
                    
                    <div className="flex space-x-2">
                        {app.status === 'new' && (
                        <>
                            <button
                            onClick={() => handleStatusChange(app.id, 'review')}
                            className="px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600"
                            >
                            Review
                            </button>
                            {/* ADDED REJECT BUTTON */}
                            <button
                            onClick={() => handleStatusChange(app.id, 'rejected')}
                            className="px-4 py-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200"
                            >
                            Reject
                            </button>
                        </>
                        )}
                        {app.status === 'review' && (
                        <>
                          <button
                              onClick={() => handleStatusChange(app.id, 'interview')}
                              className="px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600"
                          >
                              Interview
                          </button>
                          {/* ADDED REJECT BUTTON */}
                          <button
                            onClick={() => handleStatusChange(app.id, 'rejected')}
                            className="px-4 py-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200"
                          >
                            Reject
                          </button>
                        </>
                        )}
                        {app.status === 'interview' && (
                        <>
                          <button
                              onClick={() => handleStatusChange(app.id, 'accepted')}
                              className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600"
                          >
                              Accept
                          </button>
                          {/* ADDED REJECT BUTTON */}
                          <button
                            onClick={() => handleStatusChange(app.id, 'rejected')}
                            className="px-4 py-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200"
                          >
                            Reject
                          </button>
                        </>
                        )}
                    </div>
                    </div>
                </div>
                ))
            )}
          </div>
        </div>

        {/* Right Column - Selected Application Details */}
        <div>
          <div className="bg-white rounded-lg shadow p-6 sticky top-6">
            <h3 className="text-lg font-semibold mb-4">Application Details</h3>
            
            {selectedApplication ? (
              <div>
                <div className="flex items-center space-x-4 mb-6">
                  <img
                    src={selectedApplication.student.avatar}
                    alt={selectedApplication.student.name}
                    className="rounded-full w-20 h-20 object-cover"
                  />
                  <div>
                    <h4 className="text-xl font-bold">{selectedApplication.student.name}</h4>
                    <p className="text-gray-600">{selectedApplication.internship.title}</p>
                    {getStatusBadge(selectedApplication.status)}
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <h5 className="font-medium text-gray-700 mb-2">Contact Information</h5>
                    <div className="space-y-2">
                      <div className="flex items-center">
                        <FaEnvelope className="text-gray-400 mr-2" />
                        <span className="text-sm">{selectedApplication.student.email}</span>
                      </div>
                      <div className="flex items-center">
                        <FaPhone className="text-gray-400 mr-2" />
                        <span className="text-sm">{selectedApplication.student.phone}</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h5 className="font-medium text-gray-700 mb-2">Education</h5>
                    <p className="text-sm">{selectedApplication.student.university}</p>
                    <p className="text-sm text-gray-600">{selectedApplication.student.major}</p>
                    <div className="flex justify-between mt-1">
                      <span className="text-sm">GPA: {selectedApplication.student.gpa}</span>
                      <span className="text-sm">Graduation: {selectedApplication.student.graduation}</span>
                    </div>
                  </div>

                  <div>
                    <h5 className="font-medium text-gray-700 mb-2">Experience</h5>
                    <ul className="list-disc list-inside space-y-1 text-sm text-gray-600">
                      {selectedApplication.experience.map((exp, index) => (
                        <li key={index}>
                           {typeof exp === 'string' ? exp : `${exp.title} at ${exp.company}`}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h5 className="font-medium text-gray-700 mb-2">Documents</h5>
                    <div className="space-y-2">
                      {selectedApplication.documents.map((doc, index) => (
                        <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                          <span className="text-sm">{doc.name}</span>
                          <a 
                             href={doc.file_url}
                             target="_blank"
                             rel="noreferrer"
                             className="text-primary hover:text-secondary text-sm cursor-pointer"
                          >
                            <FaDownload className="mr-2 inline" />
                             Download
                          </a>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <div className="text-gray-400 mb-4">
                  <FaEye className="text-4xl mx-auto" />
                </div>
                <p className="text-gray-500">Select an application to view details</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </HRLayout>
  );
};

export default Applications;