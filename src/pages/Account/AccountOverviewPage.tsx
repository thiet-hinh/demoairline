import React, { useEffect, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Plane } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { VNA_ASSETS } from '../../config/dsmLayoutConfig';
import { LOTUS_PROGRAMS } from '../../constants/lotusPrograms';
import { ROUTES } from '../../constants/routes';
import { useAuth } from '../../contexts/AuthContext';
import { useBooking } from '../../contexts/BookingContext';
import { useDemoControl } from '../../contexts/DemoControlContext';
import { useLotuSociety } from '../../contexts/LotuSocietyContext';
import { AccountLayout } from '../../layouts/AccountLayout';
import { formatDateVN } from '../../utils/dateUtils';
import { formatVND } from '../../utils/formatters';

type AccountTabId = 'OVERVIEW' | 'ACTIVITY' | 'PASSWORD' | 'CLAIM' | 'CALC';

const TIER_PREVIEW_DATA = [
  { key: 'REGISTER', name: 'Đăng ký', img: VNA_ASSETS.CARD_REGISTER, milesReq: 'Hội viên mới / 0 dặm' },
  { key: 'SILVER', name: 'Bạc', img: VNA_ASSETS.CARD_SILVER, milesReq: '1.000 dặm hoặc 1 chặng' },
  { key: 'TITAN', name: 'Titan', img: VNA_ASSETS.CARD_TITAN, milesReq: '15.000 dặm hoặc 20 chặng' },
  { key: 'GOLD', name: 'Vàng', img: VNA_ASSETS.CARD_GOLD, milesReq: '30.000 dặm hoặc 30 chặng' },
  { key: 'PLAT', name: 'Bạch Kim', img: VNA_ASSETS.CARD_PLAT, milesReq: '50.000 dặm hoặc 50 chặng' },
  { key: 'MM', name: 'Million Miler', img: VNA_ASSETS.CARD_MM, milesReq: '1.000.000 dặm tích lũy' },
] as const;

