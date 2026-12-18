import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, Plane, Users } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';
import { useBooking } from '../../contexts/BookingContext';
import { useDemoControl } from '../../contexts/DemoControlContext';
import { BookingLayout } from '../../layouts/BookingLayout';
import { formatDateVN } from '../../utils/dateUtils';
import { formatVND } from '../../utils/formatters';

export const ReviewBookingPage: React.FC = () => {
  const navigate = useNavigate();
  const { draft, computeDraftTotals } = useBooking();
  const { pushToast } = useDemoControl();

  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const totals = computeDraftTotals();
  const hasSenior = draft.passengers.some((p) => p.passengerType === 'SENIOR');

  const handleProceedPayment = () => {
    if (!acceptedTerms) {
      pushToast({
        type: 'warning',
        title: 'Vui lòng xác nhận Điều khoản & Điều kiện',
      });
      return;
    }
    navigate(ROUTES.BOOKING_PAYMENT);
  };

  return (
    <BookingLayout currentStep={4} title="Xác nhận thông tin đặt chỗ">
      <div className="max-w-[960px] mx-auto space-y-6">
        {/* Thông tin hành trình */}
        <section className="rounded-[15px] bg-white border border-[#dbe6ea] shadow-[0_4px_16px_rgba(0,0,0,0.06)] p-6 space-y-4">
          <div className="flex items-center gap-2.5 text-[#005f6e] font-bold text-[18px] border-b border-slate-100 pb-3">
            <Plane className="h-5 w-5 text-[#005f6e]" />
            <span>Chi tiết Chuyến bay</span>
          </div>

          {draft.outboundFlight && draft.outboundFare && (
            <div className="rounded-[10px] bg-[#f2f7f9] border border-[#dbe6ea] p-4 text-[13px] space-y-1.5">
              <div className="flex flex-wrap justify-between gap-2 font-bold text-[#005f6e] text-[14.5px]">
                <span>
                  Chiều đi: {draft.outboundFlight.originCode} → {draft.outboundFlight.destinationCode} (
                  {draft.outboundFlight.flightNumber})
                </span>
                <span>{formatDateVN(draft.outboundFlight.departureDate)}</span>
              </div>
              <div className="text-[#555555]">
                Giờ bay:{' '}
                <strong className="text-[#292929]">
                  {draft.outboundFlight.departureTime} – {draft.outboundFlight.arrivalTime}
                </strong>{' '}
                • {draft.outboundFlight.aircraft} • Hạng vé:{' '}
                <strong className="text-[#005f6e]">{draft.outboundFare.fareFamilyName}</strong> (
                {draft.outboundFare.bookingClassRBD})
              </div>
            </div>
          )}

          {draft.inboundFlight && draft.inboundFare && (
            <div className="rounded-[10px] bg-[#f2f7f9] border border-[#dbe6ea] p-4 text-[13px] space-y-1.5">
              <div className="flex flex-wrap justify-between gap-2 font-bold text-[#005f6e] text-[14.5px]">
                <span>
                  Chiều về: {draft.inboundFlight.originCode} → {draft.inboundFlight.destinationCode} (
                  {draft.inboundFlight.flightNumber})
                </span>
                <span>{formatDateVN(draft.inboundFlight.departureDate)}</span>
              </div>
              <div className="text-[#555555]">
                Giờ bay:{' '}
                <strong className="text-[#292929]">
                  {draft.inboundFlight.departureTime} – {draft.inboundFlight.arrivalTime}
                </strong>{' '}
                • Hạng vé:{' '}
                <strong className="text-[#005f6e]">{draft.inboundFare.fareFamilyName}</strong> (
                {draft.inboundFare.bookingClassRBD})
              </div>
            </div>
          )}
        </section>

        {/* Danh sách hành khách */}
        <section className="rounded-[15px] bg-white border border-[#dbe6ea] shadow-[0_4px_16px_rgba(0,0,0,0.06)] p-6 space-y-4">
          <div className="flex items-center gap-2.5 text-[#005f6e] font-bold text-[18px] border-b border-slate-100 pb-3">
            <Users className="h-5 w-5 text-[#005f6e]" />
            <span>Danh sách Hành khách &amp; Dịch vụ đi kèm</span>
          </div>

          <div className="space-y-3">
            {draft.passengers.map((p, idx) => {
              const anc = draft.ancillaries.find((a) => a.passengerId === p.id);
              return (
                <div
                  key={p.id}
                  className="rounded-[10px] border border-[#dbe6ea] bg-[#fbfdfe] p-4 text-[13px] flex flex-wrap items-center justify-between gap-3"
                >
                  <div>
                    <div className="font-bold text-[#005f6e] text-[14px]">
                      #{idx + 1} {p.lastName} {p.firstName} ({p.passengerType})
                    </div>
                    <div className="text-[#555555] mt-0.5">
                      Ngày sinh: {formatDateVN(p.dateOfBirth)}
                      {p.lotusmilesCard && ` • Thẻ BSV: ${p.lotusmilesCard}`}
                    </div>
                  </div>
                  <div className="text-right text-[#292929] space-y-0.5">
                    <div>
                      Ghế: <strong className="text-[#005f6e]">{anc?.outboundSeat || 'Ngẫu nhiên'}</strong>
                      {anc?.inboundSeat && ` / Về: ${anc.inboundSeat}`}
                    </div>
                    <div>
                      Ký gửi:{' '}
                      <strong>
                        {(draft.outboundFare?.checkedBaggagePieces || 0) + totals.bonusBaggagePieces} kiện
                        {anc && anc.extraBaggageOutboundKg > 0
                          ? ` + ${anc.extraBaggageOutboundKg}kg mua thêm`
                          : ''}
                      </strong>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="text-[13px] text-[#555555] pt-2 border-t border-slate-100">
            Liên hệ nhận vé: <strong className="text-[#292929]">{draft.contactInfo.email}</strong> •{' '}
            <strong className="text-[#292929]">
              +{draft.contactInfo.phoneCountryCode} {draft.contactInfo.phoneNumber}
            </strong>
          </div>
        </section>

        {hasSenior && (
          <div className="rounded-[12px] bg-amber-50 border border-amber-300 p-4 flex items-start gap-3 text-[13px] text-amber-950">
            <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <strong>Nhắc nhở quy định Người cao tuổi (60+):</strong> Hành khách cao tuổi trong đặt chỗ này cần làm thủ tục trực tiếp tại quầy sân bay kèm CCCD/VNeID.
            </div>
          </div>
        )}

        {/* Tóm tắt thanh toán & Điều khoản */}
        <section className="rounded-[15px] bg-white border border-[#dbe6ea] shadow-[0_4px_16px_rgba(0,0,0,0.06)] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div className="text-[13px] text-[#555555]">
              Tổng số tiền cho hành trình đã chọn (đã bao gồm thuế, phí)
            </div>
            <div className="text-[24px] font-extrabold text-[#005f6e]">
              {formatVND(totals.grandTotalVND)}
            </div>
          </div>

          <label className="flex items-start gap-3 text-[13px] text-[#292929] cursor-pointer">
            <input
              type="checkbox"
              checked={acceptedTerms}
              onChange={(e) => setAcceptedTerms(e.target.checked)}
              className="mt-1 h-4 w-4 rounded accent-[#005f6e]"
            />
            <span>
              Tôi đã đọc và đồng ý với <strong>Điều kiện giá vé</strong>,{' '}
              <strong>Điều lệ vận chuyển</strong> và xác nhận đây là giao dịch đặt chỗ mô phỏng trong bản Demo UX (tổng thanh toán:{' '}
              <strong className="text-[#005f6e]">{formatVND(totals.grandTotalVND)}</strong>).
            </span>
          </label>
        </section>

        {/* Bottom Navigation Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate(ROUTES.BOOKING_EXTRAS)}
            className="h-[46px] px-7 rounded-[8px] bg-[#e6b441] hover:bg-[#d6a332] text-[#222222] font-semibold text-[14px] uppercase transition"
          >
            QUAY LẠI
          </button>

          <button
            type="button"
            onClick={handleProceedPayment}
            className="inline-flex items-center gap-2 h-[46px] px-8 rounded-[8px] bg-[#005f6e] hover:bg-[#004550] text-white font-bold text-[14px] uppercase tracking-wide transition"
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>TIẾN HÀNH THANH TOÁN MÔ PHỎNG</span>
          </button>
        </div>
      </div>
    </BookingLayout>
  );
};
