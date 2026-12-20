import React, { useState } from 'react';
import { CreditCard, Eye, EyeOff, Mail, Phone, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { VNA_ASSETS } from '../../config/dsmLayoutConfig';
import { ROUTES } from '../../constants/routes';
import { useAuth } from '../../contexts/AuthContext';
import { useDemoControl } from '../../contexts/DemoControlContext';

export const LoginModal: React.FC = () => {
  const navigate = useNavigate();
  const { isLoginModalOpen, closeLoginModal, loginReturnPath, pushToast } = useDemoControl();
  const { login } = useAuth();

  const [tab, setTab] = useState<'CARD' | 'EMAIL' | 'PHONE'>('CARD');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isLoginModalOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = login(tab, identifier, password);
    if (!res.ok) {
      setError(res.error || 'Đăng nhập thất bại.');
      return;
    }
    pushToast({ type: 'success', title: 'Đăng nhập Lotusmiles thành công' });
    const target = loginReturnPath;
    closeLoginModal();
    if (target) navigate(target);
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs overflow-y-auto"
      onClick={closeLoginModal}
    >
      <div
        className="w-full max-w-[420px] rounded-[16px] bg-[#f5f9fa] shadow-2xl border border-[#dbe6ea] p-6 text-[#292929] space-y-4 my-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-[18px] font-bold text-[#292929]">Đăng nhập Lotusmiles</h2>
          <button
            type="button"
            onClick={closeLoginModal}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-white/70 hover:text-black transition"
            aria-label="Đóng"
          >
            <X className="h-5 w-5" />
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
                setTab(t.key);
                setIdentifier('');
                setError(null);
              }}
              className={`flex-1 inline-flex items-center justify-center gap-1 py-1.5 px-2 rounded-[24px] text-[13.5px] border transition ${
                tab === t.key
                  ? 'bg-[#f2f7f9] border-[#006885] text-[#006885] font-semibold'
                  : 'bg-[#f9f9f9] border-transparent text-[#292929] font-normal hover:text-[#006885]'
              }`}
            >
              <t.icon className="h-3.5 w-3.5 shrink-0" />
              <span>{t.label}</span>
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-[#292929] mb-1">
              {tab === 'CARD' ? 'Số thẻ' : tab === 'EMAIL' ? 'Email' : 'Số điện thoại'}
            </label>
            <input
              type={tab === 'EMAIL' ? 'email' : 'text'}
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder={
                tab === 'CARD'
                  ? 'Nhập số thẻ'
                  : tab === 'EMAIL'
                    ? 'Nhập email đăng ký'
                    : 'Nhập Số điện thoại'
              }
              className="w-full rounded-[12px] border border-[#bdbdbd] bg-white px-3.5 py-2.5 text-sm focus:border-[#006885] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#292929] mb-1">Mật khẩu</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Nhập mật khẩu"
                className="w-full rounded-[12px] border border-[#bdbdbd] bg-white px-3.5 py-2.5 pr-10 text-sm focus:border-[#006885] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                aria-label="Hiện/ẩn mật khẩu"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {error && (
            <div className="rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="w-full rounded-[12px] bg-[#006885] hover:bg-[#005066] py-2.5 text-sm font-semibold text-white transition"
          >
            Đăng nhập
          </button>
        </form>

        <div className="flex items-center justify-between text-xs pt-2 border-t border-[#dbe6ea]">
          <button
            type="button"
            onClick={() => {
              closeLoginModal();
              navigate(ROUTES.FORGOT_PASSWORD);
            }}
            className="font-semibold text-[#006885] hover:underline"
          >
            Quên mật khẩu
          </button>
          <button
            type="button"
            onClick={() => {
              const target = loginReturnPath;
              closeLoginModal();
              navigate(
                target
                  ? `${ROUTES.REGISTER}?returnUrl=${encodeURIComponent(target)}`
                  : ROUTES.REGISTER
              );
            }}
            className="font-bold text-[#006885] hover:underline"
          >
            Chưa là hội viên? Đăng ký ngay
          </button>
        </div>
      </div>
    </div>
  );
};
