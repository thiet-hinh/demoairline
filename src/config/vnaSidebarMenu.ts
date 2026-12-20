import { ROUTES } from '../constants/routes';
import { InfoModalContent } from '../components/common/InfoPreviewModal';
import { SidebarPlacementMode } from '../types';
import { VNA_ASSETS } from './dsmLayoutConfig';

export interface SidebarSubItem {
  id: string;
  label: string;
  to?: string;
  badge?: string;
  info?: InfoModalContent;
  actionTo?: string;
}

export interface SidebarSubGroup {
  groupTitle: string;
  items: SidebarSubItem[];
}

export interface SidebarNavItem {
  key: string;
  label: string;
  iconUrl: string;
  badge?: string;
  directTo?: string;
  directInfo?: InfoModalContent;
  groups?: SidebarSubGroup[];
}

const infoItem = (
  id: string,
  label: string,
  category: string,
  summary: string,
  bullets: string[],
  actionTo?: string
): SidebarSubItem => ({
  id,
  label,
  actionTo,
  info: {
    title: label,
    category,
    summary,
    bullets,
    actionLabel: actionTo ? 'Chuyển đến trang liên quan' : undefined,
  },
});

export const VNA_SIDEBAR_MENU_TREE: SidebarNavItem[] = [
  {
    key: 'explore',
    label: 'Khám Phá',
    iconUrl: VNA_ASSETS.ICON_KHAM_PHA,
    groups: [
      {
        groupTitle: 'Ưu đãi',
        items: [
          { id: 'monthly-offers', label: 'Ưu đãi tháng', to: ROUTES.BOOKING_AVAILABILITY },
          { id: 'lotusociety', label: 'Ưu đãi LotuSociety', to: ROUTES.LOTUSOCIETY_HUB, badge: 'SPDD' },
          { id: 'senior-offer', label: 'Ưu đãi cho người cao tuổi', to: ROUTES.SENIOR_OFFER },
          infoItem(
            'pwd-offer',
            'Ưu đãi cho người khuyết tật',
            'Ưu đãi',
            'Chính sách giá vé ưu đãi và hỗ trợ đặc biệt cho hành khách cần trợ giúp di chuyển.',
            ['Giảm giá vé nội địa cho hành khách đủ điều kiện theo quy định hiện hành.', 'Hỗ trợ xe lăn và thủ tục ưu tiên tại sân bay.'],
            ROUTES.BOOKING_AVAILABILITY
          ),
          { id: 'han-sgn', label: 'Vé máy bay từ Hà Nội đi Tp.Hồ Chí Minh', to: ROUTES.BOOKING_AVAILABILITY },
          { id: 'sgn-han', label: 'Vé máy bay từ Tp.Hồ Chí Minh đi Hà Nội', to: ROUTES.BOOKING_AVAILABILITY },
          { id: 'sgn-dad', label: 'Vé máy bay từ Tp.Hồ Chí Minh đi Đà Nẵng', to: ROUTES.BOOKING_AVAILABILITY },
          { id: 'dad-sgn', label: 'Vé máy bay từ Đà Nẵng đi TP.Hồ Chí Minh', to: ROUTES.BOOKING_AVAILABILITY },
        ],
      },
      {
        groupTitle: 'Lịch bay & Mạng đường bay',
        items: [{ id: 'routemap', label: 'Mạng đường bay', to: ROUTES.BOOKING_AVAILABILITY }],
      },
      {
        groupTitle: 'Khám phá thế giới',
        items: [
          infoItem(
            'destinations',
            'Thông tin điểm đến',
            'Khám phá thế giới',
            'Kết nối 22 điểm đến nội địa và hơn 30 điểm đến quốc tế tại Châu Á, Châu Âu và Úc.',
            [
              'Nội địa nổi bật: Hà Nội (HAN), TP.HCM (SGN), Đà Nẵng (DAD), Phú Quốc (PQC), Nha Trang (CXR).',
              'Quốc tế trọng điểm: Tokyo (NRT), Seoul (ICN), Singapore (SIN), Sydney (SYD).',
            ],
            ROUTES.BOOKING_AVAILABILITY
          ),
          infoItem(
            'travel-guide',
            'Cẩm nang du lịch',
            'Khám phá thế giới',
            'Gợi ý điểm đến, thời tiết theo mùa và thủ tục xuất nhập cảnh cho hành khách.',
            ['Cập nhật quy định hành lý, visa và kinh nghiệm du lịch tại các điểm đến Vietnam Airlines khai thác.'],
            ROUTES.BOOKING_AVAILABILITY
          ),
        ],
      },
    ],
  },
  {
    key: 'buy',
    label: 'Mua vé',
    iconUrl: VNA_ASSETS.ICON_MUA_VE,
    groups: [
      {
        groupTitle: 'Hướng dẫn mua vé & thanh toán',
        items: [
          infoItem(
            'how-to-buy',
            'Hướng dẫn đặt vé máy bay online',
            'Hướng dẫn mua vé',
            'Quy trình 4 bước đặt vé trực tuyến đơn giản trên website và ứng dụng Vietnam Airlines.',
            ['Tìm chuyến bay -> Chọn hạng giá vé -> Nhập thông tin hành khách & dịch vụ bổ trợ -> Thanh toán & nhận mã đặt chỗ (PNR).'],
            ROUTES.BOOKING_AVAILABILITY
          ),
          infoItem(
            'how-to-pay',
            'Các hình thức thanh toán',
            'Hướng dẫn mua vé',
            'Hỗ trợ thẻ quốc tế, thẻ nội địa NAPAS, QR ngân hàng và ví điện tử.',
            ['Bản demo DSM mô phỏng thanh toán thẻ giả lập và chuyển khoản VietQR giả lập không phát sinh giao dịch thật.'],
            ROUTES.BOOKING_AVAILABILITY
          ),
          infoItem(
            'vat-invoice',
            'Xuất hóa đơn VAT điện tử',
            'Hướng dẫn mua vé',
            'Khách hàng có thể yêu cầu xuất hóa đơn GTGT điện tử ngay trong bước thông tin liên hệ.',
            ['Tùy chọn bật yêu cầu hóa đơn VAT được tích hợp trực tiếp ở màn hình Nhập thông tin hành khách.'],
            ROUTES.BOOKING_AVAILABILITY
          ),
        ],
      },
      {
        groupTitle: 'Mua vé & Quản lý đặt chỗ',
        items: [
          { id: 'book-tickets', label: 'Mua vé', to: ROUTES.BOOK_TICKETS },
          { id: 'manage-booking', label: 'Quản lý đặt chỗ', to: ROUTES.MANAGE_BOOKING },
          { id: 'online-checkin', label: 'Làm thủ tục', to: ROUTES.MANAGE_BOOKING },
          { id: 'voluntary-refund', label: 'Tự nguyện hoàn & đổi vé', to: ROUTES.MANAGE_BOOKING },
          { id: 'involuntary-rebook', label: 'Tự đổi chuyến bay', to: ROUTES.MANAGE_BOOKING },
        ],
      },
      {
        groupTitle: 'Điều kiện giá',
        items: [
          infoItem(
            'fare-conditions',
            'Điều kiện giá vé',
            'Điều kiện giá',
            'Cấu trúc Branded Fares chuẩn của Vietnam Airlines.',
            [
              'Phổ thông Siêu tiết kiệm (P): Giá thấp nhất, không hoàn/đổi, 10kg xách tay.',
              'Phổ thông Tiết kiệm (Q/E) & Tiêu chuẩn (S): Có sẵn 01 kiện 23kg ký gửi. Áp dụng LotuSociety.',
              'Phổ thông Linh hoạt (M) & Thương gia (C): Miễn phí đổi vé & ưu tiên SkyPriority.',
            ],
            ROUTES.BOOKING_AVAILABILITY
          ),
          infoItem(
            'taxes-surcharges',
            'Thuế, phí, lệ phí và & phụ thu',
            'Điều kiện giá',
            'Hiển thị minh bạch giá cơ bản, thuế VAT, phí sân bay, soi chiếu an ninh và phụ thu quản trị.',
            ['Chi tiết bảng kê thuế/phí được hiển thị đầy đủ tại khung tóm tắt giá vé khi đặt chỗ.'],
            ROUTES.BOOKING_AVAILABILITY
          ),
        ],
      },
    ],
  },
  {
    key: 'ancillary',
    label: 'Dịch vụ bổ trợ',
    iconUrl: VNA_ASSETS.ICON_DICH_VU,
    groups: [
      {
        groupTitle: 'Dịch vụ bổ trợ',
        items: [
          infoItem(
            'prepaid-baggage',
            'Mua thêm hành lý ký gửi',
            'Dịch vụ bổ trợ',
            'Mua trước hành lý ký gửi gói +10kg hoặc +01 kiện 23kg ngay trong bước đặt vé.',
            ['Hội viên LotuStudents (15–31 tuổi) được tặng +01 kiện 23kg (0 ₫) tự động theo chính sách.'],
            ROUTES.BOOKING_AVAILABILITY
          ),
          infoItem(
            'advance-seat',
            'Chọn trước chỗ ngồi',
            'Dịch vụ bổ trợ',
            'Chủ động chọn vị trí ghế cửa sổ, lối đi hoặc hàng ghế rộng chân trước chuyến bay.',
            ['Sơ đồ ghế tương tác khả dụng ngay ở bước Dịch vụ bổ trợ khi đặt vé.'],
            ROUTES.BOOKING_AVAILABILITY
          ),
          infoItem(
            'upgrade-vna',
            'Nâng hạng',
            'Dịch vụ bổ trợ',
            'Nâng hạng dịch vụ từ Phổ thông lên Phổ thông Đặc biệt hoặc Thương gia.',
            ['Hỗ trợ nâng hạng bằng tiền hoặc dặm Bông Sen Vàng tùy tình trạng chỗ.'],
            ROUTES.BOOKING_AVAILABILITY
          ),
          infoItem(
            'sky-sofa',
            'Sky Sofa',
            'Dịch vụ bổ trợ',
            'Gói 2 ghế trống liền kề giúp hành khách hạng Phổ thông có thêm không gian nghỉ ngơi.',
            ['Áp dụng trên một số chuyến bay đường dài Boeing 787 / Airbus A350.'],
            ROUTES.BOOKING_AVAILABILITY
          ),
          infoItem(
            'all-ancillary',
            'Tất cả các dịch vụ bổ trợ',
            'Dịch vụ bổ trợ',
            'Bao gồm hành lý trả trước, chọn ghế ngồi, nâng hạng, Sky Sofa, TripCARE và eSIM.',
            ['Các dịch vụ được tích hợp trọn vẹn trong dải icon dưới khung tìm chuyến bay và bước thanh toán.'],
            ROUTES.BOOKING_AVAILABILITY
          ),
        ],
      },
    ],
  },
  {
    key: 'journey',
    label: 'Hành trình',
    iconUrl: VNA_ASSETS.ICON_HANH_TRINH,
    groups: [
      {
        groupTitle: 'Hành lý',
        items: [
          { id: 'baggage-calculator', label: 'Tra cứu thông tin hành lý', to: '/lotusociety/lotustudents' },
          infoItem(
            'hand-baggage',
            'Hành lý xách tay',
            'Hành lý',
            'Tiêu chuẩn hành lý xách tay cho Phổ thông (12kg) và Phổ thông Đặc biệt / Thương gia (18kg).',
            ['01 kiện xách tay và 01 phụ kiện nhỏ theo quy chuẩn kích thước Vietnam Airlines.']
          ),
          { id: 'checked-baggage', label: 'Hành lý ký gửi miễn cước', to: '/lotusociety/lotustudents' },
          infoItem('excess-baggage-info', 'Mua thêm hành lý ký gửi', 'Hành lý', 'Tiết kiệm chi phí khi mua trước hành lý ký gửi trực tuyến.', ['Khả dụng trong quy trình đặt vé mô phỏng.'], ROUTES.BOOKING_AVAILABILITY),
          infoItem('special-baggage', 'Hành lý đặc biệt', 'Hành lý', 'Quy định vận chuyển dụng cụ thể thao, nhạc cụ và thiết bị cồng kềnh.', ['Vui lòng đăng ký trước ít nhất 24 giờ so với giờ khởi hành.']),
          infoItem('restricted-baggage', 'Hành lý hạn chế vận chuyển', 'Hành lý', 'Danh mục vật phẩm bị hạn chế hoặc cấm mang theo hành lý xách tay và ký gửi.', ['Pin lithium dự phòng phải để trong hành lý xách tay.']),
          infoItem('baggage-supports', 'Gặp vấn đề với hành lý', 'Hành lý', 'Hướng dẫn khai báo và hỗ trợ hành lý thất lạc hoặc hư hỏng tại sân bay đến.', ['Liên hệ quầy Tìm kiếm Hành lý thất lạc tại khu vực đến.']),
        ],
      },
      {
        groupTitle: 'Làm thủ tục',
        items: [
          { id: 'checkin-online', label: 'Làm thủ tục trực tuyến', to: ROUTES.MANAGE_BOOKING },
          infoItem('checkin-kiosk', 'Làm thủ tục tại kiosk', 'Làm thủ tục', 'Tự làm thủ tục và in thẻ lên tàu bay tại hệ thống kiosk sân bay Nội Bài, Tân Sơn Nhất, Đà Nẵng.', ['Mở từ 24 giờ đến 60 phút trước giờ khởi hành.']),
          { id: 'checkin-airport', label: 'Làm thủ tục tại sân bay', to: ROUTES.SENIOR_OFFER },
        ],
      },
      {
        groupTitle: 'Thông tin sân bay',
        items: [
          infoItem('lotus-lounge', 'Phòng khách Thương gia', 'Thông tin sân bay', 'Hệ thống Phòng khách Bông Sen tại các cảng hàng không trong nước và quốc tế.', ['Dành cho hành khách Thương gia và hội viên Bông Sen Vàng hạng Bạch Kim / Vàng.']),
          infoItem('sky-priority', 'Dịch vụ ưu tiên tại sân bay SkyPriority', 'Thông tin sân bay', 'Luồng ưu tiên từ quầy làm thủ tục, soi chiếu an ninh đến cửa ra máy bay.', ['Hiển thị nhận diện SkyPriority trên thẻ lên tàu bay.']),
          infoItem('airport-guides', 'Thông tin sân bay', 'Thông tin sân bay', 'Thông tin nhà ga, phương tiện di chuyển và tiện ích sân bay.', ['Hỗ trợ tra cứu nhà ga T1/T2 Nội Bài và Tân Sơn Nhất.']),
          infoItem('transit-info', 'Dịch vụ nối chuyến', 'Thông tin sân bay', 'Hướng dẫn nối chuyến nội địa - quốc tế nhanh chóng và thuận tiện.', ['Kiểm tra thời gian nối chuyến tối thiểu theo từng sân bay.']),
          infoItem('airport-map', 'Bản đồ sân bay', 'Thông tin sân bay', 'Bản đồ định vị nhà ga, quầy thủ tục và cửa khởi hành.', ['Hỗ trợ định hướng nhanh tại sân bay trọng điểm.']),
        ],
      },
      {
        groupTitle: 'Dịch vụ đặc biệt',
        items: [
          infoItem('pet', 'Vận chuyển thú cưng', 'Dịch vụ đặc biệt', 'Dịch vụ mang thú cưng lên khoang khách hoặc theo đường hành lý ký gửi.', ['Cần chuẩn bị lồng vận chuyển đạt chuẩn và giấy kiểm dịch thú y.']),
          infoItem('special-meals', 'Suất ăn đặc biệt', 'Dịch vụ đặc biệt', 'Đặt trước suất ăn chay, ăn kiêng, suất ăn trẻ em hoàn toàn miễn phí.', ['Đăng ký trước 24 giờ trước chuyến bay.']),
          infoItem('infants-children', 'Dịch vụ cho trẻ em', 'Dịch vụ đặc biệt', 'Hỗ trợ nôi trẻ em, suất ăn em bé và xe đẩy tại sân bay.', ['Áp dụng giảm giá vé theo độ tuổi Trẻ em (2–12) và Em bé (<2).']),
          infoItem('unaccompanied-child', 'Trẻ em đi một mình', 'Dịch vụ đặc biệt', 'Dịch vụ tiếp viên đi cùng chăm sóc hành khách nhỏ tuổi đi một mình.', ['Phụ huynh cần đăng ký và xác nhận thông tin người đón tại đầu đến.']),
          infoItem('infant-with-seat', 'Trẻ em dưới 02 tuổi ngồi ghế riêng', 'Dịch vụ đặc biệt', 'Tùy chọn mua ghế riêng an toàn cho trẻ dưới 2 tuổi trên chuyến bay.', ['Có thể sử dụng ghế an toàn hàng không đạt chuẩn.']),
          infoItem('disabilities', 'Hành khách hạn chế khả năng di chuyển', 'Dịch vụ đặc biệt', 'Cung cấp dịch vụ xe lăn miễn phí từ khu vực sảnh đến cửa tàu bay.', ['Yêu cầu đặt dịch vụ trước ít nhất 24 giờ.']),
          infoItem('pregnant', 'Phụ nữ mang thai', 'Dịch vụ đặc biệt', 'Quy định giấy xác nhận sức khỏe theo tuần thai khi di chuyển bằng đường hàng không.', ['Thủ tục ưu tiên tại quầy làm thủ tục sân bay.']),
          infoItem('extra-seats', 'Mua thêm ghế', 'Dịch vụ đặc biệt', 'Mua thêm ghế liền kề để tăng không gian riêng tư hoặc vận chuyển hành lý giá trị cao.', ['Liên hệ phòng vé hoặc tổng đài 1900 1100.']),
          infoItem('medical-req', 'Hành khách cần xác nhận sức khỏe', 'Dịch vụ đặc biệt', 'Hướng dẫn mẫu giấy xác nhận y tế MEDIF trước chuyến bay.', ['Đội ngũ y tế hàng không hỗ trợ thẩm định trước khởi hành.']),
          infoItem('special-charges', 'Phí dịch vụ đặc biệt', 'Dịch vụ đặc biệt', 'Biểu phí áp dụng cho một số dịch vụ hỗ trợ chuyên biệt.', ['Các dịch vụ xe lăn tiêu chuẩn được cung cấp miễn phí.']),
        ],
      },
      {
        groupTitle: 'Chuẩn bị cho chuyến bay',
        items: [
          { id: 'advice-domestic', label: 'Chuyến bay nội địa Việt Nam', to: ROUTES.SENIOR_OFFER },
          infoItem('advice-to-vn', 'Chuyến bay đến Việt Nam', 'Chuẩn bị cho chuyến bay', 'Thông tin hộ chiếu, thị thực và quy định hải quan khi nhập cảnh Việt Nam.', ['Khuyến nghị kiểm tra thời hạn hộ chiếu tối thiểu 6 tháng.']),
          { id: 'advice-from-vn', label: 'Chuyến bay từ Việt Nam đi quốc tế', to: '/lotusociety/lotustudents' },
          infoItem('seamless-trip', 'Cẩm nang cho một hành trình thuận lợi', 'Chuẩn bị cho chuyến bay', 'Kiểm tra danh sách giấy tờ, hành lý và thời gian có mặt tại sân bay.', ['Có mặt trước giờ khởi hành 120 phút đối với chặng nội địa và 180 phút đối với chặng quốc tế.']),
        ],
      },
    ],
  },
  {
    key: 'experience',
    label: 'Trải nghiệm bay',
    iconUrl: VNA_ASSETS.ICON_TRAI_NGHIEM,
    groups: [
      {
        groupTitle: 'Trải nghiệm bay',
        items: [
          infoItem('business-class', 'Hạng Thương gia', 'Trải nghiệm bay', 'Ghế ngả phẳng 180°, thực đơn tinh hoa ẩm thực Việt và phòng khách Bông Sen.', ['Hưởng tối đa 02 kiện hành lý ký gửi (32kg/kiện) và ưu tiên SkyPriority.'], ROUTES.BOOKING_AVAILABILITY),
          infoItem('premium-economy', 'Hạng Phổ thông đặc biệt', 'Trải nghiệm bay', 'Không gian để chân rộng rãi hơn với độ ngả lưng thoải mái.', ['Phục vụ trên nhiều đường bay nội địa trục và quốc tế trọng điểm.'], ROUTES.BOOKING_AVAILABILITY),
          infoItem('economy-class', 'Hạng Phổ thông', 'Trải nghiệm bay', 'Trải nghiệm 4 sao Skytrax với suất ăn nóng và thái độ phục vụ tận tâm.', ['Đa dạng lựa chọn giá vé Tiết kiệm, Tiêu chuẩn và Linh hoạt.'], ROUTES.BOOKING_AVAILABILITY),
          infoItem('entertainment', 'Giải trí trên chuyến bay', 'Trải nghiệm bay', 'Hệ thống giải trí màn hình cá nhân với hàng trăm bộ phim, âm nhạc và trò chơi.', ['Hỗ trợ kết nối giải trí không dây trên dòng tàu bay A321neo.']),
          infoItem('wifi-onboard', 'Kết nối internet trên chuyến bay', 'Trải nghiệm bay', 'Dịch vụ Wi-Fi trên không giúp duy trì công việc và liên lạc suốt hành trình.', ['Áp dụng trên các tàu bay thân rộng thế hệ mới được trang bị bộ phát sóng vệ tinh.']),
        ],
      },
    ],
  },
  {
    key: 'lotusmiles',
    label: 'Lotusmiles',
    iconUrl: VNA_ASSETS.ICON_LOTUSMILES,
    groups: [
      {
        groupTitle: 'Lotusmiles',
        items: [
          infoItem('lm-intro', 'Giới thiệu chương trình', 'Lotusmiles', 'Chương trình Bông Sen Vàng (Lotusmiles) với nhiều ưu đãi dặm thưởng và hạng thẻ.', ['Đăng ký miễn phí và nhận ngay 1.000 dặm thưởng chào mừng trên bản Demo.'], ROUTES.REGISTER),
          infoItem('lm-tiers', 'Quyền lợi và tiêu chí xét hạng', 'Lotusmiles', 'Các hạng thẻ Bạc, Titan, Vàng, Bạch Kim và Triệu dặm cùng quyền lợi tương ứng.', ['Dặm xét hạng được tích lũy qua từng chuyến bay Vietnam Airlines & SkyTeam.'], ROUTES.ACCOUNT_OVERVIEW),
          { id: 'lm-account', label: 'Đăng ký và quản lý tài khoản', to: ROUTES.ACCOUNT_OVERVIEW },
          infoItem('lm-family', 'Tài khoản gia đình', 'Lotusmiles', 'Gộp dặm thưởng từ các thành viên gia đình để đổi thưởng nhanh hơn.', ['Áp dụng cho chủ tài khoản chính và người thân hợp lệ.']),
          { id: 'lm-promo', label: 'Tin tức khuyến mại', to: ROUTES.LOTUSOCIETY_HUB },
        ],
      },
      {
        groupTitle: 'Tích lũy dặm',
        items: [
          infoItem('earn-flight', 'Trên các chuyến bay', 'Tích lũy dặm', 'Tích dặm thưởng và dặm xét hạng trên chuyến bay do Vietnam Airlines & đối tác khai thác.', ['Nhập số thẻ Lotusmiles khi đặt vé để hệ thống tự động cộng dặm.'], ROUTES.BOOKING_AVAILABILITY),
          infoItem('earn-banking', 'Chi tiêu thẻ ngân hàng', 'Tích lũy dặm', 'Quy đổi điểm chi tiêu thẻ đồng thương hiệu thành dặm Bông Sen Vàng.', ['Liên kết nhiều ngân hàng đối tác lớn tại Việt Nam.']),
          infoItem('earn-partners', 'Trên các đối tác khác', 'Tích lũy dặm', 'Tích dặm khi sử dụng dịch vụ khách sạn, thuê xe và viễn thông.', ['Danh mục đối tác phong phú trên toàn cầu.']),
          infoItem('claim-miles', 'Yêu cầu cộng dặm', 'Tích lũy dặm', 'Bổ sung dặm thưởng còn thiếu cho chuyến bay đã thực hiện trong vòng 6 tháng.', ['Kiểm tra mã vé và số thẻ tại mục Tài khoản của tôi.'], ROUTES.ACCOUNT_OVERVIEW),
          infoItem('earn-spend-box', 'Tiêu và Tích', 'Tích lũy dặm', 'Nền tảng đổi quà và tích dặm linh hoạt cùng đối tác bán lẻ.', ['Truy cập nhanh ưu đãi thành viên trong tài khoản Lotusmiles.']),
        ],
      },
      {
        groupTitle: 'Sử dụng dặm',
        items: [
          { id: 'cash-and-miles', label: 'Mua vé bằng tiền và dặm', to: ROUTES.BOOK_TICKETS },
          infoItem('ticket-awards', 'Đổi dặm lấy vé thưởng', 'Sử dụng dặm', 'Sử dụng dặm tích lũy để đổi vé máy bay miễn cước giá vé.', ['Áp dụng cho bản thân và người thân trong danh sách nhận thưởng.']),
          infoItem('baggage-awards', 'Đổi dặm lấy thưởng hành lý', 'Sử dụng dặm', 'Quy đổi dặm Bông Sen Vàng lấy gói hành lý ký gửi trả trước.', ['Tiện lợi ngay trên nền tảng trực tuyến.']),
          infoItem('upgrade-awards', 'Đổi dặm nâng hạng vé', 'Sử dụng dặm', 'Nâng hạng Thương gia từ hạng Phổ thông Linh hoạt bằng dặm thưởng.', ['Trải nghiệm dịch vụ cao cấp với chi phí tối ưu.']),
          infoItem('other-redemption', 'Sử dụng dặm khác', 'Sử dụng dặm', 'Đổi dặm lấy voucher phòng khách Bông Sen và quà tặng đối tác.', ['Khám phá nhiều lựa chọn phong phú trong tài khoản hội viên.']),
          infoItem('donate-miles', 'Quyên góp dặm', 'Sử dụng dặm', 'Góp dặm bay yêu thương đồng hành cùng các quỹ thiện nguyện cộng đồng.', ['Chương trình trách nhiệm xã hội thường niên của Vietnam Airlines.']),
        ],
      },
      {
        groupTitle: 'Mua & chuyển nhượng dặm',
        items: [
          infoItem('buy-card', 'Mua thẻ Bông Sen Vàng', 'Mua & chuyển nhượng dặm', 'Sở hữu nhanh quyền lợi hạng thẻ Bạc/Titan/Vàng.', ['Hưởng đặc quyền ngay lập tức trên các chuyến bay tiếp theo.']),
          infoItem('renew-card', 'Gia hạn & Nâng hạng thẻ', 'Mua & chuyển nhượng dặm', 'Duy trì hoặc thăng hạng thẻ hội viên khi còn thiếu một lượng dặm xét hạng nhỏ.', ['Giải pháp giữ hạng thẻ tiện lợi trước kỳ xét hạng.']),
          infoItem('buy-miles', 'Mua dặm thưởng', 'Mua & chuyển nhượng dặm', 'Mua bổ sung dặm thưởng để đủ điều kiện đổi vé thưởng.', ['Cộng dặm ngay sau khi giao dịch hoàn tất.']),
          infoItem('transfer-miles', 'Chuyển nhượng dặm thưởng', 'Mua & chuyển nhượng dặm', 'Chuyển dặm thưởng sang tài khoản hội viên Bông Sen Vàng khác.', ['Hỗ trợ gia đình và bạn bè hoàn thành kế hoạch bay.']),
          infoItem('extend-miles', 'Gia hạn dặm thưởng', 'Mua & chuyển nhượng dặm', 'Gia hạn thời gian sử dụng cho số dặm sắp hết hạn.', ['Giữ trọn giá trị dặm thưởng đã tích lũy.']),
          infoItem('restore-miles', 'Khôi phục dặm thưởng', 'Mua & chuyển nhượng dặm', 'Khôi phục số dặm đã hết hiệu lực trong thời hạn quy định.', ['Thao tác đơn giản theo số thẻ hội viên.']),
        ],
      },
      {
        groupTitle: 'Sản phẩm Lotusmiles',
        items: [
          infoItem('vanity-card', 'Số thẻ đẹp Lotusmiles', 'Sản phẩm Lotusmiles', 'Chọn số thẻ Bông Sen Vàng theo ngày sinh hoặc dãy số phong thủy yêu thích.', ['Tạo dấu ấn cá nhân cho thẻ hội viên của bạn.']),
          infoItem('lotusmall', 'LotusMall', 'Sản phẩm Lotusmiles', 'Sàn thương mại điện tử đổi quà và mua sắm ưu đãi dành riêng cho hội viên.', ['Hàng trăm sản phẩm du lịch, công nghệ và lifestyle.']),
          { id: 'lm-partnership', label: 'Hợp tác với Lotusmiles', to: '/lotusociety/lotusociates' },
          infoItem('status-gift', 'Quà tặng thẻ Lotusmiles', 'Sản phẩm Lotusmiles', 'Tặng hạng thẻ ưu đãi cho đối tác hoặc người thân.', ['Khẳng định đẳng cấp cùng đặc quyền SkyPriority.']),
          infoItem('status-pass', 'Trải nghiệm thẻ cao cấp Lotusmiles', 'Sản phẩm Lotusmiles', 'Gói trải nghiệm quyền lợi thẻ Vàng / Bạch Kim ngắn hạn.', ['Phù hợp cho những chuyến công tác hoặc nghỉ dưỡng quan trọng.']),
          infoItem('boost-miles', 'Nhân dặm xét hạng Lotusmiles', 'Sản phẩm Lotusmiles', 'Nhân đôi hoặc nhân ba dặm xét hạng cho các chuyến bay đã hoàn thành.', ['Đạt hạng thẻ cao hơn trong thời gian ngắn nhất.']),
        ],
      },
    ],
  },
  {
    key: 'help',
    label: 'Trợ giúp',
    iconUrl: VNA_ASSETS.ICON_TRO_GIUP,
    directInfo: {
      title: 'Trung tâm Trợ giúp Vietnam Airlines',
      category: 'Trợ giúp',
      summary: 'Hỗ trợ hành khách 24/7 về đặt chỗ, hành lý, đổi/hoàn vé và chương trình ưu đãi:',
      bullets: [
        'Tổng đài Chăm sóc khách hàng trong nước: 1900 1100',
        'Email hỗ trợ trực tuyến: onlinesupport@vietnamairlines.com',
        'Tra cứu đặt chỗ, đổi ngày hoặc làm thủ tục tại mục Quản lý đặt chỗ',
      ],
      actionLabel: 'Đi tới Quản lý đặt chỗ',
    },
  },
];

