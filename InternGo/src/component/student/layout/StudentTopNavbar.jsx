import React, { useState, useEffect, useRef } from 'react';
import { FaSearch, FaBell, FaEnvelope, FaChevronDown, FaBars, FaUser, FaCog, FaSignOutAlt, FaBuilding } from 'react-icons/fa';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../../../supabaseClient'; // Import Supabase

const StudentTopNavbar = ({ toggleSidebar, pageTitle = "Dashboard", pageSubtitle = "Welcome back!" }) => {
  const [dropdownOpen, setDropdownOpen] = useState(null);
  const [userData, setUserData] = useState({
    name: "Student",
    role: "Student",
    avatarUrl: null
  });
  
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  // 1. Fetch Real User Data
  useEffect(() => {
    const fetchUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data } = await supabase
          .from('users')
          .select('full_name, role, avatar_url')
          .eq('id', user.id)
          .single();
          
        if (data) {
          setUserData({
            name: data.full_name || "Student",
            role: data.role || "Student",
            avatarUrl: data.avatar_url
          });
        }
      }
    };

    fetchUser();
    
    // Optional: Listen for profile updates (so it changes immediately if you edit profile)
    const channel = supabase
      .channel('public:users')
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'users' }, (payload) => {
        setUserData(prev => ({
          ...prev,
          name: payload.new.full_name,
          avatarUrl: payload.new.avatar_url
        }));
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  const toggleDropdown = (dropdown) => {
    setDropdownOpen(dropdownOpen === dropdown ? null : dropdown);
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-20">
      <div className="px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <button onClick={toggleSidebar} className="p-2 mr-4 rounded-lg hover:bg-gray-100">
              <FaBars className="text-gray-600 text-xl" />
            </button>
            <div>
              <h2 className="text-2xl font-bold text-gray-800">{pageTitle}</h2>
              <p className="text-sm text-gray-600 hidden md:block">{pageSubtitle}</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-4" ref={dropdownRef}>
            <div className="hidden md:block relative">
              <input type="text" placeholder="Search..." className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary w-64" />
              <FaSearch className="absolute left-3 top-3 text-gray-400" />
            </div>
            
            <div className="relative">
              <button onClick={() => toggleDropdown('notifications')} className="p-2 rounded-full hover:bg-gray-100 relative">
                <FaBell className="text-gray-600 text-xl" />
                <span className="notification-badge">2</span>
              </button>
              {dropdownOpen === 'notifications' && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
                  <div className="p-4 border-b"><h3 className="font-semibold">Notifications</h3></div>
                  <div className="p-4 text-center text-gray-500">No new notifications</div>
                </div>
              )}
            </div>
            
            <div className="relative">
              <button onClick={() => toggleDropdown('messages')} className="p-2 rounded-full hover:bg-gray-100 relative">
                <FaEnvelope className="text-gray-600 text-xl" />
              </button>
            </div>
            
            {/* Profile Dropdown */}
            <div className="relative">
              <button onClick={() => toggleDropdown('profile')} className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-100">
                <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white overflow-hidden">
                  {userData.avatarUrl ? (
                    <img src={userData.avatarUrl} alt="User" className="w-full h-full object-cover" />
                  ) : (
                    <FaUser className="text-sm" />
                  )}
                </div>
                <div className="hidden md:block text-left">
                  <p className="text-sm font-medium">{userData.name}</p>
                  <p className="text-xs text-gray-500 capitalize">{userData.role}</p>
                </div>
                <FaChevronDown className="text-gray-500 text-xs" />
              </button>
              
              {dropdownOpen === 'profile' && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
                  <Link to="/student/profile" className="block px-4 py-3 hover:bg-gray-50">
                    <FaUser className="inline mr-3 text-gray-500" /> View Profile
                  </Link>
                  <Link to="/student/settings" className="block px-4 py-3 hover:bg-gray-50">
                    <FaCog className="inline mr-3 text-gray-500" /> Settings
                  </Link>
                  <div className="border-t">
                    <button onClick={handleLogout} className="block w-full text-left px-4 py-3 hover:bg-gray-50 text-red-600">
                      <FaSignOutAlt className="inline mr-3" /> Log Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default StudentTopNavbar;