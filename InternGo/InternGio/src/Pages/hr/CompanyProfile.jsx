import React, { useState, useEffect } from 'react';
import HRLayout from '../../component/hr/layout/HRLayout';
import { FaBuilding, FaMapMarkerAlt, FaGlobe, FaPhone, FaEnvelope, FaUsers, FaEdit, FaSave, FaSpinner, FaCamera } from 'react-icons/fa';

const CompanyProfile = () => {
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  
  const [companyData, setCompanyData] = useState({
    name: "",
    industry: "",
    founded: "",
    size: "",
    location: "",
    website: "",
    phone: "",
    email: "",
    description: "",
    mission: "",
    values: [],
    departments: [],
    benefits: [],
    logo_url: null 
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await fetch('https://interngo-backend-70jc.onrender.com/api/hr/company-profile', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        // If profile exists, populate it. If not, we keep the default empty state.
        if (data && Object.keys(data).length > 0) {
          setCompanyData(data);
        }
      }
    } catch (error) {
      console.error("Error fetching profile:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    setCompanyData(prev => ({ ...prev, [field]: value }));
  };

  // --- Handle Image Upload (Multer) ---
  const handleLogoUpload = async (event) => {
    try {
      setUploading(true);
      const file = event.target.files[0];
      if (!file) return;

      const token = localStorage.getItem('token');
      if (!token) return;

      const formData = new FormData();
      formData.append('logo', file);

      const response = await fetch('https://interngo-backend-70jc.onrender.com/api/hr/company-profile/upload', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
          // Do not set Content-Type here; browser sets it automatically with FormData boundaries
        },
        body: formData
      });

      if (!response.ok) throw new Error('Failed to upload logo');
      
      const data = await response.json();
      
      // Update Local State with the new URL returned from your Node.js server
      handleInputChange('logo_url', data.logoUrl);
      alert('Logo uploaded successfully!');

    } catch (error) {
      alert('Error uploading image: ' + error.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await fetch('https://interngo-backend-70jc.onrender.com/api/hr/company-profile', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(companyData)
      });

      if (!response.ok) throw new Error('Failed to save profile');

      setIsEditing(false);
      alert('Company profile saved successfully!');
    } catch (error) {
      console.error("Error saving profile:", error);
      alert("Failed to save profile.");
    }
  };

  if (loading) {
    return (
      <HRLayout pageTitle="Company Profile">
        <div className="flex justify-center items-center h-[60vh]">
          <FaSpinner className="animate-spin text-4xl text-blue-600" />
        </div>
      </HRLayout>
    );
  }

  return (
    <HRLayout pageTitle="Company Profile">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Company Profile</h1>
            <p className="text-gray-600">Manage your company information and branding</p>
          </div>
          <button
            onClick={() => isEditing ? handleSave() : setIsEditing(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center shadow-sm"
          >
            {isEditing ? <FaSave className="mr-2" /> : <FaEdit className="mr-2" />}
            {isEditing ? 'Save Changes' : 'Edit Profile'}
          </button>
        </div>

        {/* Company Overview */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center space-x-6 mb-6">
            
            {/* LOGO UPLOAD SECTION */}
            <div className="relative group">
              <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-gray-100 flex items-center justify-center bg-blue-50">
                {uploading ? (
                  <FaSpinner className="animate-spin text-blue-500 text-xl" />
                ) : companyData.logo_url ? (
                  <img 
                    src={companyData.logo_url} 
                    alt="Company Logo" 
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <FaBuilding className="text-blue-300 text-4xl" />
                )}
              </div>

              {/* Overlay for Editing */}
              {isEditing && (
                <label className="absolute inset-0 bg-black bg-opacity-40 rounded-full flex items-center justify-center cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity">
                  <FaCamera className="text-white text-2xl" />
                  <input 
                    type="file" 
                    accept="image/*" 
                    className="hidden" 
                    onChange={handleLogoUpload}
                    disabled={uploading}
                  />
                </label>
              )}
            </div>

            <div className="w-full">
               {isEditing ? (
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input 
                      type="text" 
                      value={companyData.name} 
                      onChange={(e) => handleInputChange('name', e.target.value)}
                      className="text-xl font-bold border border-gray-300 rounded px-2 py-1 w-full"
                      placeholder="Company Name"
                    />
                    <input 
                      type="text" 
                      value={companyData.industry} 
                      onChange={(e) => handleInputChange('industry', e.target.value)}
                      className="text-gray-600 border border-gray-300 rounded px-2 py-1 w-full"
                      placeholder="Industry (e.g. Technology)"
                    />
                 </div>
               ) : (
                 <>
                  <h2 className="text-2xl font-bold text-gray-800">{companyData.name || "Company Name"}</h2>
                  <p className="text-gray-600">{companyData.industry || "Industry"}</p>
                 </>
               )}
            </div>
          </div>

          {/* Contact Info Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
            <div className="flex items-center space-x-3">
              <FaMapMarkerAlt className="text-gray-400" />
              <div className="w-full">
                <p className="text-sm text-gray-500">Location</p>
                {isEditing ? (
                  <input
                    type="text"
                    value={companyData.location || ''}
                    onChange={(e) => handleInputChange('location', e.target.value)}
                    className="w-full px-2 py-1 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500"
                  />
                ) : (
                  <p className="font-medium">{companyData.location || "N/A"}</p>
                )}
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <FaGlobe className="text-gray-400" />
              <div className="w-full">
                <p className="text-sm text-gray-500">Website</p>
                {isEditing ? (
                  <input
                    type="text"
                    value={companyData.website || ''}
                    onChange={(e) => handleInputChange('website', e.target.value)}
                    className="w-full px-2 py-1 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500"
                  />
                ) : (
                  <p className="font-medium truncate max-w-[150px]">
                    {companyData.website ? <a href={companyData.website} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline">{companyData.website}</a> : "N/A"}
                  </p>
                )}
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <FaPhone className="text-gray-400" />
              <div className="w-full">
                <p className="text-sm text-gray-500">Phone</p>
                {isEditing ? (
                  <input
                    type="text"
                    value={companyData.phone || ''}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    className="w-full px-2 py-1 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500"
                  />
                ) : (
                  <p className="font-medium">{companyData.phone || "N/A"}</p>
                )}
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <FaEnvelope className="text-gray-400" />
              <div className="w-full">
                <p className="text-sm text-gray-500">Email</p>
                {isEditing ? (
                  <input
                    type="email"
                    value={companyData.email || ''}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    className="w-full px-2 py-1 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500"
                  />
                ) : (
                  <p className="font-medium truncate max-w-[150px]">{companyData.email || "N/A"}</p>
                )}
              </div>
            </div>
          </div>

          {/* Company Details */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <h3 className="font-semibold mb-3">Company Description</h3>
              {isEditing ? (
                <textarea
                  value={companyData.description || ''}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  rows="4"
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                  placeholder="Tell us about your company..."
                />
              ) : (
                <p className="text-gray-600 leading-relaxed">{companyData.description || "No description provided."}</p>
              )}
            </div>
            
            <div>
              <h3 className="font-semibold mb-3">Mission Statement</h3>
              {isEditing ? (
                <textarea
                  value={companyData.mission || ''}
                  onChange={(e) => handleInputChange('mission', e.target.value)}
                  rows="4"
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                  placeholder="What is your mission?"
                />
              ) : (
                <p className="text-gray-600 italic">"{companyData.mission || "No mission statement provided."}"</p>
              )}
            </div>
          </div>
        </div>

        {/* Lower Section: Values, Departments, Benefits */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="font-semibold mb-4">Core Values</h3>
            <div className="space-y-3">
              {(companyData.values || []).map((value, index) => (
                <div key={index} className="flex items-center">
                  <div className="w-2 h-2 bg-blue-600 rounded-full mr-3"></div>
                  {isEditing ? (
                    <input
                      type="text"
                      value={value}
                      onChange={(e) => {
                        const newArr = [...companyData.values];
                        newArr[index] = e.target.value;
                        handleInputChange('values', newArr);
                      }}
                      className="flex-1 px-2 py-1 border rounded focus:ring-1 focus:ring-blue-500 outline-none"
                    />
                  ) : <span>{value}</span>}
                </div>
              ))}
              {isEditing && (
                 <button onClick={() => handleInputChange('values', [...(companyData.values || []), "New Value"])} className="text-sm text-blue-500 mt-2">+ Add Value</button>
              )}
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="font-semibold mb-4">Departments</h3>
            <div className="space-y-3">
              {(companyData.departments || []).map((dept, index) => (
                <div key={index} className="flex items-center">
                  <FaUsers className="text-gray-400 mr-3" />
                  {isEditing ? (
                    <input
                      type="text"
                      value={dept}
                      onChange={(e) => {
                        const newArr = [...companyData.departments];
                        newArr[index] = e.target.value;
                        handleInputChange('departments', newArr);
                      }}
                      className="flex-1 px-2 py-1 border rounded focus:ring-1 focus:ring-blue-500 outline-none"
                    />
                  ) : <span>{dept}</span>}
                </div>
              ))}
              {isEditing && (
                 <button onClick={() => handleInputChange('departments', [...(companyData.departments || []), "New Dept"])} className="text-sm text-blue-500 mt-2">+ Add Department</button>
              )}
            </div>
          </div>

           <div className="bg-white rounded-lg shadow p-6">
            <h3 className="font-semibold mb-4">Benefits</h3>
            <div className="space-y-3">
              {(companyData.benefits || []).map((b, index) => (
                <div key={index} className="flex items-center">
                  <div className="w-2 h-2 bg-green-500 rounded-full mr-3"></div>
                  {isEditing ? (
                    <input
                      type="text"
                      value={b}
                      onChange={(e) => {
                        const newArr = [...companyData.benefits];
                        newArr[index] = e.target.value;
                        handleInputChange('benefits', newArr);
                      }}
                      className="flex-1 px-2 py-1 border rounded focus:ring-1 focus:ring-blue-500 outline-none"
                    />
                  ) : <span>{b}</span>}
                </div>
              ))}
              {isEditing && (
                 <button onClick={() => handleInputChange('benefits', [...(companyData.benefits || []), "New Benefit"])} className="text-sm text-blue-500 mt-2">+ Add Benefit</button>
              )}
            </div>
          </div>

        </div>
      </div>
    </HRLayout>
  );
};

export default CompanyProfile;