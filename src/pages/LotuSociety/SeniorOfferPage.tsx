import React from 'react';
import { AlertTriangle, ArrowRight, CheckCircle2, HeartHandshake } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { SENIOR_POLICY } from '../../constants/lotusPrograms';
import { ROUTES } from '../../constants/routes';
import { useBooking } from '../../contexts/BookingContext';
import { MainLayout } from '../../layouts/MainLayout';

export const SeniorOfferPage: React.FC = () => {
  const navigate = useNavigate();
  const { updateSearchCriteria } = useBooking();

  const handleBookForSenior = () => {
    updateSearchCriteria({
      originCode: 'HAN',
      destinationCode: 'SGN',
      passengers: { ADULT: 0, SENIOR: 1, CHILD: 0, INFANT: 0 },
      useLotuSociety: false,
    });
    navigate(ROUTES.BOOKING_FLIGHTS);
  };

  return (
    <MainLayout>
      <section className="bg-gradient-to-r from-vna-900 via-vna-800 to-[#7c5809] text-white py-12 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full bg-gold-500/20 border border-gold-400/50 px-3 py-1 text-xs font-bold text-gold-300">
            <HeartHandshake className="h-4 w-4" />
            <span>Chính sách Giá vé Đặc biệt • Hành khách từ 60 tuổi</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold">{SENIOR_POLICY.name}</h1>
          <p className="text-sm sm:text-base text-vna-100 max-w-2xl">
            Giảm trực tiếp <strong>15% giá vé</strong> trên các hành trình nội địa Việt Nam. Không cần đăng ký tài khoản LotuSociety trước.
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={handleBookForSenior}
              className="inline-flex items-center gap-2 rounded-xl bg-gold-500 hover:bg-gold-600 px-6 py-3 text-sm font-extrabold text-vna-950 transition"
            >
              <span>Mua vé ưu đãi Người cao tuổi (-15%)</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        <div className="rounded-2xl bg-white border border-slate-200 p-6 vna-card-shadow space-y-4">
          <h2 className="text-xl font-extrabold text-vna-900">Điều kiện &amp; Quyền lợi áp dụng</h2>
          <ul className="space-y-2.5">
            {SENIOR_POLICY.rules.map((r, i) => (
              <li key={i} className="flex items-start gap-2.5 text-sm text-slate-700">
                <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                <span>{r}</span>
              </li>
            ))}
          </ul>

          <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 flex items-start gap-3 text-xs text-amber-950">
            <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <div className="font-bold">Lưu ý quan trọng tại sân bay:</div>
              <p>
                Hành khách Người cao tuổi mua vé giảm giá trực tuyến cần làm thủ tục tại{' '}
                <strong>quầy làm thủ tục sân bay</strong> (không hỗ trợ Online Check-in) và xuất trình CCCD/VNeID mức độ 2 hợp lệ. Vietnam Airlines có thể từ chối vận chuyển nếu vé mua sai đối tượng tuổi.
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-vna-50 border border-vna-200 p-6">
          <h3 className="text-base font-extrabold text-vna-900">
            Đặc quyền dành cho Hội viên Lotusmiles ≥ 60 tuổi
          </h3>
          <p className="text-sm text-slate-700 mt-2">{SENIOR_POLICY.lotusmilesBonusRule}</p>
        </div>
      </div>
    </MainLayout>
  );
};
