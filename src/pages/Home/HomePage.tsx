import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, RotateCcw, Sparkles, Zap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  getVnaDestinationImageUrl,
  HomepageSectionId,
  VNA_ASSETS,
  VNA_HERO_SLIDES,
} from '../../config/dsmLayoutConfig';
import { ROUTES } from '../../constants/routes';
import { useAuth } from '../../contexts/AuthContext';
import { useBooking } from '../../contexts/BookingContext';
import { useDemoControl } from '../../contexts/DemoControlContext';
import { FLASH_NEWS } from '../../mocks/promotions';
import { MainLayout } from '../../layouts/MainLayout';
import { TopUtilityOverlay } from '../../components/layout/TopUtilityOverlay';
import { FlightSearchWidget } from '../../components/search/FlightSearchWidget';

const ANCILLARY_ITEMS = [
  {
    key: 'baggage',
    label: 'HÀNH LÝ TRẢ TRƯỚC',
    icon: VNA_ASSETS.ANC_BAGGAGE,
    subLinks: [
      { label: 'MUA HÀNH LÝ TRẢ TRƯỚC', to: ROUTES.BOOK_TICKETS },
      { label: 'TRA CỨU TIÊU CHUẨN HÀNH LÝ', to: '/lotusociety/lotustudents' },
    ],
  },
  {
    key: 'upgrade',
    label: 'NÂNG HẠNG GHẾ',
    icon: VNA_ASSETS.ANC_UPGRADE,
    subLinks: [
      { label: 'CHỌN CHỖ NGỒI', to: ROUTES.MANAGE_BOOKING },
      { label: 'NÂNG HẠNG', to: ROUTES.BOOK_TICKETS },
      { label: 'SKY-SOFA', to: ROUTES.BOOK_TICKETS },
    ],
  },
  {
    key: 'shopping',
    label: 'MUA SẮM',
    icon: VNA_ASSETS.ANC_SHOPPING,
    subLinks: [
      { label: 'MUA VÉ BẰNG VOUCHER', to: ROUTES.BOOK_TICKETS },
      { label: 'LOTUSMALL', to: ROUTES.LOTUSOCIETY_HUB },
      { label: 'SUẤT ĂN', to: ROUTES.MANAGE_BOOKING },
      { label: 'FLY-CARD', to: ROUTES.LOTUSOCIETY_HUB },
    ],
  },
  {
    key: 'insurance',
    label: 'BẢO HIỂM',
    icon: VNA_ASSETS.ANC_INSURANCE,
    subLinks: [{ label: 'BẢO HIỂM DU LỊCH TRIPCARE', to: ROUTES.BOOK_TICKETS }],
  },
  {
    key: 'other',
    label: 'CÁC DỊCH VỤ KHÁC',
    icon: VNA_ASSETS.ANC_OTHER,
    subLinks: [
      { label: 'ĐẶT DỊCH VỤ ĐẶC BIỆT TRỰC TUYẾN', to: ROUTES.SENIOR_OFFER },
      { label: 'PHÒNG KHÁCH THƯƠNG GIA LOTUSMILES', to: ROUTES.ACCOUNT_OVERVIEW },
      { label: 'ESIM KOLET', to: ROUTES.BOOK_TICKETS },
    ],
  },
] as const;

const BRAND_STORIES = [
  {
    tag: '#vandamnangniu',
    title: 'Vietnam Airlines • Bốn mùa Sải cánh',
    img: VNA_ASSETS.HERO_3,
  },
  {
    tag: '#sacviettrencao',
    title: 'Hành trình Di sản Văn hóa Việt Nam',
    img: VNA_ASSETS.HERO_4,
  },
  {
    tag: '#lotussmiles',
    title: 'Sải cánh vươn cao cùng thế hệ trẻ',
    img: VNA_ASSETS.HERO_2,
  },
];

const EXPERIENCE_CATEGORIES = [
  {
    key: 'checkin',
    label: 'Làm thủ tục',
    cards: [
      { title: 'Làm thủ tục trực tuyến', img: VNA_ASSETS.EXP_CHECKIN_ONLINE, to: ROUTES.MANAGE_BOOKING },
      { title: 'Làm thủ tục tại kiosk', img: VNA_ASSETS.EXP_CHECKIN_KIOSK, to: ROUTES.MANAGE_BOOKING },
      { title: 'Làm thủ tục tại sân bay', img: VNA_ASSETS.EXP_CHECKIN_AIRPORT, to: ROUTES.SENIOR_OFFER },
    ],
  },
  {
    key: 'baggage',
    label: 'Hành lý',
    cards: [
      { title: 'Tra cứu thông tin hành lý', img: VNA_ASSETS.EXP_BAGGAGE_CALC, to: '/lotusociety/lotustudents' },
      { title: 'Hành lý xách tay', img: VNA_ASSETS.EXP_BAGGAGE_HAND, to: ROUTES.BOOKING_FLIGHTS },
      { title: 'Hành lý ký gửi miễn cước', img: VNA_ASSETS.EXP_BAGGAGE_CHECKED, to: '/lotusociety/lotustudents' },
    ],
  },
  {
    key: 'airport',
    label: 'Thông tin sân bay',
    cards: [
      { title: 'Hướng dẫn sân bay', img: VNA_ASSETS.EXP_AIRPORT_GUIDE, to: ROUTES.HOME },
      { title: 'Bản đồ sân bay', img: VNA_ASSETS.EXP_AIRPORT_MAP, to: ROUTES.HOME },
      { title: 'Dịch vụ nối chuyến', img: VNA_ASSETS.EXP_CHECKIN_AIRPORT, to: ROUTES.HOME },
    ],
  },
  {
    key: 'prepare',
    label: 'Chuẩn bị cho chuyến bay',
    cards: [
      { title: 'Giấy tờ tùy thân', img: VNA_ASSETS.EXP_GUIDE_ID, to: ROUTES.SENIOR_OFFER },
      { title: 'Thông tin thị thực (Visa)', img: VNA_ASSETS.EXP_GUIDE_VISA, to: '/lotusociety/lotustudents' },
      { title: 'Ưu đãi sinh viên & giới trẻ', img: VNA_ASSETS.LOTUSTUDENTS_IMG, to: ROUTES.LOTUSOCIETY_HUB },
    ],
  },
];

