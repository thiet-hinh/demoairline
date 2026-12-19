import React, { useState } from 'react';
import { Users } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { VNA_ASSETS } from '../../config/dsmLayoutConfig';
import { LOTUS_PROGRAMS } from '../../constants/lotusPrograms';
import { ROUTES } from '../../constants/routes';
import { useBooking } from '../../contexts/BookingContext';
import { useDemoControl } from '../../contexts/DemoControlContext';
import { useLotuSociety } from '../../contexts/LotuSocietyContext';
import { getAirportByCode } from '../../mocks/airports';
import { getTotalPassengers } from '../../services/flightPricingEngine';
import { LotusProgramCode } from '../../types';
import { addDays, formatDateVN, getTodayISO } from '../../utils/dateUtils';
import { AirportPopover } from '../search/AirportPopover';
import { DualPriceCalendar } from '../search/DualPriceCalendar';
import { PassengerModal } from '../search/PassengerModal';

export type QuickBookingTarget =
  | { type: 'PROGRAM'; programCode: LotusProgramCode }
  | { type: 'SENIOR_60' };

interface ProgramQuickBookingBoxProps {
  target: QuickBookingTarget;
  statusMode?: 'VERIFIED' | 'PREVIEW';
  compact?: boolean;
}

export const ProgramQuickBookingBox: React.FC<ProgramQuickBookingBoxProps> = ({
  target,
  statusMode = 'VERIFIED',
  compact = false,
}) => {
  const navigate = useNavigate();
  const { draft, updateSearchCriteria } = useBooking();
  const { pushToast } = useDemoControl();
  const { getRegistrationForProgram } = useLotuSociety();

  const sc = draft.searchCriteria;
  const origin = getAirportByCode(sc.originCode);
  const dest = getAirportByCode(sc.destinationCode);

  const [airportPicker, setAirportPicker] = useState<'ORIGIN' | 'DESTINATION' | null>(null);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [passengerModalOpen, setPassengerModalOpen] = useState(false);
  const [showPromo, setShowPromo] = useState(false);

  const isProgram = target.type === 'PROGRAM';
  const program = isProgram ? LOTUS_PROGRAMS[target.programCode] : null;
  const reg = isProgram ? getRegistrationForProgram(target.programCode) : undefined;
  const isIndividual =
    isProgram &&
    (target.programCode === 'LOTUSTUDENTS' || target.programCode === 'LOTUSYOUTH');

  const totalPax = getTotalPassengers(sc.passengers);

  const statusText = (() => {
    if (!isProgram) {
      return 'Ưu đãi Người cao tuổi: Giảm 15% giá vé nội địa (Từ 60 tuổi)';
    }
    if (statusMode === 'VERIFIED' && reg?.status === 'VERIFIED') {
      return `Đã kích hoạt ${program?.name}${
        reg.expiresAt ? ` • Hiệu lực đến ${formatDateVN(reg.expiresAt)}` : ''
      }`;
    }
    return `Xem trước giá ưu đãi ${program?.name}`;
  })();

  const handleCopyInviteLink = () => {
    const shareUrl = `${window.location.origin}${ROUTES.REGISTER}`;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(shareUrl).catch(() => {});
    }
    pushToast({
      type: 'success',
      title: 'Đã sao chép đường dẫn mời bạn đi cùng',
      description: shareUrl,
    });
  };

  const handleSubmit = () => {
    if (target.type === 'PROGRAM') {
      updateSearchCriteria({
        useLotuSociety: true,
        selectedProgramCode: target.programCode,
        passengers: isIndividual
          ? { ADULT: 1, SENIOR: 0, CHILD: 0, INFANT: 0 }
          : sc.passengers,
      });
      navigate(ROUTES.BOOKING_FLIGHTS);
      return;
    }

    updateSearchCriteria({
      useLotuSociety: false,
      selectedProgramCode: null,
      passengers:
        sc.passengers.SENIOR > 0
          ? sc.passengers
          : { ADULT: 0, SENIOR: 1, CHILD: 0, INFANT: 0 },
    });
    navigate(ROUTES.BOOKING_AVAILABILITY);
  };

  const displayPaxText = isIndividual
    ? '01 Hành khách (Chính chủ)'
    : target.type === 'SENIOR_60' && sc.passengers.SENIOR === 0
      ? '01 Người cao tuổi (Từ 60 tuổi)'
      : `${String(totalPax).padStart(2, '0')} Hành khách`;

  return (
    <>
      <section
        className={`rounded-[16px] bg-white border border-[#b8d7e0] shadow-[0_6px_20px_rgba(0,104,133,0.08)] ${
          compact ? 'p-4 sm:p-5 space-y-4' : 'p-5 sm:p-6 space-y-5'
        }`}
      >
        {/* Header Row: Trip Type + Flat Status Label */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e6eff2] pb-3.5">
          <div className="flex items-center gap-2">
            {(
              [
                { key: 'ROUND_TRIP' as const, label: 'Khứ hồi' },
                { key: 'ONE_WAY' as const, label: 'Một chiều' },
              ]
            ).map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() =>
                  updateSearchCriteria({
                    tripType: t.key,
                    returnDate:
                      t.key === 'ROUND_TRIP'
                        ? sc.returnDate || addDays(sc.departureDate || getTodayISO(), 3)
                        : null,
                  })
                }
                className={`h-[36px] rounded-[24px] px-4 text-[13.5px] transition ${
                  sc.tripType === t.key
                    ? 'bg-[#cce1e7] text-[#006885] font-semibold'
                    : 'bg-[#f4f6f8] text-[#292929] font-medium hover:text-[#006885]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <span
            className={`text-[13px] font-semibold px-3 py-1 rounded-full ${
              statusMode === 'VERIFIED'
                ? 'bg-[#e6f4ea] text-[#14532d]'
                : 'bg-[#f2f7f9] text-[#005c76]'
            }`}
          >
            {statusText}
          </span>
        </div>

        {/* Route Row: Từ ⇄ Đến */}
        <div className="grid grid-cols-1 md:grid-cols-11 gap-4 items-center">
          <button
            type="button"
            onClick={() => setAirportPicker('ORIGIN')}
            className="md:col-span-5 text-left border-b border-[#dcdcdc] hover:border-[#006885] pb-2.5 transition"
          >
            <div className="flex items-center gap-1.5 text-[12px] text-[#656565] mb-1">
              <img
                src={VNA_ASSETS.PLANE_UP}
                alt=""
                referrerPolicy="no-referrer"
                className="h-4 w-4"
              />
              <span>Từ</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[28px] sm:text-[32px] font-semibold text-[#292929] leading-none">
                {origin?.code || sc.originCode}
              </span>
              <span className="rounded-full border border-[#005c76] bg-[#f2f7f9] px-2.5 py-0.5 text-[12px] text-[#005c76]">
                {origin ? `${origin.city}, ${origin.country}` : sc.originCode}
              </span>
            </div>
          </button>

          <div className="md:col-span-1 flex justify-center">
            <button
              type="button"
              onClick={() =>
                updateSearchCriteria({
                  originCode: sc.destinationCode,
                  destinationCode: sc.originCode,
                })
              }
              aria-label="Đảo chiều sân bay"
              className="h-9 w-9 rounded-full bg-[#f4f6f8] hover:bg-[#e6eff2] flex items-center justify-center transition"
            >
              <img
                src={VNA_ASSETS.TRANS_ARROW}
                alt=""
                referrerPolicy="no-referrer"
                className="h-4 w-4"
              />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setAirportPicker('DESTINATION')}
            className="md:col-span-5 text-left border-b border-[#dcdcdc] hover:border-[#006885] pb-2.5 transition"
          >
            <div className="flex items-center gap-1.5 text-[12px] text-[#656565] mb-1">
              <img
                src={VNA_ASSETS.PLANE_DOWN}
                alt=""
                referrerPolicy="no-referrer"
                className="h-4 w-4"
              />
              <span>Đến</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[28px] sm:text-[32px] font-semibold text-[#292929] leading-none">
                {dest?.code || sc.destinationCode}
              </span>
              <span className="rounded-full border border-[#005c76] bg-[#f2f7f9] px-2.5 py-0.5 text-[12px] text-[#005c76]">
                {dest ? `${dest.city}, ${dest.country}` : sc.destinationCode}
              </span>
            </div>
          </button>
        </div>

        {/* Dates & Passengers Row */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <button
            type="button"
            onClick={() => setCalendarOpen(true)}
            className="md:col-span-6 text-left border-b border-[#dcdcdc] hover:border-[#006885] pb-2.5 transition"
          >
            <div className="flex items-center gap-1.5 text-[12px] text-[#656565] mb-1">
              <img
                src={VNA_ASSETS.CALENDAR_ICON}
                alt=""
                referrerPolicy="no-referrer"
                className="h-4 w-4"
              />
              <span>{sc.tripType === 'ROUND_TRIP' ? 'Ngày đi - Ngày về' : 'Ngày đi'}</span>
            </div>
            <div className="text-[17px] font-semibold text-[#292929]">
              {formatDateVN(sc.departureDate || getTodayISO())}
              {sc.tripType === 'ROUND_TRIP'
                ? ` - ${formatDateVN(
                    sc.returnDate || addDays(sc.departureDate || getTodayISO(), 3)
                  )}`
                : ''}
            </div>
          </button>

          {isIndividual ? (
            <div className="md:col-span-6 border-b border-[#dcdcdc] pb-2.5">
              <div className="flex items-center justify-between gap-2 text-[12px] text-[#656565] mb-1">
                <span className="inline-flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5 text-[#006885]" />
                  <span>Hành khách</span>
                </span>
                <button
                  type="button"
                  onClick={handleCopyInviteLink}
                  className="text-[#006885] font-semibold underline hover:text-[#004c62]"
                >
                  Sao chép link mời bạn đi cùng
                </button>
              </div>
              <div className="text-[17px] font-semibold text-[#292929]">{displayPaxText}</div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setPassengerModalOpen(true)}
              className="md:col-span-6 text-left border-b border-[#dcdcdc] hover:border-[#006885] pb-2.5 transition"
            >
              <div className="flex items-center gap-1.5 text-[12px] text-[#656565] mb-1">
                <Users className="h-3.5 w-3.5 text-[#006885]" />
                <span>Hành khách</span>
              </div>
              <div className="text-[17px] font-semibold text-[#292929]">{displayPaxText}</div>
            </button>
          )}
        </div>

        {/* Footer Row: Note / Promo + Primary CTA */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
          <div className="text-[12.5px] text-[#555555] max-w-xl">
            {isProgram && statusMode === 'PREVIEW' && (
              <span>
                Chưa xác thực vẫn xem được giá tham chiếu — có thể bổ sung giấy tờ tại bước Hành khách
                {target.programCode !== 'LOTUSOCIATES'
                  ? ' (hoặc giữ chỗ 12–24 giờ nếu cần duyệt tay).'
                  : ' qua mã OTP email công ty.'}
              </span>
            )}
            {isProgram && statusMode === 'VERIFIED' && (
              <span>
                Hệ thống tự động áp dụng mức giá &amp; quyền lợi {program?.name} cho chuyến bay phù hợp.
              </span>
            )}
            {!isProgram && (
              <span>
                Áp dụng chuyến bay nội địa (làm thủ tục tại quầy sân bay kèm CCCD/VNeID).
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-4 ml-auto w-full sm:w-auto justify-end">
            {showPromo || sc.promoCode ? (
              <input
                type="text"
                value={sc.promoCode}
                onChange={(e) =>
                  updateSearchCriteria({ promoCode: e.target.value.toUpperCase() })
                }
                placeholder="Mã khuyến mại..."
                className="rounded-[8px] border border-[#bdbdbd] px-3 py-2 text-[13px] w-[150px] uppercase focus:border-[#006885] focus:outline-none"
              />
            ) : (
              <button
                type="button"
                onClick={() => setShowPromo(true)}
                className="text-[13.5px] font-semibold text-[#006885] hover:underline"
              >
                Mã khuyến mại
              </button>
            )}

            <button
              type="button"
              onClick={handleSubmit}
              className="w-full sm:w-auto h-[44px] px-6 rounded-[12px] bg-[#006885] hover:bg-[#005066] text-[14px] font-semibold text-white transition shrink-0"
            >
              Tìm chuyến bay ưu đãi
            </button>
          </div>
        </div>
      </section>

      {airportPicker && (
        <AirportPopover
          title={airportPicker === 'ORIGIN' ? 'Chọn Sân bay Đi' : 'Chọn Sân bay Đến'}
          selectedCode={airportPicker === 'ORIGIN' ? sc.originCode : sc.destinationCode}
          excludedCode={airportPicker === 'ORIGIN' ? sc.destinationCode : sc.originCode}
          onSelect={(code) =>
            updateSearchCriteria(
              airportPicker === 'ORIGIN' ? { originCode: code } : { destinationCode: code }
            )
          }
          onClose={() => setAirportPicker(null)}
        />
      )}

      {calendarOpen && (
        <DualPriceCalendar
          tripType={sc.tripType}
          originCode={sc.originCode}
          destinationCode={sc.destinationCode}
          departureDate={sc.departureDate || getTodayISO()}
          returnDate={sc.returnDate}
          onApply={(dep, ret) => updateSearchCriteria({ departureDate: dep, returnDate: ret })}
          onClose={() => setCalendarOpen(false)}
        />
      )}

      {passengerModalOpen && (
        <PassengerModal
          counts={
            target.type === 'SENIOR_60' && sc.passengers.SENIOR === 0
              ? { ADULT: 0, SENIOR: 1, CHILD: 0, INFANT: 0 }
              : sc.passengers
          }
          onApply={(passengers) => updateSearchCriteria({ passengers })}
          onClose={() => setPassengerModalOpen(false)}
        />
      )}
    </>
  );
};
