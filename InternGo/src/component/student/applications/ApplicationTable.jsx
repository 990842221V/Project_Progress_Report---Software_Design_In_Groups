import React, { useState } from 'react';
import { FaBriefcase } from 'react-icons/fa'; 
import StatusBadge from '../../shared/StatusBadge';
import Button from '../../shared/Button';
import Card from '../../shared/Card';
import { useNavigate } from 'react-router-dom'; // 1. Import useNavigate

const ApplicationTable = ({ applications = [], loading }) => {
  const [activeTab, setActiveTab] = useState('all');
  const navigate = useNavigate(); // 2. Initialize hook

  const tabs = [
    { id: 'all', label: 'All Applications' },
    { id: 'pending', label: 'Pending' },
    { id: 'interview', label: 'Interview' },
    { id: 'approved', label: 'Approved' },
    { id: 'rejected', label: 'Archived' } 
  ];

  const handleAction = (action, id) => {
    // Keep this for the "Withdraw" button if needed
    alert(`Action: ${action} for application #${id}`);
  };

  const filteredApplications = activeTab === 'all' 
    ? applications 
    : applications.filter(app => {
        const status = app.status?.toLowerCase() || '';
        
        if (activeTab === 'pending') return status === 'pending' || status === 'review';
        if (activeTab === 'interview') return status === 'interview';
        if (activeTab === 'approved') return status === 'accepted' || status === 'approved';
        if (activeTab === 'rejected') return status === 'rejected';
        
        return true;
      });

  const getNextStep = (status) => {
    const s = status?.toLowerCase() || '';
    if (s === 'pending') return 'Awaiting Review';
    if (s === 'review') return 'Under Review';
    if (s === 'interview') return 'Prepare for Interview';
    if (s === 'accepted' || s === 'approved') return 'Check Email for Offer';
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
      <div className="border-b border-gray-200">
        <nav className="flex space-x-8 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`pb-4 px-1 whitespace-nowrap ${activeTab === tab.id ? 'tab-active border-primary text-primary' : 'text-gray-500 hover:text-gray-700 border-transparent hover:border-gray-300'} border-b-2 transition-colors`}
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
              filteredApplications.map((app) => (
                <tr key={app.id} className="hover:bg-gray-50">
                  <td className="py-4 px-6">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-500 flex items-center justify-center">
                        {app.internships?.company_name ? (
                           <span className="font-bold text-lg">{app.internships.company_name.charAt(0)}</span>
                        ) : (
                           <FaBriefcase />
                        )}
                      </div>
                      <div>
                        <p className="font-medium">{app.internships?.company_name || "Unknown"}</p>
                        <p className="text-sm text-gray-500">{app.internships?.location || "Remote"}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <p className="font-medium">{app.internships?.title}</p>
                    <p className="text-sm text-gray-500">{app.internships?.type}</p>
                  </td>
                  <td className="py-4 px-6">
                    <p>{new Date(app.applied_at).toLocaleDateString()}</p>
                  </td>
                  <td className="py-4 px-6">
                    <StatusBadge status={app.status?.toLowerCase() || 'pending'} />
                  </td>
                  <td className="py-4 px-6">
                    <p className="text-sm text-gray-700">{getNextStep(app.status)}</p>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex space-x-2">
                      
                      {/* 3. UPDATED BUTTON: Navigates to Feedback with State */}
                      <Button 
                        variant="primary" 
                        size="small"
                        onClick={() => navigate('/student/feedback', { state: { applicationId: app.id } })}
                      >
                        Feedback
                      </Button>

                      {['pending', 'review'].includes(app.status?.toLowerCase()) && (
                        <Button 
                          variant="outline" 
                          size="small"
                          onClick={() => handleAction('withdraw', app.id)}
                        >
                          Withdraw
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </Card>
  );
};

export default ApplicationTable;