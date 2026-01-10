import React from 'react';
import { FaBullhorn, FaCheckCircle, FaCalendarAlt } from 'react-icons/fa';
import Card from '../../shared/Card';

const Announcements = () => {
  const announcements = [
    {
      title: "New Feature: Video Interviews",
      description: "You can now schedule video interviews directly through the platform.",
      icon: <FaBullhorn className="text-white text-sm" />,
      iconBg: "bg-primary"
    },
    {
      title: "Document Verification Complete",
      description: "Your academic transcripts have been verified by the admin team.",
      icon: <FaCheckCircle className="text-white text-sm" />,
      iconBg: "bg-success"
    },
    {
      title: "Career Fair: April 25",
      description: "Virtual career fair with top tech companies. Register now!",
      icon: <FaCalendarAlt className="text-white text-sm" />,
      iconBg: "bg-purple-600"
    }
  ];

  return (
    <Card>
      <div className="p-6 border-b">
        <h3 className="text-lg font-semibold">Announcements</h3>
      </div>
      <div className="p-6">
        <div className="space-y-4">
          {announcements.map((announcement, index) => (
            <div key={index} className="p-3 bg-blue-50 rounded-lg">
              <div className="flex items-start space-x-3">
                <div className={`w-8 h-8 rounded-full ${announcement.iconBg} flex items-center justify-center`}>
                  {announcement.icon}
                </div>
                <div>
                  <p className="font-medium text-sm">{announcement.title}</p>
                  <p className="text-xs text-gray-500 mt-1">{announcement.description}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
};

export default Announcements;