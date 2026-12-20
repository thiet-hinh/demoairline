import React, { useState } from 'react';
import { ArrowLeftRight, ChevronDown, ChevronUp, Plane, Users, X } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { getVnaDestinationImageUrl, VNA_ASSETS } from '../config/dsmLayoutConfig';
import { LOTUS_PROGRAMS } from '../constants/lotusPrograms';
import { ROUTES } from '../constants/routes';
import { useAuth } from '../contexts/AuthContext';
import { useBooking } from '../contexts/BookingContext';
import { useDemoControl } from '../contexts/DemoControlContext';
import { useLotuSociety } from '../contexts/LotuSocietyContext';
import { BookingPortalFooter } from '../components/booking/BookingPortalFooter';
import { StickyPriceSummary } from '../components/booking/StickyPriceSummary';
import { UtilityActionCluster } from '../components/layout/UtilityActionCluster';
import { getAirportByCode } from '../mocks/airports';
import { getTotalPassengers } from '../services/flightPricingEngine';
import { formatWeekdayVN } from '../utils/dateUtils';

interface BookingLayoutProps {
  currentStep?: 1 | 2 | 3 | 4 | 5;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

function getUserInitials(lastName?: string, firstName?: string): string {
  const l = (lastName || 'H').trim().charAt(0);
  const parts = (firstName || 'V').trim().split(/\s+/);
  const f = parts[parts.length - 1]?.charAt(0) || 'V';
  return `${l}${f}`.toUpperCase();
}

function formatShortSubheaderDate(isoDate?: string | null): string {
  if (!isoDate) return '';
  const [, m, d] = isoDate.split('T')[0].split('-');
  return `${formatWeekdayVN(isoDate)}, ${Number(d)} thg ${Number(m)}`;
}

export const BookingLayout: React.FC<BookingLayoutProps> = ({
  currentStep,
  title,
  subtitle,
  children,
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser, currentAccount } = useAuth();
  const { dsmLayout, openLoginModal } = useDemoControl();
  const { getPrimaryActiveRegistration } = useLotuSociety();
  const { draft, computeDraftTotals, updateSearchCriteria } = useBooking();

  const [modifyOpen, setModifyOpen] = useState(false);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);

  const sc = draft.searchCriteria;
  const origin = getAirportByCode(sc.originCode);
  const dest = getAirportByCode(sc.destinationCode);
  const totalPax = getTotalPassengers(sc.passengers);
  const activeReg = getPrimaryActiveRegistration();
  const effectiveProgramCode = sc.selectedProgramCode || activeReg?.programCode || null;
  const totals = computeDraftTotals();

  const isLotuSocietyFlow =
    sc.useLotuSociety && location.pathname !== ROUTES.BOOKING_AVAILABILITY;
  const privilegeBadge =
    sc.useLotuSociety && effectiveProgramCode
      ? LOTUS_PROGRAMS[effectiveProgramCode].name
      : sc.passengers.SENIOR > 0
        ? 'Người cao tuổi 60+'
        : null;
  const showUtilityInHeader =
    dsmLayout.placements.showNotificationCenter || currentStep === undefined;

