import React, { useState, useEffect } from 'react';
import { FaTachometerAlt, FaSearch, FaFileAlt, FaFolder, FaEnvelope, FaUser, FaCog } from 'react-icons/fa';
import { Link, useLocation } from 'react-router-dom';
import { supabase } from '../../../supabaseClient';

const StudentSidebar = ({ isCollapsed }) => {
  const location = useLocation();
  const [userData, setUserData] = useState({
    name: "Student",
    major: "General",
    avatarUrl: null
  });

  useEffect(() => {
    const fetchUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: userTable } = await supabase
          .from('users')
          .select('full_name, avatar_url')
          .eq('id', user.id)
          .single();

        const { data: profileTable } = await supabase
          .from('student_profiles')
          .select('major')
          .eq('user_id', user.id)
          .single();

        setUserData({
          name: userTable?.full_name || "Student",
          avatarUrl: userTable?.avatar_url,
          major: profileTable?.major || "Student"
        });
      }
    };
    fetchUser();
  }, []);
  
  const menuItems = [
    { id: 'dashboard', path: '/student/dashboard', icon: <FaTachometerAlt />, label: 'Dashboard' },
    { id: 'internship-search', path: '/student/internship-search', icon: <FaSearch />, label: 'Internship Search' },
    { id: 'applications', path: '/student/applications', icon: <FaFileAlt />, label: 'My Applications' },
    { id: 'documents', path: '/student/documents', icon: <FaFolder />, label: 'Documents' },
    { id: 'messages', path: '/student/messages', icon: <FaEnvelope />, label: 'Messages' },
    { id: 'profile', path: '/student/profile', icon: <FaUser />, label: 'Profile' },
    { id: 'settings', path: '/student/settings', icon: <FaCog />, label: 'Settings' },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <aside className={`sidebar-transition bg-sidebar-bg text-white ${isCollapsed ? 'w-sidebar-collapsed' : 'w-sidebar'} flex flex-col fixed h-full z-30 transition-all duration-300`}>
      
      {/* --- CUSTOM LOGO SECTION --- */}
      <div className="p-6 border-b border-gray-700">
        <div className="flex items-center space-x-3">
          {/* Replace this src with your actual file name in the public folder */}
          <img 
            src="/logo.svg" 
            alt="InternGo Logo" 
            className="w-10 h-10 object-contain" 
          />
          
          {!isCollapsed && (
            <div className="overflow-hidden">
              <h1 className="text-xl font-bold whitespace-nowrap">InternGo</h1>
              <p className="text-xs text-gray-400 whitespace-nowrap">Student Portal</p>
            </div>
          )}
        </div>
      </div>
      
      {/* Navigation Menu */}
      <nav className="flex-1 p-4 overflow-y-auto no-scrollbar">
        <ul className="space-y-2">
          {menuItems.map((item) => (
            <li key={item.id}>
              <Link
                to={item.path}
                className={`flex items-center space-x-3 p-3 rounded-lg relative transition-colors ${isActive(item.path) ? 'bg-sidebar-hover text-white' : 'text-gray-300 hover:bg-sidebar-hover hover:text-white'}`}
              >
                <span className="w-6 text-center text-lg">{item.icon}</span>
                {!isCollapsed && <span className="whitespace-nowrap">{item.label}</span>}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      
      {/* Footer Profile */}
      <div className="p-4 border-t border-gray-700">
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
              <p className="text-sm font-medium whitespace-nowrap">{userData.name}</p>
              <p className="text-xs text-gray-400 whitespace-nowrap">{userData.major}</p>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};

export default StudentSidebar;