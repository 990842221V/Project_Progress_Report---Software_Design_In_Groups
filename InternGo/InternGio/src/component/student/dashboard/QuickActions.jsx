import React from 'react';
import { FaUpload, FaEnvelope, FaUserEdit, FaCog } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import Card from '../../shared/Card';

const QuickActions = () => {
  const navigate = useNavigate();

  const actions = [
    { icon: <FaUpload className="text-primary text-xl" />, label: "Upload CV", action: () => navigate('/student/documents') },
    { icon: <FaEnvelope className="text-primary text-xl" />, label: "Check Messages", action: () => navigate('/student/messages') },
    { icon: <FaUserEdit className="text-primary text-xl" />, label: "Update Profile", action: () => navigate('/student/profile') },
    { icon: <FaCog className="text-primary text-xl" />, label: "Settings", action: () => navigate('/student/settings') }
  ];

  return (
    <Card>
      <div className="p-6 border-b">
        <h3 className="text-lg font-semibold">Quick Actions</h3>
      </div>
      <div className="p-6">
        <div className="grid grid-cols-2 gap-4">
          {actions.map((action, index) => (
            <button
              key={index}
              onClick={action.action}
              className="flex flex-col items-center justify-center p-4 border border-gray-200 rounded-lg hover:border-primary hover:bg-blue-50 transition"
            >
              {action.icon}
              <span className="text-sm font-medium mt-2">{action.label}</span>
            </button>
          ))}
        </div>
      </div>
    </Card>
  );
};

export default QuickActions;