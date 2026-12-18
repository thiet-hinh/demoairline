import React, { useState } from 'react';
import { ChevronDown, ExternalLink } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { VNA_ASSETS } from '../../config/dsmLayoutConfig';
import { ROUTES } from '../../constants/routes';
import { useDemoControl } from '../../contexts/DemoControlContext';
import { InfoModalContent, InfoPreviewModal } from '../common/InfoPreviewModal';

export const Footer: React.FC = () => {
  const navigate = useNavigate();
  const { dsmLayout } = useDemoControl();
  const [openCol, setOpenCol] = useState<string | null>(null);
  const [modalContent, setModalContent] = useState<InfoModalContent | null>(null);

  const isPureVna = dsmLayout.activePreset === 'VNA_CURRENT';

  const openInfo = (title: string, summary: string) => {
    setModalContent({
      title,
      category: 'Thông tin Vietnam Airlines (Demo)',
      summary,
      bullets: [
        'Bản mô phỏng giao diện frontend 1:1 phục vụ trình diễn phương án cải tiến UX cho phòng ban DSM.',
        'Mọi thao tác đặt vé và xác thực LotuSociety hoạt động xuyên suốt bằng dữ liệu giả lập.',
      ],
    });
  };

  return (
    <>
      <footer className="mt-16 text-[#292929]">
        {/* Phần 1: 4 cột nền #f2f7f9 viền dưới #33869d giống 1:1 VNA */}
        <div className="bg-[#f2f7f9] border-b border-[#33869d] pt-8 pb-6">
          <div className="max-w-[1340px] mx-auto px-4 sm:px-8 lg:px-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Cột 1 */}
            <div>
              <button
                type="button"
                onClick={() => setOpenCol(openCol === 'vna' ? null : 'vna')}
                className="w-full flex items-center justify-between text-left text-[18px] leading-[28px] font-semibold text-[#006885] mb-4 md:cursor-default"
              >
                <span>Vietnam Airlines</span>
                <ChevronDown className="h-4 w-4 md:hidden" />
              </button>
              <ul className={`space-y-3 text-[16px] leading-[22px] ${openCol === 'vna' ? 'block' : 'hidden md:block'}`}>
                {[
                  'Giới Thiệu Công Ty',
                  'Đội Bay',
                  'Đối Tác',
                  'Thông Tin Truyền Thông',
                  'Phát Triển Bền Vững',
                  'Quan Hệ Cổ Đông',
                  'Thông Tin Đấu Thầu',
                  'Việc Làm Với Vietnam Airlines',
                  'Hợp Tác Với Vietnam Airlines',
                ].map((lbl) => (
                  <li key={lbl}>
                    <button
                      type="button"
                      onClick={() => openInfo(lbl, `Trang thông tin "${lbl}" trong bản mô phỏng Vietnam Airlines.`)}
                      className="hover:text-[#006885] text-left transition"
                    >
                      {lbl}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Cột 2 */}
            <div>
              <button
                type="button"
                onClick={() => setOpenCol(openCol === 'support' ? null : 'support')}
                className="w-full flex items-center justify-between text-left text-[18px] leading-[28px] font-semibold text-[#006885] mb-4 md:cursor-default"
              >
                <span>Hỗ Trợ</span>
                <ChevronDown className="h-4 w-4 md:hidden" />
              </button>
              <ul className={`space-y-3 text-[16px] leading-[22px] ${openCol === 'support' ? 'block' : 'hidden md:block'}`}>
                {!isPureVna && (
                  <>
                    <li>
                      <button
                        type="button"
                        onClick={() => navigate(ROUTES.LOTUSOCIETY_HUB)}
                        className="hover:text-[#006885] text-left font-semibold text-[#005066] transition"
                      >
                        Ưu đãi LotuSociety (Student / Youth / Sociates)
                      </button>
                    </li>
                    <li>
                      <button
                        type="button"
                        onClick={() => navigate(ROUTES.SENIOR_OFFER)}
                        className="hover:text-[#006885] text-left font-semibold text-[#005066] transition"
                      >
                        Chính sách Người cao tuổi (60+)
                      </button>
                    </li>
                    <li>
                      <button
                        type="button"
                        onClick={() => navigate(ROUTES.MANAGE_BOOKING)}
                        className="hover:text-[#006885] text-left transition"
                      >
                        Quản lý đặt chỗ &amp; Đổi vé
                      </button>
                    </li>
                  </>
                )}
                {[
                  'Góp Ý Dịch Vụ',
                  'Trung tâm trợ giúp',
                  'Các câu hỏi thường gặp - FAQ',
                  'Liên hệ với chi nhánh của VNA',
                  'Chính Sách Bảo Vệ Hành Khách',
                  'Trợ Lý Ảo Của Vietnam Airlines',
                  'Ứng Dụng Di Động',
                ].map((lbl) => (
                  <li key={lbl}>
                    <button
                      type="button"
                      onClick={() => openInfo(lbl, `Nội dung hỗ trợ khách hàng: ${lbl}.`)}
                      className="hover:text-[#006885] text-left transition"
                    >
                      {lbl}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Cột 3 */}
            <div className="space-y-7">
              <div>
                <button
                  type="button"
                  onClick={() => setOpenCol(openCol === 'legal' ? null : 'legal')}
                  className="w-full flex items-center justify-between text-left text-[18px] leading-[28px] font-semibold text-[#006885] mb-4 md:cursor-default"
                >
                  <span>Pháp Lý</span>
                  <ChevronDown className="h-4 w-4 md:hidden" />
                </button>
                <ul className={`space-y-3 text-[16px] leading-[22px] ${openCol === 'legal' ? 'block' : 'hidden md:block'}`}>
                  {[
                    'Các Điều Kiện & Điều Khoản',
                    'Điều Lệ Vận Chuyển',
                    'Điều Kiện Sử Dụng Cookies',
                    'Bảo Mật Thông Tin',
                    'Quy Chế Hoạt Động Sàn TMĐT',
                  ].map((lbl) => (
                    <li key={lbl}>
                      <button
                        type="button"
                        onClick={() => openInfo(lbl, `Tài liệu pháp lý mô phỏng: ${lbl}.`)}
                        className="hover:text-[#006885] text-left transition"
                      >
                        {lbl}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <div className="text-[18px] leading-[28px] font-semibold text-[#006885] mb-4">
                  Đại lý &amp; Đối tác
                </div>
                <button
                  type="button"
                  onClick={() => openInfo('Chính sách Đặt chỗ & Xuất vé', 'Quy định đặt chỗ và xuất vé đối tác.')}
                  className="text-[16px] leading-[22px] hover:text-[#006885] text-left transition"
                >
                  Chính sách Đặt chỗ &amp; Xuất vé
                </button>
              </div>
            </div>

            {/* Cột 4 */}
            <div className="space-y-7">
              <div>
                <div className="text-[18px] leading-[28px] font-semibold text-[#006885] mb-4">
                  Thông Tin Hữu Ích
                </div>
                <ul className="space-y-3 text-[16px] leading-[22px]">
                  {[
                    { label: 'Hợp Tác Với Chương Trình Lotusmiles', ext: false },
                    { label: 'Tạp Chí Heritage', ext: true },
                    { label: 'Cẩm Nang Du Lịch', ext: false },
                    { label: 'Quảng Cáo Với Vietnam Airlines', ext: false },
                  ].map((item) => (
                    <li key={item.label}>
                      <button
                        type="button"
                        onClick={() => openInfo(item.label, `Thông tin hữu ích: ${item.label}.`)}
                        className="hover:text-[#006885] text-left inline-flex items-center gap-1.5 transition"
                      >
                        <span>{item.label}</span>
                        {item.ext && <ExternalLink className="h-3.5 w-3.5 text-[#525252]" />}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <div className="text-[18px] leading-[28px] font-semibold text-[#006885] mb-4">
                  Vận Tải Hàng Hóa
                </div>
                <button
                  type="button"
                  onClick={() => openInfo('Trang Web Hàng Hoá', 'Dịch vụ vận chuyển hàng hóa Vietnam Airlines Cargo.')}
                  className="text-[16px] leading-[22px] hover:text-[#006885] text-left transition"
                >
                  Trang Web Hàng Hoá
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Phần 2: Giải thưởng (bg-[#f2f7f9], border-b border-[#33869d], 3 logo giải thưởng chuẩn VNA) */}
        <div className="bg-[#f2f7f9] border-b border-[#33869d] py-6">
          <div className="max-w-[1340px] mx-auto px-4 sm:px-8 lg:px-12 flex flex-wrap items-center justify-between gap-4">
            <div className="text-[20px] leading-[28px] font-semibold text-[#014650]">
              Giải thưởng của Vietnam Airlines
            </div>
            <div className="flex flex-wrap items-center gap-6">
              <img
                src={VNA_ASSETS.AWARD_WTA}
                alt="World Travel Awards"
                referrerPolicy="no-referrer"
                className="h-[70px] w-auto object-contain"
              />
              <img
                src={VNA_ASSETS.AWARD_CAPA}
                alt="CAPA Awards"
                referrerPolicy="no-referrer"
                className="h-[80px] w-auto object-contain"
              />
              <img
                src={VNA_ASSETS.AWARD_SKYTRAX}
                alt="4 Star Airline Skytrax"
                referrerPolicy="no-referrer"
                className="h-[76px] w-auto object-contain"
              />
            </div>
          </div>
        </div>

        {/* Phần 3: Chân trang trắng 1:1 */}
        <div className="bg-white py-7">
          <div className="max-w-[1340px] mx-auto px-4 sm:px-8 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start text-[12px] text-[#555555]">
            <div className="lg:col-span-4 space-y-4">
              <img
                src={VNA_ASSETS.FOOTER_GROUP_LOGOS}
                alt="Vietnam Airlines, Pacific Airlines, VASCO"
                referrerPolicy="no-referrer"
                className="h-[33px] w-auto object-contain"
              />
              <div className="flex items-center gap-2.5">
                {[
                  VNA_ASSETS.SOCIAL_YOUTUBE,
                  VNA_ASSETS.SOCIAL_INSTAGRAM,
                  VNA_ASSETS.SOCIAL_FACEBOOK,
                  VNA_ASSETS.SOCIAL_TIKTOK,
                  VNA_ASSETS.SOCIAL_ZALO,
                  VNA_ASSETS.SOCIAL_X,
                ].map((icon, idx) => (
                  <img
                    key={idx}
                    src={icon}
                    alt="Social"
                    referrerPolicy="no-referrer"
                    className="h-8 w-8 object-contain"
                  />
                ))}
              </div>
              <img
                src={VNA_ASSETS.FOOTER_SKYTEAM}
                alt="SkyTeam"
                referrerPolicy="no-referrer"
                className="h-[56px] w-auto object-contain"
              />
              <div className="flex flex-wrap gap-6 text-[16px] leading-[22px] text-[#006885] pt-1">
                <button type="button" onClick={() => navigate(ROUTES.HOME)} className="hover:underline">
                  Sơ đồ trang
                </button>
                <button type="button" onClick={() => navigate(ROUTES.MANAGE_BOOKING)} className="hover:underline">
                  Liên hệ mua vé
                </button>
                <button
                  type="button"
                  onClick={() => openInfo('Cài đặt cookies', 'LocalStorage Demo phục vụ lưu trạng thái thử nghiệm.')}
                  className="hover:underline"
                >
                  Cài đặt cookies
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-2 leading-relaxed">
              <div className="font-semibold text-[#292929]">© 2025 Vietnam Airlines JSC</div>
              <div>Tổng công ty Hàng không Việt Nam - CTCP. Số 200 Nguyễn Sơn, Phường Bồ Đề, Hà Nội.</div>
              <div>Điện thoại: (+84-24) 38272289. Fax: (+84-24) 38722375</div>
              <div>
                Giấy chứng nhận đăng ký doanh nghiệp, mã số doanh nghiệp 0100107518, đăng ký lần đầu ngày 30/6/2010.
              </div>
              <div className="flex items-center gap-4 pt-2">
                <img src={VNA_ASSETS.FOOTER_BCT_1} alt="BCT" referrerPolicy="no-referrer" className="h-[30px] w-auto" />
                <img src={VNA_ASSETS.FOOTER_BCT_2} alt="BCT" referrerPolicy="no-referrer" className="h-[30px] w-auto" />
                <img src={VNA_ASSETS.FOOTER_PCI} alt="PCI DSS" referrerPolicy="no-referrer" className="h-[30px] w-auto" />
              </div>
              <div className="text-[11px] text-[#006885] font-semibold pt-1">
                [DEMO / UNOFFICIAL PROTOTYPE — Giao diện mô phỏng phục vụ trình diễn UX nội bộ DSM]
              </div>
            </div>

            <div className="lg:col-span-3 flex lg:justify-end">
              <img
                src={VNA_ASSETS.FOOTER_APP_DOWNLOAD}
                alt="Tải ứng dụng Vietnam Airlines"
                referrerPolicy="no-referrer"
                className="h-[73px] w-auto object-contain"
              />
            </div>
          </div>
        </div>
      </footer>

      <InfoPreviewModal content={modalContent} onClose={() => setModalContent(null)} />
    </>
  );
};
