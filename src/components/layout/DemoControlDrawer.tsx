import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  LayoutGrid,
  RefreshCw,
  ShieldAlert,
  SlidersHorizontal,
  UserCheck,
  UserX,
  X,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { DsmPresetId } from '../../config/dsmLayoutConfig';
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
    applyDsmPreset,
    updatePlacement,
    moveHomepageSection,
    toggleHomepageSection,
    resetAllDemo,
    pushToast,
  } = useDemoControl();
  const { users, accounts, currentUser, quickLoginPersona, logout } = useAuth();
  const { registrations, forceSetRegistrationStatus } = useLotuSociety();

  const navigate = useNavigate();
  const { updateSearchCriteria } = useBooking();
  const [tab, setTab] = useState<'LAYOUT' | 'PERSONA' | 'VERIFY'>('LAYOUT');
  const [hideFab, setHideFab] = useState(false);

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
      {/* Nút nổi nhỏ gọn ở góc dưới phải — không phá bố cục 1:1 VNA */}
      {!isDemoDrawerOpen && (
        <div className="fixed bottom-4 right-4 z-50 flex items-center gap-1.5">
          {!hideFab ? (
            <div className="inline-flex items-center rounded-full bg-[#003240]/90 backdrop-blur-xs text-white shadow-xl border border-[#dba410]/60 overflow-hidden">
              <button
                type="button"
                onClick={() => setDemoDrawerOpen(true)}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-bold hover:bg-[#005066] transition"
                title="Mở Bảng Tùy biến Bố cục & Demo DSM"
              >
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#f1c11e]" />
                <span>DSM Studio</span>
                <span className="rounded bg-[#dba410] text-[#003240] px-1.5 py-0.5 text-[9px] font-extrabold">
                  {dsmLayout.activePreset === 'VNA_CURRENT'
                    ? '1:1 VNA'
                    : dsmLayout.activePreset === 'DSM_PROPOSAL_A'
                      ? 'PA-A'
                      : dsmLayout.activePreset === 'DSM_PROPOSAL_B'
                        ? 'PA-B'
                        : 'CUSTOM'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setHideFab(true)}
                className="px-2 py-2 text-white/60 hover:text-white border-l border-white/15"
                title="Thu nhỏ nút khi trình chiếu"
              >
                <EyeOff className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setHideFab(false)}
              className="h-8 w-8 rounded-full bg-[#003240]/40 hover:bg-[#003240] text-white flex items-center justify-center shadow-md"
              title="Hiện lại DSM Studio"
            >
              <Eye className="h-3.5 w-3.5" />
            </button>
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
            <div className="bg-[#005066] text-white px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <LayoutGrid className="h-5 w-5 text-[#f1c11e]" />
                <div>
                  <h2 className="font-bold text-base">DSM Layout &amp; Demo Studio</h2>
                  <p className="text-[11px] text-[#cce1e7]">
                    Đổi vị trí chức năng &amp; so sánh phương án trực tiếp
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDemoDrawerOpen(false)}
                className="p-1.5 rounded-lg hover:bg-white/10"
                aria-label="Đóng bảng demo"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* 3 Tabs */}
            <div className="grid grid-cols-3 bg-[#f2f7f9] border-b border-slate-200 text-xs font-bold">
              {[
                { key: 'LAYOUT' as const, label: 'Bố cục & Vị trí' },
                { key: 'PERSONA' as const, label: 'Tài khoản mẫu' },
                { key: 'VERIFY' as const, label: 'Duyệt hồ sơ' },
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
              {/* TAB 1: BỐ CỤC & VỊ TRÍ (DSM) */}
              {tab === 'LAYOUT' && (
                <>
                  <section className="space-y-2">
                    <div className="text-xs font-bold uppercase tracking-wider text-[#005066]">
                      Truy cập nhanh Các màn hình 1:1 VNA
                    </div>
                    <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                      {[
                        { label: 'Trang chủ (/)', to: ROUTES.HOME, lotu: null },
                        { label: 'Mua vé thường (book-tickets)', to: ROUTES.BOOK_TICKETS, lotu: false },
                        { label: 'KQ Mua thường (availability/0)', to: ROUTES.BOOKING_AVAILABILITY, lotu: false },
                        { label: 'My Account (/account)', to: ROUTES.ACCOUNT_OVERVIEW, lotu: null },
                        { label: 'LotuSociety (/account/lotusociety)', to: ROUTES.ACCOUNT_LOTUSOCIETY, lotu: null },
                        { label: 'Portal LotuStudent (/lotusociety-portal)', to: ROUTES.LOTUSOCIETY_PORTAL, lotu: true },
                        { label: 'KQ LotuStudent (/booking/flights)', to: ROUTES.BOOKING_FLIGHTS, lotu: true },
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
                          className="rounded-lg border border-[#b8d7e0] bg-[#f2f7f9] hover:bg-[#cce1e7] text-[#005066] font-semibold px-2.5 py-2 text-left transition"
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </section>

                  <section className="space-y-2.5 pt-2 border-t border-slate-100">
                    <div className="text-xs font-bold uppercase tracking-wider text-[#005066]">
                      1. Chọn nhanh Kịch bản Trình diễn
                    </div>
                    <div className="grid grid-cols-1 gap-2">
                      {(
                        [
                          {
                            id: 'VNA_CURRENT',
                            title: '1. VNA Hiện tại (1:1 Website Gốc)',
                            desc: 'Giữ nguyên cấu trúc, vị trí & hành vi hiện tại của vietnamairlines.com.',
                          },
                          {
                            id: 'DSM_PROPOSAL_A',
                            title: '2. Đề xuất DSM — Phương án A',
                            desc: 'Mở sẵn ô Ngày/Khách + Bật LotuSociety tại chỗ + Đưa khối Spotlight lên đầu.',
                          },
                          {
                            id: 'DSM_PROPOSAL_B',
                            title: '3. Đề xuất DSM — Phương án B (Đa điểm chạm)',
                            desc: 'Ghim LotuSociety lên Sidebar trái + Tab lớn trên khung Mua vé + Promo Strip.',
                          },
                        ] as { id: Exclude<DsmPresetId, 'CUSTOM'>; title: string; desc: string }[]
                      ).map((p) => {
                        const active = dsmLayout.activePreset === p.id;
                        return (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => {
                              applyDsmPreset(p.id);
                              pushToast({ type: 'info', title: `Đã chuyển sang: ${p.title}` });
                            }}
                            className={`text-left rounded-xl border p-3 transition ${
                              active
                                ? 'bg-[#f2f7f9] border-[#006885] ring-1 ring-[#006885]'
                                : 'bg-white border-slate-200 hover:border-[#006885]'
                            }`}
                          >
                            <div className="text-xs font-bold text-[#003240]">{p.title}</div>
                            <div className="text-[11px] text-slate-600 mt-0.5">{p.desc}</div>
                          </button>
                        );
                      })}
                    </div>
                  </section>

                  <section className="space-y-2.5 pt-2 border-t border-slate-100">
                    <div className="text-xs font-bold uppercase tracking-wider text-[#005066]">
                      2. Bật/Tắt Vị trí Điểm chạm Chức năng
                    </div>
                    <div className="space-y-2 text-xs">
                      {[
                        {
                          key: 'lotuSocietyInSidebar' as const,
                          label: 'Ghim "LotuSociety" lên Sidebar trái',
                        },
                        {
                          key: 'lotuSocietyAsBookingTab' as const,
                          label: 'Thêm Tab "Ưu đãi LotuSociety" ở khung Đặt vé',
                        },
                        {
                          key: 'lotuSocietyInlineToggle' as const,
                          label: 'Áp LotuSociety trực tiếp tại khung Mua vé (không nhảy trang)',
                        },
                        {
                          key: 'bookingAlwaysExpanded' as const,
                          label: 'Mở sẵn ô Ngày đi & Hành khách (tắt Progressive Disclosure)',
                        },
                        {
                          key: 'showTopPromoStrip' as const,
                          label: 'Hiện dải Promo Strip trên đỉnh trang',
                        },
                      ].map((item) => (
                        <label
                          key={item.key}
                          className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 px-3 py-2.5 cursor-pointer hover:bg-slate-50"
                        >
                          <span className="font-medium text-[#292929]">{item.label}</span>
                          <input
                            type="checkbox"
                            checked={dsmLayout.placements[item.key]}
                            onChange={(e) => updatePlacement(item.key, e.target.checked)}
                            className="h-4 w-4 accent-[#006885] shrink-0"
                          />
                        </label>
                      ))}
                    </div>
                  </section>

                  <section className="space-y-2.5 pt-2 border-t border-slate-100">
                    <div className="text-xs font-bold uppercase tracking-wider text-[#005066]">
                      3. Sắp xếp Thứ tự các Phân khu Trang chủ
                    </div>
                    <div className="space-y-1.5">
                      {dsmLayout.homepageSections.map((sec, idx) => (
                        <div
                          key={sec.id}
                          className={`rounded-xl border px-3 py-2 flex items-center justify-between gap-2 text-xs ${
                            sec.enabled ? 'bg-white border-slate-200' : 'bg-slate-100 border-slate-200 opacity-65'
                          }`}
                        >
                          <label className="flex items-center gap-2 cursor-pointer flex-1 min-w-0">
                            <input
                              type="checkbox"
                              checked={sec.enabled}
                              onChange={() => toggleHomepageSection(sec.id)}
                              className="accent-[#006885]"
                            />
                            <span className="font-semibold truncate">{sec.label}</span>
                          </label>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => moveHomepageSection(sec.id, 'UP')}
                              className="p-1 rounded border border-slate-200 hover:bg-[#f2f7f9] disabled:opacity-30"
                              title="Đưa lên trên"
                            >
                              <ArrowUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === dsmLayout.homepageSections.length - 1}
                              onClick={() => moveHomepageSection(sec.id, 'DOWN')}
                              className="p-1 rounded border border-slate-200 hover:bg-[#f2f7f9] disabled:opacity-30"
                              title="Đưa xuống dưới"
                            >
                              <ArrowDown className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                </>
              )}

              {/* TAB 2: TÀI KHOẢN MẪU */}
              {tab === 'PERSONA' && (
                <section className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-xs uppercase text-[#005066]">
                      Chuyển nhanh Tài khoản Demo
                    </h3>
                    {currentUser && (
                      <button
                        type="button"
                        onClick={() => {
                          logout();
                          pushToast({ type: 'info', title: 'Đã chuyển về Khách chưa đăng nhập' });
                        }}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:underline"
                      >
                        <UserX className="h-3.5 w-3.5" />
                        Về chế độ Khách
                      </button>
                    )}
                  </div>

                  {users.map((u) => {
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
                          <div className="font-bold text-xs text-[#003240] flex items-center gap-1.5">
                            <UserCheck className="h-3.5 w-3.5 text-[#006885]" />
                            <span>{u.fullNameDisplay}</span>
                            <span className="font-normal text-slate-500">({age} tuổi)</span>
                          </div>
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold">
                            {acc?.tier}
                          </span>
                        </div>
                        <div className="text-[11px] font-semibold text-[#006885] mt-1">{u.personaLabel}</div>
                        {userRegs.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-1.5">
                            {userRegs.map((r) => (
                              <span
                                key={r.id}
                                className="rounded px-1.5 py-0.5 text-[10px] font-bold bg-[#fcf5c5] text-[#6d3d16]"
                              >
                                {r.programCode}: {r.status}
                              </span>
                            ))}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </section>
              )}

              {/* TAB 3: DUYỆT HỒ SƠ */}
              {tab === 'VERIFY' && (
                <section className="space-y-3">
                  <h3 className="font-bold text-xs uppercase text-[#005066]">
                    Giả lập Trạng thái Xác minh LotuSociety
                  </h3>
                  {!currentAccount ? (
                    <p className="text-xs text-slate-500">
                      Vui lòng chọn 1 tài khoản ở tab "Tài khoản mẫu" trước.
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
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-100 px-2 py-1 text-[10px] font-bold text-emerald-900"
                            >
                              <CheckCircle2 className="h-3 w-3" /> Đã duyệt
                            </button>
                            <button
                              type="button"
                              onClick={() => handleForceStatus(prog, 'PENDING')}
                              className="inline-flex items-center gap-1 rounded-lg bg-amber-100 px-2 py-1 text-[10px] font-bold text-amber-900"
                            >
                              <Clock className="h-3 w-3" /> Chờ 24h
                            </button>
                            {prog !== 'LOTUSOCIATES' && (
                              <button
                                type="button"
                                onClick={() => handleForceStatus(prog, 'UPLOAD_UNKNOWN')}
                                className="inline-flex items-center gap-1 rounded-lg bg-orange-100 px-2 py-1 text-[10px] font-bold text-orange-900"
                              >
                                <ShieldAlert className="h-3 w-3" /> Ảnh mờ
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

            <div className="border-t border-slate-200 p-4 bg-slate-50 flex items-center justify-between gap-3">
              <div className="text-[11px] text-slate-500">
                Config file: <code className="font-mono text-[#006885]">src/config/dsmLayoutConfig.ts</code>
              </div>
              <button
                type="button"
                onClick={resetAllDemo}
                className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 px-3.5 py-2 text-xs font-bold text-white"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Reset Demo
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
