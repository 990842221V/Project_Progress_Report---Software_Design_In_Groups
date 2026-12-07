import React from 'react';
import { FaTimes, FaBookmark } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import Card from '../../shared/Card';

const SavedInternships = ({ savedJobs = [], onRemove }) => {
  const navigate = useNavigate();

  return (
    <Card className="mb-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
          <FaBookmark className="text-primary text-sm" /> Saved Internships
        </h3>
        <span className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full font-medium">
          {savedJobs.length}
        </span>
      </div>

      {savedJobs.length === 0 ? (
        <div className="text-center py-6 text-gray-500 text-sm">
          Bookmark internships while browsing to save them here.
        </div>
      ) : (
        <div className="space-y-3">
          {savedJobs.map((item) => {
            const job = item.internship || item;
            return (
              <div key={job.id} className="p-4 border border-gray-200 rounded-lg hover:border-blue-300 transition-colors">
                <div className="flex items-center justify-between mb-1">
                  <h4
                    onClick={() => navigate(`/student/internships/${job.id}`)}
                    className="font-medium text-gray-800 hover:text-primary cursor-pointer"
                  >
                    {job.title}
                  </h4>
                  {onRemove && (
                    <button
                      onClick={() => onRemove(job.id)}
                      className="text-gray-400 hover:text-red-500"
                      title="Remove from saved"
                    >
                      <FaTimes />
                    </button>
                  )}
                </div>
                <p className="text-sm text-gray-600 mb-2">
                  {job.companyName} • {job.location}
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-500">
                    {job.deadline ? `Apply by: ${new Date(job.deadline).toLocaleDateString()}` : 'Open'}
                  </span>
                  <button
                    onClick={() => navigate(`/student/internships/${job.id}`)}
                    className="text-sm text-primary font-medium hover:underline"
                  >
                    View & Apply
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
};

export default SavedInternships;
