import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Eye, EyeOff, X, Mail, CheckCircle } from 'lucide-react';
import { supabase } from '../../services/supabaseClient';
import { UserRole } from '../../types';
import './LoginPage.css';

export const LoginPage: React.FC = () => {
  const [isSignUp, setIsSignUp] = useState(false);

  // Sign In Form State
  const [signInEmail, setSignInEmail] = useState('');
  const [signInPassword, setSignInPassword] = useState('');
  const [showSignInPassword, setShowSignInPassword] = useState(false);

  // Sign Up Form State
  const [signUpFullName, setSignUpFullName] = useState('');
  const [signUpEmail, setSignUpEmail] = useState('');
  const [signUpRole, setSignUpRole] = useState<UserRole>('EMPLOYEE');
  const [signUpPassword, setSignUpPassword] = useState('');
  const [signUpConfirmPassword, setSignUpConfirmPassword] = useState('');
  const [showSignUpPassword, setShowSignUpPassword] = useState(false);
  const [showSignUpConfirmPassword, setShowSignUpConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Forgot Password State
  const [isForgotPasswordOpen, setIsForgotPasswordOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetLoading, setResetLoading] = useState(false);
  const [resetError, setResetError] = useState<string | null>(null);
  const [resetSuccess, setResetSuccess] = useState(false);

  const { signInWithPassword, signUpWithPassword, session, user } = useAuth();
  const navigate = useNavigate();

  // If already logged in, redirect to post-login welcome page
  useEffect(() => {
    if (session || user) {
      navigate('/welcome', { replace: true });
    }
  }, [session, user, navigate]);

  // Preload Dashboard chunk in background while on login page for instant transition
  useEffect(() => {
    const timer = setTimeout(() => {
      import('../dashboard/DashboardPage');
    }, 300);
    return () => clearTimeout(timer);
  }, []);

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetError(null);
    if (!resetEmail.trim()) {
      setResetError('Please enter your email address');
      return;
    }
    try {
      setResetLoading(true);
      const { error } = await supabase.auth.resetPasswordForEmail(resetEmail.trim(), {
        redirectTo: window.location.origin + '/reset-password',
      });
      if (error) throw error;
      setResetSuccess(true);
    } catch (err: any) {
      setResetError(err.message || 'Failed to send password reset link');
    } finally {
      setResetLoading(false);
    }
  };

  // Sign In Submit
  const handleSignInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);

    const email = signInEmail.trim();
    const password = signInPassword;

    if (!email || !password) {
      setError('Please enter both your email and password');
      return;
    }

    try {
      setLoading(true);
      await signInWithPassword(email, password);
      // Immediate navigate with zero delay
      navigate('/welcome', { replace: true });
    } catch (err: any) {
      const msg = err?.message || '';
      if (msg.toLowerCase().includes('failed to fetch')) {
        setError('Unable to reach the authentication server. Please verify the Supabase URL configuration or your network connection.');
      } else {
        setError(msg || 'Failed to sign in. Please verify your email and password.');
      }
      setLoading(false);
    }
  };

  // Sign Up Submit
  const handleSignUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);

    const fullName = signUpFullName.trim();
    const email = signUpEmail.trim();
    const password = signUpPassword;
    const confirmPassword = signUpConfirmPassword;

    if (!fullName) {
      setError('Please enter your full name');
      return;
    }
    if (!email) {
      setError('Please enter your work email');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    // Keep email and password populated in sign in form as backup
    setSignInEmail(email);
    setSignInPassword(password);

    try {
      setLoading(true);
      // 1. Register user (auto-signs in if session is returned)
      await signUpWithPassword(email, password, {
        fullName,
        role: signUpRole,
      });

      setSuccessMessage('Account created successfully! Logging you in...');
      setTimeout(() => {
        navigate('/welcome', { replace: true });
      }, 800);
    } catch (err: any) {
      // If user already registered, offer immediate sign in
      if (err.message && err.message.toLowerCase().includes('already registered')) {
        setError('This email is already registered. Attempting to sign in...');
        try {
          await signInWithPassword(email, password);
          navigate('/welcome', { replace: true });
          return;
        } catch {
          setIsSignUp(false);
          setSignInEmail(email);
          setSignInPassword(password);
          setError('User already exists. Please enter your password to sign in.');
          return;
        }
      }
      const msg = err?.message || '';
      if (msg.toLowerCase().includes('failed to fetch')) {
        setError('Unable to reach the authentication server. Please verify the Supabase URL configuration or your network connection.');
      } else {
        setError(msg || 'Failed to create account. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const switchToSignIn = () => {
    setIsSignUp(false);
    setError(null);
    setSuccessMessage(null);
    if (signUpEmail) setSignInEmail(signUpEmail);
    if (signUpPassword) setSignInPassword(signUpPassword);
  };

  const switchToSignUp = () => {
    setIsSignUp(true);
    setError(null);
    setSuccessMessage(null);
    if (signInEmail) setSignUpEmail(signInEmail);
    if (signInPassword) setSignUpPassword(signInPassword);
  };

  return (
    <div className="auth-page-wrapper login-standalone">
      {/* Top Floating Brand Header */}
      <div className="absolute top-4 left-5 sm:top-8 sm:left-10 z-20 flex items-center gap-2 sm:gap-2.5">
        <img 
          src="/logo.png" 
          alt="FlowOps Logo" 
          className="w-7 h-7 sm:w-8 sm:h-8 object-contain drop-shadow" 
        />
        <span className="font-bold text-white text-base sm:text-lg tracking-tight">
          Flow<span className="text-[#e50914]">Ops</span>
        </span>
      </div>

      {/* Main Sliding Auth Container */}
      <div className={`auth-container ${isSignUp ? 'active' : ''}`} id="container">
        
        {/* ===================== SIGN UP FORM CONTAINER ===================== */}
        <div className="auth-form-container auth-sign-up">
          <form className="auth-form" onSubmit={handleSignUpSubmit}>
            <h1>Create Account</h1>

            <span className="mt-1 mb-2">Register with your work email</span>

            {/* Error / Success Alerts */}
            {isSignUp && error && (
              <div className="w-full mt-2 p-2 bg-red-50 border border-red-200 rounded-lg text-xs text-red-600">
                {error}
              </div>
            )}
            {isSignUp && successMessage && (
              <div className="w-full mt-2 p-2 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-700 font-medium">
                {successMessage}
              </div>
            )}

            {/* Inputs */}
            <div className="auth-input-group mt-2">
              <input
                type="text"
                placeholder="Full Name"
                value={signUpFullName}
                onChange={(e) => setSignUpFullName(e.target.value)}
                required
                className="auth-input"
              />
            </div>

            <div className="auth-input-group">
              <input
                type="email"
                placeholder="Work Email"
                value={signUpEmail}
                onChange={(e) => setSignUpEmail(e.target.value)}
                required
                className="auth-input"
              />
            </div>

            {/* Role Selection */}
            <div className="w-full my-1 flex items-center justify-between gap-1.5">
              {(['EMPLOYEE', 'MANAGER', 'ADMIN'] as UserRole[]).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setSignUpRole(r)}
                  className={`auth-role-pill flex-1 ${signUpRole === r ? 'active' : ''}`}
                >
                  {r.toLowerCase()}
                </button>
              ))}
            </div>

            <div className="auth-input-group">
              <input
                type={showSignUpPassword ? 'text' : 'password'}
                placeholder="Password (min 6 characters)"
                value={signUpPassword}
                onChange={(e) => setSignUpPassword(e.target.value)}
                required
                className="auth-input"
              />
              <button
                type="button"
                onClick={() => setShowSignUpPassword(!showSignUpPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none"
              >
                {showSignUpPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <div className="auth-input-group">
              <input
                type={showSignUpConfirmPassword ? 'text' : 'password'}
                placeholder="Confirm Password"
                value={signUpConfirmPassword}
                onChange={(e) => setSignUpConfirmPassword(e.target.value)}
                required
                className="auth-input"
              />
              <button
                type="button"
                onClick={() => setShowSignUpConfirmPassword(!showSignUpConfirmPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none"
              >
                {showSignUpConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <button type="submit" disabled={loading} className="auth-btn-primary">
              {loading ? 'Creating...' : 'Sign Up'}
            </button>

            {/* Mobile-only toggle */}
            <div className="mt-4 md:hidden text-xs text-gray-500">
              Already have an account?{' '}
              <button
                type="button"
                onClick={switchToSignIn}
                className="text-[#e50914] font-semibold underline"
              >
                Sign In
              </button>
            </div>
          </form>
        </div>

        {/* ===================== SIGN IN FORM CONTAINER ===================== */}
        <div className="auth-form-container auth-sign-in">
          <form className="auth-form" onSubmit={handleSignInSubmit}>
            <h1>Sign In</h1>

            <span className="mt-1 mb-2">Sign in With Email & Password</span>

            {/* Error / Success Alerts */}
            {!isSignUp && error && (
              <div className="w-full my-2 p-2 bg-red-50 border border-red-200 rounded-lg text-xs text-red-600">
                {error}
              </div>
            )}
            {!isSignUp && successMessage && (
              <div className="w-full my-2 p-2 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-700 font-medium">
                {successMessage}
              </div>
            )}

            {/* Inputs */}
            <div className="auth-input-group mt-2">
              <input
                type="email"
                placeholder="Enter E-mail"
                value={signInEmail}
                onChange={(e) => setSignInEmail(e.target.value)}
                required
                className="auth-input"
              />
            </div>

            <div className="auth-input-group">
              <input
                type={showSignInPassword ? 'text' : 'password'}
                placeholder="Enter Password"
                value={signInPassword}
                onChange={(e) => setSignInPassword(e.target.value)}
                required
                className="auth-input"
              />
              <button
                type="button"
                onClick={() => setShowSignInPassword(!showSignInPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none"
              >
                {showSignInPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <div className="w-full flex justify-end mt-1 mb-2">
              <button
                type="button"
                onClick={() => {
                  setResetEmail(signInEmail || '');
                  setResetError(null);
                  setResetSuccess(false);
                  setIsForgotPasswordOpen(true);
                }}
                className="text-[12px] font-medium text-slate-500 hover:text-[#e50914] transition-colors"
              >
                Forgot your password?
              </button>
            </div>

            <button type="submit" disabled={loading} className="auth-btn-primary">
              {loading ? 'Signing In...' : 'Sign In'}
            </button>
          </form>
        </div>

        {/* ===================== SLIDING TOGGLE OVERLAY CONTAINER ===================== */}
        <div className="auth-toggle-container">
          <div className="auth-toggle">
            
            {/* Left Panel: Shown when in Sign Up mode (Click to go to Sign In) */}
            <div className="auth-toggle-panel auth-toggle-left">
              <h1>
                Welcome To <br /> FlowOps
              </h1>
              <p>Sign in With Email & Password</p>
              <button 
                type="button" 
                className="auth-btn-ghost" 
                id="login" 
                onClick={switchToSignIn}
              >
                Sign In
              </button>
            </div>

            {/* Right Panel: Shown when in Sign In mode (Click to go to Sign Up) */}
            <div className="auth-toggle-panel auth-toggle-right">
              <h1>Hello World</h1>
              <p>Sign up now and enjoy our site</p>
              <button 
                type="button" 
                className="auth-btn-ghost" 
                id="register" 
                onClick={switchToSignUp}
              >
                Sign Up
              </button>
            </div>

          </div>
        </div>

        {/* ===================== FORGOT PASSWORD MODAL ===================== */}
        {isForgotPasswordOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl relative border border-slate-100">
              <button
                type="button"
                onClick={() => setIsForgotPasswordOpen(false)}
                className="absolute top-5 right-5 text-slate-400 hover:text-slate-700 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-2xl bg-red-50 text-[#e50914] flex items-center justify-center">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Reset Password</h3>
                  <p className="text-xs text-slate-500">We'll email you a secure recovery link</p>
                </div>
              </div>

              {resetError && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-600 font-medium">
                  {resetError}
                </div>
              )}

              {resetSuccess ? (
                <div className="py-4 text-center space-y-3">
                  <CheckCircle className="w-12 h-12 text-emerald-500 mx-auto" />
                  <h4 className="text-sm font-bold text-slate-900">Reset Link Dispatched!</h4>
                  <p className="text-xs text-slate-500">
                    If an account exists for <span className="font-semibold text-slate-800">{resetEmail}</span>, you will receive an email with instructions shortly.
                  </p>
                  <button
                    type="button"
                    onClick={() => setIsForgotPasswordOpen(false)}
                    className="auth-btn-primary w-full mt-4"
                  >
                    Back to Sign In
                  </button>
                </div>
              ) : (
                <form onSubmit={handleForgotPassword} className="space-y-4 mt-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Your Work Email
                    </label>
                    <input
                      type="email"
                      placeholder="name@company.com"
                      value={resetEmail}
                      onChange={(e) => setResetEmail(e.target.value)}
                      required
                      className="auth-input"
                    />
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsForgotPasswordOpen(false)}
                      className="flex-1 py-2.5 px-4 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={resetLoading}
                      className="auth-btn-primary flex-1 py-2.5 mt-0"
                    >
                      {resetLoading ? 'Sending...' : 'Send Reset Link'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
