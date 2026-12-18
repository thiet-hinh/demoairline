import { Booking, Flight } from '../types';
import { addDays, getTodayISO } from '../utils/dateUtils';
import { FARE_TEMPLATES } from './fares';

function makeSeedFlight(
  id: string,
  flightNumber: string,
  originCode: string,
  destinationCode: string,
  departureDate: string,
  departureTime: string,
  arrivalTime: string,
  durationMinutes: number,
  baseQPrice: number,
  routeType: 'DOMESTIC' | 'INTERNATIONAL' = 'DOMESTIC'
): Flight {
  const tax = routeType === 'DOMESTIC' ? 648000 : 2150000;
  return {
    id,
    flightNumber,
    operatingCarrier: 'Vietnam Airlines',
    originCode,
    destinationCode,
    departureDate,
    departureTime,
    arrivalTime,
    durationMinutes,
    aircraft: routeType === 'INTERNATIONAL' ? 'Boeing 787-9 Dreamliner' : 'Airbus A350-900',
    isDirect: true,
    routeType,
    terminalOrigin: 'T1',
    terminalDestination: 'T1',
    fares: FARE_TEMPLATES.map((tpl) => ({
      id: `${id}_${tpl.code}`,
      cabinClass: tpl.cabinClass,
      fareFamilyCode: tpl.code,
      fareFamilyName: tpl.fareFamilyName,
      bookingClassRBD: tpl.bookingClassRBD,
      basePriceVND: Math.round((baseQPrice * tpl.priceMultiplier) / 1000) * 1000,
      taxesAndFeesVND: tax,
      seatsAvailable: 9,
      handBaggageKg: tpl.handBaggageKg,
      checkedBaggagePieces: tpl.checkedBaggagePieces,
      checkedBaggageWeightKg: tpl.checkedBaggageWeightKg,
      changeFeeVND: tpl.changeFeeVND,
      refundable: tpl.refundable,
      refundFeeVND: tpl.refundFeeVND,
      milesAccrualRate: tpl.milesAccrualRate,
      description: tpl.description,
    })),
  };
}

