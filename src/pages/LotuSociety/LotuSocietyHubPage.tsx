import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { VNA_ASSETS } from '../../config/dsmLayoutConfig';
import { LOTUS_PROGRAMS } from '../../constants/lotusPrograms';
import { ROUTES } from '../../constants/routes';
import { useAuth } from '../../contexts/AuthContext';
import { useBooking } from '../../contexts/BookingContext';
import { useDemoControl } from '../../contexts/DemoControlContext';
import { useLotuSociety } from '../../contexts/LotuSocietyContext';
import { MainLayout } from '../../layouts/MainLayout';
import { TopUtilityOverlay } from '../../components/layout/TopUtilityOverlay';
import { FastTrackEnrollDrawer } from '../../components/booking/FastTrackEnrollDrawer';
import { EligibilityChecker } from '../../components/loyalty/EligibilityChecker';
import { LotusProgramCode } from '../../types';
import { formatDateVN } from '../../utils/dateUtils';

function getHubStatusLabel(status?: string): string {
  switch (status) {
    case 'VERIFIED':
      return 'Đã kích hoạt';
    case 'PENDING':
      return 'Chờ xác minh';
    case 'EXPIRED':
      return 'Hết hạn';
    case 'REJECTED':
    case 'UPLOAD_UNKNOWN':
      return 'Cần cập nhật';
    default:
      return '';
  }
}

