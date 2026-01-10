import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '../../supabaseClient';
import HRLayout from '../../component/hr/layout/HRLayout';
import { FaSearch, FaPaperPlane, FaUserCircle, FaSpinner } from 'react-icons/fa';
// 1. ADD useLocation HERE
import { useLocation } from 'react-router-dom';

const Messages = () => {
  const [loading, setLoading] = useState(true);
  const [conversations, setConversations] = useState([]);
  const [activeConvId, setActiveConvId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [currentUserId, setCurrentUserId] = useState(null);
  
  const messagesEndRef = useRef(null);
  // 2. INITIALIZE LOCATION HOOK
  const location = useLocation();

  useEffect(() => {
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      setCurrentUserId(user.id);
      // Pass the user ID to fetch contacts
      fetchContacts(user.id);
    };
    init();
  }, []);

  // 3. LISTEN FOR LOCATION CHANGES (If you click navbar while already on the page)
  useEffect(() => {
    if (location.state?.activeConvId) {
      setActiveConvId(location.state.activeConvId);
    }
  }, [location.state]);

  useEffect(() => {
    if (activeConvId && currentUserId) {
      fetchMessages(activeConvId);
      
      const channel = supabase
        .channel('public:messages')
        .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, (payload) => {
           // Logic to update UI in real-time
           if (payload.new.receiver_id === currentUserId && payload.new.sender_id === activeConvId) {
              setMessages(prev => [...prev, payload.new]);
              scrollToBottom();
           }
        })
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [activeConvId, currentUserId]);

  const scrollToBottom = () => {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  };

  const fetchContacts = async (userId) => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('applications')
        .select(`
          student:student_id ( id, full_name, avatar_url, email ),
          internship:internship_id ( title, hr_id )
        `)
        .eq('internship.hr_id', userId);

      if (error) throw error;

      const uniqueStudents = [];
      const seenIds = new Set();

      data.forEach(app => {
        if (!seenIds.has(app.student.id)) {
          seenIds.add(app.student.id);
          uniqueStudents.push({
            id: app.student.id,
            name: app.student.full_name || app.student.email,
            avatar: app.student.avatar_url,
            role: `Applicant: ${app.internship.title}`,
          });
        }
      });

      setConversations(uniqueStudents);

      // ---------------------------------------------------------
      // 4. CRITICAL FIX: CHECK NAV STATE BEFORE DEFAULTING
      // ---------------------------------------------------------
      const passedId = location.state?.activeConvId;
      
      // If Navbar passed an ID, use it. Otherwise, default to first user.
      if (passedId) {
        setActiveConvId(passedId);
      } else if (uniqueStudents.length > 0) {
        setActiveConvId(uniqueStudents[0].id);
      }

    } catch (error) {
      console.error("Error fetching contacts:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async (otherUserId) => {
    try {
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .or(`and(sender_id.eq.${currentUserId},receiver_id.eq.${otherUserId}),and(sender_id.eq.${otherUserId},receiver_id.eq.${currentUserId})`)
        .order('created_at', { ascending: true });

      if (error) throw error;
      setMessages(data || []);
      scrollToBottom();
    } catch (error) {
      console.error("Error fetching messages:", error);
    }
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !activeConvId) return;

    try {
      const { data, error } = await supabase
        .from('messages')
        .insert({
          sender_id: currentUserId,
          receiver_id: activeConvId,
          content: newMessage
        })
        .select();

      if (error) throw error;

      if (data && data.length > 0) {
        setMessages(prev => [...prev, data[0]]);
        scrollToBottom();
      }
      
      setNewMessage('');

    } catch (error) {
      alert("Failed to send message");
      console.error(error);
    }
  };

  // 5. SAFEGUARD: If the passed ID isn't in 'conversations', create a temp user object
  // This prevents the chat from being blank if the student hasn't applied yet but sent a message
  let activeUser = conversations.find(c => c.id === activeConvId);
  
  // Optional: Fallback if user is not in the list (e.g., deleted application)
  if (!activeUser && activeConvId) {
     activeUser = { name: "Loading User...", role: "Student" }; 
     // You could add a separate fetch here to get user details if not found in applications
  }

  return (
    <HRLayout pageTitle="Messages">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-120px)]">
        {/* List */}
        <div className="lg:col-span-1 bg-white rounded-lg shadow flex flex-col overflow-hidden">
          <div className="p-4 border-b">
            <div className="relative">
              <FaSearch className="absolute left-3 top-3 text-gray-400" />
              <input type="text" placeholder="Search..." className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
          </div>
          <div className="overflow-y-auto flex-1">
            {loading ? (
              <div className="p-4 text-center text-gray-500"><FaSpinner className="animate-spin inline"/> Loading...</div>
            ) : conversations.length === 0 ? (
              <div className="p-4 text-center text-gray-500">No applicants found.</div>
            ) : (
              conversations.map((conv) => (
                <div
                  key={conv.id}
                  onClick={() => setActiveConvId(conv.id)}
                  className={`p-4 border-b hover:bg-gray-50 cursor-pointer transition-colors ${activeConvId === conv.id ? 'bg-blue-50 border-l-4 border-blue-500' : ''}`}
                >
                  <div className="flex items-center space-x-3">
                    <div className="relative">
                      {conv.avatar ? (
                        <img src={conv.avatar} alt={conv.name} className="rounded-full w-12 h-12 object-cover" />
                      ) : <FaUserCircle className="w-12 h-12 text-gray-300" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-gray-900 truncate">{conv.name}</h4>
                      <p className="text-xs text-gray-500 truncate">{conv.role}</p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Chat */}
        <div className="lg:col-span-2 bg-white rounded-lg shadow flex flex-col overflow-hidden">
          {activeUser ? (
            <>
              <div className="p-4 border-b flex justify-between items-center bg-gray-50">
                <div className="flex items-center space-x-3">
                  {activeUser.avatar ? (
                    <img src={activeUser.avatar} alt={activeUser.name} className="rounded-full w-10 h-10 object-cover" />
                  ) : <FaUserCircle className="w-10 h-10 text-gray-300" />}
                  <div>
                    <h3 className="font-semibold text-gray-800">{activeUser.name}</h3>
                    <p className="text-xs text-gray-500">Applicant</p>
                  </div>
                </div>
              </div>

              <div className="flex-1 p-4 overflow-y-auto bg-gray-50">
                <div className="space-y-4">
                  {messages.map((msg) => {
                    const isMe = msg.sender_id === currentUserId;
                    return (
                      <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[70%] px-4 py-2 rounded-lg shadow-sm ${
                          isMe
                            ? 'bg-blue-600 text-white rounded-tr-none' 
                            : 'bg-white text-gray-800 rounded-tl-none'
                        }`}>
                          <p className="text-sm">{msg.content}</p>
                          <p className={`text-[10px] mt-1 text-right ${isMe ? 'text-blue-200' : 'text-gray-400'}`}>
                            {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                  <div ref={messagesEndRef} />
                </div>
              </div>

              <div className="p-4 border-t bg-white">
                <div className="flex items-center space-x-3">
                  <input
                    type="text"
                    placeholder="Type a message..."
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                    className="flex-1 px-4 py-3 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button onClick={handleSendMessage} disabled={!newMessage.trim()} className="p-3 rounded-full text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300">
                    <FaPaperPlane />
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-gray-400">
              <FaPaperPlane className="text-6xl mb-4 text-gray-200" />
              <p>Select a conversation</p>
            </div>
          )}
        </div>
      </div>
    </HRLayout>
  );
};

export default Messages;