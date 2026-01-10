import React from 'react';
import Card from '../../shared/Card';

const UpcomingDeadlines = () => {
  const deadlines = [
    {
      title: "Google Application",
      description: "Software Engineering Intern",
      daysLeft: "3 days left",
      date: "May 15",
      urgency: "high",
      bgColor: "bg-red-50",
      textColor: "text-red-600"
    },
    {
      title: "Microsoft Application",
      description: "Data Science Intern",
      daysLeft: "1 week left",
      date: "April 30",
      urgency: "medium",
      bgColor: "bg-yellow-50",
      textColor: "text-yellow-600"
    },
    {
      title: "Amazon Interview",
      description: "Technical Round",
      daysLeft: "Tomorrow",
      date: "2:00 PM",
      urgency: "high",
      bgColor: "bg-blue-50",
      textColor: "text-blue-600"
    }
  ];

  return (
    <Card>
      <div className="p-6 border-b">
        <h3 className="text-lg font-semibold">Upcoming Deadlines</h3>
      </div>
      <div className="p-6">
        <div className="space-y-4">
          {deadlines.map((deadline, index) => (
            <div key={index} className={`flex items-center justify-between p-3 ${deadline.bgColor} rounded-lg`}>
              <div>
                <p className="font-medium text-sm">{deadline.title}</p>
                <p className="text-xs text-gray-500">{deadline.description}</p>
              </div>
              <div className="text-right">
                <p className={`text-sm font-semibold ${deadline.textColor}`}>{deadline.daysLeft}</p>
                <p className="text-xs text-gray-500">{deadline.date}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
};

export default UpcomingDeadlines;