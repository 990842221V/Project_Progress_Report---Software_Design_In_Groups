import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import StudentLayout from '../../component/student/layout/StudentLayout';
import { FaUserCircle, FaBell, FaShieldAlt, FaSlidersH, FaTrash, FaSpinner } from 'react-icons/fa';
import Button from '../../component/shared/Button';
import Card from '../../component/shared/Card';

const Settings = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('account');
  const [password, setPassword] = useState({ current: '', new: '', confirm: '' });
  const [saving, setSaving] = useState(false);
  const [savingPrefs, setSavingPrefs] = useState(false);

  const [preferences, setPreferences] = useState({
    emailNotifications: true,
    pushNotifications: true,
    weeklySummary: false,
    profileVisibleToHR: true,
    showGpaToRecruiters: true,
    defaultJobType: 'All',
    preferredLocation: ''
  });

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await fetch('https://interngo-backend-70jc.onrender.com/api/settings', {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        if (data && data.preferences) {
          setPreferences(prev => ({ ...prev, ...data.preferences }));
        }
      }
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  };

  const handleSavePreferences = async () => {
    try {
      setSavingPrefs(true);
      const token = localStorage.getItem('token');
      if (!token) return alert('You must be logged in.');

      const response = await fetch('https://interngo-backend-70jc.onrender.com/api/settings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ preferences })
      });

      if (!response.ok) throw new Error('Failed to save settings');
      alert('Settings saved successfully!');
    } catch (error) {
      console.error('Error saving preferences:', error);
      alert('Error: ' + error.message);
    } finally {
      setSavingPrefs(false);
    }
  };

  const handlePasswordChange = async () => {
    if (password.new !== password.confirm) {
      return alert('Passwords do not match');
    }
    if (password.new.length < 6) {
      return alert('Password must be at least 6 characters long.');
    }

    try {
      setSaving(true);
      const token = localStorage.getItem('token');
      if (!token) throw new Error('No user logged in');

      const response = await fetch('https://interngo-backend-70jc.onrender.com/api/auth/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          currentPassword: password.current || undefined,
          newPassword: password.new
        })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to update password');

      alert('Password updated successfully!');
      setPassword({ current: '', new: '', confirm: '' });
    } catch (error) {
      alert('Error: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!window.confirm('Are you sure you want to permanently delete your account and all your data? This action cannot be undone.')) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await fetch('https://interngo-backend-70jc.onrender.com/api/settings/delete-account', {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!response.ok) throw new Error('Failed to delete account');

      localStorage.removeItem('token');
      localStorage.removeItem('user');
      alert('Your account has been deleted.');
      navigate('/login');
    } catch (error) {
      alert('Error: ' + error.message);
    }
  };

  const togglePref = (key) => {
    setPreferences(prev => ({ ...prev, [key]: !prev[key] }));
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
              type="password"
              placeholder="Current Password (optional)"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={password.current}
              onChange={(e) => setPassword({ ...password, current: e.target.value })}
            />
            <input
              type="password"
              placeholder="New Password"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={password.new}
              onChange={(e) => setPassword({ ...password, new: e.target.value })}
            />
            <input
              type="password"
              placeholder="Confirm New Password"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={password.confirm}
              onChange={(e) => setPassword({ ...password, confirm: e.target.value })}
            />
            <div className="flex justify-end">
              <Button onClick={handlePasswordChange} disabled={saving || !password.new}>
                {saving ? <span className="flex items-center"><FaSpinner className="animate-spin mr-2" /> Updating...</span> : 'Update Password'}
              </Button>
            </div>
          </div>
        </div>

        <div className="pt-6 border-t">
          <div className="flex justify-between items-center gap-4">
            <div>
              <h4 className="font-medium text-red-600">Delete Account</h4>
              <p className="text-sm text-gray-600">Permanently delete your account, applications, documents, and profile</p>
            </div>
            <Button variant="danger" icon={<FaTrash />} onClick={handleDeleteAccount}>
              Delete Account
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );

  const renderNotificationSettings = () => (
    <Card>
      <h3 className="text-lg font-semibold mb-6">Notification Settings</h3>
      <div className="space-y-4">
        <label className="flex items-center justify-between p-3 bg-gray-50 rounded-lg cursor-pointer">
          <div>
            <p className="font-medium text-gray-800">Email Notifications</p>
            <p className="text-xs text-gray-500">Receive application updates and interview alerts by email</p>
          </div>
          <input
            type="checkbox"
            checked={preferences.emailNotifications}
            onChange={() => togglePref('emailNotifications')}
            className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
          />
        </label>
        <label className="flex items-center justify-between p-3 bg-gray-50 rounded-lg cursor-pointer">
          <div>
            <p className="font-medium text-gray-800">In-App Notifications</p>
            <p className="text-xs text-gray-500">Show instant notifications in the top navigation bar</p>
          </div>
          <input
            type="checkbox"
            checked={preferences.pushNotifications}
            onChange={() => togglePref('pushNotifications')}
            className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
          />
        </label>
        <label className="flex items-center justify-between p-3 bg-gray-50 rounded-lg cursor-pointer">
          <div>
            <p className="font-medium text-gray-800">Weekly Digest</p>
            <p className="text-xs text-gray-500">Get a weekly summary of new matching internships</p>
          </div>
          <input
            type="checkbox"
            checked={preferences.weeklySummary}
            onChange={() => togglePref('weeklySummary')}
            className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
          />
        </label>
      </div>
      <div className="mt-6 flex justify-end">
        <Button onClick={handleSavePreferences} disabled={savingPrefs}>
          {savingPrefs ? 'Saving...' : 'Save Preferences'}
        </Button>
      </div>
    </Card>
  );

  const renderPrivacySettings = () => (
    <Card>
      <h3 className="text-lg font-semibold mb-6">Privacy & Security</h3>
      <div className="space-y-4">
        <label className="flex items-center justify-between p-3 bg-gray-50 rounded-lg cursor-pointer">
          <div>
            <p className="font-medium text-gray-800">Profile Visible to Recruiters</p>
            <p className="text-xs text-gray-500">Allow HR managers reviewing your applications to view your full profile</p>
          </div>
          <input
            type="checkbox"
            checked={preferences.profileVisibleToHR}
            onChange={() => togglePref('profileVisibleToHR')}
            className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
          />
        </label>
        <label className="flex items-center justify-between p-3 bg-gray-50 rounded-lg cursor-pointer">
          <div>
            <p className="font-medium text-gray-800">Display GPA on Applications</p>
            <p className="text-xs text-gray-500">Include your academic GPA on candidate cards shown to HR</p>
          </div>
          <input
            type="checkbox"
            checked={preferences.showGpaToRecruiters}
            onChange={() => togglePref('showGpaToRecruiters')}
            className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
          />
        </label>
      </div>
      <div className="mt-6 flex justify-end">
        <Button onClick={handleSavePreferences} disabled={savingPrefs}>
          {savingPrefs ? 'Saving...' : 'Save Privacy Settings'}
        </Button>
      </div>
    </Card>
  );

  const renderPreferences = () => (
    <Card>
      <h3 className="text-lg font-semibold mb-6">Search & Portal Preferences</h3>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Preferred Work Type</label>
          <select
            value={preferences.defaultJobType}
            onChange={(e) => setPreferences(prev => ({ ...prev, defaultJobType: e.target.value }))}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          >
            <option value="All">All Types</option>
            <option value="Remote">Remote</option>
            <option value="Hybrid">Hybrid</option>
            <option value="On-site">On-site</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Preferred Location</label>
          <input
            type="text"
            placeholder="e.g. San Francisco, Remote, New York"
            value={preferences.preferredLocation || ''}
            onChange={(e) => setPreferences(prev => ({ ...prev, preferredLocation: e.target.value }))}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>
      <div className="mt-6 flex justify-end">
        <Button onClick={handleSavePreferences} disabled={savingPrefs}>
          {savingPrefs ? 'Saving...' : 'Save Preferences'}
        </Button>
      </div>
    </Card>
  );

  return (
    <StudentLayout pageTitle="Settings" pageSubtitle="Manage your account preferences">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <Card padding="p-4">
            <nav className="space-y-1">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center space-x-3 p-3 rounded-lg transition-colors ${
                    activeTab === tab.id ? 'bg-blue-50 text-blue-600 font-medium' : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <span className="w-6 text-center">{tab.icon}</span>
                  <span>{tab.label}</span>
                </button>
              ))}
            </nav>
          </Card>
        </div>

        <div className="lg:col-span-2">
          {activeTab === 'account' && renderAccountSettings()}
          {activeTab === 'notifications' && renderNotificationSettings()}
          {activeTab === 'privacy' && renderPrivacySettings()}
          {activeTab === 'preferences' && renderPreferences()}
        </div>
      </div>
    </StudentLayout>
  );
};

export default Settings;
