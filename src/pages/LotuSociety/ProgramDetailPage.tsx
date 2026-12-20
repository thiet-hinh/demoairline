import React, { useEffect, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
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
import { ProgramQuickBookingBox } from '../../components/booking/ProgramQuickBookingBox';
import { LotusProgramCode } from '../../types';
import { formatDateVN } from '../../utils/dateUtils';

const BENEFIT_STRIP_BY_PROGRAM: Record<
  LotusProgramCode,
  { big: string; sub: string }[]
> = {
  LOTUSTUDENTS: [
    { big: '-10%', sub: 'Giảm giá vé trên hành trình nội địa và quốc tế đủ điều kiện' },
    { big: '+23kg', sub: 'Tặng 01 kiện hành lý ký gửi miễn phí & giảm đến 50% mua thêm' },
    { big: '0đ', sub: 'Miễn phí đổi vé lần đầu (ngày/hành trình) & hoàn vé trượt thị thực' },
    { big: '-20%', sub: 'Mã giảm giá cho lần đặt vé tiếp theo sau khi hoàn thành chuyến bay' },
  ],
  LOTUSYOUTH: [
    { big: '-10%', sub: 'Giảm giá vé trên hành trình nội địa và quốc tế đủ điều kiện' },
    { big: '12–25', sub: 'Xác thực độ tuổi nhanh bằng CCCD, Hộ chiếu hoặc VNeID mức 2' },
    { big: '0đ', sub: 'Miễn phí đổi vé lần đầu (ngày/hành trình) & hoàn vé trượt thị thực' },
    { big: '-50%', sub: 'Giảm đến 50% hành lý/chọn chỗ mua thêm & tặng mã -20% sau bay' },
  ],
  LOTUSOCIATES: [
    { big: '10–15%', sub: 'Giảm giá vé nội địa và quốc tế đủ điều kiện tùy hạng chỗ' },
    { big: '9 khách', sub: 'Áp dụng cho nhân viên và người thân đi cùng trên một mã đặt chỗ' },
    { big: 'Email', sub: 'Xác thực nhanh bằng email công ty, không cần tải hợp đồng lao động' },
    { big: '-50%', sub: 'Giảm 20–50% hành lý/chọn chỗ mua thêm & tặng mã -20% sau bay' },
  ],
};

const CONDITIONS_BY_PROGRAM: Record<
  LotusProgramCode,
  { title: string; body: string }[]
> = {
  LOTUSTUDENTS: [
    {
      title: 'Đối tượng & Giấy tờ cần mang',
      body: 'Học sinh, sinh viên từ 15 đến 31 tuổi có Thẻ học sinh/sinh viên, Thẻ sinh viên điện tử, Giấy báo nhập học, Visa du học hoặc Xác nhận khóa học chính quy (≥ 3 tháng). Mang bản gốc hoặc ảnh VNeID mức 2 khi làm thủ tục tại sân bay.',
    },
    {
      title: 'Hành trình & Hạng giá vé',
      body: 'Áp dụng cho các chuyến bay nội địa và quốc tế do Vietnam Airlines Group khai thác trên các hạng Phổ thông Đặc biệt Tiêu chuẩn, Phổ thông Tiêu chuẩn và Phổ thông Tiết kiệm (một chiều hoặc khứ hồi, tối đa 01 khách chính chủ/mã đặt chỗ).',
    },
    {
      title: 'Đổi vé, Hoàn vé & Cao điểm',
      body: 'Miễn lệ phí đổi vé lần đầu (chỉ thu chênh lệch giá vé nếu có) và miễn phí hoàn vé khi bị từ chối thị thực du học. Giai đoạn cao điểm Hè/Tết vẫn giữ trọn +01 kiện 23kg và miễn phí đổi vé lần đầu.',
    },
  ],
  LOTUSYOUTH: [
    {
      title: 'Đối tượng & Giấy tờ cần mang',
      body: 'Hội viên Bông Sen Vàng từ 12 đến 25 tuổi xác thực bằng CCCD, Hộ chiếu còn hiệu lực, Giấy khai sinh (dưới 14 tuổi) hoặc VNeID mức 2. Không yêu cầu thẻ học sinh/sinh viên.',
    },
    {
      title: 'Hành trình & Hạng giá vé',
      body: 'Áp dụng cho các chuyến bay nội địa và quốc tế do Vietnam Airlines Group khai thác trên các hạng Phổ thông Đặc biệt Tiêu chuẩn, Phổ thông Tiêu chuẩn và Phổ thông Tiết kiệm (01 khách chính chủ/mã đặt chỗ).',
    },
    {
      title: 'Đổi vé, Hoàn vé & Cao điểm',
      body: 'Miễn lệ phí đổi vé lần đầu (ngày bay hoặc hành trình) và miễn phí hoàn vé khi bị từ chối thị thực. Trong giai đoạn cao điểm Hè/Tết, giá vé hiển thị theo mức giá công bố trên website.',
    },
  ],
  LOTUSOCIATES: [
    {
      title: 'Đối tượng áp dụng',
      body: 'Cán bộ, nhân viên và người thân của các doanh nghiệp, hiệp hội, khu công nghiệp và đơn vị đối tác. Xác thực trực tuyến qua email công ty, gia hạn định kỳ 6 tháng/lần.',
    },
    {
      title: 'Hành trình & Số lượng khách',
      body: 'Áp dụng cho các hành trình nội địa và quốc tế đủ điều kiện do Vietnam Airlines Group khai thác. Mỗi mã đặt chỗ tối đa 09 hành khách và cần có ít nhất 01 nhân viên đã xác thực đi cùng.',
    },
    {
      title: 'Dịch vụ bổ trợ & Hoàn vé',
      body: 'Giảm 20–50% khi mua trước hành lý ký gửi và chọn chỗ ngồi. Miễn phí hoàn vé khi bị từ chối thị thực theo quy định và tặng mã giảm giá 20% sau khi hoàn thành chuyến bay.',
    },
  ],
};

export const ProgramDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { hash } = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { updateSearchCriteria } = useBooking();
  const { dsmLayout, openLoginModal, pushToast } = useDemoControl();
  const { getRegistrationForProgram, isProgramAutoVerifying } = useLotuSociety();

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

  useEffect(() => {
    if (!hash) return;
    const targetId = hash.replace('#', '');
    const timer = window.setTimeout(() => {
      const el = document.getElementById(targetId);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
    return () => window.clearTimeout(timer);
  }, [hash, slug]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const isStateAware = dsmLayout.activePreset !== 'VNA_CURRENT';
  const showDualPreview = dsmLayout.placements.enableUnifiedDualPrice;
  const canHoldWhenPending =
    dsmLayout.placements.enableConditionalPnrHold && programEntry?.code !== 'LOTUSOCIATES';

  useEffect(() => {
    if (!programEntry) return;
    if (searchParams.get('enroll') === '1' && currentUser && isStateAware) {
      const currentReg = getRegistrationForProgram(programEntry.code);
      if (!currentReg || currentReg.status !== 'VERIFIED') {
        setDrawerOpen(true);
      }
      const nextParams = new URLSearchParams(searchParams);
      nextParams.delete('enroll');
      setSearchParams(nextParams, { replace: true });
    }
  }, [searchParams, setSearchParams, currentUser, isStateAware, programEntry, getRegistrationForProgram]);

  if (!programEntry) {
    return (
      <MainLayout>
        <TopUtilityOverlay variant="inline" />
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
  const isAutoVerifying = isStateAware && isProgramAutoVerifying(programCode);
  const isVerified = isStateAware && status === 'VERIFIED';
  const isPending = isStateAware && status === 'PENDING' && !isAutoVerifying;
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
      const nextQuery = refQuery ? `${refQuery}&enroll=1` : '?enroll=1';
      openLoginModal(`/lotusociety/${programEntry.slug}${nextQuery}`);
      return;
    }
    setDrawerOpen(true);
  };

  const handleBrowseReferenceFares = () => {
    updateSearchCriteria({
      useLotuSociety: true,
      selectedProgramCode: programCode,
      passengers: { ADULT: 1, SENIOR: 0, CHILD: 0, INFANT: 0 },
    });
    navigate(ROUTES.LOTUSOCIETY_PORTAL);
  };

  const processSteps = isVerified
    ? [
        {
          step: 'Bước 1',
          title: 'Tìm & chọn chuyến bay',
          desc: `Đặt vé ngay ở khung tìm chuyến bên dưới để tự động áp dụng ưu đãi ${programEntry.name}.`,
        },
        {
          step: 'Bước 2',
          title: 'Nhận quyền lợi tự động',
          desc:
            programCode === 'LOTUSTUDENTS'
              ? 'Giá giảm 10% và +01 kiện hành lý 23kg được cộng tự động trên vé.'
              : 'Mức giá ưu đãi và giảm phí dịch vụ bổ trợ được áp dụng trực tiếp khi chọn vé.',
        },
        {
          step: 'Bước 3',
          title: 'Mang giấy tờ khi bay',
          desc:
            programCode === 'LOTUSOCIATES'
              ? 'Xuất trình CCCD/Hộ chiếu trùng khớp thông tin đặt chỗ khi làm thủ tục tại sân bay.'
              : 'Mang theo giấy tờ xác nhận còn hiệu lực (hoặc VNeID mức 2) để đối chiếu tại sân bay.',
        },
        {
          step: 'Bước 4',
          title: 'Nhận mã giảm 20%',
          desc: 'Sau khi hoàn thành chuyến bay đủ điều kiện, nhận mã ưu đãi cho lần đặt vé tiếp theo.',
        },
      ]
    : [
        {
          step: 'Bước 1',
          title: 'Hội viên Bông Sen Vàng',
          desc: 'Đăng ký hoặc đăng nhập tài khoản Lotusmiles miễn phí.',
        },
        {
          step: 'Bước 2',
          title: 'Chọn chương trình',
          desc: `Mở trang ưu đãi ${programEntry.name} và bấm đăng ký.`,
        },
        {
          step: 'Bước 3',
          title: programCode === 'LOTUSOCIATES' ? 'Xác thực email công ty' : 'Tải giấy tờ xác nhận',
          desc:
            programCode === 'LOTUSOCIATES'
              ? 'Chọn doanh nghiệp đối tác và nhập mã xác thực gửi về email công ty.'
              : 'Tải lên hình ảnh rõ nét để hệ thống kiểm tra và kích hoạt ưu đãi.',
        },
        {
          step: 'Bước 4',
          title: 'Đặt vé hưởng ưu đãi',
          desc: 'Tìm chuyến bay ngay trên trang này để áp dụng mức giá và quyền lợi tự động.',
        },
      ];

  return (
    <MainLayout>
      {/* Thanh tiện ích nằm trên nền trắng riêng, không đè lên chữ trong Hero Banner */}
      <TopUtilityOverlay variant="inline" />

      <section className="bg-gradient-to-r from-[#2b89a2] via-[#006885] to-[#004457] text-white">
        <div className="max-w-[1090px] mx-auto w-full px-4 sm:px-8 py-9 sm:py-11 grid grid-cols-1 md:grid-cols-12 gap-7 items-center">
          <div className="md:col-span-5">
            <img
              src={heroImg}
              alt={programEntry.name}
              referrerPolicy="no-referrer"
              className="rounded-2xl shadow-lg max-h-52 w-full object-cover border border-white/25"
            />
          </div>
          <div className="md:col-span-7 space-y-3.5">
            <h1 className="text-3xl sm:text-[40px] font-bold leading-tight">
              {programEntry.name}
            </h1>
            <p className="text-sm sm:text-[15px] text-[#e1f1f5] leading-relaxed">
              {programEntry.tagline}
            </p>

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
                    <span className="text-[#dceff4]">
                      • Hiệu lực đến {formatDateVN(reg.expiresAt)}
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => scrollToSection('chi-tiet')}
                    className="rounded-full bg-white text-[#005066] hover:bg-[#f2f7f9] px-5 py-2 text-xs font-bold transition"
                  >
                    Xem chi tiết chương trình
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate(`/account/lotusociety/${programEntry.slug}`)}
                    className="rounded-full border border-white/70 hover:bg-white/15 px-5 py-2 text-xs font-semibold text-white transition"
                  >
                    Quản lý / Gia hạn hồ sơ
                  </button>
                </div>
              </div>
            )}

            {/* Trạng thái 2A-AUTO: ĐANG KIỂM TRA TỰ ĐỘNG */}
            {isAutoVerifying && (
              <div className="space-y-3 pt-1">
                <div className="rounded-xl bg-white/15 border border-white/30 text-white px-4 py-2.5 text-xs font-semibold max-w-lg leading-relaxed">
                  Đang kiểm tra và kích hoạt ưu đãi {programEntry.name}... Vui lòng đợi trong giây lát.
                </div>
              </div>
            )}

            {/* Trạng thái 2A: ĐANG CHỜ DUYỆT */}
            {isPending && (
              <div className="space-y-3 pt-1">
                <div className="rounded-xl bg-[#fcf5c5] text-[#6d3d16] px-4 py-2.5 text-xs font-semibold max-w-lg leading-relaxed">
                  Hồ sơ {programEntry.name} đang được xét duyệt.
                  {canHoldWhenPending
                    ? ' Quý khách có thể tìm chuyến bên dưới và giữ chỗ trong 24 giờ chờ kết quả.'
                    : ' Kết quả xét duyệt sẽ hiển thị tại Chuông thông báo và email.'}
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => scrollToSection('chi-tiet')}
                    className="rounded-full bg-white text-[#005066] hover:bg-[#f2f7f9] px-5 py-2 text-xs font-bold transition"
                  >
                    Xem chi tiết chương trình
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate(`/account/lotusociety/${programEntry.slug}`)}
                    className="rounded-full border border-white/70 hover:bg-white/15 px-5 py-2 text-xs font-semibold text-white transition"
                  >
                    Theo dõi hồ sơ
                  </button>
                </div>
              </div>
            )}

            {/* Trạng thái 2B: CẦN CẬP NHẬT / HẾT HẠN */}
            {needsUpdate && (
              <div className="space-y-3 pt-1">
                <div className="rounded-xl bg-rose-50 border border-rose-200 text-rose-900 px-4 py-2.5 text-xs max-w-lg">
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
                    Cập nhật hồ sơ ngay
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToSection('chi-tiet')}
                    className="rounded-full border border-white/70 hover:bg-white/15 px-5 py-2 text-xs font-semibold text-white transition"
                  >
                    Xem chi tiết chương trình
                  </button>
                </div>
              </div>
            )}

            {/* Trạng thái 3: CHƯA ĐĂNG NHẬP / CHƯA ĐĂNG KÝ */}
            {isStateAware && isUnenrolled && (
              <div className="space-y-2.5 pt-1">
                <div className="flex flex-wrap items-center gap-3">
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
                      onClick={() =>
                        navigate(
                          `${ROUTES.REGISTER}?returnUrl=${encodeURIComponent(
                            `/lotusociety/${programEntry.slug}?enroll=1`
                          )}`
                        )
                      }
                      className="rounded-full border border-white/70 hover:bg-white/15 px-5 py-2 text-xs font-semibold text-white transition"
                    >
                      Tạo tài khoản Bông Sen Vàng
                    </button>
                  )}
                </div>
                {showDualPreview && (
                  <div>
                    <button
                      type="button"
                      onClick={handleBrowseReferenceFares}
                      className="text-xs font-semibold text-[#e1f1f5] underline hover:text-white transition"
                    >
                      Tham khảo lịch bay &amp; giá dự kiến ›
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      <div className="max-w-[1090px] mx-auto px-4 sm:px-8 py-8 space-y-8">
        <div className="text-xs text-[#555555] flex flex-wrap items-center gap-2">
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

        {/* Khối Đặt vé nhanh chỉ mở sau khi ĐÃ XÁC THỰC (Bản Mới 1 & 2) hoặc ĐANG CHỜ DUYỆT hỗ trợ giữ chỗ 24h (Bản Mới 2) */}
        {(isVerified || (isPending && canHoldWhenPending)) && (
          <div id="dat-ve" className="scroll-mt-6">
            <ProgramQuickBookingBox
              target={{ type: 'PROGRAM', programCode }}
              statusMode={isVerified ? 'VERIFIED' : 'PREVIEW'}
              hideStatusBadge={isVerified}
            />
          </div>
        )}

        {/* Toàn bộ Chi tiết chương trình luôn hiển thị cho mọi trạng thái */}
        <div id="chi-tiet" className="scroll-mt-6 space-y-8">
          {/* Quyền lợi ưu đãi (thống nhất 1 khung 4 thẻ, không lặp lại danh sách bên dưới) */}
          <section className="space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-xl font-bold text-[#292929]">
                Quyền lợi ưu đãi {programEntry.name}
              </h2>
              <span className="text-xs text-[#555555]">
                Áp dụng cho hội viên Bông Sen Vàng đã xác thực
              </span>
            </div>

            {isStateAware ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 text-center">
                {BENEFIT_STRIP_BY_PROGRAM[programCode].map((card) => (
                  <div
                    key={`${programCode}-${card.big}`}
                    className="rounded-2xl bg-white border border-[#b8d7e0] p-4 shadow-2xs space-y-1.5"
                  >
                    <div className="text-[28px] font-extrabold text-[#006885] leading-none">
                      {card.big}
                    </div>
                    <p className="text-[12px] text-[#334155] leading-snug">{card.sub}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-2xl bg-white border border-slate-200 p-6 shadow-xs">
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
            )}
          </section>

          {/* Điều kiện áp dụng & Lưu ý khi bay (bố cục 3 cột chuẩn VNA) */}
          <section className="rounded-2xl bg-white border border-slate-200 p-6 shadow-xs space-y-4">
            <h2 className="text-xl font-bold text-[#292929]">
              Điều kiện áp dụng &amp; Lưu ý khi bay
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {CONDITIONS_BY_PROGRAM[programCode].map((cond) => (
                <div
                  key={cond.title}
                  className="rounded-xl bg-[#f8fbfc] border border-[#dbe6ea] p-4 space-y-1.5"
                >
                  <div className="text-[14px] font-bold text-[#005066]">{cond.title}</div>
                  <p className="text-[12.5px] text-[#334155] leading-relaxed">{cond.body}</p>
                </div>
              ))}
            </div>

            {programCode === 'LOTUSTUDENTS' && (
              <div className="rounded-xl bg-[#fdf8e6] border border-[#ecd590] p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 text-[13px] text-[#4a3b14]">
                <div className="space-y-1 max-w-2xl">
                  <div className="font-bold text-[#9b5d0d]">
                    Dành cho Phụ huynh &amp; Du học sinh
                  </div>
                  <p className="leading-relaxed">
                    Phụ huynh có thể đăng ký tài khoản Bông Sen Vàng miễn phí bằng đúng Họ tên, Ngày sinh của học sinh (15–31 tuổi) và tải giấy tờ học tập (hoặc kèm VNeID mức 2) để nhận thêm 01 kiện hành lý 23kg cùng chính sách <strong>miễn phí hoàn vé nếu bị từ chối thị thực</strong>.
                  </p>
                </div>
                {isUnenrolled && (
                  <button
                    type="button"
                    onClick={handleOpenEnroll}
                    className="shrink-0 rounded-xl bg-[#006885] hover:bg-[#005066] text-white px-4 py-2 text-xs font-bold"
                  >
                    Đăng ký ngay
                  </button>
                )}
              </div>
            )}
          </section>

          {/* Quy trình đăng ký / sử dụng ưu đãi (luôn hiển thị rõ ràng) */}
          <section className="rounded-2xl bg-white border border-slate-200 p-6 shadow-xs">
            <h2 className="text-xl font-bold text-[#292929] mb-4">
              {isVerified ? 'Quy trình đặt vé & sử dụng ưu đãi' : 'Hướng dẫn đăng ký & mua vé'}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
              {processSteps.map((s) => (
                <div key={s.step} className="rounded-xl border border-[#cce1e7] bg-[#f2f7f9]/50 p-4">
                  <div className="text-[11px] font-bold text-[#006885] uppercase">{s.step}</div>
                  <div className="text-sm font-bold text-[#292929] mt-1">{s.title}</div>
                  <p className="text-slate-600 mt-1 leading-relaxed">{s.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Câu hỏi thường gặp */}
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
                  {isOpen && (
                    <div className="px-4 py-3 text-xs text-slate-700 leading-relaxed">{f.a}</div>
                  )}
                </div>
              );
            })}
          </section>
        </div>
      </div>

      <FastTrackEnrollDrawer
        open={drawerOpen}
        initialProgram={programCode}
        sourceContext="PROGRAM"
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
