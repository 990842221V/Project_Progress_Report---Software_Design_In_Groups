import React from 'react';
import Card from '../../shared/Card';
import { FaPaperPlane, FaUserClock, FaCalendarCheck, FaCheckCircle } from 'react-icons/fa';

const StatsCards = ({ stats }) => {
  // Fallback if stats are loading or undefined
  const data = stats || { totalApplications: 0, pending: 0, interviews: 0, accepted: 0 };

  const cards = [
    { 
      label: 'Applications Submitted', 
      value: data.totalApplications, 
      icon: <FaPaperPlane />, 
      color: 'bg-blue-100 text-blue-600' 
    },
    { 
      label: 'In Review / Pending', 
      value: data.pending, 
      icon: <FaUserClock />, 
      color: 'bg-yellow-100 text-yellow-600' 
    },
    { 
      label: 'Interviews Scheduled', 
      value: data.interviews, 
      icon: <FaCalendarCheck />, 
      color: 'bg-purple-100 text-purple-600' 
    },
    { 
      label: 'Accepted', 
      value: data.accepted, 
      icon: <FaCheckCircle />, 
      color: 'bg-green-100 text-green-600' 
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card, index) => (
        <Card key={index} className="flex items-center p-4 hover:shadow-md transition-shadow">
          <div className={`p-4 rounded-full ${card.color} mr-4 text-xl`}>
            {card.icon}
          </div>
          <div>
            <p className="text-gray-500 text-sm font-medium">{card.label}</p>
            <h3 className="text-2xl font-bold text-gray-800">{card.value}</h3>
          </div>
        </Card>
      ))}
    </div>
  );
};

export default StatsCards;