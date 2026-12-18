import React, { useState } from 'react';
import { CreditCard, Eye, EyeOff, Mail, Phone, Sparkles, UserCheck, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';
import { useAuth } from '../../contexts/AuthContext';
import { useDemoControl } from '../../contexts/DemoControlContext';
import { useLotuSociety } from '../../contexts/LotuSocietyContext';

export const LoginModal: React.FC = () => {
  const navigate = useNavigate();
  const { isLoginModalOpen, closeLoginModal, loginReturnPath, pushToast } = useDemoControl();
  const { users, accounts, login, quickLoginPersona } = useAuth();
  const { registrations } = useLotuSociety();

  const [tab, setTab] = useState<'CARD' | 'EMAIL' | 'PHONE'>('CARD');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('Demo@123');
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

  const handleQuickLogin = (userId: string, fullName: string) => {
    quickLoginPersona(userId);
    pushToast({
      type: 'success',
      title: `Đã đăng nhập nhanh: ${fullName}`,
      description: 'Hồ sơ hội viên & quyền lợi LotuSociety đã được đồng bộ.',
    });
    const target = loginReturnPath;
    closeLoginModal();
    if (target) navigate(target);
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs overflow-y-auto"
      onClick={closeLoginModal}
    >
      <div
        className="w-full max-w-2xl rounded-3xl bg-white shadow-2xl border border-slate-200 overflow-hidden my-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-gradient-to-r from-vna-800 to-vna-600 px-6 py-5 text-white flex items-center justify-between">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-gold-300">
              Chương trình Bông Sen Vàng • Demo Account
            </div>
            <h2 className="text-xl font-bold mt-0.5">Đăng nhập Hội viên Lotusmiles</h2>
          </div>
          <button
            type="button"
            onClick={closeLoginModal}
            className="rounded-xl p-1.5 text-white/80 hover:bg-white/10"
            aria-label="Đóng"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12">
          {/* Cột trái: Form đăng nhập chuẩn 3 tab VNA */}
          <form onSubmit={handleSubmit} className="md:col-span-6 p-6 space-y-4 border-b md:border-b-0 md:border-r border-slate-100">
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
                  className={`flex-1 inline-flex items-center justify-center gap-1 rounded-full py-1.5 text-xs font-semibold transition ${
                    tab === t.key
                      ? 'bg-vna-50 text-vna-600 shadow-xs'
                      : 'text-slate-600 hover:text-vna-700'
                  }`}
                >
                  <t.icon className="h-3.5 w-3.5" />
                  <span>{t.label}</span>
                </button>
              ))}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {tab === 'CARD' ? 'Số thẻ Bông Sen Vàng' : tab === 'EMAIL' ? 'Email đăng ký' : 'Số điện thoại'}
              </label>
              <input
                type={tab === 'EMAIL' ? 'email' : 'text'}
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder={
                  tab === 'CARD'
                    ? 'VD: 9088123456'
                    : tab === 'EMAIL'
                      ? 'VD: minhkhoa.demo@student.edu.vn'
                      : 'VD: 912345678'
                }
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-vna-500 focus:outline-none focus:ring-2 focus:ring-vna-100"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Mật khẩu</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Nhập mật khẩu (Demo@123)"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 pr-10 text-sm focus:border-vna-500 focus:outline-none focus:ring-2 focus:ring-vna-100"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="w-full rounded-xl bg-vna-500 hover:bg-vna-600 py-2.5 text-sm font-bold text-white transition"
            >
              Đăng nhập
            </button>

            <div className="flex items-center justify-between text-xs pt-1">
              <button
                type="button"
                onClick={() => {
                  closeLoginModal();
                  navigate(ROUTES.FORGOT_PASSWORD);
                }}
                className="font-semibold text-vna-600 hover:underline"
              >
                Quên mật khẩu?
              </button>
              <button
                type="button"
                onClick={() => {
                  closeLoginModal();
                  navigate(ROUTES.REGISTER);
                }}
                className="font-bold text-vna-700 hover:underline"
              >
                Đăng ký Hội viên mới
              </button>
            </div>
          </form>

          {/* Cột phải: Đăng nhập nhanh tài khoản mẫu */}
          <div className="md:col-span-6 p-6 bg-vna-50/50 space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-vna-800">
              <Sparkles className="h-4 w-4 text-gold-600" />
              <span>Đăng nhập nhanh Tài khoản mẫu (1 chạm)</span>
            </div>
            <div className="space-y-2 max-h-[320px] overflow-y-auto pr-1">
              {users.map((u) => {
                const acc = accounts.find((a) => a.userId === u.id);
                const reg = registrations.find((r) => r.accountId === acc?.id);
                return (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => handleQuickLogin(u.id, u.fullNameDisplay)}
                    className="w-full text-left rounded-xl bg-white border border-slate-200 hover:border-vna-500 hover:bg-vna-50/40 p-2.5 transition group"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-vna-900 group-hover:text-vna-600 flex items-center gap-1.5">
                        <UserCheck className="h-3.5 w-3.5 text-vna-500" />
                        {u.fullNameDisplay}
                      </span>
                      <span className="text-[10px] font-mono text-slate-500">{acc?.cardNumber}</span>
                    </div>
                    <div className="text-[11px] font-semibold text-vna-700 mt-0.5">{u.personaLabel}</div>
                    {reg && (
                      <div className="text-[10px] text-slate-500 mt-0.5">
                        {reg.programCode}: <strong>{reg.status}</strong>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
