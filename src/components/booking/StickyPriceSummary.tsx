import React from 'react';
import { Award, Luggage, Plane, ShieldCheck } from 'lucide-react';
import { useBooking } from '../../contexts/BookingContext';
import { formatDateVN } from '../../utils/dateUtils';
import { formatVND } from '../../utils/formatters';

export const StickyPriceSummary: React.FC = () => {
  const { draft, computeDraftTotals } = useBooking();
  const totals = computeDraftTotals();
  const sc = draft.searchCriteria;

  return (
    <aside className="rounded-2xl bg-white border border-slate-200 p-5 vna-card-shadow sticky top-24 space-y-4">
      <div className="border-b border-slate-100 pb-3">
        <div className="text-[11px] font-bold uppercase tracking-wider text-vna-600">
          Tóm tắt hành trình &amp; Giá vé
        </div>
        <div className="text-base font-extrabold text-vna-900 mt-1 flex items-center gap-2">
          <span>{sc.originCode}</span>
          <Plane className="h-4 w-4 text-vna-500" />
          <span>{sc.destinationCode}</span>
          <span className="text-xs font-semibold text-slate-500 ml-auto">
            {sc.tripType === 'ROUND_TRIP' ? 'Khứ hồi' : 'Một chiều'}
          </span>
        </div>
      </div>

      {/* Chiều đi */}
      {draft.outboundFlight && draft.outboundFare ? (
        <div className="rounded-xl bg-vna-50/70 p-3 text-xs space-y-1">
          <div className="flex justify-between font-bold text-vna-900">
            <span>Chiều đi • {draft.outboundFlight.flightNumber}</span>
            <span>{formatDateVN(draft.outboundFlight.departureDate)}</span>
          </div>
          <div className="text-slate-600">
            {draft.outboundFlight.departureTime} → {draft.outboundFlight.arrivalTime} •{' '}
            <strong>{draft.outboundFare.fareFamilyName}</strong> ({draft.outboundFare.bookingClassRBD})
          </div>
        </div>
      ) : (
        <div className="text-xs text-slate-500 italic">Chưa chọn chuyến bay chiều đi</div>
      )}

      {/* Chiều về */}
      {sc.tripType === 'ROUND_TRIP' && draft.inboundFlight && draft.inboundFare && (
        <div className="rounded-xl bg-vna-50/70 p-3 text-xs space-y-1">
          <div className="flex justify-between font-bold text-vna-900">
            <span>Chiều về • {draft.inboundFlight.flightNumber}</span>
            <span>{formatDateVN(draft.inboundFlight.departureDate)}</span>
          </div>
          <div className="text-slate-600">
            {draft.inboundFlight.departureTime} → {draft.inboundFlight.arrivalTime} •{' '}
            <strong>{draft.inboundFare.fareFamilyName}</strong> ({draft.inboundFare.bookingClassRBD})
          </div>
        </div>
      )}

      {/* Đặc quyền đang áp dụng */}
      {totals.outboundEval && totals.outboundEval.appliedPrivilege.type !== 'NONE' && (
        <div className="rounded-xl bg-gold-50 border border-gold-300 p-3 text-xs text-gold-950 space-y-1">
          <div className="font-bold flex items-center gap-1.5">
            <Award className="h-4 w-4 text-gold-700 shrink-0" />
            <span>{totals.outboundEval.appliedPrivilege.label}</span>
          </div>
          {totals.bonusBaggagePieces > 0 && (
            <div className="flex items-center gap-1.5 text-emerald-800 font-semibold">
              <Luggage className="h-3.5 w-3.5" />
              <span>+{totals.bonusBaggagePieces} kiện 23kg miễn phí (LotuStudents)</span>
            </div>
          )}
        </div>
      )}

      {/* Bóc tách giá */}
      <div className="space-y-2 pt-2 border-t border-slate-100 text-xs">
        <div className="flex justify-between text-slate-600">
          <span>Giá vé cơ bản</span>
          <span className="font-semibold text-slate-800">{formatVND(totals.baseFareTotalVND)}</span>
        </div>
        {totals.discountTotalVND > 0 && (
          <div className="flex justify-between text-emerald-700 font-bold">
            <span>Ưu đãi giảm giá vé</span>
            <span>-{formatVND(totals.discountTotalVND)}</span>
          </div>
        )}
        <div className="flex justify-between text-slate-600">
          <span>Thuế, phí &amp; phụ thu</span>
          <span className="font-semibold text-slate-800">{formatVND(totals.taxesAndFeesTotalVND)}</span>
        </div>
        {totals.ancillariesTotalVND > 0 && (
          <div className="flex justify-between text-slate-600">
            <span>Hành lý &amp; Chọn chỗ</span>
            <span className="font-semibold text-slate-800">{formatVND(totals.ancillariesTotalVND)}</span>
          </div>
        )}
      </div>

      <div className="pt-3 border-t border-slate-200 flex items-baseline justify-between">
        <span className="text-xs font-bold uppercase text-slate-600">Tổng thanh toán</span>
        <span className="text-xl font-extrabold text-vna-700">{formatVND(totals.grandTotalVND)}</span>
      </div>

      <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
        <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
        <span>Giá đã bao gồm thuế, phí &amp; tự động đồng bộ xuyên suốt.</span>
      </div>
    </aside>
  );
};
