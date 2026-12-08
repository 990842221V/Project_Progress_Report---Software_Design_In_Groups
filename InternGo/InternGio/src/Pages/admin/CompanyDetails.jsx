import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import AdminLayout from '../../component/admin/layout/AdminLayout';
import Card from '../../component/shared/Card';
import StatusBadge from '../../component/shared/StatusBadge';
import {
  FaArrowLeft, FaBuilding, FaMapMarkerAlt, FaGlobe, FaPhone,
  FaEnvelope, FaUserTie, FaBriefcase, FaSpinner, FaUsers
} from 'react-icons/fa';

const CompanyDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [company, setCompany] = useState(null);
  const [error, setError] = useState('');

  const fetchCompanyDetails = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const token = localStorage.getItem('token');
      const res = await fetch(`https://interngo-backend-70jc.onrender.com/api/admin/companies/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to load company details');
      setCompany(json);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchCompanyDetails();
  }, [fetchCompanyDetails]);

  if (loading) {
    return (
      <AdminLayout pageTitle="Company Details" pageSubtitle="Registered company profile and postings">
        <div className="flex justify-center items-center h-64">
          <FaSpinner className="animate-spin text-3xl text-purple-600" />
        </div>
      </AdminLayout>
    );
  }

  if (error || !company) {
    return (
      <AdminLayout pageTitle="Company Details" pageSubtitle="Registered company profile and postings">
        <Card className="p-8 text-center">
          <p className="text-red-600 font-medium mb-4">{error || 'Company not found'}</p>
          <button
            onClick={() => navigate('/admin/companies')}
            className="px-4 py-2 bg-purple-600 text-white rounded-lg text-sm"
          >
            Back to Registered Companies
          </button>
        </Card>
      </AdminLayout>
    );
  }

  const cp = company.companyProfile || {};
  const companyName = cp.name || `${company.fullName}'s Company`;
  const internships = company.postedInternships || [];
  const values = Array.isArray(cp.values) ? cp.values : [];
  const departments = Array.isArray(cp.departments) ? cp.departments : [];
  const benefits = Array.isArray(cp.benefits) ? cp.benefits : [];

  return (
    <AdminLayout pageTitle={companyName} pageSubtitle="Registered Company Details">
      <button
        onClick={() => navigate('/admin/companies')}
        className="flex items-center text-gray-600 hover:text-purple-700 mb-6 text-sm font-medium"
      >
        <FaArrowLeft className="mr-2" /> Back to Registered Companies
      </button>

      <Card className="mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-6 pb-6 border-b border-gray-100">
          <div className="w-24 h-24 rounded-2xl bg-green-50 border border-green-100 flex items-center justify-center overflow-hidden flex-shrink-0">
            {cp.logo_url ? (
              <img src={cp.logo_url} alt={companyName} className="w-full h-full object-cover" />
            ) : (
              <FaBuilding className="text-green-600 text-4xl" />
            )}
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-800">{companyName}</h2>
            <p className="text-purple-600 font-medium">{cp.industry || 'Industry not specified'}</p>
            <div className="flex flex-wrap gap-x-5 gap-y-1 mt-2 text-sm text-gray-600">
              <span className="flex items-center gap-1.5">
                <FaUserTie className="text-gray-400" /> HR Manager: <strong>{company.fullName}</strong> ({company.email})
              </span>
              <span className="text-xs text-gray-400">
                Registered: {new Date(company.createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 py-5 border-b border-gray-100 text-sm">
          <div className="flex items-center gap-3">
            <FaMapMarkerAlt className="text-gray-400" />
            <div>
              <p className="text-xs text-gray-400">Location</p>
              <p className="font-medium text-gray-800">{cp.location || 'N/A'}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <FaGlobe className="text-gray-400" />
            <div className="min-w-0">
              <p className="text-xs text-gray-400">Website</p>
              {cp.website ? (
                <a href={cp.website} target="_blank" rel="noreferrer" className="font-medium text-blue-600 hover:underline truncate block">
                  {cp.website}
                </a>
              ) : (
                <p className="font-medium text-gray-800">N/A</p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <FaPhone className="text-gray-400" />
            <div>
              <p className="text-xs text-gray-400">Phone</p>
              <p className="font-medium text-gray-800">{cp.phone || 'N/A'}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <FaEnvelope className="text-gray-400" />
            <div className="min-w-0">
              <p className="text-xs text-gray-400">Company Email</p>
              <p className="font-medium text-gray-800 truncate">{cp.email || company.email}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-5">
          <div>
            <h3 className="font-semibold text-gray-800 mb-2">Company Description</h3>
            <p className="text-sm text-gray-600 whitespace-pre-line">{cp.description || 'No description provided.'}</p>
          </div>
          <div>
            <h3 className="font-semibold text-gray-800 mb-2">Mission Statement</h3>
            <p className="text-sm text-gray-600 italic">{cp.mission || 'No mission statement provided.'}</p>
          </div>
        </div>
      </Card>

      {(values.length > 0 || departments.length > 0 || benefits.length > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <Card>
            <h3 className="font-semibold text-gray-800 mb-3">Core Values</h3>
            {values.length === 0 ? (
              <p className="text-xs text-gray-400">None listed</p>
            ) : (
              <ul className="space-y-2 text-sm text-gray-700">
                {values.map((v, i) => <li key={i} className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-purple-600" /> {v}</li>)}
              </ul>
            )}
          </Card>
          <Card>
            <h3 className="font-semibold text-gray-800 mb-3">Departments</h3>
            {departments.length === 0 ? (
              <p className="text-xs text-gray-400">None listed</p>
            ) : (
              <ul className="space-y-2 text-sm text-gray-700">
                {departments.map((d, i) => <li key={i} className="flex items-center gap-2"><FaUsers className="text-gray-400" /> {d}</li>)}
              </ul>
            )}
          </Card>
          <Card>
            <h3 className="font-semibold text-gray-800 mb-3">Benefits</h3>
            {benefits.length === 0 ? (
              <p className="text-xs text-gray-400">None listed</p>
            ) : (
              <ul className="space-y-2 text-sm text-gray-700">
                {benefits.map((b, i) => <li key={i} className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-green-500" /> {b}</li>)}
              </ul>
            )}
          </Card>
        </div>
      )}

      <Card>
        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
          <FaBriefcase className="text-purple-600" /> Posted Internships ({internships.length})
        </h3>
        {internships.length === 0 ? (
          <p className="text-sm text-gray-500">This company has not posted any internships yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 border-b text-xs uppercase text-gray-500">
                <tr>
                  <th className="py-3 px-4">Title</th>
                  <th className="py-3 px-4">Department</th>
                  <th className="py-3 px-4">Type & Location</th>
                  <th className="py-3 px-4">Applicants</th>
                  <th className="py-3 px-4">Accepted</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {internships.map((job) => {
                  const apps = job.applications || [];
                  const accepted = apps.filter(a => a.status === 'Accepted').length;
                  return (
                    <tr key={job.id} className="hover:bg-gray-50">
                      <td className="py-3 px-4 font-semibold text-gray-800">{job.title}</td>
                      <td className="py-3 px-4 text-gray-600">{job.department || 'General'}</td>
                      <td className="py-3 px-4 text-gray-600">{job.type || 'Internship'} • {job.location || 'Remote'}</td>
                      <td className="py-3 px-4 font-medium">{apps.length}</td>
                      <td className="py-3 px-4 font-medium text-green-700">{accepted}</td>
                      <td className="py-3 px-4">
                        <StatusBadge status={job.isActive !== false ? 'active' : 'closed'} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </AdminLayout>
  );
};

export default CompanyDetails;
