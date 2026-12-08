import React, { useState, useEffect } from 'react';
import AdminLayout from '../../component/admin/layout/AdminLayout';
import Card from '../../component/shared/Card';
import Button from '../../component/shared/Button';
import { FaUserCircle, FaSlidersH, FaSpinner, FaUniversity } from 'react-icons/fa';

const Settings = () => {
  const [activeTab, setActiveTab] = useState('campus');
  const [password, setPassword] = useState({ current: '', new: '', confirm: '' });
  const [saving, setSaving] = useState(false);
  const [savingPrefs, setSavingPrefs] = useState(false);
  const [campusName, setCampusName] = useState('');
  const [savingCampus, setSavingCampus] = useState(false);

  const [preferences, setPreferences] = useState({
    requireDocumentVerification: true,
    allowNewRegistrations: true,
    emailAlertsForReports: true
  });

  useEffect(() => {
    const fetchSettingsAndCampus = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) return;
        const [settingsRes, campusRes] = await Promise.all([
          fetch('https://interngo-backend-70jc.onrender.com/api/settings', {
            headers: { Authorization: `Bearer ${token}` }
          }),
          fetch('https://interngo-backend-70jc.onrender.com/api/admin/campus', {
            headers: { Authorization: `Bearer ${token}` }
          })
        ]);

        if (settingsRes.ok) {
          const data = await settingsRes.json();
          if (data?.preferences) {
            setPreferences(prev => ({ ...prev, ...data.preferences }));
          }
        }
        if (campusRes.ok) {
          const campusData = await campusRes.json();
          setCampusName(campusData.campusName || '');
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchSettingsAndCampus();
  }, []);

  const handleSaveCampus = async (e) => {
    e.preventDefault();
    if (!campusName.trim()) {
      return alert('Please enter your university / campus name.');
    }

    try {
      setSavingCampus(true);
      const token = localStorage.getItem('token');
      const res = await fetch('https://interngo-backend-70jc.onrender.com/api/admin/campus', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ campusName: campusName.trim() })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save campus name');
      setCampusName(data.campusName);
      alert('University / Campus name saved! It is now visible in the Student Profile dropdown.');
    } catch (err) {
      alert(err.message);
    } finally {
      setSavingCampus(false);
    }
  };

  const handlePasswordChange = async () => {
    if (password.new !== password.confirm) return alert('Passwords do not match');
    if (password.new.length < 6) return alert('Password must be at least 6 characters.');

    try {
      setSaving(true);
      const token = localStorage.getItem('token');
      const res = await fetch('https://interngo-backend-70jc.onrender.com/api/auth/change-password', {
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
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update password');
      alert('Password updated successfully!');
      setPassword({ current: '', new: '', confirm: '' });
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleSavePrefs = async () => {
    try {
      setSavingPrefs(true);
      const token = localStorage.getItem('token');
      const res = await fetch('https://interngo-backend-70jc.onrender.com/api/settings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ preferences })
      });
      if (!res.ok) throw new Error('Failed to save preferences');
      alert('Admin settings saved!');
    } catch (err) {
      alert(err.message);
    } finally {
      setSavingPrefs(false);
    }
  };

  return (
    <AdminLayout pageTitle="Admin Settings" pageSubtitle="Configure your university campus name, credentials, and system policies">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <Card padding="p-4">
            <nav className="space-y-1">
              <button
                onClick={() => setActiveTab('campus')}
                className={`w-full flex items-center space-x-3 p-3 rounded-lg transition-colors ${
                  activeTab === 'campus' ? 'bg-purple-50 text-purple-700 font-medium' : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                <FaUniversity />
                <span>University / Campus</span>
              </button>
              <button
                onClick={() => setActiveTab('account')}
                className={`w-full flex items-center space-x-3 p-3 rounded-lg transition-colors ${
                  activeTab === 'account' ? 'bg-purple-50 text-purple-700 font-medium' : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                <FaUserCircle />
                <span>Account Security</span>
              </button>
              <button
                onClick={() => setActiveTab('system')}
                className={`w-full flex items-center space-x-3 p-3 rounded-lg transition-colors ${
                  activeTab === 'system' ? 'bg-purple-50 text-purple-700 font-medium' : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                <FaSlidersH />
                <span>System Policies</span>
              </button>
            </nav>
          </Card>
        </div>

        <div className="lg:col-span-2">
          {activeTab === 'campus' ? (
            <Card>
              <h3 className="text-lg font-semibold mb-2 flex items-center gap-2">
                <FaUniversity className="text-purple-600" /> University / Campus Configuration
              </h3>
              <p className="text-sm text-gray-600 mb-6">
                Enter your university or campus name below. Students will see this name in their Profile university dropdown, and your admin portal will manage approvals, documents, and daily logs for students of this campus.
              </p>
              <form onSubmit={handleSaveCampus} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    University / Campus Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. University of Colombo - Faculty of Computing"
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    value={campusName}
                    onChange={(e) => setCampusName(e.target.value)}
                    required
                  />
                </div>
                <div className="flex justify-end">
                  <Button type="submit" disabled={savingCampus}>
                    {savingCampus ? (
                      <span className="flex items-center"><FaSpinner className="animate-spin mr-2" /> Saving...</span>
                    ) : (
                      'Save Campus Name'
                    )}
                  </Button>
                </div>
              </form>
            </Card>
          ) : activeTab === 'account' ? (
            <Card>
              <h3 className="text-lg font-semibold mb-6">Change Administrator Password</h3>
              <div className="space-y-4">
                <input
                  type="password"
                  placeholder="Current Password (optional)"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  value={password.current}
                  onChange={(e) => setPassword({ ...password, current: e.target.value })}
                />
                <input
                  type="password"
                  placeholder="New Password"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  value={password.new}
                  onChange={(e) => setPassword({ ...password, new: e.target.value })}
                />
                <input
                  type="password"
                  placeholder="Confirm New Password"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  value={password.confirm}
                  onChange={(e) => setPassword({ ...password, confirm: e.target.value })}
                />
                <div className="flex justify-end">
                  <Button onClick={handlePasswordChange} disabled={saving || !password.new}>
                    {saving ? <span className="flex items-center"><FaSpinner className="animate-spin mr-2" /> Updating...</span> : 'Update Password'}
                  </Button>
                </div>
              </div>
            </Card>
          ) : (
            <Card>
              <h3 className="text-lg font-semibold mb-6">System Policies</h3>
              <div className="space-y-4">
                <label className="flex items-center justify-between p-3 bg-gray-50 rounded-lg cursor-pointer">
                  <div>
                    <p className="font-medium text-gray-800">Require Document Verification</p>
                    <p className="text-xs text-gray-500">Flag unverified student documents in admin review queue</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={preferences.requireDocumentVerification}
                    onChange={() => setPreferences(p => ({ ...p, requireDocumentVerification: !p.requireDocumentVerification }))}
                    className="w-4 h-4 text-purple-600 rounded"
                  />
                </label>
                <label className="flex items-center justify-between p-3 bg-gray-50 rounded-lg cursor-pointer">
                  <div>
                    <p className="font-medium text-gray-800">Allow Public Registrations</p>
                    <p className="text-xs text-gray-500">Permit new students and HRs to register from /signup</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={preferences.allowNewRegistrations}
                    onChange={() => setPreferences(p => ({ ...p, allowNewRegistrations: !p.allowNewRegistrations }))}
                    className="w-4 h-4 text-purple-600 rounded"
                  />
                </label>
                <label className="flex items-center justify-between p-3 bg-gray-50 rounded-lg cursor-pointer">
                  <div>
                    <p className="font-medium text-gray-800">Report Summary Alerts</p>
                    <p className="text-xs text-gray-500">Receive alerts on new internship postings and verifications</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={preferences.emailAlertsForReports}
                    onChange={() => setPreferences(p => ({ ...p, emailAlertsForReports: !p.emailAlertsForReports }))}
                    className="w-4 h-4 text-purple-600 rounded"
                  />
                </label>
              </div>
              <div className="mt-6 flex justify-end">
                <Button onClick={handleSavePrefs} disabled={savingPrefs}>
                  {savingPrefs ? 'Saving...' : 'Save Policies'}
                </Button>
              </div>
            </Card>
          )}
        </div>
      </div>
    </AdminLayout>
  );
};

export default Settings;
