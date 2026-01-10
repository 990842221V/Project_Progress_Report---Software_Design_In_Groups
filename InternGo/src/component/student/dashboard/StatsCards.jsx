import React from 'react';
import { FaFileAlt, FaCalendarAlt, FaFolder, FaEnvelope, FaArrowUp } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import Card from '../../shared/Card';

const StatsCards = ({ statsData }) => {
  const navigate = useNavigate();

  // Default values if data hasn't loaded
  const data = statsData || { applied: 0, interviews: 0, documents: 0, unread: 0 };

  const stats = [
    {
      title: "Total Applications",
      value: data.applied.toString(),
      icon: <FaFileAlt className="text-primary text-xl" />,
      change: "Track status",
      changeType: "link",
      bgColor: "bg-blue-100",
      onClick: () => navigate('/student/applications')
    },
    {
      title: "Interviews Scheduled",
      value: data.interviews.toString(),
      icon: <FaCalendarAlt className="text-success text-xl" />,
      change: "Check schedule",
      changeType: "info",
      bgColor: "bg-green-100"
    },
    {
      title: "Documents Uploaded",
      value: data.documents.toString(),
      icon: <FaFolder className="text-purple-600 text-xl" />,
      change: "Manage files",
      changeType: "link",
      bgColor: "bg-purple-100",
      onClick: () => navigate('/student/documents')
    },
    {
      title: "Unread Messages",
      value: data.unread.toString(),
      icon: <FaEnvelope className="text-warning text-xl" />,
      change: "View messages",
      changeType: "link",
      bgColor: "bg-yellow-100",
      onClick: () => navigate('/student/messages')
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {stats.map((stat, index) => (
        <Card key={index} hover className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">{stat.title}</p>
              <p className="text-3xl font-bold mt-2">{stat.value}</p>
            </div>
            <div className={`w-12 h-12 ${stat.bgColor} rounded-lg flex items-center justify-center`}>
              {stat.icon}
            </div>
          </div>
          <div className="mt-4">
            {stat.changeType === "link" ? (
              <button 
                onClick={stat.onClick}
                className="text-xs text-primary font-medium hover:underline"
              >
                {stat.change}
              </button>
            ) : (
              <span className="text-xs text-gray-600">{stat.change}</span>
            )}
          </div>
        </Card>
      ))}
    </div>
  );
};

export default StatsCards;