import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { Sidebar } from './layout/Sidebar';
import { UserRole } from '../types';

export const ProtectedRoute: React.FC<{ requiredRole?: UserRole }> = ({ requiredRole }) => {
  const { isAuthenticated, user } = useAuthStore();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && user?.role !== requiredRole) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <Sidebar>
      <Outlet />
    </Sidebar>
  );
};
