import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  FaTachometerAlt, FaBriefcase, FaFileAlt, FaCommentAlt, 
  FaEnvelope, FaBuilding, FaCog, FaSignOutAlt 
} from 'react-icons/fa';

const HRSidebar = () => {
  const location = useLocation();
  
  const menuItems = [
    { id: 'dashboard', path: '/hr/dashboard', icon: <FaTachometerAlt />, label: 'Dashboard' },
    { id: 'manage-internships', path: '/hr/manage-internships', icon: <FaBriefcase />, label: 'Manage Internships' },
    { id: 'applications', path: '/hr/applications', icon: <FaFileAlt />, label: 'Applications' },
    { id: 'feedback', path: '/hr/feedback', icon: <FaCommentAlt />, label: 'Feedback' },
    { id: 'messages', path: '/hr/messages', icon: <FaEnvelope />, label: 'Messages', notification: true },
    { id: 'company-profile', path: '/hr/company-profile', icon: <FaBuilding />, label: 'Company Profile' },
    { id: 'settings', path: '/hr/settings', icon: <FaCog />, label: 'Settings' },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <div className="sidebar-transition bg-gray-900 text-white w-64 min-h-screen fixed">
      {/* Logo Section */}
      <div className="p-6 border-b border-gray-800">
        <div className="flex flex-col items-center">
          <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center mb-3">
            <FaBuilding className="text-white text-xl" />
          </div>
          <h1 className="text-xl font-bold">InternGo</h1>
          <p className="text-xs text-gray-400 mt-1">HR Manager Portal</p>
        </div>
      </div>
      
      {/* Navigation Menu */}
      <nav className="mt-6 px-4">
        {menuItems.map((item) => (
          <Link
            key={item.id}
            to={item.path}
            className={`flex items-center py-3 px-4 mb-1 rounded-lg transition-all duration-200 relative ${
              isActive(item.path) 
                ? 'bg-gray-800 text-white shadow-md' 
                : 'text-gray-300 hover:bg-gray-800 hover:text-white'
            }`}
          >
            <span className="mr-3 text-lg">{item.icon}</span>
            <span className="font-medium">{item.label}</span>
            {item.notification && (
              <span className="absolute right-4 top-1/2 transform -translate-y-1/2">
                <span className="w-2 h-2 bg-red-500 rounded-full block"></span>
              </span>
            )}
          </Link>
        ))}
      </nav>
      
      {/* Logout Button */}
      <div className="absolute bottom-0 w-full p-4 border-t border-gray-800">
        <button className="w-full flex items-center justify-center py-3 px-4 text-gray-300 hover:text-white hover:bg-gray-800 rounded-lg transition-colors duration-200 group">
          <FaSignOutAlt className="mr-3 text-gray-400 group-hover:text-white" />
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </div>
  );
};

export default HRSidebar;