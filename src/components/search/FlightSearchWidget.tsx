import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Users, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { VNA_ASSETS } from '../../config/dsmLayoutConfig';
import { LOTUS_PROGRAMS } from '../../constants/lotusPrograms';
import { ROUTES } from '../../constants/routes';
import { useAuth } from '../../contexts/AuthContext';
import { useBooking } from '../../contexts/BookingContext';
import { useDemoControl } from '../../contexts/DemoControlContext';
import { useLotuSociety } from '../../contexts/LotuSocietyContext';
import { getAirportByCode } from '../../mocks/airports';
import { generateFlightsForRoute } from '../../services/flightGenerator';
import { getTotalPassengers } from '../../services/flightPricingEngine';
import { Flight } from '../../types';
import { formatDateVN, getTodayISO } from '../../utils/dateUtils';
import { AirportPopover } from './AirportPopover';
import { DualPriceCalendar } from './DualPriceCalendar';
import { PassengerModal } from './PassengerModal';

type WidgetTab = 'BUY' | 'LOTUSOCIETY' | 'MANAGE' | 'CHECKIN' | 'STATUS' | 'SCHEDULE';

interface RecentSearchItem {
  originCode: string;
  destinationCode: string;
  depDate: string;
  retDate: string | null;
}

function formatRecentDateShort(iso?: string | null): string {
  if (!iso) return '';
  const parts = iso.split('T')[0].split('-');
  if (parts.length !== 3) return iso;
  return `${Number(parts[2])} thg ${Number(parts[1])} ${parts[0]}`;
}

