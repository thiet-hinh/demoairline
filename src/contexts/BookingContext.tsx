import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { LOTUS_PROGRAMS } from '../constants/lotusPrograms';
import { getInitialBookings } from '../mocks/initialBookings';
import { evaluateFarePricing, getTotalSeatPassengers } from '../services/flightPricingEngine';
import { readStorage, STORAGE_KEYS, writeStorage } from '../services/storageService';
import {
  Booking,
  BookingDraft,
  ContactInfo,
  Fare,
  Flight,
  PassengerAncillary,
  PassengerInput,
  PaymentMethod,
  SearchCriteria,
} from '../types';
import { addDays, calculateAgeAtDate, getTodayISO } from '../utils/dateUtils';
import { generateETicketNumber, generatePNR } from '../utils/formatters';
import { useAuth } from './AuthContext';
import { useDemoControl } from './DemoControlContext';
import { useLotuSociety } from './LotuSocietyContext';

export function createDefaultSearchCriteria(): SearchCriteria {
  const today = getTodayISO();
  return {
    tripType: 'ROUND_TRIP',
    originCode: 'HAN',
    destinationCode: 'SGN',
    departureDate: addDays(today, 7),
    returnDate: addDays(today, 10),
    passengers: { ADULT: 1, SENIOR: 0, CHILD: 0, INFANT: 0 },
    cabinClass: 'ECONOMY',
    promoCode: '',
    useLotuSociety: false,
    selectedProgramCode: null,
    flexibleDates: true,
  };
}

export function createDefaultBookingDraft(): BookingDraft {
  return {
    searchCriteria: createDefaultSearchCriteria(),
    outboundFlight: null,
    outboundFare: null,
    inboundFlight: null,
    inboundFare: null,
    passengers: [],
    contactInfo: {
      email: '',
      phoneCountryCode: '84',
      phoneNumber: '',
      vatInvoiceRequested: false,
    },
    ancillaries: [],
    updatedAt: new Date().toISOString(),
  };
}

export const BAGGAGE_OPTIONS = [
  { kg: 0, label: 'Không mua thêm', priceVND: 0 },
  { kg: 10, label: '+10 kg hành lý', priceVND: 250000 },
  { kg: 23, label: '+01 kiện 23 kg', priceVND: 450000 },
];

export function getSeatPriceVND(seatCode: string | null, fare: Fare | null): number {
  if (!seatCode) return 0;
  if (fare?.fareFamilyCode === 'BUSINESS_FLEX' || fare?.fareFamilyCode === 'ECONOMY_FLEX') return 0;
  const row = parseInt(seatCode, 10);
  if (row <= 12) return 150000; // Hàng đầu / Thoát hiểm rộng chân
  if (fare?.fareFamilyCode === 'ECONOMY_CLASSIC') return 0; // Tiêu chuẩn miễn phí ghế thường
  return 75000;
}

interface BookingContextValue {
  draft: BookingDraft;
  bookings: Booking[];
  updateSearchCriteria: (
    partial: Partial<SearchCriteria>,
    options?: { preserveFlights?: boolean }
  ) => void;
  selectOutbound: (flight: Flight, fare: Fare) => void;
  selectInbound: (flight: Flight, fare: Fare) => void;
  clearSelectedFlights: () => void;
  setPassengersAndContact: (passengers: PassengerInput[], contactInfo: ContactInfo) => void;
  updateAncillary: (passengerId: string, partial: Partial<PassengerAncillary>) => void;
  computeDraftTotals: () => {
    outboundEval: ReturnType<typeof evaluateFarePricing> | null;
    inboundEval: ReturnType<typeof evaluateFarePricing> | null;
    baseFareTotalVND: number;
    discountTotalVND: number;
    taxesAndFeesTotalVND: number;
    ancillariesTotalVND: number;
    grandTotalVND: number;
    bonusBaggagePieces: number;
  };
  completeBookingPayment: (method: PaymentMethod) => Booking | null;
  createConditionalHoldBooking: () => { ok: boolean; error?: string; booking?: Booking };
  reviewHeldBookingByStaff: (
    pnrCode: string,
    decision: 'APPROVE' | 'REJECT',
    reason?: string
  ) => void;
  resubmitHeldBookingDocument: (
    pnrCode: string,
    fileName: string,
    institutionName: string
  ) => { ok: boolean; error?: string };
  settleHeldBookingPayment: (
    pnrCode: string,
    method: PaymentMethod,
    fallbackMode?: 'KEEP_STUDENT' | 'SWITCH_YOUTH' | 'SWITCH_STANDARD'
  ) => Booking | null;
  findBookingByPnrAndLastName: (pnr: string, lastName: string) => Booking | null;
  changeBookingFlightDate: (
    pnr: string,
    newFlight: Flight,
    newFare: Fare
  ) => { ok: boolean; changeFeePaid: number; fareDiffPaid: number; usedFreeFirstChange: boolean };
  cancelBookingByPnr: (pnr: string) => void;
  resetDraft: () => void;
}

