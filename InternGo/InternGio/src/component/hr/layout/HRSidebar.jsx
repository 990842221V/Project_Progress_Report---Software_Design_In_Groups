import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  FaTachometerAlt, FaBriefcase, FaFileAlt, FaCommentAlt,
  FaEnvelope, FaBuilding, FaCog, FaSignOutAlt, FaPlusCircle, FaClipboardList
} from 'react-icons/fa';

const HRSidebar = ({ isOpen = false, onClose }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [unreadMsgs, setUnreadMsgs] = useState(0);

  useEffect(() => {
    const fetchUnread = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) return;
        const res = await fetch('https://interngo-backend-70jc.onrender.com/api/messages/unread-summary', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setUnreadMsgs(data.unreadCount || 0);
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchUnread();
  }, [location.pathname]);

  const menuItems = [
    { id: 'dashboard', path: '/hr/dashboard', icon: <FaTachometerAlt />, label: 'Dashboard' },
    { id: 'manage-internships', path: '/hr/manage-internships', icon: <FaBriefcase />, label: 'Manage Internships' },
    { id: 'create-internship', path: '/hr/create-internship', icon: <FaPlusCircle />, label: 'Post Internship' },
    { id: 'applications', path: '/hr/applications', icon: <FaFileAlt />, label: 'Applications' },
    { id: 'daily-logs', path: '/hr/daily-logs', icon: <FaClipboardList />, label: 'Daily Logs' },
    { id: 'feedback', path: '/hr/feedback', icon: <FaCommentAlt />, label: 'Feedback' },
    { id: 'messages', path: '/hr/messages', icon: <FaEnvelope />, label: 'Messages', badge: unreadMsgs },
    { id: 'company-profile', path: '/hr/company-profile', icon: <FaBuilding />, label: 'Company Profile' },
    { id: 'settings', path: '/hr/settings', icon: <FaCog />, label: 'Settings' },
  ];

  const isActive = (path) =>
    location.pathname === path ||
    (path === '/hr/manage-internships' && location.pathname.startsWith('/hr/edit-internship/'));

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <div
      className={`sidebar-transition bg-gray-900 text-white w-64 min-h-screen fixed z-30 flex flex-col justify-between transition-transform duration-300 ${
        isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}
    >
      <div>
        <div className="p-6 border-b border-gray-700">
          <div className="flex items-center space-x-3">
            <img src="/logo.svg" alt="InternGo Logo" className="w-10 h-10 object-contain" />
            <div className="overflow-hidden">
              <h1 className="text-xl font-bold whitespace-nowrap">InternGo</h1>
              <p className="text-xs text-gray-400 whitespace-nowrap">HR Manager Portal</p>
            </div>
          </div>
        </div>

        <nav className="mt-6 px-4">
          {menuItems.map((item) => (
            <Link
              key={item.id}
              to={item.path}
              onClick={onClose}
              className={`flex items-center py-3 px-4 mb-1 rounded-lg transition-all duration-200 relative ${
                isActive(item.path)
                  ? 'bg-gray-800 text-white shadow-md'
                  : 'text-gray-300 hover:bg-gray-800 hover:text-white'
              }`}
            >
              <span className="mr-3 text-lg">{item.icon}</span>
              <span className="font-medium">{item.label}</span>
              {item.badge > 0 && (
                <span className="ml-auto bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">
                  {item.badge}
                </span>
              )}
            </Link>
          ))}
        </nav>
      </div>

      <div className="p-4 border-t border-gray-800">
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center py-3 px-4 text-gray-300 hover:text-white hover:bg-gray-800 rounded-lg transition-colors duration-200 group"
        >
          <FaSignOutAlt className="mr-3 text-gray-400 group-hover:text-white" />
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </div>
  );
};

export default HRSidebar;
