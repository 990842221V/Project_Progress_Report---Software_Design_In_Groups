import React, { useState, useEffect, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import HRLayout from '../../component/hr/layout/HRLayout';
import {
  FaClipboardList, FaPlus, FaCalendarAlt, FaClock, FaEdit, FaTrash,
  FaSpinner, FaCheckCircle, FaUserGraduate, FaCommentDots, FaSearch
} from 'react-icons/fa';

const todayStr = () => new Date().toISOString().split('T')[0];

const DailyLogs = () => {
  const location = useLocation();
  const initialAppId = new URLSearchParams(location.search).get('applicationId') || '';

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [acceptedInterns, setAcceptedInterns] = useState([]);
  const [logs, setLogs] = useState([]);
  const [selectedAppId, setSelectedAppId] = useState(initialAppId);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingLogId, setEditingLogId] = useState(null);

  const [form, setForm] = useState({
    applicationId: initialAppId,
    logDate: todayStr(),
    attendanceStatus: 'Present',
    hoursWorked: '8',
    tasks: '',
    hrRemarks: ''
  });

  useEffect(() => {
    const qAppId = new URLSearchParams(location.search).get('applicationId') || '';
    if (qAppId) {
      setSelectedAppId(qAppId);
      setForm((prev) => ({ ...prev, applicationId: qAppId }));
    }
  }, [location.search]);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      if (!token) return;

      const [internsRes, logsRes] = await Promise.all([
        fetch('https://interngo-backend-70jc.onrender.com/api/daily-logs/hr/interns', {
          headers: { Authorization: `Bearer ${token}` }
        }),
        fetch('https://interngo-backend-70jc.onrender.com/api/daily-logs/hr', {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);

      if (internsRes.ok) {
        const internData = await internsRes.json();
        setAcceptedInterns(internData);
        setForm((prev) =>
          !prev.applicationId && internData.length > 0 && !initialAppId
            ? { ...prev, applicationId: internData[0].id }
            : prev
        );
      }
      if (logsRes.ok) {
        setLogs(await logsRes.json());
      }
    } catch (error) {
      console.error('Error loading HR daily logs:', error);
    } finally {
      setLoading(false);
    }
  }, [initialAppId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const resetForm = (keepAppId = true) => {
    setEditingLogId(null);
    setForm((prev) => ({
      applicationId: keepAppId ? (prev.applicationId || selectedAppId || acceptedInterns[0]?.id || '') : '',
      logDate: todayStr(),
      attendanceStatus: 'Present',
      hoursWorked: '8',
      tasks: '',
      hrRemarks: ''
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.applicationId || !form.logDate || !form.tasks.trim()) {
      alert('Please select an accepted intern, date, and enter tasks summary.');
      return;
    }

    try {
      setSubmitting(true);
      const token = localStorage.getItem('token');
      const url = editingLogId
        ? `https://interngo-backend-70jc.onrender.com/api/daily-logs/hr/${editingLogId}`
        : 'https://interngo-backend-70jc.onrender.com/api/daily-logs/hr';
      const method = editingLogId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(form)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save daily log');

      alert(data.message || 'Daily log saved!');
      resetForm(true);
      await fetchData();
    } catch (error) {
      alert(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (log) => {
    setEditingLogId(log.id);
    setForm({
      applicationId: log.applicationId,
      logDate: log.logDate,
      attendanceStatus: log.attendanceStatus || 'Present',
      hoursWorked: String(log.hoursWorked ?? 8),
      tasks: log.tasks || '',
      hrRemarks: log.hrRemarks || ''
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (logId) => {
    if (!window.confirm('Delete this daily log record?')) return;
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`https://interngo-backend-70jc.onrender.com/api/daily-logs/hr/${logId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to delete log');
      setLogs((prev) => prev.filter((l) => l.id !== logId));
      await fetchData();
    } catch (error) {
      alert(error.message);
    }
  };

  const filteredLogs = logs.filter((log) => {
    const matchesIntern = !selectedAppId || log.applicationId === selectedAppId;
    const q = searchTerm.toLowerCase();
    const matchesSearch =
      !q ||
      log.student?.fullName?.toLowerCase().includes(q) ||
      log.student?.profile?.registrationNumber?.toLowerCase().includes(q) ||
      log.student?.profile?.university?.toLowerCase().includes(q) ||
      log.tasks?.toLowerCase().includes(q) ||
      log.logDate?.includes(q);
    return matchesIntern && matchesSearch;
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
    <HRLayout pageTitle="Intern Daily Logs">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Intern Daily Logs</h1>
        <p className="text-gray-600">
          Record daily attendance and tasks for accepted interns, and view feedback from their university admin
        </p>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <FaSpinner className="animate-spin text-3xl text-blue-600" />
        </div>
      ) : acceptedInterns.length === 0 ? (
        <div className="bg-white rounded-xl shadow p-12 text-center">
          <FaUserGraduate className="text-5xl text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-800">No Accepted Interns Yet</h3>
          <p className="text-sm text-gray-500 mt-1">
            Daily logs become available once you accept a student&apos;s application in the Applications page.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* LEFT: Record / Edit Daily Log Form */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white rounded-xl shadow p-6">
              <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                <FaPlus className="text-blue-600" />
                {editingLogId ? 'Edit Daily Log' : 'Record Daily Log'}
              </h2>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Accepted Intern</label>
                  <select
                    value={form.applicationId}
                    disabled={Boolean(editingLogId)}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, applicationId: e.target.value }));
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                    required
                  >
                    <option value="">-- Select Accepted Intern --</option>
                    {acceptedInterns.map((app) => (
                      <option key={app.id} value={app.id}>
                        {app.student?.fullName} ({app.student?.profile?.registrationNumber || 'No Reg No'}) — {app.internship?.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                    <input
                      type="date"
                      value={form.logDate}
                      onChange={(e) => setForm((prev) => ({ ...prev, logDate: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Hours Worked</label>
                    <input
                      type="number"
                      step="0.5"
                      min="0"
                      max="24"
                      value={form.hoursWorked}
                      onChange={(e) => setForm((prev) => ({ ...prev, hoursWorked: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Attendance Status</label>
                  <select
                    value={form.attendanceStatus}
                    onChange={(e) => setForm((prev) => ({ ...prev, attendanceStatus: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Present">Present</option>
                    <option value="Remote">Remote</option>
                    <option value="Absent">Absent</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tasks / Work Summary</label>
                  <textarea
                    rows="4"
                    value={form.tasks}
                    onChange={(e) => setForm((prev) => ({ ...prev, tasks: e.target.value }))}
                    placeholder="Describe the intern's tasks and progress for this day..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">HR Remarks (Optional)</label>
                  <textarea
                    rows="2"
                    value={form.hrRemarks}
                    onChange={(e) => setForm((prev) => ({ ...prev, hrRemarks: e.target.value }))}
                    placeholder="Any supervisor notes or comments..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex-1 py-2.5 px-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium disabled:opacity-60"
                  >
                    {submitting ? 'Saving...' : editingLogId ? 'Update Log' : 'Save Daily Log'}
                  </button>
                  {editingLogId && (
                    <button
                      type="button"
                      onClick={() => resetForm(true)}
                      className="px-4 py-2.5 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </div>

            {/* Accepted Interns Summary */}
            <div className="bg-white rounded-xl shadow p-6">
              <h3 className="font-bold text-gray-800 mb-3">Accepted Interns ({acceptedInterns.length})</h3>
              <div className="space-y-2.5 max-h-72 overflow-y-auto">
                <button
                  onClick={() => setSelectedAppId('')}
                  className={`w-full text-left p-3 rounded-lg border text-sm transition-colors ${
                    !selectedAppId ? 'border-blue-500 bg-blue-50 font-semibold text-blue-800' : 'border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  All Accepted Interns ({logs.length} logs)
                </button>
                {acceptedInterns.map((app) => (
                  <button
                    key={app.id}
                    onClick={() => {
                      setSelectedAppId(app.id);
                      if (!editingLogId) setForm((prev) => ({ ...prev, applicationId: app.id }));
                    }}
                    className={`w-full text-left p-3 rounded-lg border text-sm transition-colors ${
                      selectedAppId === app.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    <p className="font-semibold text-gray-800">{app.student?.fullName}</p>
                    <p className="text-xs text-gray-500">
                      {app.student?.profile?.university || 'University N/A'} • Reg: {app.student?.profile?.registrationNumber || 'N/A'}
                    </p>
                    <p className="text-xs text-blue-600 mt-1">
                      {app.internship?.title} • {(app.dailyLogs || []).length} log(s)
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT: Recorded Daily Logs List */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-white rounded-xl shadow p-4">
              <div className="relative">
                <FaSearch className="absolute left-3 top-3.5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by student name, registration number, university, or task..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {filteredLogs.length === 0 ? (
              <div className="bg-white rounded-xl shadow p-12 text-center text-gray-500">
                <FaClipboardList className="text-4xl text-gray-300 mx-auto mb-3" />
                No daily logs recorded for the current filter.
              </div>
            ) : (
              filteredLogs.map((log) => (
                <div key={log.id} className="bg-white rounded-xl shadow p-6 border border-gray-100">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-gray-100">
                    <div>
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <h3 className="font-bold text-gray-800 text-lg">{log.student?.fullName}</h3>
                        {getAttendanceBadge(log.attendanceStatus)}
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-700 flex items-center gap-1">
                          <FaClock size={10} /> {Number(log.hoursWorked || 0)} hrs
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        {log.student?.profile?.university || 'University N/A'}
                        {log.student?.profile?.registrationNumber ? ` • Reg No: ${log.student.profile.registrationNumber}` : ''}
                        {log.internship?.title ? ` • ${log.internship.title}` : ''}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-sm font-medium text-gray-700 flex items-center gap-1.5">
                        <FaCalendarAlt className="text-blue-600" /> {log.logDate}
                      </span>
                      <button
                        onClick={() => handleEdit(log)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                        title="Edit log"
                      >
                        <FaEdit />
                      </button>
                      <button
                        onClick={() => handleDelete(log.id)}
                        className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                        title="Delete log"
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </div>

                  <div className="pt-4 space-y-3">
                    <div>
                      <p className="text-xs font-semibold uppercase text-gray-500 mb-1">Tasks / Work Summary</p>
                      <p className="text-sm text-gray-800 whitespace-pre-line">{log.tasks}</p>
                    </div>

                    {log.hrRemarks && (
                      <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
                        <p className="text-xs font-semibold text-gray-600 mb-0.5">HR Remarks</p>
                        <p className="text-sm text-gray-700">{log.hrRemarks}</p>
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
                      <p className="text-xs text-gray-400 italic">No university admin feedback yet.</p>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </HRLayout>
  );
};

export default DailyLogs;
