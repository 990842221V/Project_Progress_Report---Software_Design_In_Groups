import React from 'react';
import { FaClock, FaDollarSign, FaGoogle, FaMicrosoft, FaAmazon } from 'react-icons/fa';
import Badge from '../../shared/Badge';
import Button from '../../shared/Button';
import Card from '../../shared/Card';

const InternshipCard = ({ internship, onApply }) => {
  const getIcon = (company) => {
    switch(company.toLowerCase()) {
      case 'google': return <FaGoogle className="text-2xl text-red-500" />;
      case 'microsoft': return <FaMicrosoft className="text-2xl text-blue-500" />;
      case 'amazon': return <FaAmazon className="text-2xl text-orange-500" />;
      default: return <FaGoogle className="text-2xl text-gray-500" />;
    }
  };

  const getBgColor = (company) => {
    switch(company.toLowerCase()) {
      case 'google': return 'bg-red-100';
      case 'microsoft': return 'bg-blue-100';
      case 'amazon': return 'bg-orange-100';
      default: return 'bg-gray-100';
    }
  };

  return (
    <Card hover className="p-6">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-start space-x-4">
          <div className={`w-16 h-16 rounded-lg ${getBgColor(internship.company)} flex items-center justify-center`}>
            {getIcon(internship.company)}
          </div>
          <div>
            <h3 className="text-lg font-semibold">{internship.position}</h3>
            <p className="text-gray-600">{internship.company} • {internship.location}</p>
            <div className="flex items-center space-x-4 mt-2">
              <span className="text-sm text-gray-500">
                <FaClock className="inline mr-1" />
                Apply by: {internship.deadline}
              </span>
              <span className="text-sm text-gray-500">
                <FaDollarSign className="inline mr-1" />
                {internship.salary}
              </span>
            </div>
          </div>
        </div>
        {internship.badge && <Badge variant={internship.badge.variant}>{internship.badge.label}</Badge>}
      </div>
      <p className="text-gray-600 mb-4">{internship.description}</p>
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          {internship.tags?.map((tag, index) => (
            <Badge key={index} variant={tag.variant}>{tag.label}</Badge>
          ))}
        </div>
        <Button onClick={() => onApply(internship.id)}>Apply Now</Button>
      </div>
    </Card>
  );
};

export default InternshipCard;