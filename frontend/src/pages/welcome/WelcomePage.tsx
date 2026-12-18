import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { warmBackend } from '../../services/api';

export const WelcomePage: React.FC = () => {
  const navigate = useNavigate();

  // Warm up backend and preload Dashboard chunk while user views WelcomePage
  useEffect(() => {
    warmBackend();
    import('../dashboard/DashboardPage');
  }, []);

  const handleExplore = () => {
    navigate('/dashboard');
  };

  return (
    <div className="min-h-[100dvh] bg-white text-slate-900 flex flex-col justify-between overflow-x-hidden">
      {/* Minimal Top Bar — Only FlowOps Title */}
      <header className="w-full max-w-6xl mx-auto px-6 sm:px-10 pt-7 sm:pt-10">
        <div className="inline-flex items-center gap-2.5">
          <img
            src="/logo.png"
            alt="FlowOps Logo"
            className="w-8 h-8 object-contain"
          />
          <span className="font-display font-extrabold text-xl sm:text-2xl tracking-tight text-slate-900">
            Flow<span className="text-[#e50914]">Ops</span>
          </span>
        </div>
      </header>

      {/* Main Hero Section */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-6 sm:px-10 py-10 sm:py-16 flex items-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left Content */}
          <div className="lg:col-span-6 space-y-6 text-left">
            <h1 className="font-display font-bold text-4xl sm:text-5xl lg:text-[54px] leading-[1.12] tracking-tight text-slate-900">
              Bring Yourself To <br className="hidden sm:block" />
              The <span className="text-[#e50914]">Top</span>
            </h1>

            <p className="text-sm sm:text-base text-slate-500 leading-relaxed max-w-md font-normal">
              Stop looking for a secret trick and recognize that the best version of yourself should be your vision, not anybody else&apos;s
            </p>

            <div className="pt-2">
              <button
                type="button"
                onClick={handleExplore}
                className="inline-flex items-center justify-center px-10 py-3.5 rounded-full bg-[#e50914] hover:bg-[#c50711] text-white text-sm font-semibold tracking-wide shadow-lg shadow-[#e50914]/25 transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
              >
                Explore
              </button>
            </div>
          </div>

          {/* Right Minimalist Illustration (Red Accent Theme) */}
          <div className="lg:col-span-6 flex items-center justify-center lg:justify-end">
            <svg
              viewBox="0 0 520 420"
              className="w-full max-w-[460px] h-auto select-none"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-label="Bring Yourself To The Top illustration"
            >
              {/* Horizon Line */}
              <line x1="255" y1="205" x2="465" y2="205" stroke="#e50914" strokeWidth="1.8" strokeLinecap="round" />

              {/* Rising Sun */}
              <path
                d="M342 205 A32 32 0 0 1 406 205"
                stroke="#e50914"
                strokeWidth="1.8"
                strokeLinecap="round"
                fill="#fee2e2"
                fillOpacity="0.45"
              />

              {/* Water Reflection Dashes */}
              <line x1="335" y1="216" x2="355" y2="216" stroke="#e50914" strokeWidth="1.5" strokeLinecap="round" />
              <line x1="363" y1="216" x2="395" y2="216" stroke="#e50914" strokeWidth="1.5" strokeLinecap="round" />
              <line x1="403" y1="216" x2="416" y2="216" stroke="#e50914" strokeWidth="1.5" strokeLinecap="round" />
              <line x1="348" y1="225" x2="386" y2="225" stroke="#e50914" strokeWidth="1.5" strokeLinecap="round" />
              <line x1="395" y1="225" x2="410" y2="225" stroke="#e50914" strokeWidth="1.5" strokeLinecap="round" />
              <line x1="365" y1="234" x2="392" y2="234" stroke="#e50914" strokeWidth="1.5" strokeLinecap="round" />

              {/* Stepped Ledge / Cliff */}
              <path
                d="M195 270 H315 V338 H382 V388"
                stroke="#e50914"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <line x1="382" y1="388" x2="465" y2="388" stroke="#e50914" strokeWidth="1.8" strokeDasharray="5 5" strokeLinecap="round" />

              {/* Flowing Curve & Circles */}
              <path
                d="M302 292 C332 272, 355 292, 392 295 C428 298, 452 278, 472 252"
                stroke="#e50914"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              <path
                d="M402 308 C428 308, 456 286, 476 258"
                stroke="#e50914"
                strokeWidth="1.5"
                strokeDasharray="4 5"
                strokeLinecap="round"
              />
              <circle cx="380" cy="268" r="7.5" stroke="#e50914" strokeWidth="1.6" />
              <circle cx="406" cy="292" r="2.5" stroke="#e50914" strokeWidth="1.5" />
              <circle cx="445" cy="265" r="2" fill="#e50914" />

              {/* Character Standing on Top Ledge */}
              {/* Shoes */}
              <path
                d="M210 269 H236 C238 269 239 266 236 264 L224 260 L214 263 C211 264 209 267 210 269 Z"
                fill="#ffffff"
                stroke="#e50914"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <path
                d="M225 269 H250 C252 269 253 266 250 264 L238 260 L228 263"
                fill="#ffffff"
                stroke="#e50914"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />

              {/* Trousers (Red instead of Black) */}
              <path
                d="M219 224 L217 262 L229 262 L233 224 Z"
                fill="#e50914"
              />
              <path
                d="M231 224 L233 262 L244 262 L244 224 Z"
                fill="#c50711"
              />

              {/* Long Coat */}
              <path
                d="M214 102 C206 108 197 148 186 218 C206 226 244 228 272 225 C265 185 256 142 250 105 Z"
                fill="#ffffff"
                stroke="#e50914"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              {/* Coat Lapel & Pocket Arm */}
              <path
                d="M222 104 L210 138 L224 152"
                stroke="#e50914"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M216 112 C212 132 208 156 214 170 C219 180 232 182 238 173 C242 167 239 156 231 153 C224 150 222 134 226 114"
                fill="#ffffff"
                stroke="#e50914"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Coat Back Hem Detail */}
              <path
                d="M250 185 L268 228"
                stroke="#e50914"
                strokeWidth="1.6"
                strokeLinecap="round"
              />

              {/* Backpack (Red instead of Black) */}
              <path
                d="M242 100 C256 102 266 118 265 142 C264 154 256 160 247 158 L240 122 Z"
                fill="#e50914"
              />
              <path
                d="M224 104 C236 108 244 126 242 150"
                stroke="#e50914"
                strokeWidth="3.2"
                strokeLinecap="round"
              />

              {/* Neck & Face */}
              <path
                d="M220 90 L220 103 L233 103 L234 90"
                fill="#ffffff"
                stroke="#e50914"
                strokeWidth="1.7"
                strokeLinejoin="round"
              />
              {/* Face profile looking left */}
              <path
                d="M216 68 C213 72 211 76 210 78 C212 79 214 80 214 82 C214 86 216 90 222 91 C228 92 234 87 235 79 L232 68 Z"
                fill="#ffffff"
                stroke="#e50914"
                strokeWidth="1.7"
                strokeLinejoin="round"
              />
              {/* Hair & Beard (Red instead of Black) */}
              <path
                d="M213 68 C210 62 214 55 224 56 C234 57 240 64 239 74 C238 82 234 88 228 90 C226 84 227 78 224 75 C220 73 216 72 213 68 Z"
                fill="#e50914"
              />
              <path
                d="M214 82 C214 89 218 93 224 92 C228 91 231 87 232 82 C228 84 221 85 214 82 Z"
                fill="#e50914"
              />
            </svg>
          </div>
        </div>
      </main>

      {/* Subtle Bottom Spacer */}
      <div className="h-6 sm:h-10" />
    </div>
  );
};