export const LotuSocietyHubPage: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { dsmLayout, openLoginModal, pushToast } = useDemoControl();
  const { getRegistrationForProgram } = useLotuSociety();
  const { updateSearchCriteria } = useBooking();

  const [showTools, setShowTools] = useState(false);
  const [feedbackSent, setFeedbackSent] = useState(false);
  const [enrollDrawerCode, setEnrollDrawerCode] = useState<LotusProgramCode | null>(null);

  const isEnhanced = dsmLayout.activePreset !== 'VNA_CURRENT';

  const cards = [
    {
      program: LOTUS_PROGRAMS.LOTUSOCIATES,
      img: VNA_ASSETS.LOTUSOCIATES_IMG,
    },
    {
      program: LOTUS_PROGRAMS.LOTUSTUDENTS,
      img: VNA_ASSETS.LOTUSTUDENTS_IMG,
    },
    {
      program: LOTUS_PROGRAMS.LOTUSYOUTH,
      img: VNA_ASSETS.LOTUSYOUTH_IMG,
    },
  ];

  const verifiedPrograms = cards
    .map(({ program }) => ({
      program,
      reg: getRegistrationForProgram(program.code),
    }))
    .filter((item) => item.reg?.status === 'VERIFIED');

  return (
    <MainLayout>
      <TopUtilityOverlay variant="inline" />

      <div className="max-w-[900px] mx-auto px-4 sm:px-8 py-6 space-y-8">
        <div className="text-xs text-[#555555] flex items-center gap-2">
          <button type="button" onClick={() => navigate(ROUTES.HOME)} className="hover:text-[#006885]">
            Trang chủ
          </button>
          <span>/</span>
          <span>Khám Phá</span>
          <span>/</span>
          <span className="font-semibold text-[#292929]">LotuSociety</span>
        </div>

        <div className="space-y-2">
          <h1 className="text-[28px] font-bold text-[#292929]">LotuSociety</h1>
          <p className="text-[14px] text-[#292929] leading-relaxed">
            LotuSociety là chương trình ưu đãi của Vietnam Airlines dành riêng cho hội viên chương trình Bông Sen Vàng, bao gồm{' '}
            <strong>LotuSociates, LotuStudents, LotusYouth.</strong>
          </p>
        </div>

        {/* Nhận diện nhanh hội viên đã xác thực để nhảy thẳng tới hộp mua vé */}
        {isEnhanced && verifiedPrograms.length > 0 && (
          <div className="rounded-2xl bg-[#f2f7f9] border border-[#b8d7e0] p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-0.5 text-[13px] text-[#003240]">
              <div className="font-bold">
                Tài khoản đã kích hoạt:{' '}
                {verifiedPrograms.map((item) => item.program.name).join(', ')}
              </div>
              <p className="text-[12.5px] text-[#525252]">
                {verifiedPrograms[0].reg?.expiresAt
                  ? `Hiệu lực đến ${formatDateVN(verifiedPrograms[0].reg.expiresAt)} • `
                  : ''}
                Bấm mua vé để chọn chặng bay và hưởng ưu đãi ngay.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {verifiedPrograms.map(({ program }) => (
                <button
                  key={program.code}
                  type="button"
                  onClick={() => navigate(`/lotusociety/${program.slug}`)}
                  className="rounded-xl bg-[#006885] hover:bg-[#005066] text-white px-4 py-2 text-xs font-semibold transition"
                >
                  Mua vé {program.name} ngay
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Grid 2 cột */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
          {cards.map(({ program, img }) => {
            const reg = getRegistrationForProgram(program.code);
            const isVerified = reg?.status === 'VERIFIED';
            const statusText = getHubStatusLabel(reg?.status);

            return (
              <section
                key={program.code}
                className="rounded-[16px] bg-white border border-slate-200 shadow-[0_8px_24px_rgba(0,0,0,0.08)] overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="h-[195px] bg-[#f2f7f9] relative overflow-hidden">
                    <img
                      src={img}
                      alt={program.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    {statusText && (
                      <span
                        className={`absolute top-3 left-3 rounded-full px-3 py-1 text-[11px] font-bold shadow-sm ${
                          isVerified
                            ? 'bg-emerald-600 text-white'
                            : 'bg-[#fcf5c5] text-[#6d3d16] border border-[#dba410]'
                        }`}
                      >
                        {isEnhanced ? statusText : isVerified ? 'Đã Đăng ký' : reg?.status}
                      </span>
                    )}
                  </div>

                  <div className="p-5 pb-3 space-y-2">
                    <h2 className="text-[18px] font-bold text-[#292929]">{program.name}</h2>
                    <p className="text-[13px] text-[#555555] leading-relaxed">
                      {program.code === 'LOTUSOCIATES'
                        ? 'LotuSociates là chương trình ưu đãi vé máy bay dành riêng cho nhân viên của các doanh nghiệp tham gia chương trình.'
                        : program.code === 'LOTUSTUDENTS'
                          ? 'Chương trình LotuStudents của Vietnam Airlines là một lựa chọn hoàn hảo với nhiều ưu đãi đặc biệt hấp dẫn dành riêng cho học sinh, sinh viên.'
                          : 'LotusYouth của Vietnam Airlines mang đến cơ hội chinh phục những vùng đất mới, chắp cánh ước mơ bay xa với các ưu đãi được thiết kế riêng cho thế hệ trẻ.'}
                    </p>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-2 space-y-2.5">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        if (!isEnhanced) {
                          if (!currentUser) {
                            openLoginModal(`/account/lotusociety/${program.slug}`);
                          } else if (isVerified) {
                            updateSearchCriteria({
                              useLotuSociety: true,
                              selectedProgramCode: program.code,
                              passengers: { ADULT: 1, SENIOR: 0, CHILD: 0, INFANT: 0 },
                            });
                            navigate(ROUTES.LOTUSOCIETY_PORTAL);
                          } else {
                            navigate(`/account/lotusociety/${program.slug}`);
                          }
                          return;
                        }

                        if (isVerified) {
                          navigate(`/lotusociety/${program.slug}`);
                        } else if (!currentUser) {
                          openLoginModal(`/lotusociety/${program.slug}?enroll=1`);
                        } else {
                          setEnrollDrawerCode(program.code);
                        }
                      }}
                      className="flex-1 rounded-full bg-[#dba410] hover:bg-[#c3820b] py-2 px-4 text-[13px] font-semibold text-[#292929] transition"
                    >
                      {isVerified ? 'Mua vé ngay' : 'Đăng ký'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        navigate(
                          isEnhanced && isVerified
                            ? `/lotusociety/${program.slug}#chi-tiet`
                            : `/lotusociety/${program.slug}`
                        )
                      }
                      className="flex-1 rounded-full bg-[#006885] hover:bg-[#005066] py-2 px-4 text-[13px] font-semibold text-white transition"
                    >
                      Xem chi tiết
                    </button>
                  </div>

                  {isEnhanced && reg && reg.status !== 'NOT_ENROLLED' && (
                    <div className="text-right">
                      <button
                        type="button"
                        onClick={() => navigate(`/account/lotusociety/${program.slug}`)}
                        className="text-[12px] font-semibold text-[#006885] hover:underline"
                      >
                        Quản lý hồ sơ ›
                      </button>
                    </div>
                  )}
                </div>
              </section>
            );
          })}
        </div>

        {/* Khối dẫn lối sang Người cao tuổi (60+) & Công cụ kiểm tra điều kiện */}
        <div className="rounded-2xl bg-[#f2f7f9] border border-[#cce1e7] p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="text-xs space-y-0.5">
            <div className="font-bold text-[#005066] text-sm">
              Đang tìm ưu đãi cho Người cao tuổi (Từ 60 tuổi)?
            </div>
            <p className="text-slate-600">
              Chính sách giảm 15% nội địa áp dụng trực tiếp khi chọn loại khách Người cao tuổi lúc tìm vé, không cần đăng ký trước.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => navigate(ROUTES.SENIOR_OFFER)}
              className="rounded-xl bg-[#006885] text-white px-4 py-2 text-xs font-semibold"
            >
              Xem chính sách 60+
            </button>
            <button
              type="button"
              onClick={() => setShowTools((v) => !v)}
              className="inline-flex items-center gap-1 rounded-xl border border-[#006885] text-[#006885] bg-white px-3.5 py-2 text-xs font-semibold"
            >
              <span>Kiểm tra điều kiện</span>
              {showTools ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>

        {showTools && <EligibilityChecker />}

        <div className="pt-4 text-center space-y-3 border-t border-slate-100">
          <div className="text-sm font-bold text-[#292929]">
            Quý khách có hài lòng với thông tin đã tìm được?
          </div>
          <p className="text-xs text-slate-500">
            Nếu Quý khách cần phản hồi từ Vietnam Airlines, vui lòng điền thông tin tại mục Góp ý dịch vụ.
          </p>
          <button
            type="button"
            onClick={() => {
              setFeedbackSent(true);
              pushToast({ type: 'success', title: 'Cảm ơn ý kiến đóng góp của Quý khách!' });
            }}
            className="rounded-[10px] bg-[#006885] hover:bg-[#005066] px-6 py-2 text-xs font-semibold text-white"
          >
            {feedbackSent ? 'Đã gửi ý kiến' : 'Gửi ý kiến'}
          </button>
        </div>
      </div>

      <FastTrackEnrollDrawer
        open={enrollDrawerCode !== null}
        initialProgram={enrollDrawerCode || undefined}
        sourceContext="PROGRAM"
        onClose={() => setEnrollDrawerCode(null)}
        onSuccess={(code) => {
          pushToast({
            type: 'success',
            title: `Đã gửi hồ sơ ${LOTUS_PROGRAMS[code].name}`,
            description: 'Quý khách có thể theo dõi trạng thái ngay tại trang này.',
          });
        }}
      />
    </MainLayout>
  );
};
