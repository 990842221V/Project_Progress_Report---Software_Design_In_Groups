import React from 'react';
import { Navigate } from 'react-router-dom';

const getDashboardByRole = (role) => {
  switch (role?.toLowerCase()) {
    case 'student':
      return '/student/dashboard';
    case 'hr':
      return '/hr/dashboard';
    case 'admin':
      return '/admin/dashboard';
    default:
      return '/login';
  }
};

const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const token = localStorage.getItem('token');
  const userStr = localStorage.getItem('user');

  if (!token || !userStr) {
    return <Navigate to="/login" replace />;
  }

  let user = null;
  try {
    user = JSON.parse(userStr);
  } catch {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    return <Navigate to="/login" replace />;
  }

  const userRole = user?.role?.toLowerCase();
  if (!userRole) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(userRole)) {
    return <Navigate to={getDashboardByRole(userRole)} replace />;
  }

  return children;
};

export default ProtectedRoute;
