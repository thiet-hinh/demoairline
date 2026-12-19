import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useLotuSociety } from '../../contexts/LotuSocietyContext';
import { LotusProgramCode } from '../../types';
import { CorporateOtpVerifier } from '../loyalty/CorporateOtpVerifier';
import { DocumentUploadVerifier } from '../loyalty/DocumentUploadVerifier';

interface FastTrackEnrollDrawerProps {
  open: boolean;
  initialProgram?: LotusProgramCode;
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
  onClose,
  onSuccess,
}) => {
  const { currentUser } = useAuth();
  const { checkAgeEligibility } = useLotuSociety();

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

  return (
    <div
      className="fixed inset-0 z-[70] flex justify-end bg-black/50 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-slate-50 h-full shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-vna-800 text-white px-5 py-4 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold">
              Xác thực ưu đãi theo nhóm khách hàng
            </h3>
            <p className="text-xs text-vna-100 mt-0.5">
              Thực hiện ngay tại chỗ, không mất chuyến bay đang tìm.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/10"
            aria-label="Đóng"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5 flex-1 overflow-y-auto space-y-4">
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

          {tab === 'LOTUSOCIATES' ? (
            <CorporateOtpVerifier
              onVerified={() => {
                onSuccess('LOTUSOCIATES');
                onClose();
              }}
            />
          ) : (
            <DocumentUploadVerifier
              programCode={tab}
              onSubmitted={() => {
                onSuccess(tab);
                onClose();
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
};
