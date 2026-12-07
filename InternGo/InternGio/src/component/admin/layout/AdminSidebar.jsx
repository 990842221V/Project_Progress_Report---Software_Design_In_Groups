import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  FaTachometerAlt, FaUsers, FaBriefcase, FaCheckCircle,
  FaChartBar, FaCog, FaSignOutAlt, FaShieldAlt, FaBuilding, FaClipboardList
} from 'react-icons/fa';

const AdminSidebar = ({ isOpen = false, onClose }) => {
  const location = useLocation();
  const navigate = useNavigate();

  const menuItems = [
    { id: 'dashboard', path: '/admin/dashboard', icon: <FaTachometerAlt />, label: 'Dashboard' },
    { id: 'users', path: '/admin/users', icon: <FaUsers />, label: 'User Management' },
    { id: 'companies', path: '/admin/companies', icon: <FaBuilding />, label: 'Companies' },
    { id: 'verifications', path: '/admin/verifications', icon: <FaCheckCircle />, label: 'Doc Verifications' },
    { id: 'daily-logs', path: '/admin/daily-logs', icon: <FaClipboardList />, label: 'Daily Logs' },
    { id: 'internships', path: '/admin/internships', icon: <FaBriefcase />, label: 'Internship Monitor' },
    { id: 'reports', path: '/admin/reports', icon: <FaChartBar />, label: 'Reports & Analytics' },
    { id: 'settings', path: '/admin/settings', icon: <FaCog />, label: 'Settings' },
  ];

  const isActive = (path) =>
    location.pathname === path ||
    (path === '/admin/users' && location.pathname.startsWith('/admin/students/')) ||
    (path === '/admin/companies' && location.pathname.startsWith('/admin/companies/'));

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <div
      className={`sidebar-transition bg-slate-900 text-white w-64 min-h-screen fixed z-30 flex flex-col justify-between transition-transform duration-300 ${
        isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}
    >
      <div>
        <div className="p-6 border-b border-slate-700">
          <div className="flex items-center space-x-3">
            <img src="/logo.svg" alt="InternGo Logo" className="w-10 h-10 object-contain" />
            <div className="overflow-hidden">
              <h1 className="text-xl font-bold whitespace-nowrap flex items-center gap-1.5">
                InternGo <FaShieldAlt className="text-purple-400 text-sm" />
              </h1>
              <p className="text-xs text-slate-400 whitespace-nowrap">Administrator Portal</p>
            </div>
          </div>
        </div>

        <nav className="mt-6 px-4">
          {menuItems.map((item) => (
            <Link
              key={item.id}
              to={item.path}
              onClick={onClose}
              className={`flex items-center py-3 px-4 mb-1 rounded-lg transition-all duration-200 ${
                isActive(item.path)
                  ? 'bg-purple-600 text-white shadow-md'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <span className="mr-3 text-lg">{item.icon}</span>
              <span className="font-medium">{item.label}</span>
            </Link>
          ))}
        </nav>
      </div>

      <div className="p-4 border-t border-slate-800">
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center py-3 px-4 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors duration-200"
        >
          <FaSignOutAlt className="mr-3" />
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </div>
  );
};

export default AdminSidebar;
