import React, { useState } from 'react';
import { Lock } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useDemoControl } from '../../contexts/DemoControlContext';
import { AccountLayout } from '../../layouts/AccountLayout';
import { formatDateVN } from '../../utils/dateUtils';

export const ProfilePage: React.FC = () => {
  const { currentUser, currentAccount, updateUserProfile } = useAuth();
  const { pushToast } = useDemoControl();

  const [activeTab, setActiveTab] = useState<'PROFILE' | 'PREFERENCES'>('PROFILE');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [phoneCountryCode, setPhoneCountryCode] = useState(currentUser?.phoneCountryCode || '+84');
  const [phoneNumber, setPhoneNumber] = useState(currentUser?.phoneNumber || '');
  const [identityNumber, setIdentityNumber] = useState(currentUser?.identityNumber || '');
  const [issueDate, setIssueDate] = useState('2022-08-15');
  const [address, setAddress] = useState('Số 200 Nguyễn Sơn, P. Bồ Đề, Q. Long Biên');
  const [city, setCity] = useState('Hà Nội');
  const [marketingConsent, setMarketingConsent] = useState(true);

  // Preferences state
  const [seatPref, setSeatPref] = useState<'WINDOW' | 'AISLE'>('WINDOW');
  const [mealPref, setMealPref] = useState<'STANDARD' | 'VEGETARIAN' | 'HALAL'>('STANDARD');

  if (!currentUser || !currentAccount) return null;

  const titleLabel =
    currentUser.title === 'MRS' ? 'Bà' : currentUser.title === 'MS' ? 'Cô' : 'Ông';
  const genderLabel = currentUser.title === 'MR' ? 'Nam' : 'Nữ';

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserProfile({ email, phoneCountryCode, phoneNumber, identityNumber });
    pushToast({
      type: 'success',
      title: 'Đã lưu thông tin cá nhân hội viên',
      description: `Cập nhật cho hội viên ${currentUser.fullNameDisplay} (${currentAccount.cardNumber})`,
    });
  };

  return (
    <AccountLayout>
      <div className="space-y-6">
        <h2 className="text-[28px] font-semibold text-[#292929]">Thông Tin Cá Nhân</h2>

        {/* 2 Pill Tabs */}
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => setActiveTab('PROFILE')}
            className={`rounded-full px-5 py-2 text-[14px] transition border ${
              activeTab === 'PROFILE'
                ? 'bg-[#f2f7f9] border-[#006885] text-[#006885] font-semibold'
                : 'bg-white border-slate-200 text-[#292929] font-medium hover:border-[#006885]'
            }`}
          >
            Thông tin cá nhân
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('PREFERENCES')}
            className={`rounded-full px-5 py-2 text-[14px] transition border ${
              activeTab === 'PREFERENCES'
                ? 'bg-[#f2f7f9] border-[#006885] text-[#006885] font-semibold'
                : 'bg-white border-slate-200 text-[#292929] font-medium hover:border-[#006885]'
            }`}
          >
            Sở thích
          </button>
        </div>

        {activeTab === 'PROFILE' ? (
          <form onSubmit={handleSave} className="space-y-5">
            {/* Card 1: Thông tin cá nhân (Locked grey identity fields 1:1) */}
            <section className="rounded-[16px] bg-white border border-[#dbe6ea] p-6 space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-[17px] font-bold text-[#006885]">Thông tin cá nhân</h3>
                <span className="text-[12px] font-mono text-[#555555]">
                  Thẻ Bông Sen Vàng: <strong className="text-[#006885]">{currentAccount.cardNumber}</strong>
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[12px] font-semibold text-[#555555] mb-1">
                    Danh xưng *
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      disabled
                      value={titleLabel}
                      className="w-full rounded-[8px] border border-slate-300 bg-[#f2f2f2] text-[#666666] px-3.5 py-2.5 text-[14px]"
                    />
                    <Lock className="h-3.5 w-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
                  </div>
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-[#555555] mb-1">
                    Họ *
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      disabled
                      value={currentUser.lastName}
                      className="w-full rounded-[8px] border border-slate-300 bg-[#f2f2f2] text-[#666666] px-3.5 py-2.5 text-[14px] uppercase"
                    />
                    <Lock className="h-3.5 w-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
                  </div>
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-[#555555] mb-1">
                    Tên đệm và tên *
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      disabled
                      value={currentUser.firstName}
                      className="w-full rounded-[8px] border border-slate-300 bg-[#f2f2f2] text-[#666666] px-3.5 py-2.5 text-[14px] uppercase"
                    />
                    <Lock className="h-3.5 w-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[12px] font-semibold text-[#555555] mb-1">
                    Ngày sinh *
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      disabled
                      value={formatDateVN(currentUser.dateOfBirth)}
                      className="w-full rounded-[8px] border border-slate-300 bg-[#f2f2f2] text-[#666666] px-3.5 py-2.5 text-[14px]"
                    />
                    <Lock className="h-3.5 w-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
                  </div>
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-[#555555] mb-1">
                    Giới tính *
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      disabled
                      value={genderLabel}
                      className="w-full rounded-[8px] border border-slate-300 bg-[#f2f2f2] text-[#666666] px-3.5 py-2.5 text-[14px]"
                    />
                    <Lock className="h-3.5 w-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
                  </div>
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-[#555555] mb-1">
                    Quốc tịch *
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      disabled
                      value="Việt Nam"
                      className="w-full rounded-[8px] border border-slate-300 bg-[#f2f2f2] text-[#666666] px-3.5 py-2.5 text-[14px]"
                    />
                    <Lock className="h-3.5 w-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
                  </div>
                </div>
              </div>

              <p className="text-[12px] text-[#666666]">
                Để thay đổi Họ tên hoặc Ngày sinh đã xác thực, Quý hội viên vui lòng gửi yêu cầu kèm bản chụp CCCD/Hộ chiếu qua Email hỗ trợ Lotusmiles.
              </p>
            </section>

            {/* Card 2: Giấy tờ tùy thân */}
            <section className="rounded-[16px] bg-white border border-[#dbe6ea] p-6 space-y-4">
              <h3 className="text-[17px] font-bold text-[#006885] border-b border-slate-100 pb-3">
                Giấy tờ tùy thân
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[12px] font-semibold text-[#555555] mb-1">
                    Số CCCD / Hộ chiếu
                  </label>
                  <input
                    type="text"
                    value={identityNumber}
                    onChange={(e) => setIdentityNumber(e.target.value)}
                    className="w-full rounded-[8px] border border-slate-300 px-3.5 py-2.5 text-[14px]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-[#555555] mb-1">
                    Ngày cấp
                  </label>
                  <input
                    type="date"
                    value={issueDate}
                    onChange={(e) => setIssueDate(e.target.value)}
                    className="w-full rounded-[8px] border border-slate-300 px-3.5 py-2.5 text-[14px]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-[#555555] mb-1">
                    Nơi cấp
                  </label>
                  <input
                    type="text"
                    defaultValue="Cục Cảnh sát QLHC về TTXH"
                    className="w-full rounded-[8px] border border-slate-300 px-3.5 py-2.5 text-[14px]"
                  />
                </div>
              </div>
            </section>

            {/* Card 3: Địa chỉ thư tín */}
            <section className="rounded-[16px] bg-white border border-[#dbe6ea] p-6 space-y-4">
              <h3 className="text-[17px] font-bold text-[#006885] border-b border-slate-100 pb-3">
                Địa chỉ thư tín
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[12px] font-semibold text-[#555555] mb-1">
                    Quốc gia / Vùng lãnh thổ
                  </label>
                  <input
                    type="text"
                    defaultValue="Việt Nam"
                    className="w-full rounded-[8px] border border-slate-300 px-3.5 py-2.5 text-[14px]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-[#555555] mb-1">
                    Tỉnh / Thành phố
                  </label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full rounded-[8px] border border-slate-300 px-3.5 py-2.5 text-[14px]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-[#555555] mb-1">
                    Địa chỉ liên hệ
                  </label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full rounded-[8px] border border-slate-300 px-3.5 py-2.5 text-[14px]"
                  />
                </div>
              </div>
            </section>

            {/* Card 4: Thông tin liên hệ */}
            <section className="rounded-[16px] bg-white border border-[#dbe6ea] p-6 space-y-5">
              <h3 className="text-[17px] font-bold text-[#006885] border-b border-slate-100 pb-3">
                Thông tin liên hệ
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                <div className="sm:col-span-6">
                  <label className="block text-[12px] font-semibold text-[#555555] mb-1">
                    Địa chỉ Email *
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-[8px] border border-slate-300 px-3.5 py-2.5 text-[14px]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[12px] font-semibold text-[#555555] mb-1">
                    Mã quốc gia
                  </label>
                  <input
                    type="text"
                    value={phoneCountryCode}
                    onChange={(e) => setPhoneCountryCode(e.target.value)}
                    className="w-full rounded-[8px] border border-slate-300 px-3.5 py-2.5 text-[14px]"
                  />
                </div>
                <div className="sm:col-span-4">
                  <label className="block text-[12px] font-semibold text-[#555555] mb-1">
                    Số điện thoại di động *
                  </label>
                  <input
                    type="text"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    className="w-full rounded-[8px] border border-slate-300 px-3.5 py-2.5 text-[14px]"
                  />
                </div>
              </div>

              <label className="flex items-start gap-2.5 text-[13px] text-[#292929] cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={marketingConsent}
                  onChange={(e) => setMarketingConsent(e.target.checked)}
                  className="mt-0.5 rounded text-[#006885]"
                />
                <span>
                  Tôi đồng ý nhận thông tin ưu đãi, khuyến mại và bản tin từ Chương trình Bông Sen Vàng (Lotusmiles) cùng đối tác của Vietnam Airlines.
                </span>
              </label>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="rounded-[8px] bg-[#006885] hover:bg-[#00536a] text-white font-semibold text-[14px] px-10 py-2.5 transition"
                >
                  Lưu
                </button>
              </div>
            </section>
          </form>
        ) : (
          <section className="rounded-[16px] bg-white border border-[#dbe6ea] p-6 space-y-5 max-w-2xl">
            <h3 className="text-[17px] font-bold text-[#006885] border-b border-slate-100 pb-3">
              Sở thích chuyến bay
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[13px] font-semibold text-[#292929] mb-1.5">
                  Vị trí ghế ưa thích
                </label>
                <select
                  value={seatPref}
                  onChange={(e) => setSeatPref(e.target.value as 'WINDOW' | 'AISLE')}
                  className="w-full rounded-[8px] border border-slate-300 px-3.5 py-2.5 text-[14px] bg-white"
                >
                  <option value="WINDOW">Ghế gần cửa sổ (Window)</option>
                  <option value="AISLE">Ghế gần lối đi (Aisle)</option>
                </select>
              </div>
              <div>
                <label className="block text-[13px] font-semibold text-[#292929] mb-1.5">
                  Suất ăn đặc biệt
                </label>
                <select
                  value={mealPref}
                  onChange={(e) => setMealPref(e.target.value as typeof mealPref)}
                  className="w-full rounded-[8px] border border-slate-300 px-3.5 py-2.5 text-[14px] bg-white"
                >
                  <option value="STANDARD">Suất ăn tiêu chuẩn</option>
                  <option value="VEGETARIAN">Suất ăn chay (VGML)</option>
                  <option value="HALAL">Suất ăn Hồi giáo (MOML)</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() =>
                  pushToast({ type: 'success', title: 'Đã lưu sở thích chuyến bay (Demo)' })
                }
                className="rounded-[8px] bg-[#006885] hover:bg-[#00536a] text-white font-semibold text-[14px] px-8 py-2.5"
              >
                Lưu
              </button>
            </div>
          </section>
        )}
      </div>
    </AccountLayout>
  );
};
