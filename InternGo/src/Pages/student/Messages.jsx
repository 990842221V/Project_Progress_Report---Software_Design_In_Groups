import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '../../supabaseClient';
import StudentLayout from '../../component/student/layout/StudentLayout';
import { FaPaperPlane, FaUserCircle, FaBuilding, FaSpinner, FaUser } from 'react-icons/fa';

const Messages = () => {
  const [loading, setLoading] = useState(true);
  const [conversations, setConversations] = useState([]);
  const [activeConvId, setActiveConvId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [currentUserId, setCurrentUserId] = useState(null);
  
  const messagesEndRef = useRef(null);

  useEffect(() => {
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      setCurrentUserId(user.id);
      fetchContacts(user.id);
    };
    init();
  }, []);

  useEffect(() => {
    if (activeConvId && currentUserId) {
      fetchMessages(activeConvId);
      
      const channel = supabase
        .channel('public:messages')
        .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, (payload) => {
          if (
            (payload.new.sender_id === activeConvId && payload.new.receiver_id === currentUserId) ||
            (payload.new.sender_id === currentUserId && payload.new.receiver_id === activeConvId)
          ) {
             if (payload.new.sender_id !== currentUserId) {
                setMessages(prev => [...prev, payload.new]);
                scrollToBottom();
             }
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
          internship:internship_id ( company_name, hr_id )
        `)
        .eq('student_id', userId);

      if (error) throw error;

      const uniqueHRs = [];
      const seenIds = new Set();

      data.forEach(app => {
        const hrId = app.internship.hr_id;
        if (!seenIds.has(hrId) && hrId) {
          seenIds.add(hrId);
          
          // --- FIX: GENERATE AVATAR FOR COMPANY ---
          const companyName = app.internship.company_name;
          const avatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(companyName)}&background=random`;

          uniqueHRs.push({
            id: hrId,
            name: companyName,
            avatar: avatarUrl, // No longer null
            role: "Recruiter"
          });
        }
      });

      setConversations(uniqueHRs);
      if (uniqueHRs.length > 0) setActiveConvId(uniqueHRs[0].id);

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

    const tempMessage = {
      id: Date.now(),
      sender_id: currentUserId,
      receiver_id: activeConvId,
      content: newMessage,
      created_at: new Date().toISOString()
    };

    setMessages(prev => [...prev, tempMessage]);
    setNewMessage('');
    scrollToBottom();

    try {
      const { error } = await supabase
        .from('messages')
        .insert({
          sender_id: currentUserId,
          receiver_id: activeConvId,
          content: tempMessage.content
        });

      if (error) throw error;
    } catch (error) {
      alert("Failed to send message");
      setMessages(prev => prev.filter(m => m.id !== tempMessage.id));
    }
  };

  const activeUser = conversations.find(c => c.id === activeConvId);

  return (
    <StudentLayout pageTitle="Messages">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-120px)]">
        {/* Contact List */}
        <div className="lg:col-span-1 bg-white rounded-lg shadow flex flex-col overflow-hidden">
          <div className="p-4 border-b">
            <div className="relative">
              <input type="text" placeholder="Search..." className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
          </div>
          <div className="overflow-y-auto flex-1">
            {loading ? (
              <div className="p-4 text-center text-gray-500"><FaSpinner className="animate-spin inline"/> Loading...</div>
            ) : conversations.length === 0 ? (
              <div className="p-4 text-center text-gray-500">No conversations found.</div>
            ) : (
              conversations.map((conv) => (
                <div
                  key={conv.id}
                  onClick={() => setActiveConvId(conv.id)}
                  className={`p-4 border-b hover:bg-gray-50 cursor-pointer transition-colors ${activeConvId === conv.id ? 'bg-blue-50 border-l-4 border-blue-500' : ''}`}
                >
                  <div className="flex items-center space-x-3">
                    <img src={conv.avatar} alt={conv.name} className="rounded-full w-12 h-12 object-cover bg-gray-200" />
                    <div>
                      <h4 className="font-semibold text-gray-900">{conv.name}</h4>
                      <p className="text-xs text-gray-500">{conv.role}</p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Chat Area */}
        <div className="lg:col-span-2 bg-white rounded-lg shadow flex flex-col overflow-hidden">
          {activeUser ? (
            <>
              {/* Header */}
              <div className="p-4 border-b bg-white shadow-sm flex items-center space-x-3 z-10">
                <img src={activeUser.avatar} alt={activeUser.name} className="rounded-full w-10 h-10 object-cover bg-gray-200" />
                <h3 className="font-bold text-gray-800">{activeUser.name}</h3>
              </div>

              {/* Messages */}
              <div className="flex-1 p-4 overflow-y-auto bg-gray-50">
                <div className="flex flex-col space-y-4">
                  {messages.map((msg) => {
                    const isMe = msg.sender_id === currentUserId;
                    
                    return (
                      <div 
                        key={msg.id} 
                        className={`flex w-full ${isMe ? 'justify-end' : 'justify-start'}`}
                      >
                        <div className={`flex max-w-[75%] ${isMe ? 'flex-row-reverse' : 'flex-row'} items-end gap-2`}>
                          
                          {/* Avatar */}
                          <div className="flex-shrink-0">
                            {isMe ? (
                              <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs"><FaUser /></div>
                            ) : (
                              <img src={activeUser.avatar} alt="avatar" className="w-8 h-8 rounded-full object-cover bg-gray-200" />
                            )}
                          </div>

                          {/* Bubble */}
                          <div className={`px-4 py-2 rounded-2xl shadow-sm relative ${
                            isMe 
                              ? 'bg-blue-600 text-white rounded-br-none' 
                              : 'bg-white text-gray-800 border border-gray-100 rounded-bl-none'
                          }`}>
                            <p className="text-sm leading-relaxed">{msg.content}</p>
                            <p className={`text-[10px] mt-1 text-right ${isMe ? 'text-blue-100' : 'text-gray-400'}`}>
                              {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  <div ref={messagesEndRef} />
                </div>
              </div>

              {/* Input */}
              <div className="p-4 border-t bg-white flex items-center space-x-3">
                <input
                  type="text"
                  placeholder="Type a message..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button 
                  onClick={handleSendMessage} 
                  disabled={!newMessage.trim()} 
                  className={`p-3 rounded-full text-white transition-colors ${
                    newMessage.trim() ? 'bg-blue-600 hover:bg-blue-700' : 'bg-gray-300 cursor-not-allowed'
                  }`}
                >
                  <FaPaperPlane />
                </button>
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
    </StudentLayout>
  );
};

export default Messages;