import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import flowDocHtml from '../../../docs/Tai_Lieu_Mo_Ta_Luong_Va_2_Ban_Toi_Uu_LotuStudents.html?raw';
import { ROUTES } from '../../constants/routes';
import { useAuth } from '../../contexts/AuthContext';
import { useBooking } from '../../contexts/BookingContext';
import { useDemoControl } from '../../contexts/DemoControlContext';
import { useLotuSociety } from '../../contexts/LotuSocietyContext';
import { LotusProgramCode, VerificationStatus } from '../../types';
import { calculateAgeAtDate, getTodayISO } from '../../utils/dateUtils';

export const DemoControlDrawer: React.FC = () => {
  const {
    isDemoDrawerOpen,
    setDemoDrawerOpen,
    dsmLayout,
    versionTier,
    selectVersionTier,
    simulatedSessionExpired,
    setSimulatedSessionExpired,
    updatePlacement,
    moveHomepageSection,
    toggleHomepageSection,
    resetAllDemo,
    pushToast,
  } = useDemoControl();
  const { users, accounts, currentUser, quickLoginPersona, logout } = useAuth();
  const { registrations, forceSetRegistrationStatus } = useLotuSociety();

  const navigate = useNavigate();
  const { bookings, updateSearchCriteria, reviewHeldBookingByStaff } = useBooking();
  const [tab, setTab] = useState<'CHECKS' | 'PERSONA' | 'VERIFY'>('CHECKS');
  const [hideFab, setHideFab] = useState(false);
  const [isDocOpen, setIsDocOpen] = useState(false);

  useEffect(() => {
    if (!isDocOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsDocOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isDocOpen]);

  const priorityHoldBookings = bookings.filter((b) => b.status === 'HOLD_PENDING_VERIFY');

  const handleSelectTier = (tier: 'OLD' | 'NEW_V1' | 'NEW_V2') => {
    selectVersionTier(tier);
  };

  const currentAccount = currentUser
    ? accounts.find((a) => a.userId === currentUser.id) || null
    : null;

  const handleForceStatus = (programCode: LotusProgramCode, status: VerificationStatus) => {
    forceSetRegistrationStatus(programCode, status);
    pushToast({
      type: status === 'VERIFIED' ? 'success' : 'info',
      title: `Đã cập nhật trạng thái ${programCode}`,
      description: `Trạng thái mới: ${status}`,
    });
  };

  return (
    <>
      {!isDemoDrawerOpen && (
        <div className="fixed bottom-3 right-3 sm:bottom-4 sm:right-4 z-50 flex items-center gap-1.5 max-w-[calc(100vw-24px)]">
          {!hideFab ? (
            <div className="inline-flex items-center rounded-full bg-[#003240]/95 backdrop-blur-xs text-white shadow-xl border border-[#dba410]/60 overflow-hidden">
              <div className="inline-flex items-center p-0.5 gap-0.5 border-r border-white/15">
                {(
                  [
                    { key: 'OLD' as const, label: 'Bản Cũ' },
                    { key: 'NEW_V1' as const, label: 'Bản Mới 1' },
                    { key: 'NEW_V2' as const, label: 'Bản Mới 2' },
                  ]
                ).map((item) => {
                  const active = versionTier === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => handleSelectTier(item.key)}
                      className={`rounded-full px-2.5 sm:px-3 py-1.5 text-[10.5px] sm:text-[11px] font-bold whitespace-nowrap transition ${
                        active
                          ? 'bg-[#dba410] text-[#003240] shadow-xs'
                          : 'text-white/85 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setDemoDrawerOpen(true)}
                className="px-3 py-2 text-[11px] font-bold hover:bg-[#005066] transition whitespace-nowrap"
              >
                Tùy chỉnh
              </button>
              <button
                type="button"
                onClick={() => setIsDocOpen(true)}
                className="px-3 py-2 text-[11px] font-bold hover:bg-[#005066] transition whitespace-nowrap border-l border-white/15"
              >
                Tài liệu
              </button>
              <button
                type="button"
                onClick={() => setHideFab(true)}
                className="px-2.5 py-2 text-[11px] text-white/75 hover:text-white border-l border-white/15"
              >
                Ẩn
              </button>
            </div>
          ) : (
            <div className="inline-flex items-center rounded-full bg-[#003240]/85 text-white shadow-md overflow-hidden">
              <button
                type="button"
                onClick={() => setHideFab(false)}
                className="hover:bg-[#003240] px-3 py-1.5 text-[11px] font-bold whitespace-nowrap"
              >
                Tùy chỉnh
              </button>
              <button
                type="button"
                onClick={() => setIsDocOpen(true)}
                className="hover:bg-[#003240] px-3 py-1.5 text-[11px] font-bold border-l border-white/20 whitespace-nowrap"
              >
                Tài liệu
              </button>
            </div>
          )}
        </div>
      )}

      {isDemoDrawerOpen && (
        <div
          className="fixed inset-0 z-[75] flex justify-end bg-black/45 backdrop-blur-xs"
          onClick={() => setDemoDrawerOpen(false)}
        >
          <div
            className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#005066] text-white px-5 py-3.5 flex items-center justify-between gap-2">
              <h2 className="font-bold text-base truncate">Tùy chỉnh Cải tiến &amp; Kiểm thử</h2>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsDocOpen(true)}
                  className="rounded-lg border border-white/30 px-2.5 py-1 text-[11px] font-bold hover:bg-white/10 transition whitespace-nowrap"
                >
                  Tài liệu luồng
                </button>
                <button
                  type="button"
                  onClick={() => setDemoDrawerOpen(false)}
                  className="p-1.5 rounded-lg hover:bg-white/10"
                  aria-label="Đóng bảng tùy chỉnh"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="bg-[#f8fbfc] border-b border-slate-200 px-4 py-2.5">
              <div className="grid grid-cols-3 gap-1.5 bg-[#e6eff2] p-1 rounded-xl">
                {(
                  [
                    { key: 'OLD' as const, label: 'Bản Cũ' },
                    { key: 'NEW_V1' as const, label: 'Bản Mới 1' },
                    { key: 'NEW_V2' as const, label: 'Bản Mới 2' },
                  ]
                ).map((item) => {
                  const active = versionTier === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => handleSelectTier(item.key)}
                      className={`py-2 rounded-lg text-xs font-bold transition ${
                        active
                          ? 'bg-[#006885] text-white shadow-xs'
                          : 'text-[#005066] hover:bg-white/70'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-3 bg-[#f2f7f9] border-b border-slate-200 text-xs font-bold">
              {[
                { key: 'CHECKS' as const, label: 'Tick chọn cải tiến' },
                { key: 'PERSONA' as const, label: 'Tài khoản' },
                {
                  key: 'VERIFY' as const,
                  label:
                    priorityHoldBookings.length > 0
                      ? `Duyệt hồ sơ (${priorityHoldBookings.length})`
                      : 'Duyệt hồ sơ',
                },
              ].map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setTab(t.key)}
                  className={`py-2.5 border-b-2 transition ${
                    tab === t.key
                      ? 'bg-white border-[#006885] text-[#006885]'
                      : 'border-transparent text-slate-600 hover:text-[#006885]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              {tab === 'CHECKS' && (
                <div className="space-y-5 text-xs">
                  {/* Nhóm 1: Chặng Tìm */}
                  <section className="space-y-2.5">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#005066]">
                      1. Chặng Tìm (Điểm vào &amp; Tham khảo giá)
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-1.5">
                      <div className="font-bold text-[#292929] mb-1">
                        Vị trí trên thanh điều hướng trái (Menu)
                      </div>
                      {(
                        [
                          {
                            value: 'HIDDEN_L3' as const,
                            label: 'Ẩn tầng 3 Khám Phá (Hiện trạng)',
                          },
                          {
                            value: 'LOTUSMILES_SUBMENU' as const,
                            label: 'Mục con Lotusmiles + Mục ưu đãi nhóm khách hàng',
                          },
                          {
                            value: 'BELOW_LOTUSMILES' as const,
                            label: 'Mục cấp 1 ngay dưới Lotusmiles',
                          },
                        ]
                      ).map((opt) => (
                        <label
                          key={opt.value}
                          className="flex items-center gap-2 py-1 cursor-pointer text-slate-700"
                        >
                          <input
                            type="radio"
                            name="sidebarPlacementMode"
                            checked={dsmLayout.placements.sidebarPlacementMode === opt.value}
                            onChange={() => updatePlacement('sidebarPlacementMode', opt.value)}
                            className="accent-[#006885]"
                          />
                          <span>{opt.label}</span>
                        </label>
                      ))}
                    </div>

                    <div className="space-y-2">
                      {[
                        {
                          key: 'bookingAlwaysExpanded' as const,
                          label: 'Mở sẵn ô Ngày đi & Hành khách ở khung tìm vé',
                        },
                        {
                          key: 'lotuSocietyInlineToggle' as const,
                          label: 'Liên thông nút "LotuSociety" từ khung tìm vé sang thẳng Cổng đặt vé LotuSociety (giữ chặng bay)',
                        },
                        {
                          key: 'enableUnifiedDualPrice' as const,
                          label: 'Xem & so sánh giá ưu đãi theo nhóm trên bảng chuyến bay trước khi xác thực',
                        },
                        {
                          key: 'enableSmartSessionRecovery' as const,
                          label: 'Gom tối đa 01 thanh gợi ý ngữ cảnh & Khôi phục phiên SSO 1 chạm',
                        },
                      ].map((item) => (
                        <label
                          key={item.key}
                          className="flex items-start gap-2.5 rounded-xl border border-slate-200 px-3 py-2.5 cursor-pointer hover:bg-slate-50"
                        >
                          <input
                            type="checkbox"
                            checked={dsmLayout.placements[item.key]}
                            onChange={(e) => updatePlacement(item.key, e.target.checked)}
                            className="mt-0.5 h-4 w-4 accent-[#006885] shrink-0"
                          />
                          <span className="font-medium text-[#292929] leading-snug">{item.label}</span>
                        </label>
                      ))}

                      <label className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/50 px-3 py-2.5 cursor-pointer hover:bg-amber-50">
                        <input
                          type="checkbox"
                          checked={simulatedSessionExpired}
                          onChange={(e) => {
                            setSimulatedSessionExpired(e.target.checked);
                            if (e.target.checked) {
                              updateSearchCriteria({ useLotuSociety: true });
                              navigate(ROUTES.BOOKING_FLIGHTS);
                              setDemoDrawerOpen(false);
                            }
                          }}
                          className="mt-0.5 h-4 w-4 accent-[#006885] shrink-0"
                        />
                        <span className="font-medium text-[#292929] leading-snug">
                          Giả lập tình huống hết phiên đăng nhập (SSO) ở trang chuyến bay
                        </span>
                      </label>
                    </div>
                  </section>

                  {/* Nhóm 2: Chặng Đăng ký giấy tờ */}
                  <section className="space-y-2.5 pt-3 border-t border-slate-100">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#005066]">
                      2. Chặng Đăng ký giấy tờ (Tài khoản &amp; Xác thực 1 cửa)
                    </div>
                    <div className="space-y-2">
                      {[
                        {
                          key: 'enableQuickReserveRegister' as const,
                          label: 'Rút gọn tạo tài khoản Bông Sen Vàng còn 5 thông tin cốt lõi',
                        },
                        {
                          key: 'enableClientImageCheck' as const,
                          label: 'Kiểm tra nhanh độ nét ảnh giấy tờ trên trình duyệt (< 0,5 giây)',
                        },
                        {
                          key: 'enableInlinePassengerVerify' as const,
                          label: 'Khung xác thực 1 cửa tại bước Hành khách & OCR tự điền từ ảnh',
                        },
                      ].map((item) => (
                        <label
                          key={item.key}
                          className="flex items-start gap-2.5 rounded-xl border border-slate-200 px-3 py-2.5 cursor-pointer hover:bg-slate-50"
                        >
                          <input
                            type="checkbox"
                            checked={dsmLayout.placements[item.key]}
                            onChange={(e) => updatePlacement(item.key, e.target.checked)}
                            className="mt-0.5 h-4 w-4 accent-[#006885] shrink-0"
                          />
                          <span className="font-medium text-[#292929] leading-snug">{item.label}</span>
                        </label>
                      ))}
                    </div>
                  </section>

                  {/* Nhóm 3: Chặng Mua nhanh */}
                  <section className="space-y-2.5 pt-3 border-t border-slate-100">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#005066]">
                      3. Chặng Mua nhanh (Giữ chỗ chờ duyệt &amp; Thông báo)
                    </div>
                    <div className="space-y-2">
                      {[
                        {
                          key: 'enableConditionalPnrHold' as const,
                          label: 'Giữ mã đặt chỗ (PNR) 12–24 giờ khi chờ nhân viên duyệt thủ công',
                        },
                        {
                          key: 'showNotificationCenter' as const,
                          label: 'Bật Chuông thông báo kết quả duyệt & dẫn thẳng vào thanh toán',
                        },
                      ].map((item) => (
                        <label
                          key={item.key}
                          className="flex items-start gap-2.5 rounded-xl border border-slate-200 px-3 py-2.5 cursor-pointer hover:bg-slate-50"
                        >
                          <input
                            type="checkbox"
                            checked={dsmLayout.placements[item.key]}
                            onChange={(e) => updatePlacement(item.key, e.target.checked)}
                            className="mt-0.5 h-4 w-4 accent-[#006885] shrink-0"
                          />
                          <span className="font-medium text-[#292929] leading-snug">{item.label}</span>
                        </label>
                      ))}
                    </div>
                  </section>

                  {/* Khối thu gọn: Tùy chọn bố cục phụ & Chuyển nhanh màn hình */}
                  <details className="rounded-xl border border-slate-200 bg-slate-50/50 p-3 space-y-3">
                    <summary className="cursor-pointer font-bold text-[#005066] select-none">
                      Tùy chọn bố cục phụ &amp; Chuyển nhanh màn hình
                    </summary>

                    <div className="space-y-2 pt-3">
                      <div className="text-[11px] font-bold text-slate-600">Hiển thị thử nghiệm phụ</div>
                      {[
                        {
                          key: 'lotuSocietyAsBookingTab' as const,
                          label: 'Thêm tab "Ưu đãi LotuSociety" trên thanh đặt vé Trang chủ',
                        },
                        {
                          key: 'showHeroValueBanner' as const,
                          label: 'Hiện dải tóm tắt nhóm ưu đãi dưới khung tìm vé Trang chủ',
                        },
                        {
                          key: 'showTopPromoStrip' as const,
                          label: 'Hiện thanh thông báo ưu đãi trên đỉnh trang',
                        },
                      ].map((item) => (
                        <label
                          key={item.key}
                          className="flex items-start gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-2 cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={dsmLayout.placements[item.key]}
                            onChange={(e) => updatePlacement(item.key, e.target.checked)}
                            className="mt-0.5 h-3.5 w-3.5 accent-[#006885] shrink-0"
                          />
                          <span className="text-[#292929]">{item.label}</span>
                        </label>
                      ))}
                    </div>

                    <div className="space-y-1.5 pt-2 border-t border-slate-200">
                      <div className="text-[11px] font-bold text-slate-600">
                        Sắp xếp phân khu Trang chủ
                      </div>
                      {dsmLayout.homepageSections.map((sec, idx) => (
                        <div
                          key={sec.id}
                          className={`rounded-lg border px-2.5 py-1.5 flex items-center justify-between gap-2 ${
                            sec.enabled
                              ? 'bg-white border-slate-200'
                              : 'bg-slate-100 border-slate-200 opacity-65'
                          }`}
                        >
                          <label className="flex items-center gap-2 cursor-pointer flex-1 min-w-0">
                            <input
                              type="checkbox"
                              checked={sec.enabled}
                              onChange={() => toggleHomepageSection(sec.id)}
                              className="accent-[#006885]"
                            />
                            <span className="truncate">{sec.label}</span>
                          </label>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => moveHomepageSection(sec.id, 'UP')}
                              className="px-1.5 py-0.5 rounded border border-slate-200 hover:bg-[#f2f7f9] disabled:opacity-30 font-bold"
                              title="Đưa lên trên"
                            >
                              ↑
                            </button>
                            <button
                              type="button"
                              disabled={idx === dsmLayout.homepageSections.length - 1}
                              onClick={() => moveHomepageSection(sec.id, 'DOWN')}
                              className="px-1.5 py-0.5 rounded border border-slate-200 hover:bg-[#f2f7f9] disabled:opacity-30 font-bold"
                              title="Đưa xuống dưới"
                            >
                              ↓
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="space-y-1.5 pt-2 border-t border-slate-200">
                      <div className="text-[11px] font-bold text-slate-600">Chuyển nhanh màn hình</div>
                      <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                        {[
                          { label: 'Trang chủ', to: ROUTES.HOME, lotu: null },
                          { label: 'Cổng đặt vé LotuSociety', to: ROUTES.LOTUSOCIETY_PORTAL, lotu: true },
                          { label: 'Kết quả vé thường', to: ROUTES.BOOKING_AVAILABILITY, lotu: false },
                          { label: 'Đăng ký BSV', to: ROUTES.REGISTER, lotu: null },
                          { label: 'Trang LotuSociety', to: ROUTES.LOTUSOCIETY_HUB, lotu: null },
                          { label: 'Người cao tuổi 60+', to: ROUTES.SENIOR_OFFER, lotu: false },
                          { label: 'Tài khoản hội viên', to: ROUTES.ACCOUNT_OVERVIEW, lotu: null },
                        ].map((item) => (
                          <button
                            key={item.to}
                            type="button"
                            onClick={() => {
                              if (item.lotu !== null) {
                                updateSearchCriteria({ useLotuSociety: item.lotu });
                              }
                              navigate(item.to);
                              setDemoDrawerOpen(false);
                            }}
                            className="rounded-lg border border-[#b8d7e0] bg-white hover:bg-[#cce1e7] text-[#005066] font-semibold px-2.5 py-1.5 text-left transition"
                          >
                            {item.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </details>
                </div>
              )}

              {tab === 'PERSONA' && (
                <section className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-xs uppercase text-[#005066]">
                      Chuyển nhanh tài khoản kiểm thử
                    </h3>
                    {currentUser && (
                      <button
                        type="button"
                        onClick={() => {
                          logout();
                          pushToast({ type: 'info', title: 'Đã chuyển về khách chưa đăng nhập' });
                        }}
                        className="text-xs font-semibold text-rose-600 hover:underline"
                      >
                        Đăng xuất (Khách)
                      </button>
                    )}
                  </div>

                  {(
                    [
                      {
                        group: 'REGULAR_TEST' as const,
                        title: '1. Tài khoản thường — Kiểm thử đăng ký & mua vé thường',
                        bg: 'bg-[#fdf8e6] border-[#ecd590] text-[#7c5809]',
                      },
                      {
                        group: 'PROGRAM_TEST' as const,
                        title: '2. Tài khoản theo nhóm ưu đãi & trạng thái hồ sơ',
                        bg: 'bg-[#f2f7f9] border-[#b8d7e0] text-[#005066]',
                      },
                    ]
                  ).map((section) => {
                    const groupUsers = users.filter((u) =>
                      section.group === 'REGULAR_TEST'
                        ? u.personaGroup === 'REGULAR_TEST'
                        : u.personaGroup !== 'REGULAR_TEST'
                    );
                    return (
                      <div key={section.group} className="space-y-2 pt-1">
                        <div className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-bold ${section.bg}`}>
                          {section.title} ({groupUsers.length})
                        </div>
                        {groupUsers.map((u) => {
                          const acc = accounts.find((a) => a.userId === u.id);
                          const userRegs = registrations.filter((r) => r.accountId === acc?.id);
                          const isActive = currentUser?.id === u.id;
                          const age = calculateAgeAtDate(u.dateOfBirth, getTodayISO());

                          return (
                            <button
                              key={u.id}
                              type="button"
                              onClick={() => {
                                quickLoginPersona(u.id);
                                pushToast({
                                  type: 'success',
                                  title: `Đã đăng nhập: ${u.fullNameDisplay}`,
                                  description: u.personaLabel,
                                });
                              }}
                              className={`w-full text-left rounded-xl border p-3 transition ${
                                isActive
                                  ? 'bg-[#f2f7f9] border-[#006885] ring-1 ring-[#006885]'
                                  : 'bg-white border-slate-200 hover:border-[#006885]'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <div className="font-bold text-xs text-[#003240] truncate">
                                  {u.fullNameDisplay}{' '}
                                  <span className="font-normal text-slate-500">({age} tuổi)</span>
                                </div>
                                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold shrink-0">
                                  {acc?.tier}
                                </span>
                              </div>
                              <div className="text-[11px] font-semibold text-[#006885] mt-1">
                                {u.personaLabel}
                              </div>
                              <div className="text-[10px] text-slate-500 mt-0.5 font-mono truncate">
                                Thẻ: {acc?.cardNumber} • {u.email}
                              </div>
                              {userRegs.length > 0 && (
                                <div className="flex flex-wrap gap-1 mt-1.5">
                                  {userRegs.map((r) => (
                                    <span
                                      key={r.id}
                                      className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                                        r.status === 'VERIFIED'
                                          ? 'bg-emerald-100 text-emerald-800'
                                          : r.status === 'PENDING'
                                            ? 'bg-[#fcf5c5] text-[#6d3d16]'
                                            : 'bg-rose-100 text-rose-800'
                                      }`}
                                    >
                                      {r.programCode}: {r.status}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    );
                  })}
                </section>
              )}

              {tab === 'VERIFY' && (
                <section className="space-y-4">
                  {priorityHoldBookings.length > 0 && (
                    <div className="space-y-2 rounded-xl bg-[#f0f9ff] border border-[#026aa2] p-3">
                      <div className="text-[11px] font-bold uppercase text-[#075985]">
                        Hàng đợi ưu tiên (Mã PNR đang giữ chỗ)
                      </div>
                      {priorityHoldBookings.map((hb) => (
                        <div
                          key={hb.pnrCode}
                          className="rounded-lg bg-white border border-[#bae6fd] p-2.5 space-y-2 text-xs"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono font-bold text-[#005f6e]">{hb.pnrCode}</span>
                            <button
                              type="button"
                              onClick={() => {
                                navigate(`/booking/confirmation/${hb.pnrCode}`);
                                setDemoDrawerOpen(false);
                              }}
                              className="text-[10.5px] font-bold text-[#026aa2] underline"
                            >
                              Mở mã giữ chỗ
                            </button>
                          </div>
                          <div className="text-[11px] text-slate-600">
                            {hb.outboundFlight.originCode} → {hb.outboundFlight.destinationCode} (
                            {hb.outboundFlight.flightNumber})
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                reviewHeldBookingByStaff(hb.pnrCode, 'APPROVE');
                                pushToast({
                                  type: 'success',
                                  title: `Đã duyệt đạt mã ${hb.pnrCode} — đã mở khóa thanh toán`,
                                });
                              }}
                              className="rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1 text-[10.5px] font-bold"
                            >
                              Duyệt đạt
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                reviewHeldBookingByStaff(hb.pnrCode, 'REJECT');
                                pushToast({
                                  type: 'warning',
                                  title: `Đã từ chối mã ${hb.pnrCode} — cho phép xử lý lại trên cùng PNR`,
                                });
                              }}
                              className="rounded-lg bg-rose-600 hover:bg-rose-700 text-white px-2.5 py-1 text-[10.5px] font-bold"
                            >
                              Từ chối
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <h3 className="font-bold text-xs uppercase text-[#005066]">
                    Trạng thái xác minh hồ sơ LotuSociety
                  </h3>
                  {!currentAccount ? (
                    <p className="text-xs text-slate-500">
                      Vui lòng chọn 1 tài khoản ở tab &ldquo;Tài khoản&rdquo; trước.
                    </p>
                  ) : (
                    (['LOTUSTUDENTS', 'LOTUSYOUTH', 'LOTUSOCIATES'] as LotusProgramCode[]).map((prog) => {
                      const reg = registrations.find(
                        (r) => r.accountId === currentAccount.id && r.programCode === prog
                      );
                      return (
                        <div key={prog} className="rounded-xl bg-slate-50 p-3 border border-slate-200">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-bold text-[#003240]">{prog}</span>
                            <span className="text-[11px] font-semibold text-slate-600">
                              {reg?.status || 'NOT_ENROLLED'}
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleForceStatus(prog, 'VERIFIED')}
                              className="rounded-lg bg-emerald-100 px-2 py-1 text-[10px] font-bold text-emerald-900"
                            >
                              Đã duyệt
                            </button>
                            <button
                              type="button"
                              onClick={() => handleForceStatus(prog, 'PENDING')}
                              className="rounded-lg bg-amber-100 px-2 py-1 text-[10px] font-bold text-amber-900"
                            >
                              Chờ 24h
                            </button>
                            {prog !== 'LOTUSOCIATES' && (
                              <button
                                type="button"
                                onClick={() => handleForceStatus(prog, 'UPLOAD_UNKNOWN')}
                                className="rounded-lg bg-orange-100 px-2 py-1 text-[10px] font-bold text-orange-900"
                              >
                                Ảnh mờ
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleForceStatus(prog, 'REJECTED')}
                              className="rounded-lg bg-rose-100 px-2 py-1 text-[10px] font-bold text-rose-900"
                            >
                              Từ chối
                            </button>
                            <button
                              type="button"
                              onClick={() => handleForceStatus(prog, 'EXPIRED')}
                              className="rounded-lg bg-slate-200 px-2 py-1 text-[10px] font-bold text-slate-800"
                            >
                              Hết hạn
                            </button>
                            <button
                              type="button"
                              onClick={() => handleForceStatus(prog, 'NOT_ENROLLED')}
                              className="rounded-lg bg-white border border-slate-300 px-2 py-1 text-[10px] font-semibold text-slate-600"
                            >
                              Xóa ĐK
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </section>
              )}
            </div>

            <div className="border-t border-slate-200 p-4 bg-slate-50 flex justify-end">
              <button
                type="button"
                onClick={resetAllDemo}
                className="rounded-xl bg-rose-600 hover:bg-rose-700 px-4 py-2 text-xs font-bold text-white"
              >
                Đặt lại dữ liệu mặc định
              </button>
            </div>
          </div>
        </div>
      )}

      {isDocOpen && (
        <div
          className="fixed inset-0 z-[85] bg-black/55 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4"
          onClick={() => setIsDocOpen(false)}
        >
          <div
            className="w-full max-w-[1120px] h-[92vh] bg-white rounded-xl shadow-2xl flex flex-col overflow-hidden border border-slate-300"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#003240] text-white px-5 py-2.5 flex items-center justify-between gap-2 shrink-0">
              <span className="text-xs sm:text-sm font-bold truncate">
                Tài liệu Tối ưu Luồng — Bản Cũ · Bản Mới 1 · Bản Mới 2
              </span>
              <button
                type="button"
                onClick={() => setIsDocOpen(false)}
                className="p-1.5 rounded-lg hover:bg-white/10 shrink-0"
                aria-label="Đóng tài liệu"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <iframe
              title="Tài liệu tối ưu luồng LotuStudents"
              srcDoc={flowDocHtml}
              sandbox=""
              className="w-full flex-1 border-0 bg-white"
            />
          </div>
        </div>
      )}
    </>
  );
};
