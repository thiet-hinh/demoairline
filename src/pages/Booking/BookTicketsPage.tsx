import React, { useState } from 'react';
import { ArrowLeftRight, ChevronDown, Users, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { VNA_ASSETS } from '../../config/dsmLayoutConfig';
import { LOTUS_PROGRAMS } from '../../constants/lotusPrograms';
import { ROUTES } from '../../constants/routes';
import { useAuth } from '../../contexts/AuthContext';
import { useBooking } from '../../contexts/BookingContext';
import { useDemoControl } from '../../contexts/DemoControlContext';
import { useLotuSociety } from '../../contexts/LotuSocietyContext';
import { MainLayout } from '../../layouts/MainLayout';
import { TopUtilityOverlay } from '../../components/layout/TopUtilityOverlay';
import { AirportPopover } from '../../components/search/AirportPopover';
import { DualPriceCalendar } from '../../components/search/DualPriceCalendar';
import { PassengerModal } from '../../components/search/PassengerModal';
import { getAirportByCode } from '../../mocks/airports';
import { getTotalPassengers } from '../../services/flightPricingEngine';
import { addDays, formatDateVN, getTodayISO } from '../../utils/dateUtils';

const LEARN_MORE_CARDS = [
  {
    title: 'Hướng dẫn đặt vé máy bay online',
    desc: 'Xem chi tiết hướng dẫn mua vé máy bay trên website và app Vietnam Airlines.',
    img: VNA_ASSETS.BOOK_GUIDE_ONLINE,
    details: [
      'Bước 1: Chọn hành trình (Khứ hồi / Một chiều / Nhiều chặng), điểm đi, điểm đến, ngày bay và số lượng hành khách.',
      'Bước 2: So sánh biểu đồ giá các ngày lân cận và lựa chọn chuyến bay cùng hạng giá vé phù hợp.',
      'Bước 3: Nhập thông tin hành khách theo đúng CCCD/Hộ chiếu bằng tiếng Việt không dấu và lựa chọn dịch vụ bổ trợ.',
      'Bước 4: Thanh toán an toàn và nhận mã đặt chỗ (PNR) cùng vé điện tử qua email.',
    ],
  },
  {
    title: 'Các hình thức thanh toán',
    desc: 'Tìm hiểu các hình thức thanh toán khi mua vé máy bay trên website/app của Vietnam Airlines.',
    img: VNA_ASSETS.BOOK_GUIDE_PAYMENT,
    details: [
      'Hỗ trợ thẻ quốc tế (Visa, Mastercard, JCB, Amex), thẻ ghi nợ nội địa NAPAS, ví điện tử và quét mã VietQR.',
      'Bản Demo sử dụng cổng thanh toán mô phỏng an toàn, không yêu cầu nhập số thẻ hay mật khẩu ngân hàng thật.',
    ],
  },
  {
    title: 'Xuất hóa đơn VAT điện tử',
    desc: 'Hướng dẫn xuất hóa đơn VAT (hóa đơn GTGT) điện tử cho vé mua trên website và app Vietnam Airlines.',
    img: VNA_ASSETS.BOOK_GUIDE_VAT,
    details: [
      'Hành khách có thể tích chọn "Yêu cầu xuất Hóa đơn VAT điện tử" ngay tại bước Nhập thông tin hành khách.',
      'Hệ thống hỗ trợ tra cứu và xuất hóa đơn theo Tên đơn vị và Mã số thuế doanh nghiệp.',
    ],
  },
  {
    title: 'Các thông tin trợ giúp khác',
    desc: 'Tham khảo các thông tin trợ giúp khác khi mua vé máy bay trên website và app Vietnam Airlines.',
    img: VNA_ASSETS.BOOK_GUIDE_HELP,
    details: [
      'Trung tâm Chăm sóc khách hàng Vietnam Airlines hoạt động 24/7 qua tổng đài 1900 1100 (trong nước) hoặc email onlinesupport@vietnamairlines.com.',
    ],
  },
  {
    title: 'Miễn phí hoàn vé trong ngày',
    desc: 'An tâm đặt vé trực tuyến với ưu đãi hoàn vé miễn phí trong ngày xuất vé, giúp hành khách linh hoạt điều chỉnh kế hoạch.',
    img: VNA_ASSETS.BOOK_GUIDE_REFUND,
    details: [
      'Áp dụng cho vé mua trực tuyến trên website/app Vietnam Airlines khi yêu cầu hoàn trong vòng 24 giờ kể từ thời điểm xuất vé (trước giờ khởi hành tối thiểu 7 ngày).',
    ],
  },
] as const;

export const BookTicketsPage: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { dsmLayout, openLoginModal, pushToast } = useDemoControl();
  const { getPrimaryActiveRegistration } = useLotuSociety();
  const { draft, updateSearchCriteria } = useBooking();
  const activeReg = getPrimaryActiveRegistration();

  const sc = draft.searchCriteria;
  const origin = getAirportByCode(sc.originCode);
  const dest = getAirportByCode(sc.destinationCode);
  const totalPax = getTotalPassengers(sc.passengers);

  const [destinationPicked, setDestinationPicked] = useState(
    dsmLayout.placements.bookingAlwaysExpanded
  );
  const [payMode, setPayMode] = useState<'MONEY' | 'MILES'>('MONEY');
  const [showPromo, setShowPromo] = useState(false);
  const [airportPicker, setAirportPicker] = useState<'ORIGIN' | 'DESTINATION' | null>(null);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [passengerModalOpen, setPassengerModalOpen] = useState(false);
  const [selectedGuide, setSelectedGuide] = useState<(typeof LEARN_MORE_CARDS)[number] | null>(null);

  const isExpanded = dsmLayout.placements.bookingAlwaysExpanded || destinationPicked;
  const isGroupDiscountChecked = sc.useLotuSociety || sc.passengers.SENIOR > 0;
  const selectedGroupKey: 'LOTUSTUDENTS' | 'LOTUSYOUTH' | 'LOTUSOCIATES' | 'SENIOR_60' =
    sc.useLotuSociety ? sc.selectedProgramCode || 'LOTUSTUDENTS' : 'SENIOR_60';

  const handleSearch = () => {
    if (!isExpanded) {
      setAirportPicker('DESTINATION');
      return;
    }
    if (sc.useLotuSociety) {
      navigate(ROUTES.BOOKING_FLIGHTS);
      return;
    }
    navigate(ROUTES.BOOKING_AVAILABILITY);
  };

  return (
    <MainLayout>
      <TopUtilityOverlay variant="inline" />

      <div className="max-w-[1090px] mx-auto px-4 sm:px-8 pt-2 pb-14 space-y-10">
        {/* Official VNA Breadcrumb 1:1 */}
        <nav
          aria-label="Breadcrumb"
          className="text-[14px] text-[#656565] flex flex-wrap items-center gap-2"
        >
          <button
            type="button"
            onClick={() => navigate(ROUTES.HOME)}
            className="hover:text-[#006885]"
          >
            Vietnam
          </button>
          <span>&gt;</span>
          <button
            type="button"
            onClick={() => navigate(ROUTES.HOME)}
            className="hover:text-[#006885]"
          >
            Trang chủ
          </button>
          <span>&gt;</span>
          <button
            type="button"
            onClick={() => navigate(ROUTES.BOOK_TICKETS)}
            className="hover:text-[#006885]"
          >
            Mua vé
          </button>
          <span>&gt;</span>
          <button
            type="button"
            onClick={() => navigate(ROUTES.MANAGE_BOOKING)}
            className="hover:text-[#006885]"
          >
            Mua vé &amp; Quản lý đặt chỗ
          </button>
          <span>&gt;</span>
          <span className="relative inline-flex items-center border-b border-[#292929] pb-0.5 text-[#292929] font-medium">
            <select
              aria-label="Chuyển chức năng"
              defaultValue="BOOK"
              onChange={(e) => {
                if (e.target.value === 'MANAGE') navigate(ROUTES.MANAGE_BOOKING);
                if (e.target.value === 'CHECKIN') navigate(ROUTES.MANAGE_BOOKING);
              }}
              className="appearance-none bg-transparent pr-6 focus:outline-none cursor-pointer"
            >
              <option value="BOOK">Mua vé</option>
              <option value="MANAGE">Quản lý đặt chỗ</option>
              <option value="CHECKIN">Làm thủ tục</option>
            </select>
            <ChevronDown className="h-3.5 w-3.5 absolute right-1 pointer-events-none" />
          </span>
        </nav>

        {/* Page Title & Bordered Search Card 1:1 */}
        <section className="space-y-5">
          <h1 className="text-[36px] sm:text-[42px] font-semibold text-[#292929] leading-tight">
            Mua vé
          </h1>

          <div className="rounded-[16px] border border-[#e5e7eb] bg-white p-6 sm:p-8 shadow-2xs space-y-6">
            {/* Top Row: Trip Type Pills + Money / Cash & Miles / LotuSociety / Miles Links */}
            <div className="flex flex-wrap items-center gap-4 sm:gap-6">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    updateSearchCriteria({
                      tripType: 'ROUND_TRIP',
                      returnDate: sc.returnDate || addDays(sc.departureDate, 3),
                    })
                  }
                  className={`h-[38px] px-5 rounded-[24px] text-[14px] transition shadow-[0_0_2px_0.5px_rgba(0,0,0,0.08)] ${
                    sc.tripType === 'ROUND_TRIP'
                      ? 'bg-[#cce1e7] text-[#006885] font-semibold'
                      : 'bg-white text-[#292929] font-medium hover:bg-slate-50'
                  }`}
                >
                  Khứ hồi
                </button>
                <button
                  type="button"
                  onClick={() => updateSearchCriteria({ tripType: 'ONE_WAY', returnDate: null })}
                  className={`h-[38px] px-5 rounded-[24px] text-[14px] transition shadow-[0_0_2px_0.5px_rgba(0,0,0,0.08)] ${
                    sc.tripType === 'ONE_WAY'
                      ? 'bg-[#cce1e7] text-[#006885] font-semibold'
                      : 'bg-white text-[#292929] font-medium hover:bg-slate-50'
                  }`}
                >
                  Một chiều
                </button>
                <button
                  type="button"
                  onClick={() =>
                    pushToast({
                      type: 'info',
                      title: 'Nhiều chặng',
                      description: 'Trong bản Demo này, vui lòng chọn Khứ hồi hoặc Một chiều.',
                    })
                  }
                  className="h-[38px] px-5 rounded-[24px] bg-white text-[#292929] font-medium text-[14px] shadow-[0_0_2px_0.5px_rgba(0,0,0,0.08)] hover:bg-slate-50"
                >
                  Nhiều chặng
                </button>
              </div>

              {isExpanded && (
                <div className="flex flex-wrap items-center gap-4 text-[14px]">
                  <label className="inline-flex items-center gap-2 cursor-pointer text-[#292929]">
                    <input
                      type="radio"
                      name="bookTicketsPayMode"
                      checked={payMode === 'MONEY'}
                      onChange={() => setPayMode('MONEY')}
                      className="accent-[#006885] h-4 w-4"
                    />
                    <span>Tiền</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer text-[#292929]">
                    <input
                      type="radio"
                      name="bookTicketsPayMode"
                      checked={payMode === 'MILES'}
                      onChange={() => {
                        setPayMode('MILES');
                        pushToast({
                          type: 'info',
                          title: 'Tiền và dặm (Cash & Miles)',
                          description: 'Cho phép khấu trừ một phần tiền vé bằng dặm Lotusmiles.',
                        });
                      }}
                      className="accent-[#006885] h-4 w-4"
                    />
                    <span>Tiền và dặm</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      if (!currentUser) openLoginModal(ROUTES.ACCOUNT_LOTUSOCIETY);
                      else navigate(ROUTES.ACCOUNT_LOTUSOCIETY);
                    }}
                    className="text-[#006885] font-semibold underline hover:text-[#004c62]"
                  >
                    LotuSociety
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!currentUser) openLoginModal(ROUTES.ACCOUNT_OVERVIEW);
                      else navigate(ROUTES.ACCOUNT_OVERVIEW);
                    }}
                    className="text-[#006885] font-semibold underline hover:text-[#004c62]"
                  >
                    Dặm bay
                  </button>
                </div>
              )}
            </div>

            {/* Row 2: Origin -> Destination */}
            <div className="grid grid-cols-1 md:grid-cols-11 gap-4 items-center">
              <button
                type="button"
                onClick={() => setAirportPicker('ORIGIN')}
                className="md:col-span-5 text-left border-b border-[#dcdcdc] pb-3 hover:border-[#006885] transition"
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
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-[32px] font-semibold text-[#292929] leading-none">
                    {sc.originCode}
                  </span>
                  <span className="rounded-full border border-[#005c76] bg-[#f2f7f9] px-3 py-0.5 text-[12px] text-[#005c76]">
                    {origin?.city || sc.originCode}, {origin?.country || 'Việt Nam'}
                  </span>
                </div>
              </button>

              <div className="md:col-span-1 flex justify-center">
                <button
                  type="button"
                  onClick={() => {
                    updateSearchCriteria({
                      originCode: sc.destinationCode,
                      destinationCode: sc.originCode,
                    });
                    setDestinationPicked(true);
                  }}
                  aria-label="Đảo chiều điểm đi và đến"
                  className="h-8 w-8 rounded-full hover:bg-[#f2f7f9] flex items-center justify-center text-[#555555]"
                >
                  <ArrowLeftRight className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => setAirportPicker('DESTINATION')}
                className="md:col-span-5 text-left border-b border-[#dcdcdc] pb-3 hover:border-[#006885] transition"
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
                {isExpanded ? (
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-[32px] font-semibold text-[#292929] leading-none">
                      {sc.destinationCode}
                    </span>
                    <span className="rounded-full border border-[#005c76] bg-[#f2f7f9] px-3 py-0.5 text-[12px] text-[#005c76]">
                      {dest?.city || sc.destinationCode}, {dest?.country || 'Việt Nam'}
                    </span>
                  </div>
                ) : (
                  <div className="text-[24px] sm:text-[26px] font-semibold text-[#d3d9da] leading-none py-1">
                    Chọn điểm đến
                  </div>
                )}
              </button>
            </div>

            {/* Row 3 & 4: Dates, Passengers, Flexible Dates, Promo, Search CTA (revealed after destination picked) */}
            {isExpanded && (
              <>
                <div className="grid grid-cols-1 md:grid-cols-11 gap-4 items-end">
                  <button
                    type="button"
                    onClick={() => setCalendarOpen(true)}
                    className="md:col-span-5 text-left border-b border-[#dcdcdc] pb-3 hover:border-[#006885] transition"
                  >
                    <div className="flex items-center gap-1.5 text-[12px] text-[#656565] mb-1">
                      <img
                        src={VNA_ASSETS.CALENDAR_ICON}
                        alt=""
                        referrerPolicy="no-referrer"
                        className="h-4 w-4"
                      />
                      <span>
                        {sc.tripType === 'ROUND_TRIP' ? 'Ngày đi - Ngày về' : 'Ngày đi'}
                      </span>
                    </div>
                    <div className="text-[18px] font-semibold text-[#292929]">
                      {formatDateVN(sc.departureDate)}
                      {sc.tripType === 'ROUND_TRIP'
                        ? ` - ${formatDateVN(sc.returnDate || addDays(sc.departureDate, 3))}`
                        : ''}
                    </div>
                  </button>

                  <div className="hidden md:block md:col-span-1" />

                  <button
                    type="button"
                    onClick={() => setPassengerModalOpen(true)}
                    className="md:col-span-5 text-left border-b border-[#dcdcdc] pb-3 hover:border-[#006885] transition"
                  >
                    <div className="flex items-center gap-1.5 text-[12px] text-[#656565] mb-1">
                      <Users className="h-3.5 w-3.5" />
                      <span>Hành khách</span>
                    </div>
                    <div className="text-[18px] font-semibold text-[#292929]">
                      {String(totalPax).padStart(2, '0')} Hành khách
                    </div>
                  </button>
                </div>

                {dsmLayout.placements.lotuSocietyInlineToggle && isGroupDiscountChecked && (
                  <div className="rounded-[12px] bg-[#f8fbfc] border border-[#dbe6ea] px-4 py-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12.5px]">
                    {(
                      [
                        { key: 'LOTUSTUDENTS' as const, label: 'Sinh viên (15–31 tuổi)' },
                        { key: 'LOTUSYOUTH' as const, label: 'Khách trẻ (12–25 tuổi)' },
                        { key: 'LOTUSOCIATES' as const, label: 'Doanh nghiệp & Đối tác' },
                        { key: 'SENIOR_60' as const, label: 'Người cao tuổi (Từ 60 tuổi)' },
                      ]
                    ).map((opt) => (
                      <label key={opt.key} className="inline-flex items-center gap-2 cursor-pointer text-[#292929]">
                        <input
                          type="radio"
                          name="bookPageGroupDiscount"
                          checked={selectedGroupKey === opt.key}
                          onChange={() => {
                            if (opt.key === 'SENIOR_60') {
                              updateSearchCriteria({
                                useLotuSociety: false,
                                passengers: {
                                  ...sc.passengers,
                                  SENIOR: Math.max(1, sc.passengers.SENIOR || 1),
                                  ADULT:
                                    sc.passengers.SENIOR > 0
                                      ? sc.passengers.ADULT
                                      : Math.max(0, sc.passengers.ADULT - 1),
                                },
                              });
                            } else {
                              updateSearchCriteria({
                                useLotuSociety: true,
                                selectedProgramCode: opt.key,
                                passengers:
                                  sc.passengers.SENIOR > 0
                                    ? {
                                        ...sc.passengers,
                                        ADULT: Math.max(1, sc.passengers.ADULT + sc.passengers.SENIOR),
                                        SENIOR: 0,
                                      }
                                    : sc.passengers,
                              });
                            }
                          }}
                          className="accent-[#006885]"
                        />
                        <span className={selectedGroupKey === opt.key ? 'font-bold text-[#006885]' : ''}>
                          {opt.label}
                        </span>
                      </label>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-end gap-5 pt-1">
                  <label className="inline-flex items-center gap-2 text-[13px] text-[#292929] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={sc.flexibleDates}
                      onChange={(e) => updateSearchCriteria({ flexibleDates: e.target.checked })}
                      className="rounded accent-[#006885]"
                    />
                    <span>Xem giá vé các ngày lân cận</span>
                  </label>

                  {dsmLayout.placements.lotuSocietyInlineToggle && (
                    <label className="inline-flex items-center gap-2 text-[13px] text-[#006885] font-semibold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isGroupDiscountChecked}
                        onChange={(e) => {
                          if (e.target.checked) {
                            updateSearchCriteria({
                              useLotuSociety: true,
                              selectedProgramCode: sc.selectedProgramCode || 'LOTUSTUDENTS',
                            });
                          } else {
                            updateSearchCriteria({
                              useLotuSociety: false,
                              passengers:
                                sc.passengers.SENIOR > 0
                                  ? {
                                      ...sc.passengers,
                                      ADULT: Math.max(1, sc.passengers.ADULT + sc.passengers.SENIOR),
                                      SENIOR: 0,
                                    }
                                  : sc.passengers,
                            });
                          }
                        }}
                        className="rounded accent-[#006885]"
                      />
                      <span>
                        Áp dụng ưu đãi theo nhóm khách hàng
                        {currentUser && activeReg?.status === 'VERIFIED'
                          ? ` (Đã kích hoạt ${LOTUS_PROGRAMS[activeReg.programCode].name})`
                          : ''}
                      </span>
                    </label>
                  )}

                  {showPromo ? (
                    <input
                      type="text"
                      value={sc.promoCode}
                      onChange={(e) =>
                        updateSearchCriteria({ promoCode: e.target.value.toUpperCase() })
                      }
                      placeholder="Mã khuyến mại..."
                      className="rounded-[8px] border border-[#bdbdbd] px-3 py-2 text-[13px] w-[150px] uppercase"
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={() => setShowPromo(true)}
                      className="text-[14px] font-semibold text-[#006885] hover:underline"
                    >
                      Mã khuyến mại
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleSearch}
                    className="h-[46px] px-7 rounded-[12px] bg-[#006885] hover:bg-[#005066] text-white font-semibold text-[14px] transition"
                  >
                    Tìm chuyến bay
                  </button>
                </div>
              </>
            )}
          </div>
        </section>

        {/* Tìm hiểu thêm Section (5 Official Photo Cards in 3-col Grid) */}
        <section className="space-y-5">
          <h2 className="text-[28px] sm:text-[32px] font-semibold text-[#292929]">
            Tìm hiểu thêm
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {LEARN_MORE_CARDS.map((card) => (
              <article
                key={card.title}
                className="rounded-[16px] border border-[#e5e7eb] bg-white p-4 shadow-2xs flex flex-col justify-between gap-4 hover:shadow-md transition"
              >
                <div className="space-y-3">
                  <div className="h-[185px] rounded-[12px] overflow-hidden bg-[#f2f7f9]">
                    <img
                      src={card.img}
                      alt={card.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <h3 className="text-[19px] font-semibold text-[#292929] leading-snug">
                    {card.title}
                  </h3>
                  <p className="text-[13.5px] text-[#555555] leading-relaxed">{card.desc}</p>
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() => setSelectedGuide(card)}
                    className="text-[14px] font-semibold text-[#006885] underline hover:text-[#004c62]"
                  >
                    Xem thêm
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>

      {airportPicker && (
        <AirportPopover
          title={airportPicker === 'ORIGIN' ? 'Chọn Sân bay Đi' : 'Chọn Sân bay Đến'}
          selectedCode={airportPicker === 'ORIGIN' ? sc.originCode : sc.destinationCode}
          excludedCode={airportPicker === 'ORIGIN' ? sc.destinationCode : sc.originCode}
          onSelect={(code) => {
            updateSearchCriteria(
              airportPicker === 'ORIGIN' ? { originCode: code } : { destinationCode: code }
            );
            setDestinationPicked(true);
          }}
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
          counts={sc.passengers}
          onApply={(passengers) => updateSearchCriteria({ passengers })}
          onClose={() => setPassengerModalOpen(false)}
        />
      )}

      {selectedGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
          onClick={() => setSelectedGuide(null)}
        >
          <div
            className="w-full max-w-lg rounded-[16px] bg-white p-6 space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
              <h3 className="text-[18px] font-bold text-[#006885]">{selectedGuide.title}</h3>
              <button
                type="button"
                onClick={() => setSelectedGuide(null)}
                className="p-1 text-slate-500 hover:text-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <ul className="space-y-2 text-[13.5px] text-[#292929] list-disc pl-5 leading-relaxed">
              {selectedGuide.details.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </MainLayout>
  );
};
