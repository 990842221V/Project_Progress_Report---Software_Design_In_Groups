import React from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../../shared/Card';
import { FaClock, FaBriefcase } from 'react-icons/fa';

const UpcomingDeadlines = ({ internships = [] }) => {
  const navigate = useNavigate();

  return (
    <Card>
      <h3 className="text-lg font-semibold text-gray-800 mb-4">Upcoming Deadlines</h3>
      <div className="space-y-3">
        {internships.length > 0 ? (
          internships.map((job) => (
            <div
              key={job.id}
              onClick={() => navigate(`/student/internships/${job.id}`)}
              className="flex items-start space-x-3 p-3 bg-red-50 rounded-lg border border-red-100 cursor-pointer hover:bg-red-100/70 transition-colors"
            >
              <div className="text-red-500 mt-1">
                <FaClock />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-gray-800">{job.title}</h4>
                <p className="text-xs text-gray-600 flex items-center">
                  <FaBriefcase className="mr-1" size={10} /> {job.company_name || job.companyName}
                </p>
                <p className="text-xs text-red-600 font-medium mt-1">
                  Due: {new Date(job.deadline).toLocaleDateString()}
                </p>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-6 text-gray-500 text-sm">
            No upcoming deadlines found.
          </div>
        )}
      </div>
    </Card>
  );
};

export default UpcomingDeadlines;
