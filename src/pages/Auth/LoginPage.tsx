import React, { useState } from 'react';
import { CreditCard, Eye, EyeOff, Mail, Phone } from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { VNA_ASSETS } from '../../config/dsmLayoutConfig';
import { ROUTES } from '../../constants/routes';
import { useAuth } from '../../contexts/AuthContext';
import { useDemoControl } from '../../contexts/DemoControlContext';
import { VnaSatisfactionFeedback } from '../../components/common/VnaSatisfactionFeedback';
import { TopUtilityOverlay } from '../../components/layout/TopUtilityOverlay';
import { MainLayout } from '../../layouts/MainLayout';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const returnUrl = searchParams.get('returnUrl') || ROUTES.ACCOUNT_OVERVIEW;
  const { login } = useAuth();
  const { pushToast } = useDemoControl();

  const [tab, setTab] = useState<'CARD' | 'EMAIL' | 'PHONE'>('CARD');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = login(tab, identifier, password);
    if (!res.ok) {
      setError(res.error || 'Đăng nhập thất bại.');
      return;
    }
    pushToast({ type: 'success', title: 'Đăng nhập Lotusmiles thành công' });
    navigate(returnUrl);
  };

  return (
    <MainLayout>
      <TopUtilityOverlay variant="inline" />

      <div className="max-w-[1090px] mx-auto px-4 sm:px-8 pt-2 pb-14 space-y-8">
        <nav
          aria-label="Breadcrumb"
          className="text-[14px] text-[#656565] flex flex-wrap items-center gap-2"
        >
          <button type="button" onClick={() => navigate(ROUTES.HOME)} className="hover:text-[#006885]">
            Trang chủ
          </button>
          <span>&gt;</span>
          <button
            type="button"
            onClick={() => navigate(ROUTES.LOTUSOCIETY_HUB)}
            className="hover:text-[#006885]"
          >
            Lotusmiles
          </button>
          <span>&gt;</span>
          <span className="text-[#292929] font-medium">Đăng nhập tài khoản</span>
        </nav>

        <div className="max-w-[460px] mx-auto rounded-[16px] bg-[#f5f9fa] border border-[#dbe6ea] shadow-[0_8px_24px_rgba(0,104,133,0.08)] p-6 sm:p-8 space-y-5 text-[#292929]">
          <div className="text-center space-y-2">
            <h1 className="text-[24px] font-bold text-[#292929]">Đăng nhập Lotusmiles</h1>
            <img
              src={VNA_ASSETS.BSV_CARDS_IMG}
              alt="Thẻ Bông Sen Vàng"
              referrerPolicy="no-referrer"
              className="w-full h-28 object-contain mx-auto"
            />
          </div>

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
                className={`flex-1 inline-flex items-center justify-center gap-1 rounded-[24px] py-2 px-2 text-[13.5px] border transition ${
                  tab === t.key
                    ? 'bg-[#f2f7f9] border-[#006885] text-[#006885] font-semibold'
                    : 'bg-white border-transparent text-[#292929] font-normal hover:text-[#006885]'
                }`}
              >
                <t.icon className="h-3.5 w-3.5 shrink-0" />
                <span>{t.label}</span>
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#292929] mb-1.5">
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
              <label className="block text-xs font-semibold text-[#292929] mb-1.5">Mật khẩu</label>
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
              <div className="rounded-lg bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="w-full rounded-[12px] bg-[#006885] hover:bg-[#005066] py-3 text-sm font-semibold text-white transition"
            >
              Đăng nhập
            </button>
          </form>

          <div className="flex items-center justify-between text-xs pt-2 border-t border-[#dbe6ea]">
            <Link to={ROUTES.FORGOT_PASSWORD} className="font-semibold text-[#006885] hover:underline">
              Quên mật khẩu
            </Link>
            <Link to={ROUTES.REGISTER} className="font-bold text-[#006885] hover:underline">
              Đăng ký tài khoản mới
            </Link>
          </div>
        </div>

        <VnaSatisfactionFeedback />
      </div>
    </MainLayout>
  );
};
