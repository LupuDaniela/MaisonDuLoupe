import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

const ProtectedRoute = ({ children, requiredRole }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading...</p>
      </div>
    );
  }

  if (!user) {
    toast.warning('Please login to access this page');
    return <Navigate to="/client-auth" replace />;
  }

  if (requiredRole && user.role !== requiredRole) {
    toast.error(`This page is only accessible for ${requiredRole}s`);
    return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedRoute;