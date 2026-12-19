import React, { useState } from 'react';
import { Printer } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { LOTUS_PROGRAMS } from '../../constants/lotusPrograms';
import { ROUTES } from '../../constants/routes';
import { useBooking } from '../../contexts/BookingContext';
import { useDemoControl } from '../../contexts/DemoControlContext';
import { BookingLayout } from '../../layouts/BookingLayout';
import { PaymentMethod } from '../../types';
import { calculateAgeAtDate, formatDateVN } from '../../utils/dateUtils';
import { formatVND } from '../../utils/formatters';

export const ConfirmationPage: React.FC = () => {
  const { pnr } = useParams<{ pnr: string }>();
  const navigate = useNavigate();
  const {
    bookings,
    reviewHeldBookingByStaff,
    resubmitHeldBookingDocument,
    settleHeldBookingPayment,
  } = useBooking();
  const { pushToast, dsmLayout } = useDemoControl();

  const [payMethod, setPayMethod] = useState<PaymentMethod>('DIRECT_EWALLET_PROMO');
  const [resubmitInfo, setResubmitInfo] = useState('');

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

  const isHoldPending = booking.status === 'HOLD_PENDING_VERIFY';
  const isHoldReady = booking.status === 'HOLD_READY_TO_PAY';
  const isHoldRejected = booking.status === 'HOLD_REJECTED';
  const holdProgramCode: 'LOTUSTUDENTS' | 'LOTUSYOUTH' =
    booking.appliedPrivilege.programCode === 'LOTUSYOUTH' ? 'LOTUSYOUTH' : 'LOTUSTUDENTS';
  const holdProgramName = LOTUS_PROGRAMS[holdProgramCode].name;
  const isHoldStudent = holdProgramCode === 'LOTUSTUDENTS';

  const paxAge = booking.passengers[0]?.dateOfBirth
    ? calculateAgeAtDate(booking.passengers[0].dateOfBirth, booking.outboundFlight.departureDate)
    : 20;
  const eligibleYouth = paxAge >= 12 && paxAge <= 25 && isHoldStudent;
  const canResubmit = (booking.holdResubmitCount || 0) < 1;

  const youthDiscount = Math.round((booking.pricing.baseFareTotalVND * 0.1) / 1000) * 1000;
  const youthTotal =
    booking.pricing.baseFareTotalVND -
    youthDiscount +
    booking.pricing.taxesAndFeesTotalVND +
    booking.pricing.ancillariesTotalVND;
  const standardTotal =
    booking.pricing.baseFareTotalVND +
    booking.pricing.taxesAndFeesTotalVND +
    booking.pricing.ancillariesTotalVND;

  return (
    <BookingLayout
      title={
        isHoldPending
          ? 'Đã giữ chỗ tạm thời (24 giờ)'
          : isHoldReady
            ? 'Đã duyệt đạt — Chờ thanh toán'
            : isHoldRejected
              ? 'Cần bổ sung hồ sơ / Đổi loại giá'
              : 'Xác nhận đặt chỗ'
      }
      subtitle={`Mã đặt chỗ (PNR): ${booking.pnrCode}`}
    >
      <div className="max-w-[960px] mx-auto space-y-6">
        {/* Khối trạng thái phẳng chuẩn VNA */}
        {isHoldPending ? (
          <section className="rounded-[15px] bg-white border border-[#dbe6ea] overflow-hidden shadow-[0_4px_16px_rgba(0,0,0,0.06)]">
            <div className="bg-[#005f6e] text-white px-6 py-4 flex flex-wrap items-center justify-between gap-2">
              <div className="text-[12px] font-bold uppercase tracking-wider">
                Giữ ghế 24 giờ ({holdProgramName}) • Khóa xuất vé ưu đãi tới khi duyệt đạt
              </div>
              {booking.holdExpiresAt && (
                <div className="text-[12px] text-white/90">
                  Hạn giữ chỗ: <strong>{formatDateVN(booking.holdExpiresAt)}</strong>
                </div>
              )}
            </div>

            <div className="p-6 space-y-5">
              <div className="space-y-1">
                <h2 className="text-[24px] font-extrabold text-[#003240]">
                  Mã giữ chỗ (PNR):{' '}
                  <span className="font-mono tracking-wider text-[#005f6e]">{booking.pnrCode}</span>
                </h2>
                <p className="text-[13px] text-[#475569]">
                  Hồ sơ đã được đẩy lên đầu hàng đợi <strong>ưu tiên duyệt 1–2 giờ</strong>. Ghế và giá đang được giữ nguyên — chưa thu tiền và chưa xuất vé điện tử.
                </p>
              </div>

              <div className="rounded-[10px] bg-[#f8fbfc] border border-[#dbe6ea] p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="text-[12.5px] text-[#334155]">
                  <div className="font-bold text-[#003240]">
                    Thao tác kiểm duyệt (hàng đợi ưu tiên 1–2 giờ)
                  </div>
                  <p className="mt-0.5">
                    Chọn kết quả duyệt tại đây hoặc trong tab <strong>Duyệt hồ sơ</strong> của mục Tùy chỉnh:
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      reviewHeldBookingByStaff(booking.pnrCode, 'APPROVE');
                      pushToast({
                        type: 'success',
                        title: `Đã duyệt đạt hồ sơ ${holdProgramName} cho mã ${booking.pnrCode}`,
                        description: 'Đã mở khóa thanh toán và gửi thông báo vào Chuông góc trên phải.',
                      });
                    }}
                    className="rounded-lg bg-[#006885] hover:bg-[#005066] text-white px-4 py-2 text-xs font-bold transition"
                  >
                    Duyệt đạt (Mở thanh toán)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      reviewHeldBookingByStaff(
                        booking.pnrCode,
                        'REJECT',
                        isHoldStudent
                          ? 'Giấy tờ chưa thể hiện thời gian khóa học chính quy ≥ 3 tháng.'
                          : 'Ảnh giấy tờ chưa rõ số định danh hoặc ngày sinh.'
                      );
                      pushToast({
                        type: 'warning',
                        title: `Đã từ chối hồ sơ cho mã ${booking.pnrCode}`,
                        description: 'Ghế vẫn đang được giữ — Quý khách có thể nộp lại 01 lần hoặc đổi loại giá.',
                      });
                    }}
                    className="rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 px-4 py-2 text-xs font-semibold transition"
                  >
                    Từ chối (Thử cứu đơn)
                  </button>
                </div>
              </div>
            </div>
          </section>
        ) : isHoldReady ? (
          <section className="rounded-[15px] bg-white border border-[#dbe6ea] overflow-hidden shadow-[0_4px_16px_rgba(0,0,0,0.06)]">
            <div className="bg-[#005f6e] text-white px-6 py-4 text-[12px] font-bold uppercase tracking-wider">
              Hồ sơ {holdProgramName} đã duyệt đạt • Đã mở khóa thanh toán
            </div>
            <div className="p-6 space-y-4">
              <div>
                <h2 className="text-[24px] font-extrabold text-[#003240]">
                  Thanh toán mã giữ chỗ:{' '}
                  <span className="font-mono text-[#005f6e]">{booking.pnrCode}</span>
                </h2>
                <p className="text-[13px] text-[#475569] mt-1">
                  Ưu đãi <strong>{booking.appliedPrivilege.label}</strong> đã sẵn sàng. Chọn phương thức bên dưới để xuất vé điện tử ngay.
                </p>
              </div>

              <div className="rounded-[10px] bg-[#f8fbfc] border border-[#dbe6ea] p-4 flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap gap-2 text-xs font-semibold">
                  {[
                    { id: 'DIRECT_EWALLET_PROMO' as const, label: 'Ví điện tử / Ngân hàng số' },
                    { id: 'BANK_QR_SIMULATED' as const, label: 'Chuyển khoản VietQR' },
                    { id: 'DEMO_CARD' as const, label: 'Thẻ thanh toán' },
                  ].map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setPayMethod(m.id)}
                      className={`rounded-lg border px-3 py-2 transition ${
                        payMethod === m.id
                          ? 'bg-[#f2f7f9] border-[#006885] text-[#005066] ring-1 ring-[#006885]'
                          : 'bg-white border-slate-300 hover:border-[#006885]'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const res = settleHeldBookingPayment(booking.pnrCode, payMethod, 'KEEP_STUDENT');
                    if (res) {
                      pushToast({
                        type: 'success',
                        title: `Xuất vé thành công cho mã ${res.pnrCode}!`,
                        description: `Đã áp dụng ưu đãi ${holdProgramName}${
                          isHoldStudent ? ' (-10% và tặng 01 kiện 23kg).' : '.'
                        }`,
                      });
                    }
                  }}
                  className="rounded-lg bg-[#006885] hover:bg-[#005066] text-white px-6 py-2.5 text-sm font-bold transition"
                >
                  Thanh toán {formatVND(booking.pricing.grandTotalVND)}
                </button>
              </div>
            </div>
          </section>
        ) : isHoldRejected ? (
          <section className="rounded-[15px] bg-white border border-[#dbe6ea] overflow-hidden shadow-[0_4px_16px_rgba(0,0,0,0.06)]">
            <div className="bg-[#005f6e] text-white px-6 py-4 text-[12px] font-bold uppercase tracking-wider">
              Xử lý lại ngay trên mã giữ chỗ {booking.pnrCode} • Ghế vẫn được giữ
            </div>
            <div className="p-6 space-y-5">
              <div>
                <h2 className="text-[20px] font-bold text-[#003240]">
                  Hồ sơ {holdProgramName} chưa đạt yêu cầu
                </h2>
                <p className="text-[13px] text-[#475569] mt-1">
                  Lý do: <strong className="text-[#1e293b]">{booking.holdRejectionReason}</strong>
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Lựa chọn 1: Nộp bổ sung lại giấy tờ (tối đa 1 lần) */}
                <div className="rounded-xl bg-[#f8fbfc] border border-[#dbe6ea] p-4 space-y-3">
                  <div className="text-sm font-bold text-[#005f6e]">
                    Lựa chọn 1: Tải bổ sung giấy tờ hợp lệ
                  </div>
                  <p className="text-xs text-slate-600">
                    Mỗi mã giữ chỗ được bổ sung tối đa <strong>01 lần</strong> trong thời hạn giữ ghế để duyệt lại ưu tiên.
                  </p>
                  <input
                    type="text"
                    value={resubmitInfo}
                    onChange={(e) => setResubmitInfo(e.target.value)}
                    disabled={!canResubmit}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                    placeholder={
                      isHoldStudent
                        ? 'Tên trường / cơ sở đào tạo (VD: ĐH Bách khoa Hà Nội)'
                        : 'Số CCCD / Hộ chiếu bổ sung'
                    }
                  />
                  <button
                    type="button"
                    disabled={!canResubmit}
                    onClick={() => {
                      const info =
                        resubmitInfo.trim() ||
                        (isHoldStudent ? 'TRƯỜNG ĐẠI HỌC BÁCH KHOA HÀ NỘI' : '001204018692');
                      const res = resubmitHeldBookingDocument(
                        booking.pnrCode,
                        isHoldStudent ? 'the_sinh_vien_bo_sung_ro_net.jpg' : 'cccd_bo_sung_ro_net.jpg',
                        info
                      );
                      if (res.ok) {
                        pushToast({
                          type: 'success',
                          title: 'Đã gửi bổ sung giấy tờ (1/1)',
                          description: 'Mã đặt chỗ quay lại hàng đợi ưu tiên duyệt 1–2 giờ.',
                        });
                      } else {
                        pushToast({ type: 'error', title: res.error || 'Không thể nộp lại' });
                      }
                    }}
                    className="w-full rounded-lg bg-[#006885] hover:bg-[#005066] disabled:bg-slate-300 text-white py-2 text-xs font-bold"
                  >
                    {canResubmit
                      ? 'Gửi bổ sung giấy tờ rõ nét (Còn 1 lượt)'
                      : 'Đã hết 01 lượt gửi bổ sung'}
                  </button>
                </div>

                {/* Lựa chọn 2: Chuyển cùng mã giữ chỗ sang loại giá khả dụng */}
                <div className="rounded-xl bg-[#f8fbfc] border border-[#dbe6ea] p-4 space-y-3">
                  <div className="text-sm font-bold text-[#005f6e]">
                    Lựa chọn 2: Chuyển loại giá &amp; Xuất vé ngay
                  </div>
                  <p className="text-xs text-slate-600">
                    Giữ nguyên chuyến bay và ghế của mã <strong>{booking.pnrCode}</strong> mà không cần tìm lại:
                  </p>
                  <div className="space-y-2">
                    {eligibleYouth && (
                      <button
                        type="button"
                        onClick={() => {
                          const res = settleHeldBookingPayment(
                            booking.pnrCode,
                            payMethod,
                            'SWITCH_YOUTH'
                          );
                          if (res) {
                            pushToast({
                              type: 'success',
                              title: `Đã chuyển ${res.pnrCode} sang LotusYouth (-10%) & xuất vé!`,
                            });
                          }
                        }}
                        className="w-full rounded-lg bg-[#dba410] hover:bg-[#c3820b] text-[#003240] py-2 text-xs font-bold"
                      >
                        Chuyển sang LotusYouth (-10%) • {formatVND(youthTotal)}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        const res = settleHeldBookingPayment(
                          booking.pnrCode,
                          payMethod,
                          'SWITCH_STANDARD'
                        );
                        if (res) {
                          pushToast({
                            type: 'success',
                            title: `Đã chuyển ${res.pnrCode} sang Giá phổ thông & xuất vé!`,
                          });
                        }
                      }}
                      className="w-full rounded-lg border border-slate-400 bg-white hover:bg-slate-50 text-slate-800 py-2 text-xs font-bold"
                    >
                      Chuyển sang Giá phổ thông • {formatVND(standardTotal)}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>
        ) : (
          <section className="rounded-[15px] bg-white border border-[#dbe6ea] overflow-hidden shadow-[0_4px_16px_rgba(0,0,0,0.06)]">
            <div className="bg-[#005f6e] text-white px-6 py-4 flex flex-wrap items-center justify-between gap-3">
              <div className="text-[12px] font-bold uppercase tracking-wider">
                Xuất vé điện tử thành công
              </div>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-[8px] bg-white/15 hover:bg-white/25 px-3.5 py-1.5 text-[12px] font-semibold text-white border border-white/30 transition"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>In / Lưu vé PDF</span>
              </button>
            </div>
            <div className="p-6 space-y-1">
              <h2 className="text-[24px] sm:text-[26px] font-extrabold text-[#003240]">
                Mã đặt chỗ (PNR):{' '}
                <span className="font-mono tracking-wider text-[#005f6e]">{booking.pnrCode}</span>
              </h2>
              <p className="text-[13px] text-[#475569]">
                Xác nhận hành trình đã được lưu vào Lịch sử đặt vé và gửi tới{' '}
                <strong className="text-[#1e293b]">{booking.contactInfo.email}</strong>.
              </p>
            </div>
          </section>
        )}

        {/* Chi tiết E-Ticket */}
        <section className="rounded-[15px] bg-white border border-[#dbe6ea] shadow-[0_4px_16px_rgba(0,0,0,0.06)] p-6 sm:p-7 space-y-6">
          {booking.appliedPrivilege.type !== 'NONE' && (
            <div className="rounded-[10px] bg-[#f8fbfc] border border-[#b8d7e0] p-4 flex flex-wrap items-center justify-between gap-3 text-[13px] text-[#003240]">
              <div className="font-bold">
                Đã áp dụng ưu đãi: {booking.appliedPrivilege.label}
              </div>
              {booking.appliedPrivilege.discountAmountVND > 0 && (
                <span className="font-bold text-[#006885]">
                  Tiết kiệm {formatVND(booking.appliedPrivilege.discountAmountVND)}
                </span>
              )}
            </div>
          )}

          {dsmLayout.activePreset !== 'VNA_CURRENT' &&
            booking.status === 'CONFIRMED' &&
            booking.appliedPrivilege.type === 'LOTUSOCIETY' && (
              <div className="rounded-[10px] bg-[#f8fbfc] border border-[#dbe6ea] p-4 flex flex-wrap items-center justify-between gap-3 text-[12.5px] text-[#003240]">
                <div className="space-y-0.5">
                  <div className="font-bold text-[#005066]">
                    Mã ưu đãi mua lại giảm 20% sau chuyến bay
                  </div>
                  <p className="text-[#475569]">
                    Sau khi hoàn thành chặng bay đủ điều kiện, mã gắn với số thẻ Bông Sen Vàng sẽ kích hoạt cho lần đặt trực tiếp tiếp theo.
                  </p>
                </div>
                <span className="rounded-lg bg-white border border-[#b8d7e0] px-3 py-1.5 font-mono font-bold text-[#005f6e] shrink-0">
                  LOTUS20-{booking.pnrCode}
                </span>
              </div>
            )}

          {/* Chuyến bay */}
          <div className="space-y-3">
            <h3 className="text-[17px] font-bold text-[#005f6e]">Thông tin Chuyến bay</h3>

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
            <h3 className="text-[17px] font-bold text-[#005f6e]">
              Hành khách &amp; Số Vé Điện Tử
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
                        <span className="ml-2 rounded bg-[#fdf8e6] border border-[#ecd590] text-[#7c5400] px-2 py-0.5 text-[11px] font-semibold">
                          Check-in tại quầy (60+)
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-5 text-[#292929]">
                    <span>
                      Ký gửi: <strong>{p.checkedBaggageTotalPieces} kiện</strong>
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
              Mã giao dịch:{' '}
              <strong className="font-mono text-[#292929]">{booking.payment.transactionRef}</strong> •
              Dặm cộng dự kiến:{' '}
              <strong className="text-[#005f6e]">
                +{booking.milesEarned.toLocaleString('vi-VN')} dặm
              </strong>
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
