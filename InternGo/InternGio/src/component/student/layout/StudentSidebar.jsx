import React, { useState, useEffect } from 'react';
import {
  FaTachometerAlt, FaSearch, FaFileAlt, FaFolder,
  FaEnvelope, FaUser, FaCog, FaCommentDots, FaSignOutAlt, FaClipboardList
} from 'react-icons/fa';
import { Link, useLocation, useNavigate } from 'react-router-dom';

const StudentSidebar = ({ isCollapsed, onNavigate }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [userData, setUserData] = useState({
    name: 'Student',
    major: 'Undergraduate',
    avatarUrl: null
  });

  useEffect(() => {
    const fetchUserAndProfile = async () => {
      const storedUserString = localStorage.getItem('user');
      const token = localStorage.getItem('token');

      if (storedUserString) {
        try {
          const user = JSON.parse(storedUserString);
          let major = 'Undergraduate';
          let avatarUrl = null;

          if (token) {
            const res = await fetch('https://interngo-backend-70jc.onrender.com/api/profile', {
              headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
              const profileData = await res.json();
              major = profileData.major || profileData.university || 'Undergraduate';
              avatarUrl = profileData.avatarUrl || null;
            }
          }

          setUserData({
            name: user.fullName || 'Student',
            major,
            avatarUrl
          });
        } catch (error) {
          console.error('Error loading student sidebar profile:', error);
        }
      }
    };

    fetchUserAndProfile();
  }, [location.pathname]);

  const menuItems = [
    { id: 'dashboard', path: '/student/dashboard', icon: <FaTachometerAlt />, label: 'Dashboard' },
    { id: 'internship-search', path: '/student/internship-search', icon: <FaSearch />, label: 'Internship Search' },
    { id: 'applications', path: '/student/applications', icon: <FaFileAlt />, label: 'My Applications' },
    { id: 'daily-logs', path: '/student/daily-logs', icon: <FaClipboardList />, label: 'Daily Logs' },
    { id: 'documents', path: '/student/documents', icon: <FaFolder />, label: 'Documents' },
    { id: 'feedback', path: '/student/feedback', icon: <FaCommentDots />, label: 'Feedback' },
    { id: 'messages', path: '/student/messages', icon: <FaEnvelope />, label: 'Messages' },
    { id: 'profile', path: '/student/profile', icon: <FaUser />, label: 'Profile' },
    { id: 'settings', path: '/student/settings', icon: <FaCog />, label: 'Settings' },
  ];

  const isActive = (path) =>
    location.pathname === path ||
    (path === '/student/internship-search' && location.pathname.startsWith('/student/internships/'));

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <aside className={`sidebar-transition bg-sidebar-bg text-white ${isCollapsed ? 'w-sidebar-collapsed' : 'w-sidebar'} flex flex-col fixed h-full z-30 transition-all duration-300`}>
      <div className="p-6 border-b border-gray-700">
        <div className="flex items-center space-x-3">
          <img src="/logo.svg" alt="InternGo Logo" className="w-10 h-10 object-contain flex-shrink-0" />
          {!isCollapsed && (
            <div className="overflow-hidden">
              <h1 className="text-xl font-bold whitespace-nowrap">InternGo</h1>
              <p className="text-xs text-gray-400 whitespace-nowrap">Student Portal</p>
            </div>
          )}
        </div>
      </div>

      <nav className="flex-1 p-4 overflow-y-auto no-scrollbar">
        <ul className="space-y-2">
          {menuItems.map((item) => (
            <li key={item.id}>
              <Link
                to={item.path}
                onClick={onNavigate}
                title={isCollapsed ? item.label : undefined}
                className={`flex items-center space-x-3 p-3 rounded-lg relative transition-colors ${
                  isActive(item.path)
                    ? 'bg-sidebar-hover text-white'
                    : 'text-gray-300 hover:bg-sidebar-hover hover:text-white'
                }`}
              >
                <span className="w-6 text-center text-lg flex-shrink-0">{item.icon}</span>
                {!isCollapsed && <span className="whitespace-nowrap">{item.label}</span>}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="p-4 border-t border-gray-700 space-y-3">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-full bg-gray-600 flex items-center justify-center flex-shrink-0 overflow-hidden">
            {userData.avatarUrl ? (
              <img src={userData.avatarUrl} alt="User" className="w-full h-full object-cover" />
            ) : (
              <FaUser className="text-white" />
            )}
          </div>
          {!isCollapsed && (
            <div className="flex-1 overflow-hidden">
              <p className="text-sm font-medium truncate">{userData.name}</p>
              <p className="text-xs text-gray-400 truncate">{userData.major}</p>
            </div>
          )}
        </div>

        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center py-2 px-3 text-sm text-gray-300 hover:text-white hover:bg-gray-700 rounded-lg transition-colors"
          title="Logout"
        >
          <FaSignOutAlt className={isCollapsed ? '' : 'mr-2'} />
          {!isCollapsed && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );
};

export default StudentSidebar;