const BookingContext = createContext<BookingContextValue | null>(null);

export const BookingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser, currentAccount, addBonusMiles } = useAuth();
  const { dsmLayout } = useDemoControl();
  const {
    getPrimaryActiveRegistration,
    getRegistrationForProgram,
    forceSetRegistrationStatus,
    submitDocumentRegistration,
    consumeSociatesQuota,
  } = useLotuSociety();

  const [draft, setDraft] = useState<BookingDraft>(() =>
    readStorage<BookingDraft>(STORAGE_KEYS.BOOKING_DRAFT, createDefaultBookingDraft())
  );

  const [bookings, setBookings] = useState<Booking[]>(() =>
    readStorage<Booking[]>(STORAGE_KEYS.BOOKINGS, getInitialBookings())
  );

  const persistDraft = (next: BookingDraft) => {
    const stamped = { ...next, updatedAt: new Date().toISOString() };
    setDraft(stamped);
    writeStorage(STORAGE_KEYS.BOOKING_DRAFT, stamped);
  };

  const persistBookings = (next: Booking[]) => {
    setBookings(next);
    writeStorage(STORAGE_KEYS.BOOKINGS, next);
  };

  // Đồng bộ selectedProgramCode khi đổi tài khoản hoặc vừa xác thực xong (không xóa nhóm đã tick khi chưa xác thực)
  const prevAccountIdRef = useRef<string | null>(currentAccount?.id || null);
  useEffect(() => {
    const nextAccId = currentAccount?.id || null;
    const accountChanged = prevAccountIdRef.current !== nextAccId;
    prevAccountIdRef.current = nextAccId;
    const active = getPrimaryActiveRegistration();

    if (accountChanged) {
      persistDraft({
        ...draft,
        searchCriteria: {
          ...draft.searchCriteria,
          selectedProgramCode: active ? active.programCode : 'LOTUSTUDENTS',
        },
        passengers: [],
        contactInfo: {
          email: currentUser?.email || '',
          phoneCountryCode: currentUser?.phoneCountryCode || '84',
          phoneNumber: currentUser?.phoneNumber || '',
          vatInvoiceRequested: false,
        },
      });
      return;
    }

    if (active?.status === 'VERIFIED' && !draft.searchCriteria.selectedProgramCode) {
      persistDraft({
        ...draft,
        searchCriteria: {
          ...draft.searchCriteria,
          selectedProgramCode: active.programCode,
        },
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentAccount?.id, getPrimaryActiveRegistration()?.programCode, getPrimaryActiveRegistration()?.status]);

  const getActiveRegForPricing = () => {
    if (draft.searchCriteria.selectedProgramCode) {
      return getRegistrationForProgram(draft.searchCriteria.selectedProgramCode);
    }
    return getPrimaryActiveRegistration();
  };

  const updateSearchCriteria = (
    partial: Partial<SearchCriteria>,
    options?: { preserveFlights?: boolean }
  ) => {
    const nextCriteria = { ...draft.searchCriteria, ...partial };
    persistDraft({
      ...draft,
      searchCriteria: nextCriteria,
      outboundFlight: options?.preserveFlights ? draft.outboundFlight : null,
      outboundFare: options?.preserveFlights ? draft.outboundFare : null,
      inboundFlight: options?.preserveFlights ? draft.inboundFlight : null,
      inboundFare: options?.preserveFlights ? draft.inboundFare : null,
    });
  };

  const selectOutbound = (flight: Flight, fare: Fare) => {
    persistDraft({
      ...draft,
      outboundFlight: flight,
      outboundFare: fare,
      inboundFlight: draft.searchCriteria.tripType === 'ONE_WAY' ? null : draft.inboundFlight,
      inboundFare: draft.searchCriteria.tripType === 'ONE_WAY' ? null : draft.inboundFare,
    });
  };

  const selectInbound = (flight: Flight, fare: Fare) => {
    persistDraft({
      ...draft,
      inboundFlight: flight,
      inboundFare: fare,
    });
  };

  const clearSelectedFlights = () => {
    persistDraft({
      ...draft,
      outboundFlight: null,
      outboundFare: null,
      inboundFlight: null,
      inboundFare: null,
    });
  };

  const setPassengersAndContact = (passengers: PassengerInput[], contactInfo: ContactInfo) => {
    const existingAnc = draft.ancillaries;
    const ancillaries: PassengerAncillary[] = passengers.map((p) => {
      const found = existingAnc.find((a) => a.passengerId === p.id);
      return (
        found || {
          passengerId: p.id,
          extraBaggageOutboundKg: 0,
          extraBaggageInboundKg: 0,
          outboundSeat: null,
          inboundSeat: null,
        }
      );
    });
    persistDraft({ ...draft, passengers, contactInfo, ancillaries });
  };

  const updateAncillary = (passengerId: string, partial: Partial<PassengerAncillary>) => {
    const exists = draft.ancillaries.some((a) => a.passengerId === passengerId);
    const nextAnc = exists
      ? draft.ancillaries.map((a) => (a.passengerId === passengerId ? { ...a, ...partial } : a))
      : [
          ...draft.ancillaries,
          {
            passengerId,
            extraBaggageOutboundKg: 0,
            extraBaggageInboundKg: 0,
            outboundSeat: null,
            inboundSeat: null,
            ...partial,
          },
        ];
    persistDraft({ ...draft, ancillaries: nextAnc });
  };

  const computeDraftTotals = () => {
    const reg = getActiveRegForPricing();
    const previewProgramCode =
      dsmLayout.placements.enableUnifiedDualPrice && draft.searchCriteria.useLotuSociety
        ? draft.searchCriteria.selectedProgramCode || reg?.programCode || 'LOTUSTUDENTS'
        : null;

    const outboundEval =
      draft.outboundFlight && draft.outboundFare
        ? evaluateFarePricing({
            flight: draft.outboundFlight,
            fare: draft.outboundFare,
            passengers: draft.searchCriteria.passengers,
            useLotuSociety: draft.searchCriteria.useLotuSociety,
            activeRegistration: reg,
            promoCode: draft.searchCriteria.promoCode,
            previewProgramCode,
          })
        : null;

    const inboundEval =
      draft.searchCriteria.tripType === 'ROUND_TRIP' && draft.inboundFlight && draft.inboundFare
        ? evaluateFarePricing({
            flight: draft.inboundFlight,
            fare: draft.inboundFare,
            passengers: draft.searchCriteria.passengers,
            useLotuSociety: draft.searchCriteria.useLotuSociety,
            activeRegistration: reg,
            promoCode: draft.searchCriteria.promoCode,
            previewProgramCode,
          })
        : null;

    const baseFareTotalVND =
      (outboundEval ? outboundEval.originalTotalVND - getFareTaxTotal(draft.outboundFare) : 0) +
      (inboundEval ? inboundEval.originalTotalVND - getFareTaxTotal(draft.inboundFare) : 0);

    function getFareTaxTotal(fare: Fare | null): number {
      if (!fare) return 0;
      const p = draft.searchCriteria.passengers;
      return (
        (p.ADULT + p.SENIOR + p.CHILD) * fare.taxesAndFeesVND +
        p.INFANT * Math.round(fare.taxesAndFeesVND * 0.1)
      );
    }

    const taxesAndFeesTotalVND =
      (outboundEval ? getFareTaxTotal(draft.outboundFare) : 0) +
      (inboundEval ? getFareTaxTotal(draft.inboundFare) : 0);

    const discountTotalVND =
      (outboundEval?.discountTotalVND || 0) + (inboundEval?.discountTotalVND || 0);

    const isAncillary50Off =
      dsmLayout.activePreset !== 'VNA_CURRENT' &&
      outboundEval?.appliedPrivilege.type === 'LOTUSOCIETY';
    const ancMultiplier = isAncillary50Off ? 0.5 : 1;

    let ancillariesTotalVND = 0;
    for (const anc of draft.ancillaries) {
      const outBag = BAGGAGE_OPTIONS.find((b) => b.kg === anc.extraBaggageOutboundKg)?.priceVND || 0;
      const inBag = BAGGAGE_OPTIONS.find((b) => b.kg === anc.extraBaggageInboundKg)?.priceVND || 0;
      const outSeat = getSeatPriceVND(anc.outboundSeat, draft.outboundFare);
      const inSeat = getSeatPriceVND(anc.inboundSeat, draft.inboundFare);
      ancillariesTotalVND += Math.round((outBag + inBag + outSeat + inSeat) * ancMultiplier);
    }

    const grandTotalVND = Math.max(
      0,
      baseFareTotalVND - discountTotalVND + taxesAndFeesTotalVND + ancillariesTotalVND
    );

    const bonusBaggagePieces = outboundEval?.appliedPrivilege.bonusBaggagePieces || 0;

    return {
      outboundEval,
      inboundEval,
      baseFareTotalVND,
      discountTotalVND,
      taxesAndFeesTotalVND,
      ancillariesTotalVND,
      grandTotalVND,
      bonusBaggagePieces,
    };
  };

  const completeBookingPayment = (method: PaymentMethod): Booking | null => {
    if (!draft.outboundFlight || !draft.outboundFare || draft.passengers.length === 0) {
      return null;
    }
    const totals = computeDraftTotals();
    const pnrCode = generatePNR();
    const bookingId = `bkg_${Date.now()}`;

    const appliedPriv = totals.outboundEval?.appliedPrivilege || {
      type: 'NONE' as const,
      label: 'Giá vé tiêu chuẩn',
      discountPercentApplied: 0,
      discountAmountVND: 0,
      bonusBaggagePieces: 0,
      freeFirstChangeEligible: false,
      firstChangeUsed: false,
      isBlackoutPeriod: false,
    };

    const passengerRecords = draft.passengers.map((p) => {
      const anc = draft.ancillaries.find((a) => a.passengerId === p.id);
      const basePieces = draft.outboundFare?.checkedBaggagePieces || 0;
      const extraPieces = (anc?.extraBaggageOutboundKg || 0) > 0 ? 1 : 0;
      return {
        ...p,
        eTicketNumber: generateETicketNumber(),
        checkedBaggageTotalPieces: basePieces + appliedPriv.bonusBaggagePieces + extraPieces,
        selectedSeatOutbound: anc?.outboundSeat || null,
        selectedSeatInbound: anc?.inboundSeat || null,
        requiresCounterCheckIn: p.passengerType === 'SENIOR',
      };
    });

    const milesEarned = Math.round(
      (totals.grandTotalVND / 10000) * (draft.outboundFare.milesAccrualRate || 0.5)
    );

    const newBooking: Booking = {
      id: bookingId,
      pnrCode,
      accountId: currentAccount?.id || null,
      tripType: draft.searchCriteria.tripType,
      outboundFlight: draft.outboundFlight,
      outboundFare: draft.outboundFare,
      inboundFlight: draft.inboundFlight,
      inboundFare: draft.inboundFare,
      appliedPrivilege: {
        ...appliedPriv,
        discountAmountVND: totals.discountTotalVND,
      },
      pricing: {
        baseFareTotalVND: totals.baseFareTotalVND,
        discountTotalVND: totals.discountTotalVND,
        taxesAndFeesTotalVND: totals.taxesAndFeesTotalVND,
        ancillariesTotalVND: totals.ancillariesTotalVND,
        grandTotalVND: totals.grandTotalVND,
      },
      passengers: passengerRecords,
      contactInfo: draft.contactInfo,
      payment: {
        id: `pay_${Date.now()}`,
        bookingId,
        method,
        amountVND: totals.grandTotalVND,
        currency: 'VND',
        status: 'SUCCESS',
        transactionRef: `VNA-${Date.now().toString().slice(-6)}`,
        processedAt: new Date().toISOString(),
        failureReason: null,
      },
      status: 'CONFIRMED',
      milesEarned,
      createdAt: new Date().toISOString(),
    };

    persistBookings([newBooking, ...bookings]);

    if (currentAccount) {
      addBonusMiles(currentAccount.id, milesEarned);
      if (appliedPriv.type === 'LOTUSOCIETY' && appliedPriv.programCode === 'LOTUSOCIATES') {
        consumeSociatesQuota(
          currentAccount.id,
          getTotalSeatPassengers(draft.searchCriteria.passengers)
        );
      }
    }

    // Reset draft sau khi router đã chuyển sang màn Confirmation (tránh BookingStepGuard redirect khi v7_startTransition đang flush)
    window.setTimeout(() => {
      persistDraft(createDefaultBookingDraft());
    }, 400);
    return newBooking;
  };

  const createConditionalHoldBooking: BookingContextValue['createConditionalHoldBooking'] = () => {
    if (!draft.outboundFlight || !draft.outboundFare || draft.passengers.length === 0) {
      return { ok: false, error: 'Thiếu thông tin chuyến bay hoặc hành khách.' };
    }
    if (!currentAccount || !currentUser) {
      return {
        ok: false,
        error: 'Vui lòng đăng nhập tài khoản Bông Sen Vàng đã xác thực Email/SĐT để giữ chỗ.',
      };
    }
    if (!draft.contactInfo.email.includes('@') || draft.contactInfo.phoneNumber.trim().length < 9) {
      return {
        ok: false,
        error: 'Tài khoản chưa có Email hoặc SĐT hợp lệ để nhận thông báo kết quả xét duyệt.',
      };
    }

    const activeHoldCount = bookings.filter(
      (b) => b.accountId === currentAccount.id && b.status === 'HOLD_PENDING_VERIFY'
    ).length;
    if (activeHoldCount >= 1) {
      return {
        ok: false,
        error:
          'Mỗi hội viên chỉ được giữ tối đa 01 mã đặt chỗ chờ duyệt tại một thời điểm.',
      };
    }

    const holdProg: 'LOTUSTUDENTS' | 'LOTUSYOUTH' =
      draft.searchCriteria.selectedProgramCode === 'LOTUSYOUTH' ? 'LOTUSYOUTH' : 'LOTUSTUDENTS';
    const holdReg = getRegistrationForProgram(holdProg);
    if (!holdReg || holdReg.status !== 'PENDING') {
      return {
        ok: false,
        error:
          'Chỉ hỗ trợ giữ chỗ 24 giờ khi hồ sơ xác nhận đang trong trạng thái chờ xét duyệt.',
      };
    }

    const today = getTodayISO();
    const depDate = draft.outboundFlight.departureDate;
    const msDiff = new Date(`${depDate}T00:00:00`).getTime() - new Date(`${today}T00:00:00`).getTime();
    const daysAhead = msDiff / (1000 * 60 * 60 * 24);
    if (daysAhead < 2) {
      return {
        ok: false,
        error:
          'Chỉ mở giữ chỗ 24 giờ cho chuyến bay khởi hành cách từ 48 giờ trở lên.',
      };
    }

    const totals = computeDraftTotals();
    const pnrCode = generatePNR();
    const bookingId = `bkg_hold_${Date.now()}`;
    const holdExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
    const holdProgMeta = LOTUS_PROGRAMS[holdProg];

    const appliedPriv = totals.outboundEval?.appliedPrivilege || {
      type: 'LOTUSOCIETY' as const,
      programCode: holdProg,
      label: `${holdProgMeta.name} — Giá ưu đãi dự kiến (Mở thanh toán sau khi duyệt đạt)`,
      discountPercentApplied: holdProgMeta.discountPercent,
      discountAmountVND: totals.discountTotalVND,
      bonusBaggagePieces: totals.bonusBaggagePieces,
      freeFirstChangeEligible: holdProgMeta.freeFirstChange,
      firstChangeUsed: false,
      isBlackoutPeriod: false,
    };

    const passengerRecords = draft.passengers.map((p) => {
      const anc = draft.ancillaries.find((a) => a.passengerId === p.id);
      const basePieces = draft.outboundFare?.checkedBaggagePieces || 0;
      const extraPieces = (anc?.extraBaggageOutboundKg || 0) > 0 ? 1 : 0;
      return {
        ...p,
        eTicketNumber: 'Đang giữ chỗ — Chờ xuất vé',
        checkedBaggageTotalPieces: basePieces + appliedPriv.bonusBaggagePieces + extraPieces,
        selectedSeatOutbound: anc?.outboundSeat || null,
        selectedSeatInbound: anc?.inboundSeat || null,
        requiresCounterCheckIn: false,
      };
    });

    const milesEarned = Math.round(
      (totals.grandTotalVND / 10000) * (draft.outboundFare.milesAccrualRate || 0.5)
    );

    const newBooking: Booking = {
      id: bookingId,
      pnrCode,
      accountId: currentAccount.id,
      tripType: draft.searchCriteria.tripType,
      outboundFlight: draft.outboundFlight,
      outboundFare: draft.outboundFare,
      inboundFlight: draft.inboundFlight,
      inboundFare: draft.inboundFare,
      appliedPrivilege: {
        ...appliedPriv,
        discountAmountVND: totals.discountTotalVND,
      },
      pricing: {
        baseFareTotalVND: totals.baseFareTotalVND,
        discountTotalVND: totals.discountTotalVND,
        taxesAndFeesTotalVND: totals.taxesAndFeesTotalVND,
        ancillariesTotalVND: totals.ancillariesTotalVND,
        grandTotalVND: totals.grandTotalVND,
      },
      passengers: passengerRecords,
      contactInfo: draft.contactInfo,
      payment: {
        id: `pay_hold_${Date.now()}`,
        bookingId,
        method: 'DIRECT_EWALLET_PROMO',
        amountVND: totals.grandTotalVND,
        currency: 'VND',
        status: 'PENDING',
        transactionRef: `HOLD-VNA-${Date.now().toString().slice(-6)}`,
        processedAt: new Date().toISOString(),
        failureReason: null,
      },
      status: 'HOLD_PENDING_VERIFY',
      holdExpiresAt,
      isPriorityHoldQueue: true,
      holdRejectionReason: null,
      holdResubmitCount: 0,
      milesEarned,
      createdAt: new Date().toISOString(),
    };

    persistBookings([newBooking, ...bookings]);
    window.setTimeout(() => {
      persistDraft(createDefaultBookingDraft());
    }, 400);
    return { ok: true, booking: newBooking };
  };

  const reviewHeldBookingByStaff: BookingContextValue['reviewHeldBookingByStaff'] = (
    pnrCode,
    decision,
    reason
  ) => {
    const targetBooking = bookings.find((b) => b.pnrCode === pnrCode);
    const targetProg: 'LOTUSTUDENTS' | 'LOTUSYOUTH' =
      targetBooking?.appliedPrivilege.programCode === 'LOTUSYOUTH' ? 'LOTUSYOUTH' : 'LOTUSTUDENTS';
    const progMeta = LOTUS_PROGRAMS[targetProg];
    const rejectMsg =
      reason ||
      'Giấy tờ chưa hợp lệ, thông tin chưa khớp họ tên/ngày sinh hoặc đã hết hạn hiệu lực.';

    if (decision === 'APPROVE') {
      forceSetRegistrationStatus(targetProg, 'VERIFIED', null);
    } else {
      forceSetRegistrationStatus(targetProg, 'REJECTED', rejectMsg);
    }

    const next = bookings.map((b) => {
      if (b.pnrCode !== pnrCode) return b;
      if (decision === 'APPROVE') {
        const bonusTxt = progMeta.extraCheckedBaggagePieces > 0 ? ' + 1 kiện 23kg' : '';
        const changeTxt = progMeta.freeFirstChange ? ' + Đổi lần 1 miễn phí' : '';
        return {
          ...b,
          status: 'HOLD_READY_TO_PAY' as const,
          holdRejectionReason: null,
          appliedPrivilege: {
            ...b.appliedPrivilege,
            label: `${progMeta.name} (-${progMeta.discountPercent}%${bonusTxt}${changeTxt})`,
          },
        };
      }
      return {
        ...b,
        status: 'HOLD_REJECTED' as const,
        holdRejectionReason: rejectMsg,
      };
    });
    persistBookings(next);
  };

  const resubmitHeldBookingDocument: BookingContextValue['resubmitHeldBookingDocument'] = (
    pnrCode,
    fileName,
    institutionName
  ) => {
    const target = bookings.find((b) => b.pnrCode === pnrCode);
    if (!target) return { ok: false, error: 'Không tìm thấy mã đặt chỗ.' };
    if ((target.holdResubmitCount || 0) >= 1) {
      return {
        ok: false,
        error: 'Bạn đã sử dụng hết 01 lần tải bổ sung giấy tờ trong thời hạn giữ chỗ này.',
      };
    }

    const targetProg: 'LOTUSTUDENTS' | 'LOTUSYOUTH' =
      target.appliedPrivilege.programCode === 'LOTUSYOUTH' ? 'LOTUSYOUTH' : 'LOTUSTUDENTS';

    submitDocumentRegistration({
      programCode: targetProg,
      documentType: targetProg === 'LOTUSYOUTH' ? 'CITIZEN_ID' : 'STUDENT_CARD',
      frontFileName: fileName,
      fileSizeKB: 820,
      institutionName: targetProg === 'LOTUSTUDENTS' ? institutionName : undefined,
      documentExpiryDate: targetProg === 'LOTUSTUDENTS' ? '2027-06-30' : undefined,
      simulateAutoApprove: false,
      simulateUploadError: false,
    });

    const next = bookings.map((b) =>
      b.pnrCode === pnrCode
        ? {
            ...b,
            status: 'HOLD_PENDING_VERIFY' as const,
            holdResubmitCount: (b.holdResubmitCount || 0) + 1,
            holdRejectionReason: null,
          }
        : b
    );
    persistBookings(next);
    return { ok: true };
  };

  const settleHeldBookingPayment: BookingContextValue['settleHeldBookingPayment'] = (
    pnrCode,
    method,
    fallbackMode = 'KEEP_STUDENT'
  ) => {
    const target = bookings.find((b) => b.pnrCode === pnrCode);
    if (!target) return null;
    if (fallbackMode === 'KEEP_STUDENT' && target.status !== 'HOLD_READY_TO_PAY') return null;

    const depDate = target.outboundFlight.departureDate;
    const paxAge = target.passengers[0]?.dateOfBirth
      ? calculateAgeAtDate(target.passengers[0].dateOfBirth, depDate)
      : 20;

    let nextDiscount = target.pricing.discountTotalVND;
    let nextBonusPieces = target.appliedPrivilege.bonusBaggagePieces;
    let nextPriv = { ...target.appliedPrivilege };

    if (fallbackMode === 'SWITCH_YOUTH') {
      if (paxAge < 12 || paxAge > 25) return null;
      nextDiscount = Math.round((target.pricing.baseFareTotalVND * 0.1) / 1000) * 1000;
      nextBonusPieces = 0;
      nextPriv = {
        type: 'LOTUSOCIETY',
        programCode: 'LOTUSYOUTH',
        label: 'LotusYouth (-10% giá vé cơ bản — Chuyển từ mã giữ chỗ)',
        discountPercentApplied: 10,
        discountAmountVND: nextDiscount,
        bonusBaggagePieces: 0,
        freeFirstChangeEligible: false,
        firstChangeUsed: false,
        isBlackoutPeriod: false,
      };
    } else if (fallbackMode === 'SWITCH_STANDARD') {
      nextDiscount = 0;
      nextBonusPieces = 0;
      nextPriv = {
        type: 'NONE',
        label: 'Giá vé phổ thông tiêu chuẩn (Giữ nguyên ghế từ mã PNR)',
        discountPercentApplied: 0,
        discountAmountVND: 0,
        bonusBaggagePieces: 0,
        freeFirstChangeEligible: false,
        firstChangeUsed: false,
        isBlackoutPeriod: false,
      };
    }

    const nextGrand = Math.max(
      0,
      target.pricing.baseFareTotalVND -
        nextDiscount +
        target.pricing.taxesAndFeesTotalVND +
        target.pricing.ancillariesTotalVND
    );

    const updated: Booking = {
      ...target,
      status: 'CONFIRMED',
      appliedPrivilege: nextPriv,
      pricing: {
        ...target.pricing,
        discountTotalVND: nextDiscount,
        grandTotalVND: nextGrand,
      },
      passengers: target.passengers.map((p) => ({
        ...p,
        eTicketNumber: generateETicketNumber(),
        checkedBaggageTotalPieces: (target.outboundFare.checkedBaggagePieces || 0) + nextBonusPieces,
      })),
      payment: {
        ...target.payment,
        method,
        amountVND: nextGrand,
        status: 'SUCCESS',
        transactionRef: `VNA-${Date.now().toString().slice(-6)}`,
        processedAt: new Date().toISOString(),
        failureReason: null,
      },
      holdExpiresAt: null,
      holdRejectionReason: null,
    };

    const next = bookings.map((b) => (b.pnrCode === pnrCode ? updated : b));
    persistBookings(next);
    if (currentAccount) {
      addBonusMiles(currentAccount.id, updated.milesEarned);
    }
    return updated;
  };

  const findBookingByPnrAndLastName = (pnr: string, lastName: string): Booking | null => {
    const cleanPnr = pnr.trim().toUpperCase();
    const cleanLast = lastName.trim().toUpperCase();
    return (
      bookings.find(
        (b) =>
          b.pnrCode.toUpperCase() === cleanPnr &&
          b.passengers.some((p) => p.lastName.toUpperCase() === cleanLast)
      ) || null
    );
  };

  const changeBookingFlightDate = (pnr: string, newFlight: Flight, newFare: Fare) => {
    const target = bookings.find((b) => b.pnrCode === pnr);
    if (!target) {
      return { ok: false, changeFeePaid: 0, fareDiffPaid: 0, usedFreeFirstChange: false };
    }

    const canUseFreeFirstChange =
      target.appliedPrivilege.freeFirstChangeEligible && !target.appliedPrivilege.firstChangeUsed;

    const standardChangeFee = Math.max(0, target.outboundFare.changeFeeVND);
    const changeFeePaid = canUseFreeFirstChange ? 0 : standardChangeFee;
    const fareDiffPaid = Math.max(0, newFare.basePriceVND - target.outboundFare.basePriceVND);
    const oldDate = target.outboundFlight.departureDate;

    const next = bookings.map((b) => {
      if (b.pnrCode !== pnr) return b;
      return {
        ...b,
        status: 'CHANGED' as const,
        outboundFlight: newFlight,
        outboundFare: newFare,
        appliedPrivilege: {
          ...b.appliedPrivilege,
          firstChangeUsed: canUseFreeFirstChange ? true : b.appliedPrivilege.firstChangeUsed,
        },
        pricing: {
          ...b.pricing,
          grandTotalVND: b.pricing.grandTotalVND + changeFeePaid + fareDiffPaid,
        },
        changeHistory: [
          ...(b.changeHistory || []),
          {
            changedAt: new Date().toISOString(),
            oldDate,
            newDate: newFlight.departureDate,
            changeFeeVND: changeFeePaid,
            fareDifferenceVND: fareDiffPaid,
            usedFreeFirstChange: canUseFreeFirstChange,
          },
        ],
      };
    });

    persistBookings(next);
    return { ok: true, changeFeePaid, fareDiffPaid, usedFreeFirstChange: canUseFreeFirstChange };
  };

  const cancelBookingByPnr = (pnr: string) => {
    const next = bookings.map((b) => (b.pnrCode === pnr ? { ...b, status: 'CANCELLED' as const } : b));
    persistBookings(next);
  };

  const resetDraft = () => {
    persistDraft(createDefaultBookingDraft());
  };

  // Đồng bộ thông tin liên hệ khi người dùng đăng nhập hoặc đổi Persona
  useEffect(() => {
    if (currentUser) {
      persistDraft({
        ...draft,
        contactInfo: {
          ...draft.contactInfo,
          email: currentUser.email,
          phoneCountryCode: currentUser.phoneCountryCode,
          phoneNumber: currentUser.phoneNumber,
        },
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser?.id]);

  return (
    <BookingContext.Provider
      value={{
        draft,
        bookings,
        updateSearchCriteria,
        selectOutbound,
        selectInbound,
        clearSelectedFlights,
        setPassengersAndContact,
        updateAncillary,
        computeDraftTotals,
        completeBookingPayment,
        createConditionalHoldBooking,
        reviewHeldBookingByStaff,
        resubmitHeldBookingDocument,
        settleHeldBookingPayment,
        findBookingByPnrAndLastName,
        changeBookingFlightDate,
        cancelBookingByPnr,
        resetDraft,
      }}
    >
      {children}
    </BookingContext.Provider>
  );
};

export function useBooking() {
  const ctx = useContext(BookingContext);
  if (!ctx) throw new Error('useBooking must be used inside BookingProvider');
  return ctx;
}
