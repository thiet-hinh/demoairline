import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { getLowestDailyTotalPrice } from '../../services/flightGenerator';
import { TripType } from '../../types';
import { findBlackoutPeriod, formatDateISO, getTodayISO } from '../../utils/dateUtils';
import { formatShortMillionVND } from '../../utils/formatters';

interface DualPriceCalendarProps {
  tripType: TripType;
  originCode: string;
  destinationCode: string;
  departureDate: string;
  returnDate: string | null;
  onApply: (dep: string, ret: string | null) => void;
  onClose: () => void;
  inline?: boolean;
  anchorClassName?: string;
}

export const DualPriceCalendar: React.FC<DualPriceCalendarProps> = ({
  tripType,
  originCode,
  destinationCode,
  departureDate,
  returnDate,
  onApply,
  onClose,
  inline = false,
  anchorClassName = '',
}) => {
  const today = getTodayISO();
  const initialDate = new Date(`${departureDate || today}T00:00:00`);
  const [baseMonth, setBaseMonth] = useState(
    () => new Date(initialDate.getFullYear(), initialDate.getMonth(), 1)
  );
  const [draftDep, setDraftDep] = useState(departureDate);
  const [draftRet, setDraftRet] = useState<string | null>(returnDate);
  const [selectingReturn, setSelectingReturn] = useState(false);

  const monthsToRender = useMemo(() => {
    const m1 = new Date(baseMonth.getFullYear(), baseMonth.getMonth(), 1);
    const m2 = new Date(baseMonth.getFullYear(), baseMonth.getMonth() + 1, 1);
    return [m1, m2];
  }, [baseMonth]);

  const handleDayClick = (iso: string) => {
    if (iso < today) return;
    if (tripType === 'ONE_WAY') {
      setDraftDep(iso);
      setDraftRet(null);
      return;
    }

    if (!selectingReturn || iso < draftDep) {
      setDraftDep(iso);
      setDraftRet(iso);
      setSelectingReturn(true);
    } else {
      setDraftRet(iso);
      setSelectingReturn(false);
    }
  };

  const renderMonth = (monthDate: Date, isFirst: boolean) => {
    const year = monthDate.getFullYear();
    const month = monthDate.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells: (string | null)[] = [];
    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push(formatDateISO(new Date(year, month, d)));
    }

    let minMonthPrice = Infinity;
    const priceByIso: Record<string, number> = {};
    if (originCode && destinationCode) {
      for (const iso of cells) {
        if (!iso || iso < today) continue;
        const p = getLowestDailyTotalPrice(originCode, destinationCode, iso);
        if (p > 0) {
          priceByIso[iso] = p;
          if (p < minMonthPrice) minMonthPrice = p;
        }
      }
    }

    const monthTitle = `Tháng ${month + 1} / ${year}`;

    return (
      <div key={monthTitle} className="flex-1 min-w-[260px]">
        <div className="flex items-center justify-between mb-3 h-7">
          {isFirst ? (
            <button
              type="button"
              onClick={() =>
                setBaseMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1))
              }
              className="h-7 w-7 rounded-full border border-slate-200 hover:bg-slate-50 flex items-center justify-center text-[#292929]"
              aria-label="Tháng trước"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          ) : (
            <span className="w-7" />
          )}

          <div className="text-center font-semibold text-[14px] text-[#292929]">
            {monthTitle}
          </div>

          {!isFirst ? (
            <button
              type="button"
              onClick={() =>
                setBaseMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1))
              }
              className="h-7 w-7 rounded-full border border-slate-200 hover:bg-slate-50 flex items-center justify-center text-[#292929]"
              aria-label="Tháng sau"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          ) : (
            <span className="w-7" />
          )}
        </div>

        <div className="grid grid-cols-7 gap-1 text-center text-[11.5px] font-medium text-[#757575] mb-1.5">
          {['CN', 'Th2', 'Th3', 'Th4', 'Th5', 'Th6', 'Th7'].map((d) => (
            <div key={d}>{d}</div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-y-1 gap-x-0.5">
          {cells.map((iso, idx) => {
            if (!iso) return <div key={`empty_${idx}`} />;
            const isPast = iso < today;
            const isDep = iso === draftDep;
            const isRet = tripType === 'ROUND_TRIP' && iso === draftRet;
            const isSelected = isDep || isRet;
            const isInRange =
              tripType === 'ROUND_TRIP' && draftRet && iso > draftDep && iso < draftRet;
            const blackout = findBlackoutPeriod(iso);
            const lowPrice = priceByIso[iso] || 0;
            const isCheapest = lowPrice > 0 && lowPrice <= minMonthPrice * 1.03;

            return (
              <button
                key={iso}
                type="button"
                disabled={isPast}
                onClick={() => handleDayClick(iso)}
                title={blackout ? `${blackout.label} (Cao điểm)` : undefined}
                className={`relative py-1.5 px-0.5 flex flex-col items-center justify-center transition text-center ${
                  isPast
                    ? 'text-[#c9cdd0] cursor-not-allowed'
                    : isSelected
                      ? 'bg-[#006885] text-white rounded-[8px] font-bold shadow-xs'
                      : isInRange
                        ? 'bg-[#cce1e7]/70 text-[#003240] rounded-[6px]'
                        : 'text-[#292929] hover:bg-[#f2f7f9] rounded-[8px]'
                }`}
              >
                <span className="text-[12.5px] font-semibold leading-none">
                  {Number(iso.split('-')[2])}
                </span>
                {blackout && !isPast && !isSelected && (
                  <span className="absolute top-1 right-1.5 h-1.5 w-1.5 rounded-full bg-[#dba410]" />
                )}
                {!isPast && lowPrice > 0 && (
                  <span
                    className={`text-[9.5px] mt-1 font-medium leading-none ${
                      isSelected
                        ? 'text-white/95'
                        : isCheapest
                          ? 'text-[#0e8a4a] font-semibold'
                          : 'text-[#656565]'
                    }`}
                  >
                    {formatShortMillionVND(lowPrice)}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  const card = (
    <div
      className="w-full sm:w-[660px] sm:max-w-[calc(100vw-32px)] lg:max-w-[calc(100vw-280px)] rounded-t-[20px] sm:rounded-[16px] bg-white shadow-[0_12px_32px_rgba(0,0,0,0.16)] border border-[#e5e7eb] overflow-hidden max-h-[88vh] flex flex-col"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="p-5 overflow-y-auto flex-1">
        <div className="flex flex-col md:flex-row gap-6">
          {monthsToRender.map((m, idx) => renderMonth(m, idx === 0))}
        </div>
      </div>

      <div className="px-5 py-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 bg-white">
        <div className="text-[11.5px] text-[#656565]">
          Giá vé tính bằng VND cho 1 người lớn, đã bao gồm thuế, phí cơ bản. Giá mang tính tham khảo.
        </div>
        <button
          type="button"
          onClick={() => {
            onApply(draftDep, tripType === 'ROUND_TRIP' ? draftRet || draftDep : null);
            onClose();
          }}
          className="rounded-[8px] bg-[#006885] hover:bg-[#005066] px-5 py-2 text-[13px] font-semibold text-white transition"
        >
          Chọn
        </button>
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
