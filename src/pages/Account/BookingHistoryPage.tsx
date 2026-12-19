import React, { useState } from 'react';
import { CalendarClock, Plane, Ticket, XCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';
import { useAuth } from '../../contexts/AuthContext';
import { useBooking } from '../../contexts/BookingContext';
import { useDemoControl } from '../../contexts/DemoControlContext';
import { AccountLayout } from '../../layouts/AccountLayout';
import { Booking } from '../../types';
import { formatDateVN } from '../../utils/dateUtils';
import { formatVND } from '../../utils/formatters';
import { RebookModal } from '../Booking/ManageBookingPage';

export const BookingHistoryPage: React.FC = () => {
  const navigate = useNavigate();
  const { currentAccount } = useAuth();
  const { bookings, cancelBookingByPnr } = useBooking();
  const { pushToast } = useDemoControl();

  const [rebookTarget, setRebookTarget] = useState<Booking | null>(null);

  const myBookings = bookings.filter((b) => b.accountId === currentAccount?.id);

  return (
    <AccountLayout>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-extrabold text-vna-900">Lịch sử Đặt vé &amp; Quản lý Chuyến bay</h2>
            <p className="text-xs text-slate-500">
              Lưu trữ bền vững qua LocalStorage khi làm mới trang hoặc đăng xuất/đăng nhập lại.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate(ROUTES.BOOKING_FLIGHTS)}
            className="rounded-xl bg-vna-500 hover:bg-vna-600 px-4 py-2 text-xs font-bold text-white"
          >
            + Đặt vé mới
          </button>
        </div>

        {myBookings.length === 0 ? (
          <div className="rounded-2xl bg-white border border-slate-200 p-10 text-center space-y-3">
            <Ticket className="h-10 w-10 text-slate-300 mx-auto" />
            <div className="font-bold text-vna-900">Bạn chưa có đặt chỗ nào</div>
            <button
              type="button"
              onClick={() => navigate(ROUTES.BOOKING_FLIGHTS)}
              className="rounded-xl bg-gold-500 text-vna-950 px-5 py-2 text-xs font-extrabold"
            >
              Tìm chuyến bay ngay
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {myBookings.map((b) => (
              <div key={b.id} className="rounded-2xl bg-white border border-slate-200 p-5 vna-card-shadow space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2.5">
                    <Plane className="h-5 w-5 text-vna-600" />
                    <span className="font-extrabold text-base text-vna-900">
                      {b.outboundFlight.originCode} → {b.outboundFlight.destinationCode}
                    </span>
                    <span className="rounded-lg bg-vna-100 px-2.5 py-0.5 text-xs font-mono font-bold text-vna-800">
                      {b.pnrCode}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        b.status === 'CANCELLED' || b.status === 'HOLD_REJECTED'
                          ? 'bg-rose-100 text-rose-800'
                          : b.status === 'CHANGED' || b.status === 'HOLD_PENDING_VERIFY'
                            ? 'bg-amber-100 text-amber-800'
                            : b.status === 'HOLD_READY_TO_PAY'
                              ? 'bg-sky-100 text-sky-900'
                              : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {b.status === 'HOLD_PENDING_VERIFY'
                        ? 'GIỮ CHỖ CHỜ DUYỆT'
                        : b.status === 'HOLD_READY_TO_PAY'
                          ? 'ĐÃ DUYỆT - CHỜ TT'
                          : b.status === 'HOLD_REJECTED'
                            ? 'CẦN XỬ LÝ HỒ SƠ'
                            : b.status}
                    </span>
                    <span className="text-base font-extrabold text-vna-700">
                      {formatVND(b.pricing.grandTotalVND)}
                    </span>
                  </div>
                </div>

                <div className="text-xs text-slate-600 flex flex-wrap justify-between gap-2">
                  <div>
                    Ngày bay: <strong>{formatDateVN(b.outboundFlight.departureDate)}</strong> ({b.outboundFlight.flightNumber}) •{' '}
                    <strong>{b.outboundFare.fareFamilyName}</strong>
                  </div>
                  <div className="text-emerald-700 font-semibold">{b.appliedPrivilege.label}</div>
                </div>

                <div className="flex flex-wrap gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => navigate(`/booking/confirmation/${b.pnrCode}`)}
                    className="rounded-xl border border-slate-300 hover:bg-slate-50 px-3.5 py-1.5 text-xs font-bold text-slate-700"
                  >
                    Xem Vé điện tử
                  </button>
                  {b.status !== 'CANCELLED' && (
                    <>
                      <button
                        type="button"
                        onClick={() => setRebookTarget(b)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-vna-50 border border-vna-300 hover:bg-vna-100 px-3.5 py-1.5 text-xs font-bold text-vna-800"
                      >
                        <CalendarClock className="h-3.5 w-3.5" />
                        <span>
                          Đổi ngày bay{' '}
                          {b.appliedPrivilege.freeFirstChangeEligible && !b.appliedPrivilege.firstChangeUsed
                            ? '(0 ₫ lần đầu)'
                            : ''}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          cancelBookingByPnr(b.pnrCode);
                          pushToast({ type: 'info', title: `Đã hủy đặt chỗ ${b.pnrCode}` });
                        }}
                        className="inline-flex items-center gap-1 rounded-xl border border-rose-200 hover:bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        <span>Hủy vé</span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {rebookTarget && (
        <RebookModal booking={rebookTarget} onClose={() => setRebookTarget(null)} />
      )}
    </AccountLayout>
  );
};
