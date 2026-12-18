import React, { useState } from 'react';
import {
  Bell,
  ChevronRight,
  CreditCard,
  Eye,
  EyeOff,
  Mail,
  Menu,
  Phone,
  Send,
  ShoppingCart,
  X,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { VNA_ASSETS } from '../../config/dsmLayoutConfig';
import { SidebarNavItem, VNA_SIDEBAR_MENU_TREE } from '../../config/vnaSidebarMenu';
import { ROUTES } from '../../constants/routes';
import { useAuth } from '../../contexts/AuthContext';
import { useDemoControl } from '../../contexts/DemoControlContext';
import { useLotuSociety } from '../../contexts/LotuSocietyContext';
import { InfoModalContent, InfoPreviewModal } from '../common/InfoPreviewModal';

export const VnaLeftSidebar: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser, currentAccount, login, logout } = useAuth();
  const { dsmLayout, toggleSidebarCollapsed, pushToast } = useDemoControl();
  const { getPrimaryActiveRegistration } = useLotuSociety();

  const [activeFlyoutKey, setActiveFlyoutKey] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loginPopoverOpen, setLoginPopoverOpen] = useState(false);
  const [loginTab, setLoginTab] = useState<'CARD' | 'EMAIL' | 'PHONE'>('CARD');
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('Demo@123');
  const [showPwd, setShowPwd] = useState(false);
  const [loginErr, setLoginErr] = useState<string | null>(null);

  const [neoOpen, setNeoOpen] = useState(false);
  const [neoQuery, setNeoQuery] = useState('');
  const [neoMessages, setNeoMessages] = useState<{ role: 'bot' | 'user'; text: string }[]>([
    {
      role: 'bot',
      text: 'Xin chào! Tôi là Trợ lý ảo NEO. Bạn cần tra cứu ưu đãi LotuStudents (15–31 tuổi), LotusYouth (12–25 tuổi), LotuSociates hay Người cao tuổi (60+)?',
    },
  ]);

  const [infoModal, setInfoModal] = useState<InfoModalContent | null>(null);

  const collapsed = dsmLayout.sidebarCollapsed;
  const activeReg = getPrimaryActiveRegistration();
  const showNonVnaBadges = dsmLayout.activePreset !== 'VNA_CURRENT';

  // Nếu DSM bật ghim LotuSociety lên Sidebar trái
  const navItems: SidebarNavItem[] = dsmLayout.placements.lotuSocietyInSidebar
    ? [
        ...VNA_SIDEBAR_MENU_TREE.slice(0, 1),
        {
          key: 'lotusociety_pinned',
          label: 'LotuSociety',
          iconUrl: VNA_ASSETS.ICON_LOTUSMILES,
          badge: 'MỚI',
          directTo: ROUTES.LOTUSOCIETY_HUB,
        },
        ...VNA_SIDEBAR_MENU_TREE.slice(1),
      ]
    : VNA_SIDEBAR_MENU_TREE;

  const activeFlyoutItem = navItems.find((n) => n.key === activeFlyoutKey);

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginErr(null);
    const res = login(loginTab, loginIdentifier, loginPassword);
    if (!res.ok) {
      setLoginErr(res.error || 'Đăng nhập thất bại.');
      return;
    }
    setLoginPopoverOpen(false);
    pushToast({ type: 'success', title: 'Đăng nhập Lotusmiles thành công' });
  };

  const handleNeoSend = (e: React.FormEvent) => {
    e.preventDefault();
    const q = neoQuery.trim();
    if (!q) return;
    let reply =
      'Bạn có thể truy cập mục Khám Phá → Ưu đãi LotuSociety hoặc bấm "DSM Studio" ở góc dưới phải để chuyển đổi bố cục và tài khoản mẫu.';
    if (/student|sinh vien|sv/i.test(q)) {
      reply =
        'LotuStudents áp dụng cho HS-SV 15–31 tuổi: giảm đến 10% giá vé, tặng +01 kiện 23kg miễn phí và miễn phí đổi vé lần đầu!';
    } else if (/youth|tre/i.test(q)) {
      reply =
        'LotusYouth áp dụng cho khách trẻ 12–25 tuổi: giảm 10% giá vé nội địa & đến 10% quốc tế, chỉ cần CCCD/Hộ chiếu.';
    } else if (/cao tuoi|senior|60/i.test(q)) {
      reply =
        'Hành khách từ 60 tuổi trở lên được giảm 15% giá vé nội địa (trừ hạng E & Siêu tiết kiệm) khi chọn loại khách "Người cao tuổi" lúc tìm vé, và làm thủ tục tại quầy sân bay.';
    }
    setNeoMessages((prev) => [...prev, { role: 'user', text: q }, { role: 'bot', text: reply }]);
    setNeoQuery('');
  };

  const openInfoModal = (info: InfoModalContent, actionTo?: string) => {
    setInfoModal({
      ...info,
      onAction: actionTo ? () => navigate(actionTo) : info.onAction,
    });
  };

  return (
    <>
      {/* Mobile Top Bar (< lg) */}
      <div className="lg:hidden sticky top-0 z-40 bg-[#006885] text-white px-3 sm:px-4 h-14 flex items-center justify-between gap-2 shadow-md">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="p-1.5 rounded-lg hover:bg-white/10 shrink-0"
            aria-label="Mở menu"
          >
            <Menu className="h-6 w-6" />
          </button>
          <Link to={ROUTES.HOME} className="flex items-center shrink-0">
            <img
              src={VNA_ASSETS.VNA_FULL_LOGO}
              alt="Vietnam Airlines"
              referrerPolicy="no-referrer"
              className="h-7 sm:h-8 w-auto"
            />
          </Link>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {dsmLayout.placements.showNotificationCenter && (
            <button
              type="button"
              onClick={() => {
                pushToast({
                  type: 'info',
                  title: currentUser
                    ? 'Hộp thông báo VNA: HAN → DAD từ 888.181 VND (-10% + 23kg)'
                    : 'Đăng nhập để mở Thông báo săn vé cá nhân hóa',
                  description: currentUser
                    ? 'Đang có ưu đãi LotuStudents & nhắc chặng bay tập trung.'
                    : 'Bấm Đăng ký nhanh 30s hoặc Đăng nhập để nhận nhắc giá vé.',
                });
              }}
              aria-label="Thông báo VNA"
              className="relative h-8 w-8 rounded-full bg-[#005066] hover:bg-[#004052] flex items-center justify-center"
            >
              <Bell className="h-4 w-4 text-white" />
              <span className="absolute -top-1 -right-1 h-4 min-w-[16px] px-1 rounded-full bg-[#dba410] text-[#003240] text-[9.5px] font-extrabold flex items-center justify-center">
                {currentUser ? 3 : 2}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={() => navigate(ROUTES.BOOKING_FLIGHTS)}
            aria-label="Tìm & Mua vé"
            className="h-8 w-8 rounded-full bg-[#005066] hover:bg-[#004052] flex items-center justify-center"
          >
            <ShoppingCart className="h-4 w-4 text-white" />
          </button>

          {currentUser ? (
            <button
              type="button"
              onClick={() => navigate(ROUTES.ACCOUNT_OVERVIEW)}
              className="rounded-full bg-[#33869d] px-2.5 sm:px-3 py-1 text-xs font-semibold truncate max-w-[115px] sm:max-w-[150px]"
            >
              {currentUser.fullNameDisplay}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => navigate(ROUTES.LOGIN)}
              className="rounded-lg bg-[#005066] px-2.5 sm:px-3 py-1.5 text-xs font-semibold whitespace-nowrap"
            >
              Đăng nhập
            </button>
          )}
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-black/50 flex"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="w-72 bg-[#006885] text-white h-full flex flex-col p-4 overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-white/15">
              <img
                src={VNA_ASSETS.VNA_FULL_LOGO}
                alt="Vietnam Airlines"
                referrerPolicy="no-referrer"
                className="h-9 w-auto"
              />
              <button type="button" onClick={() => setMobileMenuOpen(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="py-3 space-y-1 flex-1">
              {navItems.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    if (item.directTo) navigate(item.directTo);
                    else if (item.directInfo) openInfoModal(item.directInfo, ROUTES.MANAGE_BOOKING);
                    else if (item.groups?.[0]?.items[0]?.to) navigate(item.groups[0].items[0].to);
                    else if (item.groups?.[0]?.items[0]?.info)
                      openInfoModal(item.groups[0].items[0].info, item.groups[0].items[0].actionTo);
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm hover:bg-white/10"
                >
                  <img src={item.iconUrl} alt="" referrerPolicy="no-referrer" className="w-6 h-6" />
                  <span>{item.label}</span>
                  {showNonVnaBadges && item.badge && (
                    <span className="ml-auto rounded bg-[#dba410] px-1.5 py-0.5 text-[10px] font-bold text-[#003240]">
                      {item.badge}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Desktop Left Vertical Sidebar (1:1 vietnamairlines.com) */}
      <aside
        className={`hidden lg:flex fixed top-0 left-0 bottom-0 z-40 bg-[#006885] text-white flex-col select-none transition-all duration-200 ${
          collapsed ? 'w-[68px]' : 'w-[200px]'
        }`}
      >
        {/* Logo Area (No bottom divider line on live VNA) */}
        <div className="pt-3 pb-4 px-4 flex items-center justify-center relative">
          <Link to={ROUTES.HOME} className="flex items-center justify-center">
            {collapsed ? (
              <img
                src={VNA_ASSETS.VNA_COLLAPSED_LOGO}
                alt="Vietnam Airlines"
                referrerPolicy="no-referrer"
                className="h-8 w-8 object-contain"
              />
            ) : (
              <img
                src={VNA_ASSETS.VNA_FULL_LOGO}
                alt="Vietnam Airlines"
                referrerPolicy="no-referrer"
                className="w-[152px] h-[56px] object-contain"
              />
            )}
          </Link>

          {/* Collapse toggle: 28x28 rounded-[8px] #33869d with official arrow-left.svg */}
          <button
            type="button"
            onClick={toggleSidebarCollapsed}
            aria-label="Thu gọn menu"
            className="absolute -right-[14px] top-[66px] h-[28px] w-[28px] rounded-[8px] bg-[#33869d] hover:bg-[#005066] flex items-center justify-center z-50 transition"
          >
            <img
              src={VNA_ASSETS.ARROW_LEFT}
              alt=""
              referrerPolicy="no-referrer"
              className={`w-[9px] h-[16px] object-contain transition-transform ${collapsed ? 'rotate-180' : ''}`}
            />
          </button>
        </div>

        {/* Navigation Links (40px height, 8px bottom gap, 24x24 icons, 16px/24px text) */}
        <nav className={`flex-1 pt-2 overflow-y-auto no-scrollbar ${collapsed ? 'px-2' : 'pl-4'}`}>
          <div className="space-y-2">
            {navItems.map((item) => {
              const isOpen = activeFlyoutKey === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    setLoginPopoverOpen(false);
                    if (item.directTo) {
                      setActiveFlyoutKey(null);
                      navigate(item.directTo);
                    } else if (item.directInfo) {
                      setActiveFlyoutKey(null);
                      openInfoModal(item.directInfo, ROUTES.MANAGE_BOOKING);
                    } else {
                      setActiveFlyoutKey(isOpen ? null : item.key);
                    }
                  }}
                  title={collapsed ? item.label : undefined}
                  className={`w-full h-[40px] flex items-center gap-3 transition text-[16px] leading-[24px] ${
                    collapsed ? 'justify-center px-2 rounded-[12px]' : 'px-2 rounded-l-[12px]'
                  } ${
                    isOpen
                      ? 'bg-[#cce1e7] text-[#292929] font-semibold'
                      : 'text-white font-normal hover:bg-white/10'
                  }`}
                >
                  <img
                    src={item.iconUrl}
                    alt=""
                    referrerPolicy="no-referrer"
                    className={`w-6 h-6 shrink-0 object-contain ${isOpen ? 'brightness-0' : ''}`}
                  />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                  {!collapsed && showNonVnaBadges && item.badge && (
                    <span className="ml-auto mr-2 rounded-full bg-[#dba410] px-1.5 py-0.5 text-[9px] font-extrabold text-[#003240]">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Chat với NEO: #005c76 pill with white inset glow */}
          <div className={collapsed ? 'pt-3' : 'pt-3 pr-4'}>
            <button
              type="button"
              onClick={() => setNeoOpen(true)}
              className={`w-full h-[48px] rounded-full bg-[#005c76] hover:bg-[#005066] shadow-[inset_0_0_12px_0_rgba(255,255,255,0.5)] flex items-center ${
                collapsed ? 'justify-center px-1' : 'px-3 gap-2.5'
              } transition`}
            >
              <img
                src={VNA_ASSETS.NEO_AVATAR}
                alt="NEO"
                referrerPolicy="no-referrer"
                className="w-6 h-6 rounded-full shrink-0"
              />
              {!collapsed && (
                <span className="text-[14px] leading-[21px] font-normal text-white">Chat với NEO</span>
              )}
            </button>
          </div>
        </nav>

        {/* Bottom LOTUSMILES Box (.cmp-user-login) */}
        <div className="px-4 py-3 mt-auto">
          <div className="rounded-[12px] bg-[#33869d] px-3 py-2.5 space-y-2">
            {currentUser ? (
              <div className="space-y-2">
                <div className={`flex items-center ${collapsed ? 'justify-center' : 'gap-2'}`}>
                  <img
                    src={VNA_ASSETS.USER_AVATAR}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="w-8 h-8 rounded-full shrink-0 object-cover"
                  />
                  {!collapsed && (
                    <img
                      src={VNA_ASSETS.LOTUSMILES_LOGO}
                      alt="Lotusmiles"
                      referrerPolicy="no-referrer"
                      className="h-[26px] w-auto object-contain"
                    />
                  )}
                </div>

                {!collapsed && (
                  <button
                    type="button"
                    onClick={() => navigate(ROUTES.ACCOUNT_OVERVIEW)}
                    className="w-full flex items-center justify-between text-left text-[17px] leading-[22px] font-semibold text-white py-0.5 hover:opacity-90"
                    title={
                      currentAccount
                        ? `${currentAccount.bonusMiles.toLocaleString('vi-VN')} dặm${activeReg ? ` • ${activeReg.programCode}` : ''}`
                        : undefined
                    }
                  >
                    <span className="truncate">
                      {currentUser.title === 'MR' ? 'Mr.' : 'Ms.'}
                      {currentUser.lastName}
                    </span>
                    <ChevronRight className="h-4 w-4 shrink-0" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    logout();
                    pushToast({ type: 'info', title: 'Đã đăng xuất tài khoản' });
                  }}
                  className="w-full h-[32px] rounded-[12px] bg-[#006885] hover:bg-[#005066] text-[13px] font-semibold text-white flex items-center justify-center transition"
                >
                  {collapsed ? 'ĐX' : 'Đăng xuất'}
                </button>
              </div>
            ) : (
              <div className="space-y-1.5">
                {!collapsed && (
                  <img
                    src={VNA_ASSETS.LOTUSMILES_LOGO}
                    alt="Lotusmiles"
                    referrerPolicy="no-referrer"
                    className="h-[24px] w-auto mx-auto object-contain mb-1"
                  />
                )}
                <button
                  type="button"
                  onClick={() => {
                    setActiveFlyoutKey(null);
                    setLoginPopoverOpen((v) => !v);
                  }}
                  className={`w-full h-[32px] rounded-[12px] text-[13px] font-semibold transition ${
                    loginPopoverOpen
                      ? 'bg-white text-[#006885]'
                      : 'bg-[#006885] hover:bg-[#005066] text-white'
                  }`}
                >
                  {collapsed ? 'ĐN' : 'Đăng nhập'}
                </button>
                {!collapsed && (
                  <button
                    type="button"
                    onClick={() => {
                      setLoginPopoverOpen(false);
                      navigate(ROUTES.REGISTER);
                    }}
                    className="w-full h-[32px] rounded-[12px] bg-[#006885] hover:bg-[#005066] text-[13px] font-semibold text-white transition"
                  >
                    Đăng ký
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Flyout Submenu Panel (#cce1e7, 392px, border-[#66a4b6]) */}
      {activeFlyoutItem && activeFlyoutItem.groups && (
        <div
          className="hidden lg:block fixed inset-0 z-40"
          onClick={() => setActiveFlyoutKey(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{ left: collapsed ? 68 : 200 }}
            className="fixed top-9 w-[392px] max-h-[88vh] overflow-y-auto bg-[#cce1e7] rounded-[12px] p-5 text-[#292929] shadow-2xl space-y-6"
          >
            <button
              type="button"
              onClick={() => setActiveFlyoutKey(null)}
              aria-label="Đóng menu"
              className="absolute top-4 right-4 p-1 opacity-80 hover:opacity-100"
            >
              <img
                src={VNA_ASSETS.CLOSE_BLACK}
                alt="Đóng"
                referrerPolicy="no-referrer"
                className="w-6 h-6"
              />
            </button>

            {activeFlyoutItem.groups.map((grp, gIdx) => (
              <div key={gIdx} className="space-y-2.5">
                <div className="text-[16px] leading-[22px] font-semibold text-[#292929] pl-2 pb-2.5 border-b border-[#66a4b6]">
                  {grp.groupTitle}
                </div>
                <div className="space-y-1">
                  {grp.items.map((sub) => (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => {
                        setActiveFlyoutKey(null);
                        if (sub.to) navigate(sub.to);
                        else if (sub.info) openInfoModal(sub.info, sub.actionTo);
                      }}
                      className="w-full text-left text-[14px] leading-[22px] font-normal text-[#292929] p-2 rounded-[8px] hover:bg-white/45 hover:text-[#006885] transition flex items-center justify-between gap-2"
                    >
                      <span>{sub.label}</span>
                      {showNonVnaBadges && sub.badge && (
                        <span className="rounded bg-[#dba410] px-1.5 py-0.5 text-[10px] font-bold text-[#003240] shrink-0">
                          {sub.badge}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Anchored Bottom-Left Login Popover */}
      {loginPopoverOpen && !currentUser && (
        <div
          className="hidden lg:block fixed inset-0 z-40"
          onClick={() => setLoginPopoverOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{ left: collapsed ? 76 : 208 }}
            className="fixed bottom-4 w-[356px] max-h-[92vh] overflow-y-auto rounded-[16px] bg-[#f5f9fa] shadow-2xl border border-slate-200 p-5 text-[#292929] space-y-3.5"
          >
            <div className="flex items-center justify-between">
              <div className="text-[15px] font-bold">Đăng nhập Lotusmiles</div>
              <button
                type="button"
                onClick={() => setLoginPopoverOpen(false)}
                className="p-1 text-slate-500 hover:text-black"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <img
              src={VNA_ASSETS.BSV_CARDS_IMG}
              alt="Thẻ Bông Sen Vàng"
              referrerPolicy="no-referrer"
              className="w-full h-24 object-contain mx-auto"
            />

            <div className="flex gap-1.5">
              {[
                { key: 'CARD' as const, label: 'Số thẻ', icon: CreditCard },
                { key: 'EMAIL' as const, label: 'Email', icon: Mail },
                { key: 'PHONE' as const, label: 'Số điện thoại', icon: Phone },
              ].map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => {
                    setLoginTab(t.key);
                    setLoginIdentifier('');
                    setLoginErr(null);
                  }}
                  className={`flex-1 py-1.5 px-2 rounded-[24px] text-[14px] border transition ${
                    loginTab === t.key
                      ? 'bg-[#f2f7f9] border-[#006885] text-[#006885] font-semibold'
                      : 'bg-[#f9f9f9] border-transparent text-[#292929] font-normal'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <form onSubmit={handleLoginSubmit} className="space-y-2.5">
              <div>
                <label className="block text-xs font-semibold mb-1">
                  {loginTab === 'CARD' ? 'Số thẻ' : loginTab === 'EMAIL' ? 'Email' : 'Số điện thoại'}
                </label>
                <input
                  type="text"
                  value={loginIdentifier}
                  onChange={(e) => setLoginIdentifier(e.target.value)}
                  placeholder={
                    loginTab === 'CARD'
                      ? 'Nhập số thẻ'
                      : loginTab === 'EMAIL'
                        ? 'Nhập email đăng ký'
                        : 'Nhập Số điện thoại'
                  }
                  className="w-full rounded-[12px] border border-[#bdbdbd] bg-white px-3.5 py-2 text-sm focus:border-[#006885] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Mật khẩu</label>
                <div className="relative">
                  <input
                    type={showPwd ? 'text' : 'password'}
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Nhập mật khẩu"
                    className="w-full rounded-[12px] border border-[#bdbdbd] bg-white px-3.5 py-2 pr-9 text-sm focus:border-[#006885] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwd((v) => !v)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400"
                  >
                    {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {loginErr && (
                <div className="text-[11px] text-rose-700 bg-rose-50 border border-rose-200 rounded-lg p-2">
                  {loginErr}
                </div>
              )}

              <button
                type="submit"
                className="w-full rounded-[12px] bg-[#006885] hover:bg-[#005066] py-2.5 text-sm font-semibold text-white transition"
              >
                Đăng nhập
              </button>
            </form>

            <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-200/80">
              <button
                type="button"
                onClick={() => {
                  setLoginPopoverOpen(false);
                  navigate(ROUTES.FORGOT_PASSWORD);
                }}
                className="font-semibold text-[#006885] hover:underline"
              >
                Quên mật khẩu
              </button>
              <button
                type="button"
                onClick={() => {
                  setLoginPopoverOpen(false);
                  navigate(ROUTES.REGISTER);
                }}
                className="font-bold text-[#006885] hover:underline"
              >
                Đăng ký ngay
              </button>
            </div>
          </div>
        </div>
      )}

      {/* NEO Chatbot Modal */}
      {neoOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 p-4"
          onClick={() => setNeoOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[75vh]"
          >
            <div className="bg-[#006885] text-white px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <img
                  src={VNA_ASSETS.NEO_AVATAR}
                  alt="NEO"
                  referrerPolicy="no-referrer"
                  className="w-7 h-7 rounded-full"
                />
                <div className="font-bold text-sm">Trợ lý ảo NEO (Demo)</div>
              </div>
              <button type="button" onClick={() => setNeoOpen(false)}>
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 p-4 space-y-2.5 overflow-y-auto bg-slate-50 text-xs">
              {neoMessages.map((m, idx) => (
                <div
                  key={idx}
                  className={`rounded-2xl px-3.5 py-2.5 max-w-[85%] leading-relaxed ${
                    m.role === 'user'
                      ? 'ml-auto bg-[#006885] text-white'
                      : 'bg-white border border-slate-200 text-[#292929]'
                  }`}
                >
                  {m.text}
                </div>
              ))}
            </div>
            <form onSubmit={handleNeoSend} className="p-3 border-t border-slate-200 flex gap-2 bg-white">
              <input
                type="text"
                value={neoQuery}
                onChange={(e) => setNeoQuery(e.target.value)}
                placeholder="Hỏi về LotuStudents, LotusYouth, Người cao tuổi..."
                className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs focus:border-[#006885] focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-xl bg-[#006885] text-white px-3 py-2"
                aria-label="Gửi"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      )}

      <InfoPreviewModal content={infoModal} onClose={() => setInfoModal(null)} />
    </>
  );
};
