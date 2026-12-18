import React, { createContext, useContext, useEffect, useState } from 'react';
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
import { addDays, getTodayISO } from '../utils/dateUtils';
import { generateETicketNumber, generatePNR } from '../utils/formatters';
import { useAuth } from './AuthContext';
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
  updateSearchCriteria: (partial: Partial<SearchCriteria>) => void;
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
  const { getPrimaryActiveRegistration, getRegistrationForProgram, consumeSociatesQuota } = useLotuSociety();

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

  // Đồng bộ selectedProgramCode khi đổi Persona hoặc đăng ký thành công LotuSociety
  useEffect(() => {
    const active = getPrimaryActiveRegistration();
    if (active && draft.searchCriteria.selectedProgramCode !== active.programCode) {
      persistDraft({
        ...draft,
        searchCriteria: {
          ...draft.searchCriteria,
          selectedProgramCode: active.programCode,
        },
      });
    } else if (!active && draft.searchCriteria.selectedProgramCode !== null) {
      persistDraft({
        ...draft,
        searchCriteria: {
          ...draft.searchCriteria,
          selectedProgramCode: null,
        },
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentAccount?.id, getPrimaryActiveRegistration()?.programCode, getPrimaryActiveRegistration()?.status]);

  const getActiveRegForPricing = () => {
    if (draft.searchCriteria.selectedProgramCode) {
      const explicit = getRegistrationForProgram(draft.searchCriteria.selectedProgramCode);
      if (explicit) return explicit;
    }
    return getPrimaryActiveRegistration();
  };

  const updateSearchCriteria = (partial: Partial<SearchCriteria>) => {
    const nextCriteria = { ...draft.searchCriteria, ...partial };
    persistDraft({
      ...draft,
      searchCriteria: nextCriteria,
      outboundFlight: null,
      outboundFare: null,
      inboundFlight: null,
      inboundFare: null,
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
    const outboundEval =
      draft.outboundFlight && draft.outboundFare
        ? evaluateFarePricing({
            flight: draft.outboundFlight,
            fare: draft.outboundFare,
            passengers: draft.searchCriteria.passengers,
            useLotuSociety: draft.searchCriteria.useLotuSociety,
            activeRegistration: reg,
            promoCode: draft.searchCriteria.promoCode,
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

    let ancillariesTotalVND = 0;
    for (const anc of draft.ancillaries) {
      const outBag = BAGGAGE_OPTIONS.find((b) => b.kg === anc.extraBaggageOutboundKg)?.priceVND || 0;
      const inBag = BAGGAGE_OPTIONS.find((b) => b.kg === anc.extraBaggageInboundKg)?.priceVND || 0;
      const outSeat = getSeatPriceVND(anc.outboundSeat, draft.outboundFare);
      const inSeat = getSeatPriceVND(anc.inboundSeat, draft.inboundFare);
      ancillariesTotalVND += outBag + inBag + outSeat + inSeat;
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
        transactionRef: `SIM-VNA-${Date.now().toString().slice(-6)}`,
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