export function getInitialBookings(): Booking[] {
  const today = getTodayISO();
  const depDate1 = addDays(today, 12);
  const depDate2 = addDays(today, 18);
  const depDate3 = addDays(today, 9);

  const flt1 = makeSeedFlight('flt_seed_1', 'VN213', 'HAN', 'SGN', depDate1, '08:00', '10:15', 135, 1850000);
  const fare1 = flt1.fares.find((f) => f.fareFamilyCode === 'ECONOMY_CLASSIC')!;

  const flt2 = makeSeedFlight('flt_seed_2', 'VN120', 'SGN', 'HAN', depDate2, '14:30', '16:40', 130, 1750000);
  const fare2 = flt2.fares.find((f) => f.fareFamilyCode === 'ECONOMY_LITE')!;

  const flt3 = makeSeedFlight('flt_seed_3', 'VN157', 'HAN', 'DAD', depDate3, '09:45', '11:05', 80, 1420000);
  const fare3 = flt3.fares.find((f) => f.fareFamilyCode === 'ECONOMY_CLASSIC')!;

  return [
    {
      id: 'bkg_seed_khoa',
      pnrCode: 'VN8K2P',
      accountId: 'acc_9088123456',
      tripType: 'ONE_WAY',
      outboundFlight: flt1,
      outboundFare: fare1,
      inboundFlight: null,
      inboundFare: null,
      appliedPrivilege: {
        type: 'LOTUSOCIETY',
        programCode: 'LOTUSTUDENTS',
        label: 'LotuStudents (-10% + 1 kiện 23kg + Đổi vé lần 1 miễn phí)',
        discountPercentApplied: 10,
        discountAmountVND: Math.round(fare1.basePriceVND * 0.1),
        bonusBaggagePieces: 1,
        freeFirstChangeEligible: true,
        firstChangeUsed: false,
        isBlackoutPeriod: false,
      },
      pricing: {
        baseFareTotalVND: fare1.basePriceVND,
        discountTotalVND: Math.round(fare1.basePriceVND * 0.1),
        taxesAndFeesTotalVND: fare1.taxesAndFeesVND,
        ancillariesTotalVND: 0,
        grandTotalVND:
          fare1.basePriceVND - Math.round(fare1.basePriceVND * 0.1) + fare1.taxesAndFeesVND,
      },
      passengers: [
        {
          id: 'pax_seed_1',
          passengerType: 'ADULT',
          title: 'MR',
          lastName: 'NGUYEN',
          firstName: 'MINH KHOA',
          dateOfBirth: '2005-04-15',
          lotusmilesCard: '9088123456',
          eTicketNumber: '738-2409182731',
          checkedBaggageTotalPieces: 2,
          selectedSeatOutbound: '14A',
          selectedSeatInbound: null,
          requiresCounterCheckIn: false,
        },
      ],
      contactInfo: {
        email: 'minhkhoa.demo@student.edu.vn',
        phoneCountryCode: '84',
        phoneNumber: '912345678',
        vatInvoiceRequested: false,
      },
      payment: {
        id: 'pay_seed_1',
        bookingId: 'bkg_seed_khoa',
        method: 'BANK_QR_SIMULATED',
        amountVND:
          fare1.basePriceVND - Math.round(fare1.basePriceVND * 0.1) + fare1.taxesAndFeesVND,
        currency: 'VND',
        status: 'SUCCESS',
        transactionRef: 'SIM-VNA-SEED-001',
        processedAt: new Date().toISOString(),
        failureReason: null,
      },
      status: 'CONFIRMED',
      milesEarned: 1120,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'bkg_seed_nam',
      pnrCode: 'VN4FPT',
      accountId: 'acc_9055998877',
      tripType: 'ONE_WAY',
      outboundFlight: flt2,
      outboundFare: fare2,
      inboundFlight: null,
      inboundFare: null,
      appliedPrivilege: {
        type: 'LOTUSOCIETY',
        programCode: 'LOTUSOCIATES',
        label: 'LotuSociates FPT (-10% cho nhân viên & người thân)',
        discountPercentApplied: 10,
        discountAmountVND: Math.round(fare2.basePriceVND * 0.1) * 2,
        bonusBaggagePieces: 0,
        freeFirstChangeEligible: false,
        firstChangeUsed: false,
        isBlackoutPeriod: false,
      },
      pricing: {
        baseFareTotalVND: fare2.basePriceVND * 2,
        discountTotalVND: Math.round(fare2.basePriceVND * 0.1) * 2,
        taxesAndFeesTotalVND: fare2.taxesAndFeesVND * 2,
        ancillariesTotalVND: 0,
        grandTotalVND:
          (fare2.basePriceVND - Math.round(fare2.basePriceVND * 0.1) + fare2.taxesAndFeesVND) * 2,
      },
      passengers: [
        {
          id: 'pax_seed_2',
          passengerType: 'ADULT',
          title: 'MR',
          lastName: 'LE',
          firstName: 'HOANG NAM',
          dateOfBirth: '1992-03-05',
          lotusmilesCard: '9055998877',
          eTicketNumber: '738-2409188811',
          checkedBaggageTotalPieces: 1,
          selectedSeatOutbound: '18C',
          selectedSeatInbound: null,
          requiresCounterCheckIn: false,
        },
        {
          id: 'pax_seed_3',
          passengerType: 'ADULT',
          title: 'MRS',
          lastName: 'PHAM',
          firstName: 'THU HA',
          dateOfBirth: '1994-07-22',
          lotusmilesCard: '',
          eTicketNumber: '738-2409188812',
          checkedBaggageTotalPieces: 1,
          selectedSeatOutbound: '18D',
          selectedSeatInbound: null,
          requiresCounterCheckIn: false,
        },
      ],
      contactInfo: {
        email: 'nam.le@fpt.com',
        phoneCountryCode: '84',
        phoneNumber: '905599887',
        vatInvoiceRequested: false,
      },
      payment: {
        id: 'pay_seed_2',
        bookingId: 'bkg_seed_nam',
        method: 'DEMO_CARD',
        amountVND:
          (fare2.basePriceVND - Math.round(fare2.basePriceVND * 0.1) + fare2.taxesAndFeesVND) * 2,
        currency: 'VND',
        status: 'SUCCESS',
        transactionRef: 'SIM-VNA-SEED-002',
        processedAt: new Date().toISOString(),
        failureReason: null,
      },
      status: 'CONFIRMED',
      milesEarned: 1850,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'bkg_seed_tho',
      pnrCode: 'VN60SR',
      accountId: 'acc_9033445566',
      tripType: 'ONE_WAY',
      outboundFlight: flt3,
      outboundFare: fare3,
      inboundFlight: null,
      inboundFare: null,
      appliedPrivilege: {
        type: 'SENIOR_60',
        programCode: 'SENIOR_60',
        label: 'Ưu đãi Người cao tuổi từ 60+ (-15% nội địa)',
        discountPercentApplied: 15,
        discountAmountVND: Math.round(fare3.basePriceVND * 0.15),
        bonusBaggagePieces: 0,
        freeFirstChangeEligible: false,
        firstChangeUsed: false,
        isBlackoutPeriod: false,
      },
      pricing: {
        baseFareTotalVND: fare3.basePriceVND,
        discountTotalVND: Math.round(fare3.basePriceVND * 0.15),
        taxesAndFeesTotalVND: fare3.taxesAndFeesVND,
        ancillariesTotalVND: 0,
        grandTotalVND:
          fare3.basePriceVND - Math.round(fare3.basePriceVND * 0.15) + fare3.taxesAndFeesVND,
      },
      passengers: [
        {
          id: 'pax_seed_4',
          passengerType: 'SENIOR',
          title: 'MR',
          lastName: 'PHAM',
          firstName: 'DUC THO',
          dateOfBirth: '1961-02-12',
          lotusmilesCard: '9033445566',
          eTicketNumber: '738-2409190011',
          checkedBaggageTotalPieces: 1,
          selectedSeatOutbound: '11A',
          selectedSeatInbound: null,
          requiresCounterCheckIn: true,
        },
      ],
      contactInfo: {
        email: 'ductho.senior@example.com',
        phoneCountryCode: '84',
        phoneNumber: '903344556',
        vatInvoiceRequested: false,
      },
      payment: {
        id: 'pay_seed_3',
        bookingId: 'bkg_seed_tho',
        method: 'BANK_QR_SIMULATED',
        amountVND:
          fare3.basePriceVND - Math.round(fare3.basePriceVND * 0.15) + fare3.taxesAndFeesVND,
        currency: 'VND',
        status: 'SUCCESS',
        transactionRef: 'SIM-VNA-SEED-003',
        processedAt: new Date().toISOString(),
        failureReason: null,
      },
      status: 'CONFIRMED',
      milesEarned: 950,
      createdAt: new Date().toISOString(),
    },
  ];
}
