import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useDemoControl } from '../../contexts/DemoControlContext';

export const DemoDisclaimerBar: React.FC = () => {
  const { uxMode, setUxMode, setDemoDrawerOpen, resetAllDemo, pushToast } = useDemoControl();
  const { currentUser } = useAuth();

  const handleToggleUx = () => {
    const next = uxMode === 'ENHANCED' ? 'ORIGINAL' : 'ENHANCED';
    setUxMode(next);
    pushToast({
      type: 'info',
      title: next === 'ENHANCED' ? 'Đã bật Chế độ UX Cải tiến' : 'Đã bật Chế độ Mô phỏng Luồng gốc',
      description:
        next === 'ENHANCED'
          ? 'Thanh tìm kiếm tích hợp sẵn ưu đãi theo nhóm khách hàng và không làm mất hành trình.'
          : 'Bấm LotuSociety trên thanh tìm kiếm sẽ điều hướng sang cổng Lotusmiles như website gốc.',
    });
  };

  return (
    <div className="bg-vna-950 text-white border-b border-vna-800 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-1.5 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 min-w-0">
          <span className="shrink-0 rounded bg-gold-500 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-vna-950">
            DEMO / UNOFFICIAL PROTOTYPE
          </span>
          <span className="hidden md:inline text-vna-100 truncate">
            Bản mô phỏng trải nghiệm người dùng &amp; hệ sinh thái LotuSociety — Không phải website chính thức của Vietnam Airlines.
          </span>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {currentUser && (
            <span className="hidden lg:inline-flex items-center rounded-full bg-vna-800/90 px-2.5 py-0.5 text-[11px] text-vna-100 border border-vna-700">
              <span className="font-semibold">{currentUser.fullNameDisplay}</span>
            </span>
          )}

          <button
            type="button"
            onClick={handleToggleUx}
            className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition border ${
              uxMode === 'ENHANCED'
                ? 'bg-emerald-900/70 border-emerald-500/50 text-emerald-200 hover:bg-emerald-800'
                : 'bg-amber-900/70 border-amber-500/50 text-amber-200 hover:bg-amber-800'
            }`}
          >
            {uxMode === 'ENHANCED' ? 'UX: Cải tiến' : 'UX: Luồng gốc'}
          </button>

          <button
            type="button"
            onClick={() => setDemoDrawerOpen(true)}
            className="rounded-full bg-vna-700 hover:bg-vna-600 px-3 py-1 text-[11px] font-semibold text-white border border-vna-500 transition"
          >
            Tùy chỉnh
          </button>

          <button
            type="button"
            onClick={resetAllDemo}
            className="rounded-full bg-white/10 hover:bg-white/20 px-2.5 py-1 text-[11px] font-semibold text-vna-100 transition"
          >
            Đặt lại
          </button>
        </div>
      </div>
    </div>
  );
};
