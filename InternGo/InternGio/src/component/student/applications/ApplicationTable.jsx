import React, { useState } from 'react';
import { FaBriefcase, FaEye, FaTrashAlt } from 'react-icons/fa';
import StatusBadge from '../../shared/StatusBadge';
import Button from '../../shared/Button';
import Card from '../../shared/Card';
import { useNavigate } from 'react-router-dom';

const ApplicationTable = ({ applications = [], loading, onViewApplication, onWithdraw, selectedAppId }) => {
  const [activeTab, setActiveTab] = useState('all');
  const navigate = useNavigate();

  const tabs = [
    { id: 'all', label: 'All Applications' },
    { id: 'pending', label: 'Pending / Screening' },
    { id: 'interview', label: 'Interview' },
    { id: 'approved', label: 'Accepted' },
    { id: 'rejected', label: 'Archived' }
  ];

  const filteredApplications = activeTab === 'all'
    ? applications
    : applications.filter(app => {
        const status = app.status?.toLowerCase() || '';
        if (activeTab === 'pending') return status === 'pending' || status === 'screening' || status === 'review';
        if (activeTab === 'interview') return status === 'interview';
        if (activeTab === 'approved') return status === 'accepted' || status === 'approved';
        if (activeTab === 'rejected') return status === 'rejected';
        return true;
      });

  const getNextStep = (status) => {
    const s = status?.toLowerCase() || '';
    if (s === 'pending') return 'Awaiting Review';
    if (s === 'screening' || s === 'review') return 'Under HR Screening';
    if (s === 'interview') return 'Prepare for Interview';
    if (s === 'accepted' || s === 'approved') return 'Check Messages / Offer';
    if (s === 'rejected') return 'Closed';
    return 'Processing';
  };

  if (loading) {
    return (
      <Card>
        <div className="p-8 text-center text-gray-500">Loading your applications...</div>
      </Card>
    );
  }

  return (
    <Card>
      <div className="border-b border-gray-200 mb-4">
        <nav className="flex space-x-8 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`pb-4 px-1 whitespace-nowrap ${
                activeTab === tab.id
                  ? 'tab-active border-primary text-primary'
                  : 'text-gray-500 hover:text-gray-700 border-transparent hover:border-gray-300'
              } border-b-2 transition-colors`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-gray-50">
              <th className="py-4 px-6 text-left text-sm font-semibold text-gray-700">Company</th>
              <th className="py-4 px-6 text-left text-sm font-semibold text-gray-700">Position</th>
              <th className="py-4 px-6 text-left text-sm font-semibold text-gray-700">Date</th>
              <th className="py-4 px-6 text-left text-sm font-semibold text-gray-700">Status</th>
              <th className="py-4 px-6 text-left text-sm font-semibold text-gray-700">Next Step</th>
              <th className="py-4 px-6 text-left text-sm font-semibold text-gray-700">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {filteredApplications.length === 0 ? (
              <tr>
                <td colSpan="6" className="py-8 text-center text-gray-500">
                  No applications found.
                </td>
              </tr>
            ) : (
              filteredApplications.map((app) => {
                const job = app.internship || app.internships || {};
                const companyName = job.companyName || job.company_name || 'Unknown';
                return (
                  <tr
                    key={app.id}
                    className={`hover:bg-gray-50 transition-colors ${
                      selectedAppId === app.id ? 'bg-blue-50 border-l-4 border-blue-500' : ''
                    }`}
                  >
                    <td className="py-4 px-6">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-500 flex items-center justify-center flex-shrink-0">
                          {companyName !== 'Unknown' ? (
                            <span className="font-bold text-lg">{companyName.charAt(0).toUpperCase()}</span>
                          ) : (
                            <FaBriefcase />
                          )}
                        </div>
                        <div>
                          <p className="font-medium text-gray-800">{companyName}</p>
                          <p className="text-sm text-gray-500">{job.location || 'Remote'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <p className="font-medium text-gray-800">{job.title || 'Unknown Role'}</p>
                      <p className="text-sm text-gray-500">{job.type || ''}</p>
                    </td>
                    <td className="py-4 px-6 text-sm text-gray-600">
                      {new Date(app.applied_at || app.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-4 px-6">
                      <StatusBadge status={app.status} />
                    </td>
                    <td className="py-4 px-6">
                      <p className="text-sm text-gray-700">{getNextStep(app.status)}</p>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex space-x-2">
                        <Button
                          variant={selectedAppId === app.id ? 'primary' : 'outline'}
                          size="small"
                          onClick={() => onViewApplication(app)}
                          icon={<FaEye />}
                          title="View Timeline"
                        >
                          Track
                        </Button>

                        <Button
                          variant="ghost"
                          size="small"
                          onClick={() => navigate('/student/feedback', { state: { applicationId: app.id } })}
                        >
                          Feedback
                        </Button>

                        {app.status?.toLowerCase() === 'pending' && onWithdraw && (
                          <Button
                            variant="danger"
                            size="small"
                            onClick={() => onWithdraw(app.id)}
                            title="Withdraw application"
                          >
                            <FaTrashAlt />
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </Card>
  );
};

export default ApplicationTable;
