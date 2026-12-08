import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import StudentLayout from '../../component/student/layout/StudentLayout';
import { FaPaperPlane, FaSpinner, FaUser, FaSearch } from 'react-icons/fa';

const Messages = () => {
  const location = useLocation();
  const [loading, setLoading] = useState(true);
  const [conversations, setConversations] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeConvId, setActiveConvId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [currentUserId, setCurrentUserId] = useState(null);

  const messagesEndRef = useRef(null);

  useEffect(() => {
    const storedUserString = localStorage.getItem('user');
    if (storedUserString) {
      const user = JSON.parse(storedUserString);
      setCurrentUserId(user.id);
      fetchContacts();
    }
  }, []);

  useEffect(() => {
    if (location.state?.activeConvId) {
      setActiveConvId(location.state.activeConvId);
    }
  }, [location.state]);

  useEffect(() => {
    if (activeConvId && currentUserId) {
      fetchMessages(activeConvId);
    }
  }, [activeConvId, currentUserId]);

  const scrollToBottom = () => {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const fetchContacts = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await fetch('https://interngo-backend-70jc.onrender.com/api/messages/contacts', {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!response.ok) throw new Error('Failed to fetch contacts');
      let list = (await response.json()) || [];

      const passedId = location.state?.activeConvId;
      if (passedId && !list.some(c => c.id === passedId)) {
        if (location.state?.contactInfo) {
          list = [location.state.contactInfo, ...list];
        } else {
          const infoRes = await fetch(`https://interngo-backend-70jc.onrender.com/api/messages/contact/${passedId}`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          if (infoRes.ok) {
            const info = await infoRes.json();
            list = [info, ...list];
          }
        }
      }

      setConversations(list);

      if (passedId) {
        setActiveConvId(passedId);
      } else if (list.length > 0) {
        setActiveConvId(list[0].id);
      }
    } catch (error) {
      console.error('Error fetching contacts:', error);
      setConversations([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async (otherUserId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`https://interngo-backend-70jc.onrender.com/api/messages/${otherUserId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!response.ok) throw new Error('Failed to fetch messages');
      const data = await response.json();

      setMessages(data || []);
      setConversations(prev =>
        prev.map(c => (c.id === otherUserId ? { ...c, unreadCount: 0 } : c))
      );
      scrollToBottom();
    } catch (error) {
      console.error('Error fetching messages:', error);
      setMessages([]);
    }
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !activeConvId) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch('https://interngo-backend-70jc.onrender.com/api/messages/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          receiverId: activeConvId,
          content: newMessage.trim()
        })
      });

      if (!response.ok) throw new Error('Failed to send message');
      const newMsgData = await response.json();

      setMessages(prev => [...prev, newMsgData]);
      setConversations(prev =>
        prev.map(c => (c.id === activeConvId ? { ...c, lastMessage: newMsgData.content } : c))
      );
      setNewMessage('');
      scrollToBottom();
    } catch (error) {
      alert('Failed to send message.');
      console.error(error);
    }
  };

  const filteredConversations = conversations.filter(c =>
    c.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.role?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const activeUser = conversations.find(c => c.id === activeConvId);

  return (
    <StudentLayout pageTitle="Messages" pageSubtitle="Chat directly with recruiters">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-190px)] min-h-[500px]">
        <div className="lg:col-span-1 bg-white rounded-xl shadow-sm border border-gray-200 flex flex-col overflow-hidden">
          <div className="p-4 border-b">
            <div className="relative">
              <FaSearch className="absolute left-3 top-3 text-gray-400" />
              <input
                type="text"
                placeholder="Search contacts..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
          <div className="overflow-y-auto flex-1">
            {loading ? (
              <div className="p-6 text-center text-gray-500"><FaSpinner className="animate-spin inline mr-2" /> Loading...</div>
            ) : filteredConversations.length === 0 ? (
              <div className="p-6 text-center text-gray-500 text-sm">
                No conversations yet. Apply to an internship or click &quot;Message HR&quot; on an internship page.
              </div>
            ) : (
              filteredConversations.map((conv) => (
                <div
                  key={conv.id}
                  onClick={() => setActiveConvId(conv.id)}
                  className={`p-4 border-b hover:bg-gray-50 cursor-pointer transition-colors ${
                    activeConvId === conv.id ? 'bg-blue-50 border-l-4 border-blue-500' : ''
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <img
                      src={conv.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(conv.name || 'HR')}&background=random`}
                      alt={conv.name}
                      className="rounded-full w-12 h-12 object-cover bg-gray-200 flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-center">
                        <h4 className="font-semibold text-gray-900 truncate">{conv.name}</h4>
                        {conv.unreadCount > 0 && (
                          <span className="bg-blue-600 text-white text-xs px-2 py-0.5 rounded-full">
                            {conv.unreadCount}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-500 truncate">{conv.lastMessage || conv.role || 'Recruiter'}</p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200 flex flex-col overflow-hidden">
          {activeUser ? (
            <>
              <div className="p-4 border-b bg-white shadow-sm flex items-center space-x-3 z-10">
                <img
                  src={activeUser.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(activeUser.name || 'HR')}&background=random`}
                  alt={activeUser.name}
                  className="rounded-full w-10 h-10 object-cover bg-gray-200"
                />
                <div>
                  <h3 className="font-bold text-gray-800">{activeUser.name}</h3>
                  <p className="text-xs text-gray-500">{activeUser.role || 'Recruiter'}</p>
                </div>
              </div>

              <div className="flex-1 p-4 overflow-y-auto bg-gray-50">
                <div className="flex flex-col space-y-4">
                  {messages.length === 0 ? (
                    <div className="text-center text-gray-400 py-10 text-sm">
                      Start the conversation with {activeUser.name}!
                    </div>
                  ) : (
                    messages.map((msg) => {
                      const isMe = msg.senderId === currentUserId;
                      return (
                        <div key={msg.id} className={`flex w-full ${isMe ? 'justify-end' : 'justify-start'}`}>
                          <div className={`flex max-w-[75%] ${isMe ? 'flex-row-reverse' : 'flex-row'} items-end gap-2`}>
                            <div className="flex-shrink-0">
                              {isMe ? (
                                <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs"><FaUser /></div>
                              ) : (
                                <img
                                  src={activeUser.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(activeUser.name || 'HR')}&background=random`}
                                  alt="avatar"
                                  className="w-8 h-8 rounded-full object-cover bg-gray-200"
                                />
                              )}
                            </div>

                            <div className={`px-4 py-2 rounded-2xl shadow-sm relative ${
                              isMe
                                ? 'bg-blue-600 text-white rounded-br-none'
                                : 'bg-white text-gray-800 border border-gray-100 rounded-bl-none'
                            }`}>
                              <p className="text-sm leading-relaxed">{msg.content}</p>
                              <p className={`text-[10px] mt-1 text-right ${isMe ? 'text-blue-100' : 'text-gray-400'}`}>
                                {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </p>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                  <div ref={messagesEndRef} />
                </div>
              </div>

              <div className="p-4 border-t bg-white flex items-center space-x-3">
                <input
                  type="text"
                  placeholder="Type a message..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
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
