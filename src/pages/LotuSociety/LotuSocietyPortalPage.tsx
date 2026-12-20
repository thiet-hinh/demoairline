import React, { useEffect, useState } from 'react';
import { ArrowLeftRight, ChevronDown, X } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { VNA_ASSETS } from '../../config/dsmLayoutConfig';
import { LOTUS_PROGRAMS } from '../../constants/lotusPrograms';
import { ROUTES } from '../../constants/routes';
import { useAuth } from '../../contexts/AuthContext';
import { useBooking } from '../../contexts/BookingContext';
import { useDemoControl } from '../../contexts/DemoControlContext';
import { useLotuSociety } from '../../contexts/LotuSocietyContext';
import { BookingPortalFooter } from '../../components/booking/BookingPortalFooter';
import { FastTrackEnrollDrawer } from '../../components/booking/FastTrackEnrollDrawer';
import { UtilityActionCluster } from '../../components/layout/UtilityActionCluster';
import { AirportPopover } from '../../components/search/AirportPopover';
import { DualPriceCalendar } from '../../components/search/DualPriceCalendar';
import { PassengerModal } from '../../components/search/PassengerModal';
import { getAirportByCode } from '../../mocks/airports';
import { getTotalPassengers } from '../../services/flightPricingEngine';
import { CabinClass, LotusProgramCode, VerificationStatus } from '../../types';
import { addDays, formatDateVN, getTodayISO } from '../../utils/dateUtils';

type PortalTab = 'BUY' | 'MANAGE' | 'CHECKIN';

const PORTAL_PROGRAM_CODES: LotusProgramCode[] = ['LOTUSTUDENTS', 'LOTUSYOUTH', 'LOTUSOCIATES'];

function getUserInitials(lastName?: string, firstName?: string): string {
  const l = (lastName || 'H').trim().charAt(0);
  const parts = (firstName || 'V').trim().split(/\s+/);
  const f = parts[parts.length - 1]?.charAt(0) || 'V';
  return `${l}${f}`.toUpperCase();
}

function getStatusBadgeLabel(status: VerificationStatus): string {
  switch (status) {
    case 'VERIFIED':
      return 'Đã kích hoạt';
    case 'PENDING':
      return 'Chờ xét duyệt';
    case 'EXPIRED':
      return 'Hết hạn';
    case 'REJECTED':
    case 'UPLOAD_UNKNOWN':
      return 'Cần cập nhật';
    default:
      return 'Chưa đăng ký';
  }
}

