import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { VNA_ASSETS } from '../config/dsmLayoutConfig';
import { ROUTES } from '../constants/routes';
import { useAuth } from '../contexts/AuthContext';
import { useDemoControl } from '../contexts/DemoControlContext';
import { VnaSatisfactionFeedback } from '../components/common/VnaSatisfactionFeedback';
import { TopUtilityOverlay } from '../components/layout/TopUtilityOverlay';
import { MainLayout } from './MainLayout';

const TOP_TABS = [
  { label: 'Mua vé', to: ROUTES.BOOK_TICKETS },
  { label: 'Quản lý đặt chỗ', to: ROUTES.MANAGE_BOOKING },
  { label: 'Làm thủ tục', to: ROUTES.MANAGE_BOOKING },
  { label: 'Trạng thái chuyến bay', to: ROUTES.HOME },
  { label: 'Tra cứu lịch bay', to: ROUTES.HOME },
] as const;

export const AccountLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { currentUser } = useAuth();
  const { dsmLayout, pushToast } = useDemoControl();

  const [lotusOpen, setLotusOpen] = useState(true);
  const [earnOpen, setEarnOpen] = useState(false);
  const [redeemOpen, setRedeemOpen] = useState(false);

  // Match official VNA: /lotusmiles/lotusociety overview hides greeting & 5-tab bar (steps/907),
  // whereas my-account (steps/887), my-profile, and lotusociety-request (steps/916) show them.
  const isLotuSocietyHubOverview =
    pathname === ROUTES.ACCOUNT_LOTUSOCIETY || pathname === ROUTES.VNA_LOTUSOCIETY;

  const navItemClass = (isActive: boolean) =>
    `block w-full text-left px-3.5 py-2.5 rounded-[8px] text-[14px] transition ${
      isActive
        ? 'bg-[#cce1e7] text-[#006885] font-semibold'
        : 'text-[#292929] font-normal hover:bg-[#f2f7f9] hover:text-[#006885]'
    }`;

  const handleInfoLink = (title: string, description: string) => {
    pushToast({ type: 'info', title, description });
  };

  return (
    <MainLayout>
      {isLotuSocietyHubOverview ? (
        <TopUtilityOverlay variant="inline" />
      ) : (
        <>
          {/* Top Greeting & Inline Utility Row */}
          <div className="relative z-30 max-w-[1340px] mx-auto px-4 sm:px-8 pt-4 pb-3 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <img
                src={VNA_ASSETS.WELCOME_NIGHT}
                alt="Xin chào"
                referrerPolicy="no-referrer"
                className="w-[54px] h-[54px] object-contain shrink-0"
              />
              <div>
                <div className="text-[14px] text-[#292929]">Xin chào buổi tối</div>
                <h1 className="text-[24px] sm:text-[30px] font-semibold text-[#006885] leading-tight uppercase">
                  {currentUser?.fullNameDisplay || 'HỘI VIÊN BÔNG SEN VÀNG'}
                </h1>
              </div>
            </div>

            <TopUtilityOverlay variant="embedded" />
          </div>

          {/* Top 5-Tab Horizontal Strip (49px, subtle teal shadow) */}
          <div className="bg-white border-y border-slate-200 shadow-[0_8px_15px_-5px_rgba(22,105,135,0.12)]">
            <nav
              aria-label="Chức năng đặt vé nhanh"
              className="max-w-[1340px] mx-auto px-4 sm:px-8 h-[49px] flex items-center justify-between gap-6 overflow-x-auto no-scrollbar text-[14px] font-semibold text-[#292929]"
            >
              {TOP_TABS.map((t) => (
                <button
                  key={t.label}
                  type="button"
                  onClick={() => navigate(t.to)}
                  className="shrink-0 h-full px-2 hover:text-[#006885] border-b-2 border-transparent hover:border-[#006885] transition"
                >
                  {t.label}
                </button>
              ))}
            </nav>
          </div>
        </>
      )}

      {/* 2-Column Lotusmiles Workspace */}
      <div className="max-w-[1340px] mx-auto px-4 sm:px-8 py-7 flex flex-col lg:flex-row items-start gap-8">
        {/* Left Inner Accordion Sidebar */}
        <aside className="w-full lg:w-[215px] shrink-0 space-y-2.5">
          {/* Group 1: Lotusmiles */}
          <div>
            <button
              type="button"
              onClick={() => setLotusOpen((v) => !v)}
              className="w-full h-[46px] px-4 rounded-[8px] bg-[#006885] text-white font-semibold text-[15px] flex items-center justify-between transition hover:bg-[#005770]"
            >
              <span>Lotusmiles</span>
              {lotusOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </button>

            {lotusOpen && (
              <div className="pt-1.5 space-y-1">
                <NavLink to={ROUTES.ACCOUNT_OVERVIEW} end className={({ isActive }) => navItemClass(isActive)}>
                  Tài khoản
                </NavLink>
                <NavLink to={ROUTES.ACCOUNT_PROFILE} className={({ isActive }) => navItemClass(isActive)}>
                  Thông tin cá nhân
                </NavLink>
                <button
                  type="button"
                  onClick={() =>
                    handleInfoLink(
                      'Tài khoản Gia đình',
                      'Liên kết tối đa 5 thành viên gia đình để gộp dặm thưởng chung.'
                    )
                  }
                  className={navItemClass(false)}
                >
                  Tài khoản gia đình
                </button>
                <button
                  type="button"
                  onClick={() => navigate(`${ROUTES.ACCOUNT_OVERVIEW}#uu-dai`)}
                  className={navItemClass(false)}
                >
                  Ưu đãi của tôi
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleInfoLink(
                      'Số thẻ đẹp Bông Sen Vàng',
                      'Hội viên có thể chọn dãy số thẻ phong thủy theo năm sinh (tính năng minh họa).'
                    )
                  }
                  className={navItemClass(false)}
                >
                  Số thẻ đẹp
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleInfoLink(
                      'Email hỗ trợ Lotusmiles',
                      'lotusmiles@vietnamairlines.com (Tổng đài: 1900 1800).'
                    )
                  }
                  className={navItemClass(false)}
                >
                  Email hỗ trợ
                </button>
                <NavLink
                  to={ROUTES.ACCOUNT_LOTUSOCIETY}
                  className={({ isActive }) =>
                    navItemClass(isActive || pathname.includes('lotusociety'))
                  }
                >
                  LotuSociety
                </NavLink>
                {dsmLayout.activePreset !== 'VNA_CURRENT' && (
                  <NavLink to={ROUTES.ACCOUNT_BOOKINGS} className={({ isActive }) => navItemClass(isActive)}>
                    Lịch sử đặt chỗ (PNR)
                  </NavLink>
                )}
              </div>
            )}
          </div>

          {/* Group 2: Tích lũy dặm */}
          <div className="border-t border-slate-200 pt-2">
            <button
              type="button"
              onClick={() => setEarnOpen((v) => !v)}
              className="w-full h-[42px] px-3.5 rounded-[8px] text-[#292929] hover:bg-[#f2f7f9] font-semibold text-[14px] flex items-center justify-between"
            >
              <span>Tích lũy dặm</span>
              {earnOpen ? <ChevronUp className="h-4 w-4 text-slate-500" /> : <ChevronDown className="h-4 w-4 text-slate-500" />}
            </button>
            {earnOpen && (
              <div className="pl-2 pt-1 space-y-1 text-[13px] text-[#555555]">
                <button
                  type="button"
                  onClick={() => navigate(`${ROUTES.ACCOUNT_OVERVIEW}?tab=claim`)}
                  className="block w-full text-left px-3 py-2 rounded-[6px] hover:bg-[#f2f7f9] hover:text-[#006885]"
                >
                  Yêu cầu cộng dặm
                </button>
                <button
                  type="button"
                  onClick={() => navigate(`${ROUTES.ACCOUNT_OVERVIEW}?tab=calc`)}
                  className="block w-full text-left px-3 py-2 rounded-[6px] hover:bg-[#f2f7f9] hover:text-[#006885]"
                >
                  Tính dặm chuyến bay
                </button>
              </div>
            )}
          </div>

          {/* Group 3: Sử dụng dặm */}
          <div className="border-t border-slate-200 pt-2">
            <button
              type="button"
              onClick={() => setRedeemOpen((v) => !v)}
              className="w-full h-[42px] px-3.5 rounded-[8px] text-[#292929] hover:bg-[#f2f7f9] font-semibold text-[14px] flex items-center justify-between"
            >
              <span>Sử dụng dặm</span>
              {redeemOpen ? <ChevronUp className="h-4 w-4 text-slate-500" /> : <ChevronDown className="h-4 w-4 text-slate-500" />}
            </button>
            {redeemOpen && (
              <div className="pl-2 pt-1 space-y-1 text-[13px] text-[#555555]">
                <button
                  type="button"
                  onClick={() => navigate(ROUTES.BOOK_TICKETS)}
                  className="block w-full text-left px-3 py-2 rounded-[6px] hover:bg-[#f2f7f9] hover:text-[#006885]"
                >
                  Lấy thưởng vé máy bay
                </button>
                <button
                  type="button"
                  onClick={() => navigate(ROUTES.ACCOUNT_BOOKINGS)}
                  className="block w-full text-left px-3 py-2 rounded-[6px] hover:bg-[#f2f7f9] hover:text-[#006885]"
                >
                  Lịch sử đặt chỗ (PNR)
                </button>
              </div>
            )}
          </div>

          {/* Group 4: Mua chuyển nhượng dặm */}
          <div className="border-t border-slate-200 pt-2">
            <button
              type="button"
              onClick={() =>
                handleInfoLink(
                  'Mua / Chuyển nhượng dặm',
                  'Dịch vụ mua thêm dặm xét hạng hoặc tặng dặm cho bạn bè (Demo).'
                )
              }
              className="w-full px-3.5 py-2.5 rounded-[8px] text-left text-[#292929] hover:bg-[#f2f7f9] font-semibold text-[14px] leading-snug"
            >
              Mua chuyển nhượng dặm
            </button>
          </div>

          {/* Official Lotusmiles Sidebar Banner */}
          <button
            type="button"
            onClick={() => navigate(ROUTES.ACCOUNT_LOTUSOCIETY)}
            className="block w-full pt-2 group focus:outline-none"
          >
            <img
              src={VNA_ASSETS.LM_NAV_BANNER}
              alt="Ưu đãi hội viên Lotusmiles & LotuSociety"
              referrerPolicy="no-referrer"
              className="w-full rounded-[24px] object-cover shadow-xs group-hover:opacity-95 transition"
            />
          </button>
        </aside>

        {/* Right Main Content Area */}
        <div className="flex-1 min-w-0 w-full space-y-8">
          {children}
          <VnaSatisfactionFeedback />
        </div>
      </div>
    </MainLayout>
  );
};
