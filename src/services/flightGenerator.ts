import { getAirportByCode } from '../mocks/airports';
import { FARE_TEMPLATES } from '../mocks/fares';
import { findBlackoutPeriod } from '../utils/dateUtils';
import { Fare, Flight } from '../types';

function deterministicHash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function getRouteMeta(originCode: string, destinationCode: string) {
  const origin = getAirportByCode(originCode);
  const dest = getAirportByCode(destinationCode);
  const isDomestic = origin?.countryCode === 'VN' && dest?.countryCode === 'VN';

  if (!isDomestic) {
    const isLongHaul = originCode === 'SYD' || destinationCode === 'SYD';
    return {
      routeType: 'INTERNATIONAL' as const,
      durationMinutes: isLongHaul ? 520 : 285,
      baseAnchorVND: isLongHaul ? 9800000 : 5400000,
      taxesAndFeesVND: isLongHaul ? 3450000 : 2150000,
    };
  }

  const pair = [originCode, destinationCode].sort().join('-');
  const durationMap: Record<string, { duration: number; base: number }> = {
    'HAN-SGN': { duration: 135, base: 1680000 },
    'DAD-HAN': { duration: 80, base: 1290000 },
    'DAD-SGN': { duration: 85, base: 1180000 },
    'HAN-PQC': { duration: 140, base: 1890000 },
    'PQC-SGN': { duration: 65, base: 980000 },
    'CXR-HAN': { duration: 115, base: 1520000 },
    'CXR-SGN': { duration: 70, base: 960000 },
    'DLI-HAN': { duration: 115, base: 1560000 },
    'DLI-SGN': { duration: 55, base: 890000 },
  };

  const info = durationMap[pair] || { duration: 95, base: 1350000 };
  return {
    routeType: 'DOMESTIC' as const,
    durationMinutes: info.duration,
    baseAnchorVND: info.base,
    taxesAndFeesVND: 648000,
  };
}

function addMinutesToTime(hhmm: string, mins: number): string {
  const [h, m] = hhmm.split(':').map(Number);
  const total = (h * 60 + m + mins) % (24 * 60);
  const nh = Math.floor(total / 60);
  const nm = total % 60;
  return `${String(nh).padStart(2, '0')}:${String(nm).padStart(2, '0')}`;
}

