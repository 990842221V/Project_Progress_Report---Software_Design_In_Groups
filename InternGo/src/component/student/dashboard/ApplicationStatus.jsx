import React from 'react';
import { FaBuilding } from 'react-icons/fa';
import StatusBadge from '../../shared/StatusBadge';
import Button from '../../shared/Button';
import Card from '../../shared/Card';
import { useNavigate } from 'react-router-dom';

const ApplicationStatus = ({ applications = [] }) => {
  const navigate = useNavigate();

  return (
    <Card>
      <div className="p-6 border-b">
        <h3 className="text-lg font-semibold">Application Status</h3>
      </div>
      <div className="p-6">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left text-sm text-gray-500 border-b">
                <th className="pb-3">Company</th>
                <th className="pb-3">Position</th>
                <th className="pb-3">Applied Date</th>
                <th className="pb-3">Status</th>
                <th className="pb-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {applications.length === 0 ? (
                <tr>
                  <td colSpan="5" className="py-4 text-center text-gray-500">No recent applications.</td>
                </tr>
              ) : (
                applications.map((app) => (
                  <tr key={app.id} className="border-b hover:bg-gray-50">
                    <td className="py-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center text-gray-500">
                           {app.internships?.company_name ? (
                             <span className="font-bold">{app.internships.company_name.charAt(0)}</span>
                           ) : (
                             <FaBuilding />
                           )}
                        </div>
                        <span className="font-medium">{app.internships?.company_name || "Unknown"}</span>
                      </div>
                    </td>
                    <td className="py-4">{app.internships?.title}</td>
                    <td className="py-4">{new Date(app.applied_at).toLocaleDateString()}</td>
                    <td className="py-4">
                      <StatusBadge status={app.status?.toLowerCase() || 'pending'} />
                    </td>
                    <td className="py-4">
                      <Button variant="outline" size="small" onClick={() => navigate('/student/applications')}>
                        View Details
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </Card>
  );
};

export default ApplicationStatus;