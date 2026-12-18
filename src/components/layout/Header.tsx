import React, { useState } from 'react';
import {
  Award,
  ChevronDown,
  LogOut,
  Menu,
  ShoppingBag,
  User as UserIcon,
  X,
} from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';
import { useAuth } from '../../contexts/AuthContext';
import { useBooking } from '../../contexts/BookingContext';
import { useDemoControl } from '../../contexts/DemoControlContext';
import { useLotuSociety } from '../../contexts/LotuSocietyContext';
import { BrandLogo } from '../common/BrandLogo';
import { InfoModalContent, InfoPreviewModal } from '../common/InfoPreviewModal';

export const Header: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser, currentAccount, logout } = useAuth();
  const { getPrimaryActiveRegistration } = useLotuSociety();
  const { draft } = useBooking();
  const { openLoginModal, pushToast } = useDemoControl();

  const [openMenuKey, setOpenMenuKey] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [infoModal, setInfoModal] = useState<InfoModalContent | null>(null);

  const activeReg = getPrimaryActiveRegistration();
  const hasFlightInDraft = !!draft.outboundFlight;

  interface NavSubItem {
    label: string;
    to?: string;
    highlight?: boolean;
    info?: InfoModalContent;
  }

  const navItems: { key: string; label: string; items: NavSubItem[] }[] = [
    {
      key: 'explore',
      label: 'Khám Phá',
      items: [
        { label: 'Ưu đãi LotuSociety (Tổng quan)', to: ROUTES.LOTUSOCIETY_HUB, highlight: true },
        { label: 'LotuStudents — Học sinh, Sinh viên', to: '/lotusociety/lotustudents' },
        { label: 'LotusYouth — Thanh thiếu niên (12–25)', to: '/lotusociety/lotusyouth' },
        { label: 'LotuSociates — Doanh nghiệp đối tác', to: '/lotusociety/lotusociates' },
        { label: 'Ưu đãi Người cao tuổi (Từ 60 tuổi)', to: ROUTES.SENIOR_OFFER, highlight: true },
      ],
    },
    {
      key: 'buy',
      label: 'Mua vé',
      items: [
        { label: 'Tìm kiếm & Đặt vé trực tuyến', to: ROUTES.BOOKING_FLIGHTS },
        { label: 'Quản lý đặt chỗ & Đổi vé', to: ROUTES.MANAGE_BOOKING },
        {
          label: 'Tra cứu Điều kiện giá vé',
          info: {
            title: 'Điều kiện các nhóm giá vé Vietnam Airlines',
            category: 'Mua vé & Chính sách giá',
            summary:
              'Vietnam Airlines phân chia các gói giá vé minh bạch từ Tiết kiệm đến Linh hoạt để đáp ứng mọi nhu cầu.',
            bullets: [
              'Phổ thông Siêu tiết kiệm (P/A/G): Giá thấp nhất, 10kg xách tay, chưa bao gồm ký gửi, không hoàn/đổi.',
              'Phổ thông Tiết kiệm (Q/N/R/T/E): Đã gồm 01 kiện 23kg ký gửi. Áp dụng LotuStudents, LotusYouth, LotuSociates (Riêng hạng E không giảm Người cao tuổi).',
              'Phổ thông Tiêu chuẩn (S/H/K/L) & Linh hoạt (B/M): Hỗ trợ đầy đủ mọi chương trình ưu đãi và linh hoạt đổi chuyến.',
              'Phổ thông Đặc biệt & Thương gia: Khoang ghế rộng rãi, phòng khách Bông Sen & ưu tiên SkyPriority.',
            ],
            actionLabel: 'Tìm chuyến bay ngay',
            onAction: () => navigate(ROUTES.BOOKING_FLIGHTS),
          },
        },
      ],
    },
    {
      key: 'ancillary',
      label: 'Dịch vụ bổ trợ',
      items: [
        {
          label: 'Hành lý trả trước & Tiêu chuẩn ký gửi',
          info: {
            title: 'Dịch vụ Hành lý trả trước',
            category: 'Dịch vụ bổ trợ',
            summary:
              'Hội viên LotuStudents được tặng miễn phí +01 kiện 23kg tự động ngay tại bước chọn dịch vụ bổ trợ.',
            bullets: [
              'Hành lý xách tay: 12kg (Phổ thông) / 18kg (Phổ thông Đặc biệt & Thương gia).',
              'Mua trước hành lý ký gửi trực tuyến tiết kiệm đến 40% so với mua tại sân bay.',
            ],
          },
        },
        {
          label: 'Chọn trước chỗ ngồi trên chuyến bay',
          info: {
            title: 'Chọn trước chỗ ngồi (Advance Seat Selection)',
            category: 'Dịch vụ bổ trợ',
            summary:
              'Chủ động lựa chọn ghế cửa sổ, lối đi hoặc hàng ghế rộng chân ngay trong quy trình đặt vé.',
            bullets: [
              'Miễn phí chọn ghế tiêu chuẩn đối với hạng Phổ thông Tiêu chuẩn, Phổ thông Linh hoạt và Thương gia.',
              'Hỗ trợ chọn ghế trực quan theo sơ đồ khoang Airbus A350 / Boeing 787 / A321.',
            ],
          },
        },
      ],
    },
    {
      key: 'lotusmiles',
      label: 'Lotusmiles',
      items: [
        { label: 'Tài khoản Hội viên của tôi', to: ROUTES.ACCOUNT_OVERVIEW },
        { label: 'Cổng ưu đãi LotuSociety', to: ROUTES.ACCOUNT_LOTUSOCIETY, highlight: true },
        { label: 'Lịch sử đặt vé & Đổi chuyến', to: ROUTES.ACCOUNT_BOOKINGS },
        { label: 'Đăng ký Hội viên (+1.000 dặm)', to: ROUTES.REGISTER },
      ],
    },
    {
      key: 'help',
      label: 'Trợ giúp',
      items: [
        {
          label: 'Hướng dẫn đặt vé & Xác minh LotuSociety',
          info: {
            title: 'Trung tâm Trợ giúp & Hướng dẫn Demo',
            category: 'Hỗ trợ khách hàng',
            summary:
              'Tổng đài CSKH mô phỏng: 1900 1100 (trong nước) | Email hỗ trợ đối tác: spdd@vietnamairlines.com.',
            bullets: [
              'Mã OTP giả lập dùng để xác thực email doanh nghiệp LotuSociates: 123456.',
              'Mã khuyến mại dùng thử: VNAWELCOME (5%) hoặc LOTUS2026 (8%).',
              'Mã PNR đặt chỗ mẫu có sẵn: VN8K2P (Họ: NGUYEN), VN4FPT (Họ: LE), VN60SR (Họ: PHAM).',
            ],
          },
        },
      ],
    },
  ];

  const handleNavigate = (to?: string, info?: InfoModalContent) => {
    setOpenMenuKey(null);
    setMobileMenuOpen(false);
    if (to) navigate(to);
    else if (info) setInfoModal(info);
  };

  return (
    <>
      <header className="bg-white border-b border-slate-200 sticky top-[33px] sm:top-[30px] z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden p-2 rounded-xl text-vna-700 hover:bg-vna-50"
              aria-label="Mở menu"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
            <Link to={ROUTES.HOME} className="shrink-0">
              <BrandLogo />
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1">
            {navItems.map((nav) => {
              const isOpen = openMenuKey === nav.key;
              return (
                <div
                  key={nav.key}
                  className="relative"
                  onMouseEnter={() => setOpenMenuKey(nav.key)}
                  onMouseLeave={() => setOpenMenuKey(null)}
                >
                  <button
                    type="button"
                    onClick={() => setOpenMenuKey(isOpen ? null : nav.key)}
                    className={`inline-flex items-center gap-1 px-3 py-2 rounded-xl text-sm font-semibold transition ${
                      isOpen
                        ? 'bg-vna-50 text-vna-600'
                        : 'text-[#292929] hover:text-vna-500 hover:bg-vna-50/60'
                    }`}
                  >
                    <span>{nav.label}</span>
                    <ChevronDown className={`h-3.5 w-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {isOpen && (
                    <div className="absolute left-0 top-full pt-1 w-72 z-50">
                      <div className="rounded-2xl bg-white shadow-xl border border-slate-200 p-2 space-y-1">
                        {nav.items.map((sub, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => handleNavigate(sub.to, sub.info)}
                            className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm transition flex items-center justify-between ${
                              sub.highlight
                                ? 'bg-vna-50/80 text-vna-700 font-bold hover:bg-vna-100'
                                : 'text-slate-700 font-medium hover:bg-slate-50 hover:text-vna-600'
                            }`}
                          >
                            <span>{sub.label}</span>
                            {sub.highlight && (
                              <span className="h-2 w-2 rounded-full bg-gold-500 shrink-0" />
                            )}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            {hasFlightInDraft && !location.pathname.startsWith('/booking/') && (
              <button
                type="button"
                onClick={() => navigate(ROUTES.BOOKING_PASSENGERS)}
                className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-gold-100 border border-gold-300 px-3 py-1.5 text-xs font-bold text-vna-900 hover:bg-gold-200 transition"
                title="Tiếp tục đặt chỗ đang dở"
              >
                <ShoppingBag className="h-3.5 w-3.5 text-gold-700" />
                <span>
                  {draft.outboundFlight?.originCode} → {draft.outboundFlight?.destinationCode}
                </span>
              </button>
            )}

            <span className="hidden sm:inline-flex items-center justify-center rounded-full bg-vna-500 text-white text-xs font-bold px-3 py-1.5">
              VI
            </span>

            {currentUser ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setUserDropdownOpen((v) => !v)}
                  className="inline-flex items-center gap-2 rounded-xl border border-vna-200 bg-vna-50 px-3 py-1.5 text-left hover:bg-vna-100 transition"
                >
                  <div className="h-7 w-7 rounded-full bg-vna-600 text-white flex items-center justify-center text-xs font-bold">
                    {currentUser.lastName.charAt(0)}
                  </div>
                  <div className="hidden sm:block leading-tight">
                    <div className="text-xs font-bold text-vna-900">{currentUser.fullNameDisplay}</div>
                    <div className="text-[10px] font-semibold text-vna-600 flex items-center gap-1">
                      <span>{currentAccount?.bonusMiles.toLocaleString('vi-VN')} dặm</span>
                      {activeReg && (
                        <span className="rounded bg-gold-200 px-1 text-gold-900">
                          {activeReg.programCode}
                        </span>
                      )}
                    </div>
                  </div>
                  <ChevronDown className="h-4 w-4 text-vna-600" />
                </button>

                {userDropdownOpen && (
                  <div
                    className="absolute right-0 top-full mt-2 w-64 rounded-2xl bg-white shadow-xl border border-slate-200 p-2 z-50"
                    onMouseLeave={() => setUserDropdownOpen(false)}
                  >
                    <div className="px-3 py-2 border-b border-slate-100 mb-1">
                      <div className="text-xs font-bold text-vna-900">{currentUser.fullNameDisplay}</div>
                      <div className="text-[11px] text-slate-500">
                        Số thẻ BSV: <span className="font-mono font-semibold">{currentAccount?.cardNumber}</span>
                      </div>
                    </div>
                    <Link
                      to={ROUTES.ACCOUNT_OVERVIEW}
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-slate-700 hover:bg-vna-50 hover:text-vna-700"
                    >
                      <UserIcon className="h-4 w-4" />
                      <span>Tài khoản Lotusmiles</span>
                    </Link>
                    <Link
                      to={ROUTES.ACCOUNT_LOTUSOCIETY}
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold text-vna-700 hover:bg-vna-50"
                    >
                      <Award className="h-4 w-4 text-gold-600" />
                      <span>Ưu đãi LotuSociety</span>
                    </Link>
                    <Link
                      to={ROUTES.ACCOUNT_BOOKINGS}
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-slate-700 hover:bg-vna-50 hover:text-vna-700"
                    >
                      <ShoppingBag className="h-4 w-4" />
                      <span>Lịch sử đặt vé</span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setUserDropdownOpen(false);
                        logout();
                        pushToast({ type: 'info', title: 'Đã đăng xuất tài khoản' });
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold text-rose-600 hover:bg-rose-50 mt-1 border-t border-slate-100"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>Đăng xuất</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openLoginModal()}
                  className="rounded-xl bg-vna-500 hover:bg-vna-600 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white transition"
                >
                  Đăng nhập
                </button>
                <button
                  type="button"
                  onClick={() => navigate(ROUTES.REGISTER)}
                  className="hidden sm:inline-flex rounded-xl border border-vna-500 text-vna-600 hover:bg-vna-50 px-3.5 py-2 text-xs sm:text-sm font-semibold transition"
                >
                  Đăng ký
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Menu Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-4 max-h-[75vh] overflow-y-auto">
            {navItems.map((nav) => (
              <div key={nav.key} className="space-y-1.5">
                <div className="text-xs font-bold uppercase tracking-wider text-vna-700 px-2">
                  {nav.label}
                </div>
                <div className="space-y-1">
                  {nav.items.map((sub, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleNavigate(sub.to, sub.info)}
                      className="w-full text-left px-3 py-2 rounded-xl text-sm font-medium text-slate-700 hover:bg-vna-50"
                    >
                      {sub.label}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </header>

      <InfoPreviewModal content={infoModal} onClose={() => setInfoModal(null)} />
    </>
  );
};
