import React, { useState, useEffect } from 'react';
import { supabase } from '../../supabaseClient';
import HRLayout from '../../component/hr/layout/HRLayout';
import { FaBell, FaShieldAlt, FaSpinner, FaSave } from 'react-icons/fa';

const Settings = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('notifications'); // Default to notifications now
  
  // State for Password Change
  const [passwordData, setPasswordData] = useState({
    newPassword: '',
    confirmPassword: ''
  });

  const [settings, setSettings] = useState({
    notifications: {
      newApplications: true,
      applicationUpdates: true,
      interviewReminders: true,
      systemAlerts: false,
      weeklyReports: true,
      marketingEmails: false
    },
    security: {
      sessionTimeout: "30"
    }
  });

  // 1. Fetch User Settings on Load
  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('user_settings')
        .select('preferences')
        .eq('user_id', user.id)
        .single();

      if (error && error.code !== 'PGRST116') throw error;

      if (data) {
        setSettings({
          notifications: data.preferences?.notifications || settings.notifications,
          security: data.preferences?.security || settings.security
        });
      }
    } catch (error) {
      console.error("Error loading settings:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSettingChange = (category, key, value) => {
    setSettings(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [key]: value
      }
    }));
  };

  // 2. Save Preferences to Database
  const handleSaveSettings = async () => {
    try {
      setSaving(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("No user logged in");

      // We only update the preferences JSONB column now
      const updates = {
        user_id: user.id,
        preferences: {
          notifications: settings.notifications,
          security: settings.security
        },
        updated_at: new Date()
      };

      const { error } = await supabase
        .from('user_settings')
        .upsert(updates);

      if (error) throw error;
      alert("Settings saved successfully!");

    } catch (error) {
      alert("Error saving settings: " + error.message);
    } finally {
      setSaving(false);
    }
  };

  // 3. Handle Password Change (Functional)
  const handlePasswordChange = async () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      alert("Passwords do not match!");
      return;
    }
    if (passwordData.newPassword.length < 6) {
      alert("Password must be at least 6 characters.");
      return;
    }

    try {
      setSaving(true);
      // This is the functional Supabase method for changing password
      const { error } = await supabase.auth.updateUser({
        password: passwordData.newPassword
      });

      if (error) throw error;
      
      alert("Password updated successfully!");
      setPasswordData({ newPassword: '', confirmPassword: '' });

    } catch (error) {
      alert("Error updating password: " + error.message);
    } finally {
      setSaving(false);
    }
  };

  const tabs = [
    { id: 'notifications', label: 'Notifications', icon: <FaBell /> },
    { id: 'security', label: 'Security', icon: <FaShieldAlt /> }
  ];

  if (loading) {
    return (
      <HRLayout pageTitle="Settings">
        <div className="flex justify-center items-center h-64">
          <FaSpinner className="animate-spin text-4xl text-blue-600" />
        </div>
      </HRLayout>
    );
  }

  // --- RENDER FUNCTIONS ---

  const renderNotificationSettings = () => (
    <div className="space-y-6">
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Email Notifications</h3>
        <div className="space-y-3">
          {Object.entries(settings.notifications).map(([key, value]) => (
            <div key={key} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
              <div>
                <p className="font-medium capitalize">{key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}</p>
                <p className="text-sm text-gray-500">Receive alerts for {key.replace(/([A-Z])/g, ' $1').toLowerCase()}</p>
              </div>
              <input
                type="checkbox"
                checked={value}
                onChange={(e) => handleSettingChange('notifications', key, e.target.checked)}
                className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
              />
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-end pt-4">
        <button 
          onClick={handleSaveSettings}
          disabled={saving}
          className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-secondary flex items-center"
        >
          {saving && <FaSpinner className="animate-spin mr-2" />} Save Preferences
        </button>
      </div>
    </div>
  );

  const renderSecuritySettings = () => (
    <div className="space-y-6">
      
      {/* Session Timeout Section */}
      <div className="space-y-4 pb-6 border-b border-gray-100">
        <h3 className="text-lg font-semibold">Session Management</h3>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Auto-Logout Timer</label>
          <select
            value={settings.security.sessionTimeout}
            onChange={(e) => handleSettingChange('security', 'sessionTimeout', e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="15">15 minutes</option>
            <option value="30">30 minutes</option>
            <option value="60">1 hour</option>
            <option value="120">2 hours</option>
          </select>
        </div>
        <div className="flex justify-end">
          <button 
            onClick={handleSaveSettings}
            className="text-sm text-primary hover:underline font-medium"
          >
            Save Session Setting
          </button>
        </div>
      </div>

      {/* Password Change Section */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Change Password</h3>
        <div className="space-y-4 bg-gray-50 p-4 rounded-lg border border-gray-200">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">New Password</label>
            <input 
              type="password" 
              value={passwordData.newPassword}
              onChange={(e) => setPasswordData(prev => ({...prev, newPassword: e.target.value}))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-white" 
              placeholder="Min 6 characters"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Confirm New Password</label>
            <input 
              type="password" 
              value={passwordData.confirmPassword}
              onChange={(e) => setPasswordData(prev => ({...prev, confirmPassword: e.target.value}))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-white" 
              placeholder="Re-enter password"
            />
          </div>
          <button 
            onClick={handlePasswordChange}
            disabled={saving || !passwordData.newPassword}
            className={`px-6 py-2 rounded-lg text-white font-medium ${!passwordData.newPassword ? 'bg-gray-400 cursor-not-allowed' : 'bg-primary hover:bg-secondary'}`}
          >
            {saving ? 'Updating...' : 'Update Password'}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <HRLayout pageTitle="Settings">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Settings Navigation */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow sticky top-6">
            <nav className="space-y-1 p-4">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center space-x-3 p-3 rounded-lg transition-colors ${
                    activeTab === tab.id ? 'bg-blue-50 text-primary font-medium' : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <span className="w-5 text-lg">{tab.icon}</span>
                  <span>{tab.label}</span>
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Settings Content */}
        <div className="lg:col-span-3">
          <div className="bg-white rounded-lg shadow p-6 min-h-[500px]">
            {activeTab === 'notifications' && renderNotificationSettings()}
            {activeTab === 'security' && renderSecuritySettings()}
          </div>
        </div>
      </div>
    </HRLayout>
  );
};

export default Settings;