import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom'; 
import StudentLayout from '../../component/student/layout/StudentLayout';
import { FaStar, FaPaperPlane, FaHistory, FaComment, FaBuilding, FaSpinner } from 'react-icons/fa';

const Feedback = () => {
  const location = useLocation(); 
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  
  // Data State
  const [myApplications, setMyApplications] = useState([]); 
  const [feedbackHistory, setFeedbackHistory] = useState([]);

  // Form State
  const [selectedAppId, setSelectedAppId] = useState('');
  const [rating, setRating] = useState(0);
  const [category, setCategory] = useState('interview');
  const [comments, setComments] = useState('');
  const [hoverRating, setHoverRating] = useState(0);

  useEffect(() => {
    fetchData();
  }, []);

  // Smart Selection: Selects the internship if you clicked "Feedback" from the table
  useEffect(() => {
    if (location.state?.applicationId && myApplications.length > 0) {
      setSelectedAppId(location.state.applicationId);
    }
  }, [location.state, myApplications]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      if (!token) return;

      // 1. Fetch Applications (to populate the dropdown)
      const appsResponse = await fetch('https://interngo-backend-70jc.onrender.com/api/applications/student', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      let appsData = [];
      if (appsResponse.ok) {
        const apps = await appsResponse.json();
        // Map to match the UI structure expectations
        appsData = apps.map(app => ({
          id: app.id,
          internship: {
            id: app.internshipId,
            title: app.internship?.title,
            company_name: app.internship?.companyName
          }
        }));
        setMyApplications(appsData || []);
      }

      // 2. Fetch History
      const historyResponse = await fetch('https://interngo-backend-70jc.onrender.com/api/feedback/student', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (historyResponse.ok) {
        const history = await historyResponse.json();
        const formattedHistory = history.map(item => ({
          ...item,
          internship: {
            title: item.internship?.title,
            company_name: item.internship?.companyName
          }
        }));
        setFeedbackHistory(formattedHistory || []);
      } else {
        setFeedbackHistory([]);
      }

    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedAppId || rating === 0) {
      alert("Please select an internship and provide a rating.");
      return;
    }

    try {
      setSubmitting(true);
      const token = localStorage.getItem('token');
      
      const selectedApp = myApplications.find(app => app.id === selectedAppId);
      if (!selectedApp) throw new Error("Invalid selection");

      const payload = {
        internshipId: selectedApp.internship.id,
        rating: rating,
        category: category,
        comments: comments,
        status: 'pending',
        tags: [category]
      };

      const response = await fetch('https://interngo-backend-70jc.onrender.com/api/feedback', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) throw new Error("Failed to submit feedback");

      alert("Feedback submitted successfully!");
      setRating(0);
      setComments('');
      setSelectedAppId('');
      fetchData(); // Refresh list

    } catch (error) {
      alert("Error submitting feedback: " + error.message + " (Backend route might not be set up yet)");
    } finally {
      setSubmitting(false);
    }
  };

  const renderStars = (currentRating, interactive = false) => {
    return (
      <div className="flex space-x-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <FaStar
            key={star}
            className={`text-2xl transition-colors ${
              interactive ? 'cursor-pointer' : ''
            } ${
              star <= (interactive ? (hoverRating || rating) : currentRating)
                ? 'text-yellow-400'
                : 'text-gray-300'
            }`}
            onMouseEnter={() => interactive && setHoverRating(star)}
            onMouseLeave={() => interactive && setHoverRating(0)}
            onClick={() => interactive && setRating(star)}
          />
        ))}
      </div>
    );
  };

  const getStatusBadge = (status) => {
    const colors = {
      pending: "bg-yellow-100 text-yellow-800",
      in_progress: "bg-blue-100 text-blue-800",
      resolved: "bg-green-100 text-green-800"
    };
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${colors[status] || 'bg-gray-100'}`}>
        {status?.replace('_', ' ').toUpperCase()}
      </span>
    );
  };

  return (
    <StudentLayout pageTitle="Feedback" pageSubtitle="Share your interview and internship experiences">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* LEFT: Submit Form */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
              <FaPaperPlane className="mr-3 text-blue-600" />
              Submit New Feedback
            </h2>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Which internship is this for?</label>
                <div className="relative">
                  <select
                    value={selectedAppId}
                    onChange={(e) => setSelectedAppId(e.target.value)}
                    className="w-full pl-4 pr-10 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white outline-none"
                    required
                  >
                    <option value="">-- Select an Internship --</option>
                    {myApplications.map(app => (
                      <option key={app.id} value={app.id}>
                        {app.internship.company_name} - {app.internship.title}
                      </option>
                    ))}
                  </select>
                  <FaBuilding className="absolute right-3 top-3.5 text-gray-400 pointer-events-none" />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Rating</label>
                  {renderStars(rating, true)}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  >
                    <option value="interview">Interview Process</option>
                    <option value="onboarding">Onboarding</option>
                    <option value="work_environment">Work Environment</option>
                    <option value="project">Project / Tasks</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Your Experience</label>
                <textarea
                  value={comments}
                  onChange={(e) => setComments(e.target.value)}
                  rows="4"
                  placeholder="Share your experience..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  required
                ></textarea>
              </div>

              <button
                type="submit"
                disabled={submitting || myApplications.length === 0}
                className={`w-full py-3 px-4 rounded-lg text-white font-medium transition-colors ${
                  submitting || myApplications.length === 0
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-blue-600 hover:bg-blue-700'
                }`}
              >
                {submitting ? 'Submitting...' : 'Submit Feedback'}
              </button>
            </form>
          </div>
        </div>

        {/* RIGHT: History */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 h-full">
            <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
              <FaHistory className="mr-3 text-gray-500" />
              My History
            </h2>
            
            <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
              {loading ? (
                <div className="flex justify-center py-8"><FaSpinner className="animate-spin text-blue-600" /></div>
              ) : feedbackHistory.length === 0 ? (
                <p className="text-center py-8 text-gray-500">No feedback submitted yet.</p>
              ) : (
                feedbackHistory.map((item) => (
                  <div key={item.id} className="p-4 bg-gray-50 rounded-lg border border-gray-100">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h4 className="font-bold text-gray-800 text-sm">{item.internship?.company_name}</h4>
                        <p className="text-xs text-gray-500 capitalize">{item.category?.replace('_', ' ')}</p>
                      </div>
                      {getStatusBadge(item.status)}
                    </div>
                    <div className="mb-2">{renderStars(item.rating)}</div>
                    <p className="text-sm text-gray-600 mb-3 italic">"{item.comments}"</p>
                    {item.response && (
                      <div className="bg-green-50 p-3 rounded border-l-4 border-green-400 mt-2">
                        <div className="flex items-center mb-1 text-green-800 text-xs font-bold">
                          <FaComment className="mr-1" /> HR Response:
                        </div>
                        <p className="text-xs text-green-700">{item.response}</p>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

      </div>
    </StudentLayout>
  );
};

export default Feedback;