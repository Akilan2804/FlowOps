import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Eye, EyeOff, Sparkles, UserCheck, Shield } from 'lucide-react';
import { UserRole } from '../../types';
import './LoginPage.css';

export const LoginPage: React.FC = () => {
  const [isSignUp, setIsSignUp] = useState(false);

  // Form State
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<UserRole>('EMPLOYEE');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const { signInWithGoogle, signInWithPassword, signUpWithPassword } = useAuth();
  const navigate = useNavigate();

  const handleGoogleSignIn = async () => {
    try {
      setLoading(true);
      setError(null);
      await signInWithGoogle();
    } catch (err: any) {
      setError(err.message || 'Failed to sign in with Google');
      setLoading(false);
    }
  };

  const handleSignInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);

    if (!email || !password) {
      setError('Please enter your email and password');
      return;
    }

    try {
      setLoading(true);
      await signInWithPassword(email, password);
      navigate('/');
    } catch (err: any) {
      setError(err.message || 'Failed to sign in. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleSignUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);

    if (!fullName.trim()) {
      setError('Please enter your full name');
      return;
    }
    if (!email.trim()) {
      setError('Please enter your work email');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    try {
      setLoading(true);
      await signUpWithPassword(email, password, {
        fullName: fullName.trim(),
        role: role,
      });
      setSuccessMessage('Account created successfully! Redirecting...');
      setTimeout(() => {
        navigate('/');
      }, 1200);
    } catch (err: any) {
      setError(err.message || 'Failed to create account. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (roleChoice: 'admin' | 'employee') => {
    setIsSignUp(false);
    setEmail(roleChoice === 'admin' ? 'admin@flowops.com' : 'employee@flowops.com');
    setPassword('FlowOps2026!');
    setError(null);
  };

  return (
    <div className="auth-page-wrapper">
      {/* Top Floating Brand Header */}
      <div className="absolute top-6 left-7 sm:top-8 sm:left-10 z-20 flex items-center gap-2.5">
        <img 
          src="/logo.png" 
          alt="FlowOps Logo" 
          className="w-8 h-8 object-contain drop-shadow" 
        />
        <span className="font-bold text-white text-lg tracking-tight">
          Flow<span className="text-[#e50914]">Ops</span>
        </span>
      </div>

      {/* Main Sliding Auth Container */}
      <div className={`auth-container ${isSignUp ? 'active' : ''}`} id="container">
        
        {/* SIGN UP FORM CONTAINER */}
        <div className="auth-form-container auth-sign-up">
          <form className="auth-form" onSubmit={handleSignUpSubmit}>
            <h1>Create Account</h1>
            
            {/* Social Icons */}
            <div className="auth-social-icons">
              <button 
                type="button" 
                onClick={handleGoogleSignIn} 
                className="auth-social-icon" 
                title="Sign up with Google"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                </svg>
              </button>
              <button 
                type="button" 
                onClick={() => fillDemo('admin')} 
                className="auth-social-icon" 
                title="Sign up with GitHub"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/>
                </svg>
              </button>
              <button 
                type="button" 
                onClick={() => fillDemo('employee')} 
                className="auth-social-icon" 
                title="Sign up with LinkedIn"
              >
                <svg className="w-4 h-4 fill-[#0A66C2]" viewBox="0 0 24 24">
                  <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/>
                </svg>
              </button>
            </div>

            <span>or register with your work email</span>

            {/* Error / Success Alerts */}
            {isSignUp && error && (
              <div className="w-full mt-2 p-2 bg-red-50 border border-red-200 rounded-lg text-xs text-red-600">
                {error}
              </div>
            )}
            {isSignUp && successMessage && (
              <div className="w-full mt-2 p-2 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-700">
                {successMessage}
              </div>
            )}

            {/* Inputs */}
            <div className="auth-input-group mt-2">
              <input
                type="text"
                placeholder="Full Name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                className="auth-input"
              />
            </div>

            <div className="auth-input-group">
              <input
                type="email"
                placeholder="Work Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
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
                  onClick={() => setRole(r)}
                  className={`auth-role-pill flex-1 ${role === r ? 'active' : ''}`}
                >
                  {r.toLowerCase()}
                </button>
              ))}
            </div>

            <div className="auth-input-group">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="auth-input"
              />
            </div>

            <div className="auth-input-group">
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                placeholder="Confirm Password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                className="auth-input"
              />
            </div>

            <button type="submit" disabled={loading} className="auth-btn-primary">
              {loading ? 'Creating...' : 'Sign Up'}
            </button>

            {/* Mobile-only toggle */}
            <div className="mt-4 md:hidden text-xs text-gray-500">
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => { setIsSignUp(false); setError(null); }}
                className="text-[#e50914] font-semibold underline"
              >
                Sign In
              </button>
            </div>
          </form>
        </div>

        {/* SIGN IN FORM CONTAINER */}
        <div className="auth-form-container auth-sign-in">
          <form className="auth-form" onSubmit={handleSignInSubmit}>
            <h1>Sign In</h1>
            
            {/* Social Icons */}
            <div className="auth-social-icons">
              <button 
                type="button" 
                onClick={handleGoogleSignIn} 
                className="auth-social-icon" 
                title="Sign in with Google"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                </svg>
              </button>
              <button 
                type="button" 
                onClick={() => fillDemo('admin')} 
                className="auth-social-icon" 
                title="Sign in with GitHub"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/>
                </svg>
              </button>
              <button 
                type="button" 
                onClick={() => fillDemo('employee')} 
                className="auth-social-icon" 
                title="Sign in with LinkedIn"
              >
                <svg className="w-4 h-4 fill-[#0A66C2]" viewBox="0 0 24 24">
                  <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/>
                </svg>
              </button>
            </div>

            <span>Sign in With Email & Password</span>

            {/* Quick Demo Access Pills */}
            <div className="flex items-center justify-center gap-2 my-2.5">
              <button
                type="button"
                onClick={() => fillDemo('admin')}
                className="auth-demo-pill"
                title="Auto-fill Demo Admin"
              >
                <Shield className="w-3.5 h-3.5 text-[#e50914]" />
                Demo Admin
              </button>
              <button
                type="button"
                onClick={() => fillDemo('employee')}
                className="auth-demo-pill"
                title="Auto-fill Demo Employee"
              >
                <UserCheck className="w-3.5 h-3.5 text-[#e50914]" />
                Demo Employee
              </button>
            </div>

            {/* Error / Success Alerts */}
            {!isSignUp && error && (
              <div className="w-full mb-2 p-2 bg-red-50 border border-red-200 rounded-lg text-xs text-red-600">
                {error}
              </div>
            )}
            {!isSignUp && successMessage && (
              <div className="w-full mb-2 p-2 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-700">
                {successMessage}
              </div>
            )}

            {/* Inputs */}
            <div className="auth-input-group">
              <input
                type="email"
                placeholder="Enter E-mail"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="auth-input"
              />
            </div>

            <div className="auth-input-group">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="auth-input"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <a href="#forgot" onClick={(e) => { e.preventDefault(); fillDemo('admin'); }}>
              Forgot Password?
            </a>

            <button type="submit" disabled={loading} className="auth-btn-primary">
              {loading ? 'Signing In...' : 'Sign In'}
            </button>

            {/* Mobile-only toggle */}
            <div className="mt-4 md:hidden text-xs text-gray-500">
              Don't have an account?{' '}
              <button
                type="button"
                onClick={() => { setIsSignUp(true); setError(null); }}
                className="text-[#e50914] font-semibold underline"
              >
                Sign Up
              </button>
            </div>
          </form>
        </div>

        {/* SLIDING TOGGLE OVERLAY CONTAINER (Desktop Animation) */}
        <div className="auth-toggle-container">
          <div className="auth-toggle">
            
            {/* Left Panel: Shown when in Sign Up mode (Redirect to Sign In) */}
            <div className="auth-toggle-panel auth-toggle-left">
              <h1>
                Welcome To <br /> FlowOps
              </h1>
              <p>Sign in With Email & Password</p>
              <button 
                type="button" 
                className="auth-btn-ghost" 
                id="login" 
                onClick={() => { setIsSignUp(false); setError(null); setSuccessMessage(null); }}
              >
                Sign In
              </button>
            </div>

            {/* Right Panel: Shown when in Sign In mode (Redirect to Sign Up) */}
            <div className="auth-toggle-panel auth-toggle-right">
              <h1>Hello World</h1>
              <p>Sign up now and enjoy our site</p>
              <button 
                type="button" 
                className="auth-btn-ghost" 
                id="register" 
                onClick={() => { setIsSignUp(true); setError(null); setSuccessMessage(null); }}
              >
                Sign Up
              </button>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};
