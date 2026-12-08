import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminLayout from '../../component/admin/layout/AdminLayout';
import Card from '../../component/shared/Card';
import {
  FaSearch, FaIdCard, FaClipboardList, FaCalendarAlt, FaClock,
  FaSpinner, FaLock, FaCommentDots, FaEye, FaExclamationTriangle, FaUniversity
} from 'react-icons/fa';

const DailyLogs = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [campusName, setCampusName] = useState(null);
  const [logs, setLogs] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [regFilter, setRegFilter] = useState('');
  const [feedbackFilter, setFeedbackFilter] = useState('all');
  const [feedbackMap, setFeedbackMap] = useState({});
  const [savingLogId, setSavingLogId] = useState(null);

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const res = await fetch('https://interngo-backend-70jc.onrender.com/api/daily-logs/admin', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setCampusName(data.campusName || null);
        setLogs(data.logs || []);
        const map = {};
        (data.logs || []).forEach(l => {
          map[l.id] = l.adminFeedback || '';
        });
        setFeedbackMap(map);
      }
    } catch (error) {
      console.error('Error fetching admin daily logs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveFeedback = async (logId) => {
    const text = (feedbackMap[logId] || '').trim();
    if (!text) return alert('Please write feedback before submitting.');

    try {
      setSavingLogId(logId);
      const token = localStorage.getItem('token');
      const res = await fetch(`https://interngo-backend-70jc.onrender.com/api/daily-logs/admin/${logId}/feedback`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ adminFeedback: text })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save feedback');

      setLogs(prev =>
        prev.map(l =>
          l.id === logId
            ? {
                ...l,
                adminFeedback: data.log.adminFeedback,
                adminFeedbackAt: data.log.adminFeedbackAt,
                feedbackAdmin: data.log.feedbackAdmin
              }
            : l
        )
      );
      alert('Feedback saved! Visible to Company HR and the Student.');
    } catch (err) {
      alert(err.message);
    } finally {
      setSavingLogId(null);
    }
  };

  const filteredLogs = logs.filter(log => {
    const q = searchTerm.toLowerCase();
    const regQ = regFilter.trim().toLowerCase();
    const regNo = (log.student?.profile?.registrationNumber || '').toLowerCase();

    const matchesSearch =
      !q ||
      log.student?.fullName?.toLowerCase().includes(q) ||
      log.internship?.companyName?.toLowerCase().includes(q) ||
      log.tasks?.toLowerCase().includes(q) ||
      regNo.includes(q);

    const matchesReg = !regQ || regNo.includes(regQ);
    const hasFeedback = Boolean(log.adminFeedback);
    const matchesFeedback =
      feedbackFilter === 'all' ||
      (feedbackFilter === 'pending' && !hasFeedback) ||
      (feedbackFilter === 'given' && hasFeedback);

    return matchesSearch && matchesReg && matchesFeedback;
  });

  const getAttendanceBadge = (status) => {
    if (status === 'Present') {
      return <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">Present</span>;
    }
    if (status === 'Remote') {
      return <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">Remote</span>;
    }
    return <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">Absent</span>;
  };

  return (
    <AdminLayout
      pageTitle="Student Daily Logs"
      pageSubtitle={campusName ? `Read-only daily internship logs & feedback for ${campusName}` : 'Review intern daily logs for your university'}
    >
      {!loading && !campusName ? (
        <Card className="p-8 text-center border border-amber-200 bg-amber-50">
          <FaExclamationTriangle className="text-4xl text-amber-600 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-amber-900">Campus Name Not Configured</h3>
          <p className="text-sm text-amber-800 mt-1 mb-4">
            Please enter your university/campus name in Admin Settings first so you can view daily logs for students studying in your university.
          </p>
          <button
            onClick={() => navigate('/admin/settings')}
            className="px-5 py-2.5 bg-purple-600 text-white rounded-lg hover:bg-purple-700 font-medium text-sm"
          >
            Go to Admin Settings
          </button>
        </Card>
      ) : (
        <>
          {campusName && (
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-sm text-purple-800 bg-purple-50 border border-purple-200 px-4 py-2.5 rounded-xl">
              <span className="flex items-center gap-2">
                <FaUniversity />
                Showing daily logs strictly for students in: <strong>{campusName}</strong>
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs bg-white px-3 py-1 rounded-full border border-purple-200">
                <FaLock size={10} /> Read-Only Logs • Feedback Enabled
              </span>
            </div>
          )}

          <Card className="mb-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
              <div className="relative lg:col-span-4">
                <FaSearch className="absolute left-3 top-3.5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search student, company, or tasks..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div className="relative lg:col-span-4">
                <FaIdCard className="absolute left-3 top-3.5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Filter by Registration Number..."
                  value={regFilter}
                  onChange={(e) => setRegFilter(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div className="flex gap-2 flex-wrap lg:col-span-4 lg:justify-end">
                {[
                  { id: 'all', label: 'All Logs' },
                  { id: 'pending', label: 'Needs Feedback' },
                  { id: 'given', label: 'Feedback Given' }
                ].map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setFeedbackFilter(tab.id)}
                    className={`px-3.5 py-2 rounded-lg text-sm font-medium ${
                      feedbackFilter === tab.id
                        ? 'bg-purple-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
          </Card>

          {loading ? (
            <div className="py-12 text-center text-gray-500">
              <FaSpinner className="animate-spin inline mr-2" /> Loading daily logs...
            </div>
          ) : filteredLogs.length === 0 ? (
            <Card className="text-center py-12 text-gray-500">
              <FaClipboardList className="text-4xl text-gray-300 mx-auto mb-3" />
              No daily logs found for your university students.
            </Card>
          ) : (
            <div className="space-y-4">
              {filteredLogs.map(log => (
                <Card key={log.id} className="border border-gray-100">
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-3 pb-4 border-b border-gray-100">
                    <div>
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <h3 className="font-bold text-gray-800 text-lg">{log.student?.fullName}</h3>
                        <span className="text-xs px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-800 font-medium">
                          Reg: {log.student?.profile?.registrationNumber || 'N/A'}
                        </span>
                        {getAttendanceBadge(log.attendanceStatus)}
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-700 flex items-center gap-1">
                          <FaClock size={10} /> {Number(log.hoursWorked || 0)} hrs
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mt-1">
                        <strong>{log.internship?.companyName}</strong> — {log.internship?.title}
                        {log.hr?.fullName ? ` • Logged by HR: ${log.hr.fullName}` : ''}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-sm font-medium text-gray-700 flex items-center gap-1.5">
                        <FaCalendarAlt className="text-purple-600" /> {log.logDate}
                      </span>
                      <button
                        onClick={() => navigate(`/admin/students/${log.student?.id}`)}
                        className="px-3 py-1.5 bg-purple-50 text-purple-700 hover:bg-purple-100 rounded-lg text-xs font-medium inline-flex items-center gap-1"
                      >
                        <FaEye /> Student Profile
                      </button>
                    </div>
                  </div>

                  <div className="pt-4 space-y-3">
                    <div>
                      <p className="text-xs font-semibold uppercase text-gray-500 mb-1">
                        Tasks / Work Summary (Read-Only)
                      </p>
                      <p className="text-sm text-gray-800 whitespace-pre-line">{log.tasks}</p>
                    </div>

                    {log.hrRemarks && (
                      <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
                        <p className="text-xs font-semibold text-gray-600">HR Remarks</p>
                        <p className="text-sm text-gray-700">{log.hrRemarks}</p>
                      </div>
                    )}

                    <div className="bg-purple-50 border border-purple-200 rounded-lg p-3.5">
                      <label className="text-xs font-bold text-purple-900 flex items-center gap-1.5 mb-2">
                        <FaCommentDots /> University Admin Feedback (Visible to Company HR & Student)
                      </label>
                      <textarea
                        rows="2"
                        value={feedbackMap[log.id] || ''}
                        onChange={(e) => setFeedbackMap(prev => ({ ...prev, [log.id]: e.target.value }))}
                        placeholder="Write your feedback on this student's daily record..."
                        className="w-full px-3 py-2 text-sm bg-white border border-purple-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 mb-2"
                      />
                      <div className="flex justify-between items-center gap-2">
                        <span className="text-xs text-purple-700">
                          {log.adminFeedbackAt
                            ? `Feedback saved on ${new Date(log.adminFeedbackAt).toLocaleString()}`
                            : 'No feedback submitted yet'}
                        </span>
                        <button
                          onClick={() => handleSaveFeedback(log.id)}
                          disabled={savingLogId === log.id}
                          className="px-4 py-1.5 bg-purple-600 text-white text-xs font-medium rounded-lg hover:bg-purple-700 disabled:opacity-60"
                        >
                          {savingLogId === log.id ? 'Saving...' : log.adminFeedback ? 'Update Feedback' : 'Submit Feedback'}
                        </button>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </>
      )}
    </AdminLayout>
  );
};

export default DailyLogs;
