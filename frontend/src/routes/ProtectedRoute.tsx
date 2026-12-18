import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Spinner } from '../components/ui/Spinner';

export const ProtectedRoute: React.FC = () => {
  const { session, user, loading } = useAuth();
  const location = useLocation();

  // Only display full-screen loading spinner if actively loading and no session or user is available
  if (loading && !session && !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f4f5f8] dark:bg-slate-950">
        <Spinner size="lg" />
      </div>
    );
  }

  // If no Supabase session and no user, redirect to login
  if (!session && !user) {
    return <Navigate to="/login" replace />;
  }

  // After login (or before clicking Explore in this tab session), show /welcome first
  let hasExplored = false;
  try {
    hasExplored = sessionStorage.getItem('flowops_explored') === 'true';
  } catch {
    hasExplored = true;
  }

  if (!hasExplored && location.pathname === '/') {
    return <Navigate to="/welcome" replace />;
  }

  return <Outlet />;
};
