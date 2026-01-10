import React from 'react';
import { FaClock, FaDollarSign, FaBuilding } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import Badge from '../../shared/Badge';
import Button from '../../shared/Button';
import Card from '../../shared/Card';

const InternshipList = ({ internships = [] }) => {
  const navigate = useNavigate();

  return (
    <Card className="mb-8">
      <div className="p-6 border-b">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">Available Internships</h3>
          <button 
            onClick={() => navigate('/student/internship-search')}
            className="text-sm text-primary font-medium hover:underline"
          >
            View all
          </button>
        </div>
      </div>
      <div className="p-6">
        <div className="space-y-6">
          {internships.length === 0 ? (
            <p className="text-gray-500 text-center">No internships found.</p>
          ) : (
            internships.map((internship) => (
              <div key={internship.id} className="flex items-start space-x-4 p-4 border border-gray-200 rounded-lg hover:border-primary transition card-hover">
                {/* Fallback Icon Logic: Use First Letter */}
                <div className={`w-16 h-16 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600 text-xl font-bold`}>
                   {internship.company_name ? internship.company_name.charAt(0) : <FaBuilding />}
                </div>

                <div className="flex-1">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-semibold">{internship.title}</h4>
                      <p className="text-sm text-gray-600">{internship.company_name} • {internship.location}</p>
                    </div>
                    <Badge variant="new">New</Badge>
                  </div>
                  <p className="text-sm text-gray-500 mt-2 line-clamp-2">{internship.description}</p>
                  <div className="flex items-center justify-between mt-4">
                    <div className="flex items-center space-x-4">
                      <span className="text-sm text-gray-500">
                        <FaClock className="inline mr-1" />
                        {internship.duration}
                      </span>
                      <span className="text-sm text-gray-500">
                        <FaDollarSign className="inline mr-1" />
                        {internship.salary}
                      </span>
                    </div>
                    <Button onClick={() => navigate(`/student/internships/${internship.id}`)}>
                      View Details
                    </Button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </Card>
  );
};

export default InternshipList;