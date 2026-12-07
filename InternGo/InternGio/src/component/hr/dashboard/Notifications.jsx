import React from 'react';
import { FaBell, FaInfoCircle, FaCheckCircle, FaExclamationTriangle } from 'react-icons/fa';

const Notifications = ({ notifications = [], onMarkAllRead, onNotificationClick }) => {
  const getIcon = (type) => {
    switch (type) {
      case 'alert':
        return <FaExclamationTriangle className="text-red-500" />;
      case 'success':
        return <FaCheckCircle className="text-green-500" />;
      default:
        return <FaInfoCircle className="text-blue-500" />;
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-bold text-gray-800 text-lg">Notifications</h3>
        {notifications.some(n => !n.isRead) && onMarkAllRead && (
          <button onClick={onMarkAllRead} className="text-blue-600 text-sm hover:underline">
            Mark all read
          </button>
        )}
      </div>
      <div className="space-y-3">
        {notifications.length === 0 ? (
          <div className="text-center py-6 text-gray-400">
            <FaBell className="mx-auto mb-2 text-2xl" />
            <p className="text-sm">No new notifications</p>
          </div>
        ) : (
          notifications.map((notif) => (
            <div
              key={notif.id}
              onClick={() => onNotificationClick && onNotificationClick(notif)}
              className={`flex gap-3 items-start p-3 rounded-lg cursor-pointer transition-colors ${
                notif.isRead ? 'bg-gray-50 hover:bg-gray-100' : 'bg-blue-50 hover:bg-blue-100/70'
              }`}
            >
              <div className="mt-1">{getIcon(notif.type)}</div>
              <div className="flex-1">
                {notif.title && <p className="text-xs font-bold text-gray-700">{notif.title}</p>}
                <p className="text-sm text-gray-800">{notif.message}</p>
                <p className="text-xs text-gray-400 mt-1">
                  {new Date(notif.createdAt || notif.created_at).toLocaleString([], {
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </p>
              </div>
              {!notif.isRead && <span className="w-2 h-2 bg-blue-600 rounded-full mt-2 flex-shrink-0" />}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Notifications;
