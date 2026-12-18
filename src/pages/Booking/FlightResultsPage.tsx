import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Award,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  ExternalLink,
  Filter,
  Flame,
  Info,
  Luggage,
  Plane,
  RefreshCw,
  SlidersHorizontal,
  Sparkles,
  Tag,
  X,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { VNA_ASSETS } from '../../config/dsmLayoutConfig';
import { LOTUS_PROGRAMS } from '../../constants/lotusPrograms';
import { ROUTES } from '../../constants/routes';
import { useAuth } from '../../contexts/AuthContext';
import { useBooking } from '../../contexts/BookingContext';
import { useDemoControl } from '../../contexts/DemoControlContext';
import { useLotuSociety } from '../../contexts/LotuSocietyContext';
import { BookingLayout } from '../../layouts/BookingLayout';
import { FastTrackEnrollDrawer } from '../../components/booking/FastTrackEnrollDrawer';
import { getAirportByCode } from '../../mocks/airports';
import { generateFlightsForRoute } from '../../services/flightGenerator';
import { evaluateFarePricing, getTotalPassengers } from '../../services/flightPricingEngine';
import { Fare, Flight } from '../../types';
import {
  addDays,
  compareTimeMinutes,
  findBlackoutPeriod,
  formatDateVN,
  formatWeekdayVN,
  getTodayISO,
} from '../../utils/dateUtils';
import { formatDurationVN } from '../../utils/formatters';

function formatPriceNumber(amount: number): string {
  return Math.round(amount).toLocaleString('vi-VN');
}

function getFullWeekdayVN(isoDate: string): string {
  const d = new Date(`${isoDate}T00:00:00`);
  const map = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  return map[d.getDay()] || formatWeekdayVN(isoDate);
}

