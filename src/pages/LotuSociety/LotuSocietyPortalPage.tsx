import React, { useState } from 'react';
import { ArrowLeftRight, ChevronDown, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { VNA_ASSETS } from '../../config/dsmLayoutConfig';
import { LOTUS_PROGRAMS } from '../../constants/lotusPrograms';
import { ROUTES } from '../../constants/routes';
import { useAuth } from '../../contexts/AuthContext';
import { useBooking } from '../../contexts/BookingContext';
import { useDemoControl } from '../../contexts/DemoControlContext';
import { useLotuSociety } from '../../contexts/LotuSocietyContext';
import { BookingPortalFooter } from '../../components/booking/BookingPortalFooter';
import { AirportPopover } from '../../components/search/AirportPopover';
import { DualPriceCalendar } from '../../components/search/DualPriceCalendar';
import { PassengerModal } from '../../components/search/PassengerModal';
import { getAirportByCode } from '../../mocks/airports';
import { getTotalPassengers } from '../../services/flightPricingEngine';
import { CabinClass, LotusProgramCode } from '../../types';
import { addDays, formatDateVN, getTodayISO } from '../../utils/dateUtils';

type PortalTab = 'BUY' | 'MANAGE' | 'CHECKIN';

function getUserInitials(lastName?: string, firstName?: string): string {
  const l = (lastName || 'H').trim().charAt(0);
  const parts = (firstName || 'V').trim().split(/\s+/);
  const f = parts[parts.length - 1]?.charAt(0) || 'V';
  return `${l}${f}`.toUpperCase();
}

export const LotuSocietyPortalPage: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser, currentAccount } = useAuth();
  const { dsmLayout, openLoginModal, pushToast } = useDemoControl();
  const { getPrimaryActiveRegistration, registrations } = useLotuSociety();
  const { draft, updateSearchCriteria, findBookingByPnrAndLastName } = useBooking();

  const [activeTab, setActiveTab] = useState<PortalTab>('BUY');
  const [destinationPicked, setDestinationPicked] = useState(
    dsmLayout.placements.bookingAlwaysExpanded
  );
  const [showRecentChip, setShowRecentChip] = useState(true);
  const [showPromoInput, setShowPromoInput] = useState(false);
  const [airportPicker, setAirportPicker] = useState<'ORIGIN' | 'DESTINATION' | null>(null);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [passengerModalOpen, setPassengerModalOpen] = useState(false);
  const [loadingOverlay, setLoadingOverlay] = useState(false);

  const [pnrInput, setPnrInput] = useState('VN8K2P');
  const [lastNameInput, setLastNameInput] = useState(currentUser?.lastName || 'NGUYEN');
  const [checkinMsg, setCheckinMsg] = useState<string | null>(null);

  const sc = draft.searchCriteria;
  const origin = getAirportByCode(sc.originCode);
  const dest = getAirportByCode(sc.destinationCode);
  const totalPax = getTotalPassengers(sc.passengers);
  const primaryReg = getPrimaryActiveRegistration();

  const verifiedPrograms = currentAccount
    ? registrations.filter((r) => r.accountId === currentAccount.id && r.status === 'VERIFIED')
    : [];

  const activeReg =
    verifiedPrograms.find((r) => r.programCode === sc.selectedProgramCode) || primaryReg || null;
  const activeProg = activeReg ? LOTUS_PROGRAMS[activeReg.programCode] : null;
  const isSinglePaxLocked =
    activeReg?.programCode === 'LOTUSTUDENTS' || activeReg?.programCode === 'LOTUSYOUTH';

  const handleSwap = () => {
    updateSearchCriteria({
      originCode: sc.destinationCode,
      destinationCode: sc.originCode,
    });
    setDestinationPicked(true);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!destinationPicked) {
      setAirportPicker('DESTINATION');
      return;
    }
    updateSearchCriteria({
      useLotuSociety: true,
      selectedProgramCode: activeReg?.programCode || sc.selectedProgramCode,
    });
    setLoadingOverlay(true);
    window.setTimeout(() => {
      setLoadingOverlay(false);
      navigate(ROUTES.BOOKING_FLIGHTS);
    }, 420);
  };

  const handleSwitchProgram = (code: LotusProgramCode) => {
    updateSearchCriteria({
      useLotuSociety: true,
      selectedProgramCode: code,
      passengers: { ADULT: 1, SENIOR: 0, CHILD: 0, INFANT: 0 },
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f5f7f9]">
      {/* Top 53px White AppBar (1:1 lotusociety.vietnamairlines.com — steps/942) */}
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
          {/* Optional DSM Program Ribbon (hidden in VNA_CURRENT for pure 1:1 parity with Tab 35) */}
          {dsmLayout.activePreset !== 'VNA_CURRENT' && (
            <div className="bg-[#f2f7f9] border-b border-[#cce1e7] px-6 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[12px]">
              <div className="flex flex-wrap items-center gap-2.5">
                <img
                  src={VNA_ASSETS.LOGO_LOTUSOCIETY}
                  alt="LotuSociety"
                  referrerPolicy="no-referrer"
                  className="h-5 w-auto object-contain"
                />
                {activeProg ? (
                  <span>
                    Đang áp dụng ưu đãi:{' '}
                    <strong className="text-[#006885]">{activeProg.name}</strong>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => navigate(ROUTES.ACCOUNT_LOTUSOCIETY)}
                    className="text-[#006885] font-bold underline"
                  >
                    Đăng ký / Xác minh LotuSociety
                  </button>
                )}

                {verifiedPrograms.length > 1 && (
                  <select
                    value={activeReg?.programCode || ''}
                    onChange={(e) => handleSwitchProgram(e.target.value as LotusProgramCode)}
                    className="rounded border border-[#006885] bg-white px-2 py-0.5 text-[11px] font-semibold text-[#006885]"
                  >
                    {verifiedPrograms.map((r) => (
                      <option key={r.id} value={r.programCode}>
                        {LOTUS_PROGRAMS[r.programCode].name}
                      </option>
                    ))}
                  </select>
                )}
              </div>
              <span className="text-[#555555]">
                {activeReg?.programCode === 'LOTUSTUDENTS'
                  ? 'Giảm đến 10% • Tặng +01 kiện 23kg • Miễn phí đổi vé lần 1'
                  : 'Cổng đặt vé ưu đãi LotuSociety'}
              </span>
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

          {/* Tab 1: Mua vé (Exact 2-column Grid matching steps/942) */}
          {activeTab === 'BUY' && (
            <form onSubmit={handleSearch} className="p-6 sm:p-8 space-y-6">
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
                        description: 'Trong bản Demo này, vui lòng chọn Khứ hồi hoặc Một chiều.',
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
                        title: `Quy định chính chủ ${activeProg?.name}`,
                        description:
                          'Vé ưu đãi LotuStudents / LotusYouth áp dụng cho 01 hành khách chính chủ hội viên trên mỗi đặt chỗ.',
                      });
                    } else {
                      setPassengerModalOpen(true);
                    }
                  }}
                  className="md:col-span-5 border-b border-[#dcdcdc] hover:border-[#0a7686] pb-2.5 cursor-pointer"
                >
                  <div className="flex items-center gap-1.5 text-[12px] text-[#555555] mb-1">
                    <img
                      src={VNA_ASSETS.PORTAL_SC_PROFILE}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="h-4 w-4"
                    />
                    <span>Hành khách</span>
                  </div>
                  <div className="text-[16px] font-bold text-[#292929]">
                    {isSinglePaxLocked ? '1 hành khách' : `${totalPax} hành khách`}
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
                    className="w-full bg-transparent text-[16px] font-bold text-[#292929] focus:outline-none"
                  >
                    <option value="ECONOMY">Phổ thông</option>
                    <option value="PREMIUM_ECONOMY">Phổ thông đặc biệt</option>
                    <option value="BUSINESS">Thương gia</option>
                  </select>
                </div>
              </div>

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
                    Tìm chuyến bay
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
                    description: 'Gợi ý mã mẫu: VN8K2P (NGUYEN), VN4FPT (LE), VN60SR (PHAM).',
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
    </div>
  );
};
