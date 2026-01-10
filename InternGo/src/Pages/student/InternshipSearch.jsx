import React, { useState, useEffect } from 'react';
import StudentLayout from '../../component/student/layout/StudentLayout';
import { FaSearch, FaMapMarkerAlt, FaClock, FaDollarSign, FaBriefcase, FaRegBookmark } from 'react-icons/fa';
import Button from '../../component/shared/Button';
import Card from '../../component/shared/Card';
import { supabase } from '../../supabaseClient';
import { useNavigate } from 'react-router-dom';

const Internships = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("All"); // All, Remote, On-site, Hybrid
  const navigate = useNavigate();

  // 1. Fetch Jobs from Database
  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      // Select all columns from internships table, ordered by newest first
      const { data, error } = await supabase
        .from('internships')
        .select('*')
        .order('posted_at', { ascending: false });

      if (error) throw error;
      setJobs(data);
    } catch (error) {
      console.error("Error fetching jobs:", error.message);
    } finally {
      setLoading(false);
    }
  };

  // 2. Filter Logic
  const filteredJobs = jobs.filter(job => {
    const matchesSearch = job.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          job.company_name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === "All" || job.type === filterType;
    return matchesSearch && matchesType;
  });

  return (
    <StudentLayout 
      pageTitle="Find Internships" 
      pageSubtitle="Browse and apply for the best opportunities"
    >
      {/* Search & Filter Section */}
      <div className="mb-8">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search Bar */}
          <div className="relative flex-1">
            <FaSearch className="absolute left-4 top-3.5 text-gray-400" />
            <input 
              type="text" 
              placeholder="Search by job title or company..." 
              className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary shadow-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* Filter Dropdown */}
          <select 
            className="px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary shadow-sm bg-white"
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
          >
            <option value="All">All Types</option>
            <option value="Remote">Remote</option>
            <option value="On-site">On-site</option>
            <option value="Hybrid">Hybrid</option>
          </select>
        </div>
      </div>

      {/* Jobs Grid */}
      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      ) : filteredJobs.length === 0 ? (
        <div className="text-center py-20 bg-gray-50 rounded-2xl border border-dashed border-gray-300">
          <h3 className="text-xl font-medium text-gray-600">No internships found</h3>
          <p className="text-gray-500 mt-2">Try adjusting your search filters</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
          {filteredJobs.map((job) => (
            <Card key={job.id} className="hover:shadow-lg transition-shadow duration-300 border border-gray-100">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-4">
                  {/* Company Initial / Logo Placeholder */}
                  <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center font-bold text-xl">
                    {job.company_name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-gray-800">{job.title}</h3>
                    <p className="text-sm text-gray-600 font-medium">{job.company_name}</p>
                  </div>
                </div>
                <button className="text-gray-400 hover:text-primary transition-colors">
                  <FaRegBookmark size={20} />
                </button>
              </div>

              {/* Tags / Badges */}
              <div className="flex flex-wrap gap-2 mb-4">
                <span className="px-3 py-1 bg-green-50 text-green-700 text-xs font-medium rounded-full flex items-center gap-1">
                  <FaBriefcase size={10} /> {job.type}
                </span>
                <span className="px-3 py-1 bg-purple-50 text-purple-700 text-xs font-medium rounded-full flex items-center gap-1">
                  <FaDollarSign size={10} /> {job.salary}
                </span>
                <span className="px-3 py-1 bg-orange-50 text-orange-700 text-xs font-medium rounded-full flex items-center gap-1">
                  <FaClock size={10} /> {job.duration}
                </span>
              </div>

              <div className="flex items-center gap-2 text-sm text-gray-500 mb-6">
                <FaMapMarkerAlt />
                <span>{job.location}</span>
              </div>

              {/* Description Preview */}
              <p className="text-gray-600 text-sm mb-6 line-clamp-2">
                {job.description}
              </p>

              {/* Action Buttons - UPDATED TO WORK WITH ROUTER */}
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
                  onClick={() => navigate(`/student/internships/${job.id}`)}
                >
                  Apply Now
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </StudentLayout>
  );
};

export default Internships;