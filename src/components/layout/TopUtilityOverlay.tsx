import React, { useEffect, useRef, useState } from 'react';
import { Bell, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { VNA_ASSETS } from '../../config/dsmLayoutConfig';
import { ROUTES } from '../../constants/routes';
import { useAuth } from '../../contexts/AuthContext';
import { useBooking } from '../../contexts/BookingContext';
import { useDemoControl } from '../../contexts/DemoControlContext';

interface TopUtilityOverlayProps {
  variant?: 'overlay' | 'inline' | 'embedded';
}

export const TopUtilityOverlay: React.FC<TopUtilityOverlayProps> = ({ variant = 'overlay' }) => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { draft, bookings, updateSearchCriteria } = useBooking();
  const { dsmLayout, openLoginModal, pushToast } = useDemoControl();
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [readIds, setReadIds] = useState<Record<string, boolean>>({});
  const notifWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!notifOpen && !focused) return;

    const handleMouseDown = (e: MouseEvent) => {
      if (notifOpen && notifWrapRef.current && !notifWrapRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setNotifOpen(false);
        setFocused(false);
      }
    };

    document.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [notifOpen, focused]);

  const readyHoldBookings = bookings.filter((b) => b.status === 'HOLD_READY_TO_PAY');
  const rejectedHoldBookings = bookings.filter((b) => b.status === 'HOLD_REJECTED');

  const holdNotifications = [
    ...readyHoldBookings.map((b) => ({
      id: `hold_ready_${b.pnrCode}`,
      title: `Mã ${b.pnrCode} đã duyệt đạt`,
      desc: 'Thanh toán ngay để xuất vé theo mức giá ưu đãi.',
      time: 'Vừa xong',
      actionLabel: 'Thanh toán',
      onAction: () => {
        setNotifOpen(false);
        navigate(`/booking/confirmation/${b.pnrCode}`);
      },
    })),
    ...rejectedHoldBookings.map((b) => ({
      id: `hold_rej_${b.pnrCode}`,
      title: `Mã ${b.pnrCode} cần bổ sung hồ sơ`,
      desc: 'Ghế vẫn được giữ. Bổ sung ảnh hoặc chọn loại giá khác.',
      time: 'Vừa xong',
      actionLabel: 'Xử lý',
      onAction: () => {
        setNotifOpen(false);
        navigate(`/booking/confirmation/${b.pnrCode}`);
      },
    })),
  ];

  const suggestions = [
    { label: 'Ưu đãi LotuStudents (Học sinh - Sinh viên)', to: '/lotusociety/lotustudents' },
    { label: 'Ưu đãi LotusYouth (12–25 tuổi)', to: '/lotusociety/lotusyouth' },
    { label: 'Ưu đãi LotuSociates (Doanh nghiệp)', to: '/lotusociety/lotusociates' },
    { label: 'Giá vé cho Người cao tuổi (Từ 60 tuổi)', to: ROUTES.SENIOR_OFFER },
    { label: 'Quản lý đặt chỗ (PNR)', to: ROUTES.MANAGE_BOOKING },
  ].filter((s) => !query.trim() || s.label.toLowerCase().includes(query.trim().toLowerCase()));

  const notifications = currentUser
    ? [
        ...holdNotifications,
        {
          id: 'n1',
          title: 'HAN → DAD có giá ưu đãi nhóm',
          desc: 'Áp dụng đúng chính sách của nhóm khách đã xác thực.',
          time: '12p trước',
          actionLabel: 'Xem chuyến',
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
          title: 'Lịch bay cuối tuần HAN ⇄ SGN',
          desc: 'Mở lại hành trình vừa tìm để tiếp tục đặt vé nhanh.',
          time: '2g trước',
          actionLabel: 'Xem chuyến',
          onAction: () => {
            updateSearchCriteria({
              originCode: 'HAN',
              destinationCode: 'SGN',
              useLotuSociety: false,
            });
            setNotifOpen(false);
            navigate(ROUTES.BOOKING_FLIGHTS);
          },
        },
        {
          id: 'n3',
          title: 'Quản lý hồ sơ LotuSociety',
          desc: 'Theo dõi trạng thái xác thực và mã ưu đãi mua lại.',
          time: 'Hôm nay',
          actionLabel: 'Mở hồ sơ',
          onAction: () => {
            setNotifOpen(false);
            navigate(ROUTES.ACCOUNT_LOTUSOCIETY);
          },
        },
      ]
    : [
        {
          id: 'p1',
          title: 'Ưu đãi theo nhóm khách hàng',
          desc: 'Chọn nhóm đối tượng ở khung tìm vé để xem giá trước.',
          time: 'Mới',
          actionLabel: 'Đăng ký nhanh',
          onAction: () => {
            setNotifOpen(false);
            navigate(ROUTES.REGISTER);
          },
        },
        {
          id: 'p2',
          title: 'Thông báo duyệt hồ sơ tập trung',
          desc: 'Nhận kết quả xác thực và mở thẳng bước thanh toán.',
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
      ? 'hidden sm:flex items-center justify-end gap-2.5 absolute top-6 left-0 right-0 max-w-[1340px] mx-auto px-4 sm:px-8 lg:px-12 z-40 pointer-events-none'
      : variant === 'embedded'
        ? 'hidden sm:flex items-center justify-end gap-2.5 ml-auto relative z-40'
        : 'hidden sm:flex items-center justify-end gap-2.5 max-w-[1340px] mx-auto px-4 sm:px-8 pt-4 relative z-40';

  return (
    <div className={wrapperClass}>
      {/* Global Search Box */}
      <div className="relative pointer-events-auto">
        <div className="flex items-center rounded-[12px] bg-white h-[40px] w-[220px] md:w-[270px] px-3 border border-[#bdbdbd]">
          <Search className="h-4 w-4 text-[#525252] mr-2.5 shrink-0" />
          <input
            type="text"
            value={query}
            onFocus={() => setFocused(true)}
            onBlur={() => window.setTimeout(() => setFocused(false), 180)}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm kiếm"
            className="w-full text-[14.5px] text-[#292929] placeholder:text-[#656565] focus:outline-none bg-transparent"
          />
        </div>
        {focused && suggestions.length > 0 && (
          <div className="absolute left-0 right-0 top-full mt-1.5 rounded-[12px] bg-white shadow-[0_6px_20px_rgba(0,50,64,0.12)] border border-[#d6e4e8] p-1.5 z-50">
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

      {/* Right Utility Cluster (anchored so notification popover aligns cleanly with right edge) */}
      <div ref={notifWrapRef} className="relative flex items-center gap-2.5 pointer-events-auto">
        {dsmLayout.placements.showNotificationCenter && (
          <button
            type="button"
            onClick={() => setNotifOpen((v) => !v)}
            className="h-[38px] w-[42px] rounded-full bg-[#006885] hover:bg-[#005066] flex items-center justify-center text-white shadow-xs relative transition"
            aria-label="Hộp thông báo"
            aria-expanded={notifOpen}
            title="Thông báo"
          >
            <Bell className="w-4 h-4 text-white" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 h-4 min-w-[16px] px-1 rounded-full bg-[#dba410] text-[#003240] text-[10px] font-extrabold flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>
        )}

        {/* Flag + VI Pill */}
        <button
          type="button"
          onClick={() => navigate(ROUTES.HOME)}
          className="h-[38px] w-[78px] rounded-[24px] bg-[#006885] hover:bg-[#005066] px-3 flex items-center justify-between text-white shadow-xs transition"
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

        {/* Shopping Cart Pill */}
        <button
          type="button"
          onClick={() =>
            navigate(draft.outboundFlight ? ROUTES.BOOKING_PASSENGERS : ROUTES.BOOKING_FLIGHTS)
          }
          className="h-[38px] w-[48px] rounded-full bg-[#006885] hover:bg-[#005066] flex items-center justify-center text-white shadow-xs relative transition"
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

        {/* Compact, Clean Notification Popover */}
        {dsmLayout.placements.showNotificationCenter && notifOpen && (
          <div
            role="dialog"
            aria-label="Danh sách thông báo"
            className="absolute right-0 top-full mt-2.5 w-[336px] rounded-[14px] bg-white shadow-[0_12px_28px_rgba(0,50,64,0.16)] border border-[#cfe0e6] overflow-visible z-50 text-[#292929]"
          >
            {/* Pointer aligned to center of Bell button */}
            <span
              aria-hidden="true"
              className="absolute right-[161px] -top-[6px] h-3 w-3 rotate-45 bg-[#f8fbfc] border-l border-t border-[#cfe0e6]"
            />

            <div className="relative z-10 px-4 py-2.5 bg-[#f8fbfc] border-b border-[#e6eff2] rounded-t-[14px] flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-[13px] font-bold text-[#005066]">Thông báo</span>
                {unreadCount > 0 && (
                  <span className="rounded-full bg-[#e6eff2] text-[#006885] px-1.5 py-0.5 text-[10px] font-bold leading-none">
                    {unreadCount}
                  </span>
                )}
              </div>
              {unreadCount > 0 && (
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
                  className="text-[11px] font-semibold text-[#006885] hover:underline"
                >
                  Đánh dấu đã đọc
                </button>
              )}
            </div>

            <div className="divide-y divide-[#eef3f5] max-h-[360px] overflow-y-auto rounded-b-[14px]">
              {notifications.map((item) => {
                const isRead = !!readIds[item.id];
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setReadIds((prev) => ({ ...prev, [item.id]: true }));
                      item.onAction();
                    }}
                    className={`w-full text-left px-4 py-2.5 hover:bg-[#f2f7f9] transition block ${
                      isRead ? 'bg-white' : 'bg-[#f6fbfd]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        {!isRead && (
                          <span className="h-1.5 w-1.5 rounded-full bg-[#006885] shrink-0" />
                        )}
                        <span className="text-[12.5px] font-semibold text-[#1d2939] truncate">
                          {item.title}
                        </span>
                      </div>
                      <span className="text-[10.5px] text-[#75848e] shrink-0">{item.time}</span>
                    </div>
                    <p className="text-[11.5px] text-[#55636d] mt-0.5 leading-snug line-clamp-2">
                      {item.desc}
                    </p>
                    <span className="inline-block mt-1 text-[11px] font-semibold text-[#006885]">
                      {item.actionLabel} ›
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
