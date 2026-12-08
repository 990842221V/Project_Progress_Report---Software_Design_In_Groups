import React, { useState, useEffect, useRef } from 'react';
import StudentLayout from '../../component/student/layout/StudentLayout';
import { FaFilePdf, FaFileAlt, FaCloudUploadAlt, FaEye, FaTrash, FaCheck, FaExclamation } from 'react-icons/fa';
import Button from '../../component/shared/Button';
import Card from '../../component/shared/Card';
import StatusBadge from '../../component/shared/StatusBadge';

const Documents = () => {
  const [documents, setDocuments] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [targetType, setTargetType] = useState('General');

  const fileInputRef = useRef(null);

  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await fetch('https://interngo-backend-70jc.onrender.com/api/profile/documents', {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!response.ok) throw new Error('Failed to fetch documents');
      const data = await response.json();

      const formattedDocs = data.map(doc => {
        const parts = doc.name.split('___');
        const type = parts.length > 1 ? parts[0] : 'General';
        const displayName = parts.length > 1 ? parts[1] : doc.name;

        return {
          id: doc.id,
          name: displayName,
          type,
          file_url: doc.fileUrl,
          size: 'Uploaded',
          verified: !!doc.verified,
          status: doc.status || (doc.verified ? 'verified' : 'pending'),
          reviewNotes: doc.reviewNotes || '',
          createdAt: doc.createdAt
        };
      });

      setDocuments(formattedDocs);
    } catch (error) {
      console.error('Error fetching docs:', error);
      setDocuments([]);
    } finally {
      setLoading(false);
    }
  };

  const triggerUpload = (type) => {
    setTargetType(type);
    fileInputRef.current.click();
  };

  const handleFileUpload = async (e) => {
    try {
      const files = Array.from(e.target.files);
      if (files.length === 0) return;
      setUploading(true);

      const file = files[0];
      const token = localStorage.getItem('token');
      if (!token) throw new Error('No token found');

      const modifiedName = `${targetType}___${file.name}`;
      const formData = new FormData();
      formData.append('document', file, modifiedName);

      const response = await fetch('https://interngo-backend-70jc.onrender.com/api/profile/upload', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData
      });

      if (!response.ok) throw new Error('Upload failed');

      alert(`${targetType} uploaded successfully!`);
      fetchDocuments();
    } catch (error) {
      console.error('Upload error:', error);
      alert('Upload failed. Make sure your backend server is running.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDelete = async (id, fileName) => {
    if (!window.confirm(`Are you sure you want to delete ${fileName}?`)) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`https://interngo-backend-70jc.onrender.com/api/profile/documents/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!response.ok) throw new Error('Delete failed');
      fetchDocuments();
    } catch (error) {
      console.error('Delete error:', error);
      alert('Failed to delete document.');
    }
  };

  const handleView = (url) => window.open(url, '_blank');

  const getFileIcon = (fileName) => {
    if (fileName?.toLowerCase().includes('pdf')) {
      return { icon: <FaFilePdf className="text-red-500 text-xl" />, bg: 'bg-red-100' };
    }
    return { icon: <FaFileAlt className="text-blue-500 text-xl" />, bg: 'bg-blue-100' };
  };

  const requirements = [
    { type: 'Curriculum Vitae', required: true },
    { type: 'Academic Transcript', required: true },
    { type: 'Cover Letter', required: false }
  ];

  return (
    <StudentLayout
      pageTitle="Documents"
      pageSubtitle="Upload and manage your CV, academic documents, and certificates"
    >
      <input
        type="file"
        ref={fileInputRef}
        className="hidden"
        onChange={handleFileUpload}
        accept=".pdf,.doc,.docx"
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        <div className="lg:col-span-2">
          <Card className="h-full">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold">Upload General Document</h3>
            </div>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-10 text-center h-64 flex flex-col items-center justify-center">
              <FaCloudUploadAlt className="text-5xl text-gray-400 mb-4" />
              <p className="text-gray-600 mb-4">Select files to upload (PDF, DOC, DOCX)</p>
              <Button onClick={() => triggerUpload('General')} disabled={uploading}>
                {uploading ? 'Uploading...' : 'Browse Files'}
              </Button>
            </div>
          </Card>
        </div>

        <div className="lg:col-span-1">
          <Card className="h-full">
            <h3 className="text-lg font-semibold mb-4">Required Documents</h3>
            <div className="space-y-4">
              {requirements.map((req, index) => {
                const uploadedDoc = documents.find(d => d.type === req.type);
                const isUploaded = !!uploadedDoc;

                return (
                  <div key={index} className={`p-4 border rounded-lg ${isUploaded ? 'border-green-200 bg-green-50' : 'border-gray-200'}`}>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        {isUploaded ? <FaCheck className="text-green-600" /> : <FaExclamation className="text-yellow-600" />}
                        <span className="font-medium">{req.type}</span>
                      </div>
                      <span className={`text-xs font-bold ${req.required ? 'text-red-500' : 'text-gray-400'}`}>
                        {req.required ? 'REQUIRED' : 'OPTIONAL'}
                      </span>
                    </div>

                    <div className="flex justify-end mt-2">
                      {isUploaded ? (
                        <div className="flex gap-3">
                          <button onClick={() => handleView(uploadedDoc.file_url)} className="text-xs text-blue-600 hover:underline">View</button>
                          <button onClick={() => triggerUpload(req.type)} className="text-xs text-gray-500 hover:underline">Update</button>
                        </div>
                      ) : (
                        <Button size="small" variant="outline" onClick={() => triggerUpload(req.type)}>
                          Upload {req.type}
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      </div>

      <h3 className="text-xl font-bold text-gray-800 mb-4">All Uploaded Files</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <p className="text-gray-500">Loading documents...</p>
        ) : documents.length === 0 ? (
          <p className="text-gray-500 col-span-3">No documents uploaded yet.</p>
        ) : (
          documents.map((doc) => {
            const style = getFileIcon(doc.name);
            return (
              <Card key={doc.id} hover className="p-6 relative group">
                <button
                  onClick={() => handleDelete(doc.id, doc.name)}
                  className="absolute top-4 right-4 text-gray-400 hover:text-red-500 transition-colors"
                  title="Delete document"
                >
                  <FaTrash />
                </button>

                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className={`w-12 h-12 rounded-lg ${style.bg} flex items-center justify-center flex-shrink-0`}>
                      {style.icon}
                    </div>
                    <div className="overflow-hidden">
                      <h4 className="font-semibold truncate w-40" title={doc.name}>{doc.name}</h4>
                      <p className="text-xs text-blue-600 font-bold uppercase">{doc.type}</p>
                      <p className="text-xs text-gray-500">
                        {doc.createdAt ? new Date(doc.createdAt).toLocaleDateString() : doc.size}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 mt-4">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-500">Verification:</span>
                    <StatusBadge status={doc.status} />
                  </div>
                  {doc.reviewNotes && (
                    <p className="text-xs text-gray-600 bg-gray-50 p-2 rounded border">
                      Note: {doc.reviewNotes}
                    </p>
                  )}
                  <Button className="w-full mt-2" variant="outline" icon={<FaEye />} onClick={() => handleView(doc.file_url)}>
                    View Document
                  </Button>
                </div>
              </Card>
            );
          })
        )}
      </div>
    </StudentLayout>
  );
};

export default Documents;
