import React from 'react';

const RecentApplications = ({ applications }) => {
  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
      <h3 className="font-bold text-gray-800 mb-4 text-lg">Recent Applications</h3>
      <div className="space-y-4">
        {applications.length === 0 ? (
          <p className="text-gray-500 text-center py-4">No new applications.</p>
        ) : (
          applications.map((app) => (
            <div key={app.id} className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg transition-colors cursor-pointer">
              <div className="flex items-center gap-3">
                <img 
                  src={app.student?.avatar_url || `https://ui-avatars.com/api/?name=${app.student?.full_name}&background=random`} 
                  alt="avatar" 
                  className="w-10 h-10 rounded-full object-cover"
                />
                <div>
                  <h4 className="font-bold text-sm text-gray-800">{app.student?.full_name || "Unknown"}</h4>
                  <p className="text-xs text-gray-500">{app.internship?.title}</p>
                </div>
              </div>
              <span className="text-xs text-gray-400">{new Date(app.applied_at).toLocaleDateString()}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default RecentApplications;