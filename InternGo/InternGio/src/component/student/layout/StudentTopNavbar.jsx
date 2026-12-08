import React, { useState, useEffect, useRef } from 'react';
import { FaSearch, FaBell, FaEnvelope, FaChevronDown, FaBars, FaUser, FaCog, FaSignOutAlt, FaCheckDouble } from 'react-icons/fa';
import { Link, useNavigate } from 'react-router-dom';

const StudentTopNavbar = ({ toggleSidebar, pageTitle = 'Dashboard', pageSubtitle = 'Welcome back!' }) => {
  const [dropdownOpen, setDropdownOpen] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [userData, setUserData] = useState({
    name: 'Student',
    role: 'Student',
    avatarUrl: null
  });
  const [notifications, setNotifications] = useState([]);
  const [unreadNotifCount, setUnreadNotifCount] = useState(0);
  const [recentMessages, setRecentMessages] = useState([]);
  const [unreadMsgCount, setUnreadMsgCount] = useState(0);

  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  const fetchHeaderData = async () => {
    const storedUserString = localStorage.getItem('user');
    const token = localStorage.getItem('token');

    if (storedUserString) {
      try {
        const user = JSON.parse(storedUserString);
        let fetchedAvatar = null;

        if (token) {
          const [profileRes, notifRes, msgRes] = await Promise.all([
            fetch('https://interngo-backend-70jc.onrender.com/api/profile', { headers: { Authorization: `Bearer ${token}` } }),
            fetch('https://interngo-backend-70jc.onrender.com/api/notifications', { headers: { Authorization: `Bearer ${token}` } }),
            fetch('https://interngo-backend-70jc.onrender.com/api/messages/unread-summary', { headers: { Authorization: `Bearer ${token}` } })
          ]);

          if (profileRes.ok) {
            const profileData = await profileRes.json();
            fetchedAvatar = profileData.avatarUrl || null;
          }
          if (notifRes.ok) {
            const notifData = await notifRes.json();
            setNotifications(notifData.notifications || []);
            setUnreadNotifCount(notifData.unreadCount || 0);
          }
          if (msgRes.ok) {
            const msgData = await msgRes.json();
            setRecentMessages(msgData.messages || []);
            setUnreadMsgCount(msgData.unreadCount || 0);
          }
        }

        setUserData({
          name: user.fullName || 'Student',
          role: user.role || 'Student',
          avatarUrl: fetchedAvatar
        });
      } catch (error) {
        console.error('Error loading navbar data:', error);
      }
    }
  };

  useEffect(() => {
    fetchHeaderData();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const toggleDropdown = (dropdown) => {
    setDropdownOpen(prev => (prev === dropdown ? null : dropdown));
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    navigate(`/student/internship-search${searchQuery.trim() ? `?q=${encodeURIComponent(searchQuery.trim())}` : ''}`);
  };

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
    } catch (err) {
      console.error(err);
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
    } catch (err) {
      console.error(err);
    }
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
            <form onSubmit={handleSearchSubmit} className="hidden md:block relative">
              <FaSearch className="absolute left-3 top-3 text-gray-400 z-10" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search internships..."
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 w-64"
              />
            </form>

            <div className="relative">
              <button
                onClick={() => toggleDropdown('notifications')}
                className="p-2 rounded-full hover:bg-gray-100 relative"
              >
                <FaBell className="text-gray-600 text-xl" />
                {unreadNotifCount > 0 && (
                  <span className="absolute top-0 right-0 h-4 w-4 bg-red-500 rounded-full border-2 border-white text-[10px] text-white flex items-center justify-center font-bold">
                    {unreadNotifCount > 9 ? '9+' : unreadNotifCount}
                  </span>
                )}
              </button>

              {dropdownOpen === 'notifications' && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-gray-200 z-50 overflow-hidden">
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
                      <div className="p-6 text-center text-gray-500 text-sm">No notifications yet</div>
                    ) : (
                      notifications.map((notif) => (
                        <div
                          key={notif.id}
                          onClick={() => handleNotificationClick(notif)}
                          className={`p-3.5 border-b hover:bg-blue-50 cursor-pointer transition-colors ${!notif.isRead ? 'bg-blue-50/50' : ''}`}
                        >
                          <div className="flex justify-between items-start gap-2">
                            <div>
                              {notif.title && <p className="text-xs font-bold text-gray-700">{notif.title}</p>}
                              <p className="text-sm text-gray-800">{notif.message}</p>
                              <p className="text-xs text-gray-400 mt-1">
                                {new Date(notif.createdAt).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                              </p>
                            </div>
                            {!notif.isRead && <span className="w-2 h-2 bg-blue-600 rounded-full mt-1.5 flex-shrink-0" />}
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
                className="p-2 rounded-full hover:bg-gray-100 relative"
              >
                <FaEnvelope className="text-gray-600 text-xl" />
                {unreadMsgCount > 0 && (
                  <span className="absolute top-0 right-0 h-4 w-4 bg-blue-600 rounded-full border-2 border-white text-[10px] text-white flex items-center justify-center font-bold">
                    {unreadMsgCount > 9 ? '9+' : unreadMsgCount}
                  </span>
                )}
              </button>

              {dropdownOpen === 'messages' && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-gray-200 z-50 overflow-hidden">
                  <div className="p-4 border-b bg-gray-50 flex justify-between items-center">
                    <h3 className="font-semibold text-gray-800">Messages</h3>
                    {unreadMsgCount > 0 && (
                      <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-medium">
                        {unreadMsgCount} Unread
                      </span>
                    )}
                  </div>
                  <div className="max-h-72 overflow-y-auto">
                    {recentMessages.length === 0 ? (
                      <div className="p-6 text-center text-gray-500 text-sm">No messages yet</div>
                    ) : (
                      recentMessages.map((msg) => (
                        <div
                          key={msg.id}
                          onClick={() => {
                            setDropdownOpen(null);
                            navigate('/student/messages', { state: { activeConvId: msg.sender_id } });
                          }}
                          className={`p-3.5 border-b hover:bg-blue-50 cursor-pointer flex items-center space-x-3 ${!msg.is_read ? 'bg-blue-50/50' : ''}`}
                        >
                          <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold overflow-hidden flex-shrink-0">
                            {msg.sender?.avatar_url ? (
                              <img src={msg.sender.avatar_url} alt="" className="w-full h-full object-cover" />
                            ) : (
                              msg.sender?.full_name?.charAt(0) || <FaUser />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className={`text-sm truncate ${!msg.is_read ? 'font-bold text-gray-900' : 'font-medium text-gray-700'}`}>
                              {msg.sender?.full_name}
                            </p>
                            <p className="text-xs text-gray-500 truncate">{msg.content}</p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                  <div className="p-3 border-t text-center bg-gray-50">
                    <button
                      onClick={() => { navigate('/student/messages'); setDropdownOpen(null); }}
                      className="text-sm text-blue-600 font-medium hover:underline"
                    >
                      Open Messages
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="relative">
              <button
                onClick={() => toggleDropdown('profile')}
                className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-100"
              >
                <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white overflow-hidden">
                  {userData.avatarUrl ? (
                    <img src={userData.avatarUrl} alt="User" className="w-full h-full object-cover" />
                  ) : (
                    <FaUser className="text-sm" />
                  )}
                </div>
                <div className="hidden md:block text-left">
                  <p className="text-sm font-medium text-gray-800">{userData.name}</p>
                  <p className="text-xs text-gray-500 capitalize">{userData.role}</p>
                </div>
                <FaChevronDown className="text-gray-500 text-xs" />
              </button>

              {dropdownOpen === 'profile' && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-50 overflow-hidden">
                  <Link
                    to="/student/profile"
                    onClick={() => setDropdownOpen(null)}
                    className="block px-4 py-3 hover:bg-gray-50 text-gray-700 text-sm"
                  >
                    <FaUser className="inline mr-3 text-gray-400" /> View Profile
                  </Link>
                  <Link
                    to="/student/settings"
                    onClick={() => setDropdownOpen(null)}
                    className="block px-4 py-3 hover:bg-gray-50 text-gray-700 text-sm"
                  >
                    <FaCog className="inline mr-3 text-gray-400" /> Settings
                  </Link>
                  <div className="border-t border-gray-100">
                    <button
                      onClick={handleLogout}
                      className="block w-full text-left px-4 py-3 hover:bg-red-50 text-red-600 font-medium text-sm"
                    >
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