const LOTUSOCIETY_SUBGROUP: SidebarSubGroup = {
  groupTitle: 'LotuSociety',
  items: [
    {
      id: 'ls-students',
      label: 'LotuStudents',
      to: '/lotusociety/lotustudents',
    },
    {
      id: 'ls-youth',
      label: 'LotusYouth',
      to: '/lotusociety/lotusyouth',
    },
    {
      id: 'ls-sociates',
      label: 'LotuSociates',
      to: '/lotusociety/lotusociates',
    },
    {
      id: 'ls-manage',
      label: 'Đăng ký & Quản lý hồ sơ',
      to: ROUTES.ACCOUNT_LOTUSOCIETY,
    },
    {
      id: 'ls-portal',
      label: 'Cổng đặt vé LotuSociety',
      to: ROUTES.LOTUSOCIETY_PORTAL,
    },
  ],
};

export function buildSidebarMenuTree(mode: SidebarPlacementMode): SidebarNavItem[] {
  if (mode === 'HIDDEN_L3') {
    return VNA_SIDEBAR_MENU_TREE;
  }

  if (mode === 'LOTUSMILES_SUBMENU') {
    return VNA_SIDEBAR_MENU_TREE.map((item) => {
      if (item.key === 'explore' && item.groups) {
        return {
          ...item,
          groups: item.groups.map((grp) =>
            grp.groupTitle === 'Ưu đãi'
              ? {
                  ...grp,
                  items: grp.items.map((sub) =>
                    sub.id === 'lotusociety'
                      ? {
                          ...sub,
                          label: 'Ưu đãi theo nhóm khách hàng (LotuSociety)',
                          badge: undefined,
                        }
                      : sub
                  ),
                }
              : grp
          ),
        };
      }
      if (item.key === 'lotusmiles' && item.groups) {
        return {
          ...item,
          groups: [LOTUSOCIETY_SUBGROUP, ...item.groups],
        };
      }
      return item;
    });
  }

  // BELOW_LOTUSMILES: Mục cấp 1 nằm ngay dưới Lotusmiles (trên Trợ giúp) để đối chiếu trực tiếp
  const result: SidebarNavItem[] = [];
  for (const item of VNA_SIDEBAR_MENU_TREE) {
    result.push(item);
    if (item.key === 'lotusmiles') {
      result.push({
        key: 'lotusociety_below_lm',
        label: 'LotuSociety',
        iconUrl: VNA_ASSETS.ICON_LOTUSMILES,
        groups: [
          LOTUSOCIETY_SUBGROUP,
          {
            groupTitle: 'Ưu đãi khác theo đối tượng',
            items: [
              { id: 'ls-senior', label: 'Người cao tuổi (Từ 60 tuổi)', to: ROUTES.SENIOR_OFFER },
              { id: 'ls-hub', label: 'Tổng quan LotuSociety', to: ROUTES.LOTUSOCIETY_HUB },
            ],
          },
        ],
      });
    }
  }
  return result;
}
