import React, { useState } from 'react';
import { AlertCircle, Building2, CheckCircle2, MailCheck } from 'lucide-react';
import { useDemoControl } from '../../contexts/DemoControlContext';
import { useLotuSociety } from '../../contexts/LotuSocietyContext';
import { ORGANIZATIONS } from '../../mocks/organizations';

interface CorporateOtpVerifierProps {
  onVerified?: () => void;
}

export const CorporateOtpVerifier: React.FC<CorporateOtpVerifierProps> = ({ onVerified }) => {
  const { verifyCorporateEmailOtp } = useLotuSociety();
  const { pushToast } = useDemoControl();

  const [orgId, setOrgId] = useState(ORGANIZATIONS[0].id);
  const [corpEmail, setCorpEmail] = useState(`nhanvien@${ORGANIZATIONS[0].emailDomain}`);
  const [otpSent, setOtpSent] = useState(false);
  const [otpInput, setOtpInput] = useState('');
  const [agree, setAgree] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const selectedOrg = ORGANIZATIONS.find((o) => o.id === orgId) || ORGANIZATIONS[0];

  const handleOrgChange = (nextId: string) => {
    setOrgId(nextId);
    const org = ORGANIZATIONS.find((o) => o.id === nextId);
    if (org) {
      setCorpEmail(`nhanvien@${org.emailDomain}`);
    }
    setOtpSent(false);
    setError(null);
  };

  const handleSendOtp = () => {
    setError(null);
    const clean = corpEmail.trim().toLowerCase();
    if (!clean.endsWith(`@${selectedOrg.emailDomain}`)) {
      setError(
        `Email phải có tên miền @${selectedOrg.emailDomain} thuộc ${selectedOrg.name}.`
      );
      return;
    }
    if (!agree) {
      setError('Vui lòng đồng ý nhận mã OTP qua email doanh nghiệp.');
      return;
    }
    setOtpSent(true);
    pushToast({
      type: 'info',
      title: `Hộp thư đến giả lập (${clean})`,
      description: 'Mã OTP xác thực LotuSociates của bạn là: 123456',
    });
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = verifyCorporateEmailOtp({
      organizationId: orgId,
      corporateEmail: corpEmail,
      otp: otpInput,
    });
    if (!res.ok) {
      setError(res.error || 'Xác thực OTP thất bại.');
      return;
    }
    pushToast({
      type: 'success',
      title: 'Kích hoạt LotuSociates thành công!',
      description: 'Bạn đã được cấp hạn mức 10 vé ưu đãi/năm cho nhân viên & người thân.',
    });
    onVerified?.();
  };

  return (
    <div className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 space-y-5">
      <div className="border-b border-slate-100 pb-3">
        <h3 className="text-base font-bold text-vna-900">
          Xác thực Doanh nghiệp Đối tác LotuSociates (OTP Email)
        </h3>
        <p className="text-xs text-slate-500 mt-0.5">
          Không cần tải lên giấy tờ. Chọn đơn vị công tác và nhập email công ty để nhận mã OTP xác thực tức thì.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Doanh nghiệp / Tổ chức *
          </label>
          <div className="relative">
            <Building2 className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <select
              value={orgId}
              onChange={(e) => handleOrgChange(e.target.value)}
              className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2.5 text-sm bg-white"
            >
              {ORGANIZATIONS.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.name} (@{o.emailDomain})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Email doanh nghiệp (@{selectedOrg.emailDomain}) *
          </label>
          <input
            type="email"
            value={corpEmail}
            onChange={(e) => setCorpEmail(e.target.value)}
            placeholder={`ten.ban@${selectedOrg.emailDomain}`}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
        </div>
      </div>

      <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer">
        <input
          type="checkbox"
          checked={agree}
          onChange={(e) => setAgree(e.target.checked)}
          className="mt-0.5 rounded text-vna-600"
        />
        <span>
          Tôi đồng ý nhận mã OTP phục vụ xác thực liên kết doanh nghiệp theo Chính sách bảo mật thông tin của Vietnam Airlines.
        </span>
      </label>

      {error && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 flex items-center gap-2 text-xs text-rose-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {!otpSent ? (
        <button
          type="button"
          onClick={handleSendOtp}
          className="inline-flex items-center gap-2 rounded-xl bg-vna-500 hover:bg-vna-600 px-5 py-2.5 text-sm font-bold text-white"
        >
          <MailCheck className="h-4 w-4" />
          <span>Gửi mã OTP xác thực</span>
        </button>
      ) : (
        <form onSubmit={handleVerifyOtp} className="rounded-2xl bg-vna-50 border border-vna-200 p-4 space-y-3">
          <div className="text-xs text-vna-900">
            Mã OTP gồm 6 chữ số đã được gửi tới <strong>{corpEmail}</strong> (Mã Demo:{' '}
            <strong className="font-mono text-vna-700">123456</strong>).
          </div>
          <div className="flex flex-wrap gap-2">
            <input
              type="text"
              maxLength={6}
              value={otpInput}
              onChange={(e) => setOtpInput(e.target.value)}
              placeholder="Nhập 123456"
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-mono tracking-widest w-44"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-5 py-2 text-sm font-bold text-white"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>Xác thực OTP</span>
            </button>
            <button
              type="button"
              onClick={() => setOtpInput('123456')}
              className="rounded-xl border border-vna-300 bg-white px-3 py-2 text-xs font-semibold text-vna-700"
            >
              Điền nhanh 123456
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
