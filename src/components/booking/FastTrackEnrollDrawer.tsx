import React, { useState } from 'react';
import { Sparkles, X } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useLotuSociety } from '../../contexts/LotuSocietyContext';
import { LotusProgramCode } from '../../types';
import { CorporateOtpVerifier } from '../loyalty/CorporateOtpVerifier';
import { DocumentUploadVerifier } from '../loyalty/DocumentUploadVerifier';

interface FastTrackEnrollDrawerProps {
  open: boolean;
  onClose: () => void;
  onSuccess: (programCode: LotusProgramCode) => void;
}

export const FastTrackEnrollDrawer: React.FC<FastTrackEnrollDrawerProps> = ({
  open,
  onClose,
  onSuccess,
}) => {
  const { currentUser } = useAuth();
  const { checkAgeEligibility } = useLotuSociety();

  const stuCheck = checkAgeEligibility('LOTUSTUDENTS');
  const ythCheck = checkAgeEligibility('LOTUSYOUTH');

  const [tab, setTab] = useState<LotusProgramCode>(
    stuCheck.eligible ? 'LOTUSTUDENTS' : ythCheck.eligible ? 'LOTUSYOUTH' : 'LOTUSOCIATES'
  );

  if (!open || !currentUser) return null;

  return (
    <div className="fixed inset-0 z-[70] flex justify-end bg-black/50 backdrop-blur-xs" onClick={onClose}>
      <div
        className="w-full max-w-xl bg-slate-50 h-full shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-vna-800 text-white px-5 py-4 flex items-center justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-gold-300 uppercase">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Cải tiến UX • Đăng ký nhanh tại luồng mua vé</span>
            </div>
            <h3 className="text-base font-extrabold mt-0.5">
              Kích hoạt ưu đãi LotuSociety (Không mất chuyến đang tìm)
            </h3>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/10">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5 flex-1 overflow-y-auto space-y-4">
          <div className="grid grid-cols-3 gap-2">
            {(['LOTUSTUDENTS', 'LOTUSYOUTH', 'LOTUSOCIATES'] as LotusProgramCode[]).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setTab(code)}
                className={`rounded-xl py-2 px-2 text-xs font-bold border ${
                  tab === code
                    ? 'bg-vna-500 text-white border-vna-600'
                    : 'bg-white text-slate-700 border-slate-200'
                }`}
              >
                {code}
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
