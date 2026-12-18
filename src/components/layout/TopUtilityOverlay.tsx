import React, { useState } from 'react';
import { Bell, CheckCheck, Search, Sparkles, Tag } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { VNA_ASSETS } from '../../config/dsmLayoutConfig';
import { ROUTES } from '../../constants/routes';
import { useAuth } from '../../contexts/AuthContext';
import { useBooking } from '../../contexts/BookingContext';
import { useDemoControl } from '../../contexts/DemoControlContext';

interface TopUtilityOverlayProps {
  variant?: 'overlay' | 'inline';
}

export const TopUtilityOverlay: React.FC<TopUtilityOverlayProps> = ({ variant = 'overlay' }) => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { draft, updateSearchCriteria } = useBooking();
  const { dsmLayout, openLoginModal, pushToast } = useDemoControl();
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [readIds, setReadIds] = useState<Record<string, boolean>>({});

  const suggestions = [
    { label: 'Ưu đãi LotuStudents (Học sinh - Sinh viên)', to: '/lotusociety/lotustudents' },
    { label: 'Ưu đãi LotusYouth (12–25 tuổi)', to: '/lotusociety/lotusyouth' },
    { label: 'Ưu đãi LotuSociates (Doanh nghiệp)', to: '/lotusociety/lotusociates' },
    { label: 'Giá vé cho Người cao tuổi (Từ 60 tuổi)', to: ROUTES.SENIOR_OFFER },
    { label: 'Quản lý đặt chỗ (PNR)', to: ROUTES.MANAGE_BOOKING },
  ].filter((s) => !query.trim() || s.label.toLowerCase().includes(query.trim().toLowerCase()));

  const notifications = currentUser
    ? [
        {
          id: 'n1',
          badge: 'Săn vé Sinh viên',
          title: 'HAN → DAD giá từ 888.181 VND (-10% + Tặng 23kg)',
          desc: 'Đặt trực tiếp trên website để hưởng 0đ phí đổi vé lần đầu.',
          time: '12 phút trước',
          actionLabel: 'Săn vé ngay',
          onAction: () => {
            updateSearchCriteria({
              originCode: 'HAN',
              destinationCode: 'DAD',
              useLotuSociety: true,
            });
            setNotifOpen(false);
            navigate(ROUTES.BOOKING_FLIGHTS);
          },
        },
        {
          id: 'n2',
          badge: 'Nhắc lịch bay',
          title: 'Chặng HAN ⇄ SGN đang giảm giá khứ hồi cuối tuần',
          desc: 'Mở lại hành trình bạn vừa tìm kiếm để khóa chỗ giữ ưu đãi.',
          time: '2 giờ trước',
          actionLabel: 'Xem chuyến',
          onAction: () => {
            updateSearchCriteria({
              originCode: 'HAN',
              destinationCode: 'SGN',
              useLotuSociety: true,
            });
            setNotifOpen(false);
            navigate(ROUTES.BOOKING_FLIGHTS);
          },
        },
        {
          id: 'n3',
          badge: 'LotuSociety',
          title: 'Chia sẻ cho bạn bè để cả nhóm cùng giảm 10%',
          desc: 'Gửi link đăng ký nhanh 30 giây — bạn mới tự chọn chuyến bay & cộng 1.000 dặm.',
          time: 'Hôm nay',
          actionLabel: 'Mở LotuSociety',
          onAction: () => {
            setNotifOpen(false);
            navigate(ROUTES.ACCOUNT_LOTUSOCIETY);
          },
        },
      ]
    : [
        {
          id: 'p1',
          badge: 'Thông báo chung',
          title: 'LotuStudents: Giảm 10% + Tặng +01 kiện 23kg miễn phí',
          desc: 'Đăng nhập hoặc tạo tài khoản giữ suất 30 giây để nhận thông báo vé rẻ cá nhân.',
          time: 'Mới cập nhật',
          actionLabel: 'Đăng ký 30s',
          onAction: () => {
            setNotifOpen(false);
            navigate(ROUTES.REGISTER);
          },
        },
        {
          id: 'p2',
          badge: 'Kênh thông báo VNA',
          title: 'Nhận nhắc giá vé chặng yêu thích tập trung ngay tại đây',
          desc: 'Không làm phiền bằng pop-up hay quảng cáo chen ngang video.',
          time: 'Hôm nay',
          actionLabel: 'Đăng nhập',
          onAction: () => {
            setNotifOpen(false);
            openLoginModal();
          },
        },
      ];

  const unreadCount = notifications.filter((n) => !readIds[n.id]).length;

  const wrapperClass =
    variant === 'overlay'
      ? 'hidden sm:flex items-center justify-end gap-3 absolute top-6 left-0 right-0 max-w-[1340px] mx-auto px-4 sm:px-8 lg:px-12 z-30 pointer-events-none'
      : 'hidden sm:flex items-center justify-end gap-3 max-w-[1340px] mx-auto px-4 sm:px-8 lg:px-12 pt-5';

  return (
    <div className={wrapperClass}>
      {/* Global Search Box (.cmp-global-search-input: 290x40, rounded-[12px], border-[#bdbdbd]) */}
      <div className="relative pointer-events-auto">
        <div className="flex items-center rounded-[12px] bg-white h-[40px] w-[240px] md:w-[290px] px-3 border border-[#bdbdbd]">
          <Search className="h-4 w-4 text-[#525252] mr-2.5 shrink-0" />
          <input
            type="text"
            value={query}
            onFocus={() => setFocused(true)}
            onBlur={() => window.setTimeout(() => setFocused(false), 180)}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm kiếm"
            className="w-full text-[15px] text-[#292929] placeholder:text-[#656565] focus:outline-none bg-transparent"
          />
        </div>
        {focused && suggestions.length > 0 && (
          <div className="absolute left-0 right-0 top-full mt-1.5 rounded-[12px] bg-white shadow-[0_2px_8px_-2px_rgba(0,0,0,0.1)] border border-slate-200 p-1.5 z-50">
            {suggestions.map((s) => (
              <button
                key={s.to}
                type="button"
                onMouseDown={() => navigate(s.to)}
                className="w-full text-left px-3 py-2 rounded-lg text-xs text-[#292929] hover:bg-[#f2f7f9] hover:text-[#006885] font-medium"
              >
                {s.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Chuông Thông báo Tập trung (chỉ hiện khi Bản Mới bật showNotificationCenter) */}
      {dsmLayout.placements.showNotificationCenter && (
        <div className="relative pointer-events-auto">
          <button
            type="button"
            onClick={() => setNotifOpen((v) => !v)}
            className="h-[38px] w-[42px] rounded-full bg-[#006885] hover:bg-[#005066] flex items-center justify-center text-white shadow-xs relative transition"
            aria-label="Hộp thông báo ưu đãi & nhắc vé VNA"
            title="Hộp thông báo Săn vé & Nhắc lịch"
          >
            <Bell className="w-4 h-4 text-white" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 h-4 min-w-[16px] px-1 rounded-full bg-[#dba410] text-[#003240] text-[10px] font-extrabold flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 top-full mt-2 w-[min(350px,calc(100vw-24px))] rounded-[16px] bg-white shadow-[0_12px_32px_rgba(0,0,0,0.18)] border border-[#dbe6ea] overflow-hidden z-50 text-[#292929]">
              <div className="bg-[#006885] text-white px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-[#f1c11e]" />
                  <div>
                    <div className="text-[13px] font-bold">Thông báo VNA &amp; Săn ưu đãi</div>
                    <div className="text-[10.5px] text-white/80">
                      {currentUser
                        ? `Tài khoản: ${currentUser.fullNameDisplay}`
                        : 'Đăng nhập để mở thông báo cá nhân hóa'}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const next: Record<string, boolean> = {};
                    notifications.forEach((n) => {
                      next[n.id] = true;
                    });
                    setReadIds(next);
                    pushToast({ type: 'info', title: 'Đã đánh dấu đã đọc tất cả thông báo' });
                  }}
                  className="text-[10.5px] text-[#f1c11e] hover:underline inline-flex items-center gap-1"
                >
                  <CheckCheck className="h-3.5 w-3.5" />
                  Đọc hết
                </button>
              </div>

              <div className="divide-y divide-slate-100 max-h-[340px] overflow-y-auto">
                {notifications.map((item) => {
                  const isRead = !!readIds[item.id];
                  return (
                    <div
                      key={item.id}
                      className={`p-3.5 space-y-1.5 transition ${
                        isRead ? 'bg-white' : 'bg-[#f2f7f9]/80'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-[10.5px]">
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#cce1e7] text-[#005066] px-2 py-0.5 font-bold">
                          <Tag className="h-2.5 w-2.5" />
                          {item.badge}
                        </span>
                        <span className="text-slate-400">{item.time}</span>
                      </div>
                      <div className="text-[12.5px] font-bold text-[#292929] leading-snug">
                        {item.title}
                      </div>
                      <p className="text-[11.5px] text-[#555555] leading-relaxed">{item.desc}</p>
                      <div className="pt-1 flex justify-end">
                        <button
                          type="button"
                          onClick={item.onAction}
                          className="rounded-lg bg-[#006885] hover:bg-[#005066] px-3 py-1 text-[11px] font-semibold text-white transition"
                        >
                          {item.actionLabel}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Flag + VI Pill (.cmp-language-navigation-button: 78x38 rounded-[24px]) */}
      <button
        type="button"
        onClick={() => navigate(ROUTES.HOME)}
        className="pointer-events-auto h-[38px] w-[78px] rounded-[24px] bg-[#006885] hover:bg-[#005066] px-3 flex items-center justify-between text-white shadow-xs transition"
        title="Thị trường Việt Nam (VND)"
      >
        <img
          src={VNA_ASSETS.VN_FLAG}
          alt="VN"
          referrerPolicy="no-referrer"
          className="w-[31px] h-[22px] object-cover rounded-[2px]"
        />
        <span className="text-[15px] font-semibold leading-none">vi</span>
      </button>

      {/* Shopping Cart Pill (48x38 rounded-full bg-[#006885]) */}
      <button
        type="button"
        onClick={() =>
          navigate(draft.outboundFlight ? ROUTES.BOOKING_PASSENGERS : ROUTES.BOOKING_FLIGHTS)
        }
        className="pointer-events-auto h-[38px] w-[48px] rounded-full bg-[#006885] hover:bg-[#005066] flex items-center justify-center text-white shadow-xs relative transition"
        aria-label="Giỏ hàng đặt vé"
      >
        <img
          src={VNA_ASSETS.CART_SOLID_ICON}
          alt="Giỏ hàng"
          referrerPolicy="no-referrer"
          className="w-4 h-4 brightness-0 invert"
        />
        {draft.outboundFlight && (
          <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-[#dba410] text-[#003240] text-[10px] font-extrabold flex items-center justify-center">
            1
          </span>
        )}
      </button>
    </div>
  );
};
