import { Fare } from '../types';

export interface FareTemplate {
  code: Fare['fareFamilyCode'];
  cabinClass: Fare['cabinClass'];
  fareFamilyName: string;
  bookingClassRBD: string;
  priceMultiplier: number;
  handBaggageKg: number;
  checkedBaggagePieces: number;
  checkedBaggageWeightKg: number;
  changeFeeVND: number;
  refundable: boolean;
  refundFeeVND: number;
  milesAccrualRate: number;
  description: string;
}

export const FARE_TEMPLATES: FareTemplate[] = [
  {
    code: 'ECONOMY_SUPER_LITE',
    cabinClass: 'ECONOMY',
    fareFamilyName: 'Phổ thông Siêu tiết kiệm',
    bookingClassRBD: 'P',
    priceMultiplier: 0.78,
    handBaggageKg: 10,
    checkedBaggagePieces: 0,
    checkedBaggageWeightKg: 0,
    changeFeeVND: -1, // -1 = Không được phép đổi
    refundable: false,
    refundFeeVND: -1,
    milesAccrualRate: 0.1,
    description: 'Giá tối ưu nhất, không bao gồm hành lý ký gửi, không hoàn/đổi vé.',
  },
  {
    code: 'ECONOMY_LITE_E',
    cabinClass: 'ECONOMY',
    fareFamilyName: 'Phổ thông Tiết kiệm (Hạng E)',
    bookingClassRBD: 'E',
    priceMultiplier: 0.9,
    handBaggageKg: 12,
    checkedBaggagePieces: 1,
    checkedBaggageWeightKg: 23,
    changeFeeVND: 500000,
    refundable: false,
    refundFeeVND: -1,
    milesAccrualRate: 0.5,
    description: 'Hạng E tiết kiệm, có 01 kiện 23kg ký gửi. Không áp dụng giảm giá Người cao tuổi.',
  },
  {
    code: 'ECONOMY_LITE',
    cabinClass: 'ECONOMY',
    fareFamilyName: 'Phổ thông Tiết kiệm',
    bookingClassRBD: 'Q',
    priceMultiplier: 1.0,
    handBaggageKg: 12,
    checkedBaggagePieces: 1,
    checkedBaggageWeightKg: 23,
    changeFeeVND: 360000,
    refundable: true,
    refundFeeVND: 500000,
    milesAccrualRate: 0.6,
    description: 'Đã gồm 01 kiện 23kg ký gửi & 12kg xách tay. Áp dụng đầy đủ các ưu đãi LotuSociety.',
  },
  {
    code: 'ECONOMY_CLASSIC',
    cabinClass: 'ECONOMY',
    fareFamilyName: 'Phổ thông Tiêu chuẩn',
    bookingClassRBD: 'S',
    priceMultiplier: 1.24,
    handBaggageKg: 12,
    checkedBaggagePieces: 1,
    checkedBaggageWeightKg: 23,
    changeFeeVND: 300000,
    refundable: true,
    refundFeeVND: 360000,
    milesAccrualRate: 0.85,
    description: 'Lựa chọn cân bằng giữa chi phí, chọn chỗ tiêu chuẩn và linh hoạt đổi/hoàn vé.',
  },
  {
    code: 'ECONOMY_FLEX',
    cabinClass: 'ECONOMY',
    fareFamilyName: 'Phổ thông Linh hoạt',
    bookingClassRBD: 'M',
    priceMultiplier: 1.62,
    handBaggageKg: 12,
    checkedBaggagePieces: 1,
    checkedBaggageWeightKg: 23,
    changeFeeVND: 0,
    refundable: true,
    refundFeeVND: 0,
    milesAccrualRate: 1.1,
    description: 'Miễn phí đổi vé & hoàn vé, ưu tiên quầy thủ tục & chọn chỗ hàng đầu khoang Phổ thông.',
  },
  {
    code: 'PREMIUM_ECONOMY_CLASSIC',
    cabinClass: 'PREMIUM_ECONOMY',
    fareFamilyName: 'Phổ thông Đặc biệt Tiêu chuẩn',
    bookingClassRBD: 'U',
    priceMultiplier: 2.05,
    handBaggageKg: 18,
    checkedBaggagePieces: 2,
    checkedBaggageWeightKg: 23,
    changeFeeVND: 300000,
    refundable: true,
    refundFeeVND: 360000,
    milesAccrualRate: 1.3,
    description: 'Ghế ngả rộng rãi, 02 kiện 23kg ký gửi, quầy thủ tục ưu tiên SkyPriority.',
  },
  {
    code: 'BUSINESS_FLEX',
    cabinClass: 'BUSINESS',
    fareFamilyName: 'Thương gia Linh hoạt',
    bookingClassRBD: 'C',
    priceMultiplier: 3.1,
    handBaggageKg: 18,
    checkedBaggagePieces: 2,
    checkedBaggageWeightKg: 32,
    changeFeeVND: 0,
    refundable: true,
    refundFeeVND: 0,
    milesAccrualRate: 2.0,
    description: 'Trải nghiệm khoang Thương gia đẳng cấp, Phòng khách Bông Sen và 02 kiện 32kg.',
  },
];