interface PopularFlightDeal {
  originCode: string;
  originCity: string;
  destinationCode: string;
  destCity: string;
  priceVND: number;
  seenAgo: string;
  scope: 'DOMESTIC' | 'INTERNATIONAL';
}

const POPULAR_FLIGHT_DEALS: PopularFlightDeal[] = [
  {
    originCode: 'SGN',
    originCity: 'TP. Hồ Chí Minh',
    destinationCode: 'HAN',
    destCity: 'Hà Nội',
    priceVND: 888181,
    seenAgo: '43 phút trước',
    scope: 'DOMESTIC',
  },
  {
    originCode: 'HAN',
    originCity: 'Hà Nội',
    destinationCode: 'SGN',
    destCity: 'TP. Hồ Chí Minh',
    priceVND: 888181,
    seenAgo: '11 phút trước',
    scope: 'DOMESTIC',
  },
  {
    originCode: 'SGN',
    originCity: 'TP. Hồ Chí Minh',
    destinationCode: 'DAD',
    destCity: 'Đà Nẵng',
    priceVND: 666181,
    seenAgo: '13 phút trước',
    scope: 'DOMESTIC',
  },
  {
    originCode: 'HAN',
    originCity: 'Hà Nội',
    destinationCode: 'DAD',
    destCity: 'Đà Nẵng',
    priceVND: 1214181,
    seenAgo: '18 giờ trước',
    scope: 'DOMESTIC',
  },
  {
    originCode: 'SGN',
    originCity: 'TP. Hồ Chí Minh',
    destinationCode: 'PQC',
    destCity: 'Phú Quốc',
    priceVND: 789000,
    seenAgo: '25 phút trước',
    scope: 'DOMESTIC',
  },
  {
    originCode: 'HAN',
    originCity: 'Hà Nội',
    destinationCode: 'CXR',
    destCity: 'Nha Trang',
    priceVND: 1399000,
    seenAgo: '1 giờ trước',
    scope: 'DOMESTIC',
  },
  {
    originCode: 'SGN',
    originCity: 'TP. Hồ Chí Minh',
    destinationCode: 'DLI',
    destCity: 'Đà Lạt',
    priceVND: 659000,
    seenAgo: '32 phút trước',
    scope: 'DOMESTIC',
  },
  {
    originCode: 'HAN',
    originCity: 'Hà Nội',
    destinationCode: 'HUI',
    destCity: 'Huế',
    priceVND: 989000,
    seenAgo: '2 giờ trước',
    scope: 'DOMESTIC',
  },
  {
    originCode: 'SGN',
    originCity: 'TP. Hồ Chí Minh',
    destinationCode: 'SIN',
    destCity: 'Singapore',
    priceVND: 2150000,
    seenAgo: '45 phút trước',
    scope: 'INTERNATIONAL',
  },
  {
    originCode: 'HAN',
    originCity: 'Hà Nội',
    destinationCode: 'BKK',
    destCity: 'Bangkok',
    priceVND: 2390000,
    seenAgo: '3 giờ trước',
    scope: 'INTERNATIONAL',
  },
  {
    originCode: 'HAN',
    originCity: 'Hà Nội',
    destinationCode: 'NRT',
    destCity: 'Tokyo',
    priceVND: 6890000,
    seenAgo: '5 giờ trước',
    scope: 'INTERNATIONAL',
  },
  {
    originCode: 'SGN',
    originCity: 'TP. Hồ Chí Minh',
    destinationCode: 'ICN',
    destCity: 'Seoul',
    priceVND: 5490000,
    seenAgo: '4 giờ trước',
    scope: 'INTERNATIONAL',
  },
];

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { updateSearchCriteria } = useBooking();
  const { dsmLayout, openLoginModal, pushToast } = useDemoControl();

  const [slideIdx, setSlideIdx] = useState(0);
  const [newsIdx, setNewsIdx] = useState(0);
  const [brandStoryIdx, setBrandStoryIdx] = useState(0);
  const [activeAncillary, setActiveAncillary] = useState<string | null>(null);
  const [popularRouteFilter, setPopularRouteFilter] = useState<string>('ALL');
  const [popularBudgetFilter, setPopularBudgetFilter] = useState<string>('ALL');
  const [popularOffset, setPopularOffset] = useState(0);
  const [expDomain, setExpDomain] = useState<'GROUND' | 'AIR'>('GROUND');
  const [expCabin, setExpCabin] = useState('Phổ Thông');
  const [expCatKey, setExpCatKey] = useState('checkin');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterLang, setNewsletterLang] = useState('Tiếng Việt');

  const filteredPopularDeals = useMemo(() => {
    return POPULAR_FLIGHT_DEALS.filter((d) => {
      if (popularRouteFilter === 'FROM_SGN' && d.originCode !== 'SGN') return false;
      if (popularRouteFilter === 'FROM_HAN' && d.originCode !== 'HAN') return false;
      if (popularRouteFilter === 'DOMESTIC' && d.scope !== 'DOMESTIC') return false;
      if (popularRouteFilter === 'INTERNATIONAL' && d.scope !== 'INTERNATIONAL') return false;
      if (popularBudgetFilter === 'UNDER_1M' && d.priceVND > 1000000) return false;
      if (popularBudgetFilter === 'UNDER_2M' && d.priceVND > 2000000) return false;
      if (popularBudgetFilter === 'UNDER_6M' && d.priceVND > 6000000) return false;
      return true;
    });
  }, [popularRouteFilter, popularBudgetFilter]);

  const visiblePopularDeals = useMemo(() => {
    if (filteredPopularDeals.length <= 4) return filteredPopularDeals;
    const items: PopularFlightDeal[] = [];
    for (let i = 0; i < 4; i++) {
      items.push(filteredPopularDeals[(popularOffset + i) % filteredPopularDeals.length]);
    }
    return items;
  }, [filteredPopularDeals, popularOffset]);

  const handleBuyPopularDeal = (deal: PopularFlightDeal) => {
    updateSearchCriteria({
      originCode: deal.originCode,
      destinationCode: deal.destinationCode,
      tripType: 'ONE_WAY',
      returnDate: null,
      useLotuSociety: false,
    });
    navigate(ROUTES.BOOKING_AVAILABILITY);
  };

  useEffect(() => {
    const t = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % VNA_HERO_SLIDES.length);
    }, 6500);
    return () => window.clearInterval(t);
  }, []);

  const currentSlide = VNA_HERO_SLIDES[slideIdx];
  const currentNews = FLASH_NEWS[newsIdx];
  const currentStory = BRAND_STORIES[brandStoryIdx];
  const currentExpCategory =
    EXPERIENCE_CATEGORIES.find((c) => c.key === expCatKey) || EXPERIENCE_CATEGORIES[0];
  const activeAncillaryObj = ANCILLARY_ITEMS.find((a) => a.key === activeAncillary);

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.includes('@')) {
      pushToast({ type: 'error', title: 'Vui lòng nhập email hợp lệ' });
      return;
    }
    pushToast({
      type: 'success',
      title: 'Đăng ký E-Newsletter thành công',
      description: `Đã ghi nhận ${newsletterEmail} (${newsletterLang}).`,
    });
    setNewsletterEmail('');
  };

  const renderSection = (id: HomepageSectionId) => {
    switch (id) {
      case 'ancillary_strip':
        return (
          <section key={id} className="max-w-[1340px] mx-auto px-4 sm:px-8 lg:px-12 pt-7 pb-3">
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 text-center">
              {ANCILLARY_ITEMS.map((item) => {
                const isOpen = activeAncillary === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setActiveAncillary(isOpen ? null : item.key)}
                    className={`group rounded-[24px] p-3 flex flex-col items-center justify-center gap-2 transition ${
                      isOpen ? 'bg-[#f2f7f9]' : 'hover:bg-[#f2f7f9]/60'
                    }`}
                  >
                    <img
                      src={item.icon}
                      alt={item.label}
                      referrerPolicy="no-referrer"
                      className="w-6 h-6 object-contain invert"
                    />
                    <span
                      className={`text-[14px] leading-[22px] tracking-normal ${
                        isOpen ? 'text-[#006885] font-semibold' : 'text-[#292929] font-normal group-hover:text-[#006885]'
                      }`}
                    >
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {activeAncillaryObj && (
              <div className="mt-2 rounded-[12px] bg-[#006885] p-2 flex flex-wrap items-center justify-center gap-3">
                {activeAncillaryObj.subLinks.map((sub) => (
                  <button
                    key={sub.label}
                    type="button"
                    onClick={() => navigate(sub.to)}
                    className="px-3 py-1 rounded-[8px] text-[14px] leading-[22px] text-[#f9f9f9] hover:bg-white/15 transition"
                  >
                    {sub.label}
                  </button>
                ))}
              </div>
            )}
          </section>
        );

      case 'flash_news':
        return (
          <section key={id} className="max-w-[1340px] mx-auto px-4 sm:px-8 lg:px-12 py-4">
            <div className="rounded-[12px] bg-white border border-[#e6eff2] h-[42px] overflow-hidden flex items-center justify-between">
              <div className="flex items-center gap-3 min-w-0 h-full">
                <div className="bg-[#cce1e7] text-[#006885] h-full px-4 inline-flex items-center gap-2 shrink-0 rounded-r-[20px]">
                  <Zap className="h-4 w-4 text-[#006885]" />
                  <span className="text-[18px] sm:text-[20px] leading-[24px] font-semibold">
                    Tin nhanh
                  </span>
                </div>
                <span className="text-[14px] leading-[22px] text-[#292929] truncate px-2">
                  {currentNews.title}
                </span>
              </div>
              <div className="flex items-center gap-3 pr-4 shrink-0">
                <span className="hidden sm:inline text-[14px] leading-[22px] text-[#656565]">
                  {currentNews.date}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setNewsIdx((p) => (p - 1 + FLASH_NEWS.length) % FLASH_NEWS.length)
                  }
                  aria-label="Tin trước"
                  className="text-[#656565] hover:text-[#006885]"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="text-[12px] leading-[20px] font-semibold text-[#656565]">
                  <span className="text-[#006885]">{newsIdx + 1}</span> / {FLASH_NEWS.length}
                </span>
                <button
                  type="button"
                  onClick={() => setNewsIdx((p) => (p + 1) % FLASH_NEWS.length)}
                  aria-label="Tin tiếp"
                  className="text-[#656565] hover:text-[#006885]"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </section>
        );

      case 'popular_flights':
        return (
          <section key={id} className="max-w-[1340px] mx-auto px-4 sm:px-8 lg:px-12 py-8">
            <h2 className="text-[32px] sm:text-[42px] sm:leading-[54px] font-semibold text-[#292929]">
              Các Chuyến Bay Được Ưa Thích Nhất
            </h2>

            {/* Filter Strip matching live VNA: Chọn tuyến đường v | Ngân sách v | Làm mới */}
            <div className="mt-4 mb-5 flex flex-wrap items-center gap-3 text-[13.5px]">
              <select
                aria-label="Chọn tuyến đường"
                value={popularRouteFilter}
                onChange={(e) => {
                  setPopularRouteFilter(e.target.value);
                  setPopularOffset(0);
                }}
                className="h-[36px] rounded-full bg-[#f5f6f7] hover:bg-[#e9eef0] text-[#292929] px-4 font-medium focus:outline-none cursor-pointer"
              >
                <option value="ALL">Chọn tuyến đường</option>
                <option value="FROM_SGN">Từ TP. Hồ Chí Minh</option>
                <option value="FROM_HAN">Từ Hà Nội</option>
                <option value="DOMESTIC">Nội địa Việt Nam</option>
                <option value="INTERNATIONAL">Quốc tế</option>
              </select>

              <select
                aria-label="Ngân sách"
                value={popularBudgetFilter}
                onChange={(e) => {
                  setPopularBudgetFilter(e.target.value);
                  setPopularOffset(0);
                }}
                className="h-[36px] rounded-full bg-[#f5f6f7] hover:bg-[#e9eef0] text-[#292929] px-4 font-medium focus:outline-none cursor-pointer"
              >
                <option value="ALL">Ngân sách</option>
                <option value="UNDER_1M">Dưới 1.000.000 VND</option>
                <option value="UNDER_2M">Dưới 2.000.000 VND</option>
                <option value="UNDER_6M">Dưới 6.000.000 VND</option>
              </select>

              <button
                type="button"
                onClick={() => {
                  setPopularRouteFilter('ALL');
                  setPopularBudgetFilter('ALL');
                  setPopularOffset(0);
                }}
                className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#525252] hover:text-[#006885] px-2 py-1"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Làm mới</span>
              </button>
            </div>

            {visiblePopularDeals.length === 0 ? (
              <div className="rounded-[16px] border border-[#e5eef0] bg-[#f8fbfc] p-8 text-center text-[14px] text-[#525252]">
                Không có chặng bay phù hợp với bộ lọc hiện tại. Vui lòng bấm <strong>Làm mới</strong>.
              </div>
            ) : (
              <div className="relative">
                {filteredPopularDeals.length > 4 && (
                  <button
                    type="button"
                    aria-label="Chặng bay trước"
                    onClick={() =>
                      setPopularOffset(
                        (p) => (p - 1 + filteredPopularDeals.length) % filteredPopularDeals.length
                      )
                    }
                    className="hidden lg:flex absolute -left-5 top-1/2 -translate-y-1/2 z-10 h-10 w-10 rounded-full bg-white shadow-md border border-slate-200 items-center justify-center text-[#006885] hover:bg-[#f2f7f9]"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {visiblePopularDeals.map((deal) => {
                    const globalIdx =
                      POPULAR_FLIGHT_DEALS.findIndex(
                        (x) =>
                          x.originCode === deal.originCode &&
                          x.destinationCode === deal.destinationCode
                      ) + 1;
                    return (
                      <div
                        key={`${deal.originCode}-${deal.destinationCode}`}
                        onClick={() => handleBuyPopularDeal(deal)}
                        className="group cursor-pointer relative h-[390px] rounded-[16px] overflow-hidden shadow-[0_6px_18px_rgba(0,0,0,0.12)] flex flex-col justify-between p-4 text-white"
                      >
                        <img
                          src={getVnaDestinationImageUrl(deal.destinationCode, 'large')}
                          alt={`${deal.originCity} đến ${deal.destCity}`}
                          referrerPolicy="no-referrer"
                          className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition duration-500"
                        />
                        <div
                          className="absolute inset-0"
                          style={{
                            background:
                              'linear-gradient(180deg, rgba(0,0,0,0.18) 0%, rgba(0,0,0,0.38) 48%, rgba(0,0,0,0.82) 100%)',
                          }}
                        />

                        {/* Top-Right Counter Badge */}
                        <div className="relative z-10 flex justify-end">
                          <span className="rounded-full bg-black/55 px-2.5 py-0.5 text-[11px] font-semibold">
                            {globalIdx}/{POPULAR_FLIGHT_DEALS.length}
                          </span>
                        </div>

                        {/* Middle Title + Bottom Price + Mua ngay CTA */}
                        <div className="relative z-10 space-y-3">
                          <h3 className="text-[19px] leading-[26px] font-semibold drop-shadow-xs">
                            {deal.originCity} đến {deal.destCity}
                          </h3>

                          <div className="text-right space-y-0.5">
                            <div className="text-[12px] text-white/90">Từ</div>
                            <div className="text-[20px] font-bold tracking-tight">
                              {deal.priceVND.toLocaleString('vi-VN')} VND*
                            </div>
                            <div className="text-[11px] text-white/80">Đã xem {deal.seenAgo}</div>
                            <div className="text-[11.5px] font-medium text-white/90">Một chiều</div>
                          </div>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleBuyPopularDeal(deal);
                            }}
                            className="w-full h-[40px] rounded-[10px] bg-[#006885] hover:bg-[#005066] text-[14px] font-semibold text-white transition"
                          >
                            Mua ngay
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {filteredPopularDeals.length > 4 && (
                  <button
                    type="button"
                    aria-label="Chặng bay tiếp theo"
                    onClick={() =>
                      setPopularOffset((p) => (p + 1) % filteredPopularDeals.length)
                    }
                    className="hidden lg:flex absolute -right-5 top-1/2 -translate-y-1/2 z-10 h-10 w-10 rounded-full bg-white shadow-md border border-slate-200 items-center justify-center text-[#006885] hover:bg-[#f2f7f9]"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                )}
              </div>
            )}

            <p className="mt-3 text-[12px] text-[#656565]">
              *Giá vé hiển thị được thu thập trong vòng 48 giờ và có thể không còn hiệu lực tại thời điểm đặt chỗ.
            </p>
          </section>
        );

      case 'lotusociety_spotlight':
        return (
          <section key={id} className="max-w-[1340px] mx-auto px-4 sm:px-8 lg:px-12 py-8">
            <div className="rounded-[24px] bg-gradient-to-r from-[#f2f7f9] to-[#fdfae9] border border-[#cce1e7] p-6 sm:p-8 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#9b5d0d]">
                    <Sparkles className="h-3.5 w-3.5 text-[#dba410]" />
                    <span>Điểm nhấn Đề xuất DSM • Tiếp cận nhanh Ưu đãi Đặc quyền</span>
                  </span>
                  <h2 className="text-2xl font-bold text-[#292929] mt-1">
                    Ưu đãi <span className="text-[#006885]">LotuSociety</span> &amp; Người cao tuổi
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => navigate(ROUTES.LOTUSOCIETY_HUB)}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#006885] hover:underline"
                >
                  <span>Xem tất cả &amp; So sánh</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  {
                    title: 'LotuStudents',
                    badge: '15–31 tuổi',
                    desc: 'Giảm 10% + 1 kiện 23kg + Đổi vé lần 1 miễn phí.',
                    img: VNA_ASSETS.LOTUSTUDENTS_IMG,
                    to: '/lotusociety/lotustudents',
                  },
                  {
                    title: 'LotusYouth',
                    badge: '12–25 tuổi',
                    desc: 'Giảm đến 10% vé nội địa & quốc tế.',
                    img: VNA_ASSETS.LOTUSYOUTH_IMG,
                    to: '/lotusociety/lotusyouth',
                  },
                  {
                    title: 'LotuSociates',
                    badge: 'Doanh nghiệp',
                    desc: 'Giảm 10% cho nhân viên & người thân (10 vé/năm).',
                    img: VNA_ASSETS.LOTUSOCIATES_IMG,
                    to: '/lotusociety/lotusociates',
                  },
                  {
                    title: 'Người cao tuổi',
                    badge: 'Từ 60 tuổi',
                    desc: 'Giảm 15% chặng nội địa ngay khi chọn hành khách.',
                    img: VNA_ASSETS.EXP_CHECKIN_AIRPORT,
                    to: ROUTES.SENIOR_OFFER,
                  },
                ].map((c) => (
                  <div
                    key={c.title}
                    onClick={() => navigate(c.to)}
                    className="cursor-pointer rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition flex flex-col justify-between"
                  >
                    <div>
                      <div className="h-28 relative overflow-hidden">
                        <img
                          src={c.img}
                          alt={c.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute top-2 right-2 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-bold text-[#005066]">
                          {c.badge}
                        </span>
                      </div>
                      <div className="p-3.5">
                        <div className="font-bold text-sm text-[#292929]">{c.title}</div>
                        <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">{c.desc}</p>
                      </div>
                    </div>
                    <div className="px-3.5 pb-3.5">
                      <span className="text-[11px] font-bold text-[#006885] inline-flex items-center gap-1">
                        Khám phá <ArrowRight className="h-3 w-3" />
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        );

      case 'experience_showcase':
        return (
          <section key={id} className="max-w-[1340px] mx-auto px-4 sm:px-8 lg:px-12 py-10">
            <h2 className="text-[34px] sm:text-[48px] sm:leading-[72px] font-semibold text-[#292929]">
              Trọn vẹn <span className="text-[#006885]">trải nghiệm</span>
            </h2>

            <div className="mt-5 mb-5 flex flex-wrap items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => navigate(ROUTES.BOOKING_FLIGHTS)}
                className="text-[16px] sm:text-[17.5px] font-normal text-[#006885] hover:underline inline-flex items-center gap-2"
              >
                <span>Xem tất cả các dịch vụ</span>
                <img
                  src={VNA_ASSETS.ECONOMY_NEXT_BTN}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="w-7 h-7"
                />
              </button>

              <div className="flex items-center gap-3">
                <select
                  value={expDomain}
                  onChange={(e) => setExpDomain(e.target.value as 'GROUND' | 'AIR')}
                  className="h-[44px] rounded-[24px] bg-white text-[#292929] text-[15px] sm:text-[16px] font-normal px-4 shadow-[0_2px_6px_0_rgba(41,41,41,0.1)] focus:outline-none cursor-pointer"
                >
                  <option value="GROUND">Dịch vụ mặt đất</option>
                  <option value="AIR">Dịch vụ trên không</option>
                </select>
                <select
                  value={expCabin}
                  onChange={(e) => setExpCabin(e.target.value)}
                  className="h-[44px] rounded-[24px] bg-[#cce1e7] text-[#006885] text-[15px] sm:text-[16px] font-semibold px-4 shadow-[0_2px_6px_0_rgba(41,41,41,0.1)] focus:outline-none cursor-pointer"
                >
                  <option value="Phổ Thông">Phổ Thông</option>
                  <option value="Phổ Thông Đặc Biệt">Phổ Thông Đặc Biệt</option>
                  <option value="Thương Gia">Thương Gia</option>
                </select>
              </div>
            </div>

            {/* Khung Trọn vẹn trải nghiệm 1:1 hai header #006885 */}
            <div className="grid grid-cols-1 lg:grid-cols-12">
              {/* Cột menu trái */}
              <div className="lg:col-span-3 flex flex-col">
                <div className="h-[60px] bg-[#006885] rounded-t-[16px] lg:mr-[2px] px-6 flex items-center text-[20px] leading-[28px] font-bold text-white">
                  {expCabin}
                </div>
                <div className="flex-1 border border-t-0 border-[#e5eef0] rounded-b-[16px] lg:rounded-br-none p-4 space-y-2 bg-white">
                  {EXPERIENCE_CATEGORIES.map((cat) => {
                    const active = expCatKey === cat.key;
                    return (
                      <button
                        key={cat.key}
                        type="button"
                        onClick={() => setExpCatKey(cat.key)}
                        className={`w-full h-[44px] rounded-full text-left text-[14px] pl-5 pr-2 flex items-center justify-between transition ${
                          active
                            ? 'bg-[#cce1e7] text-[#006885] font-medium'
                            : 'text-[#525252] font-normal hover:bg-slate-50'
                        }`}
                      >
                        <span>{cat.label}</span>
                        {active && (
                          <img
                            src={VNA_ASSETS.ECONOMY_NEXT_BTN}
                            alt=""
                            referrerPolicy="no-referrer"
                            className="w-7 h-7 shrink-0"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Cột thẻ ảnh phải */}
              <div className="lg:col-span-9 flex flex-col mt-4 lg:mt-0">
                <div className="h-[60px] bg-[#006885] rounded-t-[16px] flex items-center justify-center gap-2 px-4">
                  <img
                    src={VNA_ASSETS.EXPERIENCE_BAR_LOGO_MARK}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="h-7 w-auto"
                  />
                  <img
                    src={VNA_ASSETS.EXPERIENCE_BAR_LOGO_TEXT}
                    alt="Vietnam Airlines"
                    referrerPolicy="no-referrer"
                    className="h-5 w-auto"
                  />
                </div>
                <div className="flex-1 border border-t-0 lg:border-l-0 border-[#e5eef0] rounded-b-[16px] lg:rounded-bl-none p-6 grid grid-cols-1 sm:grid-cols-3 gap-5 bg-white">
                  {currentExpCategory.cards.map((card) => (
                    <button
                      key={card.title}
                      type="button"
                      onClick={() => navigate(card.to)}
                      className="group text-left flex flex-col transition"
                    >
                      <div className="h-[250px] sm:h-[294px] w-full rounded-[24px] overflow-hidden bg-slate-100">
                        <img
                          src={card.img}
                          alt={card.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                        />
                      </div>
                      <div className="pt-3 px-1 flex items-center justify-between gap-2 text-[13px] font-semibold text-[#006885]">
                        <span>{card.title}</span>
                        <img
                          src={VNA_ASSETS.ECONOMY_NEXT_BTN}
                          alt=""
                          referrerPolicy="no-referrer"
                          className="w-7 h-7 shrink-0"
                        />
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>
        );

      case 'brand_story':
        return (
          <section key={id} className="max-w-[1340px] mx-auto px-4 sm:px-8 lg:px-12 py-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-4 space-y-4">
                <h2 className="leading-tight">
                  <span className="text-[36px] sm:text-[48px] sm:leading-[64px] font-semibold text-[#292929] block">
                    Lan tỏa
                  </span>
                  <span className="text-[36px] sm:text-[48px] sm:leading-[64px] font-semibold text-[#c3820b] block">
                    bản sắc Việt
                  </span>
                </h2>
                <p className="text-[16px] leading-[24px] text-[#525252]">
                  Mỗi hành trình, mỗi câu chuyện bạn kể có thể truyền cảm hứng cho hàng ngàn người yêu Việt Nam. Hãy tham gia chương trình bằng cách đăng nhập vào tài khoản Lotusmiles.
                </p>
                <button
                  type="button"
                  onClick={() =>
                    currentUser ? navigate(ROUTES.ACCOUNT_OVERVIEW) : openLoginModal(ROUTES.ACCOUNT_LOTUSOCIETY)
                  }
                  className="rounded-full bg-[#006885] hover:bg-[#005066] px-4 py-2 text-[14px] font-semibold text-white transition"
                >
                  {currentUser ? 'Tài khoản Lotusmiles' : 'Đăng ký hội viên'}
                </button>
              </div>

              <div className="lg:col-span-5 flex items-center gap-4">
                <div className="flex-1 rounded-[45px] bg-black border-2 border-[#c3820b]/60 h-[155px] sm:h-[175px] relative overflow-hidden flex items-center justify-center shadow-lg">
                  <img
                    src={currentStory.img}
                    alt={currentStory.tag}
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover opacity-55 transition-opacity duration-500"
                  />
                  <div className="relative z-10 text-center text-white px-6">
                    <div className="text-[11px] font-bold tracking-widest uppercase text-[#f6d64e]">
                      {currentStory.tag}
                    </div>
                    <div className="text-base sm:text-lg font-bold mt-1">{currentStory.title}</div>
                  </div>

                  {/* Official Mute & Play overlays at bottom-left like live VNA */}
                  <img
                    src={VNA_ASSETS.MUTE_ICON}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="w-6 h-6 absolute left-7 top-9 opacity-90"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setBrandStoryIdx((p) => (p + 1) % BRAND_STORIES.length)
                    }
                    aria-label="Phát câu chuyện tiếp theo"
                    className="absolute left-6 bottom-6 hover:scale-105 transition"
                  >
                    <img
                      src={VNA_ASSETS.PLAY_VIDEO_ICON}
                      alt="Play"
                      referrerPolicy="no-referrer"
                      className="w-9 h-9"
                    />
                  </button>
                </div>

                {/* Stacked 44x44 Up / Down buttons matching live VNA */}
                <div className="flex flex-col gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      setBrandStoryIdx((p) => (p - 1 + BRAND_STORIES.length) % BRAND_STORIES.length)
                    }
                    aria-label="Câu chuyện trước"
                    className="h-11 w-11 rounded-full bg-[#f9f9f9] hover:bg-[#eef4f6] flex items-center justify-center text-[#525252] transition"
                  >
                    <ChevronUp className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setBrandStoryIdx((p) => (p + 1) % BRAND_STORIES.length)
                    }
                    aria-label="Câu chuyện tiếp theo"
                    className="h-11 w-11 rounded-full bg-[#f9f9f9] hover:bg-[#eef4f6] flex items-center justify-center text-[#525252] transition"
                  >
                    <ChevronDown className="h-5 w-5" />
                  </button>
                </div>
              </div>

              <div className="lg:col-span-3 space-y-6">
                <div>
                  <div className="text-[38px] sm:text-[42px] leading-[52px] font-semibold text-[#006885]">
                    5m+
                  </div>
                  <div className="text-[16px] leading-[24px] text-[#525252] mt-1">
                    Hơn 5.000.000 người được truyền cảm hứng
                  </div>
                </div>
                <div>
                  <div className="text-[38px] sm:text-[42px] leading-[52px] font-semibold text-[#006885]">
                    2100+
                  </div>
                  <div className="text-[16px] leading-[24px] text-[#525252] mt-1">
                    Hình ảnh và video gắn tag
                  </div>
                  <div className="text-[16px] leading-[24px] text-[#026aa2] mt-1">
                    #vandamnangniu
                  </div>
                </div>
              </div>
            </div>
          </section>
        );

      case 'heritage_banner':
        return (
          <section key={id} className="max-w-[660px] mx-auto px-4 py-8">
            <div
              onClick={() => navigate(ROUTES.LOTUSOCIETY_HUB)}
              className="cursor-pointer rounded-none overflow-hidden transition hover:opacity-95"
            >
              <img
                src={VNA_ASSETS.HERITAGE_KINH_BAC}
                alt="Về miền Quan họ - Dòng chảy Di sản Kinh Bắc"
                referrerPolicy="no-referrer"
                className="w-full h-auto object-cover"
              />
            </div>
          </section>
        );

      case 'enewsletter':
        return (
          <section key={id} className="max-w-[1340px] mx-auto px-4 sm:px-8 lg:px-12 py-10">
            <form
              onSubmit={handleNewsletter}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
            >
              <div className="lg:col-span-5">
                <h2 className="text-[34px] sm:text-[48px] sm:leading-[64px] font-semibold text-[#292929]">
                  Đăng ký E-Newsletter
                </h2>
                <p className="text-[14px] leading-[21px] text-[#525252] mt-2">
                  Đăng ký E-Newsletter để cập nhật các thông tin, ưu đãi mới nhất từ Vietnam Airlines (không bao gồm các thông tin, ưu đãi từ chương trình Bông Sen Vàng).
                </p>
              </div>
              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[14px] font-medium text-[#525252] mb-1">
                    Email <span className="text-[#a62c2a]">*</span>
                  </label>
                  <input
                    type="email"
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    placeholder="Nhập email"
                    className="w-full h-[40px] rounded-[12px] border border-[#bdbdbd] px-3 text-[16px] text-[#292929] bg-white focus:border-[#006885] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[14px] font-medium text-[#525252] mb-1">
                    Ngôn ngữ <span className="text-[#a62c2a]">*</span>
                  </label>
                  <select
                    value={newsletterLang}
                    onChange={(e) => setNewsletterLang(e.target.value)}
                    className="w-full h-[40px] rounded-[12px] border border-[#bdbdbd] px-3 text-[16px] text-[#292929] bg-white focus:border-[#006885] focus:outline-none"
                  >
                    <option value="Tiếng Việt">Tiếng Việt</option>
                    <option value="Tiếng Anh">Tiếng Anh</option>
                  </select>
                </div>
                <div>
                  <button
                    type="submit"
                    className="w-[144px] h-[46px] rounded-[12px] bg-[#006885] hover:bg-[#005066] text-[14px] font-semibold text-white transition"
                  >
                    Gửi
                  </button>
                </div>
              </div>
            </form>
          </section>
        );
    }
  };

  return (
    <MainLayout>
      {/* Tùy chọn Promo Strip trên đầu trang nếu DSM Studio bật */}
      {dsmLayout.placements.showTopPromoStrip && (
        <div className="bg-[#fcf5c5] border-b border-[#f1c11e] px-4 py-2 text-center text-xs text-[#003240]">
          <strong>Ưu đãi đặc quyền LotuSociety:</strong> Sinh viên (15–31t), Thanh thiếu niên (12–25t) &amp; Doanh nghiệp giảm đến 10% •{' '}
          <button
            type="button"
            onClick={() => navigate(ROUTES.LOTUSOCIETY_HUB)}
            className="font-bold text-[#006885] underline ml-1"
          >
            Kiểm tra điều kiện ngay
          </button>
        </div>
      )}

      {/* Hero Banner tràn viền chuẩn 1:1 VNA */}
      <section className="relative h-[460px] sm:h-[620px] lg:h-[746px] bg-[#003240] overflow-hidden text-white">
        <img
          src={currentSlide.imageUrl}
          alt={currentSlide.title}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover transition-opacity duration-700"
        />
        <div
          className="absolute inset-0"
          style={{
            background: 'linear-gradient(rgba(0,0,0,0.08) 45%, rgba(0,0,0,0.68) 100%)',
          }}
        />

        <TopUtilityOverlay variant="overlay" />

        {/* Cột chỉ số dọc 01..05 bên trái */}
        <div className="hidden sm:flex flex-col items-start gap-4 absolute left-8 top-[128px] z-20">
          {VNA_HERO_SLIDES.map((s, idx) => {
            const active = idx === slideIdx;
            const adjacent = Math.abs(idx - slideIdx) === 1;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setSlideIdx(idx)}
                className={`flex items-center gap-2 transition ${
                  active
                    ? 'text-[32px] leading-[40px] font-medium text-white'
                    : adjacent
                      ? 'text-[20px] leading-[28px] font-medium text-white/95'
                      : 'text-[14px] leading-[22px] font-medium text-[#efefef]/85 hover:text-white'
                }`}
              >
                <span>{s.id}</span>
                {active && <span className="h-[40px] w-[2px] bg-white inline-block ml-1" />}
              </button>
            );
          })}
        </div>

        {/* Nội dung chữ Hero góc phải chuẩn 1:1 VNA */}
        <div className="relative z-10 max-w-[1340px] mx-auto h-full px-4 sm:px-8 lg:px-12 flex items-start justify-end pt-14 sm:pt-28 lg:pt-36 pb-20 sm:pb-36">
          <div className="w-full max-w-[486px] text-left space-y-2.5">
            <div className="text-[14px] leading-[22px] font-normal tracking-wide uppercase text-[#f9f9f9]">
              {currentSlide.eyebrow}
            </div>
            <h1 className="text-[32px] sm:text-[48px] sm:leading-[64px] font-semibold text-white">
              {currentSlide.title}
            </h1>
            <button
              type="button"
              onClick={() => navigate(currentSlide.to)}
              className="mt-2 inline-flex items-center justify-center rounded-full border border-white/85 bg-black/15 hover:bg-white hover:text-[#003240] px-5 py-2 text-[14px] font-semibold text-white transition"
            >
              {currentSlide.cta}
            </button>
          </div>
        </div>
      </section>

      {/* Khung Đặt Vé Nổi đè lên chân Hero Banner */}
      <section className="max-w-[1340px] mx-auto px-4 sm:px-8 lg:px-12 -mt-[68px] sm:-mt-[125px] lg:-mt-[170px] relative z-30">
        <FlightSearchWidget />

        {/* Bản Mới: Dải Quyền lợi chữ to dễ thấy + Nút Giữ suất 30s (ẩn hoàn toàn khi Bản Cũ) */}
        {dsmLayout.placements.showHeroValueBanner && (
          <div className="mt-4 rounded-[18px] bg-white border border-[#cce1e7] shadow-[0_6px_20px_rgba(0,104,133,0.1)] px-5 sm:px-7 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-6 sm:gap-8">
              <div className="border-l-4 border-[#006885] pl-3">
                <div className="text-[26px] font-extrabold text-[#006885] leading-none">-10%</div>
                <div className="text-[12px] font-semibold text-[#292929] mt-1">
                  Giá vé LotuStudents &amp; Youth
                </div>
              </div>
              <div className="border-l-4 border-[#006885] pl-3">
                <div className="text-[26px] font-extrabold text-[#006885] leading-none">+23kg</div>
                <div className="text-[12px] font-semibold text-[#292929] mt-1">
                  Tặng 01 kiện ký gửi (~400k)
                </div>
              </div>
              <div className="border-l-4 border-[#dba410] pl-3">
                <div className="text-[26px] font-extrabold text-[#c3820b] leading-none">0đ</div>
                <div className="text-[12px] font-semibold text-[#292929] mt-1">
                  Đổi vé lần 1 • Giá trị trọn gói 4 sao
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => navigate(ROUTES.REGISTER)}
                className="h-[42px] px-5 rounded-[12px] bg-[#006885] hover:bg-[#005066] text-[13px] font-bold text-white transition"
              >
                Tạo tài khoản giữ suất (30s)
              </button>
              <button
                type="button"
                onClick={() => navigate(ROUTES.LOTUSOCIETY_HUB)}
                className="h-[42px] px-4 rounded-[12px] border border-[#006885] text-[#006885] hover:bg-[#f2f7f9] text-[13px] font-semibold transition"
              >
                Xem đặc quyền
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Các phân khu trang chủ được render theo đúng thứ tự cấu hình của DSM Studio */}
      <div>
        {dsmLayout.homepageSections
          .filter((sec) => sec.enabled)
          .map((sec) => renderSection(sec.id))}
      </div>
    </MainLayout>
  );
};
