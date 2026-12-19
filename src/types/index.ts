export type AccountTier = 'REGISTER' | 'SILVER' | 'TITANIUM' | 'GOLD' | 'PLATINUM';

export type LotusProgramCode = 'LOTUSTUDENTS' | 'LOTUSYOUTH' | 'LOTUSOCIATES';

export type VerificationStatus =
  | 'NOT_ENROLLED'
  | 'PENDING'
  | 'UPLOAD_UNKNOWN'
  | 'VERIFIED'
  | 'REJECTED'
  | 'EXPIRED';

export type CabinClass = 'ECONOMY' | 'PREMIUM_ECONOMY' | 'BUSINESS';

export type FareFamilyCode =
  | 'ECONOMY_SUPER_LITE'
  | 'ECONOMY_LITE'
  | 'ECONOMY_LITE_E'
  | 'ECONOMY_CLASSIC'
  | 'ECONOMY_FLEX'
  | 'PREMIUM_ECONOMY_CLASSIC'
  | 'BUSINESS_FLEX';

export type PassengerType = 'ADULT' | 'SENIOR' | 'CHILD' | 'INFANT';

export type TripType = 'ROUND_TRIP' | 'ONE_WAY';

export type UXMode = 'ENHANCED' | 'ORIGINAL';

export type SidebarPlacementMode = 'HIDDEN_L3' | 'LOTUSMILES_SUBMENU' | 'BELOW_LOTUSMILES';

export type PaymentMethod = 'BANK_QR_SIMULATED' | 'DEMO_CARD' | 'DIRECT_EWALLET_PROMO';
export type PaymentStatus = 'PENDING' | 'SUCCESS' | 'FAILED' | 'CANCELLED';

export interface User {
  id: string;
  title: 'MR' | 'MRS' | 'MS';
  lastName: string;
  firstName: string;
  fullNameDisplay: string;
  dateOfBirth: string; // YYYY-MM-DD
  email: string;
  phoneCountryCode: string;
  phoneNumber: string;
  nationality: string;
  identityNumber: string;
  passwordDemo: string;
  personaLabel: string;
  personaDescription: string;
  personaGroup?: 'REGULAR_TEST' | 'PROGRAM_TEST';
}

export interface Account {
  id: string;
  userId: string;
  cardNumber: string;
  tier: AccountTier;
  bonusMiles: number;
  qualifyingMiles: number;
  qualifyingSegments: number;
  joinedAt: string;
  status: 'ACTIVE' | 'SUSPENDED';
}

export interface Airport {
  code: string;
  name: string;
  city: string;
  country: string;
  countryCode: string;
  region: 'DOMESTIC_VN' | 'ASIA' | 'OCEANIA';
  terminals: string[];
}

export interface Fare {
  id: string;
  cabinClass: CabinClass;
  fareFamilyCode: FareFamilyCode;
  fareFamilyName: string;
  bookingClassRBD: string;
  basePriceVND: number;
  taxesAndFeesVND: number;
  seatsAvailable: number;
  handBaggageKg: number;
  checkedBaggagePieces: number;
  checkedBaggageWeightKg: number;
  changeFeeVND: number;
  refundable: boolean;
  refundFeeVND: number;
  milesAccrualRate: number;
  description: string;
}

export interface Flight {
  id: string;
  flightNumber: string;
  operatingCarrier: 'Vietnam Airlines' | 'Pacific Airlines' | 'Vasco';
  originCode: string;
  destinationCode: string;
  departureDate: string; // YYYY-MM-DD
  departureTime: string; // HH:mm
  arrivalTime: string; // HH:mm
  durationMinutes: number;
  aircraft: string;
  isDirect: boolean;
  routeType: 'DOMESTIC' | 'INTERNATIONAL';
  terminalOrigin: string;
  terminalDestination: string;
  fares: Fare[];
}

export interface LotusProgram {
  code: LotusProgramCode;
  slug: string;
  name: string;
  tagline: string;
  shortDescription: string;
  minAge: number | null;
  maxAge: number | null;
  requiresLotusmiles: boolean;
  verificationMethod: 'DOCUMENT_OCR' | 'CORPORATE_OTP';
  acceptedDocuments: { code: string; label: string }[];
  discountPercent: number;
  extraCheckedBaggagePieces: number;
  freeFirstChange: boolean;
  annualTicketQuota: number | null;
  maxPassengersPerBooking: number;
  validMaxMonths: number;
  eligibleFareFamilies: FareFamilyCode[];
  highlights: string[];
  faq: { q: string; a: string }[];
}

export interface CorporateOrganization {
  id: string;
  code: string;
  name: string;
  emailDomain: string;
  industry: string;
  activeUntil: string;
}

