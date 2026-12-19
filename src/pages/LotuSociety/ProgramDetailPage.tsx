import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { VNA_ASSETS } from '../../config/dsmLayoutConfig';
import { LOTUS_PROGRAMS } from '../../constants/lotusPrograms';
import { ROUTES } from '../../constants/routes';
import { useAuth } from '../../contexts/AuthContext';
import { useDemoControl } from '../../contexts/DemoControlContext';
import { useLotuSociety } from '../../contexts/LotuSocietyContext';
import { MainLayout } from '../../layouts/MainLayout';
import { TopUtilityOverlay } from '../../components/layout/TopUtilityOverlay';
import { FastTrackEnrollDrawer } from '../../components/booking/FastTrackEnrollDrawer';
import { ProgramQuickBookingBox } from '../../components/booking/ProgramQuickBookingBox';
import { LotusProgramCode } from '../../types';
import { formatDateVN } from '../../utils/dateUtils';

const BENEFIT_STRIP_BY_PROGRAM: Record<
  LotusProgramCode,
  { big: string; sub: string }[]
> = {
  LOTUSTUDENTS: [
    { big: '-10%', sub: 'Giá mùa + thêm 10% giá chiến thuật (Nội địa & QT TQ34/TQ6)' },
    { big: '+23kg', sub: 'Tặng 01 kiện miễn phí & giảm đến 50% hành lý/chọn ghế mua thêm' },
    { big: '0đ', sub: 'Miễn phí đổi vé lần 1 (ngày & hành trình) + hoàn vé trượt thị thực' },
    { big: '-20%', sub: 'Mã ưu đãi mua lại gắn định danh số thẻ sau chuyến bay đủ điều kiện' },
  ],
  LOTUSYOUTH: [
    { big: '-10%', sub: 'Giá mùa + thêm 10% giá chiến thuật (Nội địa & QT TQ34/TQ6)' },
    { big: '12–25', sub: 'Chỉ cần xác thực độ tuổi qua CCCD, Hộ chiếu hoặc VNeID mức 2' },
    { big: '0đ', sub: 'Miễn phí đổi vé lần 1 (ngày & hành trình) + hoàn vé trượt thị thực' },
    { big: '-50%', sub: 'Giảm đến 50% hành lý trả trước/chọn ghế + mã mua lại -20% sau bay' },
  ],
  LOTUSOCIATES: [
    { big: '10–15%', sub: 'Giảm giá vé theo hạng chỗ (+ thêm 5% giá chiến thuật đối tác)' },
    { big: '9 khách', sub: 'Áp dụng cho nhân viên & thân nhân đi cùng trên cùng mã đặt chỗ' },
    { big: 'OTP', sub: 'Xác thực nhanh bằng email công ty, không cần tải hợp đồng lao động' },
    { big: '-50%', sub: 'Giảm 20–50% hành lý/chọn ghế mua thêm + mã mua lại -20% sau bay' },
  ],
};

