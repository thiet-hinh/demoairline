import React, { useState } from 'react';
import { Check, Luggage } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';
import { BAGGAGE_OPTIONS, getSeatPriceVND, useBooking } from '../../contexts/BookingContext';
import { useDemoControl } from '../../contexts/DemoControlContext';
import { BookingLayout } from '../../layouts/BookingLayout';
import { formatVND } from '../../utils/formatters';

const SEAT_ROWS = [10, 11, 12, 14, 15, 16, 17, 18];
const SEAT_COLS = ['A', 'B', 'C', 'D', 'E', 'F'];
const OCCUPIED_SEATS = new Set(['10C', '11D', '14B', '15E', '17A']);

export const AncillariesPage: React.FC = () => {
  const navigate = useNavigate();
  const { draft, updateAncillary, computeDraftTotals } = useBooking();
  const { dsmLayout } = useDemoControl();
  const totals = computeDraftTotals();
  const isAncillary50Off =
    dsmLayout.activePreset !== 'VNA_CURRENT' &&
    totals.outboundEval?.appliedPrivilege.type === 'LOTUSOCIETY';

  const [activePaxId, setActivePaxId] = useState(draft.passengers[0]?.id || '');
  const [segment, setSegment] = useState<'OUTBOUND' | 'INBOUND'>('OUTBOUND');

  const isRoundTrip = draft.searchCriteria.tripType === 'ROUND_TRIP' && !!draft.inboundFlight;
  const activePax = draft.passengers.find((p) => p.id === activePaxId) || draft.passengers[0];
  const activeAnc = draft.ancillaries.find((a) => a.passengerId === activePax?.id);
  const currentFare = segment === 'OUTBOUND' ? draft.outboundFare : draft.inboundFare;

  const basePieces = currentFare?.checkedBaggagePieces || 0;
  const bonusPieces = totals.bonusBaggagePieces;

  const selectedSeat =
    segment === 'OUTBOUND' ? activeAnc?.outboundSeat : activeAnc?.inboundSeat;

  const handleSelectSeat = (seatCode: string) => {
    if (!activePax || OCCUPIED_SEATS.has(seatCode)) return;
    const isTakenByOtherPax = draft.ancillaries.some(
      (a) =>
        a.passengerId !== activePax.id &&
        (segment === 'OUTBOUND' ? a.outboundSeat === seatCode : a.inboundSeat === seatCode)
    );
    if (isTakenByOtherPax) return;

    const nextSeat = selectedSeat === seatCode ? null : seatCode;
    updateAncillary(
      activePax.id,
      segment === 'OUTBOUND' ? { outboundSeat: nextSeat } : { inboundSeat: nextSeat }
    );
  };

  return (
    <BookingLayout currentStep={3} title="Dịch vụ bổ trợ">
      <div className="max-w-[960px] mx-auto space-y-6">
        {/* Thanh chọn hành khách & chặng bay */}
        <section className="rounded-[15px] bg-white border border-[#dbe6ea] shadow-[0_4px_16px_rgba(0,0,0,0.06)] p-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {draft.passengers.map((p, idx) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setActivePaxId(p.id)}
                className={`rounded-[8px] px-4 py-2 text-[13px] font-bold border transition ${
                  activePax?.id === p.id
                    ? 'bg-[#005f6e] text-white border-[#005f6e]'
                    : 'bg-[#f8fbfc] text-[#292929] border-[#dbe6ea] hover:border-[#005f6e]'
                }`}
              >
                #{idx + 1} {p.lastName} {p.firstName}
              </button>
            ))}
          </div>

          {isRoundTrip && (
            <div className="inline-flex rounded-full bg-[#e6eff2] p-1 text-[12.5px]">
              <button
                type="button"
                onClick={() => setSegment('OUTBOUND')}
                className={`rounded-full px-4 py-1.5 font-bold transition ${
                  segment === 'OUTBOUND' ? 'bg-[#005f6e] text-white' : 'text-[#005f6e]'
                }`}
              >
                Chiều đi ({draft.outboundFlight?.originCode} → {draft.outboundFlight?.destinationCode})
              </button>
              <button
                type="button"
                onClick={() => setSegment('INBOUND')}
                className={`rounded-full px-4 py-1.5 font-bold transition ${
                  segment === 'INBOUND' ? 'bg-[#005f6e] text-white' : 'text-[#005f6e]'
                }`}
              >
                Chiều về ({draft.inboundFlight?.originCode} → {draft.inboundFlight?.destinationCode})
              </button>
            </div>
          )}
        </section>

        {/* 1. Hành lý ký gửi trả trước */}
        <section className="rounded-[15px] bg-white border border-[#dbe6ea] shadow-[0_4px_16px_rgba(0,0,0,0.06)] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2.5 text-[#005f6e] font-bold text-[18px]">
              <Luggage className="h-5 w-5 text-[#005f6e]" />
              <span>
                Hành lý ký gửi cho {activePax?.lastName} {activePax?.firstName}
              </span>
            </div>
            <span className="text-[12.5px] font-semibold text-[#555555]">
              Hạng vé: {currentFare?.fareFamilyName}
            </span>
          </div>

          <div className="rounded-[10px] bg-[#f2f7f9] border border-[#b8d7e0] p-4 text-[13px] space-y-1.5 text-[#003240]">
            <div>
              Tiêu chuẩn miễn cước theo hạng vé:{' '}
              <strong>
                {basePieces > 0
                  ? `${basePieces} kiện (${currentFare?.checkedBaggageWeightKg}kg/kiện)`
                  : 'Chưa bao gồm hành lý ký gửi'}
              </strong>
            </div>
            {bonusPieces > 0 && (
              <div className="text-emerald-700 font-bold">
                Đặc quyền LotuStudents: Tặng tự động +{bonusPieces} kiện 23kg miễn phí (0 VND)
              </div>
            )}
            {isAncillary50Off && (
              <div className="text-[#006885] font-bold">
                Giảm 50% hành lý trả trước &amp; phí chọn chỗ ngồi cho hội viên định danh.
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {BAGGAGE_OPTIONS.map((opt) => {
              const currentKg =
                segment === 'OUTBOUND'
                  ? activeAnc?.extraBaggageOutboundKg || 0
                  : activeAnc?.extraBaggageInboundKg || 0;
              const selected = currentKg === opt.kg;

              return (
                <button
                  key={opt.kg}
                  type="button"
                  onClick={() =>
                    activePax &&
                    updateAncillary(
                      activePax.id,
                      segment === 'OUTBOUND'
                        ? { extraBaggageOutboundKg: opt.kg }
                        : { extraBaggageInboundKg: opt.kg }
                    )
                  }
                  className={`rounded-[12px] border p-4 text-left transition ${
                    selected
                      ? 'bg-[#f2f7f9] border-[#005f6e] ring-1 ring-[#005f6e]'
                      : 'bg-white border-[#dbe6ea] hover:border-[#005f6e]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[13.5px] font-bold text-[#292929]">{opt.label}</span>
                    {selected && <Check className="h-4 w-4 text-[#005f6e]" />}
                  </div>
                  <div className="text-[16px] font-extrabold text-[#005f6e] mt-1.5 flex flex-wrap items-baseline gap-2">
                    <span>
                      {opt.priceVND === 0
                        ? '0 VND'
                        : formatVND(isAncillary50Off ? Math.round(opt.priceVND * 0.5) : opt.priceVND)}
                    </span>
                    {isAncillary50Off && opt.priceVND > 0 && (
                      <>
                        <span className="text-[12px] font-normal text-slate-400 line-through">
                          {formatVND(opt.priceVND)}
                        </span>
                        <span className="rounded bg-[#fcf5c5] px-1.5 py-0.5 text-[10px] font-bold text-[#6d3d16]">
                          -50%
                        </span>
                      </>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* 2. Sơ đồ chọn trước chỗ ngồi */}
        <section className="rounded-[15px] bg-white border border-[#dbe6ea] shadow-[0_4px_16px_rgba(0,0,0,0.06)] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-[18px] font-bold text-[#005f6e]">Chọn trước chỗ ngồi</h3>
              <p className="text-[12.5px] text-[#555555] mt-0.5">
                Hàng 10–12: Ghế phía trước rộng chân • Hàng 14–18: Ghế tiêu chuẩn
              </p>
            </div>
            <div className="text-[13.5px] font-bold text-[#005f6e]">
              Đang chọn: {selectedSeat || 'Chưa chọn'}
            </div>
          </div>

          <div className="flex flex-wrap gap-4 text-[12px] text-[#555555]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3.5 w-3.5 rounded bg-white border border-[#005f6e] inline-block" /> Còn trống
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3.5 w-3.5 rounded bg-[#005f6e] inline-block" /> Bạn đang chọn
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3.5 w-3.5 rounded bg-[#fdf6e2] border border-[#e6b441] inline-block" /> Hàng ghế phía trước
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3.5 w-3.5 rounded bg-slate-200 inline-block" /> Đã có khách
            </span>
          </div>

          <div className="max-w-md mx-auto rounded-[15px] bg-[#f8fbfc] border border-[#dbe6ea] p-5 space-y-2.5">
            <div className="grid grid-cols-7 gap-2 text-center text-[11px] font-bold text-[#666666]">
              <span>A</span>
              <span>B</span>
              <span>C</span>
              <span />
              <span>D</span>
              <span>E</span>
              <span>F</span>
            </div>

            {SEAT_ROWS.map((row) => (
              <div key={row} className="grid grid-cols-7 gap-2 items-center">
                {SEAT_COLS.map((col, cIdx) => {
                  const seatCode = `${row}${col}`;
                  const isOccupied = OCCUPIED_SEATS.has(seatCode);
                  const isSelected = selectedSeat === seatCode;
                  const price = getSeatPriceVND(seatCode, currentFare);

                  return (
                    <React.Fragment key={seatCode}>
                      {cIdx === 3 && (
                        <div className="text-center text-[11px] font-bold text-[#666666]">{row}</div>
                      )}
                      <button
                        type="button"
                        disabled={isOccupied}
                        onClick={() => handleSelectSeat(seatCode)}
                        title={`${seatCode} (${price === 0 ? 'Miễn phí' : formatVND(price)})`}
                        className={`rounded-[8px] py-2 text-[11.5px] font-bold border transition ${
                          isOccupied
                            ? 'bg-slate-200 border-slate-200 text-slate-400 cursor-not-allowed'
                            : isSelected
                              ? 'bg-[#005f6e] border-[#005f6e] text-white shadow-xs'
                              : row <= 12
                                ? 'bg-[#fdf6e2] border-[#e6b441] text-[#6d4b06] hover:border-[#005f6e]'
                                : 'bg-white border-[#cfe0e6] text-[#005f6e] hover:border-[#005f6e]'
                        }`}
                      >
                        {seatCode}
                      </button>
                    </React.Fragment>
                  );
                })}
              </div>
            ))}
          </div>
        </section>

        {/* Bottom Navigation Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate(ROUTES.BOOKING_PASSENGERS)}
            className="h-[46px] px-7 rounded-[8px] bg-[#e6b441] hover:bg-[#d6a332] text-[#222222] font-semibold text-[14px] uppercase transition"
          >
            QUAY LẠI
          </button>

          <button
            type="button"
            onClick={() => navigate(ROUTES.BOOKING_REVIEW)}
            className="h-[46px] px-8 rounded-[8px] border-2 border-[#005f6e] bg-[#005f6e] hover:bg-[#004550] text-white font-bold text-[14px] uppercase tracking-wide transition"
          >
            TIẾP TỤC: KIỂM TRA &amp; XÁC NHẬN
          </button>
        </div>
      </div>
    </BookingLayout>
  );
};