export const FlightResultsPage: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser, currentAccount } = useAuth();
  const {
    dsmLayout,
    uxMode,
    simulatedSessionExpired,
    setSimulatedSessionExpired,
    openLoginModal,
    pushToast,
  } = useDemoControl();
  const { getPrimaryActiveRegistration, checkAgeEligibility, registrations } = useLotuSociety();
  const {
    draft,
    updateSearchCriteria,
    selectOutbound,
    selectInbound,
    clearSelectedFlights,
  } = useBooking();

  const sc = draft.searchCriteria;
  const activeReg = getPrimaryActiveRegistration();
  const totalPax = getTotalPassengers(sc.passengers);
  const isSelectingInbound =
    sc.tripType === 'ROUND_TRIP' && !!draft.outboundFlight && !!draft.outboundFare;

  // Dual Flow Switch: Normal Buying Flow (booking.vietnamairlines.com) vs LotuSociety Flow (lotusociety.vietnamairlines.com)
  const isLotuSocietyFlow = sc.useLotuSociety && !!activeReg;

  const activeOrigin = isSelectingInbound ? sc.destinationCode : sc.originCode;
  const activeDestination = isSelectingInbound ? sc.originCode : sc.destinationCode;
  const activeDate = isSelectingInbound ? sc.returnDate || sc.departureDate : sc.departureDate;

  const activeOriginCity = getAirportByCode(activeOrigin)?.city || activeOrigin;
  const activeDestCity = getAirportByCode(activeDestination)?.city || activeDestination;

  const [loading, setLoading] = useState(true);
  const [expandedFlight, setExpandedFlight] = useState<{
    flightId: string;
    cabin: 'ECONOMY' | 'PREMIUM_ECONOMY' | 'BUSINESS';
  } | null>(null);
  const [selectedFareId, setSelectedFareId] = useState<string | null>(null);
  const [detailFareModal, setDetailFareModal] = useState<Fare | null>(null);
  const [itineraryModalFlight, setItineraryModalFlight] = useState<Flight | null>(null);

  const [showDateChart, setShowDateChart] = useState(true);
  const [showFilterBar, setShowFilterBar] = useState(false);
  const [timeFilter, setTimeFilter] = useState<'ALL' | 'MORNING' | 'AFTERNOON' | 'EVENING'>('ALL');
  const [sortBy, setSortBy] = useState<'DEFAULT' | 'PRICE' | 'TIME'>('DEFAULT');

  const [showBaggageNote, setShowBaggageNote] = useState(false);
  const [showSpecialFee, setShowSpecialFee] = useState(false);
  const [showTaxNote, setShowTaxNote] = useState(false);
  const [fastTrackOpen, setFastTrackOpen] = useState(false);
  const [showViewerToast, setShowViewerToast] = useState(true);

  useEffect(() => {
    setLoading(true);
    setExpandedFlight(null);
    setSelectedFareId(null);
    const t = window.setTimeout(() => setLoading(false), 320);
    return () => window.clearTimeout(t);
  }, [activeOrigin, activeDestination, activeDate, isSelectingInbound]);

  const rawFlights = useMemo(
    () => generateFlightsForRoute(activeOrigin, activeDestination, activeDate),
    [activeOrigin, activeDestination, activeDate]
  );

  const filteredFlights = useMemo(() => {
    let list = rawFlights.filter((f) => {
      const hour = Number(f.departureTime.split(':')[0]);
      if (timeFilter === 'MORNING') return hour < 12;
      if (timeFilter === 'AFTERNOON') return hour >= 12 && hour < 18;
      if (timeFilter === 'EVENING') return hour >= 18;
      return true;
    });

    if (
      isSelectingInbound &&
      draft.outboundFlight &&
      activeDate === draft.outboundFlight.departureDate
    ) {
      list = list.filter(
        (f) => compareTimeMinutes(f.departureTime, draft.outboundFlight!.arrivalTime) >= 60
      );
    }

    if (sortBy === 'PRICE') {
      list = [...list].sort((a, b) => a.fares[0].basePriceVND - b.fares[0].basePriceVND);
    } else if (sortBy === 'TIME') {
      list = [...list].sort((a, b) => compareTimeMinutes(a.departureTime, b.departureTime));
    }
    return list;
  }, [rawFlights, timeFilter, sortBy, isSelectingInbound, draft.outboundFlight, activeDate]);

  // 11-day flexible bar-chart selector (-5 .. +5 days)
  const dateBars = useMemo(() => {
    const today = getTodayISO();
    const minValidDate = isSelectingInbound ? sc.departureDate : today;
    const list: { date: string; price: number; isBlackout: boolean; disabled: boolean }[] = [];

    for (let offset = -5; offset <= 5; offset++) {
      const d = addDays(activeDate, offset);
      const disabled = d < minValidDate;
      if (disabled) {
        list.push({ date: d, price: 0, isBlackout: false, disabled: true });
      } else {
        const dayFlights = generateFlightsForRoute(activeOrigin, activeDestination, d);
        let minDayPrice = Infinity;
        for (const fl of dayFlights) {
          const ecoFare =
            fl.fares.find((f) => f.fareFamilyCode === 'ECONOMY_LITE') ||
            fl.fares.find((f) => f.cabinClass === 'ECONOMY') ||
            fl.fares[0];
          const res = evaluateFarePricing({
            flight: fl,
            fare: ecoFare,
            passengers: sc.passengers,
            useLotuSociety: isLotuSocietyFlow,
            activeRegistration: activeReg,
            promoCode: sc.promoCode,
          });
          if (res.finalTotalVND < minDayPrice) minDayPrice = res.finalTotalVND;
        }
        list.push({
          date: d,
          price: Number.isFinite(minDayPrice) ? minDayPrice : 0,
          isBlackout: !!findBlackoutPeriod(d),
          disabled: false,
        });
      }
    }
    return list;
  }, [
    activeDate,
    activeOrigin,
    activeDestination,
    isSelectingInbound,
    sc.departureDate,
    sc.passengers,
    isLotuSocietyFlow,
    activeReg,
    sc.promoCode,
  ]);

  const validBarPrices = dateBars.filter((b) => !b.disabled && b.price > 0).map((b) => b.price);
  const minBarPrice = validBarPrices.length > 0 ? Math.min(...validBarPrices) : 1;
  const maxBarPrice = validBarPrices.length > 0 ? Math.max(...validBarPrices) : 1;

  const blackoutCurrent = findBlackoutPeriod(activeDate);

  const pendingOrOtherReg = currentAccount
    ? registrations.find(
        (r) =>
          r.accountId === currentAccount.id &&
          r.status !== 'VERIFIED' &&
          r.status !== 'NOT_ENROLLED'
      )
    : null;

  const canFastTrackStudent =
    currentUser &&
    !activeReg &&
    !pendingOrOtherReg &&
    checkAgeEligibility('LOTUSTUDENTS').eligible;

  const handleConfirmFare = (flight: Flight, fare: Fare) => {
    if (!isSelectingInbound) {
      selectOutbound(flight, fare);
      if (sc.tripType === 'ONE_WAY') {
        navigate(ROUTES.BOOKING_CART);
      } else {
        setExpandedFlight(null);
        setSelectedFareId(null);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        pushToast({
          type: 'info',
          title: `Đã chọn chuyến bay chiều đi (${flight.flightNumber})`,
          description: 'Vui lòng chọn tiếp chuyến bay chiều về.',
        });
      }
    } else {
      selectInbound(flight, fare);
      navigate(ROUTES.BOOKING_CART);
    }
  };

  const toggleExpandCabin = (
    flight: Flight,
    cabin: 'ECONOMY' | 'PREMIUM_ECONOMY' | 'BUSINESS'
  ) => {
    if (expandedFlight?.flightId === flight.id && expandedFlight.cabin === cabin) {
      setExpandedFlight(null);
      setSelectedFareId(null);
    } else {
      setExpandedFlight({ flightId: flight.id, cabin });
      setSelectedFareId(null);
    }
  };

  const showPrivilegeStrip =
    isLotuSocietyFlow || sc.passengers.SENIOR > 0 || uxMode === 'ENHANCED';

  return (
    <BookingLayout
      currentStep={1}
      title={isSelectingInbound ? 'Chọn chuyến bay chiều về' : 'Chọn chuyến bay'}
      subtitle={`${activeOriginCity} đến ${activeDestCity}`}
    >
      <div className="space-y-6">
        {/* 1. NoteFeeFlight Notice Card (1:1 steps/929) */}
        <section className="rounded-[12px] bg-white border border-[#dbe6ea] p-4 sm:p-5 text-[13px] text-[#292929] space-y-1.5 shadow-2xs">
          <div>
            Tra cứu thông tin hành lý{' '}
            <button
              type="button"
              onClick={() => setShowBaggageNote((v) => !v)}
              className="text-[#005f6e] font-bold underline hover:text-[#004550]"
            >
              tại đây.
            </button>
          </div>
          <div className="font-bold text-[#292929]">
            Lưu ý: Giá dưới đây đã bao gồm thuế, phí
          </div>

          {showBaggageNote && (
            <div className="rounded-[8px] bg-[#f2f7f9] border border-[#cfe0e6] p-3 text-[12.5px] text-[#292929]">
              Hành lý xách tay: 01 kiện (10–12kg Phổ thông / 18kg Thương gia). Hành lý ký gửi: từ 0 đến 01 kiện 23kg hoặc 02 kiện 32kg Thương gia. Hội viên <strong>LotuStudents</strong> được tặng thêm <strong>01 kiện hành lý ký gửi (23kg)</strong> khi đặt qua cổng LotuSociety.
            </div>
          )}

          <div className="space-y-1 pt-0.5">
            <div>
              <button
                type="button"
                onClick={() => setShowSpecialFee((v) => !v)}
                className="text-[#005f6e] font-semibold underline hover:text-[#003e47]"
              >
                {showSpecialFee ? '−' : '+'} Phí Dịch Vụ Đặc Biệt
              </button>
            </div>
            <div>
              <button
                type="button"
                onClick={() => setShowTaxNote((v) => !v)}
                className="text-[#005f6e] font-semibold underline hover:text-[#003e47]"
              >
                {showTaxNote ? '−' : '+'} Thuế, Phí, Lệ phí &amp; Phụ thu
              </button>
            </div>
          </div>

          <p className="text-[12.5px] text-[#292929] pt-1">
            Đồng tiền thanh toán hiển thị theo “Quốc gia/Vùng” đã chọn, Quý khách kiểm tra kỹ đồng tiền trước khi thanh toán.
          </p>

          {showSpecialFee && (
            <div className="rounded-[8px] bg-slate-50 border border-slate-200 p-3 text-[12px] text-[#555555]">
              Phí chọn trước chỗ ngồi tiêu chuẩn, hành lý quá cước trả trước và suất ăn đặc biệt được hiển thị tại bước Dịch vụ bổ trợ.
            </div>
          )}
          {showTaxNote && (
            <div className="rounded-[8px] bg-slate-50 border border-slate-200 p-3 text-[12px] text-[#555555]">
              Giá vé đã bao gồm Thuế VAT, Phí dịch vụ hành khách tại cảng hàng không, Phí soi chiếu an ninh và Phụ thu quản trị hệ thống.
            </div>
          )}
        </section>

        {/* 2. Privilege / LotuSociety / DSM UX Strip (Only in LotuSociety flow, Senior 60+, or DSM Enhanced mode) */}
        {showPrivilegeStrip && (
          <section className="rounded-[12px] bg-[#f2f7f9] border border-[#b8d7e0] px-4 py-3.5 flex flex-wrap items-center justify-between gap-3 text-[13px]">
            {activeReg && isLotuSocietyFlow ? (
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-full bg-[#e6eff2] text-[#005f6e] flex items-center justify-center shrink-0">
                  <Award className="h-5 w-5 text-[#dba410]" />
                </div>
                <div>
                  <div className="font-bold text-[#005f6e] flex items-center gap-2">
                    <span>Đặc quyền {LOTUS_PROGRAMS[activeReg.programCode].name}</span>
                    <span className="rounded-full px-2.5 py-0.5 text-[10.5px] font-bold bg-emerald-100 text-emerald-800">
                      ĐANG ÁP DỤNG
                    </span>
                  </div>
                  <div className="text-[12px] text-[#555555]">
                    {LOTUS_PROGRAMS[activeReg.programCode].shortDescription}
                  </div>
                </div>
              </div>
            ) : sc.passengers.SENIOR > 0 ? (
              <div className="flex items-center gap-3">
                <Sparkles className="h-5 w-5 text-[#dba410] shrink-0" />
                <div>
                  <div className="font-bold text-[#005f6e]">
                    Đang áp dụng ưu đãi Người cao tuổi (-15% nội địa)
                  </div>
                  <div className="text-[12px] text-[#555555]">
                    Áp dụng cho {sc.passengers.SENIOR} hành khách từ 60 tuổi trên các hạng Phổ thông hợp lệ.
                  </div>
                </div>
              </div>
            ) : activeReg && !sc.useLotuSociety ? (
              <div className="text-[12.5px] text-[#292929]">
                Tài khoản của bạn đã xác minh <strong>{LOTUS_PROGRAMS[activeReg.programCode].name}</strong> — hiện đang xem bảng giá tiêu chuẩn (bấm nút bên phải để bật giảm 10% + hành lý).
              </div>
            ) : pendingOrOtherReg ? (
              <div className="flex items-center gap-3">
                <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0" />
                <div className="text-[12.5px] text-amber-950">
                  Hồ sơ <strong>{LOTUS_PROGRAMS[pendingOrOtherReg.programCode].name}</strong> đang ở trạng thái{' '}
                  <strong>{pendingOrOtherReg.status}</strong>.
                </div>
              </div>
            ) : (
              <div className="text-[12.5px] text-[#292929]">
                {currentUser
                  ? 'Bật ưu đãi LotuSociety (giảm đến 10% giá vé & tặng hành lý) ngay trong luồng tìm chuyến bay.'
                  : 'Đăng nhập Lotusmiles để hưởng đặc quyền LotuStudents / LotusYouth / LotuSociates.'}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2">
              {activeReg && (
                <button
                  type="button"
                  onClick={() => updateSearchCriteria({ useLotuSociety: !sc.useLotuSociety })}
                  className="rounded-[8px] border border-[#005f6e] bg-white px-3.5 py-1.5 text-[12px] font-semibold text-[#005f6e] hover:bg-[#e6eff2]"
                >
                  {isLotuSocietyFlow
                    ? 'Xem giao diện & giá tiêu chuẩn'
                    : 'Áp dụng ưu đãi LotuSociety'}
                </button>
              )}
              {uxMode === 'ENHANCED' && canFastTrackStudent && (
                <button
                  type="button"
                  onClick={() => setFastTrackOpen(true)}
                  className="rounded-[8px] bg-[#e6b441] hover:bg-[#d6a332] px-4 py-1.5 text-[12px] font-bold text-[#292929]"
                >
                  Đăng ký nhanh LotuStudents tại đây
                </button>
              )}
              {!currentUser && (
                <button
                  type="button"
                  onClick={() => openLoginModal()}
                  className="rounded-[8px] bg-[#005f6e] hover:bg-[#004c58] px-4 py-1.5 text-[12px] font-semibold text-white"
                >
                  Đăng nhập Lotusmiles
                </button>
              )}
            </div>
          </section>
        )}

        {/* Bản Mới: Nhắc mở khóa Giá Sinh viên ước tính cho tài khoản Giữ suất 30s / chưa xác minh */}
        {dsmLayout.placements.enableSmartSessionRecovery && !isLotuSocietyFlow && canFastTrackStudent && (
          <section className="rounded-[12px] bg-[#fdf8e6] border border-[#dba410] px-4 py-3.5 flex flex-wrap items-center justify-between gap-3 text-[12.5px]">
            <div className="space-y-0.5 text-[#003240]">
              <div className="font-bold text-[#9b5d0d] flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-[#dba410] shrink-0" />
                <span>
                  Giá nếu mở khóa thẻ LotuStudents: tiết kiệm thêm ~
                  {formatPriceNumber(Math.max(90000, Math.round(minBarPrice * 0.1)))} VND + tặng 01 kiện 23kg
                </span>
              </div>
              <p className="text-[12px] text-[#5c4814]">
                Bạn đang đủ độ tuổi Sinh viên (15–31 tuổi) nhưng chưa tải ảnh thẻ SV. Xác minh nhanh 1 phút ngay tại đây mà không mất chuyến bay đã chọn.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setFastTrackOpen(true)}
              className="shrink-0 rounded-[8px] bg-[#006885] hover:bg-[#005066] text-white px-4 py-2 text-[12px] font-bold transition"
            >
              Xác minh thẻ SV ngay (1 phút)
            </button>
          </section>
        )}

        {/* Bản Mới: Định vị Giá trị trọn gói 4 sao vs Vé giá rẻ chưa gồm hành lý */}
        {dsmLayout.placements.enableSmartSessionRecovery && (
          <section className="rounded-[12px] bg-white border border-[#cce1e7] px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-[12.5px]">
            <div className="text-[#003240]">
              <strong className="text-[#006885]">So sánh Giá trị trọn gói Vietnam Airlines:</strong>{' '}
              Giá ưu đãi đã giảm 10% + tặng sẵn <strong>01 kiện 23kg &amp; đổi vé lần đầu 0đ</strong> (tiết kiệm khoảng 400.000 - 650.000 VND phụ phí so với vé giá rẻ phổ thông).
            </div>
            <button
              type="button"
              onClick={() => {
                const url = `${window.location.origin}${ROUTES.REGISTER}`;
                if (navigator.clipboard?.writeText) navigator.clipboard.writeText(url).catch(() => {});
                pushToast({
                  type: 'success',
                  title: 'Đã copy link mời bạn đi cùng (-10%)',
                  description: 'Mỗi bạn đăng ký nhanh trong 30 giây để hưởng trọn 23kg hành lý chính chủ.',
                });
              }}
              className="shrink-0 rounded-[8px] border border-[#006885] text-[#006885] hover:bg-[#f2f7f9] px-3 py-1 text-[11.5px] font-bold transition"
            >
              Mời bạn cùng săn vé (30s)
            </button>
          </section>
        )}

        {/* Demo Lỗi Phiên SSO / Tài khoản để lâu: Bản Cũ báo sai tổng đài vs Bản Mới khôi phục 1 chạm */}
        {simulatedSessionExpired && (
          dsmLayout.placements.enableSmartSessionRecovery ? (
            <section className="rounded-[12px] bg-amber-50 border border-amber-300 px-5 py-4 flex flex-wrap items-center justify-between gap-4 text-[13px] text-amber-950">
              <div className="space-y-1">
                <div className="font-bold flex items-center gap-2 text-[#005f6e]">
                  <RefreshCw className="h-4 w-4 shrink-0" />
                  <span>Phiên đăng nhập đã hết hạn (Đã chặn tự động vòng lặp tải lại SSO)</span>
                </div>
                <p className="text-[12px] text-[#4a3b14]">
                  Tài khoản để lâu chưa truy cập cần làm mới phiên — toàn bộ chặng bay{' '}
                  <strong>{activeOrigin} → {activeDestination}</strong> đang xem vẫn được giữ nguyên.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSimulatedSessionExpired(false);
                  pushToast({
                    type: 'success',
                    title: 'Đã làm mới phiên đăng nhập trong 1 giây',
                    description: 'Không mất chuyến bay đang tìm, không cần gọi tổng đài.',
                  });
                }}
                className="shrink-0 rounded-[8px] bg-[#006885] hover:bg-[#005066] text-white px-4 py-2 text-[12.5px] font-bold transition"
              >
                Làm mới phiên ngay (1 chạm)
              </button>
            </section>
          ) : (
            <section className="rounded-[12px] bg-rose-50 border border-rose-300 px-5 py-4 flex flex-wrap items-center justify-between gap-4 text-[13px] text-rose-900">
              <div className="space-y-1">
                <div className="font-bold flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 text-rose-600 shrink-0" />
                  <span>[Bản Cũ — Lỗi thực tế] ERR-SSO-401: Thiếu thông tin đồng bộ tài khoản</span>
                </div>
                <p className="text-[12px]">
                  Quý khách vui lòng liên hệ Tổng đài <strong>1900 1100</strong> hoặc gửi email tới{' '}
                  <strong>lotusmiles@vietnamairlines.com</strong> để được hỗ trợ kiểm tra hồ sơ.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSimulatedSessionExpired(false)}
                className="shrink-0 rounded-[8px] border border-rose-400 bg-white px-3 py-1.5 text-[12px] font-semibold text-rose-800"
              >
                Đóng mô phỏng lỗi
              </button>
            </section>
          )
        )}

        {/* Inbound Step Banner when outbound is already chosen */}
        {isSelectingInbound && (
          <div className="rounded-[12px] bg-[#e6eff2] border border-[#b8d7e0] px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-[13px]">
            <div className="flex items-center gap-2.5 text-[#003240]">
              <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
              <span>
                Chuyến bay chiều đi đã chọn: <strong>{draft.outboundFlight?.flightNumber}</strong> ({draft.outboundFlight?.originCode}{' '}
                {draft.outboundFlight?.departureTime} → {draft.outboundFlight?.destinationCode}{' '}
                {draft.outboundFlight?.arrivalTime}) •{' '}
                <strong>{draft.outboundFare?.fareFamilyName}</strong>
              </span>
            </div>
            <button
              type="button"
              onClick={clearSelectedFlights}
              className="text-[12.5px] font-bold text-[#005f6e] underline hover:text-[#00404c]"
            >
              Chọn lại chuyến đi
            </button>
          </div>
        )}

        {/* Blackout Date Warning */}
        {isLotuSocietyFlow && blackoutCurrent && (
          <div className="rounded-[12px] bg-amber-50 border border-amber-300 px-4 py-3 flex items-start gap-2.5 text-[13px] text-amber-950">
            <Flame className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <strong>{blackoutCurrent.label}:</strong> Chuyến bay ngày{' '}
              <strong>{formatDateVN(activeDate)}</strong> tạm ngưng giảm 10% giá vé LotuSociety.
              {activeReg?.programCode === 'LOTUSTUDENTS' && (
                <span>
                  {' '}
                  Hội viên LotuStudents <strong>VẪN ĐƯỢC tặng +01 kiện 23kg &amp; miễn phí đổi vé lần 1</strong>.
                </span>
              )}
            </div>
          </div>
        )}

        {/* 3. Centered Date Heading + 11-Day Bar Chart with Top-Center Hanging Ẩn ngày Pill (steps/929 & steps/936) */}
        <section className="space-y-3">
          <h2 className="text-center text-[18px] sm:text-[20px] font-bold text-[#005f6e]">
            {getFullWeekdayVN(activeDate)}, {formatDateVN(activeDate)}
          </h2>

          <div className="relative rounded-[14px] bg-[#e0edf0] px-9 sm:px-12 pt-10 pb-4 overflow-hidden">
            {/* Top-Center Hanging White Toggle Pill */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 z-10">
              <button
                type="button"
                onClick={() => setShowDateChart((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-b-2xl bg-white px-6 py-1.5 text-[12px] font-semibold text-[#292929] shadow-xs hover:text-[#005f6e] transition"
              >
                <span>{showDateChart ? 'Ẩn ngày' : 'Hiện ngày'}</span>
                {showDateChart ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
              </button>
            </div>

            {showDateChart && (
              <>
                <div className="text-center text-[11px] text-[#555555] mb-3">
                  Dưới đây là giá rẻ nhất cho mỗi ngày.
                </div>

                {/* Half-circle Left Button */}
                <button
                  type="button"
                  aria-label="Ngày trước đó"
                  onClick={() => {
                    const prev = addDays(activeDate, -3);
                    const minD = isSelectingInbound ? sc.departureDate : getTodayISO();
                    const target = prev < minD ? minD : prev;
                    updateSearchCriteria(
                      isSelectingInbound ? { returnDate: target } : { departureDate: target }
                    );
                  }}
                  className="absolute left-0 top-1/2 -translate-y-1/2 h-14 w-7 rounded-r-full bg-[#005f6e] hover:bg-[#004550] text-white flex items-center justify-center shadow-xs z-10"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>

                {/* Half-circle Right Button */}
                <button
                  type="button"
                  aria-label="Ngày tiếp theo"
                  onClick={() => {
                    const next = addDays(activeDate, 3);
                    updateSearchCriteria(
                      isSelectingInbound ? { returnDate: next } : { departureDate: next }
                    );
                  }}
                  className="absolute right-0 top-1/2 -translate-y-1/2 h-14 w-7 rounded-l-full bg-[#005f6e] hover:bg-[#004550] text-white flex items-center justify-center shadow-xs z-10"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>

                {/* 11-Day Bar Columns (5 centered cols on mobile, full 11 cols on sm+) */}
                <div className="grid grid-cols-5 sm:grid-cols-11 gap-1.5 items-end min-h-[126px]">
                  {dateBars.map((bar, bIdx) => {
                    const isSelected = bar.date === activeDate;
                    const ratio =
                      maxBarPrice > minBarPrice
                        ? (bar.price - minBarPrice) / (maxBarPrice - minBarPrice)
                        : 0.4;
                    const barHeight = bar.disabled ? 44 : Math.round(54 + ratio * 38);
                    const dayNum = Number(bar.date.slice(8, 10));
                    const mobileHidden = Math.abs(bIdx - 5) > 2;

                    return (
                      <button
                        key={bar.date}
                        type="button"
                        disabled={bar.disabled}
                        onClick={() =>
                          updateSearchCriteria(
                            isSelectingInbound ? { returnDate: bar.date } : { departureDate: bar.date }
                          )
                        }
                        className={`${mobileHidden ? 'hidden sm:flex' : 'flex'} flex-col items-center justify-end gap-1.5 group focus:outline-none`}
                      >
                        <div
                          style={{ height: `${barHeight}px` }}
                          className={`w-full rounded-t-[4px] border px-1 py-1.5 flex flex-col items-center justify-center text-center transition ${
                            bar.disabled
                              ? 'bg-[#d0d3d4] border-[#c4c8c9] text-[#555555] cursor-not-allowed'
                              : isSelected
                                ? 'bg-[#e6b441] border-[#e6b441] text-black shadow-sm'
                                : 'bg-white border-[#555555]/55 text-[#222222] group-hover:border-[#005f6e]'
                          }`}
                        >
                          {bar.disabled ? (
                            <span className="text-[9px] font-medium leading-tight">
                              Không có chuyến
                            </span>
                          ) : (
                            <>
                              <span className="text-[10.5px] font-bold leading-tight break-all">
                                {formatPriceNumber(bar.price)}
                              </span>
                              <span className="text-[9px] font-medium opacity-80">VND</span>
                            </>
                          )}
                        </div>
                        <div
                          className={`text-center text-[11px] leading-tight inline-flex items-center gap-1 ${
                            isSelected ? 'text-[#dba410] font-bold' : 'text-[#292929]'
                          }`}
                        >
                          {isSelected && <Check className="h-3 w-3 text-[#e6b441]" />}
                          <span>
                            {formatWeekdayVN(bar.date)} {dayNum}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </section>

        {/* 4. Legend, Gold HIỂN THỊ BỘ LỌC / BỘ LỌC Button, Sort & Info Banner */}
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-end gap-5 text-[12px] text-[#292929]">
            <span className="inline-flex items-center gap-1.5">
              <span>Giá vé rẻ nhất</span>
              <Tag className="h-3.5 w-3.5 fill-black text-black" />
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span>Thời gian nối chuyến dưới 2 giờ</span>
              <Clock className="h-3.5 w-3.5 text-[#292929]" />
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => setShowFilterBar((v) => !v)}
                className="rounded-[8px] bg-[#e6b441] hover:bg-[#d6a332] text-[#222222] font-semibold text-[13.5px] px-6 py-3 inline-flex items-center gap-2 transition"
              >
                <SlidersHorizontal className="h-4 w-4" />
                <span>{isLotuSocietyFlow ? 'BỘ LỌC' : 'HIỂN THỊ BỘ LỌC'}</span>
              </button>
              <span className="text-[13.5px] font-bold text-[#292929]">
                {filteredFlights.length} chuyến bay
              </span>
            </div>

            <div className="flex items-center gap-2 text-[13px]">
              <span className="text-[#555555]">Sắp xếp theo</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'DEFAULT' | 'PRICE' | 'TIME')}
                className="bg-transparent font-semibold text-[#005f6e] px-2 py-1 focus:outline-none cursor-pointer"
              >
                <option value="DEFAULT">Mặc định</option>
                <option value="PRICE">Giá thấp nhất</option>
                <option value="TIME">Giờ khởi hành sớm</option>
              </select>
            </div>
          </div>

          {/* Official VNA Default Order Info Paragraph (steps/936) */}
          <div className="flex items-start gap-2.5 text-[12px] text-[#292929]">
            <Info className="h-4 w-4 text-[#005f6e] shrink-0 mt-0.5" />
            <p>
              Các chuyến bay hiển thị theo thứ tự mặc định do Vietnam Airlines lựa chọn. Quý khách vui lòng chọn tính năng (Bộ lọc hoặc Sắp xếp) để thay đổi thứ tự hiển thị theo nhu cầu.
            </p>
          </div>

          {showFilterBar && (
            <div className="rounded-[10px] bg-white border border-[#dbe6ea] p-3.5 flex flex-wrap items-center gap-2 text-[12.5px]">
              <Filter className="h-4 w-4 text-[#005f6e] mr-1" />
              <span className="font-semibold text-[#292929] mr-2">Khung giờ cất cánh:</span>
              {[
                { key: 'ALL' as const, label: 'Tất cả' },
                { key: 'MORNING' as const, label: 'Sáng (00:00 – 11:59)' },
                { key: 'AFTERNOON' as const, label: 'Chiều (12:00 – 17:59)' },
                { key: 'EVENING' as const, label: 'Tối (18:00 – 23:59)' },
              ].map((f) => (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => setTimeFilter(f.key)}
                  className={`rounded-full px-3.5 py-1 font-semibold border transition ${
                    timeFilter === f.key
                      ? 'bg-[#005f6e] text-white border-[#005f6e]'
                      : 'bg-slate-50 text-[#292929] border-slate-200 hover:border-[#005f6e]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          )}
        </section>

        {/* 5. Flight Results List */}
        {loading ? (
          <div className="rounded-[15px] bg-white border border-[#dbe6ea] p-12 text-center space-y-3">
            <img
              src={VNA_ASSETS.BOOKING_LOADING_IMG}
              alt="Đang tải chuyến bay"
              referrerPolicy="no-referrer"
              className="h-12 w-auto mx-auto animate-pulse"
            />
            <div className="text-[14px] font-semibold text-[#005f6e]">
              Đang tìm kiếm chuyến bay tốt nhất...
            </div>
          </div>
        ) : filteredFlights.length === 0 ? (
          <div className="rounded-[15px] bg-white border border-[#dbe6ea] p-10 text-center space-y-3">
            <Plane className="h-10 w-10 text-slate-300 mx-auto" />
            <div className="font-bold text-[#005f6e] text-[16px]">
              Không có chuyến bay khớp bộ lọc giờ bay
            </div>
            <button
              type="button"
              onClick={() => setTimeFilter('ALL')}
              className="inline-flex items-center gap-1.5 rounded-[8px] bg-[#005f6e] text-white px-5 py-2 text-[13px] font-semibold"
            >
              <RefreshCw className="h-4 w-4" /> Đặt lại bộ lọc
            </button>
          </div>
        ) : (
          <div className="space-y-5 pt-2">
            {filteredFlights.map((flight, fIdx) => {
              const ecoFaresAll = flight.fares.filter((f) => f.cabinClass === 'ECONOMY');
              const premFaresAll = flight.fares.filter((f) => f.cabinClass === 'PREMIUM_ECONOMY');
              const bizFaresAll = flight.fares.filter((f) => f.cabinClass === 'BUSINESS');

              // Representative lowest fare per cabin
              const isPartnerFlight =
                flight.operatingCarrier !== 'Vietnam Airlines';
              const displayEcoFares = isPartnerFlight
                ? ecoFaresAll.slice(0, 3)
                : ecoFaresAll.filter((f) => f.fareFamilyCode !== 'ECONOMY_SUPER_LITE' && f.fareFamilyCode !== 'ECONOMY_LITE_E').slice(0, 3);

              const lowestEcoFare = displayEcoFares[0] || ecoFaresAll[0] || flight.fares[0];
              const lowestPremFare = premFaresAll[0] || null;
              const lowestBizFare = bizFaresAll[0] || null;

              const evalPrice = (fare: Fare) =>
                evaluateFarePricing({
                  flight,
                  fare,
                  passengers: sc.passengers,
                  useLotuSociety: isLotuSocietyFlow,
                  activeRegistration: activeReg,
                  promoCode: sc.promoCode,
                });

              const lowestEcoEval = evalPrice(lowestEcoFare);
              const lowestPremEval = lowestPremFare ? evalPrice(lowestPremFare) : null;
              const lowestBizEval = lowestBizFare ? evalPrice(lowestBizFare) : null;

              const isExpandedHere = expandedFlight?.flightId === flight.id;
              const activeCabinFares =
                expandedFlight?.cabin === 'BUSINESS' && bizFaresAll.length > 0
                  ? bizFaresAll
                  : expandedFlight?.cabin === 'PREMIUM_ECONOMY' && premFaresAll.length > 0
                    ? premFaresAll
                    : displayEcoFares;

              const chosenFareObj =
                activeCabinFares.find((f) => f.id === selectedFareId) ||
                flight.fares.find((f) => f.id === selectedFareId) ||
                null;

              return (
                <article
                  key={flight.id}
                  className={`rounded-[15px] bg-white border transition overflow-visible ${
                    isExpandedHere
                      ? 'border-[#005f6e] shadow-lg'
                      : 'border-[#dbe6ea] shadow-[0_4px_16px_rgba(0,0,0,0.06)]'
                  }`}
                >
                  {/* Top Summary Row */}
                  <div className="flex flex-col lg:flex-row items-stretch">
                    {/* Left Itinerary Half (1:1 steps/936 layout) */}
                    <div className="flex-1 p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                      {/* Time + Dashed Line + Time */}
                      <div className="flex items-center gap-4 flex-1 w-full">
                        <div>
                          <div className="text-[20px] font-bold text-[#292929] leading-tight">
                            {flight.departureTime}
                          </div>
                          <div className="text-[13px] font-bold text-[#005f6e]">
                            {flight.originCode}
                          </div>
                          <div className="text-[11px] text-[#555555]">
                            Nhà ga {flight.terminalOrigin.replace('T', '')}
                          </div>
                        </div>

                        <div className="flex-1 max-w-[140px] text-center space-y-1">
                          <div className="text-[11px] text-[#292929]">Bay thẳng</div>
                          <div className="border-t border-dotted border-slate-500 w-full" />
                        </div>

                        <div>
                          <div className="text-[20px] font-bold text-[#292929] leading-tight">
                            {flight.arrivalTime}
                          </div>
                          <div className="text-[13px] font-bold text-[#005f6e]">
                            {flight.destinationCode}
                          </div>
                          <div className="text-[11px] text-[#555555]">
                            Nhà ga {flight.terminalDestination.replace('T', '')}
                          </div>
                        </div>
                      </div>

                      {/* Middle Meta Info + Airline Lotus SVG */}
                      <div className="flex items-center gap-4 text-[12px] text-[#292929] shrink-0">
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5">
                            <Clock className="h-3.5 w-3.5 text-[#555555]" />
                            <span>Thời gian bay {formatDurationVN(flight.durationMinutes)}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Plane className="h-3.5 w-3.5 text-[#555555]" />
                            <span>
                              <strong>{flight.flightNumber}</strong> Khai thác bởi{' '}
                              {flight.operatingCarrier}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => setItineraryModalFlight(flight)}
                            className="inline-flex items-center gap-1 text-[#005f6e] font-semibold underline hover:text-[#003e47]"
                          >
                            <span>Chi tiết hành trình</span>
                            <ExternalLink className="h-3 w-3" />
                          </button>
                        </div>

                        <img
                          src={
                            flight.operatingCarrier === 'Pacific Airlines'
                              ? VNA_ASSETS.NORMAL_AIRLINE_BL
                              : VNA_ASSETS.NORMAL_AIRLINE_VN
                          }
                          alt={flight.operatingCarrier}
                          referrerPolicy="no-referrer"
                          className="h-6 w-6 object-contain hidden sm:block"
                        />
                      </div>
                    </div>

                    {/* Right Cabin Column(s) */}
                    {!isLotuSocietyFlow ? (
                      /* NORMAL BUYING FLOW: 3 SIDE-BY-SIDE CABIN BOXES (steps/936 & steps/941) */
                      <div className="grid grid-cols-3 w-full lg:w-auto lg:flex lg:shrink-0 pt-5 lg:pt-0">
                        {/* Col 1: PHỔ THÔNG (#005f6e) */}
                        <button
                          type="button"
                          onClick={() => toggleExpandCabin(flight, 'ECONOMY')}
                          className={`relative w-full lg:w-[175px] bg-[#005f6e] hover:bg-[#004c58] text-white px-2 py-3.5 sm:p-4 flex flex-col items-center justify-center text-center transition ${
                            !isExpandedHere ? 'rounded-bl-[14px] lg:rounded-bl-none' : ''
                          } ${
                            isExpandedHere && expandedFlight?.cabin === 'ECONOMY'
                              ? 'lg:-my-2 lg:py-6 shadow-xl z-10'
                              : ''
                          }`}
                        >
                          {fIdx === 0 && (
                            <Tag className="h-3.5 w-3.5 text-white fill-white absolute top-2 right-2 hidden sm:block" />
                          )}
                          <div className="text-[10.5px] sm:text-[12px] font-bold tracking-wider uppercase leading-tight">
                            PHỔ THÔNG
                          </div>
                          <div className="text-[10px] sm:text-[11px] text-white/85 mt-1">từ</div>
                          <div className="text-[15px] sm:text-[19px] lg:text-[20px] font-bold leading-tight">
                            {formatPriceNumber(lowestEcoEval.finalTotalVND)}
                          </div>
                          <div className="text-[10px] sm:text-[11px] font-semibold">VND</div>
                          {isExpandedHere && expandedFlight?.cabin === 'ECONOMY' ? (
                            <ChevronUp className="h-4 w-4 mt-1.5" />
                          ) : (
                            <ChevronDown className="h-4 w-4 mt-1.5" />
                          )}
                        </button>

                        {/* Col 2: PHỔ THÔNG ĐẶC BIỆT (#cde4e1) */}
                        {lowestPremEval && lowestPremFare && (
                          <button
                            type="button"
                            onClick={() => toggleExpandCabin(flight, 'PREMIUM_ECONOMY')}
                            className={`relative w-full lg:w-[162px] bg-[#cde4e1] hover:bg-[#bdd8d4] text-[#222222] px-2 py-3.5 sm:p-4 flex flex-col items-center justify-center text-center transition ${
                              isExpandedHere && expandedFlight?.cabin === 'PREMIUM_ECONOMY'
                                ? 'lg:-my-2 lg:py-6 shadow-xl z-10'
                                : ''
                            }`}
                          >
                            <span className="absolute -top-5 left-1/2 -translate-x-1/2 rounded-[2px] bg-[#005f6e] text-white text-[9.5px] sm:text-[10.5px] font-medium px-2 py-0.5 whitespace-nowrap">
                              {lowestPremFare.seatsAvailable} ghế còn lại
                            </span>
                            <Tag className="h-3.5 w-3.5 text-[#222222] fill-[#222222] absolute top-2 right-2 opacity-75 hidden sm:block" />
                            <div className="text-[10px] sm:text-[11.5px] font-bold tracking-wider uppercase leading-tight">
                              PHỔ THÔNG ĐẶC BIỆT
                            </div>
                            <div className="text-[10px] sm:text-[11px] text-[#444] mt-1">từ</div>
                            <div className="text-[14.5px] sm:text-[18px] lg:text-[19px] font-bold leading-tight">
                              {formatPriceNumber(lowestPremEval.finalTotalVND)}
                            </div>
                            <div className="text-[10px] sm:text-[11px] font-semibold">VND</div>
                            {isExpandedHere && expandedFlight?.cabin === 'PREMIUM_ECONOMY' ? (
                              <ChevronUp className="h-4 w-4 mt-1.5" />
                            ) : (
                              <ChevronDown className="h-4 w-4 mt-1.5" />
                            )}
                          </button>
                        )}

                        {/* Col 3: THƯƠNG GIA (#e6b441, text-[#222222]) */}
                        {lowestBizEval && lowestBizFare && (
                          <button
                            type="button"
                            onClick={() => toggleExpandCabin(flight, 'BUSINESS')}
                            className={`relative w-full lg:w-[162px] bg-[#e6b441] hover:bg-[#dba832] text-[#222222] px-2 py-3.5 sm:p-4 flex flex-col items-center justify-center text-center transition ${
                              !isExpandedHere ? 'rounded-br-[14px] lg:rounded-r-[14px]' : 'lg:rounded-tr-[14px]'
                            } ${
                              isExpandedHere && expandedFlight?.cabin === 'BUSINESS'
                                ? 'lg:-my-2 lg:py-6 shadow-xl z-10'
                                : ''
                            }`}
                          >
                            <span className="absolute -top-5 left-1/2 -translate-x-1/2 rounded-[2px] bg-[#005f6e] text-white text-[9.5px] sm:text-[10.5px] font-medium px-2 py-0.5 whitespace-nowrap">
                              {lowestBizFare.seatsAvailable} ghế còn lại
                            </span>
                            <Tag className="h-3.5 w-3.5 text-[#222222] fill-[#222222] absolute top-2 right-2 opacity-80 hidden sm:block" />
                            <div className="text-[10.5px] sm:text-[12px] font-bold tracking-wider uppercase leading-tight">
                              THƯƠNG GIA
                            </div>
                            <div className="text-[10px] sm:text-[11px] text-[#444] mt-1">từ</div>
                            <div className="text-[14.5px] sm:text-[18px] lg:text-[19px] font-bold leading-tight">
                              {formatPriceNumber(lowestBizEval.finalTotalVND)}
                            </div>
                            <div className="text-[10px] sm:text-[11px] font-semibold">VND</div>
                            {isExpandedHere && expandedFlight?.cabin === 'BUSINESS' ? (
                              <ChevronUp className="h-4 w-4 mt-1.5" />
                            ) : (
                              <ChevronDown className="h-4 w-4 mt-1.5" />
                            )}
                          </button>
                        )}
                      </div>
                    ) : (
                      /* LOTUSOCIETY / LOTUSTUDENT FLOW: SINGLE SELECTED CABIN COLUMN (steps/648) */
                      <div className="flex w-full lg:w-auto lg:shrink-0 lg:min-w-[225px]">
                        <button
                          type="button"
                          onClick={() => toggleExpandCabin(flight, sc.cabinClass)}
                          className={`flex-1 lg:min-w-[220px] p-5 flex flex-col items-center justify-center text-center transition ${
                            !isExpandedHere
                              ? 'rounded-b-[14px] lg:rounded-bl-none lg:rounded-r-[14px]'
                              : 'lg:rounded-tr-[14px]'
                          } ${
                            sc.cabinClass === 'BUSINESS'
                              ? 'bg-[#e6b441] hover:bg-[#dba832] text-[#222222]'
                              : 'bg-[#005f6e] hover:bg-[#004c58] text-white'
                          }`}
                        >
                          <div className="text-[12px] font-bold tracking-wider uppercase">
                            {sc.cabinClass === 'BUSINESS'
                              ? 'THƯƠNG GIA'
                              : sc.cabinClass === 'PREMIUM_ECONOMY'
                                ? 'PHỔ THÔNG ĐẶC BIỆT'
                                : 'PHỔ THÔNG'}
                          </div>
                          <div className="text-[11px] opacity-80 mt-1">từ</div>
                          {(() => {
                            const tgtEval =
                              sc.cabinClass === 'BUSINESS' && lowestBizEval
                                ? lowestBizEval
                                : sc.cabinClass === 'PREMIUM_ECONOMY' && lowestPremEval
                                  ? lowestPremEval
                                  : lowestEcoEval;
                            const tgtSeats =
                              sc.cabinClass === 'BUSINESS' && lowestBizFare
                                ? lowestBizFare.seatsAvailable
                                : sc.cabinClass === 'PREMIUM_ECONOMY' && lowestPremFare
                                  ? lowestPremFare.seatsAvailable
                                  : lowestEcoFare.seatsAvailable;
                            return (
                              <>
                                {tgtEval.discountTotalVND > 0 && (
                                  <div className="text-[11.5px] line-through opacity-75">
                                    {formatPriceNumber(tgtEval.originalTotalVND)} VND
                                  </div>
                                )}
                                <div className="text-[22px] font-bold leading-tight mt-0.5">
                                  {formatPriceNumber(tgtEval.finalTotalVND)}
                                </div>
                                <div className="text-[11px] font-semibold">VND</div>
                                <div className="text-[11px] text-[#f6decc] mt-1">
                                  Còn {tgtSeats} ghế
                                </div>
                              </>
                            );
                          })()}
                          {isExpandedHere ? (
                            <ChevronUp className="h-4 w-4 mt-1" />
                          ) : (
                            <ChevronDown className="h-4 w-4 mt-1" />
                          )}
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Expanded Fare Drawer */}
                  {isExpandedHere && (
                    <div className="border-t border-[#cfe0e6] bg-[#fafafa] p-5 sm:p-6 space-y-6 rounded-b-[14px]">
                      {/* Cabin Experience 3 Photos (shown in LotuSociety flow 1:1 with steps/659; omitted in Normal flow 1:1 with steps/941) */}
                      {isLotuSocietyFlow && (
                        <div className="space-y-3">
                          <h3 className="text-[16px] font-bold text-[#005f6e]">
                            Trải nghiệm bay hạng{' '}
                            {expandedFlight?.cabin === 'BUSINESS'
                              ? 'Thương gia'
                              : expandedFlight?.cabin === 'PREMIUM_ECONOMY'
                                ? 'Phổ thông Đặc biệt'
                                : 'Phổ thông'}{' '}
                            trên {flight.aircraft}
                          </h3>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            {[
                              {
                                img: VNA_ASSETS.CABIN_EXP_SEAT,
                                title: 'Tiện nghi ghế ngồi',
                                desc: 'Khoảng cách ghế rộng rãi, tựa đầu điều chỉnh linh hoạt và độ ngả thoải mái.',
                              },
                              {
                                img: VNA_ASSETS.CABIN_EXP_IFE,
                                title: 'Chương trình giải trí',
                                desc: 'Kho phim ảnh, âm nhạc phong phú và ấn phẩm Heritage trên mọi hành trình.',
                              },
                              {
                                img: VNA_ASSETS.CABIN_EXP_MEAL,
                                title: 'Ẩm thực',
                                desc: 'Suất ăn chuẩn 4 sao đậm bản sắc ẩm thực Việt Nam cùng đồ uống miễn phí.',
                              },
                            ].map((exp) => (
                              <div
                                key={exp.title}
                                className="rounded-[12px] bg-white border border-[#dbe6ea] overflow-hidden flex flex-col"
                              >
                                <img
                                  src={exp.img}
                                  alt={exp.title}
                                  referrerPolicy="no-referrer"
                                  className="h-[115px] w-full object-cover"
                                />
                                <div className="p-3.5 space-y-1">
                                  <div className="text-[13.5px] font-bold text-[#005f6e]">
                                    {exp.title}
                                  </div>
                                  <p className="text-[12px] text-[#555555] leading-relaxed">
                                    {exp.desc}
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Centered Header in Normal Flow vs Left Header in LotuSociety Flow */}
                      <div className={isLotuSocietyFlow ? '' : 'text-center'}>
                        <h3 className="text-[16px] font-bold text-[#005f6e]">Chọn giá vé</h3>
                        {!isLotuSocietyFlow && (
                          <button
                            type="button"
                            onClick={() => setDetailFareModal(activeCabinFares[0])}
                            className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#005f6e] hover:underline mt-0.5"
                          >
                            <span>Điều kiện giá vé</span>
                            <ExternalLink className="h-3 w-3" />
                          </button>
                        )}
                      </div>

                      {/* 3 Vertical Branded Fare Cards */}
                      <div
                        className={`grid grid-cols-1 md:grid-cols-3 gap-4 ${
                          isLotuSocietyFlow ? '' : 'max-w-[820px] mx-auto'
                        }`}
                      >
                        {activeCabinFares.slice(0, 3).map((fare, idx) => {
                          const evalRes = evalPrice(fare);
                          const isRadioSelected = selectedFareId === fare.id;

                          return (
                            <div
                              key={fare.id}
                              role="radio"
                              aria-checked={isRadioSelected}
                              tabIndex={0}
                              onClick={() => setSelectedFareId(fare.id)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault();
                                  setSelectedFareId(fare.id);
                                }
                              }}
                              className={`relative rounded-[18px] bg-white border-2 p-5 flex flex-col justify-between cursor-pointer transition ${
                                isRadioSelected
                                  ? 'border-[#005f6e] ring-2 ring-[#005f6e]/15 shadow-md'
                                  : 'border-[#e5e7eb] hover:border-[#005f6e]/60'
                              }`}
                            >
                              {!isLotuSocietyFlow && idx === 0 && (
                                <span className="absolute -top-2 right-2 bg-[#005f6e] text-white p-1.5 rounded-bl-lg rounded-tr-lg">
                                  <Tag className="h-3 w-3 fill-white" />
                                </span>
                              )}

                              <div>
                                {/* Header: Centered Radio/Price in Normal Flow vs Left-aligned in LotuSociety */}
                                <div
                                  className={`pb-4 border-b border-slate-100 space-y-1.5 ${
                                    isLotuSocietyFlow ? '' : 'text-center'
                                  }`}
                                >
                                  <div
                                    className={`flex items-center gap-2 ${
                                      isLotuSocietyFlow ? 'justify-start' : 'justify-center'
                                    }`}
                                  >
                                    <span
                                      className={`h-4 w-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                                        isRadioSelected ? 'border-[#005f6e]' : 'border-[#292929]'
                                      }`}
                                    >
                                      {isRadioSelected && (
                                        <span className="h-2 w-2 rounded-full bg-[#005f6e]" />
                                      )}
                                    </span>
                                    {isLotuSocietyFlow && (
                                      <span className="text-[14.5px] font-bold text-[#005f6e]">
                                        {fare.fareFamilyName} ({fare.bookingClassRBD})
                                      </span>
                                    )}
                                  </div>

                                  {evalRes.discountTotalVND > 0 && (
                                    <div
                                      className={`flex items-center gap-2 ${
                                        isLotuSocietyFlow ? 'justify-start' : 'justify-center'
                                      }`}
                                    >
                                      <span className="text-[12px] line-through text-slate-400">
                                        {formatPriceNumber(evalRes.originalTotalVND)} VND
                                      </span>
                                      <span className="rounded-full bg-emerald-100 text-emerald-800 px-2 py-0.5 text-[10.5px] font-bold">
                                        ! -{evalRes.appliedPrivilege.discountPercentApplied}%
                                      </span>
                                    </div>
                                  )}

                                  <div
                                    className={`text-[21px] font-bold leading-tight ${
                                      isLotuSocietyFlow ? 'text-[#005f6e]' : 'text-[#222222]'
                                    }`}
                                  >
                                    {formatPriceNumber(evalRes.finalTotalVND)}{' '}
                                    <span className="text-[13px] font-semibold">VND</span>
                                  </div>

                                  <div className="text-[14px] text-[#444444] font-medium">
                                    {fare.fareFamilyName}
                                  </div>
                                </div>

                                {/* 5 Official Fare Rule Icons */}
                                <ul className="py-4 space-y-3 text-[12.5px] text-[#292929]">
                                  <li className="flex items-start gap-2.5">
                                    <img
                                      src={VNA_ASSETS.FARE_ICON_CHANGE}
                                      alt=""
                                      referrerPolicy="no-referrer"
                                      className="h-4 w-4 mt-0.5 shrink-0"
                                    />
                                    <div>
                                      <div className="font-bold">Thay đổi vé</div>
                                      <div className="text-[#555555]">
                                        {fare.changeFeeVND < 0
                                          ? 'Không được phép'
                                          : fare.changeFeeVND === 0
                                            ? 'Được phép'
                                            : `Phí đổi vé tối đa ${formatPriceNumber(fare.changeFeeVND)} VND`}
                                        {evalRes.appliedPrivilege.freeFirstChangeEligible && (
                                          <strong className="text-emerald-700">
                                            {' '}
                                            . LotuStudent: Miễn phí đổi lần đầu.
                                          </strong>
                                        )}
                                      </div>
                                    </div>
                                  </li>

                                  <li className="flex items-start gap-2.5">
                                    <img
                                      src={VNA_ASSETS.FARE_ICON_REFUND}
                                      alt=""
                                      referrerPolicy="no-referrer"
                                      className="h-4 w-4 mt-0.5 shrink-0"
                                    />
                                    <div>
                                      <div className="font-bold">Hoàn vé</div>
                                      <div className="text-[#555555]">
                                        {!fare.refundable
                                          ? 'Không được phép'
                                          : fare.refundFeeVND === 0
                                            ? 'Miễn phí'
                                            : `Phí hoàn vé tối đa ${formatPriceNumber(fare.refundFeeVND)} VND`}
                                      </div>
                                    </div>
                                  </li>

                                  <li className="flex items-start gap-2.5">
                                    <img
                                      src={VNA_ASSETS.FARE_ICON_CHECKBAG}
                                      alt=""
                                      referrerPolicy="no-referrer"
                                      className="h-4 w-4 mt-0.5 shrink-0"
                                    />
                                    <div>
                                      <div className="font-bold">Hành lý ký gửi</div>
                                      <div className="text-[#555555]">
                                        {fare.checkedBaggagePieces > 0
                                          ? `${fare.checkedBaggagePieces} x ${fare.checkedBaggageWeightKg} kg`
                                          : 'Chưa bao gồm'}
                                        {evalRes.appliedPrivilege.bonusBaggagePieces > 0 && (
                                          <strong className="text-[#005f6e]">
                                            {' '}
                                            . LotuStudent: Tặng thêm 1 kiện.
                                          </strong>
                                        )}
                                      </div>
                                    </div>
                                  </li>

                                  <li className="flex items-start gap-2.5">
                                    <img
                                      src={VNA_ASSETS.FARE_ICON_HANDBAG}
                                      alt=""
                                      referrerPolicy="no-referrer"
                                      className="h-4 w-4 mt-0.5 shrink-0"
                                    />
                                    <div>
                                      <div className="font-bold">Hành lý xách tay</div>
                                      <div className="text-[#555555]">
                                        ✔️ Không quá {fare.handBaggageKg}kg
                                      </div>
                                    </div>
                                  </li>

                                  <li className="flex items-start gap-2.5">
                                    <img
                                      src={VNA_ASSETS.FARE_ICON_MILES}
                                      alt=""
                                      referrerPolicy="no-referrer"
                                      className="h-4 w-4 mt-0.5 shrink-0"
                                    />
                                    <div>
                                      <div className="font-bold">Số dặm tích được</div>
                                      <div className="text-[#555555]">
                                        ⭐ Tích lũy {Math.round(fare.milesAccrualRate * 100)}% số dặm
                                      </div>
                                    </div>
                                  </li>
                                </ul>

                                {evalRes.ineligibleReason && (
                                  <div className="mb-3 rounded-[8px] bg-amber-50 border border-amber-200 p-2 text-[11.5px] text-amber-900 flex items-start gap-1.5">
                                    <AlertCircle className="h-3.5 w-3.5 text-amber-600 shrink-0 mt-0.5" />
                                    <span>{evalRes.ineligibleReason}</span>
                                  </div>
                                )}
                              </div>

                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setDetailFareModal(fare);
                                }}
                                className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#005f6e] hover:underline pt-2 border-t border-slate-100"
                              >
                                <span>Chi tiết</span>
                                <ExternalLink className="h-3 w-3" />
                              </button>
                            </div>
                          );
                        })}
                      </div>

                      {/* Bottom Confirmation Prompt / CTA */}
                      <div className="pt-3 flex flex-wrap items-center justify-center sm:justify-end gap-4">
                        {!chosenFareObj ? (
                          <div className="text-[14px] font-bold text-[#005f6e]">
                            Vui lòng chọn giá vé để tiếp tục.
                          </div>
                        ) : (
                          <>
                            <div className="text-[13px] text-[#292929]">
                              Đã chọn:{' '}
                              <strong className="text-[#005f6e]">
                                {chosenFareObj.fareFamilyName} ({chosenFareObj.bookingClassRBD})
                              </strong>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleConfirmFare(flight, chosenFareObj)}
                              className={
                                isLotuSocietyFlow
                                  ? 'h-[44px] px-7 rounded-[8px] bg-[#005f6e] hover:bg-[#004550] text-white font-bold text-[14px] transition shadow-xs'
                                  : 'h-[44px] px-7 rounded-[8px] border-2 border-[#006885] bg-white hover:bg-[#006885] text-[#006885] hover:text-white font-bold text-[13.5px] uppercase tracking-wide transition'
                              }
                            >
                              {isLotuSocietyFlow ? 'Xác nhận và tiếp tục' : 'XÁC NHẬN VÀ TIẾP TỤC'}
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}

        {/* Bottom-left Gold QUAY LẠI button (1:1 steps/925) */}
        <div className="pt-2">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="h-[44px] px-6 rounded-[8px] bg-[#e6b441] hover:bg-[#d6a332] text-[#222222] font-semibold text-[14px] transition uppercase"
          >
            QUAY LẠI
          </button>
        </div>
      </div>

      <FastTrackEnrollDrawer
        open={fastTrackOpen}
        onClose={() => setFastTrackOpen(false)}
        onSuccess={(progCode) => {
          updateSearchCriteria({ useLotuSociety: true, selectedProgramCode: progCode });
        }}
      />

      {/* Bottom-left live viewers gold badge in Normal Flow (1:1 steps/1076) */}
      {!isLotuSocietyFlow && showViewerToast && (
        <div className="fixed bottom-16 left-3 right-3 sm:right-auto sm:bottom-5 sm:left-5 z-30 flex items-stretch rounded-[6px] shadow-[0_6px_18px_rgba(0,0,0,0.2)] overflow-hidden border border-[#c89214]">
          <div className="bg-white px-2.5 flex items-center justify-center shrink-0">
            <img
              src={VNA_ASSETS.NORMAL_AIRLINE_VN}
              alt="VN"
              referrerPolicy="no-referrer"
              className="h-5 w-5 object-contain"
            />
          </div>
          <div className="flex-1 bg-[#d19b18] text-white px-3.5 py-2 flex items-center justify-between gap-3 text-[12px] sm:text-[13px] font-semibold">
            <span>Có 11 người đang xem hành trình này.</span>
            <button
              type="button"
              onClick={() => setShowViewerToast(false)}
              aria-label="Đóng thông báo"
              className="text-white/90 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Fare Rule Detail Modal */}
      {detailFareModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
          onClick={() => setDetailFareModal(null)}
        >
          <div
            className="w-full max-w-lg rounded-[16px] bg-white p-6 space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h4 className="text-[17px] font-bold text-[#005f6e]">
                Điều kiện giá vé — {detailFareModal.fareFamilyName} ({detailFareModal.bookingClassRBD})
              </h4>
              <button
                type="button"
                onClick={() => setDetailFareModal(null)}
                className="text-slate-500 hover:text-slate-800 font-bold text-sm"
              >
                Đóng
              </button>
            </div>
            <p className="text-[13px] text-[#555555]">{detailFareModal.description}</p>
            <ul className="space-y-2 text-[13px] text-[#292929]">
              <li>
                <Luggage className="h-4 w-4 inline mr-1.5 text-[#005f6e]" />
                Hành lý ký gửi tiêu chuẩn:{' '}
                <strong>
                  {detailFareModal.checkedBaggagePieces > 0
                    ? `${detailFareModal.checkedBaggagePieces} x ${detailFareModal.checkedBaggageWeightKg} kg`
                    : 'Chưa bao gồm'}
                </strong>
              </li>
              <li>
                Tích lũy dặm Lotusmiles:{' '}
                <strong>{Math.round(detailFareModal.milesAccrualRate * 100)}%</strong>
              </li>
              <li>
                Thay đổi vé:{' '}
                <strong>
                  {detailFareModal.changeFeeVND < 0
                    ? 'Không áp dụng'
                    : detailFareModal.changeFeeVND === 0
                      ? 'Miễn phí'
                      : `${formatPriceNumber(detailFareModal.changeFeeVND)} VND + chênh lệch giá vé`}
                </strong>
              </li>
            </ul>
          </div>
        </div>
      )}

      {/* Flight Itinerary Modal */}
      {itineraryModalFlight && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
          onClick={() => setItineraryModalFlight(null)}
        >
          <div
            className="w-full max-w-lg rounded-[16px] bg-white p-6 space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h4 className="text-[17px] font-bold text-[#005f6e]">
                Chi tiết hành trình — {itineraryModalFlight.flightNumber}
              </h4>
              <button
                type="button"
                onClick={() => setItineraryModalFlight(null)}
                className="text-slate-500 hover:text-slate-800 font-bold text-sm"
              >
                Đóng
              </button>
            </div>
            <div className="space-y-2 text-[13px] text-[#292929]">
              <div>
                <strong>{itineraryModalFlight.originCode}</strong> ({itineraryModalFlight.departureTime} • Nhà ga{' '}
                {itineraryModalFlight.terminalOrigin}) →{' '}
                <strong>{itineraryModalFlight.destinationCode}</strong> ({itineraryModalFlight.arrivalTime} • Nhà ga{' '}
                {itineraryModalFlight.terminalDestination})
              </div>
              <div>
                Tàu bay: <strong>{itineraryModalFlight.aircraft}</strong>
              </div>
              <div>
                Thời gian bay: <strong>{formatDurationVN(itineraryModalFlight.durationMinutes)}</strong> (Bay thẳng)
              </div>
              <div>
                Hãng khai thác: <strong>{itineraryModalFlight.operatingCarrier}</strong>
              </div>
            </div>
          </div>
        </div>
      )}
    </BookingLayout>
  );
};
