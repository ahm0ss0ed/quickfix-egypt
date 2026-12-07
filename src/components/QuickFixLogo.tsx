import React from 'react';

interface QuickFixLogoProps {
  variant?: 'light' | 'dark';
  subtitle?: string;
  onClick?: () => void;
  size?: 'sm' | 'md';
}

export const QuickFixLogo: React.FC<QuickFixLogoProps> = ({
  variant = 'light',
  subtitle,
  onClick,
  size = 'md',
}) => {
  const isDark = variant === 'dark';
  const iconDim = size === 'sm' ? 'w-8 h-8' : 'w-9 h-9';

  const content = (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none">
      <span
        className={`${iconDim} rounded-xl bg-[#1D5CFF] text-white flex items-center justify-center shadow-sm shrink-0`}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 24 24"
          className="w-5 h-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3 10.5L12 3l9 7.5" />
          <path d="M5.5 9.5V20a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1V9.5" />
          <path d="M14.2 12.2a2.2 2.2 0 0 0-3 3l-2 2a.9.9 0 0 0 1.3 1.3l2-2a2.2 2.2 0 0 0 1.7-4.3Z" />
        </svg>
      </span>
      <span className="flex flex-col items-start leading-tight">
        <span
          className={`font-extrabold tracking-tight ${
            size === 'sm' ? 'text-base' : 'text-lg'
          } ${isDark ? 'text-white' : 'text-[#0F172A]'}`}
        >
          كويك فيكس
        </span>
        {subtitle && (
          <span
            className={`text-[11px] font-medium mt-0.5 ${
              isDark ? 'text-slate-400' : 'text-slate-500'
            }`}
          >
            {subtitle}
          </span>
        )}
      </span>
    </span>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="inline-flex items-center focus-visible:outline-2 focus-visible:outline-[#1D5CFF] rounded-lg"
        aria-label="كويك فيكس — العودة للرئيسية"
      >
        {content}
      </button>
    );
  }

  return content;
};
