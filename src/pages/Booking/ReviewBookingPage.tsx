import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LOTUS_PROGRAMS } from '../../constants/lotusPrograms';
import { ROUTES } from '../../constants/routes';
import { useAuth } from '../../contexts/AuthContext';
import { useBooking } from '../../contexts/BookingContext';
import { useDemoControl } from '../../contexts/DemoControlContext';
import { useLotuSociety } from '../../contexts/LotuSocietyContext';
import { BookingLayout } from '../../layouts/BookingLayout';
import { calculateAgeAtDate, formatDateVN, getTodayISO } from '../../utils/dateUtils';
import { formatVND } from '../../utils/formatters';

export const ReviewBookingPage: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser, currentAccount } = useAuth();
  const { getRegistrationForProgram } = useLotuSociety();
  const {
    draft,
    bookings,
    computeDraftTotals,
    createConditionalHoldBooking,
    updateSearchCriteria,
    selectOutbound,
  } = useBooking();
  const { dsmLayout, pushToast } = useDemoControl();

  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [simulateCloseFlight, setSimulateCloseFlight] = useState(false);
  const totals = computeDraftTotals();
  const hasSenior = draft.passengers.some((p) => p.passengerType === 'SENIOR');

  const holdProgCode: 'LOTUSTUDENTS' | 'LOTUSYOUTH' =
    draft.searchCriteria.selectedProgramCode === 'LOTUSYOUTH' ? 'LOTUSYOUTH' : 'LOTUSTUDENTS';
  const holdProgName = LOTUS_PROGRAMS[holdProgCode].name;
  const holdReg = getRegistrationForProgram(holdProgCode);
  const isV2HoldFlow =
    dsmLayout.placements.enableConditionalPnrHold &&
    draft.searchCriteria.useLotuSociety &&
    holdReg?.status === 'PENDING';

  const hasValidContact =
    draft.contactInfo.email.includes('@') && draft.contactInfo.phoneNumber.trim().length >= 9;
  const activeHoldCount = currentAccount
    ? bookings.filter((b) => b.accountId === currentAccount.id && b.status === 'HOLD_PENDING_VERIFY')
        .length
    : 0;
  const withinHoldQuota = activeHoldCount < 1;
  const docPassedBasicCheck = holdReg?.status === 'PENDING';

  const today = getTodayISO();
  const depDate = draft.outboundFlight?.departureDate || today;
  const daysAhead =
    (new Date(`${depDate}T00:00:00`).getTime() - new Date(`${today}T00:00:00`).getTime()) /
    (1000 * 60 * 60 * 24);
  const isDepartureFarEnough = !simulateCloseFlight && daysAhead >= 2;
  const canCreateHold =
    hasValidContact && withinHoldQuota && docPassedBasicCheck && isDepartureFarEnough;

  const paxAge = draft.passengers[0]?.dateOfBirth
    ? calculateAgeAtDate(draft.passengers[0].dateOfBirth, depDate)
    : currentUser
      ? calculateAgeAtDate(currentUser.dateOfBirth, depDate)
      : 20;
  const eligibleYouthFallback =
    paxAge >= 12 && paxAge <= 25 && holdProgCode === 'LOTUSTUDENTS';

  const handleProceedPayment = () => {
    if (!acceptedTerms) {
      pushToast({
        type: 'warning',
        title: 'Vui lòng xác nhận Điều khoản & Điều kiện',
      });
      return;
    }

    if (isV2HoldFlow) {
      if (!canCreateHold) {
        pushToast({
          type: 'warning',
          title: 'Chưa đủ điều kiện giữ chỗ 12–24 giờ',
          description:
            'Vui lòng kiểm tra 4 điều kiện giữ chỗ hoặc chuyển sang loại giá khả dụng để thanh toán ngay.',
        });
        return;
      }
      const res = createConditionalHoldBooking();
      if (!res.ok || !res.booking) {
        pushToast({
          type: 'error',
          title: 'Không thể tạo mã giữ chỗ',
          description: res.error,
        });
        return;
      }
      pushToast({
        type: 'success',
        title: `Đã giữ mã đặt chỗ ${res.booking.pnrCode} (24 giờ)`,
        description:
          'Hồ sơ đã được đẩy lên đầu hàng đợi ưu tiên duyệt (1–2 giờ). Chưa xuất vé ưu đãi cho tới khi duyệt đạt.',
      });
      navigate(`/booking/confirmation/${res.booking.pnrCode}`);
      return;
    }

    navigate(ROUTES.BOOKING_PAYMENT);
  };

  const handleSwitchImmediateFare = (mode: 'STANDARD' | 'YOUTH') => {
    if (draft.outboundFlight && draft.outboundFare) {
      selectOutbound(draft.outboundFlight, draft.outboundFare);
    }
    updateSearchCriteria({
      useLotuSociety: mode === 'YOUTH',
      selectedProgramCode: mode === 'YOUTH' ? 'LOTUSYOUTH' : null,
    });
    pushToast({
      type: 'info',
      title:
        mode === 'YOUTH'
          ? 'Đã chuyển sang giá LotusYouth (-10%)'
          : 'Đã chuyển sang giá Phổ thông tiêu chuẩn',
      description: 'Quý khách có thể thanh toán xuất vé ngay để kịp giờ bay.',
    });
    navigate(ROUTES.BOOKING_PAYMENT);
  };

  return (
    <BookingLayout currentStep={4} title="Xác nhận thông tin đặt chỗ">
      <div className="max-w-[960px] mx-auto space-y-6">
        {/* Thông tin hành trình */}
        <section className="rounded-[15px] bg-white border border-[#dbe6ea] shadow-[0_4px_16px_rgba(0,0,0,0.06)] p-6 space-y-4">
          <div className="text-[#005f6e] font-bold text-[18px] border-b border-slate-100 pb-3">
            Chi tiết Chuyến bay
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
          <div className="text-[#005f6e] font-bold text-[18px] border-b border-slate-100 pb-3">
            Danh sách Hành khách &amp; Dịch vụ đi kèm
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
          <div className="rounded-[12px] bg-[#fdf8e6] border border-[#ecd590] p-4 text-[13px] text-[#4a3b14]">
            <strong>Nhắc nhở quy định Người cao tuổi (Từ 60 tuổi):</strong> Hành khách cao tuổi trong đặt chỗ này cần làm thủ tục trực tiếp tại quầy sân bay kèm CCCD/VNeID.
          </div>
        )}

        {/* Khối giữ chỗ PNR tạm thời 12–24 giờ & 4 điều kiện kiểm soát */}
        {isV2HoldFlow && (
          <section className="rounded-[15px] bg-[#f8fbfc] border border-[#b8d7e0] p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#006885]">
                  Giữ chỗ song song với nhân viên kiểm duyệt
                </div>
                <h3 className="text-[17px] font-bold text-[#003240]">
                  Hồ sơ {holdProgName} đang chờ duyệt thủ công — giữ giá 24 giờ
                </h3>
                <p className="text-[12.5px] text-[#334155]">
                  Hệ thống giữ nguyên ghế &amp; giá ưu đãi nhưng <strong>khóa xuất vé ưu đãi cho tới khi duyệt đạt</strong> (ưu tiên xử lý trong 1–2 giờ).
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSimulateCloseFlight((v) => !v)}
                className="shrink-0 rounded-lg border border-[#b8d7e0] bg-white hover:border-[#006885] px-3 py-1.5 text-[11.5px] font-semibold text-[#005066]"
              >
                {simulateCloseFlight
                  ? 'Đang thử bay gấp (< 48h) — Đổi về ≥ 48h'
                  : 'Thử kịch bản bay gấp (< 48h)'}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[12px]">
              {[
                {
                  ok: hasValidContact,
                  text: '1. Tài khoản đã xác thực Email & SĐT (nhận thông báo duyệt)',
                },
                {
                  ok: withinHoldQuota,
                  text: `2. Tối đa 01 mã giữ chỗ chờ duyệt / hội viên (hiện có: ${activeHoldCount}/1)`,
                },
                {
                  ok: docPassedBasicCheck,
                  text: '3. Ảnh giấy tờ đã qua kiểm tra định dạng hợp lệ',
                },
                {
                  ok: isDepartureFarEnough,
                  text: `4. Khởi hành cách từ 48 giờ trở lên (${simulateCloseFlight ? 'Giả lập: 18 giờ' : `${Math.round(daysAhead)} ngày`})`,
                },
              ].map((chk) => (
                <div
                  key={chk.text}
                  className={`rounded-lg border px-3 py-2.5 font-medium ${
                    chk.ok
                      ? 'bg-white border-slate-200 text-[#1e293b]'
                      : 'bg-rose-50 border-rose-200 text-rose-900'
                  }`}
                >
                  <span
                    className={`font-bold mr-1.5 ${
                      chk.ok ? 'text-[#006885]' : 'text-rose-700'
                    }`}
                  >
                    {chk.ok ? '[Đạt]' : '[Chưa đạt]'}
                  </span>
                  <span>{chk.text}</span>
                </div>
              ))}
            </div>

            {!isDepartureFarEnough && (
              <div className="rounded-lg bg-[#fdf8e6] border border-[#ecd590] p-4 space-y-2.5 text-[12.5px] text-[#4a3b14]">
                <div className="font-bold">
                  Chuyến bay khởi hành dưới 48 giờ nên không mở giữ chỗ chờ duyệt tay
                </div>
                <p>Để kịp giờ bay, vui lòng chọn thanh toán ngay bằng một trong các phương án sau:</p>
                <div className="flex flex-wrap gap-2">
                  {eligibleYouthFallback && (
                    <button
                      type="button"
                      onClick={() => handleSwitchImmediateFare('YOUTH')}
                      className="rounded-lg bg-[#006885] hover:bg-[#005066] text-white px-4 py-2 text-xs font-bold"
                    >
                      Chuyển sang LotusYouth (-10%) &amp; Thanh toán ngay
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleSwitchImmediateFare('STANDARD')}
                    className="rounded-lg border border-slate-400 bg-white hover:bg-slate-50 text-slate-800 px-4 py-2 text-xs font-bold"
                  >
                    Chuyển sang Giá phổ thông &amp; Thanh toán ngay
                  </button>
                </div>
              </div>
            )}
          </section>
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
              Tôi đã đọc và đồng ý với <strong>Điều kiện giá vé</strong> và{' '}
              <strong>Điều lệ vận chuyển</strong> (tổng thanh toán:{' '}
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
            disabled={isV2HoldFlow && !canCreateHold}
            className="h-[46px] px-7 rounded-[8px] bg-[#005f6e] hover:bg-[#004550] disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-bold text-[13.5px] uppercase tracking-wide transition"
          >
            {isV2HoldFlow
              ? `GIỮ MÃ ĐẶT CHỖ ${holdProgName.toUpperCase()} (24 GIỜ) & CHỜ DUYỆT`
              : 'TIẾN HÀNH THANH TOÁN'}
          </button>
        </div>
      </div>
    </BookingLayout>
  );
};
