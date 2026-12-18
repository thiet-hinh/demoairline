import React, { useState } from 'react';
import { CreditCard, Eye, EyeOff, Mail, Phone, Sparkles, UserCheck } from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';
import { useAuth } from '../../contexts/AuthContext';
import { useDemoControl } from '../../contexts/DemoControlContext';
import { MainLayout } from '../../layouts/MainLayout';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const returnUrl = searchParams.get('returnUrl') || ROUTES.ACCOUNT_OVERVIEW;
  const { users, accounts, login, quickLoginPersona } = useAuth();
  const { pushToast } = useDemoControl();

  const [tab, setTab] = useState<'CARD' | 'EMAIL' | 'PHONE'>('CARD');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('Demo@123');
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
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
        <div className="rounded-3xl bg-white border border-slate-200 shadow-lg overflow-hidden grid grid-cols-1 md:grid-cols-12">
          <form onSubmit={handleSubmit} className="md:col-span-6 p-6 sm:p-8 space-y-5 border-b md:border-b-0 md:border-r border-slate-100">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-vna-600">
                Lotusmiles Member Portal
              </span>
              <h1 className="text-2xl font-extrabold text-vna-900 mt-1">Đăng nhập tài khoản</h1>
            </div>

            <div className="flex gap-1.5 bg-slate-100 p-1 rounded-full">
              {[
                { key: 'CARD' as const, label: 'Số thẻ', icon: CreditCard },
                { key: 'EMAIL' as const, label: 'Email', icon: Mail },
                { key: 'PHONE' as const, label: 'SĐT', icon: Phone },
              ].map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => {
                    setTab(t.key);
                    setIdentifier('');
                    setError(null);
                  }}
                  className={`flex-1 inline-flex items-center justify-center gap-1 rounded-full py-2 text-xs font-bold transition ${
                    tab === t.key ? 'bg-vna-50 text-vna-700 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  <t.icon className="h-3.5 w-3.5" />
                  <span>{t.label}</span>
                </button>
              ))}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                {tab === 'CARD' ? 'Số thẻ Bông Sen Vàng' : tab === 'EMAIL' ? 'Email' : 'Số điện thoại'}
              </label>
              <input
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder={
                  tab === 'CARD' ? '9088123456' : tab === 'EMAIL' ? 'minhkhoa.demo@student.edu.vn' : '912345678'
                }
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-vna-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Mật khẩu</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 pr-10 text-sm focus:border-vna-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="w-full rounded-xl bg-vna-500 hover:bg-vna-600 py-3 text-sm font-bold text-white"
            >
              Đăng nhập
            </button>

            <div className="flex items-center justify-between text-xs pt-1">
              <Link to={ROUTES.FORGOT_PASSWORD} className="font-semibold text-vna-600 hover:underline">
                Quên mật khẩu?
              </Link>
              <Link to={ROUTES.REGISTER} className="font-bold text-vna-700 hover:underline">
                Đăng ký Hội viên mới
              </Link>
            </div>
          </form>

          <div className="md:col-span-6 p-6 sm:p-8 bg-vna-50/50 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-vna-800">
              <Sparkles className="h-4 w-4 text-gold-600" />
              <span>Chọn nhanh Tài khoản Demo</span>
            </div>
            <div className="space-y-2.5">
              {users.map((u) => {
                const acc = accounts.find((a) => a.userId === u.id);
                return (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => {
                      quickLoginPersona(u.id);
                      pushToast({ type: 'success', title: `Đã đăng nhập: ${u.fullNameDisplay}` });
                      navigate(returnUrl);
                    }}
                    className="w-full text-left rounded-xl bg-white border border-slate-200 hover:border-vna-500 p-3 transition"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-vna-900 flex items-center gap-1.5">
                        <UserCheck className="h-3.5 w-3.5 text-vna-500" />
                        {u.fullNameDisplay}
                      </span>
                      <span className="text-[11px] font-mono text-slate-500">{acc?.cardNumber}</span>
                    </div>
                    <div className="text-[11px] font-semibold text-vna-700 mt-1">{u.personaLabel}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">{u.personaDescription}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};
