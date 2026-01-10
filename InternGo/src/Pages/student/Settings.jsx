import React, { useState } from 'react';
import StudentLayout from '../../component/student/layout/StudentLayout';
import { FaUserCircle, FaBell, FaShieldAlt, FaSlidersH, FaTrash } from 'react-icons/fa';
import Button from '../../component/shared/Button';
import Card from '../../component/shared/Card';
import { supabase } from '../../supabaseClient';

const Settings = () => {
  const [activeTab, setActiveTab] = useState('account');
  const [password, setPassword] = useState({ new: '', confirm: '' });

  const handlePasswordChange = async () => {
    if (password.new !== password.confirm) return alert("Passwords do not match");
    try {
      const { error } = await supabase.auth.updateUser({ password: password.new });
      if (error) throw error;
      alert("Password updated successfully!");
      setPassword({ new: '', confirm: '' });
    } catch (error) {
      alert("Error: " + error.message);
    }
  };

  const tabs = [
    { id: 'account', label: 'Account Settings', icon: <FaUserCircle /> },
    { id: 'notifications', label: 'Notifications', icon: <FaBell /> },
    { id: 'privacy', label: 'Privacy & Security', icon: <FaShieldAlt /> },
    { id: 'preferences', label: 'Preferences', icon: <FaSlidersH /> }
  ];

  const renderAccountSettings = () => (
    <Card>
      <h3 className="text-lg font-semibold mb-6">Account Settings</h3>
      <div className="space-y-6">
        <div>
          <h4 className="font-medium mb-4">Change Password</h4>
          <div className="space-y-4">
            <input 
              type="password" placeholder="New Password"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              value={password.new} onChange={(e) => setPassword({...password, new: e.target.value})}
            />
            <input 
              type="password" placeholder="Confirm Password"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              value={password.confirm} onChange={(e) => setPassword({...password, confirm: e.target.value})}
            />
             <div className="flex justify-end">
               <Button onClick={handlePasswordChange}>Update Password</Button>
            </div>
          </div>
        </div>
        
        <div className="pt-6 border-t">
          <div className="flex justify-between items-center">
            <div>
              <h4 className="font-medium">Delete Account</h4>
              <p className="text-sm text-gray-600">Permanently delete your account and all data</p>
            </div>
            <Button variant="danger" icon={<FaTrash />}>Delete Account</Button>
          </div>
        </div>
      </div>
    </Card>
  );

  const renderNotificationSettings = () => (
    <Card>
      <h3 className="text-lg font-semibold mb-6">Notification Settings</h3>
      <div className="space-y-4">
         <label className="flex items-center space-x-3"><input type="checkbox" defaultChecked /> <span>Email Notifications</span></label>
         <label className="flex items-center space-x-3"><input type="checkbox" defaultChecked /> <span>Push Notifications</span></label>
         <label className="flex items-center space-x-3"><input type="checkbox" /> <span>Weekly Summary</span></label>
      </div>
      <div className="mt-4 flex justify-end"><Button>Save Preferences</Button></div>
    </Card>
  );

  return (
    <StudentLayout pageTitle="Settings" pageSubtitle="Manage your account preferences">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Sidebar */}
        <div className="lg:col-span-1">
          <Card padding="p-4">
            <nav className="space-y-1">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center space-x-3 p-3 rounded-lg ${activeTab === tab.id ? 'bg-blue-50 text-primary' : 'text-gray-700 hover:bg-gray-50'}`}
                >
                  <span className="w-6 text-center">{tab.icon}</span>
                  <span>{tab.label}</span>
                </button>
              ))}
            </nav>
          </Card>
        </div>
        
        {/* Content */}
        <div className="lg:col-span-2">
          {activeTab === 'account' && renderAccountSettings()}
          {activeTab === 'notifications' && renderNotificationSettings()}
          {/* Placeholders for others to keep UI intact */}
          {activeTab === 'privacy' && <Card><h3 className="text-lg font-semibold">Privacy Settings (Coming Soon)</h3></Card>}
          {activeTab === 'preferences' && <Card><h3 className="text-lg font-semibold">Preferences (Coming Soon)</h3></Card>}
        </div>
      </div>
    </StudentLayout>
  );
};

export default Settings;