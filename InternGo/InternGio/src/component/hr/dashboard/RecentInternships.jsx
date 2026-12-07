import React from 'react';
import { FaEye, FaEdit } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

const RecentInternships = ({ internships = [] }) => {
  const navigate = useNavigate();

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-bold text-gray-800 text-lg">Recent Job Postings</h3>
        <button
          onClick={() => navigate('/hr/manage-internships')}
          className="text-sm text-blue-600 hover:underline font-medium"
        >
          Manage All
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="text-gray-400 text-sm border-b">
              <th className="pb-3 font-medium">Job Title</th>
              <th className="pb-3 font-medium">Department</th>
              <th className="pb-3 font-medium">Posted Date</th>
              <th className="pb-3 font-medium">Status</th>
              <th className="pb-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {internships.length === 0 ? (
              <tr><td colSpan="5" className="py-6 text-center text-gray-500">No job postings found.</td></tr>
            ) : (
              internships.map((job) => {
                const isActive = job.isActive !== false && job.is_active !== false;
                return (
                  <tr key={job.id} className="hover:bg-gray-50">
                    <td className="py-4 font-medium text-gray-800">{job.title}</td>
                    <td className="py-4 text-gray-500 text-sm">{job.department || 'General'}</td>
                    <td className="py-4 text-gray-500 text-sm">
                      {new Date(job.posted_at || job.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-4">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                        {isActive ? 'Active' : 'Closed'}
                      </span>
                    </td>
                    <td className="py-4 text-right">
                      <button
                        onClick={() => navigate(`/hr/applications?internshipId=${job.id}`)}
                        className="text-gray-400 hover:text-blue-600 mx-2"
                        title="View applicants"
                      >
                        <FaEye />
                      </button>
                      <button
                        onClick={() => navigate(`/hr/edit-internship/${job.id}`)}
                        className="text-gray-400 hover:text-blue-600"
                        title="Edit internship"
                      >
                        <FaEdit />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default RecentInternships;
