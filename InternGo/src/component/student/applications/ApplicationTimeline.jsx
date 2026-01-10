import React from 'react';
import { FaCheck, FaClock, FaQuestion, FaVideo, FaCalendarAlt, FaFileAlt } from 'react-icons/fa';
import Button from '../../shared/Button';
import Card from '../../shared/Card';

const ApplicationTimeline = () => {
  const timelineSteps = [
    { stage: "Applied", date: "Mar 15", completed: true, icon: <FaCheck className="text-green-600" /> },
    { stage: "Screened", date: "Mar 22", completed: true, icon: <FaCheck className="text-green-600" /> },
    { stage: "Interview", date: "Apr 10", completed: false, icon: <FaClock className="text-yellow-600" /> },
    { stage: "Decision", date: "Pending", completed: false, icon: <FaQuestion className="text-gray-400" /> }
  ];

  return (
    <Card>
      <h3 className="text-xl font-semibold mb-6">Application Timeline</h3>
      <div className="relative">
        {/* Timeline */}
        <div className="flex items-center justify-between mb-8">
          {timelineSteps.map((step, index) => (
            <React.Fragment key={step.stage}>
              <div className="flex flex-col items-center">
                <div className={`w-12 h-12 rounded-full ${step.completed ? 'bg-green-100' : 'bg-gray-100'} flex items-center justify-center mb-2`}>
                  {step.icon}
                </div>
                <span className="text-sm font-medium">{step.stage}</span>
                <span className="text-xs text-gray-500">{step.date}</span>
              </div>
              {index < timelineSteps.length - 1 && (
                <div className={`h-1 flex-1 ${step.completed ? 'bg-green-500' : 'bg-gray-200'}`}></div>
              )}
            </React.Fragment>
          ))}
        </div>
        
        {/* Current Status */}
        <div className="bg-blue-50 rounded-lg p-6">
          <h4 className="font-semibold text-blue-800 mb-2">Current Status: Technical Interview Scheduled</h4>
          <p className="text-blue-700 mb-4">Your technical interview with Amazon is scheduled for April 10, 2024 at 2:00 PM PST.</p>
          <div className="flex flex-wrap gap-4">
            <Button icon={<FaVideo />}>
              Join Interview
            </Button>
            <Button variant="outline" icon={<FaCalendarAlt />}>
              Reschedule
            </Button>
            <Button variant="ghost" icon={<FaFileAlt />}>
              Preparation Materials
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
};

export default ApplicationTimeline;