import React from 'react';

const StatusBadge = ({ status, children }) => {
  const statusClasses = {
    pending: 'status-pending',
    approved: 'status-approved',
    rejected: 'status-rejected',
    review: 'status-review',
    interview: 'status-interview'
  };
  
  return (
    <span className={`status-badge ${statusClasses[status] || 'status-pending'}`}>
      {children || status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
};

export default StatusBadge;