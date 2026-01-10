import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../supabaseClient';
import HRLayout from '../../component/hr/layout/HRLayout';
import { FaBriefcase, FaMapMarkerAlt, FaMoneyBillWave, FaClock, FaCalendarAlt, FaBuilding, FaList, FaSpinner } from 'react-icons/fa';

const CreateInternship = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [fetchingProfile, setFetchingProfile] = useState(true); // Loading state for profile fetch
  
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
  });

  // 1. Fetch Company Name on Load
  useEffect(() => {
    const fetchCompanyProfile = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const { data, error } = await supabase
          .from('company_profiles')
          .select('name')
          .eq('hr_id', user.id)
          .single();

        if (data) {
          setFormData(prev => ({ ...prev, company_name: data.name }));
        } else {
          // If no profile found, maybe redirect to profile creation or set default
          setFormData(prev => ({ ...prev, company_name: "My Company (Please update profile)" }));
        }
      } catch (error) {
        console.error("Error fetching profile:", error);
      } finally {
        setFetchingProfile(false);
      }
    };

    fetchCompanyProfile();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("You must be logged in.");

      const requirementsArray = formData.requirements
        .split('\n')
        .map(req => req.trim())
        .filter(req => req.length > 0);

      const payload = {
        hr_id: user.id,
        title: formData.title,
        company_name: formData.company_name, // Uses the auto-filled value
        department: formData.department,
        location: formData.location,
        type: formData.type,
        salary: formData.salary,
        duration: formData.duration,
        deadline: formData.deadline,
        description: formData.description,
        requirements: requirementsArray,
        is_active: true,
        posted_at: new Date().toISOString()
      };

      const { error } = await supabase
        .from('internships')
        .insert([payload]);

      if (error) throw error;

      alert("Internship posted successfully!");
      navigate('/hr/manage-internships');

    } catch (error) {
      console.error("Error posting internship:", error);
      alert("Failed to post internship: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  if (fetchingProfile) {
    return (
      <HRLayout pageTitle="Post New Internship">
        <div className="flex justify-center items-center h-64">
          <FaSpinner className="animate-spin text-4xl text-blue-600" />
        </div>
      </HRLayout>
    );
  }

  return (
    <HRLayout pageTitle="Post New Internship">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 md:p-8">
          <div className="mb-8 border-b pb-4">
            <h2 className="text-xl font-bold text-gray-800">Job Details</h2>
            <p className="text-gray-500 text-sm">Fill in the information to post a new opportunity.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* ROW 1: Title & Company */}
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
              
              {/* COMPANY NAME FIELD (READ ONLY) */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Company Name</label>
                <div className="relative">
                  <FaBuilding className="absolute left-3 top-3.5 text-gray-500" />
                  <input
                    required
                    readOnly
                    type="text"
                    name="company_name"
                    value={formData.company_name}
                    className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg bg-gray-100 text-gray-600 cursor-not-allowed focus:outline-none"
                    title="Company name is managed in your Company Profile"
                  />
                </div>
                <p className="text-xs text-gray-400 mt-1 ml-1">
                  Auto-filled from <span className="underline cursor-pointer hover:text-blue-600" onClick={() => navigate('/hr/company-profile')}>Company Profile</span>
                </p>
              </div>
            </div>

            {/* ROW 2: Department & Type */}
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

            {/* ROW 3: Location & Salary */}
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

            {/* ROW 4: Duration & Deadline */}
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
                    placeholder="e.g. 3 Months / Summer 2024"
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

            {/* ROW 5: Description */}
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

            {/* ROW 6: Requirements */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Requirements (One per line)</label>
              <div className="relative">
                <FaList className="absolute left-3 top-4 text-gray-400" />
                <textarea
                  name="requirements"
                  rows="4"
                  value={formData.requirements}
                  onChange={handleChange}
                  placeholder="ReactJS knowledge&#10;Good communication skills&#10;Team player"
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none resize-y font-mono text-sm"
                ></textarea>
              </div>
              <p className="text-xs text-gray-500 mt-1 ml-1">Press Enter to separate each requirement.</p>
            </div>

            {/* Form Actions */}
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
                {loading ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2"></span>
                    Publishing...
                  </>
                ) : (
                  'Publish Internship'
                )}
              </button>
            </div>

          </form>
        </div>
      </div>
    </HRLayout>
  );
};

export default CreateInternship;