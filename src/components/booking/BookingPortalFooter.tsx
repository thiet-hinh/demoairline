import React from 'react';
import { ExternalLink } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { VNA_ASSETS } from '../../config/dsmLayoutConfig';
import { ROUTES } from '../../constants/routes';
import { useDemoControl } from '../../contexts/DemoControlContext';

const FOOTER_COLUMNS = [
  {
    title: 'Vietnam Airlines',
    links: [
      { label: 'Giới Thiệu Công Ty', to: ROUTES.HOME, ext: true },
      { label: 'Đội Bay', to: ROUTES.HOME, ext: true },
      { label: 'Đối Tác', to: ROUTES.HOME, ext: true },
      { label: 'Thông Tin Truyền Thông', to: ROUTES.HOME, ext: true },
    ],
  },
  {
    title: 'Pháp Lý',
    links: [
      { label: 'Các Điều Kiện & Điều Khoản', to: ROUTES.LOTUSOCIETY_HUB, ext: true },
      { label: 'Điều Lệ Vận Chuyển', to: ROUTES.LOTUSOCIETY_HUB, ext: true },
      { label: 'Điều Kiện Sử Dụng Cookies', to: null, ext: true },
      { label: 'Bảo Mật Thông Tin', to: null, ext: true },
      { label: 'Việc Làm Với Vietnam Airlines', to: null, ext: true },
    ],
  },
  {
    title: 'Hỗ Trợ',
    links: [
      { label: 'Các câu hỏi thường gặp', to: ROUTES.LOTUSOCIETY_HUB, ext: true },
      { label: 'Trung tâm Trợ giúp', to: ROUTES.LOTUSOCIETY_HUB, ext: true },
      { label: 'Liên hệ với chi nhánh của VNA', to: null, ext: true },
      { label: 'Chính Sách Bảo Vệ Hành Khách', to: null, ext: true },
    ],
  },
  {
    title: 'Thông Tin Hữu Ích',
    links: [
      { label: 'Thông tin hành lý', to: ROUTES.LOTUSOCIETY_HUB, ext: true },
      { label: 'Lệ phí hành lý', to: null, ext: true },
      { label: 'Phí dịch vụ đặc biệt', to: null, ext: true },
    ],
  },
] as const;

export const BookingPortalFooter: React.FC = () => {
  const navigate = useNavigate();
  const { pushToast } = useDemoControl();

  const handleLinkClick = (label: string, to: string | null) => {
    if (to) {
      navigate(to);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    pushToast({
      type: 'info',
      title: label,
      description: 'Nội dung tham khảo thuộc bản mô phỏng giao diện Vietnam Airlines.',
    });
  };

  return (
    <footer className="bg-[#166987] text-white mt-auto">
      <div className="max-w-[1248px] mx-auto px-4 sm:px-8 pt-10 pb-8 border-b border-white/20 grid grid-cols-2 md:grid-cols-4 gap-8">
        {FOOTER_COLUMNS.map((col, idx) => (
          <div key={col.title} className="space-y-4">
            <h4 className="text-[#f6decc] font-bold text-[15px]">{col.title}</h4>
            <ul className="space-y-2 text-[13px] text-white/95">
              {col.links.map((item) => (
                <li key={item.label}>
                  <button
                    type="button"
                    onClick={() => handleLinkClick(item.label, item.to)}
                    className="inline-flex items-center gap-1 text-left hover:text-[#f6decc] hover:underline transition"
                  >
                    <span>{item.label}</span>
                    {item.ext && <ExternalLink className="h-3 w-3 opacity-80" />}
                  </button>
                </li>
              ))}
            </ul>

            {/* Official Left-Column Awards, Links, SkyTeam & Social Badges (1:1 Tab 34 & Tab 35) */}
            {idx === 0 && (
              <div className="pt-3 space-y-4">
                <div className="space-y-2">
                  <div className="text-[#f6decc] font-bold text-[14px]">Giải thưởng</div>
                  <div className="flex items-center gap-2.5">
                    <img
                      src={VNA_ASSETS.PORTAL_AWARD_1}
                      alt="World Travel Awards"
                      referrerPolicy="no-referrer"
                      className="h-8 w-auto object-contain"
                    />
                    <img
                      src={VNA_ASSETS.PORTAL_AWARD_2}
                      alt="CAPA"
                      referrerPolicy="no-referrer"
                      className="h-8 w-auto object-contain"
                    />
                    <img
                      src={VNA_ASSETS.PORTAL_AWARD_3}
                      alt="Skytrax"
                      referrerPolicy="no-referrer"
                      className="h-8 w-auto object-contain"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-[12px] text-white/90">
                  {['Đại lý', 'Nhận xét', 'Sơ đồ website'].map((txt, i) => (
                    <React.Fragment key={txt}>
                      {i > 0 && <span className="text-white/40">|</span>}
                      <button
                        type="button"
                        onClick={() => handleLinkClick(txt, i === 2 ? ROUTES.HOME : null)}
                        className="hover:underline"
                      >
                        {txt}
                      </button>
                    </React.Fragment>
                  ))}
                </div>

                <div>
                  <img
                    src={VNA_ASSETS.PORTAL_SKYTEAM}
                    alt="SkyTeam"
                    referrerPolicy="no-referrer"
                    className="h-7 w-auto object-contain"
                  />
                </div>

                <div className="flex items-center gap-3">
                  {[
                    { img: VNA_ASSETS.PORTAL_FB, label: 'Facebook' },
                    { img: VNA_ASSETS.PORTAL_YT, label: 'YouTube' },
                    { img: VNA_ASSETS.PORTAL_IG, label: 'Instagram' },
                  ].map((soc) => (
                    <button
                      key={soc.label}
                      type="button"
                      onClick={() => handleLinkClick(soc.label, null)}
                      aria-label={soc.label}
                      className="h-9 w-9 rounded-full border border-white/75 flex items-center justify-center hover:bg-white/10 transition"
                    >
                      <img
                        src={soc.img}
                        alt={soc.label}
                        referrerPolicy="no-referrer"
                        className="h-4 w-4 object-contain"
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="max-w-[1248px] mx-auto px-4 sm:px-8 py-5 text-center text-[12px] text-white/90 space-y-1.5">
        <p>© 2026 Vietnam Airlines JSC</p>
        <p>
          Tổng công ty Hàng không Việt Nam - CTCP. Số 200 Nguyễn Sơn, Phường Bồ Đề, Quận Long Biên, Hà Nội, Việt Nam.
        </p>
        <p>
          Điện thoại: (+84-24) 38272289. Fax: (+84-24) 38722375. Giấy chứng nhận đăng ký doanh nghiệp số 0100107518.
        </p>
        <p className="inline-block rounded-full bg-white/15 px-3 py-0.5 text-[11px] font-semibold text-[#f6decc]">
          [DEMO / UNOFFICIAL PROTOTYPE — MÔ PHỎNG PHỤC VỤ NGHIÊN CỨU UX/UI DSM — KHÔNG THU THẬP DỮ LIỆU THẬT]
        </p>
      </div>
    </footer>
  );
};
