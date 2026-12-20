import React, { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { VNA_ASSETS } from '../../config/dsmLayoutConfig';
import { LOTUS_PROGRAMS } from '../../constants/lotusPrograms';
import { ROUTES } from '../../constants/routes';
import { useAuth } from '../../contexts/AuthContext';
import { useBooking } from '../../contexts/BookingContext';
import { useDemoControl } from '../../contexts/DemoControlContext';
import { useLotuSociety } from '../../contexts/LotuSocietyContext';
import { AccountLayout } from '../../layouts/AccountLayout';
import { ProgramQuickBookingBox } from '../../components/booking/ProgramQuickBookingBox';
import { CorporateOtpVerifier } from '../../components/loyalty/CorporateOtpVerifier';
import { DocumentUploadVerifier } from '../../components/loyalty/DocumentUploadVerifier';
import { LotusProgramCode, VerificationStatus } from '../../types';
import { formatDateVN } from '../../utils/dateUtils';

function resolveProgramCode(slug?: string, appCodeParam?: string | null): LotusProgramCode | null {
  const upper = (appCodeParam || '').toUpperCase();
  if (upper === 'LOTUSTUDENTS' || slug === 'lotustudents') return 'LOTUSTUDENTS';
  if (upper === 'LOTUSYOUTH' || slug === 'lotusyouth') return 'LOTUSYOUTH';
  if (upper === 'LOTUSOCIATES' || slug === 'lotusociates') return 'LOTUSOCIATES';
  return null;
}

function getStatusBadgeVN(status: VerificationStatus): { label: string; cls: string } {
  switch (status) {
    case 'VERIFIED':
      return { label: 'Đã Đăng ký', cls: 'bg-white text-[#292929]' };
    case 'PENDING':
      return { label: 'Chờ xác minh', cls: 'bg-[#fcf5c5] text-[#6d3d16]' };
    case 'EXPIRED':
      return { label: 'Hết hạn', cls: 'bg-rose-100 text-rose-800' };
    case 'REJECTED':
    case 'UPLOAD_UNKNOWN':
      return { label: 'Cần cập nhật', cls: 'bg-rose-100 text-rose-800' };
    default:
      return { label: 'Chưa đăng ký', cls: 'bg-slate-100 text-slate-600' };
  }
}

export const MyLotuSocietyPage: React.FC = () => {
  const { slug } = useParams<{ slug?: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { dsmLayout } = useDemoControl();
  const { getRegistrationForProgram, isProgramAutoVerifying, checkAgeEligibility } = useLotuSociety();
  const { updateSearchCriteria } = useBooking();

  const [forceShowForm, setForceShowForm] = useState(false);

  const isEnhanced = dsmLayout.activePreset !== 'VNA_CURRENT';
  const selectedCode = resolveProgramCode(slug, searchParams.get('applicationCode'));

  useEffect(() => {
    setForceShowForm(false);
  }, [slug, selectedCode]);

  const launchLotuSocietyPortal = (programCode: LotusProgramCode) => {
    updateSearchCriteria({
      useLotuSociety: true,
      selectedProgramCode: programCode,
      passengers: { ADULT: 1, SENIOR: 0, CHILD: 0, INFANT: 0 },
    });
    navigate(ROUTES.LOTUSOCIETY_PORTAL);
  };

  // Mode A: 1:1 3-column overview (/account/lotusociety & /vn/vi/lotusmiles/lotusociety) — steps/907
  if (!selectedCode) {
    const cards: { code: LotusProgramCode; img: string; desc: string }[] = [
      {
        code: 'LOTUSOCIATES',
        img: VNA_ASSETS.LOTUSOCIATES_IMG,
        desc: 'LotuSociates là chương trình ưu đãi vé máy bay dành riêng cho nhân viên của các doanh nghiệp tham gia chương trình.',
      },
      {
        code: 'LOTUSTUDENTS',
        img: VNA_ASSETS.LOTUSTUDENTS_IMG,
        desc: 'Chương trình LotuStudents của Vietnam Airlines là một lựa chọn hoàn hảo với nhiều ưu đãi đặc biệt hấp dẫn dành riêng cho học sinh, sinh viên.',
      },
      {
        code: 'LOTUSYOUTH',
        img: VNA_ASSETS.LOTUSYOUTH_IMG,
        desc: 'LotusYouth của Vietnam Airlines mang đến cơ hội chinh phục những vùng đất mới, chắp cánh ước mơ bay xa với các ưu đãi được thiết kế riêng cho thế hệ trẻ.',
      },
    ];

    return (
      <AccountLayout>
        <div className="space-y-6">
          <div className="text-[12px] text-[#555555] flex items-center gap-1.5">
            <button type="button" onClick={() => navigate(ROUTES.HOME)} className="hover:text-[#006885]">
              Trang chủ
            </button>
            <span>/</span>
            <button
              type="button"
              onClick={() => navigate(ROUTES.ACCOUNT_OVERVIEW)}
              className="hover:text-[#006885]"
            >
              Lotusmiles
            </button>
            <span>/</span>
            <span className="font-semibold text-[#292929]">LotuSociety</span>
          </div>

          <div className="space-y-2">
            <h2 className="text-[28px] font-semibold text-[#292929]">LotuSociety</h2>
            <p className="text-[14px] text-[#292929] leading-relaxed">
              LotuSociety là chương trình ưu đãi của Vietnam Airlines dành riêng cho hội viên chương trình Bông Sen Vàng, bao gồm{' '}
              <strong>LotuSociates, LotuStudents, LotusYouth.</strong>
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {cards.map(({ code, img, desc }) => {
              const program = LOTUS_PROGRAMS[code];
              const reg = getRegistrationForProgram(code);
              const isVerified = reg?.status === 'VERIFIED';
              const badge =
                reg && reg.status !== 'NOT_ENROLLED' ? getStatusBadgeVN(reg.status) : null;

              return (
                <section
                  key={code}
                  className="rounded-[16px] bg-white border border-[#dbe6ea] shadow-[0_6px_18px_rgba(0,0,0,0.06)] overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="h-[175px] bg-[#f2f7f9] relative overflow-hidden">
                      <img
                        src={img}
                        alt={program.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      {badge && (
                        <span
                          className={`absolute top-3 right-3 rounded-full px-3.5 py-1 text-[12px] font-semibold shadow-sm ${badge.cls}`}
                        >
                          {badge.label}
                        </span>
                      )}
                    </div>
                    <div className="p-5 pb-4 space-y-2">
                      <h3 className="text-[18px] font-bold text-[#292929]">{program.name}</h3>
                      <p className="text-[13px] text-[#555555] leading-relaxed">{desc}</p>
                    </div>
                  </div>

                  <div className="px-5 pb-5 space-y-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        navigate(
                          isEnhanced && isVerified
                            ? `/lotusociety/${program.slug}`
                            : `/account/lotusociety/${program.slug}`
                        )
                      }
                      className="w-full h-[38px] rounded-[12px] bg-[#d1a500] hover:bg-[#b89100] text-[#333333] font-semibold text-[14px] transition"
                    >
                      {isVerified ? 'Mua vé' : 'Đăng ký'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        navigate(
                          isEnhanced && isVerified
                            ? `/lotusociety/${program.slug}#chi-tiet`
                            : `/lotusociety/${program.slug}`
                        )
                      }
                      className="w-full h-[38px] rounded-[12px] bg-[#0c799d] hover:bg-[#006885] text-white font-semibold text-[14px] transition"
                    >
                      Xem chi tiết
                    </button>
                    {isEnhanced && reg && reg.status !== 'NOT_ENROLLED' && (
                      <button
                        type="button"
                        onClick={() => navigate(`/account/lotusociety/${program.slug}`)}
                        className="w-full text-center text-[12px] font-semibold text-[#006885] hover:underline pt-0.5"
                      >
                        Quản lý hồ sơ ›
                      </button>
                    )}
                  </div>
                </section>
              );
            })}
          </div>
        </div>
      </AccountLayout>
    );
  }

  // Mode B: 1:1 lotusociety-request?applicationCode=... detail & enrollment page — steps/916
  const selectedProgram = LOTUS_PROGRAMS[selectedCode];
  const currentReg = getRegistrationForProgram(selectedCode);
  const isAutoVerifying = isProgramAutoVerifying(selectedCode);
  const ageCheck = checkAgeEligibility(selectedCode);
  const showForm = forceShowForm || !currentReg || currentReg.status !== 'VERIFIED';

  const requestCopy =
    selectedCode === 'LOTUSTUDENTS'
      ? {
          intro1:
            'Chương trình LotuStudents của Vietnam Airlines là một lựa chọn hoàn hảo với nhiều ưu đãi đặc biệt hấp dẫn dành riêng cho học sinh, sinh viên.',
          intro2: 'Chương trình ưu đãi dành cho học sinh sinh viên áp dụng với các điều kiện sau:',
          col1Title: 'Ưu đãi áp dụng cho',
          col1Body:
            'Học sinh, sinh viên trong độ tuổi từ 15 đến 31 tuổi có một trong các giấy tờ như thẻ sinh viên, giấy phép nhập học, visa du học, thư báo trúng tuyển, hoặc thư xác nhận đăng ký khóa học.',
          col2Title: 'Hành trình áp dụng',
          col2Body:
            'Các hành trình nội địa và quốc tế đến/ đi từ Việt Nam do Vietnam Airlines, Pacific Airlines và Vasco khai thác (trừ hành trình đa chặng).',
          col3Title: 'Loại giá vé',
          col3Body: 'Phổ thông Đặc biệt Tiêu chuẩn, Phổ thông Tiêu chuẩn và Phổ thông Tiết kiệm.',
          offerUrl: 'https://www.vietnamairlines.com/plan-book/LotuSociety/lotustudents-offers',
        }
      : selectedCode === 'LOTUSYOUTH'
        ? {
            intro1:
              'LotusYouth của Vietnam Airlines mang đến cơ hội chinh phục những vùng đất mới với các ưu đãi được thiết kế riêng cho thế hệ trẻ từ 12 đến 25 tuổi.',
            intro2: 'Chương trình ưu đãi LotusYouth áp dụng với các điều kiện sau:',
            col1Title: 'Ưu đãi áp dụng cho',
            col1Body:
              'Hội viên Bông Sen Vàng từ 12 đến 25 tuổi có CCCD, Hộ chiếu hoặc Giấy khai sinh hợp lệ còn hiệu lực.',
            col2Title: 'Hành trình áp dụng',
            col2Body:
              'Các hành trình nội địa và quốc tế đến/ đi từ Việt Nam do Vietnam Airlines, Pacific Airlines và Vasco khai thác.',
            col3Title: 'Loại giá vé',
            col3Body: 'Phổ thông Đặc biệt Tiêu chuẩn, Phổ thông Tiêu chuẩn và Phổ thông Tiết kiệm.',
            offerUrl: 'https://www.vietnamairlines.com/plan-book/LotuSociety/lotusyouth-offers',
          }
        : {
            intro1:
              'LotuSociates là chương trình ưu đãi vé máy bay dành riêng cho cán bộ nhân viên của các doanh nghiệp đối tác tham gia chương trình.',
            intro2: 'Chương trình ưu đãi LotuSociates áp dụng với các điều kiện sau:',
            col1Title: 'Ưu đãi áp dụng cho',
            col1Body:
              'Nhân viên doanh nghiệp đối tác xác thực Email công ty theo đúng tên miền đối tác qua mã OTP.',
            col2Title: 'Hành trình áp dụng',
            col2Body:
              'Các hành trình nội địa và quốc tế do Vietnam Airlines Group khai thác (tối đa 09 khách/lần đặt).',
            col3Title: 'Loại giá vé',
            col3Body: 'Phổ thông Đặc biệt Tiêu chuẩn, Phổ thông Tiêu chuẩn và Phổ thông Tiết kiệm.',
            offerUrl: 'https://www.vietnamairlines.com/plan-book/LotuSociety/lotusociates-offers',
          };

  const nextProgramSlug =
    selectedCode === 'LOTUSTUDENTS'
      ? 'lotusyouth'
      : selectedCode === 'LOTUSYOUTH'
        ? 'lotusociates'
        : 'lotustudents';

  return (
    <AccountLayout>
      <div className="space-y-6">
        <h2 className="text-[28px] font-semibold text-[#292929]">Chương trình LotuSociety</h2>

        {/* Main #e6eff2 Status & Conditions Box (1:1 steps/916) */}
        <section className="rounded-[16px] bg-[#e6eff2] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="text-[26px] sm:text-[32px] font-bold text-[#006885] tracking-wide uppercase">
              {selectedProgram.code}
            </div>
            <img
              src={VNA_ASSETS.LOGO_LOTUSOCIETY}
              alt="LotuSociety"
              referrerPolicy="no-referrer"
              className="h-[44px] w-auto object-contain"
            />
          </div>

          {/* White Status Strip */}
          <div className="rounded-[10px] bg-white border border-[#cfe0e6] px-5 py-3.5 text-[14px] text-[#292929] flex flex-wrap items-center justify-between gap-3">
            <div>
              {currentReg?.status === 'VERIFIED' ? (
                <span>
                  Quý hội viên đang sử dụng ưu đãi dành cho <strong>{selectedProgram.name}</strong>. Ngày hết hạn ưu đãi:{' '}
                  <strong>{formatDateVN(currentReg.expiresAt)}</strong>.
                </span>
              ) : isAutoVerifying ? (
                <span>
                  Đang kiểm tra và kích hoạt ưu đãi <strong>{selectedProgram.name}</strong>... Vui lòng đợi trong giây lát.
                </span>
              ) : currentReg?.status === 'PENDING' ? (
                <span>
                  Hồ sơ đăng ký <strong>{selectedProgram.name}</strong> của Quý hội viên đang được xét duyệt.
                </span>
              ) : currentReg && currentReg.rejectionReason ? (
                <span className="text-rose-700 font-medium">{currentReg.rejectionReason}</span>
              ) : (
                <span>
                  Quý hội viên chưa đăng ký tham gia chương trình <strong>{selectedProgram.name}</strong>. Vui lòng hoàn tất xác minh hồ sơ bên dưới.
                </span>
              )}
            </div>
            {currentReg?.status === 'VERIFIED' && (
              <button
                type="button"
                onClick={() =>
                  isEnhanced
                    ? navigate(`/lotusociety/${selectedProgram.slug}`)
                    : launchLotuSocietyPortal(selectedCode)
                }
                className="shrink-0 rounded-[10px] bg-[#006885] hover:bg-[#005066] text-white px-4 py-2 text-[13px] font-semibold transition"
              >
                Mua vé ưu đãi ngay
              </button>
            )}
          </div>

          <div className="space-y-1.5 text-[13.5px] text-[#292929]">
            <p>{requestCopy.intro1}</p>
            <p>{requestCopy.intro2}</p>
          </div>

          {/* 3 Bordered Condition Sub-Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { img: VNA_ASSETS.LS_ICON_PEOPLE, title: requestCopy.col1Title, body: requestCopy.col1Body },
              { img: VNA_ASSETS.LS_ICON_AIRPLANE, title: requestCopy.col2Title, body: requestCopy.col2Body },
              { img: VNA_ASSETS.LS_ICON_CLOCK, title: requestCopy.col3Title, body: requestCopy.col3Body },
            ].map((c) => (
              <div
                key={c.title}
                className="rounded-[12px] bg-white border border-[#cfe0e6] p-4 space-y-2.5"
              >
                <img
                  src={c.img}
                  alt={c.title}
                  referrerPolicy="no-referrer"
                  className="h-9 w-9 object-contain"
                />
                <div className="text-[14px] font-bold text-[#292929]">{c.title}</div>
                <p className="text-[12.5px] text-[#555555] leading-relaxed">{c.body}</p>
              </div>
            ))}
          </div>

          <div className="text-[13px] text-[#292929] space-y-1.5">
            <p>
              Ưu đãi giá vé không áp dụng trong các{' '}
              <button
                type="button"
                onClick={() => navigate(`/lotusociety/${selectedProgram.slug}`)}
                className="text-[#006885] underline font-semibold"
              >
                giai đoạn cao điểm.
              </button>
            </p>
            <p>
              <button
                type="button"
                onClick={() => navigate(`/lotusociety/${selectedProgram.slug}#chi-tiet`)}
                className="text-[#006885] font-semibold underline hover:text-[#004c62]"
              >
                Xem đầy đủ quyền lợi &amp; điều kiện chương trình {selectedProgram.name} ›
              </button>
            </p>
          </div>
        </section>

        {/* Hộp tìm chuyến & mua vé nhanh ngay trong trang quản lý khi hội viên ĐÃ XÁC THỰC */}
        {isEnhanced && currentReg?.status === 'VERIFIED' && (
          <ProgramQuickBookingBox
            target={{ type: 'PROGRAM', programCode: selectedCode }}
            statusMode="VERIFIED"
            compact
          />
        )}

        {/* Thông tin hội viên Table with #cce1e7 Header Row (steps/916) */}
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-[18px] font-bold text-[#292929]">Thông tin hội viên</h3>
            <button
              type="button"
              onClick={() => navigate(ROUTES.ACCOUNT_PROFILE)}
              className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#006885] underline"
            >
              <img
                src={VNA_ASSETS.LS_ICON_EDIT}
                alt="Chỉnh sửa"
                referrerPolicy="no-referrer"
                className="h-4 w-4 object-contain"
              />
              <span>Chỉnh sửa thông tin cá nhân</span>
            </button>
          </div>

          <div className="overflow-x-auto rounded-[8px] border border-[#e5e7eb]">
            <table className="w-full text-left text-[13.5px]">
              <thead className="bg-[#cce1e7] text-[#006885] font-semibold">
                <tr>
                  <th className="px-4 py-2.5">Họ và Tên</th>
                  <th className="px-4 py-2.5">Ngày sinh</th>
                  <th className="px-4 py-2.5">Số điện thoại</th>
                  <th className="px-4 py-2.5">Địa chỉ email</th>
                </tr>
              </thead>
              <tbody className="bg-white text-[#292929]">
                <tr>
                  <td className="px-4 py-3 font-medium uppercase">
                    {currentUser?.fullNameDisplay}
                  </td>
                  <td className="px-4 py-3">{formatDateVN(currentUser?.dateOfBirth)}</td>
                  <td className="px-4 py-3">
                    +{currentUser?.phoneCountryCode || '84'}
                    {currentUser?.phoneNumber}
                  </td>
                  <td className="px-4 py-3 break-all">{currentUser?.email}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Gray Switch / Update Profile Bar */}
        <div className="rounded-[10px] bg-[#f4f6f8] border border-slate-200 px-5 py-3.5 text-[13.5px] text-[#292929]">
          Quý hội viên có thể thay đổi{' '}
          <button
            type="button"
            onClick={() => navigate(`/account/lotusociety/${nextProgramSlug}`)}
            className="text-[#006885] font-bold underline hover:text-[#004c62]"
          >
            Hình thức ưu đãi
          </button>{' '}
          hoặc{' '}
          <button
            type="button"
            onClick={() => setForceShowForm((v) => !v)}
            className="text-[#006885] font-bold underline hover:text-[#004c62]"
          >
            Cập nhật hồ sơ
          </button>{' '}
          tham gia chương trình LotuSociety.
        </div>

        {/* Inline Enrollment / Update Verifier when unverified or user clicked Cập nhật hồ sơ */}
        {showForm && (
          <div className="space-y-4">
            {!ageCheck.eligible ? (
              <div className="rounded-[16px] bg-rose-50 border border-rose-200 p-6 space-y-2">
                <div className="text-rose-900 font-bold text-[15px]">
                  Tài khoản không đáp ứng điều kiện độ tuổi của {selectedProgram.name}
                </div>
                <p className="text-[13px] text-rose-800 leading-relaxed">
                  Hội viên <strong>{currentUser?.fullNameDisplay}</strong>: {ageCheck.reason}
                </p>
                {ageCheck.age >= 60 && (
                  <button
                    type="button"
                    onClick={() => navigate(ROUTES.SENIOR_OFFER)}
                    className="mt-2 rounded-[8px] bg-[#006885] text-white px-4 py-2 text-[13px] font-semibold"
                  >
                    Chuyển sang Ưu đãi Người cao tuổi (-15%)
                  </button>
                )}
              </div>
            ) : selectedCode === 'LOTUSOCIATES' ? (
              <CorporateOtpVerifier onVerified={() => setForceShowForm(false)} />
            ) : (
              <div className="space-y-4">
                {selectedCode === 'LOTUSYOUTH' && ageCheck.age >= 15 && ageCheck.age <= 31 && (
                  <div className="rounded-[12px] bg-[#f2f7f9] border border-[#b8d7e0] p-4 flex flex-wrap items-center justify-between gap-3 text-[13px] text-[#003240]">
                    <div>
                      <strong>Gợi ý tối ưu:</strong> Bạn đang ở độ tuổi {ageCheck.age} — nếu có thẻ học sinh/sinh viên, đăng ký{' '}
                      <strong>LotuStudents</strong> sẽ được tặng thêm <strong>+01 kiện hành lý 23kg</strong> và{' '}
                      <strong>miễn phí đổi vé lần đầu</strong>!
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate('/account/lotusociety/lotustudents')}
                      className="rounded-[8px] bg-[#006885] text-white px-4 py-1.5 font-semibold shrink-0"
                    >
                      Chuyển sang LotuStudents
                    </button>
                  </div>
                )}
                <DocumentUploadVerifier
                  programCode={selectedCode}
                  onSubmitted={() => setForceShowForm(false)}
                />
              </div>
            )}
          </div>
        )}

        {/* Ưu đãi khả dụng Table Rows (steps/916) */}
        <section className="space-y-2">
          <h3 className="text-[18px] font-bold text-[#292929]">Ưu đãi khả dụng</h3>
          <div className="divide-y divide-slate-200 border-t border-b border-slate-200 text-[14px]">
            <div className="flex items-center justify-between py-3">
              <span className="text-[#292929]">Số lượng vé còn lại</span>
              <strong className="text-[#006885] text-[15px]">
                {selectedCode !== 'LOTUSOCIATES'
                  ? 'Không giới hạn'
                  : `${currentReg?.quota.remainingTickets ?? 10} vé`}
              </strong>
            </div>
            <div className="flex items-center justify-between py-3">
              <span className="text-[#292929]">Số lượng vé đã sử dụng</span>
              <strong className="text-[#006885] text-[15px]">
                {currentReg?.quota.usedTickets ?? 0} vé
              </strong>
            </div>
          </div>
        </section>

        {/* Bottom QUAY LẠI / MUA VÉ Buttons */}
        <div className="flex flex-wrap items-center justify-end gap-4 pt-2">
          <button
            type="button"
            onClick={() => navigate(ROUTES.ACCOUNT_LOTUSOCIETY)}
            className="h-[42px] px-7 rounded-[12px] border border-[#006885] bg-white text-[#006885] font-semibold text-[14px] hover:bg-[#f2f7f9] transition uppercase"
          >
            QUAY LẠI
          </button>
          {(() => {
            const canHoldPending =
              isEnhanced &&
              currentReg?.status === 'PENDING' &&
              !isAutoVerifying &&
              dsmLayout.placements.enableConditionalPnrHold &&
              selectedCode !== 'LOTUSOCIATES';
            const canBuy = currentReg?.status === 'VERIFIED' || canHoldPending;

            return (
              <button
                type="button"
                disabled={!canBuy}
                onClick={() => {
                  if (canHoldPending) {
                    updateSearchCriteria({
                      useLotuSociety: true,
                      selectedProgramCode: selectedCode,
                      passengers: { ADULT: 1, SENIOR: 0, CHILD: 0, INFANT: 0 },
                    });
                    navigate(ROUTES.BOOKING_FLIGHTS);
                    return;
                  }
                  if (isEnhanced) {
                    navigate(`/lotusociety/${selectedProgram.slug}`);
                    return;
                  }
                  launchLotuSocietyPortal(selectedCode);
                }}
                title={
                  !canBuy
                    ? 'Vui lòng hoàn tất xác minh chương trình trước khi mua vé ưu đãi'
                    : canHoldPending
                      ? 'Tìm chuyến bay và giữ chỗ 24h chờ duyệt hồ sơ'
                      : 'Tìm chuyến bay & mua vé ưu đãi'
                }
                className="h-[42px] px-8 rounded-[12px] bg-[#006885] hover:bg-[#005066] disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-semibold text-[14px] transition uppercase"
              >
                {canHoldPending ? 'TÌM CHUYẾN & GIỮ CHỖ 24H' : 'MUA VÉ'}
              </button>
            );
          })()}
        </div>
      </div>
    </AccountLayout>
  );
};