export interface LotusRegistration {
  id: string;
  accountId: string;
  programCode: LotusProgramCode;
  status: VerificationStatus;
  verificationMode: 'DOCUMENT_OCR' | 'CORPORATE_OTP';
  documentInfo?: {
    documentType: string;
    frontFileName: string;
    backFileName?: string;
    fileSizeKB: number;
    institutionName?: string;
    documentExpiryDate?: string;
    referralSourceCode?: string;
  };
  corporateInfo?: {
    organizationId: string;
    organizationName: string;
    corporateEmail: string;
    otpVerifiedAt?: string;
  };
  quota: {
    unlimited: boolean;
    maxAnnualTickets: number | null;
    usedTickets: number;
    remainingTickets: number | null;
  };
  submittedAt: string;
  verifiedAt: string | null;
  expiresAt: string | null;
  nearRenewAlertAt: string | null;
  rejectionReason: string | null;
}

export interface BlackoutPeriod {
  id: string;
  label: string;
  from: string; // YYYY-MM-DD
  to: string; // YYYY-MM-DD
}

export interface Promotion {
  id: string;
  code: string;
  title: string;
  discountType: 'PERCENT';
  discountValue: number;
  combinableWithLotuSociety: boolean;
  validFrom: string;
  validTo: string;
  description: string;
}

export interface PassengerCounts {
  ADULT: number;
  SENIOR: number;
  CHILD: number;
  INFANT: number;
}

export interface SearchCriteria {
  tripType: TripType;
  originCode: string;
  destinationCode: string;
  departureDate: string; // YYYY-MM-DD
  returnDate: string | null; // YYYY-MM-DD
  passengers: PassengerCounts;
  cabinClass: CabinClass;
  promoCode: string;
  useLotuSociety: boolean;
  selectedProgramCode: LotusProgramCode | null;
  flexibleDates: boolean;
}

export interface PassengerInput {
  id: string;
  passengerType: PassengerType;
  title: 'MR' | 'MRS' | 'MS' | 'BOY' | 'GIRL';
  lastName: string;
  firstName: string;
  dateOfBirth: string;
  lotusmilesCard: string;
  isLockedToMember?: boolean;
}

export interface PassengerAncillary {
  passengerId: string;
  extraBaggageOutboundKg: number; // 0 | 10 | 23
  extraBaggageInboundKg: number;
  outboundSeat: string | null;
  inboundSeat: string | null;
}

export interface ContactInfo {
  email: string;
  phoneCountryCode: string;
  phoneNumber: string;
  vatInvoiceRequested: boolean;
  vatCompanyName?: string;
  vatTaxCode?: string;
  vatAddress?: string;
}

export interface BookingDraft {
  searchCriteria: SearchCriteria;
  outboundFlight: Flight | null;
  outboundFare: Fare | null;
  inboundFlight: Flight | null;
  inboundFare: Fare | null;
  passengers: PassengerInput[];
  contactInfo: ContactInfo;
  ancillaries: PassengerAncillary[];
  updatedAt: string;
}

export interface PassengerBookingRecord extends PassengerInput {
  eTicketNumber: string;
  checkedBaggageTotalPieces: number;
  selectedSeatOutbound: string | null;
  selectedSeatInbound: string | null;
  requiresCounterCheckIn: boolean;
}

export interface Payment {
  id: string;
  bookingId: string;
  method: PaymentMethod;
  amountVND: number;
  currency: 'VND';
  status: PaymentStatus;
  transactionRef: string;
  processedAt: string;
  failureReason: string | null;
}

export interface AppliedPrivilegeInfo {
  type: 'LOTUSOCIETY' | 'SENIOR_60' | 'PROMO_CODE' | 'NONE';
  programCode?: LotusProgramCode | 'SENIOR_60';
  promoCode?: string;
  label: string;
  discountPercentApplied: number;
  discountAmountVND: number;
  bonusBaggagePieces: number;
  freeFirstChangeEligible: boolean;
  firstChangeUsed: boolean;
  isBlackoutPeriod: boolean;
}

export interface Booking {
  id: string;
  pnrCode: string;
  accountId: string | null;
  tripType: TripType;
  outboundFlight: Flight;
  outboundFare: Fare;
  inboundFlight: Flight | null;
  inboundFare: Fare | null;
  appliedPrivilege: AppliedPrivilegeInfo;
  pricing: {
    baseFareTotalVND: number;
    discountTotalVND: number;
    taxesAndFeesTotalVND: number;
    ancillariesTotalVND: number;
    grandTotalVND: number;
  };
  passengers: PassengerBookingRecord[];
  contactInfo: ContactInfo;
  payment: Payment;
  status:
    | 'CONFIRMED'
    | 'HOLD_PENDING_VERIFY'
    | 'HOLD_READY_TO_PAY'
    | 'HOLD_REJECTED'
    | 'CHANGED'
    | 'CANCELLED';
  holdExpiresAt?: string | null;
  isPriorityHoldQueue?: boolean;
  holdRejectionReason?: string | null;
  holdResubmitCount?: number;
  milesEarned: number;
  createdAt: string;
  changeHistory?: {
    changedAt: string;
    oldDate: string;
    newDate: string;
    changeFeeVND: number;
    fareDifferenceVND: number;
    usedFreeFirstChange: boolean;
  }[];
}
