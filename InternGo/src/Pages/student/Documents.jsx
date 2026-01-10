import React, { useState, useEffect, useRef } from 'react';
import StudentLayout from '../../component/student/layout/StudentLayout';
import { FaFilePdf, FaFileAlt, FaFileImage, FaCloudUploadAlt, FaEye, FaTrash, FaCheck, FaExclamation, FaUpload } from 'react-icons/fa';
import Button from '../../component/shared/Button';
import Card from '../../component/shared/Card';
import StatusBadge from '../../component/shared/StatusBadge';
import { supabase } from '../../supabaseClient';

const Documents = () => {
  const [documents, setDocuments] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [targetType, setTargetType] = useState('General'); // Tracks if we are uploading a specific type (CV, Transcript)
  
  const fileInputRef = useRef(null);

  // 1. Fetch Documents
  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('student_documents')
        .select('*')
        .eq('student_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setDocuments(data || []);
    } catch (error) {
      console.error("Error fetching docs:", error);
    } finally {
      setLoading(false);
    }
  };

  // 2. Trigger File Input for a specific type
  const triggerUpload = (type) => {
    setTargetType(type);
    fileInputRef.current.click();
  };

  // 3. Handle File Upload
  const handleFileUpload = async (e) => {
    try {
      const files = Array.from(e.target.files);
      if (files.length === 0) return;
      setUploading(true);

      const file = files[0];
      const { data: { user } } = await supabase.auth.getUser();

      // Upload to Storage
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}/${Date.now()}_${targetType.replace(/\s/g, '')}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('documents')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('documents')
        .getPublicUrl(fileName);

      // Save to Database with the Correct Type
      const { error: dbError } = await supabase.from('student_documents').insert({
        student_id: user.id,
        name: file.name,
        type: targetType, // Uses the type we clicked (CV, Transcript, etc.)
        file_url: publicUrl,
        size: `${(file.size / 1024 / 1024).toFixed(2)} MB`,
        verified: false
      });

      if (dbError) throw dbError;

      alert(`${targetType} uploaded successfully!`);
      fetchDocuments();

    } catch (error) {
      console.error("Upload error:", error);
      alert("Upload failed.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = ""; // Reset input
    }
  };

  // 4. Delete Document
  const handleDelete = async (id, filePath) => {
    if (!window.confirm("Are you sure you want to delete this document?")) return;
    
    try {
      const { error } = await supabase
        .from('student_documents')
        .delete()
        .eq('id', id);

      if (error) throw error;
      // Note: We leave the file in storage to avoid complexity, or you can delete it using storage.remove()
      
      fetchDocuments();
    } catch (error) {
      console.error("Delete error:", error);
      alert("Failed to delete.");
    }
  };

  const handleView = (url) => window.open(url, '_blank');

  // Helper for icons
  const getFileIcon = (fileName) => {
    if (fileName?.includes('pdf')) return { icon: <FaFilePdf className="text-red-500 text-xl" />, bg: "bg-red-100" };
    return { icon: <FaFileAlt className="text-blue-500 text-xl" />, bg: "bg-blue-100" };
  };

  // Define Requirements
  const requirements = [
    { type: "Curriculum Vitae", required: true },
    { type: "Academic Transcript", required: true },
    { type: "Cover Letter", required: false }
  ];

  return (
    <StudentLayout 
      pageTitle="Documents" 
      pageSubtitle="Upload and manage your CV, academic documents, and certificates"
    >
      {/* Hidden Input for Logic */}
      <input 
        type="file" 
        ref={fileInputRef} 
        className="hidden" 
        onChange={handleFileUpload}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        
        {/* LEFT: Upload Box */}
        <div className="lg:col-span-2">
           <Card className="h-full">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold">Upload General Document</h3>
            </div>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-10 text-center h-64 flex flex-col items-center justify-center">
              <FaCloudUploadAlt className="text-5xl text-gray-400 mb-4" />
              <p className="text-gray-600 mb-4">Drag and drop files here</p>
              <Button onClick={() => triggerUpload('General')} disabled={uploading}>
                {uploading ? "Uploading..." : "Browse Files"}
              </Button>
            </div>
          </Card>
        </div>

        {/* RIGHT: Required Documents Checklist */}
        <div className="lg:col-span-1">
          <Card className="h-full">
            <h3 className="text-lg font-semibold mb-4">Required Documents</h3>
            <div className="space-y-4">
              {requirements.map((req, index) => {
                // Check if we have this document uploaded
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
                        <div className="flex gap-2">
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
      
      {/* BOTTOM: All Documents List */}
      <h3 className="text-xl font-bold text-gray-800 mb-4">All Uploaded Files</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? <p>Loading documents...</p> : documents.length === 0 ? <p className="text-gray-500 col-span-3">No documents uploaded yet.</p> : documents.map((doc) => {
          const style = getFileIcon(doc.name);
          return (
            <Card key={doc.id} hover className="p-6 relative group">
              {/* Delete Button (Visible on Hover) */}
              <button 
                onClick={() => handleDelete(doc.id, doc.name)}
                className="absolute top-4 right-4 text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <FaTrash />
              </button>

              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className={`w-12 h-12 rounded-lg ${style.bg} flex items-center justify-center`}>
                    {style.icon}
                  </div>
                  <div className="overflow-hidden">
                    <h4 className="font-semibold truncate w-32" title={doc.name}>{doc.name}</h4>
                    <p className="text-xs text-primary font-bold uppercase">{doc.type}</p>
                    <p className="text-xs text-gray-500">{doc.size}</p>
                  </div>
                </div>
              </div>
              
              <div className="space-y-2 mt-4">
                 <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-500">Status:</span>
                    <StatusBadge status={doc.verified ? 'approved' : 'pending'}>
                       {doc.verified ? 'Verified' : 'Pending'}
                    </StatusBadge>
                 </div>
                 <Button className="w-full mt-2" variant="outline" icon={<FaEye />} onClick={() => handleView(doc.file_url)}>
                   View Document
                 </Button>
              </div>
            </Card>
          );
        })}
      </div>

    </StudentLayout>
  );
};

export default Documents;