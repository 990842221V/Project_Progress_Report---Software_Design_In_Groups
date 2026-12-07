import React from 'react';

const StatusBadge = ({ status, children }) => {
  const normalized = (status || 'pending').toLowerCase();

  const statusMap = {
    pending: 'status-pending',
    new: 'status-pending',
    approved: 'status-approved',
    accepted: 'status-approved',
    verified: 'status-approved',
    active: 'status-approved',
    resolved: 'status-approved',
    rejected: 'status-rejected',
    closed: 'status-rejected',
    declined: 'status-rejected',
    review: 'status-review',
    screening: 'status-review',
    in_progress: 'status-review',
    interview: 'status-interview'
  };

  const label = children || (normalized.charAt(0).toUpperCase() + normalized.slice(1).replace('_', ' '));

  return (
    <span className={`status-badge ${statusMap[normalized] || 'status-pending'}`}>
      {label}
    </span>
  );
};

export default StatusBadge;
