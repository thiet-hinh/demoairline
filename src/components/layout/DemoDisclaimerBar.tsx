import React from 'react';
import { RotateCcw, SlidersHorizontal, Sparkles, UserCheck } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useDemoControl } from '../../contexts/DemoControlContext';
import { useLotuSociety } from '../../contexts/LotuSocietyContext';

export const DemoDisclaimerBar: React.FC = () => {
  const { uxMode, setUxMode, setDemoDrawerOpen, resetAllDemo, pushToast } = useDemoControl();
  const { currentUser } = useAuth();
  const { getPrimaryActiveRegistration } = useLotuSociety();

  const activeReg = getPrimaryActiveRegistration();

  const handleToggleUx = () => {
    const next = uxMode === 'ENHANCED' ? 'ORIGINAL' : 'ENHANCED';
    setUxMode(next);
    pushToast({
      type: 'info',
      title: next === 'ENHANCED' ? 'Đã bật Chế độ UX Cải tiến' : 'Đã bật Chế độ Mô phỏng Luồng gốc',
      description:
        next === 'ENHANCED'
          ? 'Thanh tìm kiếm tích hợp sẵn đặc quyền LotuSociety và không làm mất hành trình.'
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
            <span className="hidden lg:inline-flex items-center gap-1.5 rounded-full bg-vna-800/90 px-2.5 py-0.5 text-[11px] text-vna-100 border border-vna-700">
              <UserCheck className="h-3.5 w-3.5 text-gold-400" />
              <span className="font-semibold">{currentUser.fullNameDisplay}</span>
              {activeReg && (
                <span className="text-gold-300 font-bold">• {activeReg.programCode}</span>
              )}
            </span>
          )}

          <button
            type="button"
            onClick={handleToggleUx}
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold transition border ${
              uxMode === 'ENHANCED'
                ? 'bg-emerald-900/70 border-emerald-500/50 text-emerald-200 hover:bg-emerald-800'
                : 'bg-amber-900/70 border-amber-500/50 text-amber-200 hover:bg-amber-800'
            }`}
            title="Chuyển đổi để so sánh giữa Luồng gốc và Phiên bản UX Cải tiến"
          >
            <Sparkles className="h-3 w-3" />
            <span>{uxMode === 'ENHANCED' ? 'UX: Cải tiến' : 'UX: Luồng gốc'}</span>
          </button>

          <button
            type="button"
            onClick={() => setDemoDrawerOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full bg-vna-700 hover:bg-vna-600 px-3 py-1 text-[11px] font-semibold text-white border border-vna-500 transition"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-gold-300" />
            <span>Bảng Demo</span>
          </button>

          <button
            type="button"
            onClick={resetAllDemo}
            className="inline-flex items-center gap-1 rounded-full bg-white/10 hover:bg-white/20 px-2.5 py-1 text-[11px] font-semibold text-vna-100 transition"
            title="Khôi phục toàn bộ dữ liệu demo về trạng thái ban đầu"
          >
            <RotateCcw className="h-3 w-3" />
            <span className="hidden sm:inline">Reset</span>
          </button>
        </div>
      </div>
    </div>
  );
};