export const LotuSocietyPortalPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { currentUser, currentAccount } = useAuth();
  const { dsmLayout, openLoginModal, pushToast } = useDemoControl();
  const { getPrimaryActiveRegistration, getRegistrationForProgram, isProgramAutoVerifying, registrations } = useLotuSociety();
  const { draft, updateSearchCriteria, findBookingByPnrAndLastName } = useBooking();

  const isEnhanced = dsmLayout.activePreset !== 'VNA_CURRENT';
  const isV2DualPrice = dsmLayout.placements.enableUnifiedDualPrice;
  const isV2HoldEnabled = dsmLayout.placements.enableConditionalPnrHold;

  const [activeTab, setActiveTab] = useState<PortalTab>('BUY');
  const [destinationPicked, setDestinationPicked] = useState(
    isEnhanced || dsmLayout.placements.bookingAlwaysExpanded
  );
  const [showRecentChip, setShowRecentChip] = useState(true);
  const [showPromoInput, setShowPromoInput] = useState(false);
  const [airportPicker, setAirportPicker] = useState<'ORIGIN' | 'DESTINATION' | null>(null);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [passengerModalOpen, setPassengerModalOpen] = useState(false);
  const [loadingOverlay, setLoadingOverlay] = useState(false);
  const [enrollDrawerOpen, setEnrollDrawerOpen] = useState(false);
  const [legacyGateMsg, setLegacyGateMsg] = useState<string | null>(null);

  const [pnrInput, setPnrInput] = useState('VN8K2P');
  const [lastNameInput, setLastNameInput] = useState(currentUser?.lastName || 'NGUYEN');
  const [checkinMsg, setCheckinMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isEnhanced) {
      setDestinationPicked(true);
      setLegacyGateMsg(null);
    }
  }, [isEnhanced]);

  const sc = draft.searchCriteria;
  const origin = getAirportByCode(sc.originCode);
  const dest = getAirportByCode(sc.destinationCode);
  const totalPax = getTotalPassengers(sc.passengers);
  const primaryReg = getPrimaryActiveRegistration();

  const verifiedPrograms = currentAccount
    ? registrations.filter((r) => r.accountId === currentAccount.id && r.status === 'VERIFIED')
    : [];

  const selectedProgramCode: LotusProgramCode =
    sc.selectedProgramCode && PORTAL_PROGRAM_CODES.includes(sc.selectedProgramCode)
      ? sc.selectedProgramCode
      : primaryReg?.programCode || 'LOTUSTUDENTS';

  const selectedProgram = LOTUS_PROGRAMS[selectedProgramCode];
  const selectedReg = getRegistrationForProgram(selectedProgramCode);
  const selectedStatus: VerificationStatus = selectedReg?.status || 'NOT_ENROLLED';
  const isSelectedAutoVerifying = !!currentUser && isProgramAutoVerifying(selectedProgramCode);
  const isSelectedVerified = !!currentUser && selectedStatus === 'VERIFIED';
  const isSelectedPending = !!currentUser && selectedStatus === 'PENDING' && !isSelectedAutoVerifying;
  const canHoldWhenPending =
    isEnhanced && isV2HoldEnabled && isSelectedPending && selectedProgramCode !== 'LOTUSOCIATES';
  const canBrowseFlightsNow =
    isSelectedVerified || canHoldWhenPending || (isEnhanced && isV2DualPrice);

  const isSinglePaxLocked =
    selectedProgramCode === 'LOTUSTUDENTS' || selectedProgramCode === 'LOTUSYOUTH';

  useEffect(() => {
    if (searchParams.get('enroll') === '1' && currentUser && isEnhanced) {
      if (!isSelectedVerified) {
        setEnrollDrawerOpen(true);
      }
      const nextParams = new URLSearchParams(searchParams);
      nextParams.delete('enroll');
      setSearchParams(nextParams, { replace: true });
    }
  }, [searchParams, setSearchParams, currentUser, isEnhanced, isSelectedVerified]);

  const handleSwap = () => {
    updateSearchCriteria({
      originCode: sc.destinationCode,
      destinationCode: sc.originCode,
    });
    setDestinationPicked(true);
  };

  const handleSwitchProgram = (code: LotusProgramCode) => {
    setLegacyGateMsg(null);
    updateSearchCriteria({
      useLotuSociety: true,
      selectedProgramCode: code,
      passengers:
        code === 'LOTUSTUDENTS' || code === 'LOTUSYOUTH'
          ? { ADULT: 1, SENIOR: 0, CHILD: 0, INFANT: 0 }
          : sc.passengers,
    });
  };

  const handleOpenEnroll = () => {
    if (!currentUser) {
      openLoginModal(`${ROUTES.LOTUSOCIETY_PORTAL}?enroll=1`);
      return;
    }
    setEnrollDrawerOpen(true);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!destinationPicked) {
      setAirportPicker('DESTINATION');
      return;
    }

    // Chốt chặn nghiệp vụ: Cổng LotuSociety chỉ mở đặt vé ưu đãi khi đủ điều kiện
    if (!isEnhanced) {
      if (!currentUser) {
        openLoginModal(ROUTES.LOTUSOCIETY_PORTAL);
        return;
      }
      if (verifiedPrograms.length === 0) {
        setLegacyGateMsg(
          'Tài khoản chưa kích hoạt chương trình LotuSociety nào. Vui lòng hoàn tất đăng ký và xác minh hồ sơ trước khi tìm vé ưu đãi.'
        );
        return;
      }
      const targetCode = isSelectedVerified
        ? selectedProgramCode
        : verifiedPrograms[0].programCode;
      updateSearchCriteria({
        useLotuSociety: true,
        selectedProgramCode: targetCode,
        passengers:
          targetCode === 'LOTUSTUDENTS' || targetCode === 'LOTUSYOUTH'
            ? { ADULT: 1, SENIOR: 0, CHILD: 0, INFANT: 0 }
            : sc.passengers,
      });
      setLoadingOverlay(true);
      window.setTimeout(() => {
        setLoadingOverlay(false);
        navigate(ROUTES.BOOKING_FLIGHTS);
      }, 420);
      return;
    }

    if (!canBrowseFlightsNow) {
      handleOpenEnroll();
      return;
    }

    updateSearchCriteria({
      useLotuSociety: true,
      selectedProgramCode,
      passengers: isSinglePaxLocked
        ? { ADULT: 1, SENIOR: 0, CHILD: 0, INFANT: 0 }
        : sc.passengers,
    });
    setLoadingOverlay(true);
    window.setTimeout(() => {
      setLoadingOverlay(false);
      navigate(ROUTES.BOOKING_FLIGHTS);
    }, 360);
  };

  const submitBtnLabel = !isEnhanced
    ? 'Tìm chuyến bay'
    : isSelectedAutoVerifying
      ? 'Đang kích hoạt ưu đãi...'
      : isSelectedVerified
      ? 'Tìm chuyến bay'
      : canHoldWhenPending
        ? 'Tìm chuyến & Giữ chỗ 24h'
        : isV2DualPrice
          ? 'Xem lịch bay & giá dự kiến'
          : isSelectedPending
            ? 'Đang chờ xét duyệt'
            : 'Đăng ký để mở ưu đãi';

  return (
    <div className="min-h-screen flex flex-col bg-[#f5f7f9]">
      {/* Top 53px White AppBar (1:1 lotusociety.vietnamairlines.com) */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-[1248px] mx-auto px-4 sm:px-6 h-[53px] flex items-center justify-between gap-4">
          <div className="flex items-center gap-5 min-w-0">
            <button
              type="button"
              onClick={() => navigate(ROUTES.HOME)}
              className="shrink-0 focus:outline-none"
            >
              <img
                src={VNA_ASSETS.PORTAL_LOGO}
                alt="Vietnam Airlines"
                referrerPolicy="no-referrer"
                className="h-[34px] w-auto"
              />
            </button>
            <div className="hidden sm:flex items-center gap-5 text-[14px] font-medium text-[#292929] pl-2">
              <button
                type="button"
                onClick={() => navigate(ROUTES.HOME)}
                className="hover:text-[#006885] transition"
              >
                Trang chủ
              </button>
              <span className="inline-flex items-center gap-1 border-l border-slate-300 pl-4 text-[#292929] text-[13px]">
                Tiếng Việt <ChevronDown className="h-3.5 w-3.5" />
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {isEnhanced && <UtilityActionCluster compact showFlag={false} showCart />}

            {currentUser ? (
              <button
                type="button"
                onClick={() => navigate(ROUTES.ACCOUNT_OVERVIEW)}
                className="flex items-center gap-2.5 text-left hover:opacity-90 transition"
              >
                <div className="h-9 w-9 rounded-full bg-[#166987] text-white text-[12px] font-bold flex items-center justify-center shrink-0">
                  {getUserInitials(currentUser.lastName, currentUser.firstName)}
                </div>
                <div className="hidden sm:block leading-tight">
                  <div className="text-[12.5px] font-bold text-[#292929] uppercase">
                    {currentUser.fullNameDisplay}
                  </div>
                  <div className="text-[11px] text-[#555555]">
                    Số dư của bạn:{' '}
                    <strong className="text-[#292929]">
                      {(currentAccount?.bonusMiles || 0).toLocaleString('vi-VN')} Điểm
                    </strong>
                  </div>
                </div>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => openLoginModal(ROUTES.LOTUSOCIETY_PORTAL)}
                className="rounded-[12px] bg-[#006885] hover:bg-[#00536a] text-white text-[13px] font-semibold px-4 py-1.5"
              >
                Đăng nhập Lotusmiles
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Sunset Bridge Full-Bleed Hero + White Search Card */}
      <main className="relative flex-1 flex items-center py-10 sm:py-14 px-4 overflow-hidden">
        <img
          src={VNA_ASSETS.PORTAL_BG_SUNSET}
          alt=""
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover"
        />

        <div className="relative z-10 w-full max-w-[1040px] mx-auto rounded-[16px] bg-white shadow-[0_14px_40px_rgba(0,0,0,0.22)] overflow-hidden">
          {/* Dải chọn chương trình trên Cổng LotuSociety (Bản Mới 1 & 2) */}
          {isEnhanced && (
            <div className="bg-[#f2f7f9] border-b border-[#cce1e7] px-5 sm:px-8 py-3.5 space-y-2.5 text-[12.5px]">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3">
                  <img
                    src={VNA_ASSETS.LOGO_LOTUSOCIETY}
                    alt="LotuSociety"
                    referrerPolicy="no-referrer"
                    className="h-5 w-auto object-contain"
                  />
                  <div className="flex flex-wrap items-center gap-1.5">
                    {PORTAL_PROGRAM_CODES.map((code) => {
                      const prog = LOTUS_PROGRAMS[code];
                      const reg = getRegistrationForProgram(code);
                      const status = currentUser ? reg?.status || 'NOT_ENROLLED' : 'NOT_ENROLLED';
                      const active = code === selectedProgramCode;
                      return (
                        <button
                          key={code}
                          type="button"
                          onClick={() => handleSwitchProgram(code)}
                          className={`rounded-full px-3 py-1 text-[12px] font-semibold border transition ${
                            active
                              ? 'bg-[#006885] text-white border-[#006885]'
                              : 'bg-white text-[#005066] border-[#b8d7e0] hover:border-[#006885]'
                          }`}
                        >
                          {prog.name}
                          {currentUser && status === 'VERIFIED' && (
                            <span className={active ? 'ml-1 text-[#fcf5c5]' : 'ml-1 text-emerald-700'}>
                              • Đã kích hoạt
                            </span>
                          )}
                          {currentUser && status === 'PENDING' && (
                            <span className={active ? 'ml-1 text-[#fcf5c5]' : 'ml-1 text-amber-700'}>
                              • Chờ duyệt
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => navigate(`/lotusociety/${selectedProgram.slug}#chi-tiet`)}
                  className="text-[12px] font-semibold text-[#006885] hover:underline whitespace-nowrap"
                >
                  Xem chi tiết {selectedProgram.name} ›
                </button>
              </div>

              {/* Thanh trạng thái thích ứng đúng thực tế tài khoản */}
              {isSelectedVerified ? (
                <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#003240]">
                  <span>
                    Trạng thái: <strong className="text-emerald-800">{getStatusBadgeLabel(selectedStatus)}</strong>
                    {selectedReg?.expiresAt ? ` • Hiệu lực đến ${formatDateVN(selectedReg.expiresAt)}` : ''}
                    {selectedProgramCode === 'LOTUSTUDENTS'
                      ? ' • Giảm đến 10% + 01 kiện 23kg + Đổi vé lần 1 miễn phí'
                      : ''}
                  </span>
                  <button
                    type="button"
                    onClick={() => navigate(`/account/lotusociety/${selectedProgram.slug}`)}
                    className="font-semibold text-[#006885] hover:underline"
                  >
                    Quản lý hồ sơ
                  </button>
                </div>
              ) : isSelectedAutoVerifying ? (
                <div className="rounded-[8px] bg-white border border-[#b8d7e0] px-3.5 py-2 text-[12px] text-[#003240]">
                  Đang kiểm tra và kích hoạt ưu đãi <strong>{selectedProgram.name}</strong>... Vui lòng đợi trong giây lát.
                </div>
              ) : isSelectedPending ? (
                <div className="rounded-[8px] bg-[#fcf5c5] border border-[#ecd590] px-3.5 py-2 text-[12px] text-[#6d3d16] flex flex-wrap items-center justify-between gap-2">
                  <span>
                    Hồ sơ <strong>{selectedProgram.name}</strong> đang chờ xét duyệt.{' '}
                    {canHoldWhenPending
                      ? 'Quý khách có thể tìm chuyến bên dưới và giữ mã đặt chỗ trong 24 giờ chờ kết quả.'
                      : 'Kết quả xét duyệt sẽ báo qua Chuông thông báo và email.'}
                  </span>
                  <button
                    type="button"
                    onClick={() => navigate(`/account/lotusociety/${selectedProgram.slug}`)}
                    className="font-bold underline text-[#59310f] shrink-0"
                  >
                    Theo dõi hồ sơ
                  </button>
                </div>
              ) : (
                <div className="rounded-[8px] bg-white border border-[#cfe0e6] px-3.5 py-2 text-[12px] text-[#334155] flex flex-wrap items-center justify-between gap-3">
                  <span>
                    {!currentUser
                      ? `Đăng nhập hội viên Bông Sen Vàng để xác thực ưu đãi ${selectedProgram.name}${
                          isV2DualPrice ? ', hoặc xem trước giá ưu đãi dự kiến trên lịch bay.' : '.'
                        }`
                      : `Tài khoản ${
                          selectedStatus === 'EXPIRED'
                            ? 'đã hết hạn'
                            : selectedStatus === 'REJECTED' || selectedStatus === 'UPLOAD_UNKNOWN'
                              ? 'cần cập nhật hồ sơ'
                              : 'chưa đăng ký'
                        } ${selectedProgram.name}${
                          isV2DualPrice
                            ? '. Quý khách có thể xác thực ngay hoặc xem giá ưu đãi dự kiến trước.'
                            : '. Vui lòng xác thực để mở khóa đặt vé ưu đãi.'
                        }`}
                  </span>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={handleOpenEnroll}
                      className="rounded-[8px] bg-[#006885] hover:bg-[#005066] text-white px-3 py-1.5 text-[11.5px] font-bold"
                    >
                      {!currentUser ? 'Đăng nhập & xác thực' : 'Đăng ký / Xác thực tại chỗ'}
                    </button>
                    {!currentUser && (
                      <button
                        type="button"
                        onClick={() =>
                          navigate(
                            `${ROUTES.REGISTER}?returnUrl=${encodeURIComponent(
                              `${ROUTES.LOTUSOCIETY_PORTAL}?enroll=1`
                            )}`
                          )
                        }
                        className="rounded-[8px] border border-[#006885] text-[#006885] hover:bg-[#f2f7f9] px-3 py-1.5 text-[11.5px] font-semibold"
                      >
                        Tạo thẻ Bông Sen Vàng
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 3 Equal Top Tabs (Mua vé | Quản lý đặt chỗ | Làm thủ tục) */}
          <div className="grid grid-cols-3 border-b border-slate-200 text-[14px] font-semibold">
            {(
              [
                { id: 'BUY', label: 'Mua vé' },
                { id: 'MANAGE', label: 'Quản lý đặt chỗ' },
                { id: 'CHECKIN', label: 'Làm thủ tục' },
              ] as const
            ).map((t) => {
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`py-4 text-center transition border-b-[2px] ${
                    active
                      ? 'text-[#0a7686] border-[#0a7686] bg-white'
                      : 'text-[#555555] border-transparent hover:text-[#0a7686] bg-white'
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>

          {/* Tab 1: Mua vé (Form chuẩn LotuSociates) */}
          {activeTab === 'BUY' && (
            <form onSubmit={handleSearch} className="p-6 sm:p-8 space-y-6">
              {!isEnhanced && legacyGateMsg && (
                <div className="rounded-[10px] bg-amber-50 border border-amber-300 px-4 py-3 text-[13px] text-amber-950 flex flex-wrap items-center justify-between gap-3">
                  <span>{legacyGateMsg}</span>
                  <button
                    type="button"
                    onClick={() => navigate(ROUTES.ACCOUNT_LOTUSOCIETY)}
                    className="rounded-[8px] bg-[#006885] text-white px-3.5 py-1.5 text-[12px] font-bold shrink-0"
                  >
                    Tới trang đăng ký
                  </button>
                </div>
              )}

              {/* Trip type radios */}
              <div className="flex flex-wrap items-center gap-6 text-[13.5px] font-medium text-[#292929]">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="portalTripType"
                    checked={sc.tripType === 'ROUND_TRIP'}
                    onChange={() =>
                      updateSearchCriteria({
                        tripType: 'ROUND_TRIP',
                        returnDate: sc.returnDate || addDays(sc.departureDate, 3),
                      })
                    }
                    className="accent-[#0a7686] h-4 w-4"
                  />
                  <span>Khứ hồi</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="portalTripType"
                    checked={sc.tripType === 'ONE_WAY'}
                    onChange={() => updateSearchCriteria({ tripType: 'ONE_WAY', returnDate: null })}
                    className="accent-[#0a7686] h-4 w-4"
                  />
                  <span>Một chiều</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="portalTripType"
                    checked={false}
                    onChange={() =>
                      pushToast({
                        type: 'info',
                        title: 'Nhiều chặng',
                        description: 'Vui lòng chọn Khứ hồi hoặc Một chiều để tiếp tục đặt vé.',
                      })
                    }
                    className="accent-[#0a7686] h-4 w-4"
                  />
                  <span>Nhiều chặng</span>
                </label>
              </div>

              {/* Row 1: Từ <-> Đến */}
              <div className="grid grid-cols-1 md:grid-cols-11 gap-4 items-center">
                <div
                  onClick={() => setAirportPicker('ORIGIN')}
                  className="md:col-span-5 border-b border-[#dcdcdc] hover:border-[#0a7686] pb-2.5 cursor-pointer"
                >
                  <div className="flex items-center gap-1.5 text-[12px] text-[#555555] mb-1">
                    <img
                      src={VNA_ASSETS.PORTAL_SC_DEP}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="h-4 w-4"
                    />
                    <span>Từ</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-[30px] font-bold text-[#292929] leading-none">
                      {sc.originCode}
                    </span>
                    <span className="rounded-full border border-[#006885] px-3 py-0.5 text-[12px] text-[#006885] bg-white">
                      {origin?.city || sc.originCode}, {origin?.country || 'Việt Nam'}
                    </span>
                  </div>
                </div>

                <div className="md:col-span-1 flex justify-center">
                  <button
                    type="button"
                    onClick={handleSwap}
                    aria-label="Đảo chiều điểm đi và điểm đến"
                    className="h-8 w-8 rounded-full hover:bg-slate-100 text-[#0a7686] flex items-center justify-center transition"
                  >
                    <ArrowLeftRight className="h-4 w-4" />
                  </button>
                </div>

                <div
                  onClick={() => setAirportPicker('DESTINATION')}
                  className="md:col-span-5 border-b border-[#dcdcdc] hover:border-[#0a7686] pb-2.5 cursor-pointer"
                >
                  <div className="flex items-center gap-1.5 text-[12px] text-[#555555] mb-1">
                    <img
                      src={VNA_ASSETS.PORTAL_SC_ARR}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="h-4 w-4"
                    />
                    <span>Đến</span>
                  </div>
                  {destinationPicked ? (
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="text-[30px] font-bold text-[#292929] leading-none">
                        {sc.destinationCode}
                      </span>
                      <span className="rounded-full border border-[#006885] px-3 py-0.5 text-[12px] text-[#006885] bg-white">
                        {dest?.city || sc.destinationCode}, {dest?.country || 'Việt Nam'}
                      </span>
                    </div>
                  ) : (
                    <div className="text-[19px] font-medium text-[#757575] py-1">
                      Chọn điểm đến
                    </div>
                  )}
                </div>
              </div>

              {/* Row 2: Ngày đi - Ngày về | Hành khách */}
              <div className="grid grid-cols-1 md:grid-cols-11 gap-4 items-end">
                <div
                  onClick={() => setCalendarOpen(true)}
                  className="md:col-span-5 border-b border-[#dcdcdc] hover:border-[#0a7686] pb-2.5 cursor-pointer"
                >
                  <div className="flex items-center gap-1.5 text-[12px] text-[#555555] mb-1">
                    <img
                      src={VNA_ASSETS.PORTAL_SC_CAL}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="h-4 w-4"
                    />
                    <span>
                      {sc.tripType === 'ROUND_TRIP' ? 'Ngày đi - Ngày về' : 'Ngày đi'}
                    </span>
                  </div>
                  <div className="text-[18px] font-medium text-[#292929]">
                    {destinationPicked ? (
                      <>
                        {formatDateVN(sc.departureDate)}
                        {sc.tripType === 'ROUND_TRIP'
                          ? ` - ${formatDateVN(sc.returnDate || addDays(sc.departureDate, 3))}`
                          : ''}
                      </>
                    ) : (
                      <span className="text-[#757575]">
                        {sc.tripType === 'ROUND_TRIP' ? 'DD/MM/YYYY - DD/MM/YYYY' : 'DD/MM/YYYY'}
                      </span>
                    )}
                  </div>
                </div>

                <div className="hidden md:block md:col-span-1" />

                <div
                  onClick={() => {
                    if (isSinglePaxLocked) {
                      pushToast({
                        type: 'info',
                        title: `Quy định chính chủ ${selectedProgram.name}`,
                        description:
                          'Vé ưu đãi LotuStudents / LotusYouth áp dụng cho 01 hành khách chính chủ hội viên trên mỗi đặt chỗ.',
                      });
                    } else {
                      setPassengerModalOpen(true);
                    }
                  }}
                  className="md:col-span-5 border-b border-[#dcdcdc] hover:border-[#0a7686] pb-2.5 cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2 text-[12px] text-[#555555] mb-1">
                    <span className="inline-flex items-center gap-1.5">
                      <img
                        src={VNA_ASSETS.PORTAL_SC_PROFILE}
                        alt=""
                        referrerPolicy="no-referrer"
                        className="h-4 w-4"
                      />
                      <span>Hành khách</span>
                    </span>
                    {isSinglePaxLocked && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          const url = `${window.location.origin}${ROUTES.REGISTER}`;
                          if (navigator.clipboard?.writeText) {
                            navigator.clipboard.writeText(url).catch(() => {});
                          }
                          pushToast({
                            type: 'success',
                            title: 'Đã sao chép link mời bạn đi cùng',
                            description: url,
                          });
                        }}
                        className="text-[#006885] font-semibold underline hover:text-[#004c62]"
                      >
                        Sao chép link mời bạn
                      </button>
                    )}
                  </div>
                  <div className="text-[16px] font-bold text-[#292929]">
                    {isSinglePaxLocked ? '1 hành khách (Chính chủ)' : `${totalPax} hành khách`}
                  </div>
                </div>
              </div>

              {/* Row 3: Hạng dịch vụ */}
              <div className="grid grid-cols-1 md:grid-cols-11 gap-4">
                <div className="md:col-span-5 border-b border-[#dcdcdc] pb-2.5">
                  <div className="flex items-center gap-1.5 text-[12px] text-[#555555] mb-1">
                    <img
                      src={VNA_ASSETS.PORTAL_SC_MEDAL}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="h-4 w-4"
                    />
                    <span>Hạng dịch vụ</span>
                  </div>
                  <select
                    value={sc.cabinClass}
                    onChange={(e) =>
                      updateSearchCriteria({ cabinClass: e.target.value as CabinClass })
                    }
                    className="w-full bg-transparent text-[16px] font-bold text-[#292929] focus:outline-none cursor-pointer"
                  >
                    <option value="ECONOMY">Phổ thông</option>
                    <option value="PREMIUM_ECONOMY">Phổ thông đặc biệt</option>
                    <option value="BUSINESS">Thương gia</option>
                  </select>
                </div>
              </div>

              {/* Nhắc nếu mang số lượng khách > 1 từ trang thường sang gói cá nhân */}
              {isEnhanced && isSinglePaxLocked && totalPax > 1 && (
                <div className="rounded-[10px] bg-[#fdf8e6] border border-[#ecd590] px-4 py-2.5 text-[12.5px] text-[#4a3b14] flex flex-wrap items-center justify-between gap-2">
                  <span>
                    Lưu ý: Ưu đãi <strong>{selectedProgram.name}</strong> áp dụng cho{' '}
                    <strong>01 hành khách chính chủ</strong> trên mỗi đặt chỗ (đang chọn {totalPax} khách).
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      updateSearchCriteria({
                        passengers: { ADULT: 1, SENIOR: 0, CHILD: 0, INFANT: 0 },
                      })
                    }
                    className="font-bold text-[#006885] underline shrink-0"
                  >
                    Đặt về 01 khách
                  </button>
                </div>
              )}

              {/* Row 4: Left Recent Search Chip + Right Mã khuyến mại & Tìm chuyến bay CTA */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <div className="flex flex-wrap items-center gap-2.5 text-[12.5px]">
                  {showRecentChip && (
                    <div className="flex flex-wrap items-center gap-2.5 border-l-2 border-[#dba410] pl-2.5">
                      <span className="text-[#555555]">Tìm kiếm gần đây</span>
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-[#f7f8f9] px-3 py-1 text-[12px] text-[#292929]">
                        <button
                          type="button"
                          onClick={() => {
                            updateSearchCriteria({
                              originCode: 'HAN',
                              destinationCode: 'SGN',
                            });
                            setDestinationPicked(true);
                          }}
                          className="hover:text-[#006885] font-medium"
                        >
                          HAN → SGN {formatDateVN(sc.departureDate).slice(0, 5)}
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowRecentChip(false)}
                          aria-label="Xóa tìm kiếm gần đây"
                          className="text-slate-400 hover:text-slate-700"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-4 ml-auto">
                  {showPromoInput ? (
                    <input
                      type="text"
                      value={sc.promoCode}
                      onChange={(e) =>
                        updateSearchCriteria({ promoCode: e.target.value.toUpperCase() })
                      }
                      placeholder="Nhập mã khuyến mại..."
                      className="rounded-[8px] border border-slate-300 px-3 py-2 text-[13px] w-[160px] uppercase focus:border-[#006885] focus:outline-none"
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={() => setShowPromoInput(true)}
                      className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#006885] hover:underline"
                    >
                      <img
                        src={VNA_ASSETS.PORTAL_SC_GIFT}
                        alt=""
                        referrerPolicy="no-referrer"
                        className="h-4 w-4"
                      />
                      <span>Mã khuyến mại</span>
                    </button>
                  )}

                  <button
                    type="submit"
                    className={`rounded-[12px] px-5 py-3 text-[14px] font-semibold transition ${
                      destinationPicked
                        ? 'bg-[#006885] hover:bg-[#00536a] text-white'
                        : 'bg-[#b3b3b3] text-[#666666] hover:bg-[#a1a1a1]'
                    }`}
                  >
                    {submitBtnLabel}
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* Tab 2: Quản lý đặt chỗ */}
          {activeTab === 'MANAGE' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const found = findBookingByPnrAndLastName(pnrInput, lastNameInput);
                if (!found) {
                  pushToast({
                    type: 'error',
                    title: 'Không tìm thấy mã đặt chỗ',
                    description: 'Vui lòng kiểm tra lại mã đặt chỗ và họ hành khách (không dấu).',
                  });
                  return;
                }
                navigate(
                  `${ROUTES.MANAGE_BOOKING}?pnr=${found.pnrCode}&lastName=${lastNameInput.toUpperCase()}`
                );
              }}
              className="p-6 sm:p-8 grid grid-cols-1 sm:grid-cols-3 gap-4 items-end"
            >
              <div>
                <label className="block text-[12px] font-semibold text-[#555555] mb-1">
                  Mã đặt chỗ (PNR) *
                </label>
                <input
                  type="text"
                  value={pnrInput}
                  onChange={(e) => setPnrInput(e.target.value.toUpperCase())}
                  className="w-full rounded-[8px] border border-slate-300 px-3.5 py-2.5 text-[14px] font-mono uppercase"
                />
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-[#555555] mb-1">
                  Họ (Không dấu) *
                </label>
                <input
                  type="text"
                  value={lastNameInput}
                  onChange={(e) => setLastNameInput(e.target.value.toUpperCase())}
                  className="w-full rounded-[8px] border border-slate-300 px-3.5 py-2.5 text-[14px] uppercase"
                />
              </div>
              <button
                type="submit"
                className="h-[44px] rounded-[12px] bg-[#006885] hover:bg-[#00536a] text-white font-semibold text-[14px]"
              >
                Tìm kiếm đặt chỗ
              </button>
            </form>
          )}

          {/* Tab 3: Làm thủ tục */}
          {activeTab === 'CHECKIN' && (
            <div className="p-6 sm:p-8 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
                <div>
                  <label className="block text-[12px] font-semibold text-[#555555] mb-1">
                    Mã đặt chỗ (PNR) *
                  </label>
                  <input
                    type="text"
                    value={pnrInput}
                    onChange={(e) => setPnrInput(e.target.value.toUpperCase())}
                    className="w-full rounded-[8px] border border-slate-300 px-3.5 py-2.5 text-[14px] font-mono uppercase"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-[#555555] mb-1">
                    Họ (Không dấu) *
                  </label>
                  <input
                    type="text"
                    value={lastNameInput}
                    onChange={(e) => setLastNameInput(e.target.value.toUpperCase())}
                    className="w-full rounded-[8px] border border-slate-300 px-3.5 py-2.5 text-[14px] uppercase"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const found = findBookingByPnrAndLastName(pnrInput, lastNameInput);
                    setCheckinMsg(
                      found
                        ? `Đặt chỗ ${found.pnrCode} (${found.outboundFlight.flightNumber}) đủ điều kiện làm thủ tục trực tuyến 24h trước giờ khởi hành.`
                        : 'Không tìm thấy mã đặt chỗ khớp với Họ hành khách.'
                    );
                  }}
                  className="h-[44px] rounded-[12px] bg-[#006885] hover:bg-[#00536a] text-white font-semibold text-[14px]"
                >
                  Kiểm tra Làm thủ tục
                </button>
              </div>
              {checkinMsg && (
                <div className="rounded-[8px] bg-[#f2f7f9] border border-[#cce1e7] px-4 py-3 text-[13px] text-[#005f6e] font-medium">
                  {checkinMsg}
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      <BookingPortalFooter />

      {/* Loading Overlay 1:1 */}
      {loadingOverlay && (
        <div className="fixed inset-0 z-50 bg-white/90 backdrop-blur-xs flex flex-col items-center justify-center gap-4 px-4 text-center">
          <img
            src={VNA_ASSETS.BOOKING_LOADING_IMG}
            alt="Đang xử lý"
            referrerPolicy="no-referrer"
            className="h-16 w-auto animate-pulse"
          />
          <div className="text-[15px] font-semibold text-[#005f6e]">
            Yêu cầu của Quý hội viên đang được xử lý. Vui lòng đợi
          </div>
        </div>
      )}

      {airportPicker && (
        <AirportPopover
          title={airportPicker === 'ORIGIN' ? 'Chọn Sân bay Đi' : 'Chọn Sân bay Đến'}
          selectedCode={airportPicker === 'ORIGIN' ? sc.originCode : sc.destinationCode}
          excludedCode={airportPicker === 'ORIGIN' ? sc.destinationCode : sc.originCode}
          onSelect={(code) => {
            updateSearchCriteria(
              airportPicker === 'ORIGIN' ? { originCode: code } : { destinationCode: code }
            );
            setDestinationPicked(true);
          }}
          onClose={() => setAirportPicker(null)}
        />
      )}

      {calendarOpen && (
        <DualPriceCalendar
          tripType={sc.tripType}
          originCode={sc.originCode}
          destinationCode={sc.destinationCode}
          departureDate={sc.departureDate || getTodayISO()}
          returnDate={sc.returnDate}
          onApply={(dep, ret) => updateSearchCriteria({ departureDate: dep, returnDate: ret })}
          onClose={() => setCalendarOpen(false)}
        />
      )}

      {passengerModalOpen && (
        <PassengerModal
          counts={sc.passengers}
          onApply={(passengers) => updateSearchCriteria({ passengers })}
          onClose={() => setPassengerModalOpen(false)}
        />
      )}

      <FastTrackEnrollDrawer
        open={enrollDrawerOpen}
        initialProgram={selectedProgramCode}
        sourceContext="PROGRAM"
        onClose={() => setEnrollDrawerOpen(false)}
        onSuccess={(code) => {
          pushToast({
            type: 'success',
            title: `Đã gửi hồ sơ ${LOTUS_PROGRAMS[code].name}`,
            description: 'Cổng đặt vé đã cập nhật trạng thái mới nhất.',
          });
        }}
      />
    </div>
  );
};
