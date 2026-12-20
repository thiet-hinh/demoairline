import React, { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';
import { UtilityActionCluster } from './UtilityActionCluster';

interface TopUtilityOverlayProps {
  variant?: 'overlay' | 'inline' | 'embedded';
}

export const TopUtilityOverlay: React.FC<TopUtilityOverlayProps> = ({ variant = 'overlay' }) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (!focused) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFocused(false);
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [focused]);

  const suggestions = [
    { label: 'Ưu đãi LotuStudents (Học sinh - Sinh viên)', to: '/lotusociety/lotustudents' },
    { label: 'Ưu đãi LotusYouth (12–25 tuổi)', to: '/lotusociety/lotusyouth' },
    { label: 'Ưu đãi LotuSociates (Doanh nghiệp)', to: '/lotusociety/lotusociates' },
    { label: 'Giá vé cho Người cao tuổi (Từ 60 tuổi)', to: ROUTES.SENIOR_OFFER },
    { label: 'Quản lý đặt chỗ (PNR)', to: ROUTES.MANAGE_BOOKING },
  ].filter((s) => !query.trim() || s.label.toLowerCase().includes(query.trim().toLowerCase()));

  const wrapperClass =
    variant === 'overlay'
      ? 'hidden sm:flex items-center justify-end gap-2.5 absolute top-6 left-0 right-0 max-w-[1340px] mx-auto px-4 sm:px-8 lg:px-12 z-40 pointer-events-none'
      : variant === 'embedded'
        ? 'hidden sm:flex items-center justify-end gap-2.5 ml-auto relative z-40'
        : 'hidden sm:flex items-center justify-end gap-2.5 max-w-[1340px] mx-auto w-full px-4 sm:px-8 py-3.5 relative z-40';

  return (
    <div className={wrapperClass}>
      {/* Global Search Box */}
      <div className="relative pointer-events-auto">
        <div className="flex items-center rounded-[12px] bg-white h-[40px] w-[220px] md:w-[270px] px-3 border border-[#bdbdbd]">
          <Search className="h-4 w-4 text-[#525252] mr-2.5 shrink-0" />
          <input
            type="text"
            value={query}
            onFocus={() => setFocused(true)}
            onBlur={() => window.setTimeout(() => setFocused(false), 180)}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm kiếm"
            className="w-full text-[14.5px] text-[#292929] placeholder:text-[#656565] focus:outline-none bg-transparent"
          />
        </div>
        {focused && suggestions.length > 0 && (
          <div className="absolute left-0 right-0 top-full mt-1.5 rounded-[12px] bg-white shadow-[0_6px_20px_rgba(0,50,64,0.12)] border border-[#d6e4e8] p-1.5 z-50">
            {suggestions.map((s) => (
              <button
                key={s.to}
                type="button"
                onMouseDown={() => navigate(s.to)}
                className="w-full text-left px-3 py-2 rounded-lg text-xs text-[#292929] hover:bg-[#f2f7f9] hover:text-[#006885] font-medium"
              >
                {s.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Synchronized Notification Bell, Language Pill & Smart Cart */}
      <UtilityActionCluster showFlag showCart />
    </div>
  );
};
