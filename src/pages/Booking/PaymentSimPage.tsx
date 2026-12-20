import React, { useEffect, useState } from 'react';
import { CreditCard, Loader2, QrCode } from 'lucide-react';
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
  const { dsmLayout, pushToast } = useDemoControl();

  const totals = computeDraftTotals();
  const showDirectEwallet = dsmLayout.activePreset !== 'VNA_CURRENT';
  const [method, setMethod] = useState<PaymentMethod>(
    showDirectEwallet ? 'DIRECT_EWALLET_PROMO' : 'BANK_QR_SIMULATED'
  );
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

  const handleConfirmPayment = () => {
    setPaymentError(null);
    setProcessing(true);
    window.setTimeout(() => {
      setProcessing(false);
      const booking = completeBookingPayment(method);
      if (!booking) {
        setPaymentError('Không thể hoàn tất đặt chỗ do thiếu thông tin hành trình.');
        return;
      }
      pushToast({
        type: 'success',
        title: `Đặt vé thành công! Mã đặt chỗ: ${booking.pnrCode}`,
      });
      navigate(`/booking/confirmation/${booking.pnrCode}`);
    }, 900);
  };

  return (
    <BookingLayout currentStep={5} title="Thanh toán">
      <div className="max-w-[960px] mx-auto space-y-6">
        {paymentError && (
          <div className="rounded-[12px] bg-rose-50 border border-rose-200 p-4 text-[13px] text-rose-900">
            <div className="font-bold">Thanh toán chưa thành công</div>
            <p className="mt-1">{paymentError}</p>
          </div>
        )}

        {/* Chọn phương thức thanh toán */}
        <section className="rounded-[15px] bg-white border border-[#dbe6ea] shadow-[0_4px_16px_rgba(0,0,0,0.06)] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <h2 className="text-[18px] font-bold text-[#005f6e]">Chọn hình thức thanh toán</h2>
            <span className="rounded-full bg-[#f2f7f9] border border-[#b8d7e0] text-[#005066] px-3 py-1 text-[12px] font-semibold">
              Thời gian giữ chỗ: {mm}:{ss}
            </span>
          </div>

          <div className={`grid grid-cols-1 ${showDirectEwallet ? 'sm:grid-cols-3' : 'sm:grid-cols-2'} gap-4`}>
            <button
              type="button"
              onClick={() => setMethod('BANK_QR_SIMULATED')}
              className={`rounded-[12px] border p-4 text-left flex items-start gap-3 transition ${
                method === 'BANK_QR_SIMULATED'
                  ? 'bg-[#f2f7f9] border-[#005f6e] ring-1 ring-[#005f6e]'
                  : 'border-[#dbe6ea] hover:border-[#005f6e]'
              }`}
            >
              <QrCode className="h-5 w-5 text-[#005f6e] shrink-0 mt-0.5" />
              <div>
                <div className="text-[14px] font-bold text-[#292929]">Chuyển khoản VietQR</div>
                <div className="text-[12px] text-[#555555] mt-0.5">Quét mã QR ngân hàng</div>
              </div>
            </button>

            {showDirectEwallet && (
              <button
                type="button"
                onClick={() => setMethod('DIRECT_EWALLET_PROMO')}
                className={`rounded-[12px] border p-4 text-left flex items-start gap-3 transition ${
                  method === 'DIRECT_EWALLET_PROMO'
                    ? 'bg-[#f2f7f9] border-[#005f6e] ring-1 ring-[#005f6e]'
                    : 'border-[#dbe6ea] hover:border-[#005f6e]'
                }`}
              >
                <QrCode className="h-5 w-5 text-[#005f6e] shrink-0 mt-0.5" />
                <div>
                  <div className="text-[13.5px] font-bold text-[#292929]">
                    Ví điện tử &amp; Ngân hàng số
                  </div>
                  <div className="text-[11.5px] text-[#555555] mt-0.5">
                    VNPay-QR / MoMo / ZaloPay / Timo
                  </div>
                </div>
              </button>
            )}

            <button
              type="button"
              onClick={() => setMethod('DEMO_CARD')}
              className={`rounded-[12px] border p-4 text-left flex items-start gap-3 transition ${
                method === 'DEMO_CARD'
                  ? 'bg-[#f2f7f9] border-[#005f6e] ring-1 ring-[#005f6e]'
                  : 'border-[#dbe6ea] hover:border-[#005f6e]'
              }`}
            >
              <CreditCard className="h-5 w-5 text-[#005f6e] shrink-0 mt-0.5" />
              <div>
                <div className="text-[14px] font-bold text-[#292929]">Thẻ thanh toán</div>
                <div className="text-[12px] text-[#555555] mt-0.5">Visa / Mastercard / JCB / NAPAS</div>
              </div>
            </button>
          </div>

          {method === 'BANK_QR_SIMULATED' || method === 'DIRECT_EWALLET_PROMO' ? (
            <div className="rounded-[12px] bg-[#f8fbfc] border border-[#dbe6ea] p-5 flex flex-col sm:flex-row items-center gap-5">
              <div className="h-32 w-32 rounded-[10px] bg-white border border-[#b8d7e0] flex flex-col items-center justify-center p-2 shrink-0">
                <QrCode className="h-20 w-20 text-[#003c4d]" />
                <span className="text-[9.5px] font-bold text-[#005f6e] mt-1">VIETQR</span>
              </div>
              <div className="space-y-1.5 text-[13px] text-[#292929]">
                <div>
                  Số tiền thanh toán:{' '}
                  <strong className="text-[20px] font-extrabold text-[#005f6e]">
                    {formatVND(totals.grandTotalVND)}
                  </strong>
                </div>
                <div>
                  Ngân hàng thụ hưởng: <strong>Vietcombank</strong>
                </div>
                <div>
                  Nội dung chuyển khoản: <strong className="font-mono">VNA BOOKING</strong>
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-[12px] bg-[#f8fbfc] border border-[#dbe6ea] p-5 max-w-md space-y-2 text-[13px] text-[#292929]">
              <div className="font-bold text-[#005066]">Thanh toán bằng thẻ quốc tế / nội địa</div>
              <p className="text-[#555555] text-[12.5px]">
                Quý khách sẽ được chuyển tới cổng thanh toán bảo mật để hoàn tất giao dịch{' '}
                <strong className="text-[#005f6e]">{formatVND(totals.grandTotalVND)}</strong>.
              </p>
            </div>
          )}

          <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              disabled={processing}
              onClick={() => navigate(ROUTES.BOOKING_REVIEW)}
              className="h-[46px] px-7 rounded-[8px] bg-[#e6b441] hover:bg-[#d6a332] text-[#222222] font-semibold text-[14px] uppercase transition disabled:opacity-60"
            >
              QUAY LẠI
            </button>

            <button
              type="button"
              disabled={processing}
              onClick={handleConfirmPayment}
              className="min-w-[240px] inline-flex items-center justify-center gap-2 rounded-[8px] bg-[#005f6e] hover:bg-[#004550] px-7 h-[46px] text-[14px] font-bold text-white disabled:opacity-60 transition"
            >
              {processing && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>
                {processing
                  ? 'Đang xử lý thanh toán...'
                  : `Xác nhận thanh toán • ${formatVND(totals.grandTotalVND)}`}
              </span>
            </button>
          </div>
        </section>
      </div>
    </BookingLayout>
  );
};