export const AccountOverviewPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { currentUser, currentAccount, addBonusMiles } = useAuth();
  const { getPrimaryActiveRegistration } = useLotuSociety();
  const { bookings } = useBooking();
  const { pushToast } = useDemoControl();

  const paramTab = searchParams.get('tab');
  const [activeTab, setActiveTab] = useState<AccountTabId>(
    paramTab === 'claim'
      ? 'CLAIM'
      : paramTab === 'calc'
        ? 'CALC'
        : paramTab === 'activity'
          ? 'ACTIVITY'
          : paramTab === 'password'
            ? 'PASSWORD'
            : 'OVERVIEW'
  );
  const [copiedCard, setCopiedCard] = useState(false);
  const [selectedTierPreview, setSelectedTierPreview] = useState<string>('SILVER');

  // Tab 3 Password state
  const [oldPwd, setOldPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');

  // Tab 4 Retro claim state
  const [claimFlightNo, setClaimFlightNo] = useState('VN215');
  const [claimTicket, setClaimTicket] = useState('738-2459812340');
  const [claimDate, setClaimDate] = useState('2026-10-12');

  // Tab 5 Calculator state
  const [calcRoute, setCalcRoute] = useState<'HAN-SGN' | 'HAN-DAD' | 'SGN-SIN' | 'HAN-NRT'>('HAN-SGN');
  const [calcCabin, setCalcCabin] = useState<'ECONOMY' | 'PREMIUM' | 'BUSINESS'>('ECONOMY');

  useEffect(() => {
    if (paramTab === 'claim') setActiveTab('CLAIM');
    else if (paramTab === 'calc') setActiveTab('CALC');
    else if (paramTab === 'activity') setActiveTab('ACTIVITY');
    else if (paramTab === 'password') setActiveTab('PASSWORD');
  }, [paramTab]);

  if (!currentUser || !currentAccount) return null;

  const activeReg = getPrimaryActiveRegistration();
  const myBookings = bookings.filter((b) => b.accountId === currentAccount.id);

  const nextTierMilesTarget =
    currentAccount.tier === 'PLATINUM'
      ? 50000
      : currentAccount.tier === 'GOLD'
        ? 50000
        : currentAccount.tier === 'TITANIUM'
          ? 30000
          : 15000;
  const qualProgress = Math.min(1, currentAccount.qualifyingMiles / nextTierMilesTarget);
  const remainingMilesToNext = Math.max(0, nextTierMilesTarget - currentAccount.qualifyingMiles);

  const arcRadius = 72;
  const arcLength = Math.PI * arcRadius;
  const dashOffset = arcLength * (1 - qualProgress);

  const memberSinceMMYYYY = (() => {
    const d = new Date(currentAccount.joinedAt);
    if (Number.isNaN(d.getTime())) return '11/2024';
    return `${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
  })();

  const handleCopyCard = () => {
    navigator.clipboard?.writeText(currentAccount.cardNumber).catch(() => undefined);
    setCopiedCard(true);
    pushToast({
      type: 'success',
      title: 'Đã sao chép số thẻ Bông Sen Vàng',
      description: currentAccount.cardNumber,
    });
    window.setTimeout(() => setCopiedCard(false), 1800);
  };

  const switchTab = (t: AccountTabId) => {
    setActiveTab(t);
    setSearchParams(t === 'OVERVIEW' ? {} : { tab: t.toLowerCase() });
  };

  const estimatedCalcMiles = (() => {
    const baseMap = { 'HAN-SGN': 720, 'HAN-DAD': 450, 'SGN-SIN': 680, 'HAN-NRT': 2280 };
    const multMap = { ECONOMY: 1, PREMIUM: 1.3, BUSINESS: 2.0 };
    return Math.round(baseMap[calcRoute] * multMap[calcCabin]);
  })();

  const topTabs: { id: AccountTabId; label: string }[] = [
    { id: 'OVERVIEW', label: 'Tài khoản' },
    { id: 'ACTIVITY', label: 'Lịch sử hoạt động' },
    { id: 'PASSWORD', label: 'Thay đổi mật khẩu' },
    { id: 'CLAIM', label: 'Yêu cầu cộng dặm' },
    { id: 'CALC', label: 'Tính dặm' },
  ];

  const halfBonus = Math.floor(currentAccount.bonusMiles / 2);

  return (
    <AccountLayout>
      <div className="space-y-8">
        {/* Top 5 Pill Tabs */}
        <div className="flex flex-wrap items-center gap-2.5">
          {topTabs.map((t) => {
            const isActive = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => switchTab(t.id)}
                className={`rounded-full px-5 py-2 text-[14px] transition border ${
                  isActive
                    ? 'bg-[#f2f7f9] border-[#006885] text-[#006885] font-semibold'
                    : 'bg-white border-slate-200 text-[#292929] font-medium hover:border-[#006885]'
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        {activeTab === 'OVERVIEW' && (
          <>
            {/* 1:1 Hero Card Wave Container + Attached Quyền lợi hội viên Strip (steps/887) */}
            <section className="rounded-[16px] bg-white border border-[#dbe6ea] shadow-[0_6px_20px_rgba(0,0,0,0.05)] overflow-hidden">
              {/* Top Wave Hero */}
              <div className="relative rounded-t-[16px] p-6 sm:p-7 overflow-hidden">
                <img
                  src={VNA_ASSETS.CARD_R_BG}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover"
                />

                <div className="relative z-10 grid grid-cols-1 xl:grid-cols-12 gap-7 items-center">
                  {/* Left Column (315px): Digital Card + 6 Tier Thumbnails + Gold CTA */}
                  <div className="xl:col-span-5 space-y-3.5 max-w-[325px] mx-auto xl:mx-0 w-full">
                    {/* Official Lotusmiles Digital Card (card-register.svg already includes LOTUSMILES / REGISTER / NAME / MEMBER SINCE labels) */}
                    <div className="relative rounded-[14px] overflow-hidden aspect-[1.61/1] shadow-lg text-white">
                      <img
                        src={VNA_ASSETS.CARD_REGISTER}
                        alt="Thẻ hội viên Bông Sen Vàng"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />

                      <div className="absolute left-[14px] right-[14px] top-[53%] flex items-center gap-1.5">
                        <span className="font-mono text-[13px] font-bold tracking-wider drop-shadow-xs">
                          {currentAccount.cardNumber}
                        </span>
                        <button
                          type="button"
                          onClick={handleCopyCard}
                          title="Sao chép số thẻ"
                          className="p-0.5 rounded hover:bg-white/20 transition"
                        >
                          {copiedCard ? (
                            <Check className="h-3.5 w-3.5 text-emerald-200" />
                          ) : (
                            <img
                              src={VNA_ASSETS.ICON_COPY_WHITE}
                              alt="Copy"
                              referrerPolicy="no-referrer"
                              className="h-3.5 w-3.5"
                            />
                          )}
                        </button>
                      </div>

                      <div className="absolute left-[14px] right-[14px] top-[70%] font-bold text-[13.5px] tracking-wide uppercase leading-tight drop-shadow-xs truncate">
                        {currentUser.fullNameDisplay}
                      </div>

                      <div className="absolute left-[14px] bottom-[8%] text-[10.5px] font-semibold drop-shadow-xs">
                        {memberSinceMMYYYY}
                      </div>
                    </div>

                    {/* 6 Tier Card Thumbnails */}
                    <div className="flex items-center justify-between gap-1.5">
                      {TIER_PREVIEW_DATA.map((tier) => (
                        <button
                          key={tier.key}
                          type="button"
                          onClick={() => setSelectedTierPreview(tier.key)}
                          title={`${tier.name}: ${tier.milesReq}`}
                          className={`rounded-[4px] overflow-hidden border transition ${
                            selectedTierPreview === tier.key
                              ? 'border-[#006885] ring-2 ring-[#006885]/30 scale-105'
                              : 'border-white/70 opacity-90 hover:opacity-100'
                          }`}
                        >
                          <img
                            src={tier.img}
                            alt={tier.name}
                            referrerPolicy="no-referrer"
                            className="h-[28px] w-[44px] object-cover"
                          />
                        </button>
                      ))}
                    </div>

                    {/* Gold Lấy thưởng ngay CTA (h-43px rounded-12px) */}
                    <button
                      type="button"
                      onClick={() => navigate(ROUTES.BOOKING_FLIGHTS)}
                      className="w-full h-[43px] rounded-[12px] bg-[#dba410] hover:bg-[#c3920e] text-white font-semibold text-[14px] transition shadow-xs"
                    >
                      Lấy thưởng ngay
                    </button>
                  </div>

                  {/* Right Column Over Wave: Tier Upgrade Gauge + Bonus Miles + Expiring Miles */}
                  <div className="xl:col-span-7 flex flex-col justify-between gap-5 text-[#292929]">
                    <div className="text-center space-y-2">
                      <p className="text-[13px] text-[#292929]">
                        Để nâng lên hạng thẻ{' '}
                        <strong>
                          {TIER_PREVIEW_DATA.find((t) => t.key === selectedTierPreview)?.name || 'Bạc'}
                        </strong>
                        , Quý hội viên cần
                      </p>

                      <div className="text-[13px] font-bold text-[#292929]">Dặm xét hạng</div>

                      <div className="relative w-[190px] h-[105px] mx-auto flex items-end justify-center">
                        <svg width="190" height="105" viewBox="0 0 190 105" aria-label="Dặm xét hạng">
                          <path
                            d={`M ${95 - arcRadius} 92 A ${arcRadius} ${arcRadius} 0 0 1 ${95 + arcRadius} 92`}
                            fill="none"
                            stroke="#d5e4e8"
                            strokeWidth="11"
                            strokeLinecap="round"
                          />
                          <path
                            d={`M ${95 - arcRadius} 92 A ${arcRadius} ${arcRadius} 0 0 1 ${95 + arcRadius} 92`}
                            fill="none"
                            stroke="#006885"
                            strokeWidth="11"
                            strokeLinecap="round"
                            strokeDasharray={arcLength}
                            strokeDashoffset={dashOffset}
                          />
                        </svg>
                        <div className="absolute bottom-3 inset-x-0 text-center">
                          <div className="text-[11px] text-[#555555]">Hiện tại</div>
                          <div className="text-[22px] font-bold text-[#292929] leading-tight">
                            {currentAccount.qualifyingMiles.toLocaleString('vi-VN')}
                          </div>
                        </div>
                      </div>

                      <div className="w-[175px] mx-auto flex justify-between text-[11px] text-[#555555] -mt-2">
                        <span>0</span>
                        <span>{nextTierMilesTarget.toLocaleString('vi-VN')}</span>
                      </div>

                      <p className="text-[12px] text-[#555555]">
                        cần thêm <strong className="text-[#dba410]">{remainingMilesToNext.toLocaleString('vi-VN')}</strong>{' '}
                        dặm đến 31/12/2026
                      </p>
                    </div>

                    {/* Bottom 2-column Dặm thưởng & Dặm thưởng sắp hết hạn */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-white/50 text-center">
                      <div className="space-y-1">
                        <div className="text-[13px] font-semibold text-[#292929]">Dặm thưởng</div>
                        <div className="inline-flex items-center justify-center gap-2">
                          <img
                            src={VNA_ASSETS.COIN_ICON}
                            alt="Dặm thưởng"
                            referrerPolicy="no-referrer"
                            className="h-6 w-6 object-contain"
                          />
                          <span className="text-[20px] font-bold text-[#dba410]">
                            {currentAccount.bonusMiles.toLocaleString('vi-VN')}
                          </span>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <div className="text-[13px] font-semibold text-[#292929]">
                          Dặm thưởng sắp hết hạn
                        </div>
                        <div className="flex items-center justify-center gap-5 text-[12px]">
                          <div>
                            <div className="font-bold text-[#dba410]">
                              {halfBonus.toLocaleString('vi-VN')}
                            </div>
                            <div className="text-[10.5px] text-[#555555]">HSD: 30/11/2027</div>
                          </div>
                          <div>
                            <div className="font-bold text-[#dba410]">
                              {(currentAccount.bonusMiles - halfBonus).toLocaleString('vi-VN')}
                            </div>
                            <div className="text-[10.5px] text-[#555555]">HSD: 31/05/2028</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Attached White Bottom Strip: Quyền lợi hội viên */}
              <div className="px-6 py-4 bg-white space-y-3 border-t border-[#e5eef1]">
                <h2 className="text-[15px] font-bold text-[#292929]">
                  Quyền lợi hội viên{' '}
                  <span className="text-[#dba410]">
                    {TIER_PREVIEW_DATA.find((t) => t.key === selectedTierPreview)?.name || 'Bạc'}
                  </span>
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {[
                    {
                      img: VNA_ASSETS.BENEFIT_FLIGHT,
                      label: 'Tích lũy dặm',
                      onClick: () => switchTab('CLAIM'),
                    },
                    {
                      img: VNA_ASSETS.BENEFIT_BAG,
                      label: 'Đổi dặm lấy thưởng',
                      onClick: () => navigate(ROUTES.BOOKING_FLIGHTS),
                    },
                    {
                      img: VNA_ASSETS.BENEFIT_FAMILY,
                      label: 'Tham gia Tài khoản gia đình',
                      onClick: () =>
                        pushToast({
                          type: 'info',
                          title: 'Tài khoản Gia đình Lotusmiles',
                          description: 'Gộp dặm thưởng cùng người thân để đổi vé nhanh hơn.',
                        }),
                    },
                  ].map((b) => (
                    <button
                      key={b.label}
                      type="button"
                      onClick={b.onClick}
                      className="flex items-center gap-3 text-left p-2 rounded-[10px] hover:bg-[#f2f7f9] transition"
                    >
                      <img
                        src={b.img}
                        alt={b.label}
                        referrerPolicy="no-referrer"
                        className="h-8 w-8 object-contain shrink-0"
                      />
                      <span className="text-[13px] font-semibold text-[#292929]">{b.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {/* Dấu ấn của tôi (1:1 radial gradient banner) */}
            <section className="space-y-2.5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-[20px] font-bold text-[#292929]">Dấu ấn của tôi</h2>
                  <p className="text-[12.5px] text-[#555555]">
                    Nhìn lại 12 tháng cất cánh rực rỡ
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    pushToast({
                      type: 'success',
                      title: 'Đã sao chép liên kết chia sẻ Dấu ấn Lotusmiles',
                    })
                  }
                  className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#006885] hover:underline"
                >
                  <img
                    src={VNA_ASSETS.SHARE_ICON}
                    alt="Chia sẻ"
                    referrerPolicy="no-referrer"
                    className="h-4 w-4"
                  />
                  <span>Chia sẻ</span>
                </button>
              </div>

              <div
                style={{
                  backgroundImage:
                    'radial-gradient(120.54% 287.83% at -10.12% -53.63%, rgb(243, 251, 255) 15.01%, rgb(209, 239, 246) 100%)',
                }}
                className="rounded-[16px] p-6 relative overflow-hidden space-y-2 border border-[#cfe7f0]"
              >
                <img
                  src={VNA_ASSETS.ACHIEVE_LOTUS_BG}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="absolute right-0 bottom-0 h-[145px] opacity-55 pointer-events-none"
                />
                <div className="relative z-10 text-[16px] font-bold text-[#292929]">
                  Kể từ khi đồng hành cùng chương trình Bông Sen Vàng
                </div>
                <p className="relative z-10 text-[12.5px] text-[#555555]">
                  Quý Hội viên đã tích lũy dặm thưởng qua {currentAccount.qualifyingSegments} chặng bay ({myBookings.length} đặt chỗ) và trải nghiệm dịch vụ cực chất
                </p>
                <div className="relative z-10 pt-2 flex items-center gap-2.5 text-[20px] font-bold text-[#006885]">
                  <img
                    src={VNA_ASSETS.ACHIEVE_MEDAL}
                    alt="Huy chương"
                    referrerPolicy="no-referrer"
                    className="h-8 w-8 object-contain"
                  />
                  <span>{currentAccount.bonusMiles.toLocaleString('vi-VN')} Dặm thưởng</span>
                </div>
              </div>
            </section>

            {/* Ưu đãi của tôi (Horizontal thumbnail + Tìm hiểu thêm #006885 pills) */}
            <section id="uu-dai" className="space-y-4">
              <h2 className="text-[20px] font-bold text-[#292929]">Ưu đãi của tôi</h2>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  {
                    img: VNA_ASSETS.PROMO_CONNECT,
                    title: 'Kết nối hội viên',
                    desc: activeReg
                      ? `Đang dùng ${LOTUS_PROGRAMS[activeReg.programCode].name}`
                      : 'Tích thêm dặm thưởng & LotuSociety',
                    onClick: () => navigate(ROUTES.ACCOUNT_LOTUSOCIETY),
                  },
                  {
                    img: VNA_ASSETS.PROMO_FAMILY,
                    title: 'Tài khoản gia đình',
                    desc: 'Ưu đãi các ngày cuối tuần',
                    onClick: () =>
                      pushToast({
                        type: 'info',
                        title: 'Tài khoản Gia đình Lotusmiles',
                        description: 'Gộp dặm thưởng cả gia đình để đổi vé thưởng nhanh chóng hơn.',
                      }),
                  },
                  {
                    img: VNA_ASSETS.PROMO_FRIDAY,
                    title: 'FridaySmiles',
                    desc: 'Giảm giá các sản phẩm lấy thưởng',
                    onClick: () => navigate(ROUTES.BOOK_TICKETS),
                  },
                ].map((card) => (
                  <div
                    key={card.title}
                    className="rounded-[14px] bg-white border border-[#e5eef1] p-3 flex items-center gap-3.5 shadow-2xs hover:border-[#006885] transition"
                  >
                    <img
                      src={card.img}
                      alt={card.title}
                      referrerPolicy="no-referrer"
                      className="h-[96px] w-[90px] rounded-[10px] object-cover shrink-0"
                    />
                    <div className="flex-1 min-w-0 space-y-1.5">
                      <div className="text-[14px] font-bold text-[#292929] truncate">
                        {card.title}
                      </div>
                      <p className="text-[12px] text-[#555555] line-clamp-2 leading-snug">
                        {card.desc}
                      </p>
                      <button
                        type="button"
                        onClick={card.onClick}
                        className="h-[30px] px-3.5 rounded-[12px] bg-[#006885] hover:bg-[#005066] text-white text-[12.5px] font-semibold transition"
                      >
                        Tìm hiểu thêm
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-2 text-slate-400">
                <ChevronLeft className="h-4 w-4 cursor-pointer hover:text-[#006885]" />
                <ChevronRight className="h-4 w-4 cursor-pointer hover:text-[#006885]" />
              </div>
            </section>
          </>
        )}

        {activeTab === 'ACTIVITY' && (
          <section className="rounded-[16px] bg-white border border-[#dbe6ea] p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <h2 className="text-[20px] font-semibold text-[#292929]">
                Lịch sử hoạt động &amp; Đặt chỗ
              </h2>
              <button
                type="button"
                onClick={() => navigate(ROUTES.ACCOUNT_BOOKINGS)}
                className="rounded-[12px] bg-[#006885] text-white text-[13px] font-semibold px-4 py-2"
              >
                Mở Quản lý đặt chỗ (PNR)
              </button>
            </div>
            {myBookings.length === 0 ? (
              <div className="text-center py-8 text-[13px] text-[#555555] space-y-2">
                <Plane className="h-8 w-8 text-slate-300 mx-auto" />
                <p>Chưa có giao dịch đặt vé mới trong phiên demo này.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {myBookings.map((b) => (
                  <div
                    key={b.id}
                    className="rounded-[12px] border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3 text-[13px]"
                  >
                    <div>
                      <div className="font-bold text-[#006885]">
                        PNR {b.pnrCode} • {b.outboundFlight.originCode} →{' '}
                        {b.outboundFlight.destinationCode}
                      </div>
                      <div className="text-[12px] text-[#555555]">
                        {b.outboundFlight.flightNumber} • Ngày{' '}
                        {formatDateVN(b.outboundFlight.departureDate)} • +{b.milesEarned} dặm
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-[#292929]">
                        {formatVND(b.pricing.grandTotalVND)}
                      </div>
                      <span className="text-[11px] font-semibold text-emerald-700">{b.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {activeTab === 'PASSWORD' && (
          <section className="rounded-[16px] bg-white border border-[#dbe6ea] p-6 max-w-xl space-y-4">
            <h2 className="text-[20px] font-semibold text-[#292929]">Thay đổi mật khẩu</h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!oldPwd || newPwd.length < 6 || newPwd !== confirmPwd) {
                  pushToast({
                    type: 'error',
                    title: 'Vui lòng kiểm tra lại mật khẩu nhập vào (tối thiểu 6 ký tự).',
                  });
                  return;
                }
                setOldPwd('');
                setNewPwd('');
                setConfirmPwd('');
                pushToast({
                  type: 'success',
                  title: 'Đã cập nhật mật khẩu đăng nhập (Mô phỏng Demo)',
                });
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-[13px] font-semibold text-[#292929] mb-1">
                  Mật khẩu hiện tại *
                </label>
                <input
                  type="password"
                  value={oldPwd}
                  onChange={(e) => setOldPwd(e.target.value)}
                  className="w-full rounded-[8px] border border-slate-300 px-3.5 py-2.5 text-[14px]"
                />
              </div>
              <div>
                <label className="block text-[13px] font-semibold text-[#292929] mb-1">
                  Mật khẩu mới *
                </label>
                <input
                  type="password"
                  value={newPwd}
                  onChange={(e) => setNewPwd(e.target.value)}
                  className="w-full rounded-[8px] border border-slate-300 px-3.5 py-2.5 text-[14px]"
                />
              </div>
              <div>
                <label className="block text-[13px] font-semibold text-[#292929] mb-1">
                  Nhập lại mật khẩu mới *
                </label>
                <input
                  type="password"
                  value={confirmPwd}
                  onChange={(e) => setConfirmPwd(e.target.value)}
                  className="w-full rounded-[8px] border border-slate-300 px-3.5 py-2.5 text-[14px]"
                />
              </div>
              <button
                type="submit"
                className="rounded-[12px] bg-[#006885] hover:bg-[#00536a] text-white font-semibold text-[14px] px-7 py-2.5"
              >
                Lưu thay đổi
              </button>
            </form>
          </section>
        )}

        {activeTab === 'CLAIM' && (
          <section className="rounded-[16px] bg-white border border-[#dbe6ea] p-6 max-w-xl space-y-4">
            <h2 className="text-[20px] font-semibold text-[#292929]">Yêu cầu cộng dặm bổ sung</h2>
            <p className="text-[13px] text-[#555555]">
              Nhập thông tin chuyến bay Vietnam Airlines đã thực hiện trong vòng 6 tháng để cộng dặm xét hạng &amp; dặm thưởng (Demo cộng ngay +500 dặm).
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                addBonusMiles(currentAccount.id, 500);
                pushToast({
                  type: 'success',
                  title: 'Yêu cầu cộng dặm thành công (+500 dặm)',
                  description: `Chuyến bay ${claimFlightNo} • Số vé ${claimTicket}`,
                });
              }}
              className="space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[13px] font-semibold text-[#292929] mb-1">
                    Số hiệu chuyến bay *
                  </label>
                  <input
                    type="text"
                    value={claimFlightNo}
                    onChange={(e) => setClaimFlightNo(e.target.value.toUpperCase())}
                    className="w-full rounded-[8px] border border-slate-300 px-3.5 py-2.5 text-[14px]"
                  />
                </div>
                <div>
                  <label className="block text-[13px] font-semibold text-[#292929] mb-1">
                    Ngày bay *
                  </label>
                  <input
                    type="date"
                    value={claimDate}
                    onChange={(e) => setClaimDate(e.target.value)}
                    className="w-full rounded-[8px] border border-slate-300 px-3.5 py-2.5 text-[14px]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[13px] font-semibold text-[#292929] mb-1">
                  Số vé điện tử (13 chữ số bắt đầu bằng 738-) *
                </label>
                <input
                  type="text"
                  value={claimTicket}
                  onChange={(e) => setClaimTicket(e.target.value)}
                  className="w-full rounded-[8px] border border-slate-300 px-3.5 py-2.5 text-[14px] font-mono"
                />
              </div>
              <button
                type="submit"
                className="rounded-[12px] bg-[#006885] hover:bg-[#00536a] text-white font-semibold text-[14px] px-7 py-2.5"
              >
                Gửi yêu cầu cộng dặm
              </button>
            </form>
          </section>
        )}

        {activeTab === 'CALC' && (
          <section className="rounded-[16px] bg-white border border-[#dbe6ea] p-6 max-w-xl space-y-5">
            <h2 className="text-[20px] font-semibold text-[#292929]">Công cụ tính dặm Lotusmiles</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[13px] font-semibold text-[#292929] mb-1">
                  Chặng bay
                </label>
                <select
                  value={calcRoute}
                  onChange={(e) => setCalcRoute(e.target.value as typeof calcRoute)}
                  className="w-full rounded-[8px] border border-slate-300 px-3.5 py-2.5 text-[14px] bg-white"
                >
                  <option value="HAN-SGN">Hà Nội (HAN) – TP.HCM (SGN)</option>
                  <option value="HAN-DAD">Hà Nội (HAN) – Đà Nẵng (DAD)</option>
                  <option value="SGN-SIN">TP.HCM (SGN) – Singapore (SIN)</option>
                  <option value="HAN-NRT">Hà Nội (HAN) – Tokyo (NRT)</option>
                </select>
              </div>
              <div>
                <label className="block text-[13px] font-semibold text-[#292929] mb-1">
                  Hạng dịch vụ
                </label>
                <select
                  value={calcCabin}
                  onChange={(e) => setCalcCabin(e.target.value as typeof calcCabin)}
                  className="w-full rounded-[8px] border border-slate-300 px-3.5 py-2.5 text-[14px] bg-white"
                >
                  <option value="ECONOMY">Phổ thông (Tiêu chuẩn 100%)</option>
                  <option value="PREMIUM">Phổ thông đặc biệt (130%)</option>
                  <option value="BUSINESS">Thương gia (200%)</option>
                </select>
              </div>
            </div>
            <div className="rounded-[12px] bg-[#f2f7f9] border border-[#cce1e7] p-4 flex items-center justify-between">
              <span className="text-[14px] font-medium text-[#292929]">
                Số dặm tích lũy ước tính (1 chiều):
              </span>
              <strong className="text-[22px] text-[#006885]">
                +{estimatedCalcMiles.toLocaleString('vi-VN')} dặm
              </strong>
            </div>
          </section>
        )}
      </div>
    </AccountLayout>
  );
};
