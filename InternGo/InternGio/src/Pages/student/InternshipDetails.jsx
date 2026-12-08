import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import StudentLayout from '../../component/student/layout/StudentLayout';
import {
  FaMapMarkerAlt, FaClock, FaDollarSign, FaBriefcase, FaArrowLeft,
  FaCheckCircle, FaCommentDots, FaCalendarAlt, FaBuilding, FaBookmark, FaRegBookmark,
  FaLock, FaExclamationTriangle
} from 'react-icons/fa';
import Button from '../../component/shared/Button';
import Card from '../../component/shared/Card';

const InternshipDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [hasApplied, setHasApplied] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [studentProfile, setStudentProfile] = useState(null);

  useEffect(() => {
    fetchJobDetails();
    checkIfApplied();
    checkIfSaved();
    fetchStudentProfile();
  }, [id]);

  const fetchStudentProfile = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;
      const res = await fetch('https://interngo-backend-70jc.onrender.com/api/profile', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setStudentProfile(await res.json());
      }
    } catch (error) {
      console.error('Error fetching student profile:', error);
    }
  };

  const fetchJobDetails = async () => {
    try {
      const response = await fetch(`https://interngo-backend-70jc.onrender.com/api/internships/${id}`);
      if (!response.ok) throw new Error('Job not found');
      const data = await response.json();
      setJob(data);
    } catch (error) {
      console.error('Error fetching job:', error);
    } finally {
      setLoading(false);
    }
  };

  const checkIfApplied = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await fetch(`https://interngo-backend-70jc.onrender.com/api/applications/check/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.hasApplied) setHasApplied(true);
    } catch (error) {
      console.error('Error checking application:', error);
    }
  };

  const checkIfSaved = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;
      const res = await fetch('https://interngo-backend-70jc.onrender.com/api/internships/saved', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const savedList = await res.json();
        setIsSaved(savedList.some(item => (item.internshipId || item.internship?.id) === id));
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleToggleSave = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return alert('Please login to save internships.');
      const res = await fetch(`https://interngo-backend-70jc.onrender.com/api/internships/${id}/save`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setIsSaved(data.saved);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleApply = async () => {
    try {
      setApplying(true);
      const token = localStorage.getItem('token');
      if (!token) return alert('Please login to apply.');

      const response = await fetch('https://interngo-backend-70jc.onrender.com/api/applications', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ internshipId: id })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

      setHasApplied(true);
      alert('Application submitted successfully!');
    } catch (error) {
      console.error('Apply Error:', error);
      alert('Failed to apply: ' + error.message);
    } finally {
      setApplying(false);
    }
  };

  const handleMessageHR = () => {
    if (!job?.hrId) return alert('Cannot contact recruiter.');
    navigate('/student/messages', {
      state: {
        activeConvId: job.hrId,
        contactInfo: {
          id: job.hrId,
          name: job.companyName ? `${job.companyName} Recruiter` : 'HR Manager',
          role: 'Recruiter'
        }
      }
    });
  };

  if (loading) {
    return (
      <StudentLayout pageTitle="Internship Details" pageSubtitle="Review job requirements">
        <div className="p-10 text-center text-gray-500">Loading details...</div>
      </StudentLayout>
    );
  }

  if (!job) {
    return (
      <StudentLayout pageTitle="Internship Details" pageSubtitle="Review job requirements">
        <div className="p-10 text-center text-gray-500">Job not found.</div>
      </StudentLayout>
    );
  }

  let requirementsList = [];
  if (Array.isArray(job.requirements)) {
    requirementsList = job.requirements;
  } else if (typeof job.requirements === 'string') {
    try {
      requirementsList = JSON.parse(job.requirements);
    } catch {
      requirementsList = job.requirements.split('\n').filter(Boolean);
    }
  }

  const isUniversityApproved =
    studentProfile?.universityApprovalStatus === 'approved' &&
    Boolean(studentProfile?.university?.trim()) &&
    Boolean(studentProfile?.registrationNumber?.trim());

  const missingIdentity =
    studentProfile !== null &&
    (!studentProfile?.university?.trim() || !studentProfile?.registrationNumber?.trim());

  return (
    <StudentLayout pageTitle="Internship Details" pageSubtitle="Review job requirements">
      <div className="max-w-4xl mx-auto">
        <button onClick={() => navigate(-1)} className="flex items-center text-gray-500 hover:text-blue-600 mb-6">
          <FaArrowLeft className="mr-2" /> Back to Jobs
        </button>

        {studentProfile !== null && !isUniversityApproved && (
          <div
            className={`mb-6 p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
              studentProfile?.universityApprovalStatus === 'rejected'
                ? 'bg-red-50 border-red-200 text-red-900'
                : 'bg-amber-50 border-amber-200 text-amber-900'
            }`}
          >
            <div className="flex items-start gap-3">
              <FaExclamationTriangle className="text-lg mt-0.5 flex-shrink-0" />
              <div className="text-sm">
                <p className="font-semibold">
                  {missingIdentity
                    ? 'Profile Incomplete: University & Registration Number Required'
                    : studentProfile?.universityApprovalStatus === 'rejected'
                      ? 'University Approval Rejected'
                      : 'Pending University Admin Approval'}
                </p>
                <p className="opacity-90">
                  {missingIdentity
                    ? 'Please select your university and add your registration number in Profile so your university admin can approve you before applying.'
                    : studentProfile?.universityApprovalStatus === 'rejected'
                      ? `Your verification was rejected${studentProfile.universityApprovalNote ? `: ${studentProfile.universityApprovalNote}` : '. Please update your profile.'}`
                      : `Your profile under ${studentProfile.university} (${studentProfile.registrationNumber}) is awaiting university admin approval before you can submit applications.`}
                </p>
              </div>
            </div>
            <Button variant="outline" onClick={() => navigate('/student/profile')}>
              Update Profile
            </Button>
          </div>
        )}

        <Card className="mb-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 border-b border-gray-100 pb-6 gap-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center font-bold text-2xl flex-shrink-0">
                {job.companyName?.charAt(0).toUpperCase() || <FaBuilding />}
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-800">{job.title}</h1>
                <p className="text-gray-600 font-medium">
                  {job.companyName} {job.department ? `• ${job.department}` : ''}
                </p>
                {job.deadline && (
                  <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                    <FaCalendarAlt /> Application Deadline: {new Date(job.deadline).toLocaleDateString()}
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <Button variant="ghost" onClick={handleToggleSave} title={isSaved ? 'Saved' : 'Save'}>
                {isSaved ? <FaBookmark className="text-primary" /> : <FaRegBookmark />}
              </Button>

              <Button variant="outline" onClick={handleMessageHR} icon={<FaCommentDots />}>
                Message HR
              </Button>

              {job.isActive === false ? (
                <button disabled className="px-6 py-2.5 bg-red-100 text-red-700 rounded-lg font-medium cursor-not-allowed">
                  Position Closed
                </button>
              ) : hasApplied ? (
                <button disabled className="px-6 py-2.5 bg-green-100 text-green-700 rounded-lg font-medium flex items-center cursor-not-allowed">
                  <FaCheckCircle className="mr-2" /> Applied
                </button>
              ) : !isUniversityApproved ? (
                <button
                  disabled
                  title="University admin approval is required to apply"
                  className="px-5 py-2.5 bg-amber-100 text-amber-800 rounded-lg font-medium flex items-center cursor-not-allowed"
                >
                  <FaLock className="mr-2" />
                  {missingIdentity
                    ? 'Complete Profile to Apply'
                    : studentProfile?.universityApprovalStatus === 'rejected'
                      ? 'Approval Rejected'
                      : 'Approval Required'}
                </button>
              ) : (
                <Button onClick={handleApply} disabled={applying}>
                  {applying ? 'Submitting...' : 'Apply Now'}
                </Button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <div className="p-4 bg-gray-50 rounded-xl">
              <div className="flex items-center gap-2 text-gray-500 mb-1 text-sm"><FaBriefcase /> Type</div>
              <div className="font-semibold text-gray-800">{job.type || 'N/A'}</div>
            </div>
            <div className="p-4 bg-gray-50 rounded-xl">
              <div className="flex items-center gap-2 text-gray-500 mb-1 text-sm"><FaDollarSign /> Salary</div>
              <div className="font-semibold text-gray-800">{job.salary || 'Unpaid'}</div>
            </div>
            <div className="p-4 bg-gray-50 rounded-xl">
              <div className="flex items-center gap-2 text-gray-500 mb-1 text-sm"><FaClock /> Duration</div>
              <div className="font-semibold text-gray-800">{job.duration || 'N/A'}</div>
            </div>
            <div className="p-4 bg-gray-50 rounded-xl">
              <div className="flex items-center gap-2 text-gray-500 mb-1 text-sm"><FaMapMarkerAlt /> Location</div>
              <div className="font-semibold text-gray-800">{job.location || 'Remote'}</div>
            </div>
          </div>

          <div className="mb-8">
            <h3 className="text-lg font-bold text-gray-800 mb-3">About the Role</h3>
            <p className="text-gray-600 leading-relaxed whitespace-pre-line">{job.description}</p>
          </div>

          {Array.isArray(requirementsList) && requirementsList.length > 0 && (
            <div>
              <h3 className="text-lg font-bold text-gray-800 mb-3">Requirements</h3>
              <ul className="list-disc list-inside space-y-2 text-gray-600">
                {requirementsList.map((req, index) => (
                  <li key={index}>{req}</li>
                ))}
              </ul>
            </div>
          )}
        </Card>
      </div>
    </StudentLayout>
  );
};

export default InternshipDetails;
