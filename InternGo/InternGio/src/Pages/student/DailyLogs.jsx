import React, { useState, useEffect } from 'react';
import StudentLayout from '../../component/student/layout/StudentLayout';
import Card from '../../component/shared/Card';
import {
  FaClipboardList, FaCalendarAlt, FaClock, FaBuilding,
  FaUserShield, FaCheckCircle, FaSpinner, FaSearch, FaCommentDots
} from 'react-icons/fa';

const DailyLogs = () => {
  const [loading, setLoading] = useState(true);
  const [acceptedInternships, setAcceptedInternships] = useState([]);
  const [logs, setLogs] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedInternshipId, setSelectedInternshipId] = useState('all');

  useEffect(() => {
    fetchDailyLogs();
  }, []);

  const fetchDailyLogs = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      if (!token) return;

      const res = await fetch('https://interngo-backend-70jc.onrender.com/api/daily-logs/student', {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.ok) {
        const data = await res.json();
        setAcceptedInternships(data.acceptedInternships || []);
        setLogs(data.logs || []);
      }
    } catch (error) {
      console.error('Error fetching student daily logs:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredLogs = logs.filter((log) => {
    const matchesInternship =
      selectedInternshipId === 'all' || log.internshipId === selectedInternshipId;
    const q = searchTerm.toLowerCase();
    const matchesSearch =
      !q ||
      log.tasks?.toLowerCase().includes(q) ||
      log.hrRemarks?.toLowerCase().includes(q) ||
      log.adminFeedback?.toLowerCase().includes(q) ||
      log.logDate?.includes(q) ||
      log.internship?.companyName?.toLowerCase().includes(q);
    return matchesInternship && matchesSearch;
  });

  const totalHours = filteredLogs.reduce((sum, l) => sum + Number(l.hoursWorked || 0), 0);
  const reviewedCount = filteredLogs.filter((l) => Boolean(l.adminFeedback)).length;

  const getAttendanceBadge = (status) => {
    if (status === 'Present') {
      return <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">Present</span>;
    }
    if (status === 'Remote') {
      return <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">Remote</span>;
    }
    return <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">Absent</span>;
  };

  return (
    <StudentLayout
      pageTitle="Daily Internship Logs"
      pageSubtitle="View daily progress records logged by your company HR and feedback from your university admin"
    >
      {loading ? (
        <div className="flex justify-center items-center h-64">
          <FaSpinner className="animate-spin text-3xl text-blue-600" />
        </div>
      ) : (
        <div className="space-y-6">
          {/* Summary Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="p-5 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center text-xl">
                <FaBuilding />
              </div>
              <div>
                <p className="text-xs text-gray-500">Accepted Internships</p>
                <p className="text-2xl font-bold text-gray-800">{acceptedInternships.length}</p>
              </div>
            </Card>
            <Card className="p-5 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center text-xl">
                <FaClipboardList />
              </div>
              <div>
                <p className="text-xs text-gray-500">Total Daily Records</p>
                <p className="text-2xl font-bold text-gray-800">{filteredLogs.length}</p>
              </div>
            </Card>
            <Card className="p-5 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-green-100 text-green-600 flex items-center justify-center text-xl">
                <FaClock />
              </div>
              <div>
                <p className="text-xs text-gray-500">Logged Hours</p>
                <p className="text-2xl font-bold text-gray-800">{totalHours.toFixed(1)} hrs</p>
              </div>
            </Card>
            <Card className="p-5 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center text-xl">
                <FaUserShield />
              </div>
              <div>
                <p className="text-xs text-gray-500">University Feedback</p>
                <p className="text-2xl font-bold text-gray-800">{reviewedCount}</p>
              </div>
            </Card>
          </div>

          {/* Filter Bar */}
          <Card>
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <FaSearch className="absolute left-3 top-3.5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search logs by date, tasks, HR remarks, or admin feedback..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              {acceptedInternships.length > 0 && (
                <select
                  value={selectedInternshipId}
                  onChange={(e) => setSelectedInternshipId(e.target.value)}
                  className="px-4 py-2.5 border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All Internships</option>
                  {acceptedInternships.map((app) => (
                    <option key={app.id} value={app.internshipId}>
                      {app.internship?.companyName} — {app.internship?.title}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </Card>

          {/* Log List */}
          {acceptedInternships.length === 0 && logs.length === 0 ? (
            <Card className="text-center py-14">
              <FaClipboardList className="text-5xl text-gray-300 mx-auto mb-3" />
              <h3 className="text-lg font-semibold text-gray-700">No Active Accepted Internship Yet</h3>
              <p className="text-sm text-gray-500 mt-1">
                Once a company HR accepts your application and records daily logs, your daily logbook and university admin feedback will appear here.
              </p>
            </Card>
          ) : filteredLogs.length === 0 ? (
            <Card className="text-center py-12 text-gray-500">
              No daily log entries recorded yet.
            </Card>
          ) : (
            <div className="space-y-4">
              {filteredLogs.map((log) => (
                <Card key={log.id} className="border border-gray-100">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-gray-100">
                    <div>
                      <div className="flex items-center gap-3 flex-wrap">
                        <span className="inline-flex items-center gap-1.5 font-bold text-gray-800 text-base">
                          <FaCalendarAlt className="text-blue-600" />
                          {new Date(log.logDate + 'T00:00:00').toLocaleDateString(undefined, {
                            weekday: 'short', year: 'numeric', month: 'short', day: 'numeric'
                          })}
                        </span>
                        {getAttendanceBadge(log.attendanceStatus)}
                        <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
                          {Number(log.hoursWorked || 0)} hrs
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mt-1">
                        <span className="font-medium text-gray-800">{log.internship?.companyName}</span>
                        {log.internship?.title ? ` • ${log.internship.title}` : ''}
                        {log.hr?.fullName ? ` • Logged by HR: ${log.hr.fullName}` : ''}
                      </p>
                    </div>
                  </div>

                  <div className="py-4 space-y-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-1">
                        Tasks / Work Summary (Recorded by HR)
                      </p>
                      <p className="text-sm text-gray-800 whitespace-pre-line">{log.tasks}</p>
                    </div>

                    {log.hrRemarks && (
                      <div className="bg-blue-50/70 border border-blue-100 rounded-lg p-3">
                        <p className="text-xs font-semibold text-blue-800 mb-1">HR Remarks</p>
                        <p className="text-sm text-blue-900">{log.hrRemarks}</p>
                      </div>
                    )}

                    {log.adminFeedback ? (
                      <div className="bg-purple-50 border-l-4 border-purple-500 rounded-r-lg p-3.5">
                        <div className="flex items-center justify-between gap-2 mb-1 flex-wrap">
                          <span className="text-xs font-bold text-purple-800 flex items-center gap-1.5">
                            <FaCommentDots /> University Admin Feedback
                            {log.feedbackAdmin?.campusName ? ` (${log.feedbackAdmin.campusName})` : ''}
                          </span>
                          {log.adminFeedbackAt && (
                            <span className="text-xs text-purple-600 flex items-center gap-1">
                              <FaCheckCircle /> {new Date(log.adminFeedbackAt).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-purple-900 whitespace-pre-line">{log.adminFeedback}</p>
                      </div>
                    ) : (
                      <p className="text-xs text-gray-400 italic">
                        Awaiting University Admin feedback on this daily record.
                      </p>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}
    </StudentLayout>
  );
};

export default DailyLogs;
