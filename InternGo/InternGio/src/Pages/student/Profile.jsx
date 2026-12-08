import React, { useState, useEffect, useRef } from 'react';
import StudentLayout from '../../component/student/layout/StudentLayout';
import {
  FaUser, FaCamera, FaEnvelope, FaPhone, FaPlus, FaTrash,
  FaCheckCircle, FaClock, FaExclamationTriangle, FaUniversity, FaIdCard
} from 'react-icons/fa';
import Button from '../../component/shared/Button';
import Card from '../../component/shared/Card';

const Profile = () => {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [universities, setUniversities] = useState([]);
  const fileInputRef = useRef(null);

  const [profile, setProfile] = useState({
    firstName: '',
    lastName: '',
    email: '',
    avatarUrl: null,
    phone: '',
    university: '',
    registrationNumber: '',
    universityApprovalStatus: 'pending',
    universityApprovalNote: '',
    approvedAt: null,
    major: '',
    gpa: '',
    graduation: '',
    bio: '',
    skills: [],
    experience: [],
    education: []
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const userString = localStorage.getItem('user');
      const token = localStorage.getItem('token');
      if (!userString || !token) return;

      const user = JSON.parse(userString);
      const fullName = user.fullName || '';
      const nameParts = fullName.split(' ');

      setProfile(prev => ({
        ...prev,
        firstName: nameParts[0] || '',
        lastName: nameParts.slice(1).join(' ') || '',
        email: user.email || '',
      }));

      const [response, uniRes] = await Promise.all([
        fetch('https://interngo-backend-70jc.onrender.com/api/profile', {
          headers: { Authorization: `Bearer ${token}` }
        }),
        fetch('https://interngo-backend-70jc.onrender.com/api/profile/universities')
      ]);

      if (uniRes.ok) {
        const uniList = await uniRes.json();
        setUniversities(Array.isArray(uniList) ? uniList : []);
      }

      if (response.ok) {
        const dbProfile = await response.json();
        if (dbProfile.id) {
          let parsedSkills = [];
          let parsedExperience = [];
          let parsedEducation = [];

          try {
            parsedSkills = typeof dbProfile.skills === 'string'
              ? JSON.parse(dbProfile.skills)
              : (dbProfile.skills || []);
            parsedExperience = typeof dbProfile.experience === 'string'
              ? JSON.parse(dbProfile.experience)
              : (dbProfile.experience || []);
            parsedEducation = typeof dbProfile.education === 'string'
              ? JSON.parse(dbProfile.education)
              : (dbProfile.education || []);
          } catch (e) {
            console.error('Error parsing JSON from database:', e);
          }

          setProfile(prev => ({
            ...prev,
            phone: dbProfile.phone || '',
            university: dbProfile.university || '',
            registrationNumber: dbProfile.registrationNumber || '',
            universityApprovalStatus: dbProfile.universityApprovalStatus || 'pending',
            universityApprovalNote: dbProfile.universityApprovalNote || '',
            approvedAt: dbProfile.approvedAt || null,
            major: dbProfile.major || '',
            gpa: dbProfile.gpa || '',
            graduation: dbProfile.graduationDate || '',
            bio: dbProfile.bio || '',
            skills: parsedSkills,
            experience: parsedExperience,
            education: parsedEducation,
            avatarUrl: dbProfile.avatarUrl || null
          }));
        }
      }
    } catch (error) {
      console.error('Error loading data:', error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAvatarClick = () => fileInputRef.current.click();

  const uploadAvatar = async (event) => {
    try {
      setUploading(true);
      const file = event.target.files[0];
      if (!file) return;

      const token = localStorage.getItem('token');
      const formData = new FormData();
      formData.append('avatar', file);

      const response = await fetch('https://interngo-backend-70jc.onrender.com/api/profile/avatar', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData
      });

      if (!response.ok) throw new Error('Failed to upload image');

      const data = await response.json();
      setProfile(prev => ({ ...prev, avatarUrl: data.avatarUrl }));
      alert('Profile picture updated!');
    } catch (error) {
      console.error('Error uploading avatar:', error);
      alert('Upload failed. Make sure your backend is running!');
    } finally {
      setUploading(false);
    }
  };

  const handleInputChange = (field, value) => {
    setProfile(prev => ({ ...prev, [field]: value }));
  };

  const addSkill = () => setProfile(prev => ({ ...prev, skills: [...prev.skills, { name: 'New Skill', level: 50 }] }));
  const updateSkill = (index, field, value) => {
    const newSkills = [...profile.skills];
    newSkills[index][field] = value;
    setProfile(prev => ({ ...prev, skills: newSkills }));
  };
  const removeSkill = (index) => setProfile(prev => ({ ...prev, skills: prev.skills.filter((_, i) => i !== index) }));

  const addExperience = () => setProfile(prev => ({ ...prev, experience: [...prev.experience, { title: '', company: '', period: '', description: '' }] }));
  const updateExperience = (index, field, value) => {
    const newExp = [...profile.experience];
    newExp[index][field] = value;
    setProfile(prev => ({ ...prev, experience: newExp }));
  };
  const removeExperience = (index) => setProfile(prev => ({ ...prev, experience: prev.experience.filter((_, i) => i !== index) }));

  const addEducation = () => setProfile(prev => ({ ...prev, education: [...prev.education, { institution: '', degree: '', period: '', details: '' }] }));
  const updateEducation = (index, field, value) => {
    const newEdu = [...profile.education];
    newEdu[index][field] = value;
    setProfile(prev => ({ ...prev, education: newEdu }));
  };
  const removeEducation = (index) => setProfile(prev => ({ ...prev, education: prev.education.filter((_, i) => i !== index) }));

  const handleSave = async () => {
    try {
      setSaving(true);
      const token = localStorage.getItem('token');
      if (!token) return alert('You must be logged in.');

      const payload = {
        firstName: profile.firstName,
        lastName: profile.lastName,
        phone: profile.phone,
        university: profile.university,
        registrationNumber: profile.registrationNumber,
        major: profile.major,
        gpa: profile.gpa,
        graduationDate: profile.graduation,
        skills: profile.skills,
        experience: profile.experience,
        bio: profile.bio,
        education: profile.education
      };

      const response = await fetch('https://interngo-backend-70jc.onrender.com/api/profile/update', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to save profile to database');

      if (data.user) {
        localStorage.setItem('user', JSON.stringify(data.user));
      }
      if (data.profile) {
        setProfile(prev => ({
          ...prev,
          university: data.profile.university || '',
          registrationNumber: data.profile.registrationNumber || '',
          universityApprovalStatus: data.profile.universityApprovalStatus || 'pending',
          universityApprovalNote: data.profile.universityApprovalNote || '',
          approvedAt: data.profile.approvedAt || null
        }));
      }

      alert(data.message || 'Profile saved successfully!');
    } catch (error) {
      console.error('Error saving profile:', error.message);
      alert('Error saving profile: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <StudentLayout pageTitle="My Profile" pageSubtitle="Manage your personal information">
        <div className="p-10 text-center text-gray-500">Loading Profile...</div>
      </StudentLayout>
    );
  }

  const hasIdentity = Boolean(profile.university?.trim() && profile.registrationNumber?.trim());
  const universityOptions =
    profile.university && !universities.some(u => u.toLowerCase() === profile.university.trim().toLowerCase())
      ? [profile.university, ...universities]
      : universities;

  return (
    <StudentLayout pageTitle="My Profile" pageSubtitle="Manage your personal information">
      {/* University Verification Status Banner */}
      <div className="mb-6">
        {!hasIdentity ? (
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-3">
            <FaExclamationTriangle className="text-amber-600 text-xl mt-0.5 flex-shrink-0" />
            <div>
              <h4 className="font-semibold text-amber-900">Complete Your University Verification Details</h4>
              <p className="text-sm text-amber-800">
                Select your University and enter your Student Registration Number below, then save your profile so your University Admin can approve you to apply for internships.
              </p>
            </div>
          </div>
        ) : profile.universityApprovalStatus === 'approved' ? (
          <div className="p-4 rounded-xl bg-green-50 border border-green-200 flex items-start gap-3">
            <FaCheckCircle className="text-green-600 text-xl mt-0.5 flex-shrink-0" />
            <div>
              <h4 className="font-semibold text-green-900">University Verified Student</h4>
              <p className="text-sm text-green-800">
                Approved by <span className="font-medium">{profile.university}</span> (Reg. No: <span className="font-medium">{profile.registrationNumber}</span>). You are eligible to apply for internships.
              </p>
              {profile.universityApprovalNote && (
                <p className="text-xs text-green-700 mt-1">Admin Note: {profile.universityApprovalNote}</p>
              )}
            </div>
          </div>
        ) : profile.universityApprovalStatus === 'rejected' ? (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 flex items-start gap-3">
            <FaExclamationTriangle className="text-red-600 text-xl mt-0.5 flex-shrink-0" />
            <div>
              <h4 className="font-semibold text-red-900">University Verification Rejected</h4>
              <p className="text-sm text-red-800">
                Your verification for <span className="font-medium">{profile.university}</span> (Reg. No: <span className="font-medium">{profile.registrationNumber}</span>) was rejected.
                {profile.universityApprovalNote ? ` Reason: ${profile.universityApprovalNote}` : ' Please double-check your registration number and university, then save again.'}
              </p>
            </div>
          </div>
        ) : (
          <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 flex items-start gap-3">
            <FaClock className="text-blue-600 text-xl mt-0.5 flex-shrink-0" />
            <div>
              <h4 className="font-semibold text-blue-900">Pending University Admin Approval</h4>
              <p className="text-sm text-blue-800">
                Your request for <span className="font-medium">{profile.university}</span> (Reg. No: <span className="font-medium">{profile.registrationNumber}</span>) is awaiting approval. You can browse internships now, and apply once approved.
              </p>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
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
                  className="absolute bottom-2 right-2 w-10 h-10 bg-blue-600 text-white rounded-full shadow-lg flex items-center justify-center hover:bg-blue-700 transition-colors"
                >
                  {uploading ? <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div> : <FaCamera size={16} />}
                </button>
              </div>

              <h2 className="text-xl font-bold">{profile.firstName} {profile.lastName}</h2>
              <p className="text-gray-600">{profile.major || 'Student'}</p>
              {profile.university && (
                <p className="text-xs text-blue-600 font-medium mt-1 flex items-center justify-center gap-1">
                  <FaUniversity /> {profile.university}
                </p>
              )}
              {profile.registrationNumber && (
                <p className="text-xs text-gray-500 mt-0.5 flex items-center justify-center gap-1">
                  <FaIdCard /> Reg No: {profile.registrationNumber}
                </p>
              )}

              <div className="mt-6 space-y-3 text-sm text-gray-600">
                <div className="flex items-center justify-center space-x-2">
                  <FaEnvelope className="text-gray-400" />
                  <span>{profile.email}</span>
                </div>
                <div className="flex items-center justify-center space-x-2">
                  <FaPhone className="text-gray-400" />
                  <span>{profile.phone || 'No phone'}</span>
                </div>
              </div>
            </div>
          </Card>

          <Card className="mt-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold">Skills</h3>
              <button onClick={addSkill} className="text-blue-600 hover:text-blue-800"><FaPlus /></button>
            </div>
            <div className="space-y-6">
              {profile.skills.map((skill, index) => (
                <div key={index} className="relative group">
                  <div className="flex justify-between mb-2">
                    <input
                      type="text"
                      value={skill.name}
                      onChange={(e) => updateSkill(index, 'name', e.target.value)}
                      className="text-sm font-semibold bg-transparent border-b border-transparent focus:border-blue-500 focus:outline-none w-2/3"
                      placeholder="Skill Name"
                    />
                    <div className="flex items-center space-x-2">
                      <span className="text-sm font-bold text-blue-600">{skill.level}%</span>
                      <button onClick={() => removeSkill(index)} className="text-red-400 hover:text-red-600">
                        <FaTrash size={12} />
                      </button>
                    </div>
                  </div>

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
                      onChange={(e) => updateSkill(index, 'level', parseInt(e.target.value, 10))}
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
                <label className="block text-sm font-medium text-gray-700 mb-2">University / Campus</label>
                <select
                  className="input-field bg-white"
                  value={profile.university}
                  onChange={(e) => handleInputChange('university', e.target.value)}
                >
                  <option value="">
                    {universityOptions.length === 0
                      ? 'No universities registered by admins yet'
                      : '-- Select your University / Campus --'}
                  </option>
                  {universityOptions.map((uni) => (
                    <option key={uni} value={uni}>
                      {uni}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-gray-400 mt-1">
                  Changing your university or registration number resets approval to Pending.
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Student Registration Number</label>
                <input
                  className="input-field"
                  value={profile.registrationNumber}
                  onChange={(e) => handleInputChange('registrationNumber', e.target.value)}
                  placeholder="e.g. EG/2022/1234"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Major</label>
                <input className="input-field" value={profile.major} onChange={(e) => handleInputChange('major', e.target.value)} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">GPA</label>
                <input
                  className="input-field"
                  value={profile.gpa}
                  onChange={(e) => handleInputChange('gpa', e.target.value)}
                  placeholder="e.g. 3.8"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Graduation Date</label>
                <input
                  className="input-field"
                  value={profile.graduation}
                  onChange={(e) => handleInputChange('graduation', e.target.value)}
                  placeholder="e.g. May 2026"
                />
              </div>
            </div>
            <div className="flex justify-end mt-6">
              <Button onClick={handleSave} disabled={saving}>
                {saving ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-semibold">Experience</h3>
                <button onClick={addExperience} className="text-blue-600"><FaPlus /></button>
              </div>
              <div className="space-y-6">
                {profile.experience.map((exp, index) => (
                  <div key={index} className="border-l-4 border-blue-600 pl-4 py-2 relative group">
                    <button onClick={() => removeExperience(index)} className="absolute top-0 right-0 text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"><FaTrash size={12} /></button>
                    <input
                      className="font-bold w-full bg-transparent border-b border-transparent focus:border-blue-500 focus:outline-none mb-1"
                      value={exp.title}
                      onChange={(e) => updateExperience(index, 'title', e.target.value)}
                      placeholder="Job Title"
                    />
                    <input
                      className="text-sm text-gray-700 w-full bg-transparent border-b border-transparent focus:border-blue-500 focus:outline-none mb-1"
                      value={exp.company}
                      onChange={(e) => updateExperience(index, 'company', e.target.value)}
                      placeholder="Company"
                    />
                    <input
                      className="text-xs text-gray-500 w-full bg-transparent border-b border-transparent focus:border-blue-500 focus:outline-none mb-2"
                      value={exp.period}
                      onChange={(e) => updateExperience(index, 'period', e.target.value)}
                      placeholder="Period (e.g. 2023 - 2024)"
                    />
                    <textarea
                      className="text-sm text-gray-600 w-full bg-transparent border border-transparent focus:border-blue-500 focus:outline-none resize-none"
                      rows="2"
                      value={exp.description}
                      onChange={(e) => updateExperience(index, 'description', e.target.value)}
                      placeholder="Description of role..."
                    />
                  </div>
                ))}
              </div>
            </Card>

            <Card>
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-semibold">Education</h3>
                <button onClick={addEducation} className="text-blue-600"><FaPlus /></button>
              </div>
              <div className="space-y-6">
                {profile.education.map((edu, index) => (
                  <div key={index} className="border-l-4 border-purple-500 pl-4 py-2 relative group">
                    <button onClick={() => removeEducation(index)} className="absolute top-0 right-0 text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"><FaTrash size={12} /></button>
                    <input
                      className="font-bold w-full bg-transparent border-b border-transparent focus:border-blue-500 focus:outline-none mb-1"
                      value={edu.institution}
                      onChange={(e) => updateEducation(index, 'institution', e.target.value)}
                      placeholder="Institution Name"
                    />
                    <input
                      className="text-sm text-gray-700 w-full bg-transparent border-b border-transparent focus:border-blue-500 focus:outline-none mb-1"
                      value={edu.degree}
                      onChange={(e) => updateEducation(index, 'degree', e.target.value)}
                      placeholder="Degree / Major"
                    />
                    <input
                      className="text-xs text-gray-500 w-full bg-transparent border-b border-transparent focus:border-blue-500 focus:outline-none mb-2"
                      value={edu.period}
                      onChange={(e) => updateEducation(index, 'period', e.target.value)}
                      placeholder="Year (e.g. 2020 - 2024)"
                    />
                    <textarea
                      className="text-sm text-gray-600 w-full bg-transparent border border-transparent focus:border-blue-500 focus:outline-none resize-none"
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
