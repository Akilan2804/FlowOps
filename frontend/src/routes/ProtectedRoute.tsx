import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Spinner } from '../components/ui/Spinner';

export const ProtectedRoute: React.FC = () => {
  const { session, user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f4f5f8] dark:bg-slate-950">
        <Spinner size="lg" />
      </div>
    );
  }

  // If no Supabase session or user, redirect to login
  if (!session && !user) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};
