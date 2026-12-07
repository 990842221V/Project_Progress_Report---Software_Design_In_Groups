import React from 'react';
import { FaFileAlt, FaClock, FaCheckCircle, FaTimesCircle } from 'react-icons/fa';
import Card from '../../shared/Card';

const ApplicationStats = ({ applications = [] }) => {
  
  // Helper function to safely normalize status to lowercase
  const getStatus = (app) => (app.status ? app.status.toLowerCase() : '');

  // 1. Calculate Real Numbers (Case-Insensitive)
  const total = applications.length;

  const underReview = applications.filter(app => {
    const s = getStatus(app);
    // Checks for 'pending', 'review', 'interview', etc.
    return ['pending', 'review', 'reviewing', 'interview', 'shortlisted'].includes(s);
  }).length;

  const approved = applications.filter(app => {
    const s = getStatus(app);
    return ['accepted', 'approved', 'hired', 'offer'].includes(s);
  }).length;

  const rejected = applications.filter(app => {
    const s = getStatus(app);
    return ['rejected', 'declined'].includes(s);
  }).length;

  const stats = [
    {
      title: "Total Applications",
      value: total,
      icon: <FaFileAlt className="text-primary text-xl" />,
      bgColor: "bg-blue-100"
    },
    {
      title: "Under Review",
      value: underReview,
      icon: <FaClock className="text-warning text-xl" />,
      bgColor: "bg-yellow-100"
    },
    {
      title: "Approved",
      value: approved,
      icon: <FaCheckCircle className="text-success text-xl" />,
      bgColor: "bg-green-100"
    },
    {
      title: "Rejected",
      value: rejected,
      icon: <FaTimesCircle className="text-danger text-xl" />,
      bgColor: "bg-red-100"
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
      {stats.map((stat, index) => (
        <Card key={index} className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">{stat.title}</p>
              <p className="text-3xl font-bold mt-2">{stat.value}</p>
            </div>
            <div className={`w-12 h-12 ${stat.bgColor} rounded-lg flex items-center justify-center`}>
              {stat.icon}
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
};

export default ApplicationStats;