import React from 'react';
import { useNavigate } from 'react-router-dom';
import { VNA_ASSETS } from '../../config/dsmLayoutConfig';
import { SENIOR_POLICY } from '../../constants/lotusPrograms';
import { ROUTES } from '../../constants/routes';
import { useBooking } from '../../contexts/BookingContext';
import { useDemoControl } from '../../contexts/DemoControlContext';
import { ProgramQuickBookingBox } from '../../components/booking/ProgramQuickBookingBox';
import { VnaSatisfactionFeedback } from '../../components/common/VnaSatisfactionFeedback';
import { TopUtilityOverlay } from '../../components/layout/TopUtilityOverlay';
import { MainLayout } from '../../layouts/MainLayout';

const CABIN_CARDS = [
  {
    title: 'Trải nghiệm dịch vụ hạng Thương gia',
    desc: 'Hạng Thương gia là dịch vụ cao cấp nhất của Vietnam Airlines, mang đến trải nghiệm bay đẳng cấp và tiện nghi vượt trội. Từ không gian riêng tư, ẩm thực tinh tế đến dịch vụ chăm sóc tận tâm, mọi hành trình đều được nâng tầm trọn vẹn.',
    img: VNA_ASSETS.SENIOR_CABIN_BIZ,
  },
  {
    title: 'Khám phá hạng Phổ thông đặc biệt',
    desc: 'Hạng Phổ thông đặc biệt mang tới trải nghiệm thoải mái với ghế ngồi rộng rãi, giúp hành khách thoải mái tận hưởng hành trình với chi phí hợp lý.',
    img: VNA_ASSETS.SENIOR_CABIN_PE,
  },
  {
    title: 'Khám phá dịch vụ hạng Phổ thông',
    desc: 'Với nhiều lựa chọn giá vé linh hoạt, hạng Phổ thông đáp ứng mọi nhu cầu của hành khách. Những chuyến đi giờ đây sẽ trở nên thoải mái và trọn vẹn hơn.',
    img: VNA_ASSETS.SENIOR_CABIN_ECO,
  },
] as const;

const LOTUSMILES_PRIVILEGES = [
  {
    title: 'Tài khoản Gia đình',
    desc: 'Tài khoản Gia đình mang lại nhiều ưu đãi hấp dẫn như gom dặm thưởng của các thành viên, lấy thưởng cho gia đình và người thân, chuyển sang dặm/chuyến bay để nâng hạng thẻ cho chủ hộ.',
    img: VNA_ASSETS.SENIOR_LM_FAMILY,
    to: ROUTES.ACCOUNT_OVERVIEW,
  },
  {
    title: 'Phòng khách Bông Sen & Ưu tiên sân bay',
    desc: 'Quyền lợi sử dụng phòng khách Thương gia, ưu tiên xác nhận chỗ (theo hạng thẻ và tình trạng chuyến bay), ưu tiên làm thủ tục, thêm hành lý ký gửi và nhiều đặc quyền khác cho hội viên từ 60 tuổi.',
    img: VNA_ASSETS.SENIOR_LM_LOUNGE,
    to: ROUTES.ACCOUNT_OVERVIEW,
  },
  {
    title: 'Cộng dặm & Giảm 20% điều kiện xét hạng',
    desc: SENIOR_POLICY.lotusmilesBonusRule,
    img: VNA_ASSETS.SENIOR_LM_UPGRADE,
    to: ROUTES.REGISTER,
  },
] as const;