export const ProgramDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { dsmLayout, openLoginModal, pushToast } = useDemoControl();
  const { getRegistrationForProgram } = useLotuSociety();

  const programEntry = Object.values(LOTUS_PROGRAMS).find((p) => p.slug === slug);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const refQuery = (() => {
    try {
      const ref = new URLSearchParams(window.location.search).get('ref');
      return ref ? `?ref=${encodeURIComponent(ref)}` : '';
    } catch {
      return '';
    }
  })();

  const isStateAware = dsmLayout.activePreset !== 'VNA_CURRENT';
  const showDualPreview = dsmLayout.placements.enableUnifiedDualPrice;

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
  const reg = getRegistrationForProgram(programCode);
  const status = reg?.status || 'NOT_ENROLLED';
  const isVerified = isStateAware && status === 'VERIFIED';
  const isPending = isStateAware && status === 'PENDING';
  const needsUpdate =
    isStateAware &&
    (status === 'REJECTED' || status === 'UPLOAD_UNKNOWN' || status === 'EXPIRED');
  const isUnenrolled = !isStateAware || !currentUser || status === 'NOT_ENROLLED';

  const heroImg =
    programCode === 'LOTUSTUDENTS'
      ? VNA_ASSETS.LOTUSTUDENTS_IMG
      : programCode === 'LOTUSYOUTH'
        ? VNA_ASSETS.LOTUSYOUTH_IMG
        : VNA_ASSETS.LOTUSOCIATES_IMG;

  const handleOpenEnroll = () => {
    if (!currentUser) {
      openLoginModal(`/lotusociety/${programEntry.slug}${refQuery}`);
      return;
    }
    setDrawerOpen(true);
  };

  return (
    <MainLayout>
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

            {/* Bản Cũ: CTA đăng ký tĩnh */}
            {!isStateAware && (
              <button
                type="button"
                onClick={() =>
                  currentUser
                    ? navigate(`/account/lotusociety/${programEntry.slug}${refQuery}`)
                    : openLoginModal(`/account/lotusociety/${programEntry.slug}${refQuery}`)
                }
                className="inline-flex items-center rounded-full bg-[#dba410] hover:bg-[#c3820b] px-6 py-2.5 text-xs font-bold text-[#003240] transition"
              >
                Đăng ký / Xác minh {programEntry.name}
              </button>
            )}

            {/* Trạng thái 1: ĐÃ XÁC THỰC */}
            {isVerified && (
              <div className="space-y-3 pt-1">
                <div className="inline-flex flex-wrap items-center gap-x-2.5 gap-y-1 rounded-xl bg-white/15 border border-white/25 px-4 py-2 text-xs text-white">
                  <span className="font-bold">Đã kích hoạt ưu đãi {programEntry.name}</span>
                  {reg?.expiresAt && (
                    <span className="text-[#cce1e7]">
                      • Hiệu lực đến {formatDateVN(reg.expiresAt)}
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => navigate(`/account/lotusociety/${programEntry.slug}`)}
                    className="rounded-full border border-white/60 hover:bg-white/15 px-5 py-2 text-xs font-semibold text-white transition"
                  >
                    Quản lý / Gia hạn hồ sơ
                  </button>
                </div>
              </div>
            )}

            {/* Trạng thái 2A: ĐANG CHỜ DUYỆT */}
            {isPending && (
              <div className="space-y-3 pt-1">
                <div className="rounded-xl bg-[#fcf5c5] text-[#6d3d16] px-4 py-2 text-xs font-semibold max-w-lg">
                  Hồ sơ {programEntry.name} đang chờ kiểm duyệt.
                  {showDualPreview && programCode !== 'LOTUSOCIATES'
                    ? ' Quý khách vẫn có thể tìm chuyến bên dưới và giữ chỗ 12–24 giờ.'
                    : ''}
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => navigate(`/account/lotusociety/${programEntry.slug}`)}
                    className="rounded-full border border-white/60 hover:bg-white/15 px-5 py-2 text-xs font-semibold text-white transition"
                  >
                    Theo dõi hồ sơ
                  </button>
                </div>
              </div>
            )}

            {/* Trạng thái 2B: CẦN CẬP NHẬT / HẾT HẠN */}
            {needsUpdate && (
              <div className="space-y-3 pt-1">
                <div className="rounded-xl bg-rose-50 border border-rose-200 text-rose-900 px-4 py-2 text-xs max-w-lg">
                  <div className="font-bold">
                    {status === 'EXPIRED'
                      ? `Hồ sơ ${programEntry.name} đã hết hạn${
                          reg?.expiresAt ? ` (${formatDateVN(reg.expiresAt)})` : ''
                        }`
                      : `Hồ sơ ${programEntry.name} cần cập nhật lại`}
                  </div>
                  {reg?.rejectionReason && (
                    <div className="mt-0.5 text-rose-800">{reg.rejectionReason}</div>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleOpenEnroll}
                    className="rounded-full bg-[#dba410] hover:bg-[#c3820b] px-6 py-2.5 text-xs font-bold text-[#003240] transition"
                  >
                    Cập nhật giấy tờ / Xác thực lại ngay
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate(`/account/lotusociety/${programEntry.slug}`)}
                    className="rounded-full border border-white/60 hover:bg-white/15 px-5 py-2 text-xs font-semibold text-white transition"
                  >
                    Xem chi tiết hồ sơ
                  </button>
                </div>
              </div>
            )}

            {/* Trạng thái 3: CHƯA ĐĂNG NHẬP / CHƯA ĐĂNG KÝ */}
            {isStateAware && isUnenrolled && (
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleOpenEnroll}
                  className="rounded-full bg-[#dba410] hover:bg-[#c3820b] px-6 py-2.5 text-xs font-bold text-[#003240] transition"
                >
                  Đăng ký {programEntry.name}
                </button>
                {!currentUser && (
                  <button
                    type="button"
                    onClick={() => navigate(ROUTES.REGISTER)}
                    className="rounded-full border border-white/60 hover:bg-white/15 px-5 py-2 text-xs font-semibold text-white transition"
                  >
                    Đăng ký nhanh 5 thông tin
                  </button>
                )}
              </div>
            )}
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

        {/* Đặt vé ngay ở đầu thân trang cho hội viên ĐÃ XÁC THỰC hoặc ĐANG CHỜ DUYỆT (có giá kép) */}
        {(isVerified || (isPending && showDualPreview)) && (
          <ProgramQuickBookingBox
            target={{ type: 'PROGRAM', programCode }}
            statusMode={isVerified ? 'VERIFIED' : 'PREVIEW'}
          />
        )}

        {/* Dải 4 thẻ quyền lợi chuẩn hóa cho CẢ 3 chương trình */}
        {isStateAware && (
          <section className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 text-center">
              {BENEFIT_STRIP_BY_PROGRAM[programCode].map((card) => (
                <div
                  key={`${programCode}-${card.big}`}
                  className="rounded-2xl bg-white border border-[#b8d7e0] p-4 shadow-2xs space-y-1"
                >
                  <div className="text-[28px] font-extrabold text-[#006885] leading-none">
                    {card.big}
                  </div>
                  <p className="text-[11.5px] text-[#334155] leading-snug">{card.sub}</p>
                </div>
              ))}
            </div>

            {/* Khối Phụ huynh du học chỉ hiển thị khi CHƯA xác thực */}
            {programCode === 'LOTUSTUDENTS' && isUnenrolled && (
              <div className="rounded-2xl bg-[#fdf8e6] border border-[#ecd590] p-5 flex flex-wrap items-center justify-between gap-4 text-[13px] text-[#4a3b14]">
                <div className="space-y-1 max-w-2xl">
                  <div className="font-bold text-[#9b5d0d]">
                    Dành cho Phụ huynh chuẩn bị cho con đi du học
                  </div>
                  <p className="leading-relaxed">
                    Phụ huynh có thể tự tạo tài khoản Bông Sen Vàng miễn phí bằng đúng Họ tên, Ngày sinh của học sinh (15–31 tuổi), tải Thẻ sinh viên / Thẻ SV điện tử / Giấy báo nhập học (hoặc kèm ảnh VNeID mức 2 với công dân VN) để hưởng thêm 01 kiện 23kg và cam kết <strong>miễn phí hoàn vé nếu bị từ chối thị thực</strong>.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleOpenEnroll}
                  className="shrink-0 rounded-xl bg-[#006885] hover:bg-[#005066] text-white px-4 py-2 text-xs font-bold"
                >
                  Tự đăng ký miễn phí
                </button>
              </div>
            )}
          </section>
        )}

        {/* Khối xem trước giá cho khách chưa đăng ký / cần cập nhật (khi bật giá kép) */}
        {isStateAware && showDualPreview && (isUnenrolled || needsUpdate) && (
          <div className="space-y-2">
            <h2 className="text-lg font-bold text-[#292929]">
              Tìm chuyến bay &amp; xem trước giá {programEntry.name}
            </h2>
            <ProgramQuickBookingBox
              target={{ type: 'PROGRAM', programCode }}
              statusMode="PREVIEW"
              compact
            />
          </div>
        )}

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
                <span className="mt-1.5 h-2 w-2 rounded-full bg-[#006885] shrink-0" />
                <span>{h}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Ẩn hướng dẫn 4 bước đăng ký với hội viên đã xác thực */}
        {!isVerified && (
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
        )}

        <section className="rounded-2xl bg-white border border-slate-200 p-6 shadow-xs space-y-3">
          <h2 className="text-xl font-bold text-[#292929] mb-2">
            Câu hỏi thường gặp ({programEntry.name})
          </h2>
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

      <FastTrackEnrollDrawer
        open={drawerOpen}
        initialProgram={programCode}
        onClose={() => setDrawerOpen(false)}
        onSuccess={(code) => {
          pushToast({
            type: 'success',
            title: `Đã gửi hồ sơ ${LOTUS_PROGRAMS[code].name}`,
            description: 'Trang đã tự động cập nhật theo trạng thái hồ sơ mới.',
          });
        }}
      />
    </MainLayout>
  );
};
