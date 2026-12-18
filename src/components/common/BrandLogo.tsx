import React from 'react';

interface BrandLogoProps {
  compact?: boolean;
  darkText?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ compact = false, darkText = true }) => {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      {/* Biểu tượng Bông Sen Vàng cách điệu cho bản Demo UX */}
      <svg
        width={compact ? 32 : 38}
        height={compact ? 32 : 38}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <circle cx="24" cy="24" r="23" fill="#006885" stroke="#dba410" strokeWidth="1.5" />
        <path
          d="M24 9C26.5 14.5 27.5 19.5 24 27C20.5 19.5 21.5 14.5 24 9Z"
          fill="#f1c11e"
        />
        <path
          d="M14 15.5C18.5 17 21.5 21 23 28C17.5 25 14.5 21 14 15.5Z"
          fill="#f6d64e"
        />
        <path
          d="M34 15.5C29.5 17 26.5 21 25 28C30.5 25 33.5 21 34 15.5Z"
          fill="#f6d64e"
        />
        <path
          d="M10 24.5C14.8 24 19 26 22.5 30.5C16.8 30.5 12.2 28.5 10 24.5Z"
          fill="#dba410"
        />
        <path
          d="M38 24.5C33.2 24 29 26 25.5 30.5C31.2 30.5 35.8 28.5 38 24.5Z"
          fill="#dba410"
        />
        <path
          d="M15 33.5C18 32 21.2 32 24 34.5C26.8 32 30 32 33 33.5C30 36.5 27 37.5 24 37.5C21 37.5 18 36.5 15 33.5Z"
          fill="#faea8e"
        />
      </svg>
      <div className="leading-tight">
        <div className="flex items-center gap-1.5">
          <span
            className={`font-bold tracking-tight ${compact ? 'text-base' : 'text-lg'} ${
              darkText ? 'text-vna-700' : 'text-white'
            }`}
          >
            Vietnam Airlines
          </span>
          <span className="rounded bg-gold-100 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-gold-800 border border-gold-300">
            UX Demo
          </span>
        </div>
        {!compact && (
          <div className={`text-[11px] font-medium ${darkText ? 'text-slate-500' : 'text-vna-100'}`}>
            Sải cánh vươn cao • Unofficial Prototype
          </div>
        )}
      </div>
    </div>
  );
};
