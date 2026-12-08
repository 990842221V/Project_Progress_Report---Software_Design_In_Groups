import React, { useState, useEffect } from 'react';
import StudentLayout from '../../component/student/layout/StudentLayout';
import SavedInternships from '../../component/student/internship/SavedInternships';
import {
  FaSearch, FaMapMarkerAlt, FaClock, FaDollarSign,
  FaBriefcase, FaRegBookmark, FaBookmark, FaBuilding, FaExclamationTriangle, FaLock
} from 'react-icons/fa';
import Button from '../../component/shared/Button';
import Card from '../../component/shared/Card';
import { useNavigate, useLocation } from 'react-router-dom';

const InternshipSearch = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const initialQuery = new URLSearchParams(location.search).get('q') || '';
  const [jobs, setJobs] = useState([]);
  const [savedIds, setSavedIds] = useState(new Set());
  const [savedJobs, setSavedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState(initialQuery);
  const [filterType, setFilterType] = useState('All');
  const [filterDept, setFilterDept] = useState('All');
  const [studentProfile, setStudentProfile] = useState(null);

  useEffect(() => {
    const q = new URLSearchParams(location.search).get('q');
    if (q !== null) setSearchTerm(q);
  }, [location.search]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');

      const [jobsRes, savedRes, profileRes] = await Promise.all([
        fetch('https://interngo-backend-70jc.onrender.com/api/internships'),
        token
          ? fetch('https://interngo-backend-70jc.onrender.com/api/internships/saved', {
              headers: { Authorization: `Bearer ${token}` }
            })
          : Promise.resolve(null),
        token
          ? fetch('https://interngo-backend-70jc.onrender.com/api/profile', {
              headers: { Authorization: `Bearer ${token}` }
            })
          : Promise.resolve(null)
      ]);

      if (jobsRes.ok) {
        const data = await jobsRes.json();
        setJobs(data.filter(j => j.isActive !== false));
      }

      if (savedRes && savedRes.ok) {
        const savedData = await savedRes.json();
        setSavedJobs(savedData);
        setSavedIds(new Set(savedData.map(item => item.internshipId || item.internship?.id)));
      }

      if (profileRes && profileRes.ok) {
        const prof = await profileRes.json();
        setStudentProfile(prof);
      }
    } catch (error) {
      console.error('Error fetching jobs:', error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleSave = async (internshipId) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const res = await fetch(`https://interngo-backend-70jc.onrender.com/api/internships/${internshipId}/save`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!res.ok) return;
      const data = await res.json();

      setSavedIds(prev => {
        const next = new Set(prev);
        if (data.saved) next.add(internshipId);
        else next.delete(internshipId);
        return next;
      });

      const savedRes = await fetch('https://interngo-backend-70jc.onrender.com/api/internships/saved', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (savedRes.ok) {
        setSavedJobs(await savedRes.json());
      }
    } catch (error) {
      console.error('Error toggling bookmark:', error);
    }
  };

  const departments = ['All', ...new Set(jobs.map(j => j.department).filter(Boolean))];

  const filteredJobs = jobs.filter(job => {
    const q = searchTerm.toLowerCase();
    const matchesSearch =
      job.title.toLowerCase().includes(q) ||
      (job.companyName && job.companyName.toLowerCase().includes(q)) ||
      (job.location && job.location.toLowerCase().includes(q));
    const matchesType = filterType === 'All' || job.type === filterType;
    const matchesDept = filterDept === 'All' || job.department === filterDept;
    return matchesSearch && matchesType && matchesDept;
  });

  const isUniversityApproved =
    studentProfile?.universityApprovalStatus === 'approved' &&
    Boolean(studentProfile?.university?.trim()) &&
    Boolean(studentProfile?.registrationNumber?.trim());

  const missingIdentity =
    studentProfile !== null &&
    (!studentProfile?.university?.trim() || !studentProfile?.registrationNumber?.trim());

  return (
    <StudentLayout
      pageTitle="Find Internships"
      pageSubtitle="Browse and apply for the best opportunities"
    >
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
                  ? 'Complete your university & registration number to apply'
                  : studentProfile?.universityApprovalStatus === 'rejected'
                    ? 'University approval rejected'
                    : 'Waiting for University Admin approval'}
              </p>
              <p className="opacity-90">
                You can browse all company internships below, but applying is enabled once your university admin approves you as a university student.
              </p>
            </div>
          </div>
          <Button variant="outline" onClick={() => navigate('/student/profile')}>
            Go to Profile
          </Button>
        </div>
      )}

      <div className="mb-8 bg-white p-4 rounded-xl shadow-sm border border-gray-100">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative md:col-span-2">
            <FaSearch className="absolute left-4 top-3.5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by job title, company, or location..."
              className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <select
            className="px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary bg-white"
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
          >
            <option value="All">All Work Types</option>
            <option value="Remote">Remote</option>
            <option value="On-site">On-site</option>
            <option value="Hybrid">Hybrid</option>
          </select>

          <select
            className="px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary bg-white"
            value={filterDept}
            onChange={(e) => setFilterDept(e.target.value)}
          >
            {departments.map(dept => (
              <option key={dept} value={dept}>
                {dept === 'All' ? 'All Departments' : dept}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          {loading ? (
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
          ) : filteredJobs.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-300">
              <h3 className="text-xl font-medium text-gray-600">No internships found</h3>
              <p className="text-gray-500 mt-2">Try adjusting your search filters</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredJobs.map((job) => {
                const isSaved = savedIds.has(job.id);
                return (
                  <Card key={job.id} className="hover:shadow-lg transition-shadow duration-300 border border-gray-100 flex flex-col">
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center font-bold text-xl flex-shrink-0">
                          {job.companyName ? job.companyName.charAt(0).toUpperCase() : <FaBuilding />}
                        </div>
                        <div>
                          <h3 className="font-bold text-lg text-gray-800">{job.title}</h3>
                          <p className="text-sm text-gray-600 font-medium">{job.companyName}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => handleToggleSave(job.id)}
                        className={`transition-colors p-1 ${isSaved ? 'text-primary' : 'text-gray-400 hover:text-primary'}`}
                        title={isSaved ? 'Remove bookmark' : 'Save internship'}
                      >
                        {isSaved ? <FaBookmark size={20} /> : <FaRegBookmark size={20} />}
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-2 mb-4">
                      <span className="px-3 py-1 bg-green-50 text-green-700 text-xs font-medium rounded-full flex items-center gap-1">
                        <FaBriefcase size={10} /> {job.type || 'Internship'}
                      </span>
                      {job.salary && (
                        <span className="px-3 py-1 bg-purple-50 text-purple-700 text-xs font-medium rounded-full flex items-center gap-1">
                          <FaDollarSign size={10} /> {job.salary}
                        </span>
                      )}
                      {job.duration && (
                        <span className="px-3 py-1 bg-orange-50 text-orange-700 text-xs font-medium rounded-full flex items-center gap-1">
                          <FaClock size={10} /> {job.duration}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
                      <FaMapMarkerAlt />
                      <span>{job.location || 'Remote'}</span>
                    </div>

                    <p className="text-gray-600 text-sm mb-6 line-clamp-2 flex-1">
                      {job.description}
                    </p>

                    <div className="flex gap-3 mt-auto">
                      <Button
                        variant="outline"
                        className="flex-1"
                        onClick={() => navigate(`/student/internships/${job.id}`)}
                      >
                        View Details
                      </Button>
                      <Button
                        className="flex-1"
                        variant={isUniversityApproved ? 'primary' : 'outline'}
                        onClick={() => navigate(`/student/internships/${job.id}`)}
                      >
                        {isUniversityApproved ? (
                          'Apply Now'
                        ) : (
                          <span className="flex items-center justify-center gap-1.5">
                            <FaLock size={12} /> Approval Needed
                          </span>
                        )}
                      </Button>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>

        <div className="lg:col-span-1">
          <SavedInternships savedJobs={savedJobs} onRemove={handleToggleSave} />
        </div>
      </div>
    </StudentLayout>
  );
};

export default InternshipSearch;