export function generateFlightsForRoute(
  originCode: string,
  destinationCode: string,
  departureDate: string
): Flight[] {
  if (!originCode || !destinationCode || originCode === destinationCode || !departureDate) {
    return [];
  }

  const meta = getRouteMeta(originCode, destinationCode);
  const blackout = findBlackoutPeriod(departureDate);
  const dayObj = new Date(`${departureDate}T00:00:00`);
  const isWeekend = dayObj.getDay() === 0 || dayObj.getDay() === 5 || dayObj.getDay() === 6;

  const scheduleSlots =
    meta.routeType === 'DOMESTIC'
      ? [
          { dep: '06:15', flightNo: 'VN205', carrier: 'Vietnam Airlines' as const, aircraft: 'Airbus A321neo', factor: 0.94 },
          { dep: '08:00', flightNo: 'VN213', carrier: 'Vietnam Airlines' as const, aircraft: 'Boeing 787-9 Dreamliner', factor: 1.04 },
          { dep: '10:30', flightNo: 'VN245', carrier: 'Vietnam Airlines' as const, aircraft: 'Airbus A350-900', factor: 1.0 },
          { dep: '13:45', flightNo: 'BL6012', carrier: 'Pacific Airlines' as const, aircraft: 'Airbus A320', factor: 0.88 },
          { dep: '16:20', flightNo: 'VN257', carrier: 'Vietnam Airlines' as const, aircraft: 'Boeing 787-10', factor: 1.08 },
          { dep: '19:40', flightNo: 'VN269', carrier: 'Vietnam Airlines' as const, aircraft: 'Airbus A321', factor: 0.97 },
          { dep: '21:15', flightNo: '0V8045', carrier: 'Vasco' as const, aircraft: 'ATR 72 / A321', factor: 0.9 },
        ]
      : [
          { dep: '00:25', flightNo: 'VN310', carrier: 'Vietnam Airlines' as const, aircraft: 'Boeing 787-9 Dreamliner', factor: 1.0 },
          { dep: '09:15', flightNo: 'VN416', carrier: 'Vietnam Airlines' as const, aircraft: 'Airbus A350-900', factor: 1.06 },
          { dep: '14:50', flightNo: 'VN651', carrier: 'Vietnam Airlines' as const, aircraft: 'Airbus A321neo', factor: 0.96 },
          { dep: '23:10', flightNo: 'VN384', carrier: 'Vietnam Airlines' as const, aircraft: 'Boeing 787-9 Dreamliner', factor: 1.02 },
        ];

  const originAirport = getAirportByCode(originCode);
  const destAirport = getAirportByCode(destinationCode);

  return scheduleSlots.map((slot, idx) => {
    const seed = deterministicHash(`${originCode}-${destinationCode}-${departureDate}-${slot.flightNo}`);
    const variance = 0.95 + ((seed % 11) / 100);
    const peakMultiplier = blackout ? 1.22 : isWeekend ? 1.08 : 1.0;
    const baseQPrice = meta.baseAnchorVND * slot.factor * variance * peakMultiplier;

    const flightId = `flt_${originCode}_${destinationCode}_${departureDate}_${slot.flightNo}`;
    const fares: Fare[] = FARE_TEMPLATES.map((tpl, fIdx) => {
      // Trên chặng quốc tế đi NRT/SYD, vé Phổ thông mặc định có 2 kiện ký gửi
      const extraLongHaulPiece =
        meta.routeType === 'INTERNATIONAL' && (destinationCode === 'NRT' || originCode === 'NRT' || destinationCode === 'SYD')
          ? tpl.checkedBaggagePieces > 0
            ? 1
            : 0
          : 0;

      return {
        id: `${flightId}_${tpl.code}`,
        cabinClass: tpl.cabinClass,
        fareFamilyCode: tpl.code,
        fareFamilyName: tpl.fareFamilyName,
        bookingClassRBD: tpl.bookingClassRBD,
        basePriceVND: Math.round((baseQPrice * tpl.priceMultiplier) / 1000) * 1000,
        taxesAndFeesVND: meta.taxesAndFeesVND,
        seatsAvailable: Math.max(2, ((seed + fIdx + idx) % 9) + 1),
        handBaggageKg: tpl.handBaggageKg,
        checkedBaggagePieces: tpl.checkedBaggagePieces + extraLongHaulPiece,
        checkedBaggageWeightKg: tpl.checkedBaggageWeightKg,
        changeFeeVND: tpl.changeFeeVND,
        refundable: tpl.refundable,
        refundFeeVND: tpl.refundFeeVND,
        milesAccrualRate: tpl.milesAccrualRate,
        description: tpl.description,
      };
    });

    return {
      id: flightId,
      flightNumber: slot.flightNo,
      operatingCarrier: slot.carrier,
      originCode,
      destinationCode,
      departureDate,
      departureTime: slot.dep,
      arrivalTime: addMinutesToTime(slot.dep, meta.durationMinutes),
      durationMinutes: meta.durationMinutes,
      aircraft: slot.aircraft,
      isDirect: true,
      routeType: meta.routeType,
      terminalOrigin:
        meta.routeType === 'INTERNATIONAL'
          ? originAirport?.terminals[1] || 'T2'
          : originCode === 'SGN'
            ? 'T3'
            : 'T1',
      terminalDestination:
        meta.routeType === 'INTERNATIONAL'
          ? destAirport?.terminals[1] || 'T2'
          : destinationCode === 'SGN'
            ? 'T3'
            : 'T1',
      fares,
    };
  });
}

export function getLowestDailyTotalPrice(
  originCode: string,
  destinationCode: string,
  dateISO: string
): number {
  const flights = generateFlightsForRoute(originCode, destinationCode, dateISO);
  if (flights.length === 0) return 0;
  let minTotal = Infinity;
  for (const fl of flights) {
    for (const f of fl.fares) {
      const total = f.basePriceVND + f.taxesAndFeesVND;
      if (total < minTotal) minTotal = total;
    }
  }
  return minTotal === Infinity ? 0 : minTotal;
}
