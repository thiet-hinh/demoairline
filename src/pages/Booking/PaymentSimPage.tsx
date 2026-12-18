import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  CreditCard,
  Loader2,
  QrCode,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';
import { useBooking } from '../../contexts/BookingContext';
import { useDemoControl } from '../../contexts/DemoControlContext';
import { BookingLayout } from '../../layouts/BookingLayout';
import { PaymentMethod } from '../../types';
import { formatVND } from '../../utils/formatters';

export const PaymentSimPage: React.FC = () => {
  const navigate = useNavigate();
  const { computeDraftTotals, completeBookingPayment } = useBooking();
  const { pushToast } = useDemoControl();

  const totals = computeDraftTotals();
  const [method, setMethod] = useState<PaymentMethod>('BANK_QR_SIMULATED');
  const [processing, setProcessing] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(900);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  const handleSimulateOutcome = (outcome: 'SUCCESS' | 'FAILED' | 'CANCELLED') => {
    setPaymentError(null);

    if (outcome === 'CANCELLED') {
      pushToast({
        type: 'info',
        title: 'Đã hủy phiên thanh toán',
        description: 'Thông tin đặt chỗ của bạn vẫn được giữ nguyên để xem lại.',
      });
      navigate(ROUTES.BOOKING_REVIEW);
      return;
    }

    setProcessing(true);
    window.setTimeout(() => {
      setProcessing(false);
      if (outcome === 'FAILED') {
        setPaymentError(
          'Giao dịch thanh toán mô phỏng không thành công (Mã lỗi giả lập: SIM-ERR-402). Thông tin chuyến bay và hành khách của bạn vẫn được bảo lưu — bạn có thể bấm thử lại ngay.'
        );
        return;
      }

      const booking = completeBookingPayment(method);
      if (!booking) {
        setPaymentError('Không thể hoàn tất đặt chỗ do thiếu dữ liệu nháp.');
        return;
      }
      pushToast({
        type: 'success',
        title: `Đặt vé thành công! Mã PNR: ${booking.pnrCode}`,
      });
      navigate(`/booking/confirmation/${booking.pnrCode}`);
    }, 1000);
  };

  return (
    <BookingLayout currentStep={5} title="Thanh toán">
      <div className="max-w-[960px] mx-auto space-y-6">
        {/* Cảnh báo môi trường mô phỏng an toàn tuyệt đối */}
        <div className="rounded-[12px] bg-[#003c4d] text-white p-4 flex items-start gap-3 text-[13px]">
          <ShieldAlert className="h-5 w-5 text-[#e6b441] shrink-0 mt-0.5" />
          <div>
            <div className="font-bold text-[#f7e1a0] uppercase tracking-wide text-[12px]">
              Môi trường Thanh toán Giả lập — Không thu thập dữ liệu tài chính thật
            </div>
            <p className="text-white/90 mt-1">
              Không yêu cầu nhập số thẻ ngân hàng, mã CVV hay OTP thật. Chọn phương thức và bấm một trong 3 kịch bản bên dưới để kiểm thử.
            </p>
          </div>
        </div>

        {paymentError && (
          <div className="rounded-[12px] bg-rose-50 border border-rose-300 p-4 flex items-start gap-3 text-[13px] text-rose-900">
            <AlertCircle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <div className="font-bold">Thanh toán thất bại (Mô phỏng)</div>
              <p className="mt-1">{paymentError}</p>
            </div>
          </div>
        )}

        {/* Chọn phương thức thanh toán */}
        <section className="rounded-[15px] bg-white border border-[#dbe6ea] shadow-[0_4px_16px_rgba(0,0,0,0.06)] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <h2 className="text-[18px] font-bold text-[#005f6e]">
              Chọn hình thức thanh toán giả lập
            </h2>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fdf6e2] border border-[#e6b441] text-[#6d4b06] px-3 py-1 text-[12px] font-bold">
              <Clock className="h-3.5 w-3.5" />
              Giữ chỗ: {mm}:{ss}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => setMethod('BANK_QR_SIMULATED')}
              className={`rounded-[12px] border p-4 text-left flex items-start gap-3 transition ${
                method === 'BANK_QR_SIMULATED'
                  ? 'bg-[#f2f7f9] border-[#005f6e] ring-1 ring-[#005f6e]'
                  : 'border-[#dbe6ea] hover:border-[#005f6e]'
              }`}
            >
              <QrCode className="h-6 w-6 text-[#005f6e] shrink-0" />
              <div>
                <div className="text-[14px] font-bold text-[#292929]">Chuyển khoản VietQR Demo</div>
                <div className="text-[12px] text-[#555555] mt-0.5">
                  Quét mã QR ngân hàng giả lập
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setMethod('DEMO_CARD')}
              className={`rounded-[12px] border p-4 text-left flex items-start gap-3 transition ${
                method === 'DEMO_CARD'
                  ? 'bg-[#f2f7f9] border-[#005f6e] ring-1 ring-[#005f6e]'
                  : 'border-[#dbe6ea] hover:border-[#005f6e]'
              }`}
            >
              <CreditCard className="h-6 w-6 text-[#005f6e] shrink-0" />
              <div>
                <div className="text-[14px] font-bold text-[#292929]">Thẻ Thanh toán Mẫu</div>
                <div className="text-[12px] text-[#555555] mt-0.5">
                  Thẻ demo 4111 •••• •••• 1111
                </div>
              </div>
            </button>
          </div>

          {method === 'BANK_QR_SIMULATED' ? (
            <div className="rounded-[12px] bg-[#f8fbfc] border border-[#dbe6ea] p-5 flex flex-col sm:flex-row items-center gap-5">
              <div className="h-36 w-36 rounded-[12px] bg-white border-2 border-[#005f6e] flex flex-col items-center justify-center p-2 shrink-0">
                <QrCode className="h-24 w-24 text-[#003c4d]" />
                <span className="text-[10px] font-bold text-[#005f6e] mt-1">VIETQR DEMO ONLY</span>
              </div>
              <div className="space-y-1.5 text-[13px] text-[#292929]">
                <div>
                  Số tiền thanh toán:{' '}
                  <strong className="text-[20px] font-extrabold text-[#005f6e]">
                    {formatVND(totals.grandTotalVND)}
                  </strong>
                </div>
                <div>
                  Ngân hàng thụ hưởng: <strong>Vietcombank (Mô phỏng)</strong>
                </div>
                <div>
                  Nội dung chuyển khoản: <strong className="font-mono">VNA DEMO BOOKING</strong>
                </div>
                <p className="text-[#555555] text-[12px] pt-1">
                  Không cần chuyển tiền thật. Vui lòng chọn kịch bản kết quả bên dưới để hoàn tất.
                </p>
              </div>
            </div>
          ) : (
            <div className="rounded-[12px] bg-gradient-to-r from-[#003c4d] to-[#005f6e] text-white p-5 max-w-sm space-y-3">
              <div className="text-[10px] font-bold uppercase tracking-widest text-[#e6b441]">
                DEMO VIRTUAL CARD (NO REAL DATA)
              </div>
              <div className="text-lg font-mono tracking-widest">4111 **** **** 1111</div>
              <div className="flex justify-between text-xs text-white/85">
                <span>DEMO CARDHOLDER</span>
                <span>EXP 12/29</span>
              </div>
            </div>
          )}

          {/* 3 nút kịch bản Demo */}
          <div className="pt-4 border-t border-slate-100 space-y-3">
            <div className="text-[12px] font-bold text-[#555555] uppercase tracking-wide">
              Chọn kịch bản kết quả thanh toán (Demo Simulator):
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                disabled={processing}
                onClick={() => handleSimulateOutcome('SUCCESS')}
                className="flex-1 min-w-[220px] inline-flex items-center justify-center gap-2 rounded-[8px] bg-[#005f6e] hover:bg-[#004550] px-6 h-[46px] text-[14px] font-bold text-white disabled:opacity-60 transition"
              >
                {processing ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="h-4 w-4" />
                )}
                <span>{processing ? 'Đang xuất vé...' : 'Thanh toán Thành công'}</span>
              </button>

              <button
                type="button"
                disabled={processing}
                onClick={() => handleSimulateOutcome('FAILED')}
                className="inline-flex items-center justify-center gap-2 rounded-[8px] bg-rose-50 border border-rose-300 hover:bg-rose-100 px-5 h-[46px] text-[13px] font-bold text-rose-800 disabled:opacity-60 transition"
              >
                <XCircle className="h-4 w-4" />
                <span>Giả lập Thất bại</span>
              </button>

              <button
                type="button"
                disabled={processing}
                onClick={() => handleSimulateOutcome('CANCELLED')}
                className="inline-flex items-center justify-center gap-2 rounded-[8px] border border-slate-300 hover:bg-slate-50 px-5 h-[46px] text-[13px] font-bold text-[#292929] disabled:opacity-60 transition"
              >
                <span>Hủy giao dịch</span>
              </button>
            </div>
          </div>
        </section>

        <div className="pt-1">
          <button
            type="button"
            disabled={processing}
            onClick={() => navigate(ROUTES.BOOKING_REVIEW)}
            className="h-[46px] px-7 rounded-[8px] bg-[#e6b441] hover:bg-[#d6a332] text-[#222222] font-semibold text-[14px] uppercase transition disabled:opacity-60"
          >
            QUAY LẠI
          </button>
        </div>
      </div>
    </BookingLayout>
  );
};
