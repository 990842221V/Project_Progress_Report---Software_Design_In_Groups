import React from 'react';
import { FaEye, FaEdit } from 'react-icons/fa';

const RecentInternships = ({ internships }) => {
  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
      <h3 className="font-bold text-gray-800 mb-4 text-lg">Recent Job Postings</h3>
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
              <tr><td colSpan="5" className="py-4 text-center text-gray-500">No active jobs found.</td></tr>
            ) : (
              internships.map((job) => (
                <tr key={job.id} className="hover:bg-gray-50">
                  <td className="py-4 font-medium text-gray-800">{job.title}</td>
                  <td className="py-4 text-gray-500 text-sm">{job.department}</td>
                  <td className="py-4 text-gray-500 text-sm">{new Date(job.posted_at).toLocaleDateString()}</td>
                  <td className="py-4">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${job.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                      {job.is_active ? 'Active' : 'Closed'}
                    </span>
                  </td>
                  <td className="py-4 text-right">
                    <button className="text-gray-400 hover:text-blue-600 mx-2"><FaEye /></button>
                    <button className="text-gray-400 hover:text-blue-600"><FaEdit /></button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default RecentInternships;