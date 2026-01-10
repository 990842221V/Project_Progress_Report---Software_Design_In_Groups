import React from 'react';
import { FaTimes } from 'react-icons/fa';
import Badge from '../../shared/Badge';
import Button from '../../shared/Button';
import Card from '../../shared/Card';

const SavedInternships = () => {
  const savedInternships = [
    {
      id: 4,
      title: "UX Design Intern",
      company: "Adobe",
      location: "San Jose, CA",
      deadline: "May 20",
      badge: "design"
    },
    {
      id: 5,
      title: "Cybersecurity Intern",
      company: "Cisco",
      location: "San Francisco, CA",
      deadline: "June 5",
      badge: "security"
    }
  ];

  const handleRemove = (id) => {
    alert(`Removing saved internship #${id}`);
  };

  const handleApply = (id) => {
    alert(`Applying for internship #${id}`);
  };

  return (
    <Card className="mb-6">
      <h3 className="text-lg font-semibold mb-4">Saved Internships</h3>
      <div className="space-y-4">
        {savedInternships.map((internship) => (
          <div key={internship.id} className="p-4 border border-gray-200 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-medium">{internship.title}</h4>
              <button 
                onClick={() => handleRemove(internship.id)}
                className="text-red-500 hover:text-red-700"
              >
                <FaTimes />
              </button>
            </div>
            <p className="text-sm text-gray-600 mb-2">{internship.company} • {internship.location}</p>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500">Apply by: {internship.deadline}</span>
              <button 
                onClick={() => handleApply(internship.id)}
                className="text-sm text-primary hover:underline"
              >
                Apply
              </button>
            </div>
          </div>
        ))}
      </div>
      <Button variant="outline" className="w-full mt-4">
        View All Saved
      </Button>
    </Card>
  );
};

export default SavedInternships;