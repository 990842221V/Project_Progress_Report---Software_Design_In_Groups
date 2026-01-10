import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import StudentLayout from '../../component/student/layout/StudentLayout';
import { FaMapMarkerAlt, FaClock, FaDollarSign, FaBriefcase, FaArrowLeft, FaCheckCircle, FaCommentDots } from 'react-icons/fa';
import Button from '../../component/shared/Button';
import Card from '../../component/shared/Card';
import { supabase } from '../../supabaseClient';

const InternshipDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [hasApplied, setHasApplied] = useState(false);

  useEffect(() => {
    fetchJobDetails();
    checkIfApplied();
  }, [id]);

  const fetchJobDetails = async () => {
    try {
      const { data, error } = await supabase
        .from('internships')
        .select('*')
        .eq('id', id)
        .single();
      if (error) throw error;
      setJob(data);
    } catch (error) {
      console.error("Error fetching job:", error);
    } finally {
      setLoading(false);
    }
  };

  const checkIfApplied = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { data } = await supabase
      .from('applications')
      .select('id')
      .eq('internship_id', id)
      .eq('student_id', user.id)
      .single();
    if (data) setHasApplied(true);
  };

  const handleApply = async () => {
    try {
      setApplying(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return alert("Please login to apply.");
      const { error } = await supabase
        .from('applications')
        .insert([{ student_id: user.id, internship_id: id, status: 'Pending' }]);
      if (error) throw error;
      setHasApplied(true);
      alert("Application submitted!");
    } catch (error) {
      alert("Failed to apply.");
    } finally {
      setApplying(false);
    }
  };

  // --- THIS IS THE NEW PART ---
  const handleMessageHR = () => {
    if (!job?.hr_id) return alert("Cannot contact recruiter.");
    // Navigate to Messages and pass the contact info
    navigate('/student/messages', { 
      state: { 
        contactId: job.hr_id, 
        contactName: job.company_name ? `${job.company_name} Recruiter` : "HR Manager" 
      } 
    });
  };

  if (loading) return <div className="p-10 text-center">Loading details...</div>;
  if (!job) return <div className="p-10 text-center">Job not found.</div>;

  return (
    <StudentLayout pageTitle="Internship Details" pageSubtitle="Review job requirements">
      <div className="max-w-4xl mx-auto">
        <button onClick={() => navigate(-1)} className="flex items-center text-gray-500 hover:text-primary mb-6">
          <FaArrowLeft className="mr-2" /> Back to Jobs
        </button>

        <Card className="mb-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 border-b border-gray-100 pb-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center font-bold text-2xl">
                {job.company_name?.charAt(0)}
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-800">{job.title}</h1>
                <p className="text-gray-600 font-medium">{job.company_name}</p>
              </div>
            </div>
            
            <div className="mt-4 md:mt-0 flex gap-3">
              {/* Message Button */}
              <Button variant="outline" onClick={handleMessageHR} icon={<FaCommentDots />}>
                Message HR
              </Button>

              {/* Apply Button */}
              {hasApplied ? (
                <button disabled className="px-6 py-3 bg-green-100 text-green-700 rounded-lg font-medium flex items-center cursor-not-allowed">
                  <FaCheckCircle className="mr-2" /> Applied
                </button>
              ) : (
                <Button onClick={handleApply} disabled={applying}>
                  {applying ? "Submitting..." : "Apply Now"}
                </Button>
              )}
            </div>
          </div>
          {/* Rest of the UI remains the same... */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
             <div className="p-4 bg-gray-50 rounded-xl"><div className="flex items-center gap-2 text-gray-500 mb-1 text-sm"><FaBriefcase /> Type</div><div className="font-semibold text-gray-800">{job.type}</div></div>
             <div className="p-4 bg-gray-50 rounded-xl"><div className="flex items-center gap-2 text-gray-500 mb-1 text-sm"><FaDollarSign /> Salary</div><div className="font-semibold text-gray-800">{job.salary}</div></div>
             <div className="p-4 bg-gray-50 rounded-xl"><div className="flex items-center gap-2 text-gray-500 mb-1 text-sm"><FaClock /> Duration</div><div className="font-semibold text-gray-800">{job.duration}</div></div>
             <div className="p-4 bg-gray-50 rounded-xl"><div className="flex items-center gap-2 text-gray-500 mb-1 text-sm"><FaMapMarkerAlt /> Location</div><div className="font-semibold text-gray-800">{job.location}</div></div>
          </div>
          <div className="mb-8">
            <h3 className="text-lg font-bold text-gray-800 mb-3">About the Role</h3>
            <p className="text-gray-600 leading-relaxed whitespace-pre-line">{job.description}</p>
          </div>
        </Card>
      </div>
    </StudentLayout>
  );
};

export default InternshipDetails;