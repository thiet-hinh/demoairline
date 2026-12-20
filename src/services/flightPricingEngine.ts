import { LOTUS_PROGRAMS, SENIOR_POLICY } from '../constants/lotusPrograms';
import { PROMOTIONS } from '../mocks/promotions';
import {
  AppliedPrivilegeInfo,
  Fare,
  Flight,
  LotusProgramCode,
  LotusRegistration,
  PassengerCounts,
} from '../types';
import { findBlackoutPeriod } from '../utils/dateUtils';

export interface FareEvaluationInput {
  flight: Flight;
  fare: Fare;
  passengers: PassengerCounts;
  useLotuSociety: boolean;
  activeRegistration: LotusRegistration | null;
  promoCode: string;
  previewStudentWhenUnverified?: boolean;
  previewProgramCode?: LotusProgramCode | null;
}

export interface FareEvaluationResult {
  perPassengerAvgBaseVND: number;
  perPassengerTaxVND: number;
  originalTotalVND: number;
  finalTotalVND: number;
  discountTotalVND: number;
  appliedPrivilege: AppliedPrivilegeInfo;
  ineligibleReason: string | null;
  promoComparisonHint: string | null;
}

export function getTotalSeatPassengers(counts: PassengerCounts): number {
  return counts.ADULT + counts.SENIOR + counts.CHILD;
}

export function getTotalPassengers(counts: PassengerCounts): number {
  return counts.ADULT + counts.SENIOR + counts.CHILD + counts.INFANT;
}

export function evaluateFarePricing(input: FareEvaluationInput): FareEvaluationResult {
  const {
    flight,
    fare,
    passengers,
    useLotuSociety,
    activeRegistration,
    promoCode,
    previewStudentWhenUnverified = false,
    previewProgramCode = null,
  } = input;
  const seatCount = Math.max(1, getTotalSeatPassengers(passengers));
  const totalPaxCount = Math.max(1, getTotalPassengers(passengers));

  // Giá cơ bản theo nhóm khách (Trẻ em ~75%, Trẻ sơ sinh ~10% theo thông lệ hàng không, Người lớn/Cao tuổi 100%)
  const adultBase = fare.basePriceVND;
  const seniorBase = fare.basePriceVND;
  const childBase = Math.round((fare.basePriceVND * 0.75) / 1000) * 1000;
  const infantBase = Math.round((fare.basePriceVND * 0.1) / 1000) * 1000;

  const baseFareTotal =
    passengers.ADULT * adultBase +
    passengers.SENIOR * seniorBase +
    passengers.CHILD * childBase +
    passengers.INFANT * infantBase;

  const taxesTotal =
    (passengers.ADULT + passengers.SENIOR + passengers.CHILD) * fare.taxesAndFeesVND +
    passengers.INFANT * Math.round(fare.taxesAndFeesVND * 0.1);

  const originalTotalVND = baseFareTotal + taxesTotal;
  const blackout = findBlackoutPeriod(flight.departureDate);

  let discountTotalVND = 0;
  let ineligibleReason: string | null = null;
  let appliedPrivilege: AppliedPrivilegeInfo = {
    type: 'NONE',
    label: 'Giá vé tiêu chuẩn',
    discountPercentApplied: 0,
    discountAmountVND: 0,
    bonusBaggagePieces: 0,
    freeFirstChangeEligible: false,
    firstChangeUsed: false,
    isBlackoutPeriod: !!blackout,
  };

  // 1. Kiểm tra ưu đãi LotuSociety trước (hoặc xem trước giá theo nhóm đã chọn khi chưa xác thực)
  const isLotuSocietyAttempted = useLotuSociety && !!activeRegistration;
  const targetPreviewCode: LotusProgramCode | null =
    previewProgramCode || (previewStudentWhenUnverified ? 'LOTUSTUDENTS' : null);
  const isProgramPreviewMode =
    useLotuSociety &&
    !!targetPreviewCode &&
    (!activeRegistration ||
      activeRegistration.status !== 'VERIFIED' ||
      activeRegistration.programCode !== targetPreviewCode);

  if (isProgramPreviewMode && targetPreviewCode) {
    const prog = LOTUS_PROGRAMS[targetPreviewCode];
    const isIndividualProg =
      targetPreviewCode === 'LOTUSTUDENTS' || targetPreviewCode === 'LOTUSYOUTH';
    if (isIndividualProg && totalPaxCount > 1) {
      ineligibleReason = `${prog.name} chỉ áp dụng khi đặt vé cho 01 hành khách (chính hội viên).`;
    } else if (!isIndividualProg && seatCount > 9) {
      ineligibleReason = `${prog.name} áp dụng tối đa 09 hành khách trên mỗi mã đặt chỗ.`;
    } else if (!prog.eligibleFareFamilies.includes(fare.fareFamilyCode)) {
      ineligibleReason = `Hạng ${fare.fareFamilyName} không thuộc phạm vi giảm giá ${prog.name}.`;
    } else {
      const isJapanOrUS =
        flight.destinationCode === 'NRT' ||
        flight.originCode === 'NRT' ||
        flight.destinationCode === 'SYD';
      const bonusBaggagePieces =
        targetPreviewCode === 'LOTUSTUDENTS' && !isJapanOrUS
          ? prog.extraCheckedBaggagePieces
          : 0;

      if (blackout) {
        discountTotalVND = 0;
        ineligibleReason = `${blackout.label}: không giảm ${prog.discountPercent}% giá vé${
          targetPreviewCode === 'LOTUSTUDENTS'
            ? ' (vẫn giữ +01 kiện 23kg & miễn phí đổi vé lần 1).'
            : '.'
        }`;
        appliedPrivilege = {
          type: 'LOTUSOCIETY',
          programCode: targetPreviewCode,
          label: `${prog.name} — Giá ưu đãi dự kiến (Ngày cao điểm)`,
          discountPercentApplied: 0,
          discountAmountVND: 0,
          bonusBaggagePieces,
          freeFirstChangeEligible: prog.freeFirstChange,
          firstChangeUsed: false,
          isBlackoutPeriod: true,
        };
      } else {
        discountTotalVND = Math.round((baseFareTotal * (prog.discountPercent / 100)) / 1000) * 1000;
        appliedPrivilege = {
          type: 'LOTUSOCIETY',
          programCode: targetPreviewCode,
          label: `${prog.name} — Giá ưu đãi dự kiến (Xác thực ở bước tiếp theo)`,
          discountPercentApplied: prog.discountPercent,
          discountAmountVND: discountTotalVND,
          bonusBaggagePieces,
          freeFirstChangeEligible: prog.freeFirstChange,
          firstChangeUsed: false,
          isBlackoutPeriod: false,
        };
      }
    }
  } else if (isLotuSocietyAttempted && activeRegistration) {
    const progCode: LotusProgramCode = activeRegistration.programCode;
    const prog = LOTUS_PROGRAMS[progCode];

    if (activeRegistration.status !== 'VERIFIED') {
      ineligibleReason =
        activeRegistration.status === 'PENDING'
          ? `Hồ sơ ${prog.name} đang chờ xác minh, chưa thể áp dụng ưu đãi.`
          : `Hồ sơ ${prog.name} hiện không ở trạng thái Đã xác minh.`;
    } else if (
      (progCode === 'LOTUSTUDENTS' || progCode === 'LOTUSYOUTH') &&
      totalPaxCount > 1
    ) {
      ineligibleReason = `${prog.name} chỉ áp dụng khi đặt vé cho 01 hành khách (chính hội viên).`;
    } else if (
      progCode === 'LOTUSOCIATES' &&
      (seatCount > 9 ||
        (activeRegistration.quota.remainingTickets !== null &&
          seatCount > activeRegistration.quota.remainingTickets))
    ) {
      ineligibleReason = `Số vé vượt quá hạn mức còn lại của LotuSociates (${activeRegistration.quota.remainingTickets ?? 0} vé).`;
    } else if (!prog.eligibleFareFamilies.includes(fare.fareFamilyCode)) {
      ineligibleReason = `Hạng ${fare.fareFamilyName} không thuộc phạm vi giảm giá ${prog.name}.`;
    } else {
      // Đủ điều kiện hạng vé & số khách
      const isJapanOrUS =
        flight.destinationCode === 'NRT' ||
        flight.originCode === 'NRT' ||
        flight.destinationCode === 'SYD';
      const bonusBaggagePieces =
        progCode === 'LOTUSTUDENTS' && !isJapanOrUS ? prog.extraCheckedBaggagePieces : 0;

      if (blackout) {
        discountTotalVND = 0;
        ineligibleReason = `${blackout.label}: không giảm ${prog.discountPercent}% giá vé${
          progCode === 'LOTUSTUDENTS' ? ' (vẫn giữ +01 kiện 23kg & miễn phí đổi vé lần 1).' : '.'
        }`;
        appliedPrivilege = {
          type: 'LOTUSOCIETY',
          programCode: progCode,
          label: `${prog.name} (Ngày cao điểm - Giữ quyền lợi bổ sung)`,
          discountPercentApplied: 0,
          discountAmountVND: 0,
          bonusBaggagePieces,
          freeFirstChangeEligible: prog.freeFirstChange,
          firstChangeUsed: false,
          isBlackoutPeriod: true,
        };
      } else {
        discountTotalVND = Math.round((baseFareTotal * (prog.discountPercent / 100)) / 1000) * 1000;
        appliedPrivilege = {
          type: 'LOTUSOCIETY',
          programCode: progCode,
          label: `${prog.name} (-${prog.discountPercent}%${
            bonusBaggagePieces > 0 ? ' + 1 kiện 23kg' : ''
          }${prog.freeFirstChange ? ' + Đổi lần 1 miễn phí' : ''})`,
          discountPercentApplied: prog.discountPercent,
          discountAmountVND: discountTotalVND,
          bonusBaggagePieces,
          freeFirstChangeEligible: prog.freeFirstChange,
          firstChangeUsed: false,
          isBlackoutPeriod: false,
        };
      }
    }
  }

  // 2. Nếu chưa áp dụng giảm giá LotuSociety & có hành khách Người cao tuổi (60+)
  if (appliedPrivilege.type === 'NONE' && passengers.SENIOR > 0) {
    if (flight.routeType !== 'DOMESTIC') {
      ineligibleReason =
        ineligibleReason ||
        'Ưu đãi Người cao tuổi (-15%) chỉ áp dụng cho hành trình NỘI ĐỊA Việt Nam.';
    } else if (
      fare.bookingClassRBD === SENIOR_POLICY.excludedBookingClassRBD ||
      !(SENIOR_POLICY.eligibleFareFamilies as readonly string[]).includes(fare.fareFamilyCode)
    ) {
      ineligibleReason =
        ineligibleReason ||
        `Hạng ${fare.fareFamilyName} (${fare.bookingClassRBD}) không áp dụng giảm 15% Người cao tuổi.`;
    } else {
      const seniorDiscount =
        Math.round((passengers.SENIOR * seniorBase * (SENIOR_POLICY.discountPercent / 100)) / 1000) *
        1000;
      discountTotalVND = seniorDiscount;
      appliedPrivilege = {
        type: 'SENIOR_60',
        programCode: 'SENIOR_60',
        label: `Ưu đãi Người cao tuổi 60+ (-15% cho ${passengers.SENIOR} khách)`,
        discountPercentApplied: SENIOR_POLICY.discountPercent,
        discountAmountVND: seniorDiscount,
        bonusBaggagePieces: 0,
        freeFirstChangeEligible: false,
        firstChangeUsed: false,
        isBlackoutPeriod: !!blackout,
      };
    }
  }

  // 3. Mã khuyến mại Web (không áp dụng đồng thời với LotuSociety / Senior)
  let promoComparisonHint: string | null = null;
  const cleanPromo = promoCode.trim().toUpperCase();
  if (cleanPromo) {
    const promo = PROMOTIONS.find((p) => p.code === cleanPromo);
    if (promo) {
      const promoDiscount = Math.round((baseFareTotal * (promo.discountValue / 100)) / 1000) * 1000;
      if (appliedPrivilege.type !== 'NONE' && appliedPrivilege.discountAmountVND > 0) {
        promoComparisonHint = `Mã ${promo.code} (-${promo.discountValue}%) không cộng dồn cùng ${appliedPrivilege.programCode}. Hệ thống giữ mức ưu đãi có lợi hơn cho bạn.`;
      } else if (
        fare.fareFamilyCode !== 'ECONOMY_SUPER_LITE' &&
        fare.fareFamilyCode !== 'BUSINESS_FLEX'
      ) {
        discountTotalVND = promoDiscount;
        appliedPrivilege = {
          type: 'PROMO_CODE',
          promoCode: promo.code,
          label: `Mã ưu đãi ${promo.code} (-${promo.discountValue}%)`,
          discountPercentApplied: promo.discountValue,
          discountAmountVND: promoDiscount,
          bonusBaggagePieces: 0,
          freeFirstChangeEligible: false,
          firstChangeUsed: false,
          isBlackoutPeriod: !!blackout,
        };
      }
    }
  }

  return {
    perPassengerAvgBaseVND: Math.round(baseFareTotal / seatCount),
    perPassengerTaxVND: fare.taxesAndFeesVND,
    originalTotalVND,
    finalTotalVND: Math.max(0, originalTotalVND - discountTotalVND),
    discountTotalVND,
    appliedPrivilege,
    ineligibleReason,
    promoComparisonHint,
  };
}
