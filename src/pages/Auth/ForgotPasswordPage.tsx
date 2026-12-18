import React, { useState } from 'react';
import { CheckCircle2, KeyRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';
import { MainLayout } from '../../layouts/MainLayout';

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes('@')) return;
    setSent(true);
  };

  return (
    <MainLayout>
      <div className="max-w-md mx-auto px-4 py-14">
        <div className="rounded-3xl bg-white border border-slate-200 p-7 shadow-lg space-y-5">
          <div className="h-11 w-11 rounded-2xl bg-vna-50 text-vna-600 flex items-center justify-center">
            <KeyRound className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-vna-900">Khôi phục mật khẩu (Demo)</h1>
            <p className="text-xs text-slate-600 mt-1">
              Nhập email đăng ký hội viên Bông Sen Vàng để mô phỏng gửi liên kết đặt lại mật khẩu.
            </p>
          </div>

          {sent ? (
            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-xs text-emerald-900 space-y-2">
              <div className="flex items-center gap-2 font-bold">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                <span>Đã gửi yêu cầu khôi phục giả lập!</span>
              </div>
              <p>
                Với tài khoản mẫu trong bản Demo, mật khẩu mặc định luôn là{' '}
                <strong className="font-mono">Demo@123</strong>.
              </p>
              <Link
                to={ROUTES.LOGIN}
                className="inline-block mt-2 rounded-xl bg-vna-500 text-white px-4 py-2 font-bold"
              >
                Quay lại Đăng nhập
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Nhập email hội viên..."
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
              <button
                type="submit"
                className="w-full rounded-xl bg-vna-500 hover:bg-vna-600 py-2.5 text-sm font-bold text-white"
              >
                Gửi hướng dẫn khôi phục
              </button>
            </form>
          )}
        </div>
      </div>
    </MainLayout>
  );
};
