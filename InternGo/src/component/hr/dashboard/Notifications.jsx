import React from 'react';
import { FaBell, FaInfoCircle, FaCheckCircle, FaExclamationTriangle } from 'react-icons/fa';

const Notifications = ({ notifications }) => {
  
  const getIcon = (type) => {
    switch(type) {
      case 'alert': return <FaExclamationTriangle className="text-red-500" />;
      case 'success': return <FaCheckCircle className="text-green-500" />;
      default: return <FaInfoCircle className="text-blue-500" />;
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-bold text-gray-800 text-lg">Notifications</h3>
        <button className="text-blue-600 text-sm hover:underline">Mark all read</button>
      </div>
      <div className="space-y-4">
        {notifications.length === 0 ? (
          <div className="text-center py-6 text-gray-400">
            <FaBell className="mx-auto mb-2 text-2xl" />
            <p>No new notifications</p>
          </div>
        ) : (
          notifications.map((notif) => (
            <div key={notif.id} className="flex gap-3 items-start p-3 bg-gray-50 rounded-lg">
              <div className="mt-1">{getIcon(notif.type)}</div>
              <div>
                <p className="text-sm text-gray-800">{notif.message}</p>
                <p className="text-xs text-gray-400 mt-1">{new Date(notif.created_at).toLocaleTimeString()}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Notifications;