import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Clock,
  CreditCard,
  Eye,
  EyeOff,
  Info,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { VNA_ASSETS } from '../../config/dsmLayoutConfig';
import { ROUTES } from '../../constants/routes';
import { useAuth } from '../../contexts/AuthContext';
import { useDemoControl } from '../../contexts/DemoControlContext';
import { VnaSatisfactionFeedback } from '../../components/common/VnaSatisfactionFeedback';
import { TopUtilityOverlay } from '../../components/layout/TopUtilityOverlay';
import { MainLayout } from '../../layouts/MainLayout';
import { calculateAgeAtDate, getTodayISO } from '../../utils/dateUtils';
import { normalizePassengerName } from '../../utils/formatters';

function buildAbbreviatedCardName(lastName: string, firstName: string): string {
  const ln = normalizePassengerName(lastName).trim();
  const fn = normalizePassengerName(firstName).trim();
  if (!ln && !fn) return '';
  const combined = `${ln} ${fn}`.trim();
  if (combined.length <= 25) return combined;
  const firstParts = fn.split(/\s+/).filter(Boolean);
  if (firstParts.length <= 1) return combined.slice(0, 25);
  const tail = firstParts[firstParts.length - 1];
  const initials = firstParts
    .slice(0, -1)
    .map((p) => `${p.charAt(0)}.`)
    .join(' ');
  return `${ln} ${initials} ${tail}`.trim().slice(0, 25);
}

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { registerNewMember } = useAuth();
  const { dsmLayout, pushToast } = useDemoControl();

  const quickEnabled = dsmLayout.placements.enableQuickReserveRegister;
  const [quickMode, setQuickMode] = useState(quickEnabled);

  useEffect(() => {
    setQuickMode(quickEnabled);
  }, [quickEnabled]);

  const [title, setTitle] = useState<'MR' | 'MRS' | 'MS'>('MR');
  const [lastName, setLastName] = useState('');
  const [firstName, setFirstName] = useState('');
  const [cardNameEdited, setCardNameEdited] = useState(false);
  const [cardNameCustom, setCardNameCustom] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('2004-05-10');
  const [nationality, setNationality] = useState('VN');
  const [countryRegion, setCountryRegion] = useState('VN');
  const [cityProvince, setCityProvince] = useState('Hà Nội');
  const [languagePref, setLanguagePref] = useState('Tiếng Việt');
  const [email, setEmail] = useState('');
  const [phoneCountryCode, setPhoneCountryCode] = useState('84');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [promoOrReferral, setPromoOrReferral] = useState('');
  const [showOptionalQuick, setShowOptionalQuick] = useState(false);

  const [password, setPassword] = useState('Demo@123');
  const [confirmPassword, setConfirmPassword] = useState('Demo@123');
  const [showPassword, setShowPassword] = useState(false);
  const [captchaChallenge, setCaptchaChallenge] = useState('VNA27');
  const [captchaInput, setCaptchaInput] = useState('VNA27');

  const [agreeTerms, setAgreeTerms] = useState(true);
  const [agreeMarketing, setAgreeMarketing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const normalizedLast = useMemo(() => normalizePassengerName(lastName).trim(), [lastName]);
  const normalizedFirst = useMemo(() => normalizePassengerName(firstName).trim(), [firstName]);
  const autoCardName = useMemo(
    () => buildAbbreviatedCardName(lastName, firstName),
    [lastName, firstName]
  );
  const effectiveCardName = cardNameEdited ? cardNameCustom : autoCardName;

  const age = useMemo(
    () => (dateOfBirth ? calculateAgeAtDate(dateOfBirth, getTodayISO()) : 0),
    [dateOfBirth]
  );
  const eligibleStudent = age >= 15 && age <= 31;
  const eligibleYouth = age >= 12 && age <= 25;

  const pwdRules = useMemo(
    () => ({
      minLen: password.length >= 8,
      upper: /[A-Z]/.test(password),
      lower: /[a-z]/.test(password),
      number: /[0-9]/.test(password),
      special: /[@!$%*?&]/.test(password),
    }),
    [password]
  );

  const regenerateCaptcha = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let next = '';
    for (let i = 0; i < 5; i++) {
      next += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setCaptchaChallenge(next);
    setCaptchaInput('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!normalizedLast || !normalizedFirst) {
      setError('Họ và Đệm và Tên là bắt buộc (tiếng Việt không dấu theo CCCD/Hộ chiếu).');
      return;
    }
    if (age < 2) {
      setError('Khách hàng dưới 2 tuổi chưa thể đăng ký Hội viên Bông Sen Vàng.');
      return;
    }
    if (!email.includes('@')) {
      setError('Email không đúng định dạng.');
      return;
    }
    if (phoneNumber.trim().length < 9) {
      setError('Số điện thoại không hợp lệ (cần tối thiểu 9 chữ số).');
      return;
    }

    if (!quickMode) {
      const allPwdOk =
        pwdRules.minLen && pwdRules.upper && pwdRules.lower && pwdRules.number && pwdRules.special;
      if (!allPwdOk) {
        setError(
          "Mật khẩu tối thiểu 8 ký tự, gồm chữ hoa, chữ thường, số và ký tự đặc biệt (@ ! $ % * ? &). Ví dụ: 'Demo@123'"
        );
        return;
      }
      if (password !== confirmPassword) {
        setError('Mật khẩu nhắc lại không khớp.');
        return;
      }
      if (captchaInput.trim().toUpperCase() !== captchaChallenge.toUpperCase()) {
        setError('Mã Captcha không hợp lệ. Vui lòng nhập đúng mã hiển thị.');
        return;
      }
    }

    if (!agreeTerms) {
      setError(
        'Quý khách vui lòng đồng ý Điều kiện và điều khoản của Chương trình trước khi đăng ký tài khoản Bông Sen Vàng.'
      );
      return;
    }

    const res = registerNewMember({
      title,
      lastName: normalizedLast,
      firstName: normalizedFirst,
      dateOfBirth,
      email,
      phoneCountryCode,
      phoneNumber,
      password: password || 'Demo@123',
    });

    if (!res.ok) {
      setError(res.error || 'Đăng ký thất bại.');
      return;
    }

    pushToast({
      type: 'success',
      title: quickMode
        ? 'Đã tạo tài khoản Giữ suất ưu đãi thành công!'
        : 'Đăng ký Hội viên Bông Sen Vàng thành công!',
      description: `Số thẻ ${res.cardNumber} đã kích hoạt (+1.000 dặm thưởng). Bạn có thể bổ sung thẻ SV hoặc đặt vé ngay.`,
    });
    navigate(ROUTES.VNA_LOTUSOCIETY);
  };

  const inputClass =
    'w-full h-[42px] rounded-[12px] border border-[#bdbdbd] bg-white px-3.5 text-[14px] text-[#292929] focus:border-[#006885] focus:outline-none';
  const labelClass = 'block text-[13px] font-semibold text-[#292929] mb-1.5';

  return (
    <MainLayout>
      <TopUtilityOverlay variant="inline" />

      <div className="max-w-[1090px] mx-auto px-4 sm:px-8 pt-2 pb-14 space-y-6">
        {/* Breadcrumb chuẩn VNA */}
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
          <span className="text-[#292929] font-medium">Đăng ký tài khoản</span>
        </nav>

        {/* Header tiêu đề chuẩn /lotusmiles/enroll-new */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#dbe6ea] pb-5">
          <div className="space-y-1.5">
            <h1 className="text-[30px] sm:text-[36px] font-semibold text-[#292929] leading-tight">
              Đăng ký tài khoản
            </h1>
            <p className="text-[15px] text-[#006885] font-semibold">
              Đăng ký hội viên Bông Sen Vàng, nhận ngay 1.000 dặm thưởng.
            </p>
          </div>
          <img
            src={VNA_ASSETS.BSV_CARDS_IMG}
            alt="Thẻ Hội viên Bông Sen Vàng"
            referrerPolicy="no-referrer"
            className="h-16 sm:h-20 w-auto object-contain self-start md:self-center"
          />
        </header>

        {/* Bản Mới: Dải Quyền lợi chữ to dễ thấy + Chuyển nhanh 30s / Đầy đủ chuẩn VNA */}
        {quickEnabled && (
          <section className="rounded-[16px] bg-white border border-[#b8d7e0] shadow-[0_6px_18px_rgba(0,104,133,0.08)] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex items-center gap-2 text-[12px] font-bold uppercase tracking-wider text-[#006885]">
                <Sparkles className="h-4 w-4 text-[#dba410]" />
                <span>Tạo tài khoản dự phòng 30 giây — Có nhu cầu là săn vé ngay</span>
              </div>
              <div className="inline-flex rounded-[24px] bg-[#f2f7f9] border border-[#cce1e7] p-0.5 text-[12px] font-semibold">
                <button
                  type="button"
                  onClick={() => setQuickMode(true)}
                  className={`rounded-[20px] px-3.5 py-1 transition ${
                    quickMode ? 'bg-[#006885] text-white' : 'text-[#005066] hover:text-[#006885]'
                  }`}
                >
                  Giữ suất nhanh 30s (5 ô)
                </button>
                <button
                  type="button"
                  onClick={() => setQuickMode(false)}
                  className={`rounded-[20px] px-3.5 py-1 transition ${
                    !quickMode ? 'bg-[#006885] text-white' : 'text-[#005066] hover:text-[#006885]'
                  }`}
                >
                  Biểu mẫu đầy đủ VNA (15 ô)
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center">
              <div className="rounded-[12px] bg-[#f2f7f9] border border-[#dbe6ea] p-3">
                <div className="text-[24px] font-extrabold text-[#006885] leading-tight">-10%</div>
                <div className="text-[12px] font-semibold text-[#292929] mt-0.5">
                  Giá vé LotuStudents &amp; Youth
                </div>
              </div>
              <div className="rounded-[12px] bg-[#f2f7f9] border border-[#dbe6ea] p-3">
                <div className="text-[24px] font-extrabold text-[#006885] leading-tight">+23kg</div>
                <div className="text-[12px] font-semibold text-[#292929] mt-0.5">
                  01 kiện hành lý ký gửi miễn phí
                </div>
              </div>
              <div className="rounded-[12px] bg-[#fdf8e6] border border-[#ecd590] p-3">
                <div className="text-[24px] font-extrabold text-[#c3820b] leading-tight">0đ</div>
                <div className="text-[12px] font-semibold text-[#292929] mt-0.5">
                  Đổi vé lần 1 • Chưa cần chụp thẻ SV ngay
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Hộp lưu ý chuẩn từ enroll-new */}
        <div className="rounded-[12px] bg-[#f2f7f9] border border-[#cce1e7] p-4 flex items-start gap-3 text-[12.5px] text-[#292929] leading-relaxed">
          <Info className="h-4 w-4 text-[#006885] shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-[#a62c2a]">*Trường bắt buộc.</span> Quý khách vui lòng sử
            dụng <strong>tiếng Việt không dấu</strong> và không sử dụng ký tự đặc biệt, nhập đầy đủ Họ và
            Đệm &amp; Tên đúng như trên CCCD/Hộ chiếu. Nếu tên đầy đủ vượt quá 41 ký tự, vui lòng viết tắt
            tên đệm (Ví dụ Họ: <span className="font-mono">NGUYEN</span>, Đệm và tên:{' '}
            <span className="font-mono">V T T K N A DUONG MAI</span>).
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* KHỐI 1: THÔNG TIN CÁ NHÂN (5 ô chuẩn IATA ở Bản Mới hoặc 12 ô ở Bản Cũ) */}
          <section className="rounded-[16px] bg-white border border-[#dbe6ea] p-6 sm:p-8 shadow-2xs space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#eef4f6] pb-3">
              <div>
                <h2 className="text-[18px] font-bold text-[#006885]">
                  {quickMode ? 'Nhập thông tin đăng ký nhanh (30 giây)' : 'Thông tin cá nhân'}
                </h2>
                <p className="text-[12.5px] text-[#656565] mt-0.5">
                  {quickMode
                    ? 'Chỉ 5 thông tin cốt lõi chuẩn vé máy bay để giữ suất & nhận +1.000 dặm. Thẻ SV tải sau khi đặt vé.'
                    : 'Nhập thông tin đăng ký theo đúng giấy tờ tùy thân do chính phủ cấp.'}
                </p>
              </div>
              {quickMode && (
                <span className="rounded-full bg-[#fcf5c5] border border-[#dba410] px-3 py-1 text-[11px] font-bold text-[#6d3d16]">
                  5/15 trường • Chuẩn IATA
                </span>
              )}
            </div>

            {quickMode ? (
              <>
                {/* Bản Mới: 2 ô ngang Họ + Đệm và Tên chuẩn IATA + live preview */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>
                      Họ (như CCCD, không dấu) <span className="text-[#a62c2a]">*</span>
                    </label>
                    <input
                      type="text"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      placeholder="VD: NGUYEN (hoặc NGUYEN KHOA)"
                      className={`${inputClass} uppercase`}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>
                      Đệm và Tên (như CCCD, không dấu) <span className="text-[#a62c2a]">*</span>
                    </label>
                    <input
                      type="text"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder="VD: GIA HUY"
                      className={`${inputClass} uppercase`}
                    />
                  </div>
                </div>

                {/* Live IATA Ticket & Card Preview */}
                <div className="rounded-[12px] bg-[#f2f7f9] border border-[#cce1e7] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[12px]">
                  <div className="text-[#003240]">
                    Tên in chuẩn trên thẻ Bông Sen Vàng &amp; vé máy bay:{' '}
                    <strong className="font-mono text-[#006885]">
                      {normalizedLast || 'HO'} / {normalizedFirst || 'DEM VA TEN'}
                    </strong>
                  </div>
                  <div className="text-[#525252]">
                    Hiển thị trên thẻ (≤ 25 ký tự):{' '}
                    <strong className="font-mono text-[#292929]">
                      {autoCardName || 'NGUYEN GIA HUY'}
                    </strong>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className={labelClass}>
                      Ngày sinh (Tự xét điều kiện tuổi) <span className="text-[#a62c2a]">*</span>
                    </label>
                    <input
                      type="date"
                      value={dateOfBirth}
                      onChange={(e) => setDateOfBirth(e.target.value)}
                      className={inputClass}
                    />
                    {age > 0 && (
                      <div className="text-[11.5px] font-semibold text-[#006885] mt-1">
                        {age} tuổi:{' '}
                        {eligibleStudent && eligibleYouth
                          ? 'Đủ điều kiện LotuStudents & LotusYouth'
                          : eligibleStudent
                            ? 'Đủ điều kiện LotuStudents (15–31 tuổi)'
                            : eligibleYouth
                              ? 'Đủ điều kiện LotusYouth (12–25 tuổi)'
                              : 'Hội viên Bông Sen Vàng tiêu chuẩn'}
                      </div>
                    )}
                  </div>

                  <div>
                    <label className={labelClass}>
                      Số điện thoại (+84) <span className="text-[#a62c2a]">*</span>
                    </label>
                    <input
                      type="tel"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="VD: 0912345678"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      Email <span className="text-[#a62c2a]">*</span>
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Nhập Email"
                      className={inputClass}
                    />
                  </div>
                </div>

                {/* Tùy chọn mở gọn mã giới thiệu / mật khẩu */}
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => setShowOptionalQuick((v) => !v)}
                    className="text-[12.5px] font-semibold text-[#006885] hover:underline"
                  >
                    {showOptionalQuick
                      ? '− Ẩn tùy chọn bổ sung'
                      : '+ Nhập mã giới thiệu bạn bè hoặc tùy chỉnh mật khẩu (không bắt buộc)'}
                  </button>

                  {showOptionalQuick && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-3 pt-3 border-t border-[#eef4f6]">
                      <div>
                        <label className={labelClass}>Danh xưng</label>
                        <select
                          value={title}
                          onChange={(e) => setTitle(e.target.value as 'MR' | 'MRS' | 'MS')}
                          className={inputClass}
                        >
                          <option value="MR">Ông (MR)</option>
                          <option value="MRS">Bà (MRS)</option>
                          <option value="MS">Cô (MS)</option>
                        </select>
                      </div>
                      <div>
                        <label className={labelClass}>Mã ưu đãi / Số thẻ giới thiệu</label>
                        <input
                          type="text"
                          value={promoOrReferral}
                          onChange={(e) => setPromoOrReferral(e.target.value)}
                          placeholder="Nhập mã ưu đãi"
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Mật khẩu đăng nhập Demo</label>
                        <input
                          type="text"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className={inputClass}
                        />
                      </div>
                    </div>
                  )}

                  {!showOptionalQuick && (
                    <div className="mt-2.5 rounded-[10px] bg-[#f9f9f9] border border-[#e5e7eb] px-3.5 py-2 flex items-center gap-2 text-[12px] text-[#525252]">
                      <Clock className="h-4 w-4 text-[#006885] shrink-0" />
                      <span>
                        Hệ thống tự gán mật khẩu demo <strong className="font-mono">Demo@123</strong>, Quốc
                        tịch/Quốc gia <strong>Việt Nam</strong> &amp; Ngôn ngữ <strong>Tiếng Việt</strong> để
                        bạn hoàn tất trong 30 giây.
                      </span>
                    </div>
                  )}
                </div>
              </>
            ) : (
              /* BẢN CŨ: 1:1 /vn/vi/lotusmiles/enroll-new (đầy đủ 12 trường thông tin cá nhân + liên hệ) */
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className={labelClass}>
                      Danh xưng <span className="text-[#a62c2a]">*</span>
                    </label>
                    <select
                      value={title}
                      onChange={(e) => setTitle(e.target.value as 'MR' | 'MRS' | 'MS')}
                      className={inputClass}
                    >
                      <option value="MR">Ông (MR)</option>
                      <option value="MRS">Bà (MRS)</option>
                      <option value="MS">Cô (MS)</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>
                      Họ <span className="text-[#a62c2a]">*</span>
                    </label>
                    <input
                      type="text"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      placeholder="Nhập Họ"
                      className={`${inputClass} uppercase`}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>
                      Đệm và Tên <span className="text-[#a62c2a]">*</span>
                    </label>
                    <input
                      type="text"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder="Nhập Đệm và Tên"
                      className={`${inputClass} uppercase`}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>
                      Tên hiển thị trên thẻ <span className="text-[#a62c2a]">*</span>
                    </label>
                    <input
                      type="text"
                      maxLength={25}
                      value={effectiveCardName}
                      onChange={(e) => {
                        setCardNameEdited(true);
                        setCardNameCustom(normalizePassengerName(e.target.value));
                      }}
                      placeholder="Tên hiển thị trên thẻ"
                      className={`${inputClass} uppercase`}
                    />
                    <div className="text-[11px] text-[#656565] mt-1">
                      Thứ tự như trên CCCD/Hộ chiếu • Tối đa 25 ký tự (gồm cả khoảng trắng)
                    </div>
                  </div>
                  <div>
                    <label className={labelClass}>
                      Ngày sinh <span className="text-[#a62c2a]">*</span>
                    </label>
                    <input
                      type="date"
                      value={dateOfBirth}
                      onChange={(e) => setDateOfBirth(e.target.value)}
                      className={inputClass}
                    />
                    {age >= 2 && age < 16 && (
                      <div className="text-[11px] text-[#9b5d0d] mt-1">
                        Lưu ý quy định VNA: Hội viên từ 2 đến dưới 16 tuổi thường cần Bố/Mẹ đăng ký từ tài
                        khoản gia đình.
                      </div>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className={labelClass}>
                      Quốc tịch <span className="text-[#a62c2a]">*</span>
                    </label>
                    <select
                      value={nationality}
                      onChange={(e) => setNationality(e.target.value)}
                      className={inputClass}
                    >
                      <option value="VN">Việt Nam</option>
                      <option value="JP">Nhật Bản</option>
                      <option value="KR">Hàn Quốc</option>
                      <option value="SG">Singapore</option>
                      <option value="US">Hoa Kỳ</option>
                      <option value="AU">Úc</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>
                      Quốc gia/Vùng <span className="text-[#a62c2a]">*</span>
                    </label>
                    <select
                      value={countryRegion}
                      onChange={(e) => setCountryRegion(e.target.value)}
                      className={inputClass}
                    >
                      <option value="VN">Việt Nam</option>
                      <option value="JP">Nhật Bản</option>
                      <option value="KR">Hàn Quốc</option>
                      <option value="SG">Singapore</option>
                      <option value="US">Hoa Kỳ</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>
                      Tỉnh/T.phố/Bang <span className="text-[#a62c2a]">*</span>
                    </label>
                    <select
                      value={cityProvince}
                      onChange={(e) => setCityProvince(e.target.value)}
                      className={inputClass}
                    >
                      <option value="Hà Nội">Hà Nội</option>
                      <option value="TP. Hồ Chí Minh">TP. Hồ Chí Minh</option>
                      <option value="Đà Nẵng">Đà Nẵng</option>
                      <option value="Hải Phòng">Hải Phòng</option>
                      <option value="Cần Thơ">Cần Thơ</option>
                      <option value="Khánh Hòa">Khánh Hòa</option>
                      <option value="Thừa Thiên Huế">Thừa Thiên Huế</option>
                      <option value="Lâm Đồng">Lâm Đồng</option>
                      <option value="Tỉnh/Thành khác">Tỉnh/Thành khác</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className={labelClass}>
                      Ngôn ngữ <span className="text-[#a62c2a]">*</span>
                    </label>
                    <select
                      value={languagePref}
                      onChange={(e) => setLanguagePref(e.target.value)}
                      className={inputClass}
                    >
                      <option value="Tiếng Việt">Tiếng Việt</option>
                      <option value="Tiếng Anh">Tiếng Anh</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>
                      Email <span className="text-[#a62c2a]">*</span>
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Nhập Email"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>
                      Mã Vùng &amp; Số điện thoại <span className="text-[#a62c2a]">*</span>
                    </label>
                    <div className="flex gap-2">
                      <select
                        aria-label="Mã Vùng"
                        value={phoneCountryCode}
                        onChange={(e) => setPhoneCountryCode(e.target.value)}
                        className="w-[105px] h-[42px] rounded-[12px] border border-[#bdbdbd] bg-white px-2 text-[13px] text-[#292929] shrink-0"
                      >
                        <option value="84">VN +84</option>
                        <option value="81">JP +81</option>
                        <option value="82">KR +82</option>
                        <option value="65">SG +65</option>
                        <option value="1">US +1</option>
                      </select>
                      <input
                        type="tel"
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        placeholder="Nhập số điện thoại"
                        className={inputClass}
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className={labelClass}>
                    Nhập mã ưu đãi hoặc số thẻ BSV hội viên giới thiệu
                  </label>
                  <input
                    type="text"
                    value={promoOrReferral}
                    onChange={(e) => setPromoOrReferral(e.target.value)}
                    placeholder="Nhập mã ưu đãi"
                    className={`${inputClass} sm:max-w-md`}
                  />
                </div>
              </div>
            )}
          </section>

          {/* KHỐI 2 (Chỉ hiện ở Bản Cũ chuẩn enroll-new): KHỞI TẠO MẬT KHẨU & CAPTCHA */}
          {!quickMode && (
            <section className="rounded-[16px] bg-white border border-[#dbe6ea] p-6 sm:p-8 shadow-2xs space-y-5">
              <div className="border-b border-[#eef4f6] pb-3">
                <h2 className="text-[18px] font-bold text-[#006885]">Khởi tạo mật khẩu</h2>
                <p className="text-[12.5px] text-[#656565] mt-0.5">
                  Thiết lập mật khẩu đăng nhập tài khoản Bông Sen Vàng và xác nhận bảo mật.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>
                    Mật khẩu <span className="text-[#a62c2a]">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Nhập mật khẩu"
                      className={`${inputClass} pr-10`}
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

                <div>
                  <label className={labelClass}>
                    Nhắc lại mật khẩu <span className="text-[#a62c2a]">*</span>
                  </label>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Nhập lại mật khẩu"
                    className={inputClass}
                  />
                </div>
              </div>

              {/* 5 quy tắc mật khẩu chuẩn enroll-new */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-[12px] bg-[#f9f9f9] rounded-[12px] p-3.5 border border-[#e5e7eb]">
                {[
                  { ok: pwdRules.minLen, text: 'Mật khẩu tối thiểu phải có 8 ký tự' },
                  { ok: pwdRules.upper, text: 'Chứa ít nhất 1 ký tự chữ in hoa' },
                  { ok: pwdRules.lower, text: 'Chứa ít nhất 1 ký tự chữ in thường' },
                  { ok: pwdRules.number, text: 'Chứa ít nhất 1 ký tự số' },
                  { ok: pwdRules.special, text: 'Bao gồm ký tự đặc biệt (@ ! $ % * ? &)' },
                ].map((r) => (
                  <div
                    key={r.text}
                    className={`flex items-center gap-1.5 ${
                      r.ok ? 'text-emerald-700 font-semibold' : 'text-[#656565]'
                    }`}
                  >
                    <Check className={`h-3.5 w-3.5 shrink-0 ${r.ok ? 'text-emerald-600' : 'text-slate-400'}`} />
                    <span>{r.text}</span>
                  </div>
                ))}
              </div>

              {/* Captcha offline mô phỏng */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                <div>
                  <label className={labelClass}>
                    CAPTCHA <span className="text-[#a62c2a]">*</span>
                  </label>
                  <input
                    type="text"
                    value={captchaInput}
                    onChange={(e) => setCaptchaInput(e.target.value)}
                    placeholder="Nhập mã Captcha"
                    className={`${inputClass} uppercase font-mono tracking-wider`}
                  />
                </div>
                <div className="flex items-center gap-2.5 h-[42px]">
                  <div
                    aria-label="Mã Captcha"
                    className="h-full px-5 rounded-[12px] bg-[#e6eff2] border border-[#b8d7e0] flex items-center justify-center font-mono text-[18px] font-extrabold tracking-[0.25em] text-[#005066] select-none line-through decoration-[#006885]/35"
                  >
                    {captchaChallenge}
                  </div>
                  <button
                    type="button"
                    onClick={regenerateCaptcha}
                    className="h-full px-3 rounded-[12px] border border-[#bdbdbd] bg-white hover:bg-[#f2f7f9] text-[#006885] inline-flex items-center gap-1 text-[12px] font-semibold"
                    title="Đổi mã Captcha"
                  >
                    <RefreshCw className="h-4 w-4" />
                    <span>Đổi mã</span>
                  </button>
                </div>
              </div>
            </section>
          )}

          {/* KHỐI 3: ĐIỀU KHOẢN & NÚT ĐĂNG KÝ */}
          <section className="rounded-[16px] bg-white border border-[#dbe6ea] p-6 sm:p-8 shadow-2xs space-y-4">
            <label className="flex items-start gap-2.5 text-[13px] text-[#292929] cursor-pointer">
              <input
                type="checkbox"
                checked={agreeTerms}
                onChange={(e) => setAgreeTerms(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded accent-[#006885]"
              />
              <span>
                Tôi đồng ý với{' '}
                <strong className="text-[#006885]">Điều kiện và điều khoản</strong> của Chương trình
                Bông Sen Vàng và chấp thuận{' '}
                <strong className="text-[#006885]">Chính sách bảo mật</strong> của Vietnam Airlines (bản mô
                phỏng UX lưu trên LocalStorage). <span className="text-[#a62c2a]">*</span>
              </span>
            </label>

            <label className="flex items-start gap-2.5 text-[13px] text-[#525252] cursor-pointer">
              <input
                type="checkbox"
                checked={agreeMarketing}
                onChange={(e) => setAgreeMarketing(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded accent-[#006885]"
              />
              <span>
                Tôi đồng ý nhận tin tức và chương trình ưu đãi dành cho Hội viên Lotusmiles. Tôi có thể rút
                lại sự đồng ý này bất cứ lúc nào.
              </span>
            </label>

            {error && (
              <div className="rounded-[12px] bg-rose-50 border border-rose-200 px-4 py-3 text-[13px] text-rose-700 font-medium">
                {error}
              </div>
            )}

            <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3 pt-2">
              <div className="flex flex-wrap items-center gap-3 text-[13px] text-[#525252]">
                <span>Đã có tài khoản?</span>
                <Link to={ROUTES.LOGIN} className="font-bold text-[#006885] hover:underline">
                  Đăng nhập ngay
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {!quickMode && (
                  <button
                    type="button"
                    onClick={() =>
                      pushToast({
                        type: 'info',
                        title: 'Mua số thẻ đẹp Lotusmiles',
                        description:
                          'Hội viên có thể chọn dãy số thẻ Bông Sen Vàng theo ngày sinh hoặc số phong thủy sau khi kích hoạt tài khoản.',
                      })
                    }
                    className="h-[46px] px-5 rounded-[12px] border border-[#006885] bg-white hover:bg-[#f2f7f9] text-[14px] font-semibold text-[#006885] inline-flex items-center gap-2 transition"
                  >
                    <CreditCard className="h-4 w-4" />
                    <span>Mua số thẻ đẹp</span>
                  </button>
                )}

                <button
                  type="submit"
                  className="h-[46px] px-7 rounded-[12px] bg-[#006885] hover:bg-[#005066] text-[14px] font-semibold text-white inline-flex items-center justify-center gap-2 transition"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>
                    {quickMode
                      ? 'Tạo tài khoản giữ suất ngay (30 giây) & Nhận 1.000 dặm'
                      : 'Đăng ký tài khoản'}
                  </span>
                </button>
              </div>
            </div>
          </section>
        </form>

        <VnaSatisfactionFeedback />
      </div>
    </MainLayout>
  );
};
