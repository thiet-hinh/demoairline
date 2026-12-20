import React, { useEffect, useRef, useState } from 'react';
import { Bell, Plane, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { VNA_ASSETS } from '../../config/dsmLayoutConfig';
import { LOTUS_PROGRAMS } from '../../constants/lotusPrograms';
import { ROUTES } from '../../constants/routes';
import { useAuth } from '../../contexts/AuthContext';
import { useBooking } from '../../contexts/BookingContext';
import { useDemoControl } from '../../contexts/DemoControlContext';
import { useLotuSociety } from '../../contexts/LotuSocietyContext';
import { getTotalPassengers } from '../../services/flightPricingEngine';
import { formatDateVN } from '../../utils/dateUtils';
import { formatVND } from '../../utils/formatters';

interface UtilityActionClusterProps {
  showFlag?: boolean;
  showCart?: boolean;
  compact?: boolean;
}

interface DynamicNotificationItem {
  id: string;
  title: string;
  desc: string;
  time: string;
  actionLabel: string;
  onAction: () => void;
}

export const UtilityActionCluster: React.FC<UtilityActionClusterProps> = ({
  showFlag = true,
  showCart = true,
  compact = false,
}) => {
  const navigate = useNavigate();
  const { currentUser, currentAccount } = useAuth();
  const { draft, bookings, computeDraftTotals, clearSelectedFlights } = useBooking();
  const {
    dsmLayout,
    openLoginModal,
    pushToast,
    readNotificationIds,
    markNotificationRead,
    markAllNotificationsRead,
  } = useDemoControl();
  const { registrations } = useLotuSociety();

  const [openMenu, setOpenMenu] = useState<'NOTIF' | 'CART' | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  const isEnhanced = dsmLayout.activePreset !== 'VNA_CURRENT';
  const showBell = dsmLayout.placements.showNotificationCenter;

  useEffect(() => {
    if (!openMenu) return;

    const handleMouseDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenMenu(null);
    };

    document.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [openMenu]);

  const sc = draft.searchCriteria;
  const totalPax = getTotalPassengers(sc.passengers);
  const hasOutbound = !!draft.outboundFlight && !!draft.outboundFare;
  const needsInbound = sc.tripType === 'ROUND_TRIP' && (!draft.inboundFlight || !draft.inboundFare);
  const totals = hasOutbound ? computeDraftTotals() : null;

  const accountBookings = currentAccount
    ? bookings.filter((b) => b.accountId === currentAccount.id)
    : [];

  const heldBookings = accountBookings.filter(
    (b) =>
      b.status === 'HOLD_READY_TO_PAY' ||
      b.status === 'HOLD_PENDING_VERIFY' ||
      b.status === 'HOLD_REJECTED'
  );

  const userRegs = currentAccount
    ? registrations.filter(
        (r) => r.accountId === currentAccount.id && r.status !== 'NOT_ENROLLED'
      )
    : [];

  // Danh sách thông báo động hoàn toàn từ trạng thái thật của phiên làm việc
  const notifications: DynamicNotificationItem[] = [];

  if (currentUser && currentAccount) {
    // 1. Đơn giữ chỗ 24h
    for (const b of heldBookings) {
      if (b.status === 'HOLD_READY_TO_PAY') {
        notifications.push({
          id: `hold_ready_${b.pnrCode}`,
          title: `Mã đặt chỗ ${b.pnrCode} đã được duyệt ưu đãi`,
          desc: `${b.outboundFlight.originCode} → ${b.outboundFlight.destinationCode} • Thanh toán ngay để xuất vé.`,
          time: 'Mới',
          actionLabel: 'Thanh toán ngay',
          onAction: () => {
            setOpenMenu(null);
            navigate(`/booking/confirmation/${b.pnrCode}`);
          },
        });
      } else if (b.status === 'HOLD_REJECTED') {
        notifications.push({
          id: `hold_rej_${b.pnrCode}`,
          title: `Mã đặt chỗ ${b.pnrCode} cần bổ sung hồ sơ`,
          desc: 'Ghế vẫn được giữ. Bổ sung giấy tờ hoặc chuyển loại giá.',
          time: 'Cần xử lý',
          actionLabel: 'Xử lý ngay',
          onAction: () => {
            setOpenMenu(null);
            navigate(`/booking/confirmation/${b.pnrCode}`);
          },
        });
      } else if (b.status === 'HOLD_PENDING_VERIFY') {
        notifications.push({
          id: `hold_pending_${b.pnrCode}`,
          title: `Đang giữ chỗ mã ${b.pnrCode} (24 giờ)`,
          desc: `${b.outboundFlight.originCode} → ${b.outboundFlight.destinationCode} • Chờ kết quả xét duyệt.`,
          time: 'Đang giữ',
          actionLabel: 'Xem mã giữ chỗ',
          onAction: () => {
            setOpenMenu(null);
            navigate(`/booking/confirmation/${b.pnrCode}`);
          },
        });
      }
    }

    // 2. Hồ sơ LotuSociety của tài khoản hiện tại
    for (const reg of userRegs) {
      const prog = LOTUS_PROGRAMS[reg.programCode];
      if (reg.status === 'PENDING') {
        notifications.push({
          id: `reg_pending_${reg.programCode}`,
          title: `Hồ sơ ${prog.name} đang chờ xét duyệt`,
          desc: hasOutbound
            ? `Hành trình ${sc.originCode} → ${sc.destinationCode} đang được lưu sẵn trong giỏ hàng.`
            : 'Kết quả xét duyệt sẽ hiển thị ngay tại đây và qua email.',
          time: 'Đang duyệt',
          actionLabel: 'Theo dõi hồ sơ',
          onAction: () => {
            setOpenMenu(null);
            navigate(`/account/lotusociety/${prog.slug}`);
          },
        });
      } else if (
        reg.status === 'EXPIRED' ||
        reg.status === 'REJECTED' ||
        reg.status === 'UPLOAD_UNKNOWN'
      ) {
        notifications.push({
          id: `reg_update_${reg.programCode}_${reg.status}`,
          title: `Hồ sơ ${prog.name} cần cập nhật`,
          desc: reg.rejectionReason || 'Vui lòng cập nhật giấy tờ mới để tiếp tục hưởng ưu đãi.',
          time: 'Cần chú ý',
          actionLabel: 'Cập nhật ngay',
          onAction: () => {
            setOpenMenu(null);
            navigate(`/lotusociety/${prog.slug}?enroll=1`);
          },
        });
      } else if (reg.status === 'VERIFIED') {
        notifications.push({
          id: `reg_verified_${reg.programCode}`,
          title: `Ưu đãi ${prog.name} đang hiệu lực`,
          desc: reg.expiresAt
            ? `Hiệu lực đến ${formatDateVN(reg.expiresAt)}. Chọn chuyến bay để đặt vé ngay.`
            : 'Chọn chuyến bay để áp dụng ưu đãi trực tiếp.',
          time: 'Đang hoạt động',
          actionLabel: 'Đặt vé ưu đãi',
          onAction: () => {
            setOpenMenu(null);
            navigate(`/lotusociety/${prog.slug}`);
          },
        });
      }
    }

    // 3. Vé ưu đãi đã xuất có mã giảm 20% chuyến tiếp theo
    const rewardBooking = accountBookings.find(
      (b) => b.status === 'CONFIRMED' && b.appliedPrivilege.type === 'LOTUSOCIETY'
    );
    if (rewardBooking) {
      notifications.push({
        id: `reward_${rewardBooking.pnrCode}`,
        title: `Mã ưu đãi 20% tiếp theo: LOTUS20-${rewardBooking.pnrCode}`,
        desc: 'Áp dụng sau khi hoàn thành chuyến bay đủ điều kiện.',
        time: 'Ưu đãi',
        actionLabel: 'Xem vé điện tử',
        onAction: () => {
          setOpenMenu(null);
          navigate(`/booking/confirmation/${rewardBooking.pnrCode}`);
        },
      });
    }
  }

  // Fallback gọn khi khách chưa đăng nhập hoặc tài khoản chưa có hoạt động
  if (notifications.length === 0) {
    notifications.push(
      {
        id: 'default_groups',
        title: 'Ưu đãi theo nhóm khách hàng',
        desc: 'Khám phá đặc quyền cho Sinh viên, Khách trẻ, Doanh nghiệp và Người cao tuổi 60+.',
        time: 'Thông tin',
        actionLabel: 'Xem ưu đãi',
        onAction: () => {
          setOpenMenu(null);
          navigate(ROUTES.LOTUSOCIETY_HUB);
        },
      },
      {
        id: 'default_manage',
        title: 'Tra cứu & Quản lý đặt chỗ',
        desc: 'Xem thông tin hành trình, đổi ngày bay hoặc kiểm tra điều kiện vé bằng mã PNR.',
        time: 'Hỗ trợ',
        actionLabel: 'Tra cứu PNR',
        onAction: () => {
          setOpenMenu(null);
          navigate(ROUTES.MANAGE_BOOKING);
        },
      }
    );
    if (!currentUser) {
      notifications.push({
        id: 'default_login',
        title: 'Đăng nhập để đồng bộ thông báo',
        desc: 'Theo dõi trạng thái hồ sơ ưu đãi và các mã giữ chỗ ngay tại đây.',
        time: 'Tài khoản',
        actionLabel: 'Đăng nhập',
        onAction: () => {
          setOpenMenu(null);
          openLoginModal();
        },
      });
    }
  }

  const unreadCount = notifications.filter((n) => !readNotificationIds[n.id]).length;
  const cartBadgeCount = (hasOutbound ? 1 : 0) + heldBookings.length;

  const handleLegacyCartClick = () => {
    if (!hasOutbound) {
      navigate(ROUTES.BOOK_TICKETS);
    } else if (needsInbound) {
      navigate(sc.useLotuSociety ? ROUTES.BOOKING_FLIGHTS : ROUTES.BOOKING_AVAILABILITY);
    } else {
      navigate(ROUTES.BOOKING_CART);
    }
  };

  const handleCartPrimaryAction = () => {
    setOpenMenu(null);
    if (!hasOutbound) {
      navigate(ROUTES.BOOK_TICKETS);
      return;
    }
    if (needsInbound) {
      navigate(sc.useLotuSociety ? ROUTES.BOOKING_FLIGHTS : ROUTES.BOOKING_AVAILABILITY);
      return;
    }
    if (draft.passengers.length > 0) {
      navigate(ROUTES.BOOKING_REVIEW);
      return;
    }
    navigate(ROUTES.BOOKING_CART);
  };

  const btnSizeClass = compact
    ? 'h-[34px] w-[36px]'
    : 'h-[38px] w-[42px]';
  const cartSizeClass = compact
    ? 'h-[34px] w-[36px]'
    : 'h-[38px] w-[48px]';
  const btnBgClass = compact
    ? 'bg-[#005066] hover:bg-[#003e50]'
    : 'bg-[#006885] hover:bg-[#005066]';

  return (
    <div
      ref={wrapRef}
      className="relative flex items-center gap-2 sm:gap-2.5 pointer-events-auto shrink-0"
    >
      {/* Bell / Thông báo đồng bộ toàn cục */}
      {showBell && (
        <button
          type="button"
          onClick={() => setOpenMenu((m) => (m === 'NOTIF' ? null : 'NOTIF'))}
          className={`${btnSizeClass} rounded-full ${btnBgClass} flex items-center justify-center text-white shadow-xs relative transition`}
          aria-label="Hộp thông báo"
          aria-expanded={openMenu === 'NOTIF'}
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
      {showFlag && (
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
      )}

      {/* Giỏ hàng đồng bộ toàn cục */}
      {showCart && (
        <button
          type="button"
          onClick={() => {
            if (!isEnhanced) {
              handleLegacyCartClick();
              return;
            }
            setOpenMenu((m) => (m === 'CART' ? null : 'CART'));
          }}
          className={`${cartSizeClass} rounded-full ${btnBgClass} flex items-center justify-center text-white shadow-xs relative transition`}
          aria-label="Giỏ hàng đặt vé"
          aria-expanded={isEnhanced ? openMenu === 'CART' : undefined}
          title="Giỏ hàng đặt vé"
        >
          <img
            src={VNA_ASSETS.CART_SOLID_ICON}
            alt="Giỏ hàng"
            referrerPolicy="no-referrer"
            className="w-4 h-4 brightness-0 invert"
          />
          {cartBadgeCount > 0 && (
            <span className="absolute -top-1 -right-1 h-4 min-w-[16px] px-1 rounded-full bg-[#dba410] text-[#003240] text-[10px] font-extrabold flex items-center justify-center">
              {cartBadgeCount}
            </span>
          )}
        </button>
      )}

      {/* Popover Thông báo */}
      {showBell && openMenu === 'NOTIF' && (
        <div
          role="dialog"
          aria-label="Danh sách thông báo"
          className="absolute right-0 top-full mt-2.5 w-[310px] sm:w-[344px] max-w-[calc(100vw-24px)] rounded-[14px] bg-white shadow-[0_12px_28px_rgba(0,50,64,0.16)] border border-[#cfe0e6] overflow-hidden z-[60] text-[#292929]"
        >
          <div className="px-4 py-2.5 bg-[#f8fbfc] border-b border-[#e6eff2] flex items-center justify-between gap-2">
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
                  markAllNotificationsRead(notifications.map((n) => n.id));
                  pushToast({ type: 'info', title: 'Đã đánh dấu đã đọc tất cả thông báo' });
                }}
                className="text-[11px] font-semibold text-[#006885] hover:underline"
              >
                Đánh dấu đã đọc
              </button>
            )}
          </div>

          <div className="divide-y divide-[#eef3f5] max-h-[360px] overflow-y-auto">
            {notifications.map((item) => {
              const isRead = !!readNotificationIds[item.id];
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    markNotificationRead(item.id);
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

      {/* Popover Giỏ hàng thông minh */}
      {isEnhanced && showCart && openMenu === 'CART' && (
        <div
          role="dialog"
          aria-label="Giỏ hàng đặt vé"
          className="absolute right-0 top-full mt-2.5 w-[310px] sm:w-[360px] max-w-[calc(100vw-24px)] rounded-[14px] bg-white shadow-[0_12px_28px_rgba(0,50,64,0.16)] border border-[#cfe0e6] overflow-hidden z-[60] text-[#292929]"
        >
          <div className="px-4 py-2.5 bg-[#f8fbfc] border-b border-[#e6eff2] flex items-center justify-between gap-2">
            <span className="text-[13px] font-bold text-[#005066]">Giỏ hàng đặt vé</span>
            {cartBadgeCount > 0 && (
              <span className="rounded-full bg-[#e6eff2] text-[#006885] px-2 py-0.5 text-[10.5px] font-bold leading-none">
                {cartBadgeCount} mục
              </span>
            )}
          </div>

          <div className="p-4 space-y-4 max-h-[420px] overflow-y-auto text-[12.5px]">
            {!hasOutbound && heldBookings.length === 0 ? (
              <div className="text-center py-4 space-y-3">
                <p className="text-[#55636d]">Chưa có chuyến bay nào trong giỏ hàng.</p>
                <div className="flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setOpenMenu(null);
                      navigate(ROUTES.BOOK_TICKETS);
                    }}
                    className="rounded-lg bg-[#006885] hover:bg-[#005066] text-white px-3.5 py-2 text-xs font-semibold"
                  >
                    Tìm chuyến bay
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setOpenMenu(null);
                      navigate(ROUTES.MANAGE_BOOKING);
                    }}
                    className="rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-[#292929] px-3.5 py-2 text-xs font-semibold"
                  >
                    Quản lý đặt chỗ
                  </button>
                </div>
              </div>
            ) : (
              <>
                {/* Khối 1: Hành trình đang chọn */}
                {hasOutbound && draft.outboundFlight && draft.outboundFare && (
                  <div className="rounded-xl bg-[#f8fbfc] border border-[#dbe6ea] p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[#005066] flex items-center gap-1.5">
                        <Plane className="h-3.5 w-3.5" />
                        <span>
                          {draft.outboundFlight.originCode} → {draft.outboundFlight.destinationCode}
                        </span>
                      </span>
                      <span className="text-[11px] text-[#55636d]">
                        {totalPax} khách • {sc.tripType === 'ROUND_TRIP' ? 'Khứ hồi' : 'Một chiều'}
                      </span>
                    </div>

                    <div className="text-[12px] text-[#334155] space-y-1">
                      <div>
                        <strong>Chiều đi:</strong> {draft.outboundFlight.flightNumber} •{' '}
                        {formatDateVN(draft.outboundFlight.departureDate)} (
                        {draft.outboundFlight.departureTime})
                      </div>
                      {sc.tripType === 'ROUND_TRIP' && (
                        <div>
                          <strong>Chiều về:</strong>{' '}
                          {draft.inboundFlight ? (
                            <>
                              {draft.inboundFlight.flightNumber} •{' '}
                              {formatDateVN(draft.inboundFlight.departureDate)} (
                              {draft.inboundFlight.departureTime})
                            </>
                          ) : (
                            <span className="text-[#9b5d0d] font-medium">
                              Chưa chọn chuyến chiều về
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    {totals?.outboundEval &&
                      totals.outboundEval.appliedPrivilege.type !== 'NONE' && (
                        <div className="text-[11.5px] font-semibold text-[#006885]">
                          {totals.outboundEval.appliedPrivilege.label}
                        </div>
                      )}

                    {totals && (
                      <div className="flex items-center justify-between pt-2 border-t border-[#e2edf1]">
                        <span className="text-[#55636d] text-[12px]">Tổng tạm tính</span>
                        <strong className="text-[14px] text-[#005066]">
                          {formatVND(totals.grandTotalVND)}
                        </strong>
                      </div>
                    )}

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={handleCartPrimaryAction}
                        className="flex-1 rounded-lg bg-[#006885] hover:bg-[#005066] text-white py-2 px-3 text-xs font-bold transition"
                      >
                        {needsInbound
                          ? 'Chọn tiếp chuyến chiều về'
                          : 'Xem giỏ hàng & Tiếp tục'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          clearSelectedFlights();
                          pushToast({ type: 'info', title: 'Đã xóa hành trình đang chọn' });
                        }}
                        aria-label="Xóa lựa chọn"
                        title="Xóa lựa chọn"
                        className="rounded-lg border border-slate-300 bg-white hover:bg-rose-50 hover:border-rose-300 hover:text-rose-700 p-2 text-slate-500 transition"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                )}

                {/* Khối 2: Mã giữ chỗ đang chờ thanh toán / xét duyệt */}
                {heldBookings.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#55636d]">
                      Mã đặt chỗ đang giữ ({heldBookings.length})
                    </div>
                    {heldBookings.map((b) => {
                      const statusLabel =
                        b.status === 'HOLD_READY_TO_PAY'
                          ? 'Đã duyệt — Chờ thanh toán'
                          : b.status === 'HOLD_REJECTED'
                            ? 'Cần bổ sung hồ sơ'
                            : 'Đang giữ chỗ 24 giờ';
                      return (
                        <div
                          key={b.pnrCode}
                          className="rounded-xl border border-[#dbe6ea] bg-white p-3 space-y-1.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono font-bold text-[#005066]">
                              {b.pnrCode}
                            </span>
                            <span className="text-[11px] font-semibold text-[#334155]">
                              {statusLabel}
                            </span>
                          </div>
                          <div className="text-[11.5px] text-[#55636d]">
                            {b.outboundFlight.originCode} → {b.outboundFlight.destinationCode} •{' '}
                            {formatDateVN(b.outboundFlight.departureDate)}
                          </div>
                          <div className="flex items-center justify-between pt-1">
                            <strong className="text-[12.5px] text-[#292929]">
                              {formatVND(b.pricing.grandTotalVND)}
                            </strong>
                            <button
                              type="button"
                              onClick={() => {
                                setOpenMenu(null);
                                navigate(`/booking/confirmation/${b.pnrCode}`);
                              }}
                              className="text-[11.5px] font-bold text-[#006885] hover:underline"
                            >
                              Mở mã {b.pnrCode} ›
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
