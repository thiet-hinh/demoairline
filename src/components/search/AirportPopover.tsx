import React, { useMemo, useState } from 'react';
import { MapPin, Search, X } from 'lucide-react';
import { AIRPORTS } from '../../mocks/airports';

interface AirportPopoverProps {
  title: string;
  selectedCode: string;
  excludedCode?: string;
  onSelect: (code: string) => void;
  onClose: () => void;
  inline?: boolean;
  anchorClassName?: string;
}

export const AirportPopover: React.FC<AirportPopoverProps> = ({
  title,
  selectedCode,
  excludedCode,
  onSelect,
  onClose,
  inline = false,
  anchorClassName = '',
}) => {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return AIRPORTS.filter((a) => {
      if (a.code === excludedCode) return false;
      if (!q) return true;
      return (
        a.code.toLowerCase().includes(q) ||
        a.city.toLowerCase().includes(q) ||
        a.name.toLowerCase().includes(q) ||
        a.country.toLowerCase().includes(q)
      );
    });
  }, [query, excludedCode]);

  const domestic = filtered.filter((a) => a.region === 'DOMESTIC_VN');
  const international = filtered.filter((a) => a.region !== 'DOMESTIC_VN');

  const card = (
    <div
      className="w-full sm:w-[440px] rounded-t-[20px] sm:rounded-[16px] bg-white shadow-[0_12px_32px_rgba(0,0,0,0.16)] border border-[#e5e7eb] overflow-hidden max-h-[430px] flex flex-col"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Top Search Bar (1:1 VNA crisp white popover - no dark teal header) */}
      <div className="px-4 pt-4 pb-3 border-b border-slate-100">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[13px] font-semibold text-[#656565]">{title}</span>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
            aria-label="Đóng"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="relative">
          <Search className="h-4 w-4 text-[#006885] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm kiếm sân bay, thành phố hoặc mã sân bay..."
            className="w-full rounded-[10px] border border-[#d9d9d9] pl-9 pr-8 py-2 text-[13.5px] text-[#292929] focus:border-[#006885] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Xóa tìm kiếm"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Single-Column Scrollable Airport List */}
      <div className="flex-1 overflow-y-auto px-2 py-2 space-y-3">
        {domestic.length > 0 && (
          <div>
            <div className="px-3 py-1 text-[11.5px] font-bold uppercase tracking-wider text-[#006885]">
              Việt Nam
            </div>
            <div className="space-y-0.5">
              {domestic.map((a) => {
                const isSelected = selectedCode === a.code;
                return (
                  <button
                    key={a.code}
                    type="button"
                    onClick={() => {
                      onSelect(a.code);
                      onClose();
                    }}
                    className={`w-full flex items-center justify-between rounded-[10px] px-3 py-2 text-left transition ${
                      isSelected ? 'bg-[#f2f7f9]' : 'hover:bg-[#f7fafb]'
                    }`}
                  >
                    <div className="min-w-0 pr-3">
                      <div className="text-[14px] font-semibold text-[#292929] truncate">
                        {a.city}, {a.country}
                      </div>
                      <div className="text-[12px] text-[#656565] truncate">{a.name}</div>
                    </div>
                    <span className="shrink-0 text-[15px] font-bold text-[#006885]">
                      {a.code}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {international.length > 0 && (
          <div>
            <div className="px-3 py-1 text-[11.5px] font-bold uppercase tracking-wider text-[#006885]">
              Quốc tế
            </div>
            <div className="space-y-0.5">
              {international.map((a) => {
                const isSelected = selectedCode === a.code;
                return (
                  <button
                    key={a.code}
                    type="button"
                    onClick={() => {
                      onSelect(a.code);
                      onClose();
                    }}
                    className={`w-full flex items-center justify-between rounded-[10px] px-3 py-2 text-left transition ${
                      isSelected ? 'bg-[#f2f7f9]' : 'hover:bg-[#f7fafb]'
                    }`}
                  >
                    <div className="min-w-0 pr-3">
                      <div className="text-[14px] font-semibold text-[#292929] truncate">
                        {a.city}, {a.country}
                      </div>
                      <div className="text-[12px] text-[#656565] truncate">{a.name}</div>
                    </div>
                    <span className="shrink-0 text-[15px] font-bold text-[#006885]">
                      {a.code}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {filtered.length === 0 && (
          <div className="py-10 text-center text-[13px] text-[#656565]">
            <MapPin className="h-7 w-7 mx-auto text-slate-300 mb-2" />
            Không tìm thấy sân bay phù hợp.
          </div>
        )}
      </div>
    </div>
  );

  if (inline) {
    return (
      <div
        onClick={onClose}
        className={`fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/25 p-0 sm:p-4 lg:bg-transparent lg:p-0 lg:block lg:inset-auto lg:bottom-auto ${anchorClassName}`}
      >
        {card}
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/35 p-0 sm:p-4"
      onClick={onClose}
    >
      {card}
    </div>
  );
};
