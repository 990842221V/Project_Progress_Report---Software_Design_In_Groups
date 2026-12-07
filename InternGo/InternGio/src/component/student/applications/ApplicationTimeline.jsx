import React from 'react';
import { FaCheck, FaClock, FaQuestion, FaVideo, FaFileAlt, FaInfoCircle } from 'react-icons/fa';
import Card from '../../shared/Card';

const ApplicationTimeline = ({ application }) => {
  if (!application) {
    return (
      <Card>
        <div className="text-center py-8 text-gray-500">
          <FaInfoCircle className="mx-auto text-3xl mb-3 text-gray-300" />
          <p>No active applications to track.</p>
        </div>
      </Card>
    );
  }

  const job = application.internship || application.internships || {};
  const companyName = job.companyName || job.company_name || 'Company';

  const getStepStatus = (currentStatus) => {
    const s = currentStatus ? currentStatus.toLowerCase() : '';
    if (['accepted', 'hired', 'approved', 'rejected', 'declined'].includes(s)) return 4;
    if (['interview', 'shortlisted'].includes(s)) return 3;
    if (['screening', 'review', 'reviewing', 'pending'].includes(s)) return 2;
    return 1;
  };

  const currentStep = getStepStatus(application.status);
  const isRejected = ['rejected', 'declined'].includes(application.status?.toLowerCase());

  const timelineSteps = [
    { id: 1, stage: 'Applied', icon: <FaFileAlt /> },
    { id: 2, stage: 'Screening', icon: <FaClock /> },
    { id: 3, stage: 'Interview', icon: <FaVideo /> },
    { id: 4, stage: 'Decision', icon: <FaQuestion /> }
  ];

  return (
    <Card>
      <h3 className="text-xl font-semibold mb-6">
        Timeline: {job.title || 'Internship'}
        <span className="text-sm font-normal text-gray-500 ml-2">
          at {companyName}
        </span>
      </h3>

      <div className="relative">
        <div className="flex items-center justify-between mb-8 px-4">
          {timelineSteps.map((step, index) => {
            const isCompleted = step.id < currentStep;
            const isActive = step.id === currentStep;

            let colorClass = 'bg-gray-100 text-gray-400';
            if (isCompleted) colorClass = 'bg-green-100 text-green-600';
            if (isActive) {
              if (step.id === 4 && isRejected) colorClass = 'bg-red-100 text-red-600';
              else if (step.id === 4 && !isRejected) colorClass = 'bg-green-100 text-green-600 border-2 border-green-500';
              else colorClass = 'bg-blue-100 text-blue-600 border-2 border-blue-500';
            }

            return (
              <React.Fragment key={step.id}>
                <div className="flex flex-col items-center relative z-10">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-2 transition-all ${colorClass}`}>
                    {isCompleted ? <FaCheck /> : step.icon}
                  </div>
                  <span className={`text-sm font-medium ${isActive ? 'text-blue-700' : 'text-gray-500'}`}>
                    {step.stage}
                  </span>
                </div>

                {index < timelineSteps.length - 1 && (
                  <div className={`h-1 flex-1 mx-2 ${isCompleted ? 'bg-green-500' : 'bg-gray-200'}`}></div>
                )}
              </React.Fragment>
            );
          })}
        </div>

        <div className={`rounded-lg p-6 ${isRejected ? 'bg-red-50' : currentStep === 4 ? 'bg-green-50' : 'bg-blue-50'}`}>
          <h4 className={`font-semibold mb-2 ${isRejected ? 'text-red-800' : currentStep === 4 ? 'text-green-800' : 'text-blue-800'}`}>
            Current Status: {application.status}
          </h4>
          <p className={`${isRejected ? 'text-red-700' : currentStep === 4 ? 'text-green-700' : 'text-blue-700'}`}>
            Applied on {new Date(application.applied_at || application.createdAt).toLocaleDateString()}.
            {currentStep === 2 && ' Your application is currently under review by the HR team.'}
            {currentStep === 3 && ' You have been shortlisted for an interview! Check your messages for details.'}
            {currentStep === 4 && isRejected && ' Unfortunately, the company has decided to move forward with other candidates.'}
            {currentStep === 4 && !isRejected && ' Congratulations! You have been accepted for this role.'}
          </p>
        </div>
      </div>
    </Card>
  );
};

export default ApplicationTimeline;
