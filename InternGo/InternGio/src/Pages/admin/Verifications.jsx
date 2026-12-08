import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminLayout from '../../component/admin/layout/AdminLayout';
import Card from '../../component/shared/Card';
import StatusBadge from '../../component/shared/StatusBadge';
import { FaCheck, FaTimes, FaEye, FaFileAlt, FaSpinner, FaSearch, FaUserGraduate } from 'react-icons/fa';

const Verifications = () => {
  const navigate = useNavigate();
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [notesMap, setNotesMap] = useState({});

  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const res = await fetch('https://interngo-backend-70jc.onrender.com/api/admin/documents', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setDocuments(data);
        const initialNotes = {};
        data.forEach(d => {
          initialNotes[d.id] = d.reviewNotes || '';
        });
        setNotesMap(initialNotes);
      }
    } catch (err) {
      console.error('Error loading documents:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (docId, status) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`https://interngo-backend-70jc.onrender.com/api/admin/documents/${docId}/verify`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          status,
          reviewNotes: notesMap[docId] || ''
        })
      });
      if (!res.ok) throw new Error('Verification update failed');
      setDocuments(prev =>
        prev.map(d =>
          d.id === docId
            ? { ...d, status, verified: status === 'verified', reviewNotes: notesMap[docId] || '' }
            : d
        )
      );
    } catch (err) {
      alert(err.message);
    }
  };

  const filteredDocs = documents.filter(doc => {
    const docStatus = doc.status || (doc.verified ? 'verified' : 'pending');
    const matchesStatus = statusFilter === 'all' || docStatus === statusFilter;
    const q = searchTerm.toLowerCase();
    const matchesSearch =
      doc.name?.toLowerCase().includes(q) ||
      doc.User?.fullName?.toLowerCase().includes(q) ||
      doc.User?.email?.toLowerCase().includes(q) ||
      doc.User?.profile?.registrationNumber?.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  return (
    <AdminLayout
      pageTitle="Student Document Verifications"
      pageSubtitle="Review and verify student CVs, transcripts, and eligibility documents"
    >
      <Card className="mb-6">
        <div className="flex flex-col md:flex-row gap-4 justify-between">
          <div className="relative flex-1">
            <FaSearch className="absolute left-3 top-3.5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by student name, registration no., email, or document..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>
          <div className="flex gap-2">
            {['all', 'pending', 'verified', 'rejected'].map(status => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-4 py-2 rounded-lg text-sm font-medium capitalize ${
                  statusFilter === status
                    ? 'bg-purple-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {loading ? (
        <div className="py-12 text-center text-gray-500">
          <FaSpinner className="animate-spin inline mr-2" /> Loading documents...
        </div>
      ) : filteredDocs.length === 0 ? (
        <Card className="text-center py-12 text-gray-500">No documents match the current filter.</Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredDocs.map((doc) => {
            const parts = doc.name.split('___');
            const docType = parts.length > 1 ? parts[0] : 'General';
            const displayName = parts.length > 1 ? parts[1] : doc.name;
            const currentStatus = doc.status || (doc.verified ? 'verified' : 'pending');

            return (
              <Card key={doc.id} className="flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-start space-x-3">
                      <div className="w-11 h-11 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center flex-shrink-0">
                        <FaFileAlt className="text-xl" />
                      </div>
                      <div>
                        <h4 className="font-bold text-gray-800">{displayName}</h4>
                        <p className="text-xs font-semibold text-purple-600 uppercase">{docType}</p>
                        <p className="text-sm text-gray-600 mt-1">
                          {doc.User?.fullName || 'Student'} ({doc.User?.email})
                        </p>
                        {doc.User?.profile && (
                          <p className="text-xs text-gray-500">
                            {doc.User.profile.university || 'University N/A'} • Reg: {doc.User.profile.registrationNumber || 'N/A'} • GPA: {doc.User.profile.gpa || 'N/A'}
                          </p>
                        )}
                      </div>
                    </div>
                    <StatusBadge status={currentStatus} />
                  </div>

                  <div className="mb-4">
                    <label className="block text-xs font-medium text-gray-600 mb-1">Review Notes (optional)</label>
                    <input
                      type="text"
                      placeholder="Add verification or rejection notes..."
                      value={notesMap[doc.id] || ''}
                      onChange={(e) => setNotesMap(prev => ({ ...prev, [doc.id]: e.target.value }))}
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                </div>

                <div className="flex justify-between items-center pt-3 border-t border-gray-100 gap-2 flex-wrap">
                  <div className="flex gap-2">
                    <a
                      href={doc.fileUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3 py-2 text-sm border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 flex items-center"
                    >
                      <FaEye className="mr-1.5" /> View File
                    </a>
                    {doc.User?.id && (
                      <button
                        onClick={() => navigate(`/admin/students/${doc.User.id}`)}
                        className="px-3 py-2 text-sm border border-purple-200 bg-purple-50 rounded-lg text-purple-700 hover:bg-purple-100 flex items-center"
                      >
                        <FaUserGraduate className="mr-1.5" /> Student
                      </button>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => handleVerify(doc.id, 'verified')}
                      className="px-3.5 py-2 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center font-medium"
                    >
                      <FaCheck className="mr-1.5" /> Verify
                    </button>
                    <button
                      onClick={() => handleVerify(doc.id, 'rejected')}
                      className="px-3.5 py-2 text-sm bg-red-100 text-red-700 rounded-lg hover:bg-red-200 flex items-center font-medium"
                    >
                      <FaTimes className="mr-1.5" /> Reject
                    </button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </AdminLayout>
  );
};

export default Verifications;
