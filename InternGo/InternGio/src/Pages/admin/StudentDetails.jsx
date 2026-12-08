import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import AdminLayout from '../../component/admin/layout/AdminLayout';
import Card from '../../component/shared/Card';
import StatusBadge from '../../component/shared/StatusBadge';
import {
  FaArrowLeft, FaUserGraduate, FaIdCard, FaUniversity, FaEnvelope, FaPhone,
  FaCheck, FaTimes, FaEye, FaFileAlt, FaClipboardList, FaCalendarAlt,
  FaClock, FaSpinner, FaCommentDots, FaBriefcase, FaLock
} from 'react-icons/fa';

const StudentDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [data, setData] = useState(null);
  const [approvalNote, setApprovalNote] = useState('');
  const [savingApproval, setSavingApproval] = useState(false);
  const [docNotes, setDocNotes] = useState({});
  const [feedbackMap, setFeedbackMap] = useState({});
  const [savingLogId, setSavingLogId] = useState(null);

  const fetchDetails = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const token = localStorage.getItem('token');
      const res = await fetch(`https://interngo-backend-70jc.onrender.com/api/admin/students/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to load student details');

      setData(json);
      setApprovalNote(json.student?.profile?.universityApprovalNote || '');

      const dNotes = {};
      (json.documents || []).forEach(doc => {
        dNotes[doc.id] = doc.reviewNotes || '';
      });
      setDocNotes(dNotes);

      const fMap = {};
      (json.dailyLogs || []).forEach(log => {
        fMap[log.id] = log.adminFeedback || '';
      });
      setFeedbackMap(fMap);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchDetails();
  }, [fetchDetails]);

  const handleApproval = async (status) => {
    try {
      setSavingApproval(true);
      const token = localStorage.getItem('token');
      const res = await fetch(`https://interngo-backend-70jc.onrender.com/api/admin/students/${id}/approval`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status, note: approvalNote })
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to update student approval');

      setData(prev => ({
        ...prev,
        student: {
          ...prev.student,
          profile: json.profile
        }
      }));
      alert(json.message);
    } catch (err) {
      alert(err.message);
    } finally {
      setSavingApproval(false);
    }
  };

  const handleVerifyDoc = async (docId, status) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`https://interngo-backend-70jc.onrender.com/api/admin/documents/${docId}/verify`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status, reviewNotes: docNotes[docId] || '' })
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to verify document');

      setData(prev => ({
        ...prev,
        documents: prev.documents.map(d =>
          d.id === docId
            ? { ...d, status, verified: status === 'verified', reviewNotes: docNotes[docId] || '' }
            : d
        )
      }));
    } catch (err) {
      alert(err.message);
    }
  };

  const handleSaveFeedback = async (logId) => {
    const text = (feedbackMap[logId] || '').trim();
    if (!text) return alert('Please enter feedback before saving.');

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
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to save feedback');

      setData(prev => ({
        ...prev,
        dailyLogs: prev.dailyLogs.map(log =>
          log.id === logId
            ? {
                ...log,
                adminFeedback: json.log.adminFeedback,
                adminFeedbackAt: json.log.adminFeedbackAt,
                feedbackAdmin: json.log.feedbackAdmin
              }
            : log
        )
      }));
      alert('Feedback saved and shared with Company HR & Student!');
    } catch (err) {
      alert(err.message);
    } finally {
      setSavingLogId(null);
    }
  };

  const parseArrayField = (val) => {
    if (Array.isArray(val)) return val;
    if (typeof val === 'string') {
      try {
        const parsed = JSON.parse(val);
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    }
    return [];
  };

  if (loading) {
    return (
      <AdminLayout pageTitle="Student Details" pageSubtitle="Inspect profile, documents, and daily logs">
        <div className="flex justify-center items-center h-64">
          <FaSpinner className="animate-spin text-3xl text-purple-600" />
        </div>
      </AdminLayout>
    );
  }

  if (error || !data?.student) {
    return (
      <AdminLayout pageTitle="Student Details" pageSubtitle="Inspect profile, documents, and daily logs">
        <Card className="p-8 text-center">
          <p className="text-red-600 font-medium mb-4">{error || 'Student not found'}</p>
          <button
            onClick={() => navigate('/admin/users')}
            className="px-4 py-2 bg-purple-600 text-white rounded-lg text-sm"
          >
            Back to Student Management
          </button>
        </Card>
      </AdminLayout>
    );
  }

  const { student, documents = [], applications = [], dailyLogs = [] } = data;
  const profile = student.profile || {};
  const skills = parseArrayField(profile.skills);
  const approvalStatus = profile.universityApprovalStatus || 'pending';

  return (
    <AdminLayout
      pageTitle={student.fullName}
      pageSubtitle={`Student Details • ${profile.university || 'University'}`}
    >
      <button
        onClick={() => navigate('/admin/users')}
        className="flex items-center text-gray-600 hover:text-purple-700 mb-6 text-sm font-medium"
      >
        <FaArrowLeft className="mr-2" /> Back to Student Management
      </button>

      {/* Top Student Profile + Approval Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <Card className="lg:col-span-2">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5 pb-5 border-b border-gray-100">
            <div className="w-20 h-20 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center text-3xl overflow-hidden flex-shrink-0">
              {profile.avatarUrl ? (
                <img src={profile.avatarUrl} alt={student.fullName} className="w-full h-full object-cover" />
              ) : (
                <FaUserGraduate />
              )}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-3 flex-wrap">
                <h2 className="text-2xl font-bold text-gray-800">{student.fullName}</h2>
                <StatusBadge status={approvalStatus} />
              </div>
              <div className="flex flex-wrap gap-x-5 gap-y-1 mt-2 text-sm text-gray-600">
                <span className="flex items-center gap-1.5">
                  <FaIdCard className="text-purple-600" /> Reg No: <strong>{profile.registrationNumber || 'N/A'}</strong>
                </span>
                <span className="flex items-center gap-1.5">
                  <FaUniversity className="text-blue-600" /> {profile.university || 'N/A'}
                </span>
              </div>
              <div className="flex flex-wrap gap-x-5 gap-y-1 mt-1 text-xs text-gray-500">
                <span className="flex items-center gap-1.5"><FaEnvelope /> {student.email}</span>
                <span className="flex items-center gap-1.5"><FaPhone /> {profile.phone || 'N/A'}</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-5 text-sm">
            <div>
              <p className="text-xs text-gray-400 uppercase">Major</p>
              <p className="font-semibold text-gray-800">{profile.major || 'N/A'}</p>
            </div>
            <div>
              <p className="text-xs text-gray-400 uppercase">GPA</p>
              <p className="font-semibold text-gray-800">{profile.gpa || 'N/A'}</p>
            </div>
            <div>
              <p className="text-xs text-gray-400 uppercase">Graduation</p>
              <p className="font-semibold text-gray-800">{profile.graduationDate || 'N/A'}</p>
            </div>
          </div>

          {profile.bio && (
            <div className="mt-4 pt-4 border-t border-gray-100">
              <p className="text-xs text-gray-400 uppercase mb-1">Bio</p>
              <p className="text-sm text-gray-700">{profile.bio}</p>
            </div>
          )}

          {skills.length > 0 && (
            <div className="mt-4 pt-4 border-t border-gray-100">
              <p className="text-xs text-gray-400 uppercase mb-2">Skills</p>
              <div className="flex flex-wrap gap-2">
                {skills.map((skill, idx) => (
                  <span key={idx} className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-medium">
                    {typeof skill === 'string' ? skill : `${skill.name}${skill.level ? ` (${skill.level}%)` : ''}`}
                  </span>
                ))}
              </div>
            </div>
          )}
        </Card>

        {/* University Approval Decision */}
        <Card>
          <h3 className="text-lg font-bold text-gray-800 mb-3">University Student Approval</h3>
          <p className="text-xs text-gray-500 mb-4">
            Only approved university students can apply for company internships.
          </p>

          <div className="mb-4">
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Approval / Rejection Note (optional)
            </label>
            <textarea
              rows="3"
              value={approvalNote}
              onChange={(e) => setApprovalNote(e.target.value)}
              placeholder="Add verification note or reason..."
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          <div className="space-y-2">
            <button
              onClick={() => handleApproval('approved')}
              disabled={savingApproval}
              className="w-full py-2.5 px-4 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm font-medium flex items-center justify-center gap-2 disabled:opacity-60"
            >
              <FaCheck /> Approve Student
            </button>
            <button
              onClick={() => handleApproval('rejected')}
              disabled={savingApproval}
              className="w-full py-2.5 px-4 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 text-sm font-medium flex items-center justify-center gap-2 disabled:opacity-60"
            >
              <FaTimes /> Reject Student
            </button>
            {approvalStatus !== 'pending' && (
              <button
                onClick={() => handleApproval('pending')}
                disabled={savingApproval}
                className="w-full py-2 px-4 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 text-xs font-medium"
              >
                Reset to Pending
              </button>
            )}
          </div>
        </Card>
      </div>

      {/* Uploaded Documents */}
      <Card className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
            <FaFileAlt className="text-purple-600" /> Uploaded Documents ({documents.length})
          </h3>
        </div>

        {documents.length === 0 ? (
          <p className="text-sm text-gray-500 py-4">No documents uploaded by this student yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {documents.map(doc => {
              const parts = doc.name.split('___');
              const docType = parts.length > 1 ? parts[0] : 'General';
              const displayName = parts.length > 1 ? parts[1] : doc.name;
              const currentStatus = doc.status || (doc.verified ? 'verified' : 'pending');

              return (
                <div key={doc.id} className="p-4 border border-gray-200 rounded-xl space-y-3">
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <h4 className="font-semibold text-gray-800 text-sm">{displayName}</h4>
                      <p className="text-xs text-purple-600 font-semibold uppercase">{docType}</p>
                    </div>
                    <StatusBadge status={currentStatus} />
                  </div>

                  <input
                    type="text"
                    placeholder="Document review note (optional)..."
                    value={docNotes[doc.id] || ''}
                    onChange={(e) => setDocNotes(prev => ({ ...prev, [doc.id]: e.target.value }))}
                    className="w-full px-3 py-1.5 text-xs border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />

                  <div className="flex justify-between items-center gap-2 pt-1">
                    <a
                      href={doc.fileUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3 py-1.5 text-xs border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 inline-flex items-center gap-1"
                    >
                      <FaEye /> View File
                    </a>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleVerifyDoc(doc.id, 'verified')}
                        className="px-3 py-1.5 text-xs bg-green-600 text-white rounded-lg hover:bg-green-700 inline-flex items-center gap-1"
                      >
                        <FaCheck /> Verify
                      </button>
                      <button
                        onClick={() => handleVerifyDoc(doc.id, 'rejected')}
                        className="px-3 py-1.5 text-xs bg-red-100 text-red-700 rounded-lg hover:bg-red-200 inline-flex items-center gap-1"
                      >
                        <FaTimes /> Reject
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      {/* Internship Applications */}
      <Card className="mb-6">
        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
          <FaBriefcase className="text-blue-600" /> Internship Applications ({applications.length})
        </h3>
        {applications.length === 0 ? (
          <p className="text-sm text-gray-500">No applications submitted yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 border-b text-xs uppercase text-gray-500">
                <tr>
                  <th className="py-2.5 px-4">Position</th>
                  <th className="py-2.5 px-4">Company</th>
                  <th className="py-2.5 px-4">Applied Date</th>
                  <th className="py-2.5 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {applications.map(app => (
                  <tr key={app.id}>
                    <td className="py-2.5 px-4 font-medium text-gray-800">{app.internship?.title || 'N/A'}</td>
                    <td className="py-2.5 px-4 text-gray-600">{app.internship?.companyName || 'N/A'}</td>
                    <td className="py-2.5 px-4 text-gray-500">{new Date(app.createdAt).toLocaleDateString()}</td>
                    <td className="py-2.5 px-4"><StatusBadge status={app.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Daily Logs (Read-Only + Admin Feedback) */}
      <Card>
        <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
          <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
            <FaClipboardList className="text-indigo-600" /> Internship Daily Logs ({dailyLogs.length})
          </h3>
          <span className="text-xs px-3 py-1 rounded-full bg-gray-100 text-gray-600 flex items-center gap-1.5">
            <FaLock size={10} /> Log records are read-only for Admin • You may add feedback below
          </span>
        </div>

        {dailyLogs.length === 0 ? (
          <p className="text-sm text-gray-500 py-4">No daily logs recorded by company HR yet.</p>
        ) : (
          <div className="space-y-4">
            {dailyLogs.map(log => (
              <div key={log.id} className="p-4 border border-gray-200 rounded-xl bg-gray-50/50 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-gray-200">
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="font-bold text-gray-800 flex items-center gap-1.5">
                      <FaCalendarAlt className="text-purple-600" /> {log.logDate}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      {log.attendanceStatus}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-200 text-gray-700 flex items-center gap-1">
                      <FaClock size={10} /> {Number(log.hoursWorked || 0)} hrs
                    </span>
                  </div>
                  <span className="text-xs text-gray-500">
                    {log.internship?.companyName} — {log.internship?.title} (HR: {log.hr?.fullName || 'HR'})
                  </span>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase text-gray-500 mb-1">Tasks / Work Summary (Read-Only)</p>
                  <p className="text-sm text-gray-800 whitespace-pre-line">{log.tasks}</p>
                </div>

                {log.hrRemarks && (
                  <div className="bg-white p-3 rounded-lg border border-gray-200">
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
                    placeholder="Write feedback for this daily log..."
                    className="w-full px-3 py-2 text-sm bg-white border border-purple-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 mb-2"
                  />
                  <div className="flex justify-between items-center gap-2">
                    <span className="text-xs text-purple-700">
                      {log.adminFeedbackAt
                        ? `Last updated ${new Date(log.adminFeedbackAt).toLocaleString()}`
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
            ))}
          </div>
        )}
      </Card>
    </AdminLayout>
  );
};

export default StudentDetails;
