import React, { useState } from 'react';
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Luggage,
  Plane,
  Search,
  X,
  XCircle,
} from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { useBooking } from '../../contexts/BookingContext';
import { useDemoControl } from '../../contexts/DemoControlContext';
import { MainLayout } from '../../layouts/MainLayout';
import { TopUtilityOverlay } from '../../components/layout/TopUtilityOverlay';
import { generateFlightsForRoute } from '../../services/flightGenerator';
import { Booking } from '../../types';
import { addDays, formatDateVN } from '../../utils/dateUtils';
import { formatVND } from '../../utils/formatters';

export const RebookModal: React.FC<{
  booking: Booking;
  onClose: () => void;
}> = ({ booking, onClose }) => {
  const { changeBookingFlightDate } = useBooking();
  const { pushToast } = useDemoControl();

  const [newDate, setNewDate] = useState(() => addDays(booking.outboundFlight.departureDate, 2));
  const candidateFlights = generateFlightsForRoute(
    booking.outboundFlight.originCode,
    booking.outboundFlight.destinationCode,
    newDate
  );

  const canUseFreeFirstChange =
    booking.appliedPrivilege.freeFirstChangeEligible && !booking.appliedPrivilege.firstChangeUsed;

  const standardChangeFee = Math.max(0, booking.outboundFare.changeFeeVND);

  const handleConfirmChange = (flightId: string) => {
    const targetFlight = candidateFlights.find((f) => f.id === flightId);
    if (!targetFlight) return;
    const matchingFare =
      targetFlight.fares.find((f) => f.fareFamilyCode === booking.outboundFare.fareFamilyCode) ||
      targetFlight.fares[2];

    const res = changeBookingFlightDate(booking.pnrCode, targetFlight, matchingFare);
    if (res.ok) {
      pushToast({
        type: 'success',
        title: `Đã đổi chuyến bay cho mã ${booking.pnrCode}`,
        description: res.usedFreeFirstChange
          ? 'Áp dụng thành công đặc quyền LotuStudents: Phí đổi vé lần 1 = 0 ₫!'
          : `Phí đổi vé: ${formatVND(res.changeFeePaid)}`,
      });
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div
        className="w-full max-w-xl rounded-3xl bg-white shadow-2xl border border-slate-200 overflow-hidden max-h-[85vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-vna-700 text-white px-5 py-4 flex items-center justify-between">
          <div>
            <div className="text-[11px] font-bold text-gold-300 uppercase">Đổi ngày / Chuyến bay</div>
            <h3 className="text-base font-extrabold">Mã đặt chỗ: {booking.pnrCode}</h3>
          </div>
          <button type="button" onClick={onClose} className="p-1 rounded-lg hover:bg-white/10">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto flex-1">
          {canUseFreeFirstChange ? (
            <div className="rounded-xl bg-emerald-50 border border-emerald-300 p-3.5 text-xs text-emerald-950">
              <strong>Đặc quyền LotuStudents:</strong> Bạn được{' '}
              <strong>MIỄN PHÍ ĐỔI VÉ LẦN ĐẦU (Phí đổi = 0 ₫)</strong>! Chỉ thanh toán chênh lệch giá vé nếu chuyến mới cao hơn.
            </div>
          ) : (
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 text-xs text-amber-950">
              {booking.appliedPrivilege.firstChangeUsed
                ? 'Bạn đã sử dụng lượt đổi vé miễn phí lần đầu trước đó. Lần đổi này áp dụng phí đổi chuẩn: '
                : 'Phí đổi vé theo điều kiện hạng vé: '}
              <strong>
                {booking.outboundFare.changeFeeVND < 0
                  ? 'Hạng vé Siêu tiết kiệm không hỗ trợ đổi'
                  : formatVND(standardChangeFee)}
              </strong>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Chọn ngày bay mới</label>
            <input
              type="date"
              value={newDate}
              min={addDays(new Date(), 1)}
              onChange={(e) => setNewDate(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>

          {booking.outboundFare.changeFeeVND < 0 && !canUseFreeFirstChange ? (
            <div className="text-xs text-rose-700 font-semibold">
              Hạng vé này không hỗ trợ đổi chuyến.
            </div>
          ) : (
            <div className="space-y-2">
              {candidateFlights.slice(0, 4).map((f) => {
                const sameFare =
                  f.fares.find((x) => x.fareFamilyCode === booking.outboundFare.fareFamilyCode) ||
                  f.fares[2];
                const diff = Math.max(0, sameFare.basePriceVND - booking.outboundFare.basePriceVND);
                const fee = canUseFreeFirstChange ? 0 : standardChangeFee;

                return (
                  <div
                    key={f.id}
                    className="rounded-xl border border-slate-200 p-3 flex items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <div className="font-bold text-vna-900">
                        {f.flightNumber} • {f.departureTime} → {f.arrivalTime}
                      </div>
                      <div className="text-slate-500 mt-0.5">
                        Phí đổi: <strong className="text-emerald-700">{formatVND(fee)}</strong> • Chênh lệch vé:{' '}
                        <strong>{formatVND(diff)}</strong>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleConfirmChange(f.id)}
                      className="rounded-xl bg-vna-500 hover:bg-vna-600 px-3.5 py-2 font-bold text-white shrink-0"
                    >
                      Chọn đổi
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export const ManageBookingPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { findBookingByPnrAndLastName, cancelBookingByPnr, bookings } = useBooking();
  const { pushToast } = useDemoControl();

  const [pnr, setPnr] = useState(searchParams.get('pnr') || 'VN8K2P');
  const [lastName, setLastName] = useState(searchParams.get('lastName') || 'NGUYEN');
  const [searchedPnr, setSearchedPnr] = useState<string | null>(searchParams.get('pnr'));
  const [rebookTarget, setRebookTarget] = useState<Booking | null>(null);

  const activeBooking = searchedPnr
    ? bookings.find((b) => b.pnrCode === searchedPnr) || null
    : null;

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const found = findBookingByPnrAndLastName(pnr, lastName);
    if (!found) {
      setSearchedPnr(null);
      pushToast({
        type: 'error',
        title: 'Không tìm thấy đặt chỗ',
        description: 'Thử các mã mẫu: VN8K2P (NGUYEN), VN4FPT (LE), VN60SR (PHAM).',
      });
      return;
    }
    setSearchedPnr(found.pnrCode);
  };

  return (
    <MainLayout>
      <TopUtilityOverlay variant="inline" />
      <div className="bg-vna-800 text-white py-10 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-2xl sm:text-3xl font-extrabold">Quản lý Đặt chỗ &amp; Đổi vé</h1>
          <p className="text-xs sm:text-sm text-vna-100 mt-1">
            Tra cứu đặt chỗ bằng mã PNR, kiểm tra điều kiện vé hoặc thực hiện đổi chuyến bay miễn phí lần đầu (LotuStudents).
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <form
          onSubmit={handleLookup}
          className="rounded-2xl bg-white border border-slate-200 p-5 vna-card-shadow grid grid-cols-1 sm:grid-cols-3 gap-3"
        >
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Mã đặt chỗ (PNR)</label>
            <input
              type="text"
              value={pnr}
              onChange={(e) => setPnr(e.target.value.toUpperCase())}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-mono uppercase"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Họ hành khách</label>
            <input
              type="text"
              value={lastName}
              onChange={(e) => setLastName(e.target.value.toUpperCase())}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm uppercase"
            />
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-vna-500 hover:bg-vna-600 py-2.5 text-sm font-bold text-white"
            >
              <Search className="h-4 w-4" />
              <span>Tìm đặt chỗ</span>
            </button>
          </div>
        </form>

        {activeBooking && (
          <div className="rounded-3xl bg-white border border-slate-200 p-6 vna-card-shadow space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <div className="text-xs text-slate-500">Mã đặt chỗ</div>
                <div className="text-2xl font-mono font-extrabold text-vna-800">{activeBooking.pnrCode}</div>
              </div>
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  activeBooking.status === 'CANCELLED' || activeBooking.status === 'HOLD_REJECTED'
                    ? 'bg-rose-100 text-rose-800'
                    : activeBooking.status === 'CHANGED' || activeBooking.status === 'HOLD_PENDING_VERIFY'
                      ? 'bg-amber-100 text-amber-800'
                      : activeBooking.status === 'HOLD_READY_TO_PAY'
                        ? 'bg-sky-100 text-sky-900'
                        : 'bg-emerald-100 text-emerald-800'
                }`}
              >
                {activeBooking.status === 'HOLD_PENDING_VERIFY'
                  ? 'Giữ chỗ chờ xác minh'
                  : activeBooking.status === 'HOLD_READY_TO_PAY'
                    ? 'Đã duyệt — Chờ thanh toán'
                    : activeBooking.status === 'HOLD_REJECTED'
                      ? 'Cần bổ sung hồ sơ'
                      : activeBooking.status === 'CONFIRMED'
                        ? 'Đã xác nhận'
                        : activeBooking.status === 'CHANGED'
                          ? 'Đã thay đổi'
                          : activeBooking.status === 'CANCELLED'
                            ? 'Đã hủy'
                            : activeBooking.status}
              </span>
            </div>

            <div className="rounded-2xl bg-vna-50/70 p-4 text-xs space-y-1">
              <div className="flex items-center gap-2 font-bold text-sm text-vna-900">
                <Plane className="h-4 w-4 text-vna-600" />
                <span>
                  {activeBooking.outboundFlight.flightNumber}: {activeBooking.outboundFlight.originCode} →{' '}
                  {activeBooking.outboundFlight.destinationCode}
                </span>
                <span className="ml-auto">{formatDateVN(activeBooking.outboundFlight.departureDate)}</span>
              </div>
              <div className="text-slate-600">
                {activeBooking.outboundFlight.departureTime} → {activeBooking.outboundFlight.arrivalTime} •{' '}
                {activeBooking.outboundFare.fareFamilyName} • Đặc quyền:{' '}
                <strong>{activeBooking.appliedPrivilege.label}</strong>
              </div>
            </div>

            <div className="space-y-2">
              {activeBooking.passengers.map((p) => (
                <div key={p.id} className="rounded-xl border border-slate-200 p-3 text-xs flex justify-between">
                  <div>
                    <strong>{p.lastName} {p.firstName}</strong> • Số vé: <span className="font-mono">{p.eTicketNumber}</span>
                  </div>
                  <div className="inline-flex items-center gap-1 text-vna-700 font-semibold">
                    <Luggage className="h-3.5 w-3.5" /> {p.checkedBaggageTotalPieces} kiện
                  </div>
                </div>
              ))}
            </div>

            {activeBooking.passengers.some((p) => p.requiresCounterCheckIn) && (
              <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 flex items-center gap-2 text-xs text-amber-900">
                <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />
                <span>Đặt chỗ có hành khách Người cao tuổi (60+): Bắt buộc làm thủ tục tại quầy sân bay.</span>
              </div>
            )}

            {activeBooking.changeHistory && activeBooking.changeHistory.length > 0 && (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-900 space-y-1">
                <div className="font-bold flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  <span>Lịch sử đổi chuyến bay:</span>
                </div>
                {activeBooking.changeHistory.map((ch, idx) => (
                  <div key={idx}>
                    Đổi từ {formatDateVN(ch.oldDate)} → {formatDateVN(ch.newDate)} • Phí đổi:{' '}
                    <strong>{formatVND(ch.changeFeeVND)}</strong>
                    {ch.usedFreeFirstChange && ' (Đã dùng quyền miễn phí lần 1)'}
                  </div>
                ))}
              </div>
            )}

            {activeBooking.status !== 'CANCELLED' && (
              <div className="flex flex-wrap gap-3 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setRebookTarget(activeBooking)}
                  className="inline-flex items-center gap-2 rounded-xl bg-vna-500 hover:bg-vna-600 px-5 py-2.5 text-xs font-bold text-white"
                >
                  <CalendarClock className="h-4 w-4" />
                  <span>
                    Đổi ngày bay{' '}
                    {activeBooking.appliedPrivilege.freeFirstChangeEligible &&
                    !activeBooking.appliedPrivilege.firstChangeUsed
                      ? '(Miễn phí lần 1!)'
                      : ''}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    cancelBookingByPnr(activeBooking.pnrCode);
                    pushToast({ type: 'info', title: `Đã hủy đặt chỗ ${activeBooking.pnrCode}` });
                  }}
                  className="inline-flex items-center gap-2 rounded-xl border border-rose-300 text-rose-700 hover:bg-rose-50 px-4 py-2.5 text-xs font-bold"
                >
                  <XCircle className="h-4 w-4" />
                  <span>Hủy đặt chỗ</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {rebookTarget && (
        <RebookModal booking={rebookTarget} onClose={() => setRebookTarget(null)} />
      )}
    </MainLayout>
  );
};