  return (
    <div className="min-h-screen flex flex-col bg-[#f8f8f8]">
      {/* Top 53px White AppBar (No Left Sidebar in Booking Flow 1:1) */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-[1248px] mx-auto px-4 sm:px-6 h-[53px] flex items-center justify-between gap-4">
          <div className="flex items-center gap-5 min-w-0">
            <button
              type="button"
              onClick={() => navigate(ROUTES.HOME)}
              className="shrink-0 focus:outline-none"
            >
              <img
                src={isLotuSocietyFlow ? VNA_ASSETS.PORTAL_LOGO : VNA_ASSETS.NORMAL_BOOKING_LOGO}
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
              {isLotuSocietyFlow && (
                <button
                  type="button"
                  onClick={() => navigate(ROUTES.LOTUSOCIETY_PORTAL)}
                  className="hover:text-[#006885] transition border-l border-slate-300 pl-4"
                >
                  Cổng LotuSociety
                </button>
              )}
              <span className="inline-flex items-center gap-1 text-[#292929] text-[13px] border-l border-slate-300 pl-4">
                Tiếng Việt <ChevronDown className="h-3.5 w-3.5" />
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {showUtilityInHeader && (
              <UtilityActionCluster
                compact
                showFlag={false}
                showCart={currentStep === undefined}
              />
            )}

            {currentUser ? (
              <button
                type="button"
                onClick={() => navigate(ROUTES.ACCOUNT_OVERVIEW)}
                className="flex items-center gap-2.5 text-left hover:opacity-90 transition"
              >
                <div
                  className={`h-9 w-9 rounded-full text-white text-[12px] font-bold flex items-center justify-center shrink-0 ${
                    isLotuSocietyFlow ? 'bg-[#166987]' : 'bg-black'
                  }`}
                >
                  {getUserInitials(currentUser.lastName, currentUser.firstName)}
                </div>
                <div className="hidden sm:block leading-tight">
                  <div className="text-[12.5px] font-bold text-[#292929] uppercase">
                    {currentUser.firstName}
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
                onClick={() => openLoginModal()}
                className="rounded-[8px] bg-[#006885] hover:bg-[#00536a] text-white text-[13px] font-semibold px-4 py-1.5"
              >
                Đăng nhập
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Sticky 78px #f4f9f5 Sabre VNDX SubHeader (hidden on ConfirmationPage where currentStep is undefined) */}
      {currentStep !== undefined && (
      <div className="sticky top-0 z-30 bg-[#f4f9f5] border-b border-[#d6e4e0] shadow-xs">
        <div className="max-w-[1248px] mx-auto pl-3 sm:pl-6 flex items-stretch justify-between min-h-[68px] sm:min-h-[78px] relative">
          {/* Left Trip Summary Strip */}
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-6 lg:gap-8 py-2 pr-2 sm:pr-4 min-w-0">
            <div className="min-w-0 sm:min-w-[155px]">
              <div className="flex items-center gap-1.5 sm:gap-2 text-[14px] sm:text-[16px] font-bold text-[#292929]">
                <span>{sc.originCode}</span>
                <div className="flex flex-col items-center justify-center w-8 sm:w-16 gap-0.5 text-[#292929]">
                  <div className="w-full flex items-center gap-0.5">
                    <span className="flex-1 border-t border-dotted border-slate-500" />
                    <Plane className="h-2.5 w-2.5" />
                  </div>
                  {sc.tripType === 'ROUND_TRIP' && (
                    <div className="w-full flex items-center gap-0.5">
                      <Plane className="h-2.5 w-2.5 rotate-180" />
                      <span className="flex-1 border-t border-dotted border-slate-500" />
                    </div>
                  )}
                </div>
                <span>{sc.destinationCode}</span>
              </div>
              <div className="hidden sm:flex items-center justify-between text-[11.5px] text-[#555555] gap-3">
                <span>{origin?.city || sc.originCode}</span>
                <span>{dest?.city || sc.destinationCode}</span>
              </div>
            </div>

            <div className="border-l border-[#d6e4e0] pl-2.5 sm:pl-4">
              <div className="text-[10px] sm:text-[11px] text-[#555555]">Chuyến đi</div>
              <div className="text-[11.5px] sm:text-[13px] font-bold text-[#292929]">
                {formatShortSubheaderDate(sc.departureDate)}
              </div>
            </div>

            {sc.tripType === 'ROUND_TRIP' && sc.returnDate && (
              <div className="border-l border-[#d6e4e0] pl-4 hidden md:block">
                <div className="text-[11px] text-[#555555]">Chuyến về</div>
                <div className="text-[13px] font-bold text-[#292929]">
                  {formatShortSubheaderDate(sc.returnDate)}
                </div>
              </div>
            )}

            <div className="border-l border-[#d6e4e0] pl-2.5 sm:pl-4">
              <div className="text-[10px] sm:text-[11px] text-[#555555]">Khách</div>
              <div className="text-[11.5px] sm:text-[13px] font-bold text-[#292929] flex items-center gap-1.5">
                <span>{totalPax}</span>
                <Users className="h-3.5 w-3.5 text-[#292929]" />
                {privilegeBadge && (
                  <span className="hidden sm:inline-block rounded-full bg-[#e6eff2] text-[#005f6e] px-2 py-0.5 text-[10.5px] font-bold">
                    {privilegeBadge}
                  </span>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setModifyOpen((v) => !v)}
              className="lg:hidden text-[11px] font-bold text-[#005f6e] underline pl-1"
            >
              {modifyOpen ? 'Đóng' : 'Thay đổi'}
            </button>
          </div>

          {/* Center Hanging Pill: Thay đổi */}
          <button
            type="button"
            onClick={() => setModifyOpen((v) => !v)}
            className="hidden lg:inline-flex items-center gap-1 absolute left-1/2 -translate-x-1/2 -bottom-4 z-10 bg-white border border-[#cfe0e6] shadow-xs rounded-b-2xl px-5 py-1 text-[12px] font-semibold text-[#005f6e] hover:bg-[#f2f7f9] transition"
          >
            <span>Thay đổi</span>
            {modifyOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </button>

          {/* Right Full-Height Gold Cart Summary CTA */}
          <button
            type="button"
            onClick={() => setCartDrawerOpen(true)}
            className="bg-[#e6b441] hover:bg-[#d6a332] text-black px-2.5 sm:px-7 flex flex-col items-center justify-center gap-1 font-bold text-[10.5px] sm:text-[13px] shrink-0 transition min-w-[106px] sm:min-w-[165px]"
          >
            <img
              src={VNA_ASSETS.CART_SOLID_ICON}
              alt="Giỏ hàng"
              referrerPolicy="no-referrer"
              className="h-4 w-4 object-contain"
            />
            <div className="text-center leading-tight">
              <div className="uppercase tracking-wide">THÔNG TIN ĐẶT CHỖ</div>
              {totals.grandTotalVND > 0 && (
                <div className="text-[10px] sm:text-[11px] font-extrabold text-[#003240] mt-0.5">
                  {Math.round(totals.grandTotalVND).toLocaleString('vi-VN')} VND
                </div>
              )}
            </div>
          </button>
        </div>

        {/* Collapsible Quick Modify Strip */}
        {modifyOpen && (
          <div className="bg-white border-t border-[#d6e4e0] px-4 sm:px-6 py-3">
            <div className="max-w-[1248px] mx-auto flex flex-wrap items-center justify-between gap-3 text-[12.5px]">
              <div className="flex flex-wrap items-center gap-2">
                {(['ONE_WAY', 'ROUND_TRIP'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => {
                      updateSearchCriteria({ tripType: t });
                      navigate(isLotuSocietyFlow ? ROUTES.BOOKING_FLIGHTS : ROUTES.BOOKING_AVAILABILITY);
                    }}
                    className={`rounded-full px-3 py-1 font-semibold border ${
                      sc.tripType === t
                        ? 'bg-[#005f6e] text-white border-[#005f6e]'
                        : 'bg-white text-[#292929] border-slate-300'
                    }`}
                  >
                    {t === 'ONE_WAY' ? 'Một chiều' : 'Khứ hồi'}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    updateSearchCriteria({
                      originCode: sc.destinationCode,
                      destinationCode: sc.originCode,
                    });
                    navigate(isLotuSocietyFlow ? ROUTES.BOOKING_FLIGHTS : ROUTES.BOOKING_AVAILABILITY);
                  }}
                  className="inline-flex items-center gap-1 rounded-full border border-slate-300 px-3 py-1 font-semibold text-[#005f6e] hover:bg-[#f2f7f9]"
                >
                  <ArrowLeftRight className="h-3.5 w-3.5" /> Đảo chiều {sc.destinationCode} → {sc.originCode}
                </button>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setModifyOpen(false);
                    navigate(isLotuSocietyFlow ? ROUTES.LOTUSOCIETY_PORTAL : ROUTES.BOOK_TICKETS);
                  }}
                  className="rounded-[8px] bg-[#005f6e] text-white font-semibold px-3.5 py-1.5"
                >
                  Tìm kiếm lại
                </button>
                <button
                  type="button"
                  onClick={() => setModifyOpen(false)}
                  className="text-slate-500 hover:text-slate-800 px-2 py-1"
                >
                  Đóng
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
      )}

      {/* Hero Banner + Centered White Floating Title Card (SGN Night Skyline in Normal Flow vs Sky in LotuSociety) */}
      <div className="relative h-[135px] sm:h-[160px] flex items-center justify-center px-4 overflow-hidden">
        <img
          src={
            isLotuSocietyFlow
              ? VNA_ASSETS.BOOKING_SKY_BG
              : getVnaDestinationImageUrl(sc.destinationCode, 'small')
          }
          alt=""
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="relative z-10 rounded-[12px] bg-white shadow-[0_8px_24px_rgba(0,0,0,0.14)] px-8 sm:px-14 py-4 text-center min-w-[270px] sm:min-w-[330px]">
          <h1 className="text-[20px] sm:text-[24px] font-bold text-[#005f6e] leading-tight">
            {title}
          </h1>
          <p className="text-[13px] text-[#005f6e] mt-0.5">
            {subtitle || `${origin?.city || sc.originCode} đến ${dest?.city || sc.destinationCode}`}
          </p>
        </div>
      </div>

      {/* Main Content Container */}
      <main className="flex-1 max-w-[1140px] w-full mx-auto px-4 sm:px-6 py-7">{children}</main>

      <BookingPortalFooter />

      {/* Slide-Over Drawer for THÔNG TIN ĐẶT CHỖ */}
      {cartDrawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-xs"
          onClick={() => setCartDrawerOpen(false)}
        >
          <div
            className="w-full max-w-md bg-[#f5f7f9] h-full shadow-2xl flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#005f6e] text-white px-5 py-4 flex items-center justify-between">
              <div className="font-bold text-[15px] uppercase tracking-wide">
                Thông tin đặt chỗ của Quý khách
              </div>
              <button
                type="button"
                onClick={() => setCartDrawerOpen(false)}
                className="p-1 rounded hover:bg-white/15"
                aria-label="Đóng thông tin đặt chỗ"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              <StickyPriceSummary />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
