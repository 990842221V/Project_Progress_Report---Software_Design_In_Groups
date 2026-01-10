import React, { useState, useEffect, useRef } from 'react';
import StudentLayout from '../../component/student/layout/StudentLayout';
import { FaUser, FaCamera, FaEnvelope, FaPhone, FaMapMarkerAlt, FaPlus, FaTrash } from 'react-icons/fa';
import Button from '../../component/shared/Button';
import Card from '../../component/shared/Card';
import { supabase } from '../../supabaseClient'; 

const Profile = () => {
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);
  
  const [profile, setProfile] = useState({
    firstName: "",
    lastName: "",
    email: "",
    avatarUrl: null,
    phone: "",
    university: "",
    major: "",
    graduation: "",
    bio: "",
    location: "Berkeley, CA", 
    skills: [],
    experience: [],
    education: []
  });

  // --- 1. FETCH DATA ---
  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Fetch User Info (Including Avatar)
      const { data: userData } = await supabase
        .from('users')
        .select('full_name, email, avatar_url') 
        .eq('id', user.id)
        .single();

      // Fetch Profile Details
      const { data: profileData } = await supabase
        .from('student_profiles')
        .select('*')
        .eq('user_id', user.id)
        .single();

      const fullName = userData?.full_name || "";
      const nameParts = fullName.split(" ");
      const firstName = nameParts[0] || "";
      const lastName = nameParts.slice(1).join(" ") || "";

      setProfile({
        firstName: firstName,
        lastName: lastName,
        email: userData?.email || "",
        avatarUrl: userData?.avatar_url || null, 
        phone: profileData?.phone || "",
        university: profileData?.university || "",
        major: profileData?.major || "",
        graduation: profileData?.graduation_date || "",
        bio: profileData?.bio || "",
        location: profileData?.location || "Berkeley, CA", 
        skills: profileData?.skills || [],     
        experience: profileData?.experience || [],
        education: profileData?.education || []
      });

    } catch (error) {
      console.error("Error loading data:", error.message);
    } finally {
      setLoading(false);
    }
  };

  // --- 2. AVATAR UPLOAD ---
  const handleAvatarClick = () => {
    fileInputRef.current.click();
  };

  const uploadAvatar = async (event) => {
    try {
      setUploading(true);
      const file = event.target.files[0];
      if (!file) return;

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}-${Date.now()}.${fileExt}`;
      const filePath = `${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath);

      const { error: dbError } = await supabase
        .from('users')
        .update({ avatar_url: publicUrl })
        .eq('id', user.id);

      if (dbError) throw dbError;

      setProfile(prev => ({ ...prev, avatarUrl: publicUrl }));
      alert("Profile picture updated!");

    } catch (error) {
      console.error("Error uploading avatar:", error);
      alert("Upload failed. Check console.");
    } finally {
      setUploading(false);
    }
  };

  // --- 3. INPUT HANDLERS ---
  const handleInputChange = (field, value) => {
    setProfile(prev => ({ ...prev, [field]: value }));
  };

  // Skills
  const addSkill = () => setProfile(prev => ({ ...prev, skills: [...prev.skills, { name: "New Skill", level: 50 }] }));
  
  const updateSkill = (index, field, value) => {
    const newSkills = [...profile.skills];
    newSkills[index][field] = value;
    setProfile(prev => ({ ...prev, skills: newSkills }));
  };
  
  const removeSkill = (index) => setProfile(prev => ({ ...prev, skills: prev.skills.filter((_, i) => i !== index) }));

  // Experience
  const addExperience = () => setProfile(prev => ({ ...prev, experience: [...prev.experience, { title: "", company: "", period: "", description: "" }] }));
  const updateExperience = (index, field, value) => {
    const newExp = [...profile.experience];
    newExp[index][field] = value;
    setProfile(prev => ({ ...prev, experience: newExp }));
  };
  const removeExperience = (index) => setProfile(prev => ({ ...prev, experience: prev.experience.filter((_, i) => i !== index) }));

  // Education
  const addEducation = () => setProfile(prev => ({ ...prev, education: [...prev.education, { institution: "", degree: "", period: "", details: "" }] }));
  const updateEducation = (index, field, value) => {
    const newEdu = [...profile.education];
    newEdu[index][field] = value;
    setProfile(prev => ({ ...prev, education: newEdu }));
  };
  const removeEducation = (index) => setProfile(prev => ({ ...prev, education: prev.education.filter((_, i) => i !== index) }));

  // --- 4. SAVE ---
  const handleSave = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return alert("You must be logged in.");

      const fullName = `${profile.firstName} ${profile.lastName}`.trim();
      
      await supabase.from('users').update({ 
        full_name: fullName,
      }).eq('id', user.id);

      const updates = {
        user_id: user.id,
        phone: profile.phone,
        university: profile.university,
        major: profile.major,
        graduation_date: profile.graduation,
        bio: profile.bio,
        location: profile.location,
        skills: profile.skills, 
        experience: profile.experience,
        education: profile.education,
        updated_at: new Date()
      };

      const { error } = await supabase.from('student_profiles').upsert(updates);
      if (error) throw error;
      alert('Profile saved successfully!');
    } catch (error) {
      console.error("Error saving profile:", error.message);
    }
  };

  if (loading) return <div className="p-10 text-center">Loading Profile...</div>;

  return (
    <StudentLayout pageTitle="My Profile" pageSubtitle="Manage your personal information">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* LEFT COLUMN */}
        <div className="lg:col-span-1">
          <Card>
            <div className="text-center">
              <div className="relative inline-block mb-4 group">
                <div className="w-32 h-32 rounded-full bg-gray-200 flex items-center justify-center mx-auto overflow-hidden border-4 border-white shadow-lg">
                  {profile.avatarUrl ? (
                     <img src={profile.avatarUrl} alt="Profile" className="w-full h-full object-cover" />
                  ) : (
                     <FaUser className="text-gray-400 text-4xl" />
                  )}
                </div>
                
                <input type="file" ref={fileInputRef} onChange={uploadAvatar} className="hidden" accept="image/*" />

                <button 
                  onClick={handleAvatarClick}
                  disabled={uploading}
                  className="absolute bottom-2 right-2 w-10 h-10 bg-primary text-white rounded-full shadow-lg flex items-center justify-center hover:bg-blue-700 transition-colors"
                >
                  {uploading ? <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div> : <FaCamera size={16} />}
                </button>
              </div>
              
              <h2 className="text-xl font-bold">{profile.firstName} {profile.lastName}</h2>
              <p className="text-gray-600">Student</p>
              
              <div className="mt-6 space-y-3 text-sm text-gray-600">
                <div className="flex items-center justify-center space-x-2">
                  <FaEnvelope className="text-gray-400" />
                  <span>{profile.email}</span>
                </div>
                <div className="flex items-center justify-center space-x-2">
                  <FaPhone className="text-gray-400" />
                  <span>{profile.phone || "No phone"}</span>
                </div>
              </div>
            </div>
          </Card>
          
          {/* SKILLS SECTION (Filled Bar) */}
          <Card className="mt-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold">Skills</h3>
              <button onClick={addSkill} className="text-primary hover:text-accent"><FaPlus /></button>
            </div>
            <div className="space-y-6">
              {profile.skills.map((skill, index) => (
                <div key={index} className="relative group">
                  <div className="flex justify-between mb-2">
                    <input 
                      type="text" 
                      value={skill.name}
                      onChange={(e) => updateSkill(index, 'name', e.target.value)}
                      className="text-sm font-semibold bg-transparent border-b border-transparent focus:border-primary focus:outline-none w-2/3"
                      placeholder="Skill Name"
                    />
                    <div className="flex items-center space-x-2">
                      <span className="text-sm font-bold text-primary">{skill.level}%</span>
                      <button onClick={() => removeSkill(index)} className="text-red-400 hover:text-red-600">
                        <FaTrash size={12} />
                      </button>
                    </div>
                  </div>

                  {/* Filled Bar UI */}
                  <div className="relative w-full h-3 bg-gray-200 rounded-full overflow-hidden cursor-pointer">
                    <div 
                      className="absolute top-0 left-0 h-full bg-gradient-to-r from-blue-400 to-blue-600 transition-all duration-300 ease-out"
                      style={{ width: `${skill.level}%` }}
                    ></div>
                    <input 
                      type="range" 
                      min="0" 
                      max="100" 
                      value={skill.level}
                      onChange={(e) => updateSkill(index, 'level', parseInt(e.target.value))}
                      className="absolute top-0 left-0 w-full h-full opacity-0 cursor-pointer"
                      title="Drag to adjust skill level"
                    />
                  </div>
                </div>
              ))}
              <Button onClick={addSkill} variant="outline" className="w-full mt-4 text-sm">
                <FaPlus className="mr-2" /> Add Skill
              </Button>
            </div>
          </Card>
        </div>
        
        {/* RIGHT COLUMN (Form) */}
        <div className="lg:col-span-2">
          <Card className="mb-6">
            <h3 className="text-lg font-semibold mb-6">Personal Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">First Name</label>
                <input className="input-field" value={profile.firstName} onChange={(e) => handleInputChange('firstName', e.target.value)} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Last Name</label>
                <input className="input-field" value={profile.lastName} onChange={(e) => handleInputChange('lastName', e.target.value)} />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Bio</label>
                <textarea className="input-field" rows="3" value={profile.bio} onChange={(e) => handleInputChange('bio', e.target.value)} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
                <input className="input-field" value={profile.phone} onChange={(e) => handleInputChange('phone', e.target.value)} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">University</label>
                <input className="input-field" value={profile.university} onChange={(e) => handleInputChange('university', e.target.value)} />
              </div>
            </div>
            <div className="flex justify-end mt-6">
              <Button onClick={handleSave}>Save Changes</Button>
            </div>
          </Card>
          
          {/* Experience & Education */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Experience Card */}
            <Card>
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-semibold">Experience</h3>
                <button onClick={addExperience} className="text-primary"><FaPlus /></button>
              </div>
              <div className="space-y-6">
                {profile.experience.map((exp, index) => (
                  <div key={index} className="border-l-4 border-primary pl-4 py-2 relative group">
                    <button onClick={() => removeExperience(index)} className="absolute top-0 right-0 text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"><FaTrash size={12}/></button>
                    
                    {/* RESTORED INPUTS */}
                    <input 
                      className="font-bold w-full bg-transparent border-b border-transparent focus:border-primary focus:outline-none mb-1" 
                      value={exp.title} 
                      onChange={(e) => updateExperience(index, 'title', e.target.value)} 
                      placeholder="Job Title" 
                    />
                    <input 
                      className="text-sm text-gray-700 w-full bg-transparent border-b border-transparent focus:border-primary focus:outline-none mb-1" 
                      value={exp.company} 
                      onChange={(e) => updateExperience(index, 'company', e.target.value)} 
                      placeholder="Company" 
                    />
                    <input 
                      className="text-xs text-gray-500 w-full bg-transparent border-b border-transparent focus:border-primary focus:outline-none mb-2" 
                      value={exp.period} 
                      onChange={(e) => updateExperience(index, 'period', e.target.value)} 
                      placeholder="Period (e.g. 2023 - 2024)" 
                    />
                    <textarea 
                      className="text-sm text-gray-600 w-full bg-transparent border border-transparent focus:border-primary focus:outline-none resize-none" 
                      rows="2"
                      value={exp.description} 
                      onChange={(e) => updateExperience(index, 'description', e.target.value)} 
                      placeholder="Description of role..." 
                    />
                  </div>
                ))}
              </div>
            </Card>

            {/* Education Card */}
            <Card>
              <div className="flex items-center justify-between mb-6">
                 <h3 className="font-semibold">Education</h3>
                 <button onClick={addEducation} className="text-primary"><FaPlus /></button>
              </div>
               <div className="space-y-6">
                {profile.education.map((edu, index) => (
                  <div key={index} className="border-l-4 border-purple-500 pl-4 py-2 relative group">
                     <button onClick={() => removeEducation(index)} className="absolute top-0 right-0 text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"><FaTrash size={12}/></button>
                     
                     {/* RESTORED INPUTS */}
                     <input 
                        className="font-bold w-full bg-transparent border-b border-transparent focus:border-primary focus:outline-none mb-1" 
                        value={edu.institution} 
                        onChange={(e) => updateEducation(index, 'institution', e.target.value)} 
                        placeholder="Institution Name" 
                     />
                     <input 
                        className="text-sm text-gray-700 w-full bg-transparent border-b border-transparent focus:border-primary focus:outline-none mb-1" 
                        value={edu.degree} 
                        onChange={(e) => updateEducation(index, 'degree', e.target.value)} 
                        placeholder="Degree / Major" 
                     />
                     <input 
                        className="text-xs text-gray-500 w-full bg-transparent border-b border-transparent focus:border-primary focus:outline-none mb-2" 
                        value={edu.period} 
                        onChange={(e) => updateEducation(index, 'period', e.target.value)} 
                        placeholder="Year (e.g. 2020 - 2024)" 
                     />
                     <textarea 
                        className="text-sm text-gray-600 w-full bg-transparent border border-transparent focus:border-primary focus:outline-none resize-none" 
                        rows="2"
                        value={edu.details} 
                        onChange={(e) => updateEducation(index, 'details', e.target.value)} 
                        placeholder="Details (GPA, Coursework)..." 
                     />
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </div>
      
      {/* Helper CSS Class for Inputs */}
      <style>{`
        .input-field {
          width: 100%;
          padding: 0.5rem 1rem;
          border: 1px solid #d1d5db;
          border-radius: 0.5rem;
          outline: none;
        }
        .input-field:focus {
          border-color: #3b82f6;
          box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.2);
        }
      `}</style>
    </StudentLayout>
  );
};

export default Profile;