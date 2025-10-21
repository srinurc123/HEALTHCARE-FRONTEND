import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from './LoadingSpinner';

const normalizeRole = (r) => {
  if (!r) return '';
  return String(r).replace(/^ROLE_/i, '').toUpperCase();
};

const mapRoleToDashboard = (r) => {
  const nr = normalizeRole(r);
  if (nr === 'ADMIN') return '/admin/dashboard';
  if (nr === 'DOCTOR') return '/doctor/dashboard';
  if (nr === 'PATIENT') return '/patient/dashboard';
  return '/login';
};

const ProtectedRoute = ({ children, role }) => {
  const { user, loading, isAuthenticated } = useAuth();

  if (loading) {
    return <LoadingSpinner message="Verifying authentication..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // If a role is required, compare normalized roles so values like 'ROLE_PATIENT' match 'PATIENT'
  if (role && normalizeRole(user?.role) !== normalizeRole(role)) {
    // Send the user to their correct dashboard instead of a malformed route
    return <Navigate to={mapRoleToDashboard(user?.role)} replace />;
  }

  return children;
};

export default ProtectedRoute;
