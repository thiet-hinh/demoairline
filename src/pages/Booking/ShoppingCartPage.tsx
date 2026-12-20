import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Plane } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { VNA_ASSETS } from '../../config/dsmLayoutConfig';
import { LOTUS_PROGRAMS } from '../../constants/lotusPrograms';
import { ROUTES } from '../../constants/routes';
import { useAuth } from '../../contexts/AuthContext';
import { useBooking } from '../../contexts/BookingContext';
import { useDemoControl } from '../../contexts/DemoControlContext';
import { useLotuSociety } from '../../contexts/LotuSocietyContext';
import { BookingLayout } from '../../layouts/BookingLayout';
import { getAirportByCode } from '../../mocks/airports';
import { getTotalPassengers } from '../../services/flightPricingEngine';
import { Fare, Flight } from '../../types';
import { formatDateVN } from '../../utils/dateUtils';
import { formatDurationVN } from '../../utils/formatters';

function formatPriceNumber(amount: number): string {
  return Math.round(amount).toLocaleString('vi-VN');
}

const FlightSegmentCard: React.FC<{
  label: string;
  flight: Flight;
  fare: Fare;
}> = ({ label, flight, fare }) => {
  const origin = getAirportByCode(flight.originCode);
  const dest = getAirportByCode(flight.destinationCode);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-[14px] font-bold text-[#005f6e]">
          {label} • {formatDateVN(flight.departureDate)}
        </div>
        <span className="rounded-full bg-[#e6eff2] text-[#005f6e] px-3 py-0.5 text-[12px] font-semibold">
          {fare.fareFamilyName} ({fare.bookingClassRBD})
        </span>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-6 flex-1">
          <div>
            <div className="text-[22px] font-bold text-[#292929]">{flight.departureTime}</div>
            <div className="text-[13px] font-bold text-[#005f6e]">{flight.originCode}</div>
            <div className="text-[11.5px] text-[#555555]">
              {origin?.city} • Nhà ga {flight.terminalOrigin.replace('T', '')}
            </div>
          </div>

          <div className="flex-1 max-w-[200px] text-center space-y-1">
            <div className="text-[11px] font-semibold text-[#005f6e]">Bay thẳng</div>
            <div className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full border-2 border-[#005f6e]" />
              <div className="flex-1 border-t border-dashed border-[#005f6e]" />
              <Plane className="h-3.5 w-3.5 text-[#005f6e]" />
            </div>
            <div className="text-[11px] text-[#666666]">
              {formatDurationVN(flight.durationMinutes)}
            </div>
          </div>

          <div className="text-right">
            <div className="text-[22px] font-bold text-[#292929]">{flight.arrivalTime}</div>
            <div className="text-[13px] font-bold text-[#005f6e]">{flight.destinationCode}</div>
            <div className="text-[11.5px] text-[#555555]">
              {dest?.city} • Nhà ga {flight.terminalDestination.replace('T', '')}
            </div>
          </div>
        </div>

        <div className="sm:border-l sm:border-slate-200 sm:pl-5 text-[12px] text-[#555555] space-y-1">
          <div className="flex items-center gap-2">
            <img
              src={VNA_ASSETS.AIRLINE_VN_LOTUS}
              alt="VN"
              referrerPolicy="no-referrer"
              className="h-4 w-auto"
            />
            <strong className="text-[#292929]">{flight.flightNumber}</strong>
          </div>
          <div>{flight.operatingCarrier}</div>
          <div>{flight.aircraft}</div>
        </div>
      </div>
    </div>
  );
};

export const ShoppingCartPage: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { draft, computeDraftTotals, updateSearchCriteria } = useBooking();
  const { dsmLayout } = useDemoControl();
  const { getPrimaryActiveRegistration, getRegistrationForProgram } = useLotuSociety();

  const [showPriceDetail, setShowPriceDetail] = useState(false);

  const sc = draft.searchCriteria;
  const totals = computeDraftTotals();
  const totalPax = getTotalPassengers(sc.passengers);
  const activeReg = getPrimaryActiveRegistration();
  const targetProgCode = sc.selectedProgramCode || activeReg?.programCode || 'LOTUSTUDENTS';
  const targetProg = LOTUS_PROGRAMS[targetProgCode];
  const targetReg = getRegistrationForProgram(targetProgCode);
  const isIndividualProg =
    targetProgCode === 'LOTUSTUDENTS' || targetProgCode === 'LOTUSYOUTH';
  const isOverSinglePax = sc.useLotuSociety && isIndividualProg && totalPax > 1;
  const isTargetVerified = targetReg?.status === 'VERIFIED';
  const isV2PreviewUnverified =
    dsmLayout.placements.enableUnifiedDualPrice &&
    sc.useLotuSociety &&
    !isTargetVerified &&
    !isOverSinglePax;
  const isV1Unverified =
    dsmLayout.activePreset !== 'VNA_CURRENT' &&
    !dsmLayout.placements.enableUnifiedDualPrice &&
    sc.useLotuSociety &&
    !isTargetVerified &&
    !isOverSinglePax;

  if (!draft.outboundFlight || !draft.outboundFare) return null;

  return (
    <BookingLayout currentStep={1} title="Lựa chọn của Quý khách">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[22px] font-bold text-[#005f6e]">Các chuyến bay</h2>
          <button
            type="button"
            onClick={() =>
              navigate(sc.useLotuSociety ? ROUTES.BOOKING_FLIGHTS : ROUTES.BOOKING_AVAILABILITY)
            }
            className="text-[13px] font-semibold text-[#005f6e] underline hover:text-[#003e47]"
          >
            Chọn lại chuyến bay
          </button>
        </div>

        {/* Selected Flights Summary Card */}
        <section className="rounded-[15px] bg-white border border-[#dbe6ea] shadow-[0_4px_16px_rgba(0,0,0,0.06)] p-6 space-y-6">
          <FlightSegmentCard
            label="Chuyến đi"
            flight={draft.outboundFlight}
            fare={draft.outboundFare}
          />

          {sc.tripType === 'ROUND_TRIP' && draft.inboundFlight && draft.inboundFare && (
            <div className="border-t border-slate-200 pt-6">
              <FlightSegmentCard
                label="Chuyến về"
                flight={draft.inboundFlight}
                fare={draft.inboundFare}
              />
            </div>
          )}

          {isOverSinglePax && (
            <div className="rounded-[10px] bg-[#fdf8e6] border border-[#ecd590] px-4 py-3 text-[13px] text-[#4a3b14] flex flex-wrap items-center justify-between gap-3">
              <span>
                Ưu đãi <strong>{targetProg.name}</strong> chỉ áp dụng cho <strong>01 hành khách chính chủ</strong>. Đặt chỗ {totalPax} khách hiện đang tính theo giá phổ thông.
              </span>
              <button
                type="button"
                onClick={() => {
                  updateSearchCriteria({
                    passengers: { ADULT: 1, SENIOR: 0, CHILD: 0, INFANT: 0 },
                  });
                  navigate(ROUTES.BOOKING_FLIGHTS);
                }}
                className="shrink-0 rounded-lg bg-[#006885] hover:bg-[#005066] text-white px-3.5 py-1.5 text-xs font-bold"
              >
                Đặt về 01 hành khách
              </button>
            </div>
          )}

          {isV1Unverified && (
            <div className="rounded-[10px] bg-[#f8fbfc] border border-[#b8d7e0] px-4 py-3 text-[13px] text-[#003240]">
              Tài khoản chưa hoàn tất xác thực <strong>{targetProg.name}</strong> nên chuyến bay này đang tính theo giá phổ thông. Quý khách có thể quay lại chọn chuyến để xác thực tại chỗ hoặc tiếp tục đặt vé.
            </div>
          )}

          {isV2PreviewUnverified && (() => {
            const isStudent = targetProg.code === 'LOTUSTUDENTS';
            const isCorp = targetProg.code === 'LOTUSOCIATES';
            return (
              <div className="rounded-[10px] bg-[#f8fbfc] border border-[#b8d7e0] px-4 py-3 text-[13px] text-[#003240] space-y-0.5">
                <div className="font-bold">
                  Đang xem trước mức giá ưu đãi dự kiến {targetProg.name}
                  {totals.discountTotalVND > 0 && (
                    <> (tiết kiệm {totals.discountTotalVND.toLocaleString('vi-VN')} VND{isStudent && totals.bonusBaggagePieces > 0 ? ' + tặng 01 kiện 23kg' : ''})</>
                  )}
                </div>
                <p className="text-[12px] text-[#334155]">
                  {!currentUser ? (
                    <>
                      Quý khách có thể <strong>kích hoạt nhanh thẻ Bông Sen Vàng ngay từ thông tin hành khách</strong> ở bước tiếp theo và hoàn tất xác thực{' '}
                      {isCorp ? 'OTP email công ty' : `giấy tờ ${targetProg.name}`} tại cùng màn hình.
                    </>
                  ) : isCorp ? (
                    <>
                      Quý khách sẽ xác thực mã OTP email công ty ngay tại thẻ{' '}
                      <strong>Hành khách #1</strong> ở bước tiếp theo để áp dụng mức giá ưu đãi.
                    </>
                  ) : (
                    <>
                      Quý khách sẽ tải giấy tờ xác thực {targetProg.name} ngay tại thẻ{' '}
                      <strong>Hành khách #1</strong> ở bước tiếp theo — trong thời gian xác minh hồ sơ, Quý khách vẫn có thể tạo mã giữ chỗ 12–24 giờ.
                    </>
                  )}
                </p>
              </div>
            );
          })()}

          {totals.outboundEval && totals.outboundEval.appliedPrivilege.type !== 'NONE' && (
            <div className="rounded-[10px] bg-[#f2f7f9] border border-[#b8d7e0] px-4 py-3 text-[13px] text-[#003240] flex flex-wrap items-center justify-between gap-2">
              <span>
                Đang áp dụng: <strong>{totals.outboundEval.appliedPrivilege.label}</strong>
              </span>
              {totals.bonusBaggagePieces > 0 && (
                <span className="font-bold text-emerald-700">
                  + Tặng {totals.bonusBaggagePieces} kiện hành lý ký gửi (23kg) miễn phí
                </span>
              )}
            </div>
          )}
        </section>

        {/* Bottom Summary & Proceed to Passenger Details (1:1 shopping_cart) */}
        <section className="rounded-[15px] bg-white border border-[#dbe6ea] p-6 space-y-5">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
            <div className="space-y-2 text-[12.5px] text-[#555555]">
              <button
                type="button"
                onClick={() => setShowPriceDetail((v) => !v)}
                className="inline-flex items-center gap-1 text-[#005f6e] font-bold underline"
              >
                <span>{showPriceDetail ? 'Ẩn chi tiết giá' : 'Xem chi tiết giá'}</span>
                {showPriceDetail ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </button>
              <div className="flex flex-wrap items-center gap-4 text-[12px] text-[#005f6e] underline">
                <button type="button" onClick={() => navigate(ROUTES.LOTUSOCIETY_HUB)}>
                  Chính sách hành lý
                </button>
                <span className="text-slate-300">|</span>
                <button type="button" onClick={() => navigate(ROUTES.LOTUSOCIETY_HUB)}>
                  Chính sách hàng hóa nguy hiểm
                </button>
              </div>
            </div>

            <div className="text-left md:text-right space-y-2">
              <div className="text-[15px] text-[#292929]">
                Tổng số tiền:{' '}
                <strong className="text-[26px] font-extrabold text-[#005f6e] ml-1.5">
                  {formatPriceNumber(totals.grandTotalVND)} VND
                </strong>
              </div>
              <p className="text-[12px] text-[#555555]">
                Tổng giá cho {totalPax} hành khách (đã bao gồm thuế, phí và chiết khấu ưu đãi).
              </p>
            </div>
          </div>

          {showPriceDetail && (
            <div className="rounded-[10px] bg-[#f8fbfc] border border-[#dbe6ea] p-4 space-y-2 text-[13px]">
              <div className="flex justify-between">
                <span className="text-[#555555]">Giá vé cơ bản ({totalPax} khách):</span>
                <strong className="text-[#292929]">
                  {formatPriceNumber(totals.baseFareTotalVND)} VND
                </strong>
              </div>
              {totals.discountTotalVND > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Chiết khấu ưu đãi:</span>
                  <strong>−{formatPriceNumber(totals.discountTotalVND)} VND</strong>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-[#555555]">Thuế, phí &amp; phụ thu:</span>
                <strong className="text-[#292929]">
                  {formatPriceNumber(totals.taxesAndFeesTotalVND)} VND
                </strong>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 font-bold text-[#005f6e]">
                <span>Tổng thanh toán:</span>
                <span>{formatPriceNumber(totals.grandTotalVND)} VND</span>
              </div>
            </div>
          )}

          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={() => navigate(ROUTES.BOOKING_PASSENGERS)}
              className="rounded-[8px] border-2 border-[#005f6e] bg-white hover:bg-[#005f6e] text-[#005f6e] hover:text-white font-bold text-[14px] px-8 py-3.5 transition uppercase tracking-wide"
            >
              ĐIỀN THÔNG TIN CHI TIẾT VỀ KHÁCH HÀNG
            </button>
          </div>
        </section>
      </div>
    </BookingLayout>
  );
};
