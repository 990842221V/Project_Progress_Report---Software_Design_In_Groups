import React from 'react';
import { useNavigate } from 'react-router-dom';

const RecentApplications = ({ applications = [] }) => {
  const navigate = useNavigate();

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-bold text-gray-800 text-lg">Recent Applications</h3>
        <button
          onClick={() => navigate('/hr/applications')}
          className="text-sm text-blue-600 hover:underline font-medium"
        >
          View All
        </button>
      </div>
      <div className="space-y-3">
        {applications.length === 0 ? (
          <p className="text-gray-500 text-center py-4">No applications yet.</p>
        ) : (
          applications.map((app) => {
            const studentName = app.student?.full_name || app.student?.fullName || 'Unknown';
            const avatar = app.student?.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(studentName)}&background=random`;
            return (
              <div
                key={app.id}
                onClick={() => navigate('/hr/applications')}
                className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={avatar}
                    alt={studentName}
                    className="w-10 h-10 rounded-full object-cover"
                  />
                  <div>
                    <h4 className="font-bold text-sm text-gray-800">{studentName}</h4>
                    <p className="text-xs text-gray-500">{app.internship?.title}</p>
                  </div>
                </div>
                <span className="text-xs text-gray-400">
                  {new Date(app.applied_at || app.createdAt).toLocaleDateString()}
                </span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default RecentApplications;