export const FlightSearchWidget: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { dsmLayout, uxMode, openLoginModal, pushToast } = useDemoControl();
  const { getPrimaryActiveRegistration } = useLotuSociety();
  const { draft, updateSearchCriteria, findBookingByPnrAndLastName } = useBooking();

  const sc = draft.searchCriteria;

  const [activeTab, setActiveTab] = useState<WidgetTab>('BUY');
  const [destinationPicked, setDestinationPicked] = useState(false);
  const [datesTouched, setDatesTouched] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [airportPicker, setAirportPicker] = useState<'ORIGIN' | 'DESTINATION' | null>(null);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [passengerModalOpen, setPassengerModalOpen] = useState(false);
  const [showPromoInput, setShowPromoInput] = useState(false);
  const [flexibleDates, setFlexibleDates] = useState(false);
  const [recentSearch, setRecentSearch] = useState<RecentSearchItem | null>(() => ({
    originCode: 'HAN',
    destinationCode: 'SGN',
    depDate: sc.departureDate || getTodayISO(),
    retDate: sc.returnDate,
  }));

  // Tab Quản lý đặt chỗ
  const [pnrInput, setPnrInput] = useState('');
  const [lastNameInput, setLastNameInput] = useState('');

  // Tab Làm thủ tục
  const [checkinMode, setCheckinMode] = useState<'PNR' | 'ETICKET' | 'FFP'>('PNR');
  const [checkinIdInput, setCheckinIdInput] = useState('');
  const [checkinLastName, setCheckinLastName] = useState('');
  const [checkinResult, setCheckinResult] = useState<{ ok: boolean; message: string } | null>(null);

  // Tab Trạng thái chuyến bay
  const [statusMode, setStatusMode] = useState<'FLIGHT_NO' | 'ROUTE'>('FLIGHT_NO');
  const [statusFlightNo, setStatusFlightNo] = useState('213');
  const [statusFromOptional, setStatusFromOptional] = useState('');
  const [statusDate, setStatusDate] = useState(sc.departureDate || getTodayISO());
  const [statusResult, setStatusResult] = useState<{
    flightNo: string;
    route: string;
    terminal: string;
    status: string;
  } | null>(null);

  // Tab Tra cứu lịch bay
  const [scheduleOrigin, setScheduleOrigin] = useState(sc.originCode || 'HAN');
  const [scheduleDest, setScheduleDest] = useState('');
  const [scheduleDate, setScheduleDate] = useState(sc.departureDate || getTodayISO());
  const [schedulePicker, setSchedulePicker] = useState<'ORIGIN' | 'DESTINATION' | null>(null);
  const [scheduleResults, setScheduleResults] = useState<Flight[] | null>(null);

  const origin = getAirportByCode(sc.originCode);
  const dest = getAirportByCode(sc.destinationCode);
  const activeReg = getPrimaryActiveRegistration();
  const totalPax = getTotalPassengers(sc.passengers);

  const isFormExpanded = dsmLayout.placements.bookingAlwaysExpanded || destinationPicked;
  const showInlinePayments = isFormExpanded || dsmLayout.placements.lotuSocietyInlineToggle;

  useEffect(() => {
    if (!dsmLayout.placements.lotuSocietyAsBookingTab && activeTab === 'LOTUSOCIETY') {
      setActiveTab('BUY');
    }
  }, [dsmLayout.placements.lotuSocietyAsBookingTab, activeTab]);

  const dismissFocus = () => {
    setIsFocused(false);
    setAirportPicker(null);
    setCalendarOpen(false);
    setPassengerModalOpen(false);
    setSchedulePicker(null);
  };

  const openOriginPicker = () => {
    setIsFocused(true);
    setCalendarOpen(false);
    setPassengerModalOpen(false);
    setAirportPicker('ORIGIN');
  };

  const openDestPicker = () => {
    setIsFocused(true);
    setCalendarOpen(false);
    setPassengerModalOpen(false);
    setAirportPicker('DESTINATION');
  };

  const openCalendarPopover = () => {
    setIsFocused(true);
    setAirportPicker(null);
    setPassengerModalOpen(false);
    setCalendarOpen(true);
  };

  const openPassengerPopover = () => {
    setIsFocused(true);
    setAirportPicker(null);
    setCalendarOpen(false);
    setPassengerModalOpen(true);
  };

  const handleSwapAirports = () => {
    setIsFocused(true);
    updateSearchCriteria({
      originCode: sc.destinationCode,
      destinationCode: sc.originCode,
    });
    setDestinationPicked(true);
  };

  const handleApplyRecentSearch = () => {
    if (!recentSearch) return;
    setIsFocused(true);
    updateSearchCriteria({
      originCode: recentSearch.originCode,
      destinationCode: recentSearch.destinationCode,
      departureDate: recentSearch.depDate,
      returnDate: recentSearch.retDate,
      tripType: recentSearch.retDate ? 'ROUND_TRIP' : 'ONE_WAY',
    });
    setDestinationPicked(true);
    setDatesTouched(true);
  };

  const handleClickLotuSociety = () => {
    dismissFocus();
    if (dsmLayout.placements.enableUnifiedDualPrice) {
      const nextUse = !sc.useLotuSociety;
      updateSearchCriteria({
        useLotuSociety: nextUse,
        selectedProgramCode: nextUse
          ? sc.selectedProgramCode || activeReg?.programCode || 'LOTUSTUDENTS'
          : sc.selectedProgramCode,
      });
      return;
    }

    if (uxMode === 'ORIGINAL') {
      if (!currentUser) openLoginModal(ROUTES.ACCOUNT_LOTUSOCIETY);
      else navigate(ROUTES.ACCOUNT_LOTUSOCIETY);
      return;
    }

    const nextUse = !sc.useLotuSociety;
    updateSearchCriteria({
      useLotuSociety: nextUse,
      selectedProgramCode: nextUse
        ? sc.selectedProgramCode || activeReg?.programCode || 'LOTUSTUDENTS'
        : sc.selectedProgramCode,
    });
  };

  const isGroupDiscountChecked = sc.useLotuSociety || sc.passengers.SENIOR > 0;
  const selectedGroupKey: 'LOTUSTUDENTS' | 'LOTUSYOUTH' | 'LOTUSOCIATES' | 'SENIOR_60' =
    sc.useLotuSociety
      ? sc.selectedProgramCode || activeReg?.programCode || 'LOTUSTUDENTS'
      : 'SENIOR_60';

  const handleToggleGroupDiscount = (checked: boolean) => {
    if (checked) {
      updateSearchCriteria({
        useLotuSociety: true,
        selectedProgramCode: sc.selectedProgramCode || activeReg?.programCode || 'LOTUSTUDENTS',
      });
    } else {
      updateSearchCriteria({
        useLotuSociety: false,
        selectedProgramCode: activeReg?.programCode || null,
        passengers:
          sc.passengers.SENIOR > 0
            ? {
                ...sc.passengers,
                ADULT: Math.max(1, sc.passengers.ADULT + sc.passengers.SENIOR),
                SENIOR: 0,
              }
            : sc.passengers,
      });
    }
  };

  const handlePickGroup = (
    group: 'LOTUSTUDENTS' | 'LOTUSYOUTH' | 'LOTUSOCIATES' | 'SENIOR_60'
  ) => {
    if (group === 'SENIOR_60') {
      updateSearchCriteria({
        useLotuSociety: false,
        passengers: {
          ...sc.passengers,
          SENIOR: Math.max(1, sc.passengers.SENIOR || 1),
          ADULT:
            sc.passengers.SENIOR > 0
              ? sc.passengers.ADULT
              : Math.max(0, sc.passengers.ADULT - 1),
        },
      });
      return;
    }
    updateSearchCriteria({
      useLotuSociety: true,
      selectedProgramCode: group,
      passengers:
        sc.passengers.SENIOR > 0
          ? {
              ...sc.passengers,
              ADULT: Math.max(1, sc.passengers.ADULT + sc.passengers.SENIOR),
              SENIOR: 0,
            }
          : sc.passengers,
    });
  };

  const handleSearchFlights = () => {
    if (!isFormExpanded) {
      openDestPicker();
      return;
    }
    setRecentSearch({
      originCode: sc.originCode,
      destinationCode: sc.destinationCode,
      depDate: sc.departureDate,
      retDate: sc.tripType === 'ROUND_TRIP' ? sc.returnDate : null,
    });
    dismissFocus();
    if (uxMode === 'ORIGINAL') {
      updateSearchCriteria({ useLotuSociety: false });
      navigate(ROUTES.BOOKING_AVAILABILITY);
      return;
    }
    navigate(ROUTES.BOOKING_FLIGHTS);
  };

  const handleQuickManage = (e?: React.FormEvent, featureHint?: string) => {
    if (e) e.preventDefault();
    const targetPnr = pnrInput.trim().toUpperCase() || 'VN8K2P';
    const targetLast = lastNameInput.trim().toUpperCase() || 'NGUYEN';
    const found = findBookingByPnrAndLastName(targetPnr, targetLast);
    if (!found && (pnrInput.trim() || lastNameInput.trim())) {
      pushToast({
        type: 'error',
        title: 'Không tìm thấy mã đặt chỗ',
        description: 'Gợi ý mã demo: VN8K2P (NGUYEN), VN4FPT (LE), VN60SR (PHAM).',
      });
      return;
    }
    if (featureHint && !pnrInput.trim()) {
      pushToast({
        type: 'info',
        title: featureHint,
        description: 'Mở hồ sơ đặt chỗ mẫu VN8K2P để thao tác dịch vụ.',
      });
    }
    dismissFocus();
    navigate(`${ROUTES.MANAGE_BOOKING}?pnr=${(found?.pnrCode || targetPnr)}&lastName=${targetLast}`);
  };

  const handleQuickCheckin = (e: React.FormEvent) => {
    e.preventDefault();
    const idVal = checkinIdInput.trim().toUpperCase();
    const lastVal = checkinLastName.trim().toUpperCase();
    if (!idVal || !lastVal) {
      setCheckinResult({
        ok: false,
        message: 'Vui lòng nhập đầy đủ thông tin mã đặt chỗ và Họ hành khách (Gợi ý: VN8K2P / NGUYEN).',
      });
      return;
    }
    const found = findBookingByPnrAndLastName(idVal, lastVal);
    if (!found) {
      setCheckinResult({
        ok: false,
        message: 'Không tìm thấy đặt chỗ khớp với thông tin đã nhập (Gợi ý: VN8K2P / NGUYEN hoặc VN60SR / PHAM).',
      });
      return;
    }
    if (found.status === 'CANCELLED') {
      setCheckinResult({ ok: false, message: 'Đặt chỗ đã hủy, không thể làm thủ tục.' });
      return;
    }
    if (found.passengers.some((p) => p.requiresCounterCheckIn)) {
      setCheckinResult({
        ok: false,
        message:
          'CHẶN ONLINE CHECK-IN THEO QUY ĐỊNH VNA: Hành khách Người cao tuổi (60+) mua vé ưu đãi nội địa vui lòng làm thủ tục tại quầy sân bay kèm CCCD/VNeID.',
      });
      return;
    }
    setCheckinResult({
      ok: true,
      message: `Làm thủ tục trực tuyến thành công cho mã ${found.pnrCode} (${found.outboundFlight.flightNumber}).`,
    });
  };

  const handleStatusSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanNum = statusFlightNo.replace(/^VN/i, '').trim() || '213';
    const routeLabel =
      statusFromOptional.trim().toUpperCase() || `${sc.originCode} → ${sc.destinationCode}`;
    setStatusResult({
      flightNo: `VN${cleanNum}`,
      route: routeLabel.includes('→') ? routeLabel : `${routeLabel} → SGN`,
      terminal: sc.originCode === 'SGN' ? 'Nhà ga T3' : 'Nhà ga T1',
      status: 'Đúng lịch',
    });
  };

  const tabs: { key: WidgetTab; label: string; isHighlight?: boolean }[] = [
    { key: 'BUY', label: 'Mua vé' },
    ...(dsmLayout.placements.lotuSocietyAsBookingTab
      ? [{ key: 'LOTUSOCIETY' as const, label: 'Ưu đãi LotuSociety', isHighlight: true }]
      : []),
    { key: 'MANAGE', label: 'Quản lý đặt chỗ' },
    { key: 'CHECKIN', label: 'Làm thủ tục' },
    { key: 'STATUS', label: 'Trạng thái chuyến bay' },
    { key: 'SCHEDULE', label: 'Tra cứu lịch bay' },
  ];

  const schedOriginAirport = getAirportByCode(scheduleOrigin);
  const schedDestAirport = scheduleDest ? getAirportByCode(scheduleDest) : null;

  return (
    <>
      {isFocused &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 bg-black/45 z-[25] transition-opacity"
            onClick={dismissFocus}
          />,
          document.body
        )}

      <div
        id="bookingSection"
        className="relative rounded-[24px] bg-white shadow-[0_8px_20px_0_rgba(0,0,0,0.16)]"
      >
        {/* Thanh Tab chữ thuần chuẩn 1:1 VNA */}
        <div className="flex items-center overflow-x-auto no-scrollbar rounded-t-[24px] shadow-[0_8px_15px_-5px_rgba(22,105,135,0.14)] px-4 bg-white">
          {tabs.map((t) => {
            const active = activeTab === t.key;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => {
                  setActiveTab(t.key);
                  setCheckinResult(null);
                  setAirportPicker(null);
                  setCalendarOpen(false);
                  setPassengerModalOpen(false);
                  setSchedulePicker(null);
                }}
                className={`flex-1 min-w-[130px] h-[50px] px-3 text-[15px] lg:text-[16px] leading-[24px] font-semibold text-center transition border-b-[2px] whitespace-nowrap ${
                  active
                    ? 'border-[#006885] text-[#006885]'
                    : t.isHighlight
                      ? 'border-transparent text-[#9b5d0d] font-bold hover:text-[#006885]'
                      : 'border-transparent text-[#656565] hover:text-[#006885]'
                }`}
              >
                {t.label}
                {t.isHighlight && (
                  <span className="ml-1.5 rounded-full bg-[#fcf5c5] border border-[#dba410] px-1.5 py-0.5 text-[9px] font-extrabold text-[#6d3d16]">
                    MỚI
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Tab 1: Mua vé */}
        {activeTab === 'BUY' && (
          <div className="px-4 sm:px-8 py-4 sm:py-5 space-y-4">
            {/* Hàng 1: Pills Khứ hồi / Một chiều / Nhiều chặng + Radio Tiền / Tiền và dặm / LotuSociety / Dặm bay */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-4 sm:gap-6">
                <div className="flex flex-wrap items-center gap-2">
                  {[
                    { key: 'ROUND_TRIP' as const, label: 'Khứ hồi' },
                    { key: 'ONE_WAY' as const, label: 'Một chiều' },
                  ].map((t) => (
                    <button
                      key={t.key}
                      type="button"
                      onClick={() => {
                        setIsFocused(true);
                        updateSearchCriteria({ tripType: t.key });
                      }}
                      className={`h-[38px] rounded-[24px] px-4 text-[14px] leading-[18.2px] shadow-[0_0_2px_0.5px_rgba(0,0,0,0.08),0_1px_2px_0_rgba(0,0,0,0.04)] transition ${
                        sc.tripType === t.key
                          ? 'bg-[#cce1e7] text-[#006885] font-semibold'
                          : 'bg-white text-[#292929] font-medium hover:text-[#006885]'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() =>
                      pushToast({
                        type: 'info',
                        title: 'Nhiều chặng',
                        description: 'Bản Demo hỗ trợ đặt vé Một chiều và Khứ hồi hoàn chỉnh.',
                      })
                    }
                    className="h-[38px] rounded-[24px] px-4 text-[14px] leading-[18.2px] font-medium bg-white text-[#292929] shadow-[0_0_2px_0.5px_rgba(0,0,0,0.08),0_1px_2px_0_rgba(0,0,0,0.04)] hover:text-[#006885] transition"
                  >
                    Nhiều chặng
                  </button>
                </div>

                {showInlinePayments && (
                  <div className="flex flex-wrap items-center gap-5 text-[13.5px]">
                    <button
                      type="button"
                      onClick={() => updateSearchCriteria({ useLotuSociety: false })}
                      className="inline-flex items-center gap-2 cursor-pointer"
                    >
                      <span
                        className={`h-4 w-4 rounded-full border flex items-center justify-center ${
                          !sc.useLotuSociety || !activeReg
                            ? 'border-[#006885]'
                            : 'border-[#8e9599]'
                        }`}
                      >
                        {(!sc.useLotuSociety || !activeReg) && (
                          <span className="h-2 w-2 rounded-full bg-[#006885]" />
                        )}
                      </span>
                      <span className="font-medium text-[#292929]">Tiền</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        pushToast({
                          type: 'info',
                          title: 'Tiền và dặm',
                          description: 'Chọn "Tiền" hoặc "LotuSociety" để tiếp tục luồng đặt vé Demo.',
                        })
                      }
                      className="inline-flex items-center gap-2 text-[#525252] hover:text-[#006885]"
                    >
                      <span className="h-4 w-4 rounded-full border border-[#8e9599] inline-block" />
                      <span>Tiền và dặm</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleClickLotuSociety}
                      className={`inline-flex items-center gap-1 font-medium transition ${
                        uxMode === 'ENHANCED' && activeReg && sc.useLotuSociety
                          ? 'rounded-full bg-[#fcf5c5] border border-[#dba410] px-3 py-1 text-[#003240] font-semibold'
                          : 'text-[#006885] underline underline-offset-4 hover:text-[#004457]'
                      }`}
                    >
                      <span>
                        {activeReg && uxMode === 'ENHANCED'
                          ? `LotuSociety (${activeReg.programCode})`
                          : 'LotuSociety'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        dismissFocus();
                        if (!currentUser) openLoginModal(ROUTES.ACCOUNT_OVERVIEW);
                        else navigate(ROUTES.ACCOUNT_OVERVIEW);
                      }}
                      className="text-[#006885] font-medium underline underline-offset-4 hover:text-[#004457]"
                    >
                      Dặm bay
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Khung chọn 4 nhóm khách hàng dùng chung (chỉ hiện khi tích chọn ô Áp dụng ưu đãi theo nhóm khách hàng) */}
            {isFormExpanded &&
              dsmLayout.placements.lotuSocietyInlineToggle &&
              isGroupDiscountChecked && (
                <div className="rounded-[12px] bg-[#f8fbfc] border border-[#dbe6ea] px-4 py-3 space-y-2.5 text-[12.5px]">
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                    {(
                      [
                        { key: 'LOTUSTUDENTS' as const, label: 'Sinh viên (15–31 tuổi)' },
                        { key: 'LOTUSYOUTH' as const, label: 'Khách trẻ (12–25 tuổi)' },
                        { key: 'LOTUSOCIATES' as const, label: 'Doanh nghiệp & Đối tác' },
                        { key: 'SENIOR_60' as const, label: 'Người cao tuổi (Từ 60 tuổi)' },
                      ]
                    ).map((opt) => (
                      <label
                        key={opt.key}
                        className="inline-flex items-center gap-2 cursor-pointer text-[#292929]"
                      >
                        <input
                          type="radio"
                          name="widgetGroupDiscount"
                          checked={selectedGroupKey === opt.key}
                          onChange={() => handlePickGroup(opt.key)}
                          className="accent-[#006885]"
                        />
                        <span
                          className={
                            selectedGroupKey === opt.key ? 'font-bold text-[#006885]' : ''
                          }
                        >
                          {opt.label}
                        </span>
                      </label>
                    ))}
                  </div>

                  {(selectedGroupKey === 'LOTUSTUDENTS' || selectedGroupKey === 'LOTUSYOUTH') &&
                    totalPax > 1 && (
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#dbe6ea] text-[12px] text-[#555555]">
                        <span>
                          Lưu ý: Ưu đãi Sinh viên / Khách trẻ áp dụng 01 khách chính chủ trên mỗi mã đặt chỗ.
                        </span>
                        <div className="flex flex-wrap items-center gap-3 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              updateSearchCriteria({
                                passengers: { ADULT: 1, SENIOR: 0, CHILD: 0, INFANT: 0 },
                              })
                            }
                            className="font-semibold text-[#006885] underline hover:text-[#004c62]"
                          >
                            Đặt về 01 khách
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const shareUrl = `${window.location.origin}${ROUTES.REGISTER}`;
                              if (navigator.clipboard?.writeText) {
                                navigator.clipboard.writeText(shareUrl).catch(() => {});
                              }
                              pushToast({
                                type: 'success',
                                title: 'Đã sao chép đường dẫn mời bạn đi cùng',
                                description: shareUrl,
                              });
                            }}
                            className="font-semibold text-[#006885] underline hover:text-[#004c62]"
                          >
                            Sao chép link mời bạn đi cùng
                          </button>
                        </div>
                      </div>
                    )}
                </div>
              )}

            {/* Hàng 2: Từ -> Đến (Gạch chân mảnh border-b border-[#dcdcdc] chuẩn 1:1) */}
            <div className="grid grid-cols-1 md:grid-cols-11 gap-4 items-center">
              {/* Từ */}
              <button
                type="button"
                onClick={openOriginPicker}
                className="md:col-span-5 border-b border-[#dcdcdc] hover:border-[#006885] pl-3 sm:pl-5 pb-2 text-left transition"
              >
                <div className="flex items-center gap-2 text-[14px] leading-[21px] text-[#656565]">
                  <img
                    src={VNA_ASSETS.PLANE_UP}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="w-5 h-5"
                  />
                  <span>Từ</span>
                </div>
                <div className="flex flex-wrap items-center gap-2.5 mt-1 min-h-[54px] sm:min-h-[70px]">
                  <span className="text-[32px] sm:text-[42px] lg:text-[48px] leading-[42px] sm:leading-[58px] lg:leading-[68px] font-semibold tracking-tight text-[#292929]">
                    {origin?.code || 'HAN'}
                  </span>
                  <span className="rounded-full bg-[#f2f7f9] border border-[#005c76] px-2.5 py-0.5 text-[12px] leading-[20px] font-normal text-[#006885]">
                    {origin ? `${origin.city}, ${origin.country}` : 'Hà Nội, Việt Nam'}
                  </span>
                </div>
              </button>

              {/* Nút đảo chiều */}
              <div className="md:col-span-1 flex justify-center">
                <button
                  type="button"
                  onClick={handleSwapAirports}
                  aria-label="Đảo chiều sân bay"
                  className="h-[36px] w-[36px] rounded-full bg-[#f9f9f9] hover:bg-[#eef4f6] flex items-center justify-center transition"
                >
                  <img
                    src={VNA_ASSETS.TRANS_ARROW}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="w-5 h-5"
                  />
                </button>
              </div>

              {/* Đến */}
              <button
                type="button"
                onClick={openDestPicker}
                className="md:col-span-5 border-b border-[#dcdcdc] hover:border-[#006885] pl-3 sm:pl-5 pb-2 text-left transition"
              >
                <div className="flex items-center gap-2 text-[14px] leading-[21px] text-[#656565]">
                  <img
                    src={VNA_ASSETS.PLANE_DOWN}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="w-5 h-5"
                  />
                  <span>Đến</span>
                </div>
                <div className="flex flex-wrap items-center gap-2.5 mt-1 min-h-[54px] sm:min-h-[70px]">
                  {isFormExpanded ? (
                    <>
                      <span className="text-[32px] sm:text-[42px] lg:text-[48px] leading-[42px] sm:leading-[58px] lg:leading-[68px] font-semibold tracking-tight text-[#292929]">
                        {dest?.code || 'SGN'}
                      </span>
                      <span className="rounded-full bg-[#f2f7f9] border border-[#005c76] px-2.5 py-0.5 text-[12px] leading-[20px] font-normal text-[#006885]">
                        {dest ? `${dest.city}, ${dest.country}` : 'TP. Hồ Chí Minh, Việt Nam'}
                      </span>
                    </>
                  ) : (
                    <span className="text-[22px] sm:text-[24px] leading-[32px] font-semibold text-[#c5cdd0]">
                      Chọn điểm đến
                    </span>
                  )}
                </div>
              </button>
            </div>

            {/* Hàng 3 (Progressive Disclosure Stage 2 & 3): Ngày bay & Hành khách */}
            {isFormExpanded && (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-end pt-1">
                <button
                  type="button"
                  onClick={openCalendarPopover}
                  className="md:col-span-6 border-b border-[#dcdcdc] hover:border-[#006885] pl-3 sm:pl-5 pb-2.5 text-left transition"
                >
                  <div className="flex items-center gap-2 text-[14px] leading-[21px] text-[#656565]">
                    <img
                      src={VNA_ASSETS.CALENDAR_ICON}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="w-5 h-5"
                    />
                    <span>{sc.tripType === 'ROUND_TRIP' ? 'Ngày đi - Ngày về' : 'Ngày đi'}</span>
                  </div>
                  <div
                    className={`text-[18px] sm:text-[20px] font-semibold mt-1.5 ${
                      datesTouched || dsmLayout.placements.bookingAlwaysExpanded
                        ? 'text-[#292929]'
                        : 'text-[#656565]'
                    }`}
                  >
                    {datesTouched || dsmLayout.placements.bookingAlwaysExpanded
                      ? `${formatDateVN(sc.departureDate)}${
                          sc.tripType === 'ROUND_TRIP' && sc.returnDate
                            ? ` - ${formatDateVN(sc.returnDate)}`
                            : ''
                        }`
                      : sc.tripType === 'ROUND_TRIP'
                        ? 'DD/MM/YYYY - DD/MM/YYYY'
                        : 'DD/MM/YYYY'}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={openPassengerPopover}
                  className="md:col-span-6 border-b border-[#dcdcdc] hover:border-[#006885] pl-3 sm:pl-5 pb-2.5 text-left transition"
                >
                  <div className="flex items-center gap-2 text-[14px] leading-[21px] text-[#656565]">
                    <Users className="w-4 h-4 text-[#006885]" />
                    <span>Hành khách</span>
                  </div>
                  <div className="text-[18px] sm:text-[20px] font-semibold text-[#292929] mt-1.5 truncate">
                    {String(totalPax).padStart(2, '0')} Hành khách
                  </div>
                </button>
              </div>
            )}

            {/* Collapsible Promo Input khi bấm "Mã khuyến mại" */}
            {isFormExpanded && (showPromoInput || sc.promoCode) && (
              <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
                <input
                  type="text"
                  value={sc.promoCode}
                  onChange={(e) => updateSearchCriteria({ promoCode: e.target.value.toUpperCase() })}
                  placeholder="Nhập mã khuyến mại (VD: VNAWELCOME)"
                  className="rounded-[10px] border border-[#bdbdbd] px-3.5 py-2 text-[13px] w-72 focus:border-[#006885] focus:outline-none"
                />
              </div>
            )}

            {/* Hàng Đáy 1:1 VNA: Bên trái Tìm kiếm gần đây (+ Xem giá vé lân cận) | Bên phải Mã KM + Tìm chuyến bay */}
            {(recentSearch || isFormExpanded) && (
              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                {/* Left Side: Tìm kiếm gần đây + checkbox ngày lân cận */}
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                  {recentSearch && (
                    <div className="flex flex-wrap items-center gap-2 border-l-2 border-[#dba410] pl-2.5 py-0.5 text-[12px]">
                      <span className="text-[#656565]">Tìm kiếm gần đây</span>
                      <div className="inline-flex items-center gap-1.5 rounded-full bg-[#f8f9fa] border border-[#e5e7eb] px-2.5 py-1 text-[#292929]">
                        <button
                          type="button"
                          onClick={handleApplyRecentSearch}
                          className="font-semibold hover:text-[#006885] transition"
                        >
                          {recentSearch.originCode} ⇄ {recentSearch.destinationCode}{' '}
                          <span className="font-normal text-[#555555]">
                            {formatRecentDateShort(recentSearch.depDate)}
                            {recentSearch.retDate
                              ? ` → ${formatRecentDateShort(recentSearch.retDate)}`
                              : ''}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setRecentSearch(null)}
                          aria-label="Xóa tìm kiếm gần đây"
                          className="text-slate-400 hover:text-slate-700"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  )}

                  {isFormExpanded && (
                    <label className="inline-flex items-center gap-2 text-[13px] text-[#292929] cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={flexibleDates}
                        onChange={(e) => setFlexibleDates(e.target.checked)}
                        className="h-4 w-4 rounded border-slate-300 accent-[#006885]"
                      />
                      <span>Xem giá vé các ngày lân cận</span>
                    </label>
                  )}

                  {isFormExpanded && dsmLayout.placements.lotuSocietyInlineToggle && (
                    <label className="inline-flex items-center gap-2 text-[13px] text-[#006885] font-semibold cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={isGroupDiscountChecked}
                        onChange={(e) => handleToggleGroupDiscount(e.target.checked)}
                        className="h-4 w-4 rounded border-slate-300 accent-[#006885]"
                      />
                      <span>
                        Áp dụng ưu đãi theo nhóm khách hàng
                        {currentUser && activeReg?.status === 'VERIFIED'
                          ? ` (Đã kích hoạt ${LOTUS_PROGRAMS[activeReg.programCode].name})`
                          : ''}
                      </span>
                    </label>
                  )}
                </div>

                {/* Right Side: Mã khuyến mại + Compact Tìm chuyến bay */}
                {isFormExpanded && (
                  <div className="flex flex-wrap items-center justify-between sm:justify-end gap-4 sm:gap-5 w-full sm:w-auto sm:ml-auto">
                    <button
                      type="button"
                      onClick={() => setShowPromoInput((v) => !v)}
                      className="text-[14px] font-semibold text-[#006885] hover:underline"
                    >
                      Mã khuyến mại
                    </button>

                    <button
                      type="button"
                      onClick={handleSearchFlights}
                      className="w-full sm:w-auto h-[46px] px-7 rounded-[12px] bg-[#006885] hover:bg-[#005066] text-[14px] font-semibold text-white transition shrink-0"
                    >
                      Tìm chuyến bay
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Tab Đặc quyền LotuSociety (khi DSM Studio bật lotuSocietyAsBookingTab) */}
        {activeTab === 'LOTUSOCIETY' && (
          <div className="p-6 space-y-4">
            <div className="text-sm font-bold text-[#005066]">
              Chọn nhóm ưu đãi để tìm chuyến bay giá đặc quyền ngay:
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                {
                  title: 'LotuStudents (15–31)',
                  desc: 'Giảm 10% + 1 kiện 23kg + Đổi lần 1 miễn phí',
                  onClick: () => navigate('/lotusociety/lotustudents'),
                },
                {
                  title: 'LotusYouth (12–25)',
                  desc: 'Giảm đến 10% chỉ cần CCCD/Hộ chiếu',
                  onClick: () => navigate('/lotusociety/lotusyouth'),
                },
                {
                  title: 'LotuSociates (Doanh nghiệp)',
                  desc: 'Giảm 10–15% cho nhân viên & người thân',
                  onClick: () => navigate('/lotusociety/lotusociates'),
                },
                {
                  title: 'Người cao tuổi (60+)',
                  desc: 'Giảm 15% nội địa — Tìm vé ngay',
                  onClick: () => {
                    updateSearchCriteria({
                      passengers: { ADULT: 0, SENIOR: 1, CHILD: 0, INFANT: 0 },
                      useLotuSociety: false,
                    });
                    navigate(ROUTES.BOOKING_AVAILABILITY);
                  },
                },
              ].map((c) => (
                <button
                  key={c.title}
                  type="button"
                  onClick={c.onClick}
                  className="text-left rounded-2xl border border-[#cce1e7] bg-[#f2f7f9] hover:border-[#006885] p-3.5 transition"
                >
                  <div className="text-xs font-bold text-[#003240]">{c.title}</div>
                  <div className="text-[11px] text-slate-600 mt-1">{c.desc}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Tab 2: Quản lý đặt chỗ (1:1 VNA underlined inputs + 5 quick feature links) */}
        {activeTab === 'MANAGE' && (
          <form onSubmit={(e) => handleQuickManage(e)} className="px-6 sm:px-8 py-6 space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-end">
              <div className="md:col-span-5 border-b border-[#dcdcdc] focus-within:border-[#006885] pb-2">
                <label className="block text-[12px] text-[#656565] mb-1">
                  Mã đặt chỗ/số vé điện tử
                </label>
                <input
                  type="text"
                  value={pnrInput}
                  onChange={(e) => setPnrInput(e.target.value.toUpperCase())}
                  placeholder="Nhập mã đặt chỗ/số vé điện tử"
                  className="w-full text-[15px] font-medium text-[#292929] placeholder:text-[#b4bcc0] focus:outline-none bg-transparent uppercase"
                />
              </div>

              <div className="md:col-span-5 border-b border-[#dcdcdc] focus-within:border-[#006885] pb-2">
                <label className="block text-[12px] text-[#656565] mb-1">Họ</label>
                <input
                  type="text"
                  value={lastNameInput}
                  onChange={(e) => setLastNameInput(e.target.value.toUpperCase())}
                  placeholder="Nhập họ"
                  className="w-full text-[15px] font-medium text-[#292929] placeholder:text-[#b4bcc0] focus:outline-none bg-transparent uppercase"
                />
              </div>

              <div className="md:col-span-2 flex justify-end">
                <button
                  type="submit"
                  className="w-full md:w-auto h-[46px] px-7 rounded-[12px] bg-[#006885] hover:bg-[#005066] text-[14px] font-semibold text-white transition"
                >
                  Tìm kiếm
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-[13px] font-medium text-[#006885]">
                {[
                  'Giữ giá tốt',
                  'Chọn chỗ ngồi',
                  'Thêm dịch vụ bổ trợ',
                  'Thông tin hành lý',
                  'Thay đổi chuyến bay',
                ].map((label) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => handleQuickManage(undefined, label)}
                    className="hover:underline"
                  >
                    {label}
                  </button>
                ))}
              </div>
              <span className="text-[11.5px] text-[#757575]">
                Mã mẫu Demo: <strong>VN8K2P</strong> (NGUYEN) • <strong>VN4FPT</strong> (LE)
              </span>
            </div>
          </form>
        )}

        {/* Tab 3: Làm thủ tục (1:1 VNA radio mode + underlined inputs + footnote) */}
        {activeTab === 'CHECKIN' && (
          <form onSubmit={handleQuickCheckin} className="px-6 sm:px-8 py-6 space-y-5">
            <div className="flex flex-wrap items-center gap-6 text-[13.5px] text-[#292929]">
              {[
                { key: 'PNR' as const, label: 'Mã đặt chỗ (PNR)' },
                { key: 'ETICKET' as const, label: 'Số vé điện tử' },
                { key: 'FFP' as const, label: 'Số thẻ FFP' },
              ].map((m) => (
                <label key={m.key} className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="checkinMode"
                    checked={checkinMode === m.key}
                    onChange={() => setCheckinMode(m.key)}
                    className="accent-[#006885] w-4 h-4"
                  />
                  <span>{m.label}</span>
                </label>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-end">
              <div className="md:col-span-5 border-b border-[#dcdcdc] focus-within:border-[#006885] pb-2">
                <label className="block text-[12px] text-[#656565] mb-1">
                  {checkinMode === 'PNR'
                    ? 'Mã đặt chỗ (PNR)'
                    : checkinMode === 'ETICKET'
                      ? 'Số vé điện tử'
                      : 'Số thẻ Bông Sen Vàng (FFP)'}
                </label>
                <input
                  type="text"
                  value={checkinIdInput}
                  onChange={(e) => setCheckinIdInput(e.target.value.toUpperCase())}
                  placeholder={
                    checkinMode === 'PNR'
                      ? 'Nhập mã đặt chỗ'
                      : checkinMode === 'ETICKET'
                        ? 'Nhập số vé 738...'
                        : 'Nhập số thẻ hội viên'
                  }
                  className="w-full text-[15px] font-medium text-[#292929] placeholder:text-[#b4bcc0] focus:outline-none bg-transparent uppercase"
                />
              </div>

              <div className="md:col-span-5 border-b border-[#dcdcdc] focus-within:border-[#006885] pb-2">
                <label className="block text-[12px] text-[#656565] mb-1">Họ</label>
                <input
                  type="text"
                  value={checkinLastName}
                  onChange={(e) => setCheckinLastName(e.target.value.toUpperCase())}
                  placeholder="Nhập họ"
                  className="w-full text-[15px] font-medium text-[#292929] placeholder:text-[#b4bcc0] focus:outline-none bg-transparent uppercase"
                />
              </div>

              <div className="md:col-span-2 flex justify-end">
                <button
                  type="submit"
                  className="w-full md:w-auto h-[46px] px-7 rounded-[12px] bg-[#006885] hover:bg-[#005066] text-[14px] font-semibold text-white transition"
                >
                  Làm thủ tục
                </button>
              </div>
            </div>

            {checkinResult && (
              <div
                className={`rounded-xl p-3 text-xs border ${
                  checkinResult.ok
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-amber-50 border-amber-300 text-amber-950'
                }`}
              >
                {checkinResult.message}
              </div>
            )}

            <p className="text-[12px] text-[#656565]">
              Quý khách có thể làm thủ tục trực tuyến từ 24 đến 01 tiếng trước chuyến bay.
            </p>
          </form>
        )}

        {/* Tab 4: Trạng thái chuyến bay (1:1 VNA radio + VN prefix + footnote) */}
        {activeTab === 'STATUS' && (
          <form onSubmit={handleStatusSearch} className="px-6 sm:px-8 py-6 space-y-5">
            <div className="flex flex-wrap items-center gap-6 text-[13.5px] text-[#292929]">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="statusMode"
                  checked={statusMode === 'FLIGHT_NO'}
                  onChange={() => setStatusMode('FLIGHT_NO')}
                  className="accent-[#006885] w-4 h-4"
                />
                <span>Số hiệu chuyến bay</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="statusMode"
                  checked={statusMode === 'ROUTE'}
                  onChange={() => setStatusMode('ROUTE')}
                  className="accent-[#006885] w-4 h-4"
                />
                <span>Đường bay</span>
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-end">
              {statusMode === 'FLIGHT_NO' ? (
                <div className="md:col-span-3 border-b border-[#dcdcdc] focus-within:border-[#006885] pb-2">
                  <label className="block text-[12px] text-[#656565] mb-1">
                    Số hiệu chuyến bay
                  </label>
                  <div className="flex items-center gap-1.5 text-[15px] font-semibold text-[#292929]">
                    <span className="text-[#006885]">VN</span>
                    <input
                      type="text"
                      value={statusFlightNo}
                      onChange={(e) => setStatusFlightNo(e.target.value.toUpperCase())}
                      placeholder="1234"
                      className="w-full focus:outline-none bg-transparent"
                    />
                  </div>
                </div>
              ) : (
                <div className="md:col-span-3 border-b border-[#dcdcdc] focus-within:border-[#006885] pb-2">
                  <label className="block text-[12px] text-[#656565] mb-1">Đường bay</label>
                  <input
                    type="text"
                    value={statusFromOptional || `${sc.originCode} → ${sc.destinationCode}`}
                    onChange={(e) => setStatusFromOptional(e.target.value.toUpperCase())}
                    placeholder="HAN → SGN"
                    className="w-full text-[15px] font-medium text-[#292929] focus:outline-none bg-transparent"
                  />
                </div>
              )}

              <div className="md:col-span-4 border-b border-[#dcdcdc] focus-within:border-[#006885] pb-2">
                <label className="block text-[12px] text-[#656565] mb-1">
                  Từ (không bắt buộc)
                </label>
                <input
                  type="text"
                  value={statusFromOptional}
                  onChange={(e) => setStatusFromOptional(e.target.value)}
                  placeholder="Chọn điểm đi"
                  className="w-full text-[15px] font-medium text-[#292929] placeholder:text-[#b4bcc0] focus:outline-none bg-transparent"
                />
              </div>

              <div className="md:col-span-3 border-b border-[#dcdcdc] focus-within:border-[#006885] pb-2">
                <label className="block text-[12px] text-[#656565] mb-1">Ngày bay</label>
                <input
                  type="date"
                  value={statusDate}
                  onChange={(e) => setStatusDate(e.target.value)}
                  className="w-full text-[14px] font-medium text-[#292929] focus:outline-none bg-transparent"
                />
              </div>

              <div className="md:col-span-2 flex justify-end">
                <button
                  type="submit"
                  className="w-full md:w-auto h-[46px] px-6 rounded-[12px] bg-[#006885] hover:bg-[#005066] text-[14px] font-semibold text-white transition whitespace-nowrap"
                >
                  Tìm chuyến bay
                </button>
              </div>
            </div>

            {statusResult && (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs text-emerald-950 flex flex-wrap items-center justify-between gap-2">
                <span>
                  Chuyến bay <strong>{statusResult.flightNo}</strong> ({statusResult.route}) •{' '}
                  {statusResult.terminal} • Ngày {formatDateVN(statusDate)}
                </span>
                <span className="font-bold text-emerald-700">{statusResult.status}</span>
              </div>
            )}

            <p className="text-[12px] text-[#656565]">
              *Thông tin trạng thái chuyến bay sẽ chỉ có sẵn trong vòng 48 giờ trước khi chuyến bay cất cánh hoặc hạ cánh.
            </p>
          </form>
        )}

        {/* Tab 5: Tra cứu lịch bay (1:1 VNA Từ <-> Đến) */}
        {activeTab === 'SCHEDULE' && (
          <div className="px-6 sm:px-8 py-6 space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-11 gap-4 items-center">
              <button
                type="button"
                onClick={() => {
                  setIsFocused(true);
                  setSchedulePicker('ORIGIN');
                }}
                className="md:col-span-4 border-b border-[#dcdcdc] hover:border-[#006885] pb-2 text-left transition"
              >
                <div className="flex items-center gap-2 text-[13px] text-[#656565]">
                  <img
                    src={VNA_ASSETS.PLANE_UP}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="w-4 h-4"
                  />
                  <span>Từ</span>
                </div>
                <div className="flex items-center gap-2 mt-1 min-h-[54px]">
                  <span className="text-[36px] leading-none font-semibold text-[#292929]">
                    {scheduleOrigin}
                  </span>
                  <span className="rounded-full bg-[#f2f7f9] border border-[#005c76] px-2.5 py-0.5 text-[11.5px] text-[#006885]">
                    {schedOriginAirport
                      ? `${schedOriginAirport.city}, ${schedOriginAirport.country}`
                      : scheduleOrigin}
                  </span>
                </div>
              </button>

              <div className="md:col-span-1 flex justify-center">
                <button
                  type="button"
                  onClick={() => {
                    const nextDest = scheduleOrigin;
                    setScheduleOrigin(scheduleDest || 'SGN');
                    setScheduleDest(nextDest);
                  }}
                  aria-label="Đảo chiều lịch bay"
                  className="h-9 w-9 rounded-full bg-[#f9f9f9] hover:bg-[#eef4f6] flex items-center justify-center"
                >
                  <img
                    src={VNA_ASSETS.TRANS_ARROW}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="w-4 h-4"
                  />
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  setIsFocused(true);
                  setSchedulePicker('DESTINATION');
                }}
                className="md:col-span-4 border-b border-[#dcdcdc] hover:border-[#006885] pb-2 text-left transition"
              >
                <div className="flex items-center gap-2 text-[13px] text-[#656565]">
                  <img
                    src={VNA_ASSETS.PLANE_DOWN}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="w-4 h-4"
                  />
                  <span>Đến</span>
                </div>
                <div className="flex items-center gap-2 mt-1 min-h-[54px]">
                  {scheduleDest && schedDestAirport ? (
                    <>
                      <span className="text-[36px] leading-none font-semibold text-[#292929]">
                        {scheduleDest}
                      </span>
                      <span className="rounded-full bg-[#f2f7f9] border border-[#005c76] px-2.5 py-0.5 text-[11.5px] text-[#006885]">
                        {schedDestAirport.city}, {schedDestAirport.country}
                      </span>
                    </>
                  ) : (
                    <span className="text-[20px] font-semibold text-[#c5cdd0]">
                      Chọn điểm đến
                    </span>
                  )}
                </div>
              </button>

              <div className="md:col-span-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    const destCode = scheduleDest || 'SGN';
                    setScheduleDest(destCode);
                    setScheduleResults(
                      generateFlightsForRoute(scheduleOrigin, destCode, scheduleDate)
                    );
                  }}
                  className="w-full md:w-auto h-[46px] px-5 rounded-[12px] bg-[#006885] hover:bg-[#005066] text-[14px] font-semibold text-white whitespace-nowrap transition"
                >
                  Tìm chuyến bay
                </button>
              </div>
            </div>

            {scheduleResults && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs pt-1">
                {scheduleResults.slice(0, 6).map((f) => (
                  <div
                    key={f.id}
                    className="rounded-xl border border-[#dbe6ea] p-3 bg-[#f2f7f9] flex items-center justify-between"
                  >
                    <div>
                      <strong className="text-[#006885]">{f.flightNumber}</strong>
                      <div className="text-[#555555] mt-0.5">{f.aircraft}</div>
                    </div>
                    <div className="text-right font-semibold text-[#292929]">
                      {f.departureTime} → {f.arrivalTime}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Inline Anchored Popovers */}
        {airportPicker && (
          <AirportPopover
            inline
            anchorClassName={
              airportPicker === 'ORIGIN'
                ? 'lg:left-6 lg:top-[156px]'
                : 'lg:right-6 lg:top-[156px]'
            }
            title={airportPicker === 'ORIGIN' ? 'Chọn điểm đi' : 'Chọn điểm đến'}
            selectedCode={airportPicker === 'ORIGIN' ? sc.originCode : sc.destinationCode}
            excludedCode={airportPicker === 'ORIGIN' ? sc.destinationCode : sc.originCode}
            onSelect={(code) => {
              updateSearchCriteria(
                airportPicker === 'ORIGIN' ? { originCode: code } : { destinationCode: code }
              );
              if (airportPicker === 'DESTINATION') {
                setDestinationPicked(true);
                window.setTimeout(() => setCalendarOpen(true), 60);
              }
            }}
            onClose={() => setAirportPicker(null)}
          />
        )}

        {calendarOpen && (
          <DualPriceCalendar
            inline
            anchorClassName="lg:left-6 lg:top-[246px]"
            tripType={sc.tripType}
            originCode={sc.originCode}
            destinationCode={sc.destinationCode}
            departureDate={sc.departureDate}
            returnDate={sc.returnDate}
            onApply={(dep, ret) => {
              updateSearchCriteria({ departureDate: dep, returnDate: ret });
              setDatesTouched(true);
            }}
            onClose={() => setCalendarOpen(false)}
          />
        )}

        {passengerModalOpen && (
          <PassengerModal
            inline
            anchorClassName="lg:right-6 lg:top-[246px]"
            counts={sc.passengers}
            onApply={(passengers) => updateSearchCriteria({ passengers })}
            onClose={() => setPassengerModalOpen(false)}
          />
        )}

        {schedulePicker && (
          <AirportPopover
            inline
            anchorClassName={
              schedulePicker === 'ORIGIN'
                ? 'lg:left-6 lg:top-[132px]'
                : 'lg:right-16 lg:top-[132px]'
            }
            title={schedulePicker === 'ORIGIN' ? 'Chọn điểm đi' : 'Chọn điểm đến'}
            selectedCode={schedulePicker === 'ORIGIN' ? scheduleOrigin : scheduleDest || 'SGN'}
            excludedCode={schedulePicker === 'ORIGIN' ? scheduleDest : scheduleOrigin}
            onSelect={(code) => {
              if (schedulePicker === 'ORIGIN') setScheduleOrigin(code);
              else setScheduleDest(code);
            }}
            onClose={() => setSchedulePicker(null)}
          />
        )}
      </div>
    </>
  );
};
