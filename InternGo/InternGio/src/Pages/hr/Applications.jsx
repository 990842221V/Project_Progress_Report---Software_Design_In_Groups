import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import HRLayout from '../../component/hr/layout/HRLayout';
import { FaSearch, FaCalendar, FaEnvelope, FaPhone, FaDownload, FaEye, FaTimes, FaClipboardList } from 'react-icons/fa';

const Applications = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const initialInternshipId = new URLSearchParams(location.search).get('internshipId') || '';
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [internshipFilter, setInternshipFilter] = useState(initialInternshipId);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [applications, setApplications] = useState([]);

  useEffect(() => {
    const qId = new URLSearchParams(location.search).get('internshipId') || '';
    setInternshipFilter(qId);
  }, [location.search]);

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await fetch('https://interngo-backend-70jc.onrender.com/api/applications/hr', {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!response.ok) throw new Error('Failed to fetch applications');
      const data = await response.json();

      const formattedApps = data.map((app) => {
        let uiStatus = app.status ? app.status.toLowerCase() : 'new';
        if (uiStatus === 'pending') uiStatus = 'new';
        if (uiStatus === 'screening') uiStatus = 'review';

        let safeSkills = app.student?.profile?.skills || [];
        let safeExperience = app.student?.profile?.experience || [];

        if (typeof safeSkills === 'string') {
          try { safeSkills = JSON.parse(safeSkills); } catch { safeSkills = []; }
        }
        if (typeof safeExperience === 'string') {
          try { safeExperience = JSON.parse(safeExperience); } catch { safeExperience = []; }
        }

        const studentName = app.student?.fullName || 'Unknown';
        return {
          id: app.id,
          student: {
            id: app.student?.id,
            name: studentName,
            avatar:
              app.student?.profile?.avatarUrl ||
              `https://ui-avatars.com/api/?name=${encodeURIComponent(studentName)}&background=random`,
            email: app.student?.email || 'N/A',
            phone: app.student?.profile?.phone || 'N/A',
            university: app.student?.profile?.university || 'N/A',
            registrationNumber: app.student?.profile?.registrationNumber || 'N/A',
            major: app.student?.profile?.major || 'N/A',
            gpa: app.student?.profile?.gpa || 'N/A',
            graduation: app.student?.profile?.graduationDate || 'N/A',
            bio: app.student?.profile?.bio || ''
          },
          internship: {
            id: app.internship?.id || app.internshipId,
            title: app.internship?.title || 'Unknown Position',
            department: app.internship?.department || 'General',
            appliedDate: new Date(app.createdAt).toLocaleDateString(),
            deadline: app.internship?.deadline
              ? new Date(app.internship.deadline).toLocaleDateString()
              : 'Open'
          },
          status: uiStatus,
          documents: Array.isArray(app.student?.documents)
            ? app.student.documents.map(doc => ({
                name: doc.name.includes('___') ? doc.name.split('___')[1] : doc.name,
                type: doc.name.includes('___') ? doc.name.split('___')[0] : 'Document',
                file_url: doc.fileUrl,
                verified: doc.verified
              }))
            : [],
          skills: Array.isArray(safeSkills) ? safeSkills : [],
          experience: Array.isArray(safeExperience) ? safeExperience : []
        };
      });

      setApplications(formattedApps);
    } catch (error) {
      console.error('Error loading apps:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (appId, newStatus) => {
    try {
      let dbStatus = newStatus;
      if (newStatus === 'new') dbStatus = 'Pending';
      if (newStatus === 'review') dbStatus = 'Screening';
      if (newStatus === 'interview') dbStatus = 'Interview';
      if (newStatus === 'accepted') dbStatus = 'Accepted';
      if (newStatus === 'rejected') dbStatus = 'Rejected';

      const token = localStorage.getItem('token');
      const response = await fetch(`https://interngo-backend-70jc.onrender.com/api/applications/${appId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: dbStatus })
      });

      if (!response.ok) throw new Error('Failed to update status');

      setApplications(prev =>
        prev.map(app => (app.id === appId ? { ...app, status: newStatus } : app))
      );

      if (selectedApplication?.id === appId) {
        setSelectedApplication(prev => ({ ...prev, status: newStatus }));
      }
    } catch (error) {
      console.error(error);
      alert('Failed to update status');
    }
  };

  const handleSendMessage = (student) => {
    if (!student?.id) return;
    navigate('/hr/messages', {
      state: {
        activeConvId: student.id,
        contactInfo: {
          id: student.id,
          name: student.name,
          role: 'Applicant',
          avatar: student.avatar
        }
      }
    });
  };

  const statuses = [
    { value: 'all', label: 'All Applications', color: 'gray' },
    { value: 'new', label: 'New', color: 'blue' },
    { value: 'review', label: 'Under Review', color: 'yellow' },
    { value: 'interview', label: 'Interview', color: 'purple' },
    { value: 'accepted', label: 'Accepted', color: 'green' },
    { value: 'rejected', label: 'Rejected', color: 'red' }
  ];

  const filteredApplications = applications.filter(app => {
    const matchesSearch =
      app.student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.internship.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.student.university.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || app.status === statusFilter;
    const matchesInternship = !internshipFilter || app.internship.id === internshipFilter;
    return matchesSearch && matchesStatus && matchesInternship;
  });

  const getStatusBadge = (status) => {
    const statusConfig = statuses.find(s => s.value === status);
    const colorMap = {
      blue: 'bg-blue-100 text-blue-800',
      yellow: 'bg-yellow-100 text-yellow-800',
      purple: 'bg-purple-100 text-purple-800',
      green: 'bg-green-100 text-green-800',
      red: 'bg-red-100 text-red-800',
      gray: 'bg-gray-100 text-gray-800'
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
        <div className="lg:col-span-2">
          <div className="mb-6 flex justify-between items-center flex-wrap gap-3">
            <div>
              <h1 className="text-2xl font-bold text-gray-800 mb-1">Application Management</h1>
              <p className="text-gray-600">Review and manage internship applications</p>
            </div>
            {internshipFilter && (
              <button
                onClick={() => {
                  setInternshipFilter('');
                  navigate('/hr/applications');
                }}
                className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 text-blue-700 rounded-lg text-sm font-medium hover:bg-blue-100"
              >
                Filtered by Job <FaTimes />
              </button>
            )}
          </div>

          <div className="bg-white rounded-lg shadow p-4 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="relative">
                <FaSearch className="absolute left-3 top-3 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by name, university, or position..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex space-x-2 overflow-x-auto pb-1">
                {statuses.map(status => (
                  <button
                    key={status.value}
                    onClick={() => setStatusFilter(status.value)}
                    className={`px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap ${
                      statusFilter === status.value
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {status.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-4">
            {loading ? (
              <div className="text-center py-10 text-gray-500">Loading applications...</div>
            ) : filteredApplications.length === 0 ? (
              <div className="text-center py-10 bg-white rounded-lg shadow text-gray-500">No applications found.</div>
            ) : (
              filteredApplications.map(app => (
                <div
                  key={app.id}
                  className={`bg-white rounded-lg shadow p-6 border-l-4 ${
                    selectedApplication?.id === app.id ? 'border-blue-600' : 'border-transparent'
                  }`}
                >
                  <div className="flex justify-between items-start mb-4 gap-4">
                    <div className="flex items-start space-x-4">
                      <img
                        src={app.student.avatar}
                        alt={app.student.name}
                        className="rounded-full w-14 h-14 object-cover"
                      />
                      <div>
                        <h3 className="text-lg font-semibold">{app.student.name}</h3>
                        <p className="text-gray-600">{app.internship.title}</p>
                        <div className="flex items-center mt-2 space-x-4 flex-wrap text-sm text-gray-500">
                          <span>
                            <FaCalendar className="inline mr-1" />
                            Applied: {app.internship.appliedDate}
                          </span>
                          <span>{app.student.university}</span>
                          <span>Reg: {app.student.registrationNumber}</span>
                          <span className="font-medium text-gray-700">GPA: {app.student.gpa}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col items-end space-y-2">
                      {getStatusBadge(app.status)}
                    </div>
                  </div>

                  <div className="mb-4">
                    <h4 className="text-sm font-medium text-gray-700 mb-2">Skills</h4>
                    <div className="flex flex-wrap gap-2">
                      {Array.isArray(app.skills) && app.skills.length > 0 ? (
                        app.skills.map((skill, index) => (
                          <span key={index} className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-xs">
                            {typeof skill === 'string' ? skill : skill.name || skill.label}
                          </span>
                        ))
                      ) : (
                        <span className="text-sm text-gray-400">No skills listed</span>
                      )}
                    </div>
                  </div>

                  <div className="flex justify-between items-center flex-wrap gap-4 pt-3 border-t border-gray-100">
                    <div className="flex space-x-4">
                      <button
                        onClick={() => setSelectedApplication(app)}
                        className="text-blue-600 hover:underline flex items-center text-sm font-medium"
                      >
                        <FaEye className="mr-1.5" /> View Details
                      </button>
                      <button
                        onClick={() => handleSendMessage(app.student)}
                        className="text-gray-600 hover:text-blue-600 flex items-center text-sm font-medium"
                      >
                        <FaEnvelope className="mr-1.5" /> Message
                      </button>
                    </div>

                    <div className="flex space-x-2">
                      {app.status === 'new' && (
                        <>
                          <button
                            onClick={() => handleStatusChange(app.id, 'review')}
                            className="px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 text-sm font-medium"
                          >
                            Review
                          </button>
                          <button
                            onClick={() => handleStatusChange(app.id, 'rejected')}
                            className="px-4 py-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 text-sm font-medium"
                          >
                            Reject
                          </button>
                        </>
                      )}
                      {app.status === 'review' && (
                        <>
                          <button
                            onClick={() => handleStatusChange(app.id, 'interview')}
                            className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 text-sm font-medium"
                          >
                            Interview
                          </button>
                          <button
                            onClick={() => handleStatusChange(app.id, 'rejected')}
                            className="px-4 py-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 text-sm font-medium"
                          >
                            Reject
                          </button>
                        </>
                      )}
                      {app.status === 'interview' && (
                        <>
                          <button
                            onClick={() => handleStatusChange(app.id, 'accepted')}
                            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm font-medium"
                          >
                            Accept
                          </button>
                          <button
                            onClick={() => handleStatusChange(app.id, 'rejected')}
                            className="px-4 py-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 text-sm font-medium"
                          >
                            Reject
                          </button>
                        </>
                      )}
                      {app.status === 'accepted' && (
                        <button
                          onClick={() => navigate(`/hr/daily-logs?applicationId=${app.id}`)}
                          className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm font-medium flex items-center gap-1.5"
                        >
                          <FaClipboardList /> Record Daily Log
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div>
          <div className="bg-white rounded-lg shadow p-6 sticky top-24">
            <h3 className="text-lg font-semibold mb-4">Application Details</h3>

            {selectedApplication ? (
              <div>
                <div className="flex items-center space-x-4 mb-6">
                  <img
                    src={selectedApplication.student.avatar}
                    alt={selectedApplication.student.name}
                    className="rounded-full w-16 h-16 object-cover"
                  />
                  <div>
                    <h4 className="text-xl font-bold">{selectedApplication.student.name}</h4>
                    <p className="text-gray-600 text-sm">{selectedApplication.internship.title}</p>
                    <div className="mt-1">{getStatusBadge(selectedApplication.status)}</div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <h5 className="font-medium text-gray-700 mb-2">Contact Information</h5>
                    <div className="space-y-2">
                      <div className="flex items-center text-sm">
                        <FaEnvelope className="text-gray-400 mr-2" />
                        <span>{selectedApplication.student.email}</span>
                      </div>
                      <div className="flex items-center text-sm">
                        <FaPhone className="text-gray-400 mr-2" />
                        <span>{selectedApplication.student.phone}</span>
                      </div>
                    </div>
                  </div>

                  {selectedApplication.student.bio && (
                    <div>
                      <h5 className="font-medium text-gray-700 mb-1">Bio</h5>
                      <p className="text-sm text-gray-600">{selectedApplication.student.bio}</p>
                    </div>
                  )}

                  <div>
                    <h5 className="font-medium text-gray-700 mb-2">Skills</h5>
                    <div className="flex flex-wrap gap-2">
                      {Array.isArray(selectedApplication.skills) && selectedApplication.skills.length > 0 ? (
                        selectedApplication.skills.map((skill, index) => (
                          <span key={index} className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-xs flex items-center">
                            <span className="font-medium">
                              {typeof skill === 'string' ? skill : skill.name || skill.label}
                            </span>
                            {typeof skill === 'object' && skill.level && (
                              <span className="ml-2 bg-blue-200 text-blue-800 px-1.5 py-0.5 rounded text-[10px] font-bold">
                                {skill.level}%
                              </span>
                            )}
                          </span>
                        ))
                      ) : (
                        <span className="text-sm text-gray-500">No skills listed</span>
                      )}
                    </div>
                  </div>

                  <div>
                    <h5 className="font-medium text-gray-700 mb-1">Education</h5>
                    <p className="text-sm font-medium">{selectedApplication.student.university}</p>
                    <p className="text-xs text-gray-500">Reg No: {selectedApplication.student.registrationNumber}</p>
                    <p className="text-sm text-gray-600">{selectedApplication.student.major}</p>
                    <div className="flex justify-between mt-1 text-sm text-gray-600">
                      <span>GPA: {selectedApplication.student.gpa}</span>
                      <span>Graduation: {selectedApplication.student.graduation}</span>
                    </div>
                  </div>

                  <div>
                    <h5 className="font-medium text-gray-700 mb-2">Experience</h5>
                    {Array.isArray(selectedApplication.experience) && selectedApplication.experience.length > 0 ? (
                      <ul className="list-disc list-inside space-y-1 text-sm text-gray-600">
                        {selectedApplication.experience.map((exp, index) => (
                          <li key={index}>
                            {typeof exp === 'string' ? exp : `${exp.title} at ${exp.company}`}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-sm text-gray-500">No experience listed</p>
                    )}
                  </div>

                  <div>
                    <h5 className="font-medium text-gray-700 mb-2">Documents</h5>
                    <div className="space-y-2">
                      {Array.isArray(selectedApplication.documents) && selectedApplication.documents.length > 0 ? (
                        selectedApplication.documents.map((doc, index) => (
                          <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                            <div>
                              <span className="text-sm block font-medium">{doc.name}</span>
                              <span className="text-[11px] text-gray-500">{doc.type}</span>
                            </div>
                            <a
                              href={doc.file_url}
                              target="_blank"
                              rel="noreferrer"
                              className="text-blue-600 hover:text-blue-800 text-sm cursor-pointer flex items-center"
                            >
                              <FaDownload className="mr-1" /> View
                            </a>
                          </div>
                        ))
                      ) : (
                        <p className="text-sm text-gray-500">No documents attached</p>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={() => handleSendMessage(selectedApplication.student)}
                    className="w-full py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium text-sm flex items-center justify-center"
                  >
                    <FaEnvelope className="mr-2" /> Message Applicant
                  </button>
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
