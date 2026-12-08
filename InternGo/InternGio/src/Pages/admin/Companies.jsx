import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminLayout from '../../component/admin/layout/AdminLayout';
import Card from '../../component/shared/Card';
import {
  FaBuilding, FaSearch, FaMapMarkerAlt, FaBriefcase,
  FaSpinner, FaEye, FaEnvelope, FaUserTie
} from 'react-icons/fa';

const Companies = () => {
  const navigate = useNavigate();
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchCompanies();
  }, []);

  const fetchCompanies = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const res = await fetch('https://interngo-backend-70jc.onrender.com/api/admin/companies', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setCompanies(await res.json());
      }
    } catch (error) {
      console.error('Error fetching companies:', error);
    } finally {
      setLoading(false);
    }
  };

  const filtered = companies.filter((c) => {
    const q = searchTerm.toLowerCase();
    return (
      !q ||
      c.companyProfile?.name?.toLowerCase().includes(q) ||
      c.companyProfile?.industry?.toLowerCase().includes(q) ||
      c.companyProfile?.location?.toLowerCase().includes(q) ||
      c.fullName?.toLowerCase().includes(q) ||
      c.email?.toLowerCase().includes(q)
    );
  });

  return (
    <AdminLayout
      pageTitle="Registered Companies"
      pageSubtitle="Inspect details of companies registered on InternGo"
    >
      <Card className="mb-6">
        <div className="relative">
          <FaSearch className="absolute left-3 top-3.5 text-gray-400" />
          <input
            type="text"
            placeholder="Search by company name, industry, location, or HR email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>
      </Card>

      {loading ? (
        <div className="py-12 text-center text-gray-500">
          <FaSpinner className="animate-spin inline mr-2" /> Loading companies...
        </div>
      ) : filtered.length === 0 ? (
        <Card className="text-center py-12 text-gray-500">
          No registered companies found.
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((company) => {
            const cp = company.companyProfile || {};
            const companyName = cp.name || `${company.fullName}'s Company`;
            const jobs = company.postedInternships || [];
            const activeJobs = jobs.filter(j => j.isActive !== false).length;
            const acceptedInterns = jobs.reduce(
              (sum, j) => sum + (j.applications || []).filter(a => a.status === 'Accepted').length,
              0
            );

            return (
              <Card key={company.id} className="flex flex-col justify-between border border-gray-100 hover:shadow-md transition-shadow">
                <div>
                  <div className="flex items-start gap-4 mb-4">
                    <div className="w-14 h-14 rounded-xl bg-green-50 border border-green-100 flex items-center justify-center overflow-hidden flex-shrink-0">
                      {cp.logo_url ? (
                        <img src={cp.logo_url} alt={companyName} className="w-full h-full object-cover" />
                      ) : (
                        <FaBuilding className="text-green-600 text-2xl" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-bold text-gray-800 text-lg truncate">{companyName}</h3>
                      <p className="text-xs text-purple-600 font-medium">{cp.industry || 'Industry not specified'}</p>
                      {cp.location && (
                        <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                          <FaMapMarkerAlt /> {cp.location}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-1.5 text-xs text-gray-600 bg-gray-50 rounded-lg p-3 mb-4">
                    <p className="flex items-center gap-2">
                      <FaUserTie className="text-gray-400" /> HR Contact: <strong>{company.fullName}</strong>
                    </p>
                    <p className="flex items-center gap-2 truncate">
                      <FaEnvelope className="text-gray-400" /> {cp.email || company.email}
                    </p>
                    <p className="flex items-center gap-2">
                      <FaBriefcase className="text-gray-400" /> {activeJobs} active / {jobs.length} total internships • {acceptedInterns} accepted interns
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => navigate(`/admin/companies/${company.id}`)}
                  className="w-full py-2.5 px-4 bg-purple-600 text-white rounded-lg hover:bg-purple-700 text-sm font-medium flex items-center justify-center gap-2"
                >
                  <FaEye /> View Company Details
                </button>
              </Card>
            );
          })}
        </div>
      )}
    </AdminLayout>
  );
};

export default Companies;
