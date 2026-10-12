import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Mail, Lock, Eye, EyeOff } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { signInWithGoogle, signInWithPassword } = useAuth();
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

  const handlePasswordSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    try {
      setLoading(true);
      setError(null);
      await signInWithPassword(email, password);
      navigate('/');
    } catch (err: any) {
      setError(err.message || 'Failed to sign in. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (role: 'admin' | 'employee') => {
    setEmail(role === 'admin' ? 'admin@flowops.com' : 'employee@flowops.com');
    setPassword('FlowOps2026!');
  };

  return (
    <div className="login-standalone relative min-h-screen w-full flex items-center justify-center overflow-hidden font-sans select-none bg-[#90c4ee]">
      {/* Sky & Clouds Background */}
      <div 
        className="absolute inset-0 bg-cover bg-bottom bg-no-repeat transition-all duration-700"
        style={{ backgroundImage: "url('/sky-clouds-bg.jpg')" }}
      />

      {/* Atmospheric Soft Light Overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#67aae3]/30 via-transparent to-white/40 pointer-events-none" />

      {/* Concentric Ambient Orbital Rings from the reference design */}
      <svg 
        className="absolute inset-0 w-full h-full pointer-events-none opacity-40" 
        viewBox="0 0 1200 1200" 
        preserveAspectRatio="xMidYMid slice"
      >
        <circle cx="600" cy="560" r="320" fill="none" stroke="white" strokeWidth="1.5" />
        <circle cx="600" cy="560" r="480" fill="none" stroke="white" strokeWidth="1" strokeDasharray="6 6" />
        <circle cx="600" cy="560" r="660" fill="none" stroke="white" strokeWidth="1" />
        <circle cx="600" cy="560" r="840" fill="none" stroke="white" strokeWidth="0.8" />
      </svg>

      {/* Top Left Brand Header */}
      <div className="absolute top-7 left-8 sm:top-9 sm:left-12 z-20 flex items-center gap-2.5">
        <img 
          src="/logo.png" 
          alt="FlowOps" 
          className="w-7 h-7 sm:w-8 sm:h-8 object-contain drop-shadow-sm" 
        />
        <span className="font-semibold text-slate-900 text-base sm:text-lg tracking-tight">
          FlowOps
        </span>
      </div>

      {/* Floating Glassmorphic Login Card */}
      <div className="relative z-10 w-full max-w-[390px] sm:max-w-[415px] mx-4 my-6">
        <div className="bg-gradient-to-b from-white/90 via-white/85 to-white/95 backdrop-blur-2xl rounded-[34px] p-7 sm:p-9 shadow-[0_20px_50px_rgba(14,116,144,0.12),0_8px_25px_rgba(0,0,0,0.06),0_0_0_1px_rgba(255,255,255,0.85)] border border-white/80">
          
          {/* Fiery Phoenix Badge above Sign in with email */}
          <div className="w-16 h-16 mx-auto mb-4 rounded-[22px] bg-white shadow-[0_8px_25px_rgba(249,115,22,0.18),0_2px_6px_rgba(0,0,0,0.04)] border border-orange-100/70 flex items-center justify-center p-2 transition-all duration-300 hover:scale-105 hover:shadow-[0_12px_32px_rgba(249,115,22,0.28)] group">
            <img 
              src="/phoenix.png" 
              alt="Fiery Phoenix" 
              className="w-full h-full object-contain filter drop-shadow-[0_3px_8px_rgba(234,88,12,0.3)] transition-transform duration-300 group-hover:scale-110"
            />
          </div>

          {/* Heading and Subtitle - "For free" removed as requested */}
          <div className="text-center mb-6">
            <h1 className="text-xl sm:text-[22px] font-bold text-slate-900 tracking-tight">
              Sign in with email
            </h1>
            <p className="mt-1.5 text-xs sm:text-[13px] text-slate-500 leading-relaxed max-w-[270px] mx-auto">
              Make a new doc to bring your words, data, and teams together.
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-4 p-3 bg-red-50/90 backdrop-blur border border-red-200 rounded-xl text-xs text-red-600 animate-fadeIn">
              {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handlePasswordSignIn} className="space-y-3.5">
            {/* Email Field */}
            <div className="relative flex items-center bg-[#f1f3f7] hover:bg-[#e9ecf2] focus-within:bg-white focus-within:ring-2 focus-within:ring-sky-300 focus-within:border-transparent transition-all duration-200 rounded-xl px-3.5 py-2.5 sm:py-3 border border-transparent">
              <Mail className="w-4 h-4 text-slate-400 mr-2.5 shrink-0" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                required
                className="w-full bg-transparent text-sm text-slate-800 placeholder-slate-400 focus:outline-none"
              />
            </div>

            {/* Password Field */}
            <div className="relative flex items-center bg-[#f1f3f7] hover:bg-[#e9ecf2] focus-within:bg-white focus-within:ring-2 focus-within:ring-sky-300 focus-within:border-transparent transition-all duration-200 rounded-xl px-3.5 py-2.5 sm:py-3 border border-transparent">
              <Lock className="w-4 h-4 text-slate-400 mr-2.5 shrink-0" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                required
                className="w-full bg-transparent text-sm text-slate-800 placeholder-slate-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-slate-400 hover:text-slate-600 focus:outline-none ml-2 shrink-0 transition-colors"
                title={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>

            {/* Forgot Password Link */}
            <div className="flex justify-end pt-0.5">
              <button
                type="button"
                onClick={() => fillDemo('admin')}
                className="text-[12px] font-medium text-slate-500 hover:text-slate-800 transition-colors"
              >
                Forgot password?
              </button>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-3.5 px-4 rounded-xl bg-[#1d1e24] hover:bg-black text-white font-medium text-sm transition-all duration-200 shadow-[0_4px_16px_rgba(29,30,36,0.25)] hover:shadow-[0_6px_20px_rgba(0,0,0,0.35)] active:scale-[0.99] flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                'Get Started'
              )}
            </button>
          </form>

          {/* Dotted Divider */}
          <div className="relative my-5 sm:my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-dotted border-slate-300" />
            </div>
            <div className="relative flex justify-center text-[11px] sm:text-xs text-slate-400 font-medium">
              <span className="bg-white/60 px-3">Or sign in with</span>
            </div>
          </div>

          {/* Social Sign In Row */}
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
            {/* Google */}
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="social-btn flex items-center justify-center py-2.5 sm:py-3 bg-white hover:bg-slate-50 border border-slate-200/80 rounded-xl shadow-[0_2px_8px_rgba(0,0,0,0.03)] transition-all hover:scale-[1.02] active:scale-[0.98]"
              title="Sign in with Google"
            >
              <svg className="w-4 h-4 sm:w-4.5 sm:h-4.5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
              </svg>
            </button>

            {/* Facebook */}
            <button
              type="button"
              onClick={() => fillDemo('admin')}
              className="social-btn flex items-center justify-center py-2.5 sm:py-3 bg-white hover:bg-slate-50 border border-slate-200/80 rounded-xl shadow-[0_2px_8px_rgba(0,0,0,0.03)] transition-all hover:scale-[1.02] active:scale-[0.98]"
              title="Sign in with Facebook"
            >
              <svg className="w-4 h-4 sm:w-4.5 sm:h-4.5" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="12" fill="#1877F2" />
                <path
                  d="M14.5 12h-2v7h-3v-7h-1.5v-2.5H9.5V7.8c0-2 1.2-3.3 3.3-3.3h2v2.5h-1.3c-.9 0-1.2.4-1.2 1.1V9.5h2.5L14.5 12z"
                  fill="white"
                />
              </svg>
            </button>

            {/* Apple */}
            <button
              type="button"
              onClick={() => fillDemo('employee')}
              className="social-btn flex items-center justify-center py-2.5 sm:py-3 bg-white hover:bg-slate-50 border border-slate-200/80 rounded-xl shadow-[0_2px_8px_rgba(0,0,0,0.03)] transition-all hover:scale-[1.02] active:scale-[0.98]"
              title="Sign in with Apple"
            >
              <svg className="w-4 h-4 sm:w-4.5 sm:h-4.5 fill-black" viewBox="0 0 24 24">
                <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.38c.62-.75 1.04-1.8 0.93-2.85-.9.04-1.98.6-2.61 1.34-.56.64-1.05 1.71-.92 2.74 1 .08 2-.48 2.6-1.23z" />
              </svg>
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};
