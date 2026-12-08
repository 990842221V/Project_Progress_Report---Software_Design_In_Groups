import React, { useState, useRef, useEffect } from 'react';
import {
  FaBars, FaBell, FaEnvelope, FaChevronDown,
  FaUser, FaCog, FaBuilding, FaSignOutAlt, FaCheckDouble
} from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

const HRTopNavbar = ({ pageTitle = 'Dashboard', toggleSidebar }) => {
  const [dropdownOpen, setDropdownOpen] = useState(null);
  const [userData, setUserData] = useState({ name: 'HR Manager', avatar: null, company: 'Company' });

  const [notifications, setNotifications] = useState([]);
  const [recentConversations, setRecentConversations] = useState([]);
  const [unreadNotifCount, setUnreadNotifCount] = useState(0);
  const [unreadMsgCount, setUnreadMsgCount] = useState(0);

  const navigate = useNavigate();
  const dropdownRef = useRef(null);

  useEffect(() => {
    const fetchHeaderData = async () => {
      const storedUserString = localStorage.getItem('user');
      const token = localStorage.getItem('token');

      if (storedUserString) {
        try {
          const user = JSON.parse(storedUserString);
          let companyName = user.fullName || 'Company';
          let companyLogo = null;

          if (token) {
            const [companyRes, notifRes, msgRes] = await Promise.all([
              fetch('https://interngo-backend-70jc.onrender.com/api/hr/company-profile', { headers: { Authorization: `Bearer ${token}` } }),
              fetch('https://interngo-backend-70jc.onrender.com/api/notifications', { headers: { Authorization: `Bearer ${token}` } }),
              fetch('https://interngo-backend-70jc.onrender.com/api/messages/unread-summary', { headers: { Authorization: `Bearer ${token}` } })
            ]);

            if (companyRes.ok) {
              const company = await companyRes.json();
              if (company?.name) companyName = company.name;
              if (company?.logo_url) companyLogo = company.logo_url;
            }
            if (notifRes.ok) {
              const notifData = await notifRes.json();
              setNotifications(notifData.notifications || []);
              setUnreadNotifCount(notifData.unreadCount || 0);
            }
            if (msgRes.ok) {
              const msgData = await msgRes.json();
              setRecentConversations(msgData.messages || []);
              setUnreadMsgCount(msgData.unreadCount || 0);
            }
          }

          setUserData({
            name: user.fullName || 'HR Manager',
            avatar: companyLogo,
            company: companyName
          });
        } catch (error) {
          console.error('Error fetching HR navbar data:', error);
        }
      }
    };

    fetchHeaderData();
  }, []);

  const handleNotificationClick = async (notif) => {
    try {
      const token = localStorage.getItem('token');
      if (!notif.isRead && token) {
        await fetch(`https://interngo-backend-70jc.onrender.com/api/notifications/${notif.id}/read`, {
          method: 'PUT',
          headers: { Authorization: `Bearer ${token}` }
        });
        setNotifications(prev => prev.map(n => (n.id === notif.id ? { ...n, isRead: true } : n)));
        setUnreadNotifCount(prev => Math.max(0, prev - 1));
      }
      setDropdownOpen(null);
      if (notif.link) navigate(notif.link);
    } catch (error) {
      console.error(error);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;
      await fetch('https://interngo-backend-70jc.onrender.com/api/notifications/read-all', {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` }
      });
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      setUnreadNotifCount(0);
    } catch (error) {
      console.error(error);
    }
  };

  const handleMessageClick = (msg) => {
    navigate('/hr/messages', { state: { activeConvId: msg.sender_id } });
    setDropdownOpen(null);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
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
    <header className="bg-white shadow-sm z-20 sticky top-0">
      <div className="flex justify-between items-center p-4">
        <div className="flex items-center">
          <button onClick={toggleSidebar} className="mr-4 text-gray-600 hover:text-gray-800 lg:hidden">
            <FaBars className="text-xl" />
          </button>
          <h2 className="text-xl font-bold text-gray-800">{pageTitle}</h2>
        </div>

        <div className="flex items-center space-x-4" ref={dropdownRef}>
          <div className="relative">
            <button
              onClick={() => toggleDropdown('notifications')}
              className="relative p-2 text-gray-600 hover:text-blue-600 transition-colors rounded-full hover:bg-gray-100"
            >
              <FaBell className="text-xl" />
              {unreadNotifCount > 0 && (
                <span className="absolute top-1 right-1 h-2.5 w-2.5 bg-red-500 rounded-full border-2 border-white animate-pulse"></span>
              )}
            </button>

            {dropdownOpen === 'notifications' && (
              <div className="absolute right-0 mt-3 w-80 bg-white rounded-xl shadow-xl border border-gray-100 z-50 overflow-hidden">
                <div className="p-4 border-b bg-gray-50 flex justify-between items-center">
                  <h3 className="font-semibold text-gray-800">Notifications</h3>
                  {unreadNotifCount > 0 && (
                    <button
                      onClick={handleMarkAllRead}
                      className="text-xs text-blue-600 hover:underline flex items-center"
                    >
                      <FaCheckDouble className="mr-1" /> Mark all read
                    </button>
                  )}
                </div>
                <div className="max-h-80 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="p-8 text-center text-gray-500">
                      <FaBell className="mx-auto text-gray-300 text-2xl mb-2" />
                      <p className="text-sm">No new notifications</p>
                    </div>
                  ) : (
                    notifications.map((notif) => (
                      <div
                        key={notif.id}
                        onClick={() => handleNotificationClick(notif)}
                        className={`p-4 border-b hover:bg-blue-50 cursor-pointer transition-colors ${!notif.isRead ? 'bg-blue-50/40' : ''}`}
                      >
                        <div className="flex justify-between items-start gap-2">
                          <div>
                            {notif.title && <p className="text-xs font-bold text-gray-700">{notif.title}</p>}
                            <p className="text-sm font-medium text-gray-800">{notif.message}</p>
                            <p className="text-xs text-gray-500 mt-1">
                              {new Date(notif.createdAt).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                            </p>
                          </div>
                          {!notif.isRead && <div className="w-2 h-2 bg-blue-500 rounded-full mt-1 flex-shrink-0"></div>}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="relative">
            <button
              onClick={() => toggleDropdown('messages')}
              className="relative p-2 text-gray-600 hover:text-blue-600 transition-colors rounded-full hover:bg-gray-100"
            >
              <FaEnvelope className="text-xl" />
              {unreadMsgCount > 0 && (
                <span className="absolute top-1 right-1 h-2.5 w-2.5 bg-red-500 rounded-full border-2 border-white animate-pulse"></span>
              )}
            </button>

            {dropdownOpen === 'messages' && (
              <div className="absolute right-0 mt-3 w-80 bg-white rounded-xl shadow-xl border border-gray-100 z-50 overflow-hidden">
                <div className="p-4 border-b bg-gray-50 flex justify-between items-center">
                  <h3 className="font-semibold text-gray-800">Messages</h3>
                  {unreadMsgCount > 0 && (
                    <span className="text-xs bg-red-100 text-red-600 px-2 py-1 rounded-full font-medium">
                      {unreadMsgCount} Unread
                    </span>
                  )}
                </div>
                <div className="max-h-80 overflow-y-auto">
                  {recentConversations.length === 0 ? (
                    <div className="p-8 text-center text-gray-500">
                      <FaEnvelope className="mx-auto text-gray-300 text-2xl mb-2" />
                      <p className="text-sm">No messages yet</p>
                    </div>
                  ) : (
                    recentConversations.map((msg) => (
                      <div
                        key={msg.id}
                        onClick={() => handleMessageClick(msg)}
                        className={`p-4 border-b hover:bg-blue-50 cursor-pointer flex items-center space-x-3 transition-colors ${!msg.is_read ? 'bg-blue-50/60' : ''}`}
                      >
                        <div className="relative shrink-0">
                          {msg.sender?.avatar_url ? (
                            <img src={msg.sender.avatar_url} alt="User" className="w-10 h-10 rounded-full object-cover" />
                          ) : (
                            <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold">
                              {msg.sender?.full_name?.charAt(0) || <FaUser />}
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-baseline mb-1">
                            <p className={`text-sm truncate ${!msg.is_read ? 'font-bold text-gray-900' : 'font-medium text-gray-700'}`}>
                              {msg.sender?.full_name || 'Unknown'}
                            </p>
                            <span className="text-xs text-gray-400">
                              {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                          <p className={`text-xs truncate ${!msg.is_read ? 'font-semibold text-gray-800' : 'text-gray-500'}`}>
                            {msg.content}
                          </p>
                        </div>
                        {!msg.is_read && <div className="w-2 h-2 bg-blue-600 rounded-full shrink-0"></div>}
                      </div>
                    ))
                  )}
                </div>
                <div className="p-3 border-t text-center bg-gray-50">
                  <button
                    onClick={() => { navigate('/hr/messages'); setDropdownOpen(null); }}
                    className="text-sm text-blue-600 font-medium hover:underline"
                  >
                    View All Messages
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="relative border-l pl-4 ml-2">
            <button
              onClick={() => toggleDropdown('profile')}
              className="flex items-center hover:bg-gray-50 rounded-full p-1 transition-colors"
            >
              {userData.avatar ? (
                <img src={userData.avatar} alt="Profile" className="rounded-full w-9 h-9 object-cover border border-gray-200" />
              ) : (
                <div className="w-9 h-9 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 border border-indigo-200">
                  <FaBuilding />
                </div>
              )}
              <span className="ml-3 font-medium text-sm text-gray-700 hidden md:block max-w-[140px] truncate">
                {userData.name}
              </span>
              <FaChevronDown className="ml-2 text-gray-400 text-xs hidden md:block" />
            </button>

            {dropdownOpen === 'profile' && (
              <div className="absolute right-0 mt-3 w-56 bg-white rounded-xl shadow-xl border border-gray-100 z-50 overflow-hidden">
                <div className="p-4 border-b bg-gray-50">
                  <p className="text-sm font-medium text-gray-900 truncate">{userData.name}</p>
                  <p className="text-xs text-gray-500 truncate">{userData.company}</p>
                </div>
                <button
                  onClick={() => { navigate('/hr/company-profile'); setDropdownOpen(null); }}
                  className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 flex items-center"
                >
                  <FaBuilding className="mr-3 text-gray-400" /> Company Profile
                </button>
                <button
                  onClick={() => { navigate('/hr/settings'); setDropdownOpen(null); }}
                  className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 flex items-center"
                >
                  <FaCog className="mr-3 text-gray-400" /> Settings
                </button>
                <div className="border-t border-gray-100 mt-1">
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-3 text-sm text-red-600 hover:bg-red-50 flex items-center"
                  >
                    <FaSignOutAlt className="mr-3" /> Logout
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default HRTopNavbar;
