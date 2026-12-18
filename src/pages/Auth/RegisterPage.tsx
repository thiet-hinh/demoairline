import React, { useState } from 'react';
import { Award, CheckCircle2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';
import { useAuth } from '../../contexts/AuthContext';
import { useDemoControl } from '../../contexts/DemoControlContext';
import { MainLayout } from '../../layouts/MainLayout';

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { registerNewMember } = useAuth();
  const { pushToast } = useDemoControl();

  const [title, setTitle] = useState<'MR' | 'MRS' | 'MS'>('MR');
  const [lastName, setLastName] = useState('');
  const [firstName, setFirstName] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('2004-05-10');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('Demo@123');
  const [agree, setAgree] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!lastName.trim() || !firstName.trim() || !email.includes('@') || phoneNumber.trim().length < 9) {
      setError('Vui lòng điền đầy đủ Họ, Tên, Email hợp lệ và Số điện thoại (tối thiểu 9 số).');
      return;
    }
    if (!agree) {
      setError('Vui lòng đồng ý với Điều khoản & Điều kiện chương trình Bông Sen Vàng.');
      return;
    }

    const res = registerNewMember({
      title,
      lastName,
      firstName,
      dateOfBirth,
      email,
      phoneCountryCode: '84',
      phoneNumber,
      password,
    });

    if (!res.ok) {
      setError(res.error || 'Đăng ký thất bại.');
      return;
    }

    pushToast({
      type: 'success',
      title: 'Chào mừng Hội viên Bông Sen Vàng mới!',
      description: `Số thẻ ${res.cardNumber} đã được kích hoạt với +1.000 dặm thưởng.`,
    });
    navigate(ROUTES.ACCOUNT_LOTUSOCIETY);
  };

  return (
    <MainLayout>
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
        <div className="rounded-3xl bg-white border border-slate-200 shadow-lg overflow-hidden">
          <div className="bg-gradient-to-r from-vna-700 to-vna-900 p-6 text-white">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-gold-300 uppercase tracking-wider">
              <Award className="h-4 w-4" />
              <span>Đăng ký Hội viên Lotusmiles</span>
            </div>
            <h1 className="text-2xl font-extrabold mt-1">
              Đăng ký hội viên Bông Sen Vàng, nhận ngay 1.000 dặm thưởng
            </h1>
            <p className="text-xs text-vna-100 mt-1">
              Sau khi có tài khoản Lotusmiles, bạn có thể tham gia ngay LotuStudents, LotusYouth hoặc LotuSociates.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Danh xưng *</label>
                <select
                  value={title}
                  onChange={(e) => setTitle(e.target.value as 'MR' | 'MRS' | 'MS')}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm bg-white"
                >
                  <option value="MR">Ông (MR)</option>
                  <option value="MRS">Bà (MRS)</option>
                  <option value="MS">Cô (MS)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Họ (Không dấu) *</label>
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="VD: NGUYEN"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm uppercase"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Đệm và Tên *</label>
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="VD: GIA HUY"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm uppercase"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Ngày sinh (Dùng để xét tuổi LotuSociety) *
                </label>
                <input
                  type="date"
                  value={dateOfBirth}
                  onChange={(e) => setDateOfBirth(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Số điện thoại (VN +84) *</label>
                <input
                  type="tel"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="VD: 0912345678"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Địa chỉ Email *</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="email@example.com"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Mật khẩu Demo *</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            <label className="flex items-start gap-2.5 text-xs text-slate-600 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={agree}
                onChange={(e) => setAgree(e.target.checked)}
                className="mt-0.5 rounded text-vna-600"
              />
              <span>
                Tôi xác nhận đây là dữ liệu thử nghiệm cho bản Demo UX và đồng ý tạo tài khoản giả lập trên LocalStorage.
              </span>
            </label>

            {error && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-vna-500 hover:bg-vna-600 py-3 text-sm font-bold text-white transition"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>Hoàn tất đăng ký &amp; Nhận 1.000 dặm thưởng</span>
            </button>

            <div className="text-center text-xs text-slate-500 pt-2">
              Đã có tài khoản?{' '}
              <Link to={ROUTES.LOGIN} className="font-bold text-vna-600 hover:underline">
                Đăng nhập ngay
              </Link>
            </div>
          </form>
        </div>
      </div>
    </MainLayout>
  );
};
