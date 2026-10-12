import React, { createContext, useContext, useEffect, useState } from 'react';
import { User as SupabaseUser, Session } from '@supabase/supabase-js';
import { supabase } from '../services/supabaseClient';
import { api } from '../services/api';
import { User, UserRole } from '../types';

interface AuthContextType {
  user: User | null;
  supabaseUser: SupabaseUser | null;
  session: Session | null;
  loading: boolean;
  signInWithGoogle: () => Promise<void>;
  signInWithGithub: () => Promise<void>;
  signInWithEmail: (email: string) => Promise<void>;
  signInWithPassword: (email: string, password: string) => Promise<void>;
  signUpWithPassword: (email: string, password: string, options?: { fullName?: string; role?: UserRole }) => Promise<void>;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
  isAdmin: boolean;
  isManager: boolean;
  isEmployee: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [supabaseUser, setSupabaseUser] = useState<SupabaseUser | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setSupabaseUser(session?.user ?? null);
      if (session?.user) {
        syncUserWithBackend(session.user);
      } else {
        setLoading(false);
      }
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      setSession(session);
      setSupabaseUser(session?.user ?? null);
      if (session?.user) {
        await syncUserWithBackend(session.user);
      } else {
        setUser(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const syncUserWithBackend = async (spUser: SupabaseUser) => {
    try {
      setLoading(true);
      // Sync with backend (creates user if new)
      await api.post<User>('/auth/sync', {
        id: spUser.id,
        email: spUser.email,
        fullName: spUser.user_metadata?.full_name || spUser.email?.split('@')[0],
        avatarUrl: spUser.user_metadata?.avatar_url,
        role: spUser.user_metadata?.role,
      });
      // Always fetch the latest profile from backend DB (preserves edited name/photo)
      const profileRes = await api.get<User>('/profile');
      setUser(profileRes.data);
    } catch (err) {
      console.error('Failed to sync user with backend:', err);
      setUser({
        id: spUser.id,
        orgId: 'default-org-id',
        email: spUser.email || 'demo@flowops.io',
        fullName: spUser.user_metadata?.full_name || 'Demo User',
        avatarUrl: spUser.user_metadata?.avatar_url,
        role: (spUser.user_metadata?.role as UserRole) || 'ADMIN',
        status: 'ACTIVE',
        createdAt: new Date().toISOString(),
      });
    } finally {
      setLoading(false);
    }
  };

  const refreshUser = async () => {
    try {
      const profileRes = await api.get<User>('/profile');
      setUser(profileRes.data);
    } catch (err) {
      console.error('Failed to refresh user:', err);
    }
  };

  const signInWithGoogle = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin,
      },
    });
    if (error) throw error;
  };

  const signInWithGithub = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'github',
      options: {
        redirectTo: window.location.origin,
      },
    });
    if (error) throw error;
  };

  const signInWithEmail = async (email: string) => {
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: window.location.origin,
      },
    });
    if (error) throw error;
  };

  const signInWithPassword = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw error;
  };

  const signUpWithPassword = async (email: string, password: string, options?: { fullName?: string; role?: UserRole }) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: options?.fullName,
          role: options?.role || 'EMPLOYEE',
        },
      },
    });
    if (error) throw error;

    // If session is returned immediately, sync right away
    if (data?.session && data?.user) {
      await syncUserWithBackend(data.user);
    } else {
      // Auto-sign in with credentials
      try {
        await signInWithPassword(email, password);
      } catch (e) {
        console.warn('Auto sign-in note:', e);
      }
    }
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setSession(null);
  };

  const isAdmin = user?.role === 'ADMIN';
  const isManager = user?.role === 'MANAGER' || isAdmin;
  const isEmployee = true;

  return (
    <AuthContext.Provider
      value={{
        user,
        supabaseUser,
        session,
        loading,
        signInWithGoogle,
        signInWithGithub,
        signInWithEmail,
        signInWithPassword,
        signUpWithPassword,
        signOut,
        refreshUser,
        isAdmin,
        isManager,
        isEmployee,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
