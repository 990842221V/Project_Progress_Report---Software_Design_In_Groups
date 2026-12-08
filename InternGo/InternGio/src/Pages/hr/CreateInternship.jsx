import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import HRLayout from '../../component/hr/layout/HRLayout';
import { FaBriefcase, FaMapMarkerAlt, FaMoneyBillWave, FaClock, FaCalendarAlt, FaBuilding, FaList, FaSpinner } from 'react-icons/fa';

const CreateInternship = () => {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [fetchingProfile, setFetchingProfile] = useState(true);

  const [formData, setFormData] = useState({
    title: '',
    company_name: '',
    department: 'Engineering',
    location: '',
    type: 'Remote',
    salary: '',
    duration: '',
    deadline: '',
    description: '',
    requirements: '',
    isActive: true
  });

  useEffect(() => {
    const loadInitialData = async () => {
      try {
        const token = localStorage.getItem('token');
        if (isEditMode) {
          const res = await fetch(`https://interngo-backend-70jc.onrender.com/api/internships/${id}`, {
            headers: token ? { Authorization: `Bearer ${token}` } : {}
          });
          if (!res.ok) throw new Error('Failed to load internship');
          const job = await res.json();

          let reqText = '';
          if (Array.isArray(job.requirements)) {
            reqText = job.requirements.join('\n');
          } else if (typeof job.requirements === 'string') {
            try {
              const parsed = JSON.parse(job.requirements);
              reqText = Array.isArray(parsed) ? parsed.join('\n') : job.requirements;
            } catch {
              reqText = job.requirements;
            }
          }

          setFormData({
            title: job.title || '',
            company_name: job.companyName || '',
            department: job.department || 'Engineering',
            location: job.location || '',
            type: job.type || 'Remote',
            salary: job.salary || '',
            duration: job.duration || '',
            deadline: job.deadline ? new Date(job.deadline).toISOString().split('T')[0] : '',
            description: job.description || '',
            requirements: reqText,
            isActive: job.isActive !== false
          });
        } else if (token) {
          const res = await fetch('https://interngo-backend-70jc.onrender.com/api/hr/company-profile', {
            headers: { Authorization: `Bearer ${token}` }
          });
          if (res.ok) {
            const company = await res.json();
            if (company?.name) {
              setFormData(prev => ({
                ...prev,
                company_name: company.name,
                location: prev.location || company.location || ''
              }));
            }
          }
        }
      } catch (error) {
        console.error('Error initializing internship form:', error);
      } finally {
        setFetchingProfile(false);
      }
    };

    loadInitialData();
  }, [id, isEditMode]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('You must be logged in.');

      const requirementsArray = formData.requirements
        .split('\n')
        .map(req => req.trim())
        .filter(req => req.length > 0);

      const payload = {
        title: formData.title,
        companyName: formData.company_name,
        department: formData.department,
        location: formData.location,
        type: formData.type,
        salary: formData.salary,
        duration: formData.duration,
        deadline: formData.deadline || null,
        description: formData.description,
        requirements: requirementsArray,
        isActive: formData.isActive
      };

      const url = isEditMode
        ? `https://interngo-backend-70jc.onrender.com/api/internships/${id}`
        : 'https://interngo-backend-70jc.onrender.com/api/internships';
      const method = isEditMode ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to save internship');

      alert(isEditMode ? 'Internship updated successfully!' : 'Internship posted successfully!');
      navigate('/hr/manage-internships');
    } catch (error) {
      console.error('Error saving internship:', error);
      alert('Failed to save internship: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  if (fetchingProfile) {
    return (
      <HRLayout pageTitle={isEditMode ? 'Edit Internship' : 'Post New Internship'}>
        <div className="flex justify-center items-center h-64">
          <FaSpinner className="animate-spin text-4xl text-blue-600" />
        </div>
      </HRLayout>
    );
  }

  return (
    <HRLayout pageTitle={isEditMode ? 'Edit Internship' : 'Post New Internship'}>
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 md:p-8">
          <div className="mb-8 border-b pb-4 flex justify-between items-center">
            <div>
              <h2 className="text-xl font-bold text-gray-800">
                {isEditMode ? 'Edit Job Details' : 'Job Details'}
              </h2>
              <p className="text-gray-500 text-sm">
                {isEditMode ? 'Update internship information and status.' : 'Fill in the information to post a new opportunity.'}
              </p>
            </div>
            {isEditMode && (
              <label className="flex items-center space-x-2 text-sm font-medium text-gray-700 cursor-pointer">
                <input
                  type="checkbox"
                  name="isActive"
                  checked={formData.isActive}
                  onChange={handleChange}
                  className="w-4 h-4 text-blue-600 rounded"
                />
                <span>Accepting Applications (Active)</span>
              </label>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Job Title</label>
                <div className="relative">
                  <FaBriefcase className="absolute left-3 top-3.5 text-gray-400" />
                  <input
                    required
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    placeholder="e.g. Frontend Developer Intern"
                    className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Company Name</label>
                <div className="relative">
                  <FaBuilding className="absolute left-3 top-3.5 text-gray-500" />
                  <input
                    required
                    type="text"
                    name="company_name"
                    value={formData.company_name}
                    onChange={handleChange}
                    placeholder="e.g. TechCorp"
                    className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Department</label>
                <select
                  name="department"
                  value={formData.department}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white"
                >
                  <option value="Engineering">Engineering</option>
                  <option value="Marketing">Marketing</option>
                  <option value="Design">Design</option>
                  <option value="Data Science">Data Science</option>
                  <option value="Sales">Sales</option>
                  <option value="HR">Human Resources</option>
                  <option value="General">General</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Work Type</label>
                <select
                  name="type"
                  value={formData.type}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white"
                >
                  <option value="Remote">Remote</option>
                  <option value="On-site">On-site</option>
                  <option value="Hybrid">Hybrid</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
                <div className="relative">
                  <FaMapMarkerAlt className="absolute left-3 top-3.5 text-gray-400" />
                  <input
                    required
                    type="text"
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                    placeholder="e.g. San Francisco, CA"
                    className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Salary / Stipend</label>
                <div className="relative">
                  <FaMoneyBillWave className="absolute left-3 top-3.5 text-gray-400" />
                  <input
                    type="text"
                    name="salary"
                    value={formData.salary}
                    onChange={handleChange}
                    placeholder="e.g. $25/hr or Unpaid"
                    className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Duration</label>
                <div className="relative">
                  <FaClock className="absolute left-3 top-3.5 text-gray-400" />
                  <input
                    type="text"
                    name="duration"
                    value={formData.duration}
                    onChange={handleChange}
                    placeholder="e.g. 3 Months"
                    className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Application Deadline</label>
                <div className="relative">
                  <FaCalendarAlt className="absolute left-3 top-3.5 text-gray-400" />
                  <input
                    required
                    type="date"
                    name="deadline"
                    value={formData.deadline}
                    onChange={handleChange}
                    className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Job Description</label>
              <textarea
                required
                name="description"
                rows="4"
                value={formData.description}
                onChange={handleChange}
                placeholder="Describe the role, responsibilities, and what you are looking for..."
                className="w-full p-4 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none resize-y"
              ></textarea>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Requirements (One per line)</label>
              <div className="relative">
                <FaList className="absolute left-3 top-4 text-gray-400" />
                <textarea
                  name="requirements"
                  rows="4"
                  value={formData.requirements}
                  onChange={handleChange}
                  placeholder={'ReactJS knowledge\nGood communication skills\nTeam player'}
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none resize-y font-mono text-sm"
                ></textarea>
              </div>
              <p className="text-xs text-gray-500 mt-1 ml-1">Press Enter to separate each requirement.</p>
            </div>

            <div className="flex justify-end gap-4 pt-4 border-t border-gray-100">
              <button
                type="button"
                onClick={() => navigate('/hr/manage-internships')}
                className="px-6 py-2.5 rounded-lg border border-gray-300 text-gray-700 font-medium hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className={`px-6 py-2.5 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700 transition-colors shadow-sm flex items-center ${loading ? 'opacity-70 cursor-not-allowed' : ''}`}
              >
                {loading ? 'Saving...' : (isEditMode ? 'Update Internship' : 'Publish Internship')}
              </button>
            </div>
          </form>
        </div>
      </div>
    </HRLayout>
  );
};

export default CreateInternship;
