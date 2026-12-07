import React from 'react';
import { FaBriefcase, FaUsers, FaCalendarCheck, FaChartLine } from 'react-icons/fa';

const StatsCards = ({ stats }) => {
  const cards = [
    { label: 'Active Jobs', value: stats.activeJobs, icon: <FaBriefcase />, color: 'bg-blue-500' },
    { label: 'Total Applications', value: stats.totalApplications, icon: <FaUsers />, color: 'bg-green-500' },
    { label: 'Interviews', value: stats.interviewsScheduled, icon: <FaCalendarCheck />, color: 'bg-purple-500' },
    { label: 'Views (Week)', value: stats.newThisWeek, icon: <FaChartLine />, color: 'bg-orange-500' },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {cards.map((card, index) => (
        <div key={index} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center">
          <div className={`${card.color} p-4 rounded-lg text-white text-xl mr-4`}>
            {card.icon}
          </div>
          <div>
            <p className="text-gray-500 text-sm">{card.label}</p>
            <h3 className="text-2xl font-bold text-gray-800">{card.value}</h3>
          </div>
        </div>
      ))}
    </div>
  );
};

export default StatsCards;