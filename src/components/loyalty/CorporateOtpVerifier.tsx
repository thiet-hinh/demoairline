import React, { useState } from 'react';
import { useDemoControl } from '../../contexts/DemoControlContext';
import { useLotuSociety } from '../../contexts/LotuSocietyContext';
import { ORGANIZATIONS } from '../../mocks/organizations';

interface CorporateOtpVerifierProps {
  onVerified?: () => void;
}

export const CorporateOtpVerifier: React.FC<CorporateOtpVerifierProps> = ({ onVerified }) => {
  const { verifyCorporateEmailOtp } = useLotuSociety();
  const { dsmLayout, pushToast } = useDemoControl();
  const isPolicy2027 = dsmLayout.activePreset !== 'VNA_CURRENT';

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

  const handleEmailChange = (val: string) => {
    setCorpEmail(val);
    if (isPolicy2027 && val.includes('@')) {
      const domain = val.split('@')[1]?.trim().toLowerCase();
      const matched = ORGANIZATIONS.find((o) => domain === o.emailDomain || domain?.endsWith(`.${o.emailDomain}`));
      if (matched && matched.id !== orgId) {
        setOrgId(matched.id);
        setOtpSent(false);
        setError(null);
      }
    }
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
      description: isPolicy2027
        ? 'Chính sách 2027: Không giới hạn số vé ưu đãi/năm trên web, giảm 10–15% & giảm đến 50% hành lý/chọn ghế.'
        : 'Bạn đã được cấp hạn mức 10 vé ưu đãi/năm cho nhân viên & người thân.',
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
          {isPolicy2027
            ? 'Không cần tải giấy tờ. Chỉ cần nhập email công ty — hệ thống tự nhận diện doanh nghiệp/đối tác (kể cả nhóm chuỗi cung ứng 2027) và gửi mã OTP. Không giới hạn số vé trên web.'
            : 'Không cần tải lên giấy tờ. Chọn đơn vị công tác và nhập email công ty để nhận mã OTP xác thực tức thì.'}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Doanh nghiệp / Tổ chức *
          </label>
          <select
            value={orgId}
            onChange={(e) => handleOrgChange(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white"
          >
            {ORGANIZATIONS.map((o) => (
              <option key={o.id} value={o.id}>
                {o.name} (@{o.emailDomain})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Email doanh nghiệp (@{selectedOrg.emailDomain}) *
          </label>
          <input
            type="email"
            value={corpEmail}
            onChange={(e) => handleEmailChange(e.target.value)}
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
        <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700 font-medium">
          {error}
        </div>
      )}

      {!otpSent ? (
        <button
          type="button"
          onClick={handleSendOtp}
          className="rounded-xl bg-vna-500 hover:bg-vna-600 px-5 py-2.5 text-sm font-bold text-white"
        >
          Gửi mã OTP xác thực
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
              className="rounded-xl bg-emerald-600 hover:bg-emerald-700 px-5 py-2 text-sm font-bold text-white"
            >
              Xác thực OTP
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
