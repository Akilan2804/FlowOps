import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  icon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  icon,
  className = '',
  disabled,
  ...props
}) => {
  const baseStyles = 'inline-flex items-center justify-center font-semibold whitespace-nowrap transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed';

  const variants = {
    primary: 'bg-[#e50914] hover:bg-[#c50711] text-white focus:ring-[#e50914]/40 shadow-sm shadow-[#e50914]/25 rounded-full',
    secondary: 'bg-red-50 hover:bg-red-100 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-red-950 dark:text-red-200 border border-red-200/60 dark:border-zinc-700 focus:ring-red-300 rounded-full',
    outline: 'border-2 border-red-200/80 dark:border-zinc-700 text-slate-800 dark:text-slate-200 hover:border-[#e50914] hover:text-[#e50914] focus:ring-red-200 rounded-full',
    danger: 'bg-red-700 hover:bg-red-800 text-white focus:ring-red-600 rounded-full shadow-sm',
    ghost: 'text-slate-600 dark:text-slate-300 hover:bg-red-50 dark:hover:bg-zinc-800 hover:text-[#e50914] focus:ring-red-200 rounded-full',
  };

  const sizes = {
    sm: 'px-4 py-1.5 text-xs gap-1.5',
    md: 'px-5 py-2.5 text-sm gap-2',
    lg: 'px-6 py-3 text-base gap-2.5',
  };

  return (
    <button
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-current shrink-0" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
      ) : icon ? (
        <span className="inline-flex items-center justify-center shrink-0">{icon}</span>
      ) : null}
      {children}
    </button>
  );
};
