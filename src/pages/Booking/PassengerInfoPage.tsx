import React, { useEffect, useState } from 'react';
import { AlertCircle, Lock, Sparkles, UserCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';
import { useAuth } from '../../contexts/AuthContext';
import { useBooking } from '../../contexts/BookingContext';
import { useDemoControl } from '../../contexts/DemoControlContext';
import { useLotuSociety } from '../../contexts/LotuSocietyContext';
import { BookingLayout } from '../../layouts/BookingLayout';
import { ContactInfo, PassengerInput, PassengerType } from '../../types';
import { calculateAgeAtDate } from '../../utils/dateUtils';
import { normalizePassengerName } from '../../utils/formatters';

function buildInitialPassengers(
  counts: { ADULT: number; SENIOR: number; CHILD: number; INFANT: number },
  existing: PassengerInput[]
): PassengerInput[] {
  const list: PassengerInput[] = [];
  const pushType = (type: PassengerType, count: number) => {
    for (let i = 0; i < count; i++) {
      const idx = list.length;
      const old = existing[idx];
      list.push(
        old && old.passengerType === type
          ? old
          : {
              id: `pax_${type.toLowerCase()}_${idx}`,
              passengerType: type,
              title: type === 'CHILD' || type === 'INFANT' ? 'BOY' : 'MR',
              lastName: '',
              firstName: '',
              dateOfBirth:
                type === 'SENIOR'
                  ? '1962-01-15'
                  : type === 'CHILD'
                    ? '2018-06-10'
                    : type === 'INFANT'
                      ? '2025-08-01'
                      : '1998-05-10',
              lotusmilesCard: '',
            }
      );
    }
  };
  pushType('ADULT', counts.ADULT);
  pushType('SENIOR', counts.SENIOR);
  pushType('CHILD', counts.CHILD);
  pushType('INFANT', counts.INFANT);
  return list;
}

export const PassengerInfoPage: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser, currentAccount } = useAuth();
  const { getPrimaryActiveRegistration } = useLotuSociety();
  const { draft, setPassengersAndContact } = useBooking();
  const { pushToast } = useDemoControl();

  const sc = draft.searchCriteria;
  const activeReg = getPrimaryActiveRegistration();
  const isLockedToMember =
    sc.useLotuSociety &&
    activeReg &&
    (activeReg.programCode === 'LOTUSTUDENTS' || activeReg.programCode === 'LOTUSYOUTH');

  const [passengers, setPassengers] = useState<PassengerInput[]>(() =>
    buildInitialPassengers(sc.passengers, draft.passengers)
  );
  const [contact, setContact] = useState<ContactInfo>(() => ({
    email: draft.contactInfo.email || currentUser?.email || '',
    phoneCountryCode: draft.contactInfo.phoneCountryCode || '84',
    phoneNumber: draft.contactInfo.phoneNumber || currentUser?.phoneNumber || '',
    vatInvoiceRequested: draft.contactInfo.vatInvoiceRequested || false,
    vatCompanyName: draft.contactInfo.vatCompanyName || '',
    vatTaxCode: draft.contactInfo.vatTaxCode || '',
    vatAddress: draft.contactInfo.vatAddress || '',
  }));

  const [docTypes, setDocTypes] = useState<Record<string, 'CCCD' | 'PASSPORT'>>({});
  const [docNumbers, setDocNumbers] = useState<Record<string, string>>({});
  const [showAltEmail, setShowAltEmail] = useState(false);
  const [altEmail, setAltEmail] = useState('');
  const [showAltPhone, setShowAltPhone] = useState(false);
  const [altPhone, setAltPhone] = useState('');
  const [privacyAccepted, setPrivacyAccepted] = useState(true);
  const [marketingAccepted, setMarketingAccepted] = useState(true);
  const [errors, setErrors] = useState<string[]>([]);

  // Đồng bộ contact từ currentUser khi là LotuStudents / LotusYouth chính chủ hoặc contact còn trống
  useEffect(() => {
    if (currentUser) {
      setContact((prev) => ({
        ...prev,
        email: isLockedToMember ? currentUser.email : prev.email || currentUser.email,
        phoneCountryCode: currentUser.phoneCountryCode || prev.phoneCountryCode || '84',
        phoneNumber: isLockedToMember
          ? currentUser.phoneNumber
          : prev.phoneNumber || currentUser.phoneNumber,
      }));
    }
  }, [currentUser, isLockedToMember]);

  // Đồng bộ và khóa thông tin hành khách #1 cho LotuStudents / LotusYouth
  useEffect(() => {
    if (isLockedToMember && currentUser && passengers.length > 0) {
      setPassengers((prev) => {
        const first = prev[0];
        if (
          first.lastName === currentUser.lastName &&
          first.firstName === currentUser.firstName &&
          first.isLockedToMember
        ) {
          return prev;
        }
        const next = [...prev];
        next[0] = {
          ...first,
          title: currentUser.title,
          lastName: currentUser.lastName,
          firstName: currentUser.firstName,
          dateOfBirth: currentUser.dateOfBirth,
          lotusmilesCard: currentAccount?.cardNumber || '',
          isLockedToMember: true,
        };
        return next;
      });
    }
  }, [isLockedToMember, currentUser, currentAccount, passengers.length]);

  const handleAutoFillFirst = () => {
    if (!currentUser) return;
    setPassengers((prev) => {
      const next = [...prev];
      next[0] = {
        ...next[0],
        title: currentUser.title,
        lastName: currentUser.lastName,
        firstName: currentUser.firstName,
        dateOfBirth: currentUser.dateOfBirth,
        lotusmilesCard: currentAccount?.cardNumber || '',
      };
      return next;
    });
    setContact((prev) => ({
      ...prev,
      email: currentUser.email,
      phoneNumber: currentUser.phoneNumber,
    }));
    pushToast({ type: 'success', title: 'Đã điền tự động thông tin từ hồ sơ Lotusmiles' });
  };

  const updatePassenger = (idx: number, partial: Partial<PassengerInput>) => {
    setPassengers((prev) => prev.map((p, i) => (i === idx ? { ...p, ...partial } : p)));
  };

  const handleContinue = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: string[] = [];
    const depDate = draft.outboundFlight?.departureDate || sc.departureDate;

    passengers.forEach((p, idx) => {
      if (!p.lastName.trim() || !p.firstName.trim()) {
        errs.push(`Hành khách #${idx + 1}: Vui lòng nhập đầy đủ Họ và Tên đệm và tên.`);
      }
      if (!p.dateOfBirth) {
        errs.push(`Hành khách #${idx + 1}: Vui lòng nhập Ngày tháng năm sinh.`);
      } else {
        const ageAtFlight = calculateAgeAtDate(p.dateOfBirth, depDate);
        if (p.passengerType === 'SENIOR' && ageAtFlight < 60) {
          errs.push(
            `Hành khách #${idx + 1} (Người cao tuổi): Tuổi tại ngày bay là ${ageAtFlight}, chưa đủ 60 tuổi.`
          );
        }
        if (p.passengerType === 'CHILD' && (ageAtFlight < 2 || ageAtFlight >= 12)) {
          errs.push(`Hành khách #${idx + 1} (Trẻ em): Tuổi tại ngày bay phải từ 2 đến dưới 12 tuổi.`);
        }
        if (p.passengerType === 'INFANT' && ageAtFlight >= 2) {
          errs.push(`Hành khách #${idx + 1} (Trẻ sơ sinh): Tuổi tại ngày bay phải dưới 2 tuổi.`);
        }
      }
    });

    if (!contact.email.includes('@') || contact.phoneNumber.trim().length < 9) {
      errs.push('Thông tin liên lạc: Vui lòng nhập Email và Số điện thoại hợp lệ.');
    }
    if (contact.vatInvoiceRequested && (!contact.vatCompanyName || !contact.vatTaxCode)) {
      errs.push('Hóa đơn VAT: Vui lòng nhập Tên đơn vị và Mã số thuế.');
    }
    if (!privacyAccepted) {
      errs.push('Vui lòng xác nhận đồng ý với Chính sách bảo mật thông tin và Điều lệ vận chuyển.');
    }

    if (errs.length > 0) {
      setErrors(errs);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setErrors([]);
    setPassengersAndContact(passengers, contact);
    navigate(ROUTES.BOOKING_EXTRAS);
  };

  return (
    <BookingLayout currentStep={2} title="Thông tin Hành khách">
      <form onSubmit={handleContinue} className="max-w-[860px] mx-auto space-y-6">
        {/* Top Official Vietnamese Non-Diacritic Instructions (1:1 /passenger) */}
        <section className="rounded-[12px] bg-white border border-[#dbe6ea] p-5 text-[13px] text-[#292929] space-y-1.5 leading-relaxed">
          <p>
            Quý khách vui lòng nhập thông tin hành khách bằng tiếng Việt <strong>không dấu</strong>, đúng theo giấy tờ tùy thân (CCCD/Hộ chiếu) sử dụng khi làm thủ tục chuyến bay.
          </p>
          <p className="text-[#555555]">
            Trường hợp tổng độ dài Họ và Tên vượt quá 41 ký tự, vui lòng viết tắt tên đệm theo hướng dẫn của Vietnam Airlines.
          </p>
        </section>

        {errors.length > 0 && (
          <div className="rounded-[12px] bg-rose-50 border border-rose-300 p-4 space-y-1.5 text-[13px] text-rose-900">
            <div className="font-bold flex items-center gap-1.5">
              <AlertCircle className="h-4 w-4 text-rose-600" />
              <span>Vui lòng kiểm tra lại thông tin hành khách:</span>
            </div>
            <ul className="list-disc pl-5 space-y-1">
              {errors.map((err, i) => (
                <li key={i}>{err}</li>
              ))}
            </ul>
          </div>
        )}

        {currentUser && !isLockedToMember && (
          <div className="rounded-[12px] bg-[#f2f7f9] border border-[#b8d7e0] p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-[13px] text-[#003240]">
              <Sparkles className="h-4 w-4 text-[#dba410]" />
              <span>
                Điền nhanh thông tin hành khách #1 từ hồ sơ{' '}
                <strong>{currentUser.fullNameDisplay}</strong>?
              </span>
            </div>
            <button
              type="button"
              onClick={handleAutoFillFirst}
              className="inline-flex items-center gap-1.5 rounded-[8px] bg-[#005f6e] hover:bg-[#004c58] px-4 py-2 text-[12.5px] font-bold text-white"
            >
              <UserCheck className="h-4 w-4" />
              <span>Tự động điền</span>
            </button>
          </div>
        )}

        {isLockedToMember && (
          <div className="rounded-[12px] bg-[#f2f7f9] border border-[#b8d7e0] p-4 flex items-start gap-2.5 text-[13px] text-[#003240]">
            <Lock className="h-4 w-4 text-[#005f6e] shrink-0 mt-0.5" />
            <span>
              Vé ưu đãi <strong>{activeReg?.programCode}</strong> áp dụng cho chính chủ hội viên Lotusmiles. Thông tin định danh được đồng bộ và khóa bảo vệ từ tài khoản của Quý khách.
            </span>
          </div>
        )}

        {/* Passenger Cards */}
        {passengers.map((p, idx) => {
          const locked = !!p.isLockedToMember;
          const typeLabel = {
            ADULT: 'Người lớn',
            SENIOR: 'Người cao tuổi 60+',
            CHILD: 'Trẻ em',
            INFANT: 'Trẻ sơ sinh',
          }[p.passengerType];
          const displayHeaderName =
            p.firstName || p.lastName
              ? `${p.lastName} ${p.firstName}`.trim()
              : `Hành khách #${idx + 1}`;
          const genderText = p.title === 'MR' || p.title === 'BOY' ? 'Nam' : 'Nữ';
          const docNumberVal =
            docNumbers[p.id] ?? (idx === 0 && currentUser?.identityNumber ? currentUser.identityNumber : '');

          return (
            <section
              key={p.id}
              className="rounded-[16px] bg-white border border-[#dbe6ea] shadow-[0_4px_16px_rgba(0,0,0,0.05)] p-6 sm:p-7 space-y-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <h2 className="text-[18px] font-bold text-[#005f6e] uppercase">
                  {displayHeaderName}{' '}
                  <span className="font-normal text-[#555555] normal-case">({typeLabel})</span>
                </h2>
                {locked && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#e6eff2] text-[#005f6e] px-3 py-0.5 text-[11px] font-bold">
                    <Lock className="h-3 w-3" /> Chính chủ {activeReg?.programCode}
                  </span>
                )}
              </div>

              {/* Thông tin cá nhân */}
              <div className="space-y-4">
                <h3 className="text-[15px] font-bold text-[#292929]">Thông tin cá nhân</h3>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                  <div className="sm:col-span-3 relative">
                    <label className="block text-[11px] font-semibold text-[#555555] mb-1">
                      Danh xưng *
                    </label>
                    <select
                      disabled={locked}
                      value={p.title}
                      onChange={(e) =>
                        updatePassenger(idx, { title: e.target.value as PassengerInput['title'] })
                      }
                      className={`w-full rounded-[8px] border border-slate-300 px-3.5 py-2.5 text-[14px] ${
                        locked ? 'bg-[#f2f2f2] text-[#666666] pr-9 appearance-none' : 'bg-white text-[#292929]'
                      }`}
                    >
                      {p.passengerType === 'CHILD' || p.passengerType === 'INFANT' ? (
                        <>
                          <option value="BOY">Bé trai</option>
                          <option value="GIRL">Bé gái</option>
                        </>
                      ) : (
                        <>
                          <option value="MR">Ông</option>
                          <option value="MRS">Bà</option>
                          <option value="MS">Cô</option>
                        </>
                      )}
                    </select>
                    {locked && (
                      <Lock className="h-3.5 w-3.5 text-slate-400 absolute right-3 top-[34px] pointer-events-none" />
                    )}
                  </div>

                  <div className="sm:col-span-5 relative">
                    <label className="block text-[11px] font-semibold text-[#555555] mb-1">
                      Tên đệm và tên *
                    </label>
                    <input
                      type="text"
                      disabled={locked}
                      value={p.firstName}
                      onChange={(e) =>
                        updatePassenger(idx, { firstName: normalizePassengerName(e.target.value) })
                      }
                      placeholder="VD: MINH KHOA"
                      className={`w-full rounded-[8px] border border-slate-300 px-3.5 py-2.5 text-[14px] uppercase ${
                        locked ? 'bg-[#f2f2f2] text-[#666666] pr-9' : 'bg-white text-[#292929]'
                      }`}
                    />
                    {locked && (
                      <Lock className="h-3.5 w-3.5 text-slate-400 absolute right-3 top-[34px]" />
                    )}
                  </div>

                  <div className="sm:col-span-4 relative">
                    <label className="block text-[11px] font-semibold text-[#555555] mb-1">
                      Họ *
                    </label>
                    <input
                      type="text"
                      disabled={locked}
                      value={p.lastName}
                      onChange={(e) =>
                        updatePassenger(idx, { lastName: normalizePassengerName(e.target.value) })
                      }
                      placeholder="VD: NGUYEN"
                      className={`w-full rounded-[8px] border border-slate-300 px-3.5 py-2.5 text-[14px] uppercase ${
                        locked ? 'bg-[#f2f2f2] text-[#666666] pr-9' : 'bg-white text-[#292929]'
                      }`}
                    />
                    {locked && (
                      <Lock className="h-3.5 w-3.5 text-slate-400 absolute right-3 top-[34px]" />
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                  <div className="sm:col-span-3 relative">
                    <label className="block text-[11px] font-semibold text-[#555555] mb-1">
                      Giới tính *
                    </label>
                    <input
                      type="text"
                      disabled
                      value={genderText}
                      className="w-full rounded-[8px] border border-slate-300 bg-[#f2f2f2] text-[#666666] px-3.5 py-2.5 text-[14px]"
                    />
                    {locked && (
                      <Lock className="h-3.5 w-3.5 text-slate-400 absolute right-3 top-[34px]" />
                    )}
                  </div>

                  <div className="sm:col-span-3 relative">
                    <label className="block text-[11px] font-semibold text-[#555555] mb-1">
                      Ngày tháng năm sinh *
                    </label>
                    <input
                      type="date"
                      disabled={locked}
                      value={p.dateOfBirth}
                      onChange={(e) => updatePassenger(idx, { dateOfBirth: e.target.value })}
                      className={`w-full rounded-[8px] border border-slate-300 px-3.5 py-2.5 text-[14px] ${
                        locked ? 'bg-[#f2f2f2] text-[#666666] pr-9 appearance-none' : 'bg-white text-[#292929]'
                      }`}
                    />
                    {locked && (
                      <Lock className="h-3.5 w-3.5 text-slate-400 absolute right-3 top-[34px]" />
                    )}
                  </div>

                  <div className="sm:col-span-3">
                    <label className="block text-[11px] font-semibold text-[#555555] mb-1">
                      Chương trình KHTX
                    </label>
                    <input
                      type="text"
                      disabled
                      value="Lotusmiles"
                      className="w-full rounded-[8px] border border-slate-300 bg-[#f2f2f2] text-[#666666] px-3.5 py-2.5 text-[13px]"
                    />
                  </div>

                  <div className="sm:col-span-3 relative">
                    <label className="block text-[11px] font-semibold text-[#555555] mb-1">
                      Số thẻ khách hàng thường xuyên
                    </label>
                    <input
                      type="text"
                      disabled={locked}
                      value={p.lotusmilesCard}
                      onChange={(e) => updatePassenger(idx, { lotusmilesCard: e.target.value })}
                      placeholder="VD: 9088123456"
                      className={`w-full rounded-[8px] border border-slate-300 px-3.5 py-2.5 text-[14px] font-mono ${
                        locked ? 'bg-[#f2f2f2] text-[#666666] pr-9' : 'bg-white text-[#292929]'
                      }`}
                    />
                    {locked && (
                      <Lock className="h-3.5 w-3.5 text-slate-400 absolute right-3 top-[34px]" />
                    )}
                  </div>
                </div>
              </div>

              {/* Thông tin bổ sung */}
              <div className="space-y-4 pt-3 border-t border-slate-100">
                <h3 className="text-[15px] font-bold text-[#292929]">Thông tin bổ sung</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[11px] font-semibold text-[#555555] mb-1">
                      Giấy tờ tùy thân *
                    </label>
                    <select
                      value={docTypes[p.id] || 'CCCD'}
                      onChange={(e) =>
                        setDocTypes((prev) => ({
                          ...prev,
                          [p.id]: e.target.value as 'CCCD' | 'PASSPORT',
                        }))
                      }
                      className="w-full rounded-[8px] border border-slate-300 bg-white px-3.5 py-2.5 text-[14px]"
                    >
                      <option value="CCCD">Định danh cá nhân / CCCD</option>
                      <option value="PASSPORT">Hộ chiếu</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-[#555555] mb-1">
                      Số giấy tờ tùy thân
                    </label>
                    <input
                      type="text"
                      value={docNumberVal}
                      onChange={(e) =>
                        setDocNumbers((prev) => ({ ...prev, [p.id]: e.target.value }))
                      }
                      placeholder="001204012345"
                      className="w-full rounded-[8px] border border-slate-300 px-3.5 py-2.5 text-[14px]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-[#555555] mb-1">
                      Quốc gia cấp *
                    </label>
                    <input
                      type="text"
                      defaultValue="Việt Nam"
                      className="w-full rounded-[8px] border border-slate-300 px-3.5 py-2.5 text-[14px]"
                    />
                  </div>
                </div>
              </div>
            </section>
          );
        })}

        {/* Thông tin liên lạc Card (1:1 /passenger) */}
        <section className="rounded-[16px] bg-white border border-[#dbe6ea] shadow-[0_4px_16px_rgba(0,0,0,0.05)] p-6 sm:p-7 space-y-5">
          <h2 className="text-[18px] font-bold text-[#005f6e] border-b border-slate-100 pb-3">
            Thông tin liên lạc
          </h2>

          <div className="space-y-3">
            <div className="max-w-md relative">
              <label className="block text-[11px] font-semibold text-[#555555] mb-1">
                Địa chỉ email bắt buộc *
              </label>
              <input
                type="email"
                value={contact.email}
                onChange={(e) => setContact({ ...contact, email: e.target.value })}
                placeholder="email@example.com"
                className={`w-full rounded-[8px] border border-slate-300 px-3.5 py-2.5 text-[14px] ${
                  isLockedToMember ? 'bg-[#f2f2f2] text-[#555555]' : 'bg-white'
                }`}
              />
            </div>

            {showAltEmail && (
              <div className="max-w-md">
                <label className="block text-[11px] font-semibold text-[#555555] mb-1">
                  Địa chỉ email nhận bản sao vé (tùy chọn)
                </label>
                <input
                  type="email"
                  value={altEmail}
                  onChange={(e) => setAltEmail(e.target.value)}
                  placeholder="email-phu@example.com"
                  className="w-full rounded-[8px] border border-slate-300 px-3.5 py-2.5 text-[14px]"
                />
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowAltEmail((v) => !v)}
              className="rounded-[6px] bg-[#e6b441] hover:bg-[#d4a22f] text-[#292929] font-bold text-[12px] px-4 py-2 transition uppercase"
            >
              {showAltEmail ? 'ẨN EMAIL BỔ SUNG' : 'THÊM ĐỊA CHỈ EMAIL KHÁC'}
            </button>
          </div>

          <div className="space-y-3 pt-2 border-t border-slate-100">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
              <div className="sm:col-span-3">
                <label className="block text-[11px] font-semibold text-[#555555] mb-1">
                  Loại điện thoại *
                </label>
                <select className="w-full rounded-[8px] border border-slate-300 bg-white px-3.5 py-2.5 text-[14px]">
                  <option value="PERSONAL">Cá nhân</option>
                  <option value="BUSINESS">Công ty</option>
                </select>
              </div>
              <div className="sm:col-span-4">
                <label className="block text-[11px] font-semibold text-[#555555] mb-1">
                  Mã quốc gia *
                </label>
                <input
                  type="text"
                  value={`Việt Nam (+${contact.phoneCountryCode || '84'})`}
                  readOnly
                  className="w-full rounded-[8px] border border-slate-300 bg-[#f7fbfc] px-3.5 py-2.5 text-[14px]"
                />
              </div>
              <div className="sm:col-span-5">
                <label className="block text-[11px] font-semibold text-[#555555] mb-1">
                  Số điện thoại *
                </label>
                <input
                  type="tel"
                  value={contact.phoneNumber}
                  onChange={(e) => setContact({ ...contact, phoneNumber: e.target.value })}
                  placeholder="0912345678"
                  className="w-full rounded-[8px] border border-slate-300 px-3.5 py-2.5 text-[14px]"
                />
              </div>
            </div>

            {showAltPhone && (
              <div className="max-w-sm">
                <label className="block text-[11px] font-semibold text-[#555555] mb-1">
                  Số điện thoại liên hệ bổ sung
                </label>
                <input
                  type="tel"
                  value={altPhone}
                  onChange={(e) => setAltPhone(e.target.value)}
                  placeholder="0987654321"
                  className="w-full rounded-[8px] border border-slate-300 px-3.5 py-2.5 text-[14px]"
                />
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowAltPhone((v) => !v)}
              className="rounded-[6px] bg-[#e6b441] hover:bg-[#d4a22f] text-[#292929] font-bold text-[12px] px-4 py-2 transition uppercase"
            >
              {showAltPhone ? 'ẨN SỐ ĐIỆN THOẠI BỔ SUNG' : 'THÊM SỐ ĐIỆN THOẠI KHÁC'}
            </button>
          </div>

          <div className="pt-2 border-t border-slate-100 space-y-3">
            <label className="flex items-center gap-2 text-[13px] font-semibold text-[#005f6e] cursor-pointer">
              <input
                type="checkbox"
                checked={contact.vatInvoiceRequested}
                onChange={(e) =>
                  setContact({ ...contact, vatInvoiceRequested: e.target.checked })
                }
                className="rounded accent-[#005f6e]"
              />
              <span>Yêu cầu xuất Hóa đơn VAT điện tử</span>
            </label>

            {contact.vatInvoiceRequested && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Tên công ty / người mua *"
                  value={contact.vatCompanyName}
                  onChange={(e) => setContact({ ...contact, vatCompanyName: e.target.value })}
                  className="rounded-[8px] border border-slate-300 px-3.5 py-2 text-[13px]"
                />
                <input
                  type="text"
                  placeholder="Mã số thuế (tối thiểu 10 số) *"
                  value={contact.vatTaxCode}
                  onChange={(e) => setContact({ ...contact, vatTaxCode: e.target.value })}
                  className="rounded-[8px] border border-slate-300 px-3.5 py-2 text-[13px]"
                />
              </div>
            )}
          </div>
        </section>

        {/* Consent Checkbox Card */}
        <section className="rounded-[16px] bg-white border border-[#dbe6ea] p-5 space-y-3 text-[13px] text-[#292929]">
          <label className="flex items-start gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={privacyAccepted}
              onChange={(e) => setPrivacyAccepted(e.target.checked)}
              className="mt-0.5 rounded accent-[#005f6e]"
            />
            <span>
              Tôi đã đọc và đồng ý với <strong>Chính sách bảo mật thông tin</strong> và{' '}
              <strong>Điều lệ vận chuyển</strong> của Vietnam Airlines *
            </span>
          </label>
          <label className="flex items-start gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={marketingAccepted}
              onChange={(e) => setMarketingAccepted(e.target.checked)}
              className="mt-0.5 rounded accent-[#005f6e]"
            />
            <span>
              Tôi đồng ý nhận thông tin ưu đãi và khuyến mại từ Vietnam Airlines &amp; LotuSociety.
            </span>
          </label>
        </section>

        {/* Bottom Actions */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <button
            type="button"
            onClick={() => navigate(ROUTES.BOOKING_CART)}
            className="text-[13.5px] font-semibold text-[#005f6e] underline hover:text-[#003e47]"
          >
            ← Quay lại lựa chọn chuyến bay
          </button>

          <button
            type="submit"
            className="h-[46px] px-10 rounded-[8px] bg-[#005f6e] hover:bg-[#004c58] text-white font-bold text-[14px] uppercase tracking-wider transition shadow-xs"
          >
            XÁC NHẬN
          </button>
        </div>
      </form>
    </BookingLayout>
  );
};
