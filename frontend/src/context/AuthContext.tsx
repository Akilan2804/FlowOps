import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { User as SupabaseUser, Session } from '@supabase/supabase-js';
import { supabase } from '../services/supabaseClient';
import { api } from '../services/api';
import { User, UserRole } from '../types';

const CACHE_KEY = 'flowops_user_cache';

const getCachedUser = (): User | null => {
  try {
    const data = localStorage.getItem(CACHE_KEY);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
};

const setCachedUser = (u: User | null) => {
  try {
    if (u) {
      localStorage.setItem(CACHE_KEY, JSON.stringify(u));
    } else {
      localStorage.removeItem(CACHE_KEY);
    }
  } catch {
    // localStorage may be unavailable in private browsing mode
  }
};

const createOptimisticUser = (spUser: SupabaseUser, cached?: User | null): User => {
  if (cached && (cached.id === spUser.id || cached.email === spUser.email)) {
    return cached;
  }
  return {
    id: spUser.id,
    orgId: 'default-org-id',
    email: spUser.email || 'user@flowops.io',
    fullName: spUser.user_metadata?.full_name || spUser.user_metadata?.name || spUser.email?.split('@')[0] || 'User',
    avatarUrl: spUser.user_metadata?.avatar_url || spUser.user_metadata?.picture,
    role: (spUser.user_metadata?.role as UserRole) || 'EMPLOYEE',
    status: 'ACTIVE',
    createdAt: new Date().toISOString(),
  };
};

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
  const [user, setUser] = useState<User | null>(getCachedUser);
  const [loading, setLoading] = useState<boolean>(!getCachedUser());
  const syncingIdRef = useRef<string | null>(null);

  const syncUserWithBackend = async (spUser: SupabaseUser, isBackground = false) => {
    // Only show full loading spinner if we have no cached or optimistic user
    if (!isBackground && !user && !getCachedUser()) {
      setLoading(true);
    }

    // Deduplicate concurrent sync calls for the same user
    if (syncingIdRef.current === spUser.id) {
      return;
    }
    syncingIdRef.current = spUser.id;

    try {
      // Sync with backend (creates user if new and returns UserDto with full profile)
      const syncRes = await api.post<User>('/auth/sync', {
        id: spUser.id,
        email: spUser.email,
        fullName: spUser.user_metadata?.full_name || spUser.user_metadata?.name || spUser.email?.split('@')[0],
        avatarUrl: spUser.user_metadata?.avatar_url || spUser.user_metadata?.picture,
        role: spUser.user_metadata?.role,
      });

      if (syncRes.data) {
        setUser(syncRes.data);
        setCachedUser(syncRes.data);
      }
    } catch (err) {
      console.warn('Backend sync note (using cached/optimistic profile):', err);
      // Graceful fallback to optimistic user so the app remains fully functional
      setUser((prev) => {
        const fallback = prev || createOptimisticUser(spUser, getCachedUser());
        setCachedUser(fallback);
        return fallback;
      });
    } finally {
      syncingIdRef.current = null;
      setLoading(false);
    }
  };

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setSupabaseUser(session?.user ?? null);
      if (session?.user) {
        const cached = getCachedUser();
        if (cached) {
          setUser(cached);
          setLoading(false);
          // Sync backend in background
          syncUserWithBackend(session.user, true);
        } else {
          const optUser = createOptimisticUser(session.user);
          setUser(optUser);
          setCachedUser(optUser);
          setLoading(false);
          syncUserWithBackend(session.user, true);
        }
      } else {
        setUser(null);
        setCachedUser(null);
        setLoading(false);
      }
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, newSession) => {
      setSession(newSession);
      setSupabaseUser(newSession?.user ?? null);
      if (newSession?.user) {
        const cached = getCachedUser();
        const optUser = createOptimisticUser(newSession.user, cached);
        setUser(optUser);
        setCachedUser(optUser);
        setLoading(false);
        // Non-blocking sync in background
        syncUserWithBackend(newSession.user, true);
      } else if (event === 'SIGNED_OUT') {
        setUser(null);
        setCachedUser(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const refreshUser = async () => {
    try {
      const profileRes = await api.get<User>('/profile');
      if (profileRes.data) {
        setUser(profileRes.data);
        setCachedUser(profileRes.data);
      }
    } catch (err) {
      console.error('Failed to refresh user:', err);
    }
  };

  const signInWithGoogle = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/welcome`,
      },
    });
    if (error) throw error;
  };

  const signInWithGithub = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'github',
      options: {
        redirectTo: `${window.location.origin}/welcome`,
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
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw error;

    if (data?.session && data?.user) {
      setSession(data.session);
      setSupabaseUser(data.user);
      const cached = getCachedUser();
      const optUser = createOptimisticUser(data.user, cached);
      setUser(optUser);
      setCachedUser(optUser);
      setLoading(false);
      // Run backend sync non-blocking in background
      syncUserWithBackend(data.user, true);
    }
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
      setSession(data.session);
      setSupabaseUser(data.user);
      const optUser = createOptimisticUser(data.user);
      setUser(optUser);
      setCachedUser(optUser);
      setLoading(false);
      syncUserWithBackend(data.user, true);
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
    try {
      sessionStorage.removeItem('flowops_explored');
    } catch {
      // ignore
    }
    setCachedUser(null);
    setUser(null);
    setSession(null);
    setSupabaseUser(null);
    await supabase.auth.signOut();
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
