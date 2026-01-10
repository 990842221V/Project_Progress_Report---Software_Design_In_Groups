import React, { useState, useRef, useEffect } from 'react';
import { FaBars, FaBell, FaEnvelope, FaChevronDown, FaUser, FaCog, FaBuilding, FaSignOutAlt, FaTimes } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../../supabaseClient';

const HRTopNavbar = ({ pageTitle = "Dashboard", toggleSidebar }) => {
  const [dropdownOpen, setDropdownOpen] = useState(null);
  const [userData, setUserData] = useState({ name: 'HR Manager', avatar: null, company: '' });
  
  // Data States
  const [notifications, setNotifications] = useState([]);
  const [recentConversations, setRecentConversations] = useState([]); // Grouped messages
  
  // Counters
  const [unreadNotifCount, setUnreadNotifCount] = useState(0);
  const [unreadMsgCount, setUnreadMsgCount] = useState(0);
  
  const navigate = useNavigate();
  const dropdownRef = useRef(null);

  useEffect(() => {
    const fetchData = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // 1. Fetch Company/Profile Info
      const { data: profile } = await supabase
        .from('company_profiles')
        .select('name, logo_url')
        .eq('hr_id', user.id)
        .single();

      setUserData({
        name: profile?.name || user.email?.split('@')[0],
        avatar: profile?.logo_url || null,
        company: profile?.name || "Company"
      });

      // 2. Fetch Notifications (Only Unread or Recent)
      fetchNotifications(user.id);

      // 3. Fetch & Group Messages
      fetchMessages(user.id);
    };

    fetchData();
  }, []);

  const fetchNotifications = async (userId) => {
    const { data } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .eq('is_read', false) // Only showing unread in the "Quick View"
      .order('created_at', { ascending: false });

    setNotifications(data || []);
    setUnreadNotifCount(data?.length || 0);
  };

  const fetchMessages = async (userId) => {
    // Fetch raw messages where I am the receiver
    const { data } = await supabase
      .from('messages')
      .select(`
        id, 
        content, 
        created_at, 
        is_read,
        sender_id,
        sender:sender_id(full_name, avatar_url)
      `)
      .eq('receiver_id', userId)
      .order('created_at', { ascending: false }); // Newest first

    if (data) {
      // --- LOGIC: Group by Sender (Show only latest) ---
      const uniqueSenders = {};
      const grouped = [];
      let unreadCounter = 0;

      data.forEach(msg => {
        // Count total unreads before grouping
        if (!msg.is_read) unreadCounter++;

        // Only add if we haven't seen this sender yet
        if (!uniqueSenders[msg.sender_id]) {
          uniqueSenders[msg.sender_id] = true;
          grouped.push(msg);
        }
      });

      setRecentConversations(grouped.slice(0, 5)); // Keep top 5 conversations
      setUnreadMsgCount(unreadCounter);
    }
  };

  // --- ACTIONS ---

  const handleNotificationClick = async (notif) => {
    // 1. Mark as read in DB
    await supabase.from('notifications').update({ is_read: true }).eq('id', notif.id);
    
    // 2. Remove from local list (UI "Disappear" effect)
    setNotifications(prev => prev.filter(n => n.id !== notif.id));
    setUnreadNotifCount(prev => Math.max(0, prev - 1));
    
    // 3. Navigate (optional)
    // navigate('/hr/notifications'); 
  };

  const handleMessageClick = async (msg) => {
    // 1. Mark THIS specific message as read (optional, usually opening the chat does this)
    if (!msg.is_read) {
        await supabase.from('messages').update({ is_read: true }).eq('id', msg.id);
        setUnreadMsgCount(prev => Math.max(0, prev - 1));
    }

    // 2. Navigate to Messages page and OPEN this conversation
    // We pass the sender_id in state so the Messages page knows who to select
    navigate('/hr/messages', { state: { activeConvId: msg.sender_id } });
    setDropdownOpen(null);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  const toggleDropdown = (dropdown) => {
    setDropdownOpen(dropdownOpen === dropdown ? null : dropdown);
  };

  // Close dropdown when clicking outside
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
    <header className="bg-white shadow-sm z-30 relative">
      <div className="flex justify-between items-center p-4">
        
        {/* Left: Title & Toggle */}
        <div className="flex items-center">
          <button onClick={toggleSidebar} className="mr-4 text-gray-600 hover:text-gray-800 lg:hidden">
            <FaBars />
          </button>
          <h2 className="text-xl font-bold text-gray-800">{pageTitle}</h2>
        </div>
        
        {/* Right: Icons & Profile */}
        <div className="flex items-center space-x-4" ref={dropdownRef}>
          
          {/* --- NOTIFICATIONS ICON --- */}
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
                    <span className="text-xs bg-red-100 text-red-600 px-2 py-1 rounded-full font-medium">
                      {unreadNotifCount} New
                    </span>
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
                        className="p-4 border-b hover:bg-blue-50 cursor-pointer transition-colors group relative"
                      >
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="text-sm font-medium text-gray-800">{notif.message}</p>
                            <p className="text-xs text-gray-500 mt-1">
                              {new Date(notif.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                            </p>
                          </div>
                          {/* Red dot for unread inside list */}
                          {!notif.is_read && <div className="w-2 h-2 bg-blue-500 rounded-full mt-1"></div>}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
          
          {/* --- MESSAGES ICON --- */}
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
                        {/* Avatar */}
                        <div className="relative shrink-0">
                          {msg.sender?.avatar_url ? (
                             <img src={msg.sender.avatar_url} alt="User" className="w-10 h-10 rounded-full object-cover" />
                          ) : (
                             <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold">
                               {msg.sender?.full_name?.charAt(0) || <FaUser />}
                             </div>
                          )}
                          {/* Online Dot (Optional placeholder) */}
                          <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 border-2 border-white rounded-full"></span>
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-baseline mb-1">
                            <p className={`text-sm truncate ${!msg.is_read ? 'font-bold text-gray-900' : 'font-medium text-gray-700'}`}>
                              {msg.sender?.full_name || "Unknown"}
                            </p>
                            <span className="text-xs text-gray-400">
                              {new Date(msg.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                            </span>
                          </div>
                          <p className={`text-xs truncate ${!msg.is_read ? 'font-semibold text-gray-800' : 'text-gray-500'}`}>
                            {msg.content}
                          </p>
                        </div>
                        
                        {/* Unread Indicator Dot inside list */}
                        {!msg.is_read && (
                          <div className="w-2 h-2 bg-blue-600 rounded-full shrink-0"></div>
                        )}
                      </div>
                    ))
                  )}
                </div>
                <div className="p-3 border-t text-center bg-gray-50">
                  <button onClick={() => { navigate('/hr/messages'); setDropdownOpen(null); }} className="text-sm text-blue-600 font-medium hover:underline">
                    View All Messages
                  </button>
                </div>
              </div>
            )}
          </div>
          
          {/* --- PROFILE DROPDOWN --- */}
          <div className="relative border-l pl-4 ml-2">
            <button 
              onClick={() => toggleDropdown('profile')}
              className="flex items-center hover:bg-gray-50 rounded-full p-1 transition-colors"
            >
              {userData.avatar ? (
                <img 
                  src={userData.avatar} 
                  alt="Profile" 
                  className="rounded-full w-9 h-9 object-cover border border-gray-200"
                />
              ) : (
                <div className="w-9 h-9 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 border border-indigo-200">
                  <FaBuilding />
                </div>
              )}
              <span className="ml-3 font-medium text-sm text-gray-700 hidden md:block max-w-[100px] truncate">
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