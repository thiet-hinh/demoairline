import React, { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Sparkles, XCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';
import { useAuth } from '../../contexts/AuthContext';
import { useBooking } from '../../contexts/BookingContext';
import { useDemoControl } from '../../contexts/DemoControlContext';
import { calculateAgeAtDate, getTodayISO } from '../../utils/dateUtils';

type ProfileType = 'STUDENT' | 'YOUTH_NON_STUDENT' | 'CORPORATE_STAFF' | 'SENIOR_OR_OTHER';

export const EligibilityChecker: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { openLoginModal } = useDemoControl();
  const { updateSearchCriteria } = useBooking();

  const [dob, setDob] = useState(currentUser?.dateOfBirth || '2005-05-10');
  const [profileType, setProfileType] = useState<ProfileType>('STUDENT');

  const analysis = useMemo(() => {
    const age = calculateAgeAtDate(dob, getTodayISO());
    if (age < 0) {
      return { age: 0, title: 'Vui lòng chọn ngày sinh hợp lệ', eligible: false, items: [] as string[], cta: null };
    }

    if (age >= 60) {
      return {
        age,
        title: 'Khuyên dùng: Chính sách Người cao tuổi (Từ 60 tuổi)',
        eligible: true,
        items: [
          'Không cần đăng ký LotuSociety trước — chọn trực tiếp loại khách "Người cao tuổi" khi tìm vé.',
          'Giảm 15% giá vé cơ bản nội địa (trừ hạng E & Siêu tiết kiệm).',
          'Lưu ý: Bắt buộc làm thủ tục tại quầy sân bay kèm CCCD/VNeID.',
        ],
        cta: {
          label: 'Tìm vé ưu đãi Người cao tuổi (-15%)',
          onClick: () => {
            updateSearchCriteria({
              passengers: { ADULT: 0, SENIOR: 1, CHILD: 0, INFANT: 0 },
              useLotuSociety: false,
            });
            navigate(ROUTES.BOOKING_FLIGHTS);
          },
        },
      };
    }

    if (profileType === 'STUDENT' && age >= 15 && age <= 31) {
      return {
        age,
        title:
          age <= 25
            ? 'Tối ưu nhất cho bạn: LotuStudents (Lợi hơn LotusYouth!)'
            : 'Phù hợp nhất: LotuStudents (15–31 tuổi)',
        eligible: true,
        items: [
          'Giảm đến 10% giá vé nội địa & quốc tế.',
          'Tặng thêm 01 kiện hành lý ký gửi 23kg miễn phí (tiết kiệm ~450.000 ₫/chặng).',
          'Miễn phí phí đổi vé lần đầu tiên.',
          age <= 25
            ? 'Bạn nằm trong độ tuổi giao thoa (15–25), nên chọn LotuStudents thay vì LotusYouth nếu có thẻ sinh viên.'
            : 'Ở tuổi 26–31, bạn đã quá tuổi LotusYouth (12–25) nhưng vẫn đủ điều kiện LotuStudents.',
        ],
        cta: {
          label: 'Đăng ký LotuStudents ngay',
          onClick: () =>
            currentUser
              ? navigate('/account/lotusociety/lotustudents')
              : openLoginModal('/account/lotusociety/lotustudents'),
        },
      };
    }

    if (age >= 12 && age <= 25 && (profileType === 'YOUTH_NON_STUDENT' || profileType === 'STUDENT')) {
      return {
        age,
        title: 'Phù hợp nhất: LotusYouth (12–25 tuổi)',
        eligible: true,
        items: [
          'Giảm 10% giá vé nội địa & đến 10% quốc tế.',
          'Không cần thẻ học sinh/sinh viên — chỉ cần xác thực CCCD, Hộ chiếu hoặc Giấy khai sinh.',
        ],
        cta: {
          label: 'Đăng ký LotusYouth ngay',
          onClick: () =>
            currentUser
              ? navigate('/account/lotusociety/lotusyouth')
              : openLoginModal('/account/lotusociety/lotusyouth'),
        },
      };
    }

    if (profileType === 'CORPORATE_STAFF' && age >= 18) {
      return {
        age,
        title: 'Phù hợp nhất: LotuSociates (Doanh nghiệp đối tác)',
        eligible: true,
        items: [
          'Giảm 10% giá vé nội địa & quốc tế cho nhân viên và người thân đi cùng.',
          'Hạn mức lên đến 10 vé ưu đãi/năm, tối đa 9 khách/lần đặt.',
          'Xác thực nhanh bằng OTP gửi về email công ty.',
        ],
        cta: {
          label: 'Đăng ký LotuSociates ngay',
          onClick: () =>
            currentUser
              ? navigate('/account/lotusociety/lotusociates')
              : openLoginModal('/account/lotusociety/lotusociates'),
        },
      };
    }

    return {
      age,
      title: 'Chưa phù hợp chương trình LotuSociety cá nhân',
      eligible: false,
      items: [
        `Ở độ tuổi ${age}, bạn hiện không thuộc khung tuổi LotuStudents (15–31), LotusYouth (12–25) hoặc Người cao tuổi (60+).`,
        'Nếu đang làm việc tại doanh nghiệp đối tác (FPT, Viettel, VNPT, Vingroup, Vietcombank...), hãy chọn đối tượng "Nhân viên doanh nghiệp" để tham gia LotuSociates.',
        'Hoặc sử dụng mã khuyến mại Web (VD: VNAWELCOME, LOTUS2026) khi đặt vé.',
      ],
      cta: null,
    };
  }, [dob, profileType, currentUser, navigate, openLoginModal, updateSearchCriteria]);

  return (
    <div className="rounded-3xl bg-gradient-to-br from-vna-50 to-white border border-vna-200 p-6 sm:p-8 vna-card-shadow">
      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-vna-700">
        <Sparkles className="h-4 w-4 text-gold-600" />
        <span>Cải tiến UX • Công cụ Kiểm tra Điều kiện Tức thì</span>
      </div>
      <h3 className="text-xl font-extrabold text-vna-900 mt-1">
        Bạn đủ điều kiện chương trình ưu đãi nào?
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 mt-5 items-start">
        <div className="md:col-span-5 space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Ngày sinh của bạn</label>
            <input
              type="date"
              value={dob}
              onChange={(e) => setDob(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Đối tượng hiện tại</label>
            <div className="grid grid-cols-1 gap-2">
              {[
                { key: 'STUDENT' as const, label: 'Học sinh / Sinh viên (Có thẻ SV/HS)' },
                { key: 'YOUTH_NON_STUDENT' as const, label: 'Thanh thiếu niên tự do (12–25 tuổi)' },
                { key: 'CORPORATE_STAFF' as const, label: 'Nhân viên Doanh nghiệp đối tác' },
                { key: 'SENIOR_OR_OTHER' as const, label: 'Khách phổ thông / Người cao tuổi (60+)' },
              ].map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setProfileType(opt.key)}
                  className={`text-left rounded-xl px-3.5 py-2 text-xs font-semibold border transition ${
                    profileType === opt.key
                      ? 'bg-vna-500 text-white border-vna-600'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-vna-400'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="md:col-span-7 rounded-2xl bg-white border border-slate-200 p-5 space-y-3">
          <div className="flex items-start gap-2.5">
            {analysis.eligible ? (
              <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
            ) : (
              <XCircle className="h-5 w-5 text-rose-500 shrink-0 mt-0.5" />
            )}
            <div>
              <div className="text-xs font-semibold text-slate-500">Độ tuổi tính đến hôm nay: {analysis.age} tuổi</div>
              <div className="text-base font-extrabold text-vna-900 mt-0.5">{analysis.title}</div>
            </div>
          </div>

          <ul className="space-y-2 pt-1">
            {analysis.items.map((item, idx) => (
              <li key={idx} className="text-xs text-slate-700 flex items-start gap-2 leading-relaxed">
                <span className="h-1.5 w-1.5 rounded-full bg-vna-500 mt-1.5 shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          {analysis.cta && (
            <button
              type="button"
              onClick={analysis.cta.onClick}
              className="mt-2 inline-flex items-center gap-2 rounded-xl bg-gold-500 hover:bg-gold-600 px-5 py-2.5 text-xs font-extrabold text-vna-950 transition"
            >
              <span>{analysis.cta.label}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
