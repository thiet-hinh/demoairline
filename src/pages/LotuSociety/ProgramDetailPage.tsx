import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, ChevronDown, HelpCircle } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { VNA_ASSETS } from '../../config/dsmLayoutConfig';
import { LOTUS_PROGRAMS } from '../../constants/lotusPrograms';
import { ROUTES } from '../../constants/routes';
import { useAuth } from '../../contexts/AuthContext';
import { useDemoControl } from '../../contexts/DemoControlContext';
import { MainLayout } from '../../layouts/MainLayout';
import { TopUtilityOverlay } from '../../components/layout/TopUtilityOverlay';
import { LotusProgramCode } from '../../types';

export const ProgramDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { openLoginModal } = useDemoControl();

  const programEntry = Object.values(LOTUS_PROGRAMS).find((p) => p.slug === slug);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  if (!programEntry) {
    return (
      <MainLayout>
        <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
          <h1 className="text-2xl font-bold text-[#292929]">Không tìm thấy chương trình</h1>
          <button
            type="button"
            onClick={() => navigate(ROUTES.LOTUSOCIETY_HUB)}
            className="rounded-xl bg-[#006885] text-white px-5 py-2.5 text-sm font-bold"
          >
            Quay về LotuSociety
          </button>
        </div>
      </MainLayout>
    );
  }

  const programCode: LotusProgramCode = programEntry.code;
  const heroImg =
    programCode === 'LOTUSTUDENTS'
      ? VNA_ASSETS.LOTUSTUDENTS_IMG
      : programCode === 'LOTUSYOUTH'
        ? VNA_ASSETS.LOTUSYOUTH_IMG
        : VNA_ASSETS.LOTUSOCIATES_IMG;

  return (
    <MainLayout>
      {/* Banner đầu trang giống 1:1 ảnh chụp lotustudents-offers */}
      <section className="relative bg-gradient-to-r from-[#2b89a2] via-[#006885] to-[#004457] text-white min-h-[240px] flex items-center overflow-hidden">
        <TopUtilityOverlay variant="overlay" />
        <div className="max-w-5xl mx-auto w-full px-6 py-10 grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
          <div className="sm:col-span-5">
            <img
              src={heroImg}
              alt={programEntry.name}
              referrerPolicy="no-referrer"
              className="rounded-2xl shadow-lg max-h-48 w-full object-cover border border-white/25"
            />
          </div>
          <div className="sm:col-span-7 space-y-3">
            <h1 className="text-3xl sm:text-[42px] font-bold">{programEntry.name}</h1>
            <p className="text-sm text-[#cce1e7]">{programEntry.tagline}</p>
            <button
              type="button"
              onClick={() =>
                currentUser
                  ? navigate(`/account/lotusociety/${programEntry.slug}`)
                  : openLoginModal(`/account/lotusociety/${programEntry.slug}`)
              }
              className="inline-flex items-center gap-2 rounded-full bg-[#dba410] hover:bg-[#c3820b] px-6 py-2.5 text-xs font-bold text-[#003240] transition"
            >
              <span>Đăng ký / Xác minh {programEntry.name}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 sm:px-8 py-8 space-y-8">
        <div className="text-xs text-[#555555] flex items-center gap-2">
          <button type="button" onClick={() => navigate(ROUTES.HOME)} className="hover:text-[#006885]">
            Trang chủ
          </button>
          <span>&gt;</span>
          <span>Khám Phá</span>
          <span>&gt;</span>
          <button
            type="button"
            onClick={() => navigate(ROUTES.LOTUSOCIETY_HUB)}
            className="hover:text-[#006885]"
          >
            LotuSociety
          </button>
          <span>&gt;</span>
          <span className="font-semibold text-[#292929]">Ưu đãi {programEntry.name}</span>
        </div>

        <section className="rounded-2xl bg-white border border-slate-200 p-6 shadow-xs space-y-4">
          <h2 className="text-xl font-bold text-[#292929]">
            Quyền lợi khi tham gia {programEntry.name}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {programEntry.highlights.map((h, i) => (
              <div
                key={i}
                className="flex items-start gap-2.5 rounded-xl bg-[#f2f7f9] p-3.5 text-sm text-[#292929]"
              >
                <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                <span>{h}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl bg-white border border-slate-200 p-6 shadow-xs">
          <h2 className="text-xl font-bold text-[#292929] mb-4">Hướng dẫn đăng ký &amp; mua vé</h2>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs">
            {[
              { step: 'Bước 1', title: 'Hội viên Bông Sen Vàng', desc: 'Đăng ký hoặc đăng nhập tài khoản Lotusmiles.' },
              { step: 'Bước 2', title: 'Truy cập LotuSociety', desc: `Chọn tiểu chương trình ${programEntry.name}.` },
              {
                step: 'Bước 3',
                title: programCode === 'LOTUSOCIATES' ? 'Xác thực OTP Email' : 'Tải tài liệu liên quan',
                desc:
                  programCode === 'LOTUSOCIATES'
                    ? 'Chọn doanh nghiệp đối tác và nhập OTP email công ty.'
                    : 'Tải lên thẻ SV / CCCD hợp lệ để hệ thống xác minh.',
              },
              { step: 'Bước 4', title: 'Đặt vé hưởng ưu đãi', desc: 'Tận hưởng giá giảm & quyền lợi tự động.' },
            ].map((s) => (
              <div key={s.step} className="rounded-xl border border-[#cce1e7] bg-[#f2f7f9]/50 p-4">
                <div className="text-[11px] font-bold text-[#006885] uppercase">{s.step}</div>
                <div className="text-sm font-bold text-[#292929] mt-1">{s.title}</div>
                <p className="text-slate-600 mt-1 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl bg-white border border-slate-200 p-6 shadow-xs space-y-3">
          <div className="flex items-center gap-2 text-[#292929] mb-2">
            <HelpCircle className="h-5 w-5 text-[#006885]" />
            <h2 className="text-xl font-bold">Câu hỏi thường gặp ({programEntry.name})</h2>
          </div>
          {programEntry.faq.map((f, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={idx} className="rounded-xl border border-slate-200 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full px-4 py-3 text-left text-sm font-bold text-[#292929] bg-slate-50/70 flex items-center justify-between gap-2"
                >
                  <span>{f.q}</span>
                  <ChevronDown className={`h-4 w-4 shrink-0 transition ${isOpen ? 'rotate-180' : ''}`} />
                </button>
                {isOpen && <div className="px-4 py-3 text-xs text-slate-700 leading-relaxed">{f.a}</div>}
              </div>
            );
          })}
        </section>
      </div>
    </MainLayout>
  );
};
