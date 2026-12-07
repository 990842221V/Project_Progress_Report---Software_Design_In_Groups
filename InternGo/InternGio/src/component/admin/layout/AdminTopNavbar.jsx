import React, { useState, useRef, useEffect } from 'react';
import { FaBars, FaChevronDown, FaCog, FaSignOutAlt, FaUserShield } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

const AdminTopNavbar = ({ pageTitle = 'Admin Dashboard', pageSubtitle = '', toggleSidebar }) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [user, setUser] = useState({ fullName: 'Administrator', email: '' });
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    try {
      const stored = localStorage.getItem('user');
      if (stored) {
        setUser(JSON.parse(stored));
      }
    } catch (err) {
      console.error(err);
    }
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <header className="bg-white shadow-sm z-20 sticky top-0 border-b border-gray-200">
      <div className="flex justify-between items-center px-6 py-4">
        <div className="flex items-center">
          <button onClick={toggleSidebar} className="mr-4 text-gray-600 hover:text-gray-800 lg:hidden">
            <FaBars className="text-xl" />
          </button>
          <div>
            <h2 className="text-xl font-bold text-gray-800">{pageTitle}</h2>
            {pageSubtitle && <p className="text-xs text-gray-500 hidden md:block">{pageSubtitle}</p>}
          </div>
        </div>

        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setDropdownOpen(prev => !prev)}
            className="flex items-center space-x-3 p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <div className="w-9 h-9 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center">
              <FaUserShield />
            </div>
            <div className="hidden md:block text-left">
              <p className="text-sm font-medium text-gray-800">{user.fullName}</p>
              <p className="text-xs text-purple-600 font-medium">System Admin</p>
            </div>
            <FaChevronDown className="text-xs text-gray-400" />
          </button>

          {dropdownOpen && (
            <div className="absolute right-0 mt-2 w-52 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden z-50">
              <div className="p-3 border-b bg-gray-50">
                <p className="text-sm font-medium text-gray-800 truncate">{user.fullName}</p>
                <p className="text-xs text-gray-500 truncate">{user.email}</p>
              </div>
              <button
                onClick={() => { navigate('/admin/settings'); setDropdownOpen(false); }}
                className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 flex items-center"
              >
                <FaCog className="mr-3 text-gray-400" /> Settings
              </button>
              <button
                onClick={handleLogout}
                className="w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 flex items-center border-t border-gray-100"
              >
                <FaSignOutAlt className="mr-3" /> Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default AdminTopNavbar;
