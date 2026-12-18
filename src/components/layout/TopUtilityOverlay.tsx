import React, { useState } from 'react';
import { Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { VNA_ASSETS } from '../../config/dsmLayoutConfig';
import { ROUTES } from '../../constants/routes';
import { useBooking } from '../../contexts/BookingContext';

interface TopUtilityOverlayProps {
  variant?: 'overlay' | 'inline';
}

export const TopUtilityOverlay: React.FC<TopUtilityOverlayProps> = ({ variant = 'overlay' }) => {
  const navigate = useNavigate();
  const { draft } = useBooking();
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);

  const suggestions = [
    { label: 'Ưu đãi LotuStudents (Học sinh - Sinh viên)', to: '/lotusociety/lotustudents' },
    { label: 'Ưu đãi LotusYouth (12–25 tuổi)', to: '/lotusociety/lotusyouth' },
    { label: 'Ưu đãi LotuSociates (Doanh nghiệp)', to: '/lotusociety/lotusociates' },
    { label: 'Giá vé cho Người cao tuổi (Từ 60 tuổi)', to: ROUTES.SENIOR_OFFER },
    { label: 'Quản lý đặt chỗ (PNR)', to: ROUTES.MANAGE_BOOKING },
  ].filter((s) => !query.trim() || s.label.toLowerCase().includes(query.trim().toLowerCase()));

  const wrapperClass =
    variant === 'overlay'
      ? 'hidden sm:flex items-center justify-end gap-3 absolute top-6 left-0 right-0 max-w-[1340px] mx-auto px-4 sm:px-8 lg:px-12 z-30 pointer-events-none'
      : 'hidden sm:flex items-center justify-end gap-3 max-w-[1340px] mx-auto px-4 sm:px-8 lg:px-12 pt-5';

  return (
    <div className={wrapperClass}>
      {/* Global Search Box (.cmp-global-search-input: 290x40, rounded-[12px], border-[#bdbdbd]) */}
      <div className="relative pointer-events-auto">
        <div className="flex items-center rounded-[12px] bg-white h-[40px] w-[240px] md:w-[290px] px-3 border border-[#bdbdbd]">
          <Search className="h-4 w-4 text-[#525252] mr-2.5 shrink-0" />
          <input
            type="text"
            value={query}
            onFocus={() => setFocused(true)}
            onBlur={() => window.setTimeout(() => setFocused(false), 180)}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm kiếm"
            className="w-full text-[15px] text-[#292929] placeholder:text-[#656565] focus:outline-none bg-transparent"
          />
        </div>
        {focused && suggestions.length > 0 && (
          <div className="absolute left-0 right-0 top-full mt-1.5 rounded-[12px] bg-white shadow-[0_2px_8px_-2px_rgba(0,0,0,0.1)] border border-slate-200 p-1.5 z-50">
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

      {/* Flag + VI Pill (.cmp-language-navigation-button: 78x38 rounded-[24px]) */}
      <button
        type="button"
        onClick={() => navigate(ROUTES.HOME)}
        className="pointer-events-auto h-[38px] w-[78px] rounded-[24px] bg-[#006885] hover:bg-[#005066] px-3 flex items-center justify-between text-white shadow-xs transition"
        title="Thị trường Việt Nam (VND)"
      >
        <img
          src={VNA_ASSETS.VN_FLAG}
          alt="VN"
          referrerPolicy="no-referrer"
          className="w-[31px] h-[22px] object-cover rounded-[2px]"
        />
        <span className="text-[15px] font-semibold leading-none">vi</span>
      </button>

      {/* Shopping Cart Pill (48x38 rounded-full bg-[#006885]) */}
      <button
        type="button"
        onClick={() =>
          navigate(draft.outboundFlight ? ROUTES.BOOKING_PASSENGERS : ROUTES.BOOKING_FLIGHTS)
        }
        className="pointer-events-auto h-[38px] w-[48px] rounded-full bg-[#006885] hover:bg-[#005066] flex items-center justify-center text-white shadow-xs relative transition"
        aria-label="Giỏ hàng đặt vé"
      >
        <img
          src={VNA_ASSETS.CART_SOLID_ICON}
          alt="Giỏ hàng"
          referrerPolicy="no-referrer"
          className="w-4 h-4 brightness-0 invert"
        />
        {draft.outboundFlight && (
          <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-[#dba410] text-[#003240] text-[10px] font-extrabold flex items-center justify-center">
            1
          </span>
        )}
      </button>
    </div>
  );
};
