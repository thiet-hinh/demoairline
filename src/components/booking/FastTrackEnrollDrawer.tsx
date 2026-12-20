import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { LOTUS_PROGRAMS } from '../../constants/lotusPrograms';
import { ROUTES } from '../../constants/routes';
import { useAuth } from '../../contexts/AuthContext';
import { useLotuSociety } from '../../contexts/LotuSocietyContext';
import { LotusProgramCode } from '../../types';
import { CorporateOtpVerifier } from '../loyalty/CorporateOtpVerifier';
import { DocumentUploadVerifier } from '../loyalty/DocumentUploadVerifier';

interface FastTrackEnrollDrawerProps {
  open: boolean;
  initialProgram?: LotusProgramCode;
  sourceContext?: 'PROGRAM' | 'FLIGHT';
  onClose: () => void;
  onSuccess: (programCode: LotusProgramCode) => void;
}

const PROGRAM_TABS: { code: LotusProgramCode; label: string }[] = [
  { code: 'LOTUSTUDENTS', label: 'Sinh viên' },
  { code: 'LOTUSYOUTH', label: 'Khách trẻ 12–25' },
  { code: 'LOTUSOCIATES', label: 'Doanh nghiệp & Đối tác' },
];

export const FastTrackEnrollDrawer: React.FC<FastTrackEnrollDrawerProps> = ({
  open,
  initialProgram,
  sourceContext = 'PROGRAM',
  onClose,
  onSuccess,
}) => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { checkAgeEligibility, getRegistrationForProgram } = useLotuSociety();

  const stuCheck = checkAgeEligibility('LOTUSTUDENTS');
  const ythCheck = checkAgeEligibility('LOTUSYOUTH');

  const [tab, setTab] = useState<LotusProgramCode>(
    initialProgram ||
      (stuCheck.eligible ? 'LOTUSTUDENTS' : ythCheck.eligible ? 'LOTUSYOUTH' : 'LOTUSOCIATES')
  );

  useEffect(() => {
    if (open && initialProgram) {
      setTab(initialProgram);
    }
  }, [open, initialProgram]);

  if (!open || !currentUser) return null;

  const isLockedProgram = !!initialProgram;
  const activeCode: LotusProgramCode = initialProgram || tab;
  const activeProgram = LOTUS_PROGRAMS[activeCode];
  const existingReg = getRegistrationForProgram(activeCode);
  const isUpdateMode =
    existingReg?.status === 'EXPIRED' ||
    existingReg?.status === 'REJECTED' ||
    existingReg?.status === 'UPLOAD_UNKNOWN';

  const activeAgeCheck =
    activeCode === 'LOTUSOCIATES' ? { eligible: true, age: 0, reason: '' } : checkAgeEligibility(activeCode);

  const headerTitle = isUpdateMode
    ? `Cập nhật hồ sơ ${activeProgram.name}`
    : `Đăng ký ưu đãi ${activeProgram.name}`;

  const headerSubtitle =
    sourceContext === 'FLIGHT'
      ? 'Hoàn tất xác thực để áp dụng ngay cho hành trình đang chọn.'
      : activeCode === 'LOTUSTUDENTS'
        ? 'Dành cho Học sinh, Sinh viên từ 15 đến 31 tuổi.'
        : activeCode === 'LOTUSYOUTH'
          ? 'Dành cho hội viên từ 12 đến 25 tuổi.'
          : 'Dành cho cán bộ, nhân viên doanh nghiệp và đối tác.';

  return (
    <div
      className="fixed inset-0 z-[70] flex justify-end bg-black/50 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-slate-50 h-full shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-vna-800 text-white px-5 py-4 flex items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold">{headerTitle}</h3>
            <p className="text-xs text-vna-100 mt-0.5">{headerSubtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/10 shrink-0"
            aria-label="Đóng"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5 flex-1 overflow-y-auto space-y-4">
          {/* Chỉ hiển thị tab chuyển nhóm khi không mở từ một chương trình cụ thể */}
          {!isLockedProgram && (
            <div className="grid grid-cols-3 gap-2">
              {PROGRAM_TABS.map((item) => (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => setTab(item.code)}
                  className={`rounded-xl py-2 px-2 text-xs font-bold border transition ${
                    tab === item.code
                      ? 'bg-vna-500 text-white border-vna-600'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-vna-400'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          )}

          {!activeAgeCheck.eligible ? (
            <div className="rounded-2xl bg-white border border-rose-200 p-5 space-y-3 text-sm text-[#292929]">
              <div className="font-bold text-rose-800">
                Tài khoản hiện tại chưa phù hợp điều kiện độ tuổi của {activeProgram.name}
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">
                Hội viên <strong>{currentUser.fullNameDisplay}</strong>: {activeAgeCheck.reason}
              </p>
              {activeCode === 'LOTUSTUDENTS' && (
                <p className="text-xs text-slate-600 leading-relaxed">
                  Nếu Quý khách là phụ huynh đăng ký cho con đi học/du học, vui lòng đăng nhập bằng tài khoản Bông Sen Vàng đứng tên học sinh/sinh viên (15–31 tuổi).
                </p>
              )}
              {activeAgeCheck.age >= 60 && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    navigate(ROUTES.SENIOR_OFFER);
                  }}
                  className="rounded-xl bg-[#006885] hover:bg-[#005066] text-white px-4 py-2 text-xs font-semibold"
                >
                  Xem chính sách Người cao tuổi (-15%)
                </button>
              )}
            </div>
          ) : activeCode === 'LOTUSOCIATES' ? (
            <CorporateOtpVerifier
              onVerified={() => {
                onSuccess('LOTUSOCIATES');
                onClose();
              }}
            />
          ) : (
            <DocumentUploadVerifier
              programCode={activeCode}
              onSubmitted={() => {
                onSuccess(activeCode);
                onClose();
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
};
