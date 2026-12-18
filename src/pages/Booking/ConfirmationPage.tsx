import React from 'react';
import { Award, CheckCircle2, Luggage, Plane, Printer, Ticket } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';
import { useBooking } from '../../contexts/BookingContext';
import { BookingLayout } from '../../layouts/BookingLayout';
import { formatDateVN } from '../../utils/dateUtils';
import { formatVND } from '../../utils/formatters';

export const ConfirmationPage: React.FC = () => {
  const { pnr } = useParams<{ pnr: string }>();
  const navigate = useNavigate();
  const { bookings } = useBooking();

  const booking = bookings.find((b) => b.pnrCode === pnr);

  if (!booking) {
    return (
      <BookingLayout title="Xác nhận đặt chỗ" subtitle="Không tìm thấy hồ sơ">
        <div className="max-w-2xl mx-auto rounded-[15px] bg-white border border-[#dbe6ea] p-10 text-center space-y-4">
          <h2 className="text-[20px] font-bold text-[#005f6e]">
            Không tìm thấy thông tin đặt chỗ
          </h2>
          <button
            type="button"
            onClick={() => navigate(ROUTES.HOME)}
            className="h-[44px] px-6 rounded-[8px] bg-[#005f6e] hover:bg-[#004550] text-white text-[14px] font-bold"
          >
            Về Trang chủ
          </button>
        </div>
      </BookingLayout>
    );
  }

  return (
    <BookingLayout
      title="Xác nhận đặt chỗ"
      subtitle={`Mã đặt chỗ (PNR): ${booking.pnrCode}`}
    >
      <div className="max-w-[960px] mx-auto space-y-6">
        {/* Banner xuất vé thành công */}
        <section className="rounded-[15px] bg-gradient-to-r from-[#004b57] to-[#006885] text-white p-6 sm:p-7 shadow-[0_6px_20px_rgba(0,0,0,0.12)] flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <CheckCircle2 className="h-10 w-10 text-[#e6b441] shrink-0" />
            <div>
              <div className="text-[11.5px] font-bold uppercase tracking-wider text-[#f7e1a0]">
                Xuất vé điện tử thành công (Mô phỏng)
              </div>
              <h2 className="text-[24px] sm:text-[28px] font-extrabold mt-0.5">
                Mã đặt chỗ (PNR):{' '}
                <span className="font-mono tracking-wider">{booking.pnrCode}</span>
              </h2>
              <p className="text-[12.5px] text-white/85 mt-1">
                Xác nhận hành trình đã được lưu vào Lịch sử đặt vé &amp; gửi giả lập tới{' '}
                <strong>{booking.contactInfo.email}</strong>.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-[8px] bg-white/15 hover:bg-white/25 px-4 py-2.5 text-[12.5px] font-bold text-white border border-white/30 transition"
          >
            <Printer className="h-4 w-4" />
            <span>In / Lưu vé PDF</span>
          </button>
        </section>

        {/* Chi tiết E-Ticket */}
        <section className="rounded-[15px] bg-white border border-[#dbe6ea] shadow-[0_4px_16px_rgba(0,0,0,0.06)] p-6 sm:p-7 space-y-6">
          {booking.appliedPrivilege.type !== 'NONE' && (
            <div className="rounded-[10px] bg-[#fdf6e2] border border-[#e6b441] p-4 flex flex-wrap items-center justify-between gap-3 text-[13px] text-[#6d4b06]">
              <div className="flex items-center gap-2 font-bold">
                <Award className="h-5 w-5 text-[#c3820b] shrink-0" />
                <span>Đã áp dụng đặc quyền: {booking.appliedPrivilege.label}</span>
              </div>
              {booking.appliedPrivilege.discountAmountVND > 0 && (
                <span className="font-extrabold text-emerald-700">
                  Tiết kiệm {formatVND(booking.appliedPrivilege.discountAmountVND)}
                </span>
              )}
            </div>
          )}

          {/* Chuyến bay */}
          <div className="space-y-3">
            <h3 className="text-[17px] font-bold text-[#005f6e] flex items-center gap-2">
              <Plane className="h-5 w-5 text-[#005f6e]" />
              <span>Thông tin Chuyến bay</span>
            </h3>

            <div className="rounded-[10px] bg-[#f2f7f9] border border-[#dbe6ea] p-4 text-[13px] space-y-1">
              <div className="flex flex-wrap justify-between gap-2 font-bold text-[14.5px] text-[#005f6e]">
                <span>
                  Chiều đi: {booking.outboundFlight.originCode} → {booking.outboundFlight.destinationCode} (
                  {booking.outboundFlight.flightNumber})
                </span>
                <span>{formatDateVN(booking.outboundFlight.departureDate)}</span>
              </div>
              <div className="text-[#555555]">
                {booking.outboundFlight.departureTime} → {booking.outboundFlight.arrivalTime} •{' '}
                {booking.outboundFare.fareFamilyName} ({booking.outboundFare.bookingClassRBD})
              </div>
            </div>

            {booking.inboundFlight && booking.inboundFare && (
              <div className="rounded-[10px] bg-[#f2f7f9] border border-[#dbe6ea] p-4 text-[13px] space-y-1">
                <div className="flex flex-wrap justify-between gap-2 font-bold text-[14.5px] text-[#005f6e]">
                  <span>
                    Chiều về: {booking.inboundFlight.originCode} → {booking.inboundFlight.destinationCode} (
                    {booking.inboundFlight.flightNumber})
                  </span>
                  <span>{formatDateVN(booking.inboundFlight.departureDate)}</span>
                </div>
                <div className="text-[#555555]">
                  {booking.inboundFlight.departureTime} → {booking.inboundFlight.arrivalTime} •{' '}
                  {booking.inboundFare.fareFamilyName} ({booking.inboundFare.bookingClassRBD})
                </div>
              </div>
            )}
          </div>

          {/* Hành khách & Số vé điện tử */}
          <div className="space-y-3">
            <h3 className="text-[17px] font-bold text-[#005f6e] flex items-center gap-2">
              <Ticket className="h-5 w-5 text-[#005f6e]" />
              <span>Hành khách &amp; Số Vé Điện Tử</span>
            </h3>
            <div className="space-y-2.5">
              {booking.passengers.map((p) => (
                <div
                  key={p.id}
                  className="rounded-[10px] border border-[#dbe6ea] bg-[#fbfdfe] p-4 text-[13px] flex flex-wrap items-center justify-between gap-3"
                >
                  <div>
                    <div className="font-bold text-[14.5px] text-[#292929]">
                      {p.lastName} {p.firstName}
                    </div>
                    <div className="text-[#555555] mt-0.5">
                      Số vé điện tử:{' '}
                      <strong className="font-mono text-[#005f6e]">{p.eTicketNumber}</strong>
                      {p.requiresCounterCheckIn && (
                        <span className="ml-2 rounded bg-amber-100 text-amber-900 px-2 py-0.5 text-[11px] font-bold">
                          Check-in tại quầy (60+)
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-5 text-[#292929]">
                    <span className="inline-flex items-center gap-1.5">
                      <Luggage className="h-4 w-4 text-[#005f6e]" />
                      <strong>{p.checkedBaggageTotalPieces} kiện</strong> ký gửi
                    </span>
                    <span>
                      Ghế: <strong>{p.selectedSeatOutbound || 'Tại quầy'}</strong>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Tổng thanh toán */}
          <div className="rounded-[10px] bg-[#f8fbfc] border border-[#dbe6ea] p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="text-[13px] text-[#555555]">
              Mã giao dịch: <strong className="font-mono text-[#292929]">{booking.payment.transactionRef}</strong> •
              Dặm cộng dự kiến:{' '}
              <strong className="text-[#005f6e]">+{booking.milesEarned.toLocaleString('vi-VN')} dặm</strong>
            </div>
            <div className="text-right">
              <div className="text-[12px] text-[#555555]">Tổng đã thanh toán</div>
              <div className="text-[22px] font-extrabold text-[#005f6e]">
                {formatVND(booking.pricing.grandTotalVND)}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate(ROUTES.HOME)}
              className="h-[44px] px-6 rounded-[8px] border border-slate-300 hover:bg-slate-50 text-[13.5px] font-bold text-[#292929] transition"
            >
              Về Trang chủ
            </button>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() =>
                  navigate(
                    `${ROUTES.MANAGE_BOOKING}?pnr=${booking.pnrCode}&lastName=${booking.passengers[0].lastName}`
                  )
                }
                className="h-[44px] px-6 rounded-[8px] border-2 border-[#005f6e] text-[#005f6e] hover:bg-[#f2f7f9] text-[13.5px] font-bold transition"
              >
                Quản lý / Đổi chuyến
              </button>
              <button
                type="button"
                onClick={() => navigate(ROUTES.ACCOUNT_BOOKINGS)}
                className="h-[44px] px-6 rounded-[8px] bg-[#005f6e] hover:bg-[#004550] text-white text-[13.5px] font-bold transition"
              >
                Xem Lịch sử đặt vé
              </button>
            </div>
          </div>
        </section>
      </div>
    </BookingLayout>
  );
};