export const SeniorOfferPage: React.FC = () => {
  const navigate = useNavigate();
  const { updateSearchCriteria } = useBooking();
  const { dsmLayout, pushToast } = useDemoControl();

  const isEnhanced = dsmLayout.activePreset !== 'VNA_CURRENT';

  const handleBookForSenior = () => {
    updateSearchCriteria({
      originCode: 'HAN',
      destinationCode: 'SGN',
      passengers: { ADULT: 0, SENIOR: 1, CHILD: 0, INFANT: 0 },
      useLotuSociety: false,
    });
    navigate(ROUTES.BOOKING_AVAILABILITY);
  };

  return (
    <MainLayout>
      <TopUtilityOverlay variant="inline" />

      <div className="max-w-[1090px] mx-auto px-4 sm:px-8 pt-2 pb-14 space-y-12 text-[#292929]">
        <nav
          aria-label="Breadcrumb"
          className="text-[14px] text-[#656565] flex flex-wrap items-center gap-2"
        >
          <button type="button" onClick={() => navigate(ROUTES.HOME)} className="hover:text-[#006885]">
            Trang chủ
          </button>
          <span>&gt;</span>
          <button type="button" onClick={() => navigate(ROUTES.HOME)} className="hover:text-[#006885]">
            Khám Phá
          </button>
          <span>&gt;</span>
          <button
            type="button"
            onClick={() => navigate(ROUTES.LOTUSOCIETY_HUB)}
            className="hover:text-[#006885]"
          >
            Ưu đãi
          </button>
          <span>&gt;</span>
          <button
            type="button"
            onClick={() => navigate(ROUTES.BOOK_TICKETS)}
            className="hover:text-[#006885]"
          >
            Giá Vé Đặc Biệt
          </button>
          <span>&gt;</span>
          <span className="text-[#292929] font-medium">
            Chính sách giảm giá áp dụng cho người cao tuổi
          </span>
        </nav>

        {/* Section 1: Chương trình đặc biệt dành cho người cao tuổi */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-4">
            <div className="text-[13px] font-semibold uppercase tracking-wider text-[#006885]">
              Giá Vé Đặc Biệt
            </div>
            <h1 className="text-[30px] sm:text-[38px] font-semibold text-[#292929] leading-[1.2]">
              Chương trình đặc biệt dành cho người cao tuổi
            </h1>
            <p className="text-[15px] leading-[1.7] text-[#525252]">
              Vietnam Airlines thấu hiểu rằng mỗi hành khách đều mong muốn trải nghiệm bay thoải mái và
              trọn vẹn. Nhu cầu này càng trở nên quan trọng với hành khách cao tuổi.
            </p>
            {!isEnhanced && (
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleBookForSenior}
                  className="h-[46px] px-6 rounded-[12px] bg-[#006885] hover:bg-[#005066] text-[14px] font-semibold text-white inline-flex items-center transition"
                >
                  Đặt vé ưu đãi Người cao tuổi (-15%)
                </button>
                <button
                  type="button"
                  onClick={() => navigate(ROUTES.BOOK_TICKETS)}
                  className="h-[46px] px-5 rounded-[12px] border border-[#006885] bg-white hover:bg-[#f2f7f9] text-[14px] font-semibold text-[#006885] transition"
                >
                  Mua vé tại vietnamairlines.com
                </button>
              </div>
            )}
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-[16px] overflow-hidden border border-[#dbe6ea] bg-[#f2f7f9] shadow-2xs">
              <img
                src={VNA_ASSETS.SENIOR_HERO_IMG}
                alt="Chương trình đặc biệt dành cho người cao tuổi Vietnam Airlines"
                referrerPolicy="no-referrer"
                className="w-full h-[260px] sm:h-[320px] object-cover"
              />
            </div>
          </div>
        </section>

        {/* Hộp tìm & đặt vé Người cao tuổi dùng chung ngay dưới phần mở đầu */}
        {isEnhanced && (
          <ProgramQuickBookingBox
            target={{ type: 'SENIOR_60' }}
            statusMode="VERIFIED"
          />
        )}

        {/* Section 2: Lên kế hoạch cho một hành trình thuận lợi */}
        <section className="rounded-[16px] bg-[#f2f7f9] border border-[#dbe6ea] p-6 sm:p-8 space-y-2">
          <h2 className="text-[24px] font-semibold text-[#006885]">
            Lên kế hoạch cho một hành trình thuận lợi
          </h2>
          <p className="text-[15px] text-[#292929] leading-[1.7]">
            Vietnam Airlines mang đến những gợi ý hữu ích giúp hành khách người cao tuổi có thể chuẩn bị
            lên kế hoạch và tận hưởng trải nghiệm bay một cách thoải mái.
          </p>
        </section>

        {/* Section 3: Ưu đãi giá vé (-15% nội địa) */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5">
            <div className="rounded-[16px] overflow-hidden border border-[#dbe6ea] bg-white shadow-2xs">
              <img
                src={VNA_ASSETS.SENIOR_DISCOUNT_IMG}
                alt="Ưu đãi giá vé cho hành khách từ 60 tuổi"
                referrerPolicy="no-referrer"
                className="w-full h-[240px] sm:h-[300px] object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <h2 className="text-[26px] font-semibold text-[#292929]">Ưu đãi giá vé</h2>
            <p className="text-[15px] text-[#292929] leading-[1.65]">
              Hành khách từ <strong>60 tuổi trở lên</strong> (tính từ ngày khởi hành chặng bay đầu tiên)
              được hưởng ưu đãi trên các chuyến bay do Vietnam Airlines Group khai thác:
            </p>
            <ul className="list-disc pl-5 space-y-2 text-[14.5px] text-[#292929]">
              <li>
                <strong>Giảm 15% giá vé</strong> trên hành trình nội địa Việt Nam;
              </li>
              <li>
                Áp dụng cho các nhóm giá <strong>Phổ thông linh hoạt</strong> (B, M),{' '}
                <strong>Phổ thông tiêu chuẩn</strong> (S, H, K, L) và{' '}
                <strong>Phổ thông tiết kiệm</strong> (Q, N, R, T — ngoại trừ hạng E và Phổ thông siêu
                tiết kiệm).
              </li>
            </ul>

            <p className="text-[14.5px] text-[#292929] leading-[1.65]">
              Để mua vé ưu đãi, hành khách truy cập website Vietnam Airlines (chọn loại khách{' '}
              <strong>&ldquo;Người cao tuổi (Từ 60 tuổi)&rdquo;</strong>) hoặc liên hệ các phòng vé
              Vietnam Airlines. Không cần đăng ký tài khoản LotuSociety trước.
            </p>

            <div className="rounded-[12px] bg-white border border-[#cce1e7] p-5 space-y-2.5">
              <h3 className="text-[15px] font-bold text-[#006885]">
                Hành khách người cao tuổi mua vé ưu đãi lưu ý các thông tin sau:
              </h3>
              <ul className="list-disc pl-5 space-y-1.5 text-[14px] text-[#525252] leading-relaxed">
                <li>
                  Khi chọn loại hành khách là người cao tuổi từ 60 tuổi trở lên, hệ thống sẽ tự động hiển
                  thị mức giá ưu đãi (-15% nội địa);
                </li>
                <li>
                  Đối với các hành trình nội địa, hành khách làm thủ tục cho chuyến bay tại{' '}
                  <strong>quầy làm thủ tục ở sân bay</strong> (không hỗ trợ Online Check-in để đối chiếu
                  CCCD / VNeID mức 2);
                </li>
                <li>
                  Vietnam Airlines có thể từ chối vận chuyển nếu vé mua không đúng chính sách áp dụng cho
                  người cao tuổi;
                </li>
                <li>Không áp dụng đồng thời nhiều ưu đãi.</li>
              </ul>
            </div>

            {!isEnhanced && (
              <div className="pt-1">
                <button
                  type="button"
                  onClick={handleBookForSenior}
                  className="h-[44px] px-6 rounded-[12px] bg-[#006885] hover:bg-[#005066] text-[14px] font-semibold text-white inline-flex items-center transition"
                >
                  Tìm chuyến bay áp dụng giá Người cao tuổi ngay
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Section 4: Dịch vụ & Tiện nghi trên không */}
        <section className="space-y-5">
          <h2 className="text-[26px] font-semibold text-[#292929]">
            Dịch vụ &amp; Tiện nghi trên không
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {CABIN_CARDS.map((card) => (
              <article
                key={card.title}
                className="rounded-[12px] border border-[#e5e7eb] bg-white overflow-hidden shadow-2xs flex flex-col"
              >
                <img
                  src={card.img}
                  alt={card.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-[180px] object-cover"
                />
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <h3 className="text-[17px] font-semibold text-[#292929] leading-snug">
                      {card.title}
                    </h3>
                    <p className="text-[13.5px] text-[#525252] leading-relaxed">{card.desc}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      pushToast({
                        type: 'info',
                        title: card.title,
                        description: card.desc,
                      })
                    }
                    className="self-start text-[13.5px] font-semibold text-[#006885] hover:underline"
                  >
                    Xem thêm
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Section 5: Khám phá đặc quyền của hội viên Bông Sen Vàng */}
        <section className="space-y-5">
          <h2 className="text-[26px] font-semibold text-[#292929]">
            Khám phá đặc quyền của hội viên Bông Sen Vàng
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {LOTUSMILES_PRIVILEGES.map((item) => (
              <article
                key={item.title}
                className="rounded-[12px] border border-[#e5e7eb] bg-white overflow-hidden shadow-2xs flex flex-col"
              >
                <img
                  src={item.img}
                  alt={item.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-[175px] object-cover"
                />
                <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                  <div className="space-y-1.5">
                    <h3 className="text-[16px] font-semibold text-[#006885]">{item.title}</h3>
                    <p className="text-[13.5px] text-[#525252] leading-relaxed">{item.desc}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate(item.to)}
                    className="self-start text-[13.5px] font-semibold text-[#006885] hover:underline"
                  >
                    Tìm hiểu thêm
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>

        <VnaSatisfactionFeedback />
      </div>
    </MainLayout>
  );
};
