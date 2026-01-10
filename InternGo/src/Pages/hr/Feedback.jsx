import React, { useState, useEffect } from 'react';
import { supabase } from '../../supabaseClient';
import HRLayout from '../../component/hr/layout/HRLayout';
import { FaStar, FaComment, FaThumbsUp, FaCalendar, FaUser, FaFilter, FaSpinner } from 'react-icons/fa';

const Feedback = () => {
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [selectedFeedback, setSelectedFeedback] = useState(null);
  const [feedbackData, setFeedbackData] = useState([]);

  // Form State for Response
  const [responseText, setResponseText] = useState('');
  const [statusSelect, setStatusSelect] = useState('pending');

  // 1. Fetch Feedback Data
  useEffect(() => {
    fetchFeedback();
  }, []);

  // Update form inputs when a feedback item is selected
  useEffect(() => {
    if (selectedFeedback) {
      setResponseText(selectedFeedback.response || '');
      setStatusSelect(selectedFeedback.status || 'pending');
    }
  }, [selectedFeedback]);

  const fetchFeedback = async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('feedback')
        .select(`
          id,
          rating,
          category,
          status,
          comments,
          response,
          tags,
          created_at,
          student:users (
            full_name,
            avatar_url
          ),
          internship:internships!inner (
            title,
            department,
            hr_id
          )
        `)
        .eq('internship.hr_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Transform to match UI structure
      const formattedData = data.map(item => ({
        id: item.id,
        student: {
          name: item.student?.full_name || "Anonymous",
          avatar: item.student?.avatar_url || "https://via.placeholder.com/40",
          internship: item.internship?.title || "Internship",
          department: item.internship?.department || "General"
        },
        rating: item.rating,
        date: new Date(item.created_at).toLocaleDateString(),
        category: item.category,
        status: item.status,
        comments: item.comments,
        response: item.response,
        tags: item.tags || []
      }));

      setFeedbackData(formattedData);
    } catch (error) {
      console.error("Error fetching feedback:", error);
    } finally {
      setLoading(false);
    }
  };

  // 2. Submit Response
  const handleRespond = async () => {
    if (!selectedFeedback) return;

    try {
      const { error } = await supabase
        .from('feedback')
        .update({
          response: responseText,
          status: statusSelect
        })
        .eq('id', selectedFeedback.id);

      if (error) throw error;

      // Update Local State
      setFeedbackData(prev => prev.map(item => 
        item.id === selectedFeedback.id 
          ? { ...item, response: responseText, status: statusSelect }
          : item
      ));

      alert("Response sent successfully!");
      setSelectedFeedback(null); // Close form

    } catch (error) {
      console.error("Error sending response:", error);
      alert("Failed to send response.");
    }
  };

  // 3. Quick Status Change
  const handleStatusChange = async (feedbackId, newStatus) => {
    try {
      const { error } = await supabase
        .from('feedback')
        .update({ status: newStatus })
        .eq('id', feedbackId);

      if (error) throw error;

      setFeedbackData(prev => prev.map(item => 
        item.id === feedbackId ? { ...item, status: newStatus } : item
      ));
    } catch (error) {
      alert("Failed to update status");
    }
  };

  // --- Statistics Calculation ---
  const averageRating = feedbackData.length 
    ? (feedbackData.reduce((acc, curr) => acc + curr.rating, 0) / feedbackData.length).toFixed(1) 
    : 0;
  
  const pendingCount = feedbackData.filter(f => f.status === 'pending').length;
  const resolvedCount = feedbackData.filter(f => f.status === 'resolved').length;
  const responseRate = feedbackData.length 
    ? Math.round(((feedbackData.length - pendingCount) / feedbackData.length) * 100)
    : 0;

  // --- Helpers & Renderers (Unchanged UI) ---
  const categories = [
    { value: 'all', label: 'All Feedback' },
    { value: 'interview', label: 'Interview Process' },
    { value: 'onboarding', label: 'Onboarding' },
    { value: 'work_environment', label: 'Work Environment' },
    { value: 'project', label: 'Project Assignment' },
    { value: 'communication', label: 'Communication' }
  ];

  const statuses = [
    { value: 'pending', label: 'Pending', color: 'yellow' },
    { value: 'in_progress', label: 'In Progress', color: 'blue' },
    { value: 'resolved', label: 'Resolved', color: 'green' }
  ];

  const filteredFeedback = feedbackData.filter(fb => {
    if (filter === 'all') return true;
    if (filter === 'pending') return fb.status === 'pending';
    if (filter === 'resolved') return fb.status === 'resolved';
    return fb.category === filter;
  });

  const getStatusBadge = (status) => {
    const statusConfig = statuses.find(s => s.value === status);
    const colorMap = {
      yellow: "bg-yellow-100 text-yellow-800",
      blue: "bg-blue-100 text-blue-800",
      green: "bg-green-100 text-green-800"
    };
    
    return (
      <span className={`px-3 py-1 rounded-full text-xs font-medium ${colorMap[statusConfig?.color || 'yellow']}`}>
        {statusConfig?.label || status}
      </span>
    );
  };

  const getCategoryBadge = (category) => {
    const categoryConfig = categories.find(c => c.value === category);
    return (
      <span className="px-3 py-1 bg-gray-100 text-gray-800 rounded-full text-xs">
        {categoryConfig?.label || category}
      </span>
    );
  };

  const renderStars = (rating) => {
    return (
      <div className="flex items-center">
        {[1, 2, 3, 4, 5].map((star) => (
          <FaStar
            key={star}
            className={`${star <= rating ? 'text-yellow-500' : 'text-gray-300'}`}
          />
        ))}
        <span className="ml-2 font-medium">{Number(rating).toFixed(1)}</span>
      </div>
    );
  };

  return (
    <HRLayout pageTitle="Feedback">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Feedback List */}
        <div className="lg:col-span-2">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-800 mb-2">Student Feedback</h1>
            <p className="text-gray-600">Review and respond to student feedback</p>
          </div>

          {/* Filters */}
          <div className="bg-white rounded-lg shadow p-4 mb-6">
            <div className="flex flex-wrap gap-4">
              <div className="flex-1">
                <div className="flex items-center space-x-2">
                  <FaFilter className="text-gray-400" />
                  <span className="text-sm font-medium text-gray-600">Filter by:</span>
                </div>
              </div>
              
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setFilter('all')}
                  className={`px-4 py-2 rounded-lg ${
                    filter === 'all'
                      ? 'bg-primary text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  All Feedback
                </button>
                <button
                  onClick={() => setFilter('pending')}
                  className={`px-4 py-2 rounded-lg ${
                    filter === 'pending'
                      ? 'bg-yellow-500 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  Pending Response
                </button>
                <button
                  onClick={() => setFilter('resolved')}
                  className={`px-4 py-2 rounded-lg ${
                    filter === 'resolved'
                      ? 'bg-green-500 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  Resolved
                </button>
              </div>
            </div>
          </div>

          {/* Feedback List */}
          <div className="space-y-4">
            {loading ? (
               <div className="text-center py-10 text-gray-500"><FaSpinner className="animate-spin inline mr-2"/>Loading feedback...</div>
            ) : filteredFeedback.length === 0 ? (
               <div className="text-center py-10 bg-white rounded-lg shadow text-gray-500">No feedback found.</div>
            ) : (
              filteredFeedback.map((feedback) => (
                <div
                  key={feedback.id}
                  className="bg-white rounded-lg shadow p-6 hover:shadow-md transition-shadow"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-start space-x-4">
                      <img
                        src={feedback.student.avatar}
                        alt={feedback.student.name}
                        className="rounded-full w-14 h-14 object-cover"
                      />
                      <div>
                        <h3 className="font-semibold">{feedback.student.name}</h3>
                        <p className="text-gray-600 text-sm">{feedback.student.internship}</p>
                        <p className="text-gray-500 text-xs">{feedback.student.department}</p>
                      </div>
                    </div>
                    
                    <div className="flex flex-col items-end space-y-2">
                      {renderStars(feedback.rating)}
                      <div className="flex items-center space-x-2">
                        {getCategoryBadge(feedback.category)}
                        {getStatusBadge(feedback.status)}
                      </div>
                      <div className="flex items-center text-gray-500 text-sm">
                        <FaCalendar className="mr-2" />
                        {feedback.date}
                      </div>
                    </div>
                  </div>

                  {/* Feedback Content */}
                  <div className="mb-4">
                    <p className="text-gray-700 mb-3">{feedback.comments}</p>
                    
                    {/* Tags */}
                    <div className="flex flex-wrap gap-2 mb-4">
                      {feedback.tags.map((tag, index) => (
                        <span
                          key={index}
                          className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-xs"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>

                    {/* Response Section */}
                    {feedback.response ? (
                      <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded">
                        <div className="flex items-start mb-2">
                          <div className="bg-green-100 p-2 rounded-full mr-3">
                            <FaComment className="text-green-600" />
                          </div>
                          <div>
                            <h4 className="font-medium text-green-800">Your Response</h4>
                            <p className="text-green-700 mt-1">{feedback.response}</p>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 rounded">
                        <div className="flex items-center mb-2">
                          <FaComment className="text-yellow-600 mr-2" />
                          <h4 className="font-medium text-yellow-800">Response Required</h4>
                        </div>
                        <div className="flex space-x-2">
                          <button
                            onClick={() => setSelectedFeedback(feedback)}
                            className="px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600"
                          >
                            Write Response
                          </button>
                          <button
                            onClick={() => handleStatusChange(feedback.id, 'in_progress')}
                            className="px-4 py-2 border border-yellow-500 text-yellow-600 rounded-lg hover:bg-yellow-50"
                          >
                            Mark as In Progress
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex justify-between items-center">
                    <div className="flex space-x-3">
                      <button
                        onClick={() => setSelectedFeedback(feedback)}
                        className="text-primary hover:underline flex items-center"
                      >
                        <FaComment className="mr-2" />
                        {feedback.response ? 'Edit Response' : 'Respond'}
                      </button>
                      <button className="text-gray-600 hover:text-gray-800 flex items-center">
                        <FaThumbsUp className="mr-2" />
                        Helpful
                      </button>
                    </div>
                    
                    <div className="flex space-x-2">
                      {!feedback.response && (
                        <button
                          onClick={() => handleStatusChange(feedback.id, 'resolved')}
                          className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600"
                        >
                          Mark as Resolved
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Column - Statistics and Response Form */}
        <div className="space-y-6">
          {/* Feedback Statistics */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4">Feedback Overview</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Average Rating</p>
                  <h4 className="text-2xl font-bold">{averageRating}</h4>
                </div>
                <div className="bg-yellow-100 p-3 rounded-full">
                  <FaStar className="text-yellow-500 text-xl" />
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Pending Responses</span>
                  <span className="font-medium">{pendingCount}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Resolved Total</span>
                  <span className="font-medium">{resolvedCount}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Response Rate</span>
                  <span className="font-medium">{responseRate}%</span>
                </div>
              </div>
            </div>
          </div>

          {/* Response Form */}
          {selectedFeedback && (
            <div className="bg-white rounded-lg shadow p-6 sticky top-6">
              <h3 className="text-lg font-semibold mb-4">
                Respond to {selectedFeedback.student.name}
              </h3>
              
              <div className="mb-4">
                <p className="text-gray-700 mb-2">{selectedFeedback.comments}</p>
                <div className="flex items-center text-sm text-gray-500">
                  <FaUser className="mr-2" />
                  {selectedFeedback.student.internship}
                </div>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Your Response
                  </label>
                  <textarea
                    rows="4"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="Type your response here..."
                    value={responseText}
                    onChange={(e) => setResponseText(e.target.value)}
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Update Status
                  </label>
                  <select 
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    value={statusSelect}
                    onChange={(e) => setStatusSelect(e.target.value)}
                  >
                    <option value="pending">Pending</option>
                    <option value="in_progress">In Progress</option>
                    <option value="resolved">Resolved</option>
                  </select>
                </div>
                
                <div className="flex space-x-3">
                  <button
                    onClick={handleRespond}
                    className="flex-1 bg-primary text-white py-2 rounded-lg hover:bg-secondary"
                  >
                    Send Response
                  </button>
                  <button
                    onClick={() => setSelectedFeedback(null)}
                    className="flex-1 border border-gray-300 py-2 rounded-lg hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Feedback Tips */}
          {!selectedFeedback && (
            <div className="bg-blue-50 rounded-lg shadow p-6">
                <h3 className="text-lg font-semibold text-blue-800 mb-3">Response Tips</h3>
                <ul className="space-y-2 text-sm text-blue-700">
                <li className="flex items-start">
                    <FaComment className="mt-1 mr-2 flex-shrink-0" />
                    <span>Acknowledge the student's feedback</span>
                </li>
                <li className="flex items-start">
                    <FaComment className="mt-1 mr-2 flex-shrink-0" />
                    <span>Be specific about any actions you'll take</span>
                </li>
                <li className="flex items-start">
                    <FaComment className="mt-1 mr-2 flex-shrink-0" />
                    <span>Respond within 48 hours when possible</span>
                </li>
                <li className="flex items-start">
                    <FaComment className="mt-1 mr-2 flex-shrink-0" />
                    <span>Thank them for their constructive feedback</span>
                </li>
                </ul>
            </div>
          )}
        </div>
      </div>
    </HRLayout>
  );
};

export default Feedback;