import { Promotion } from '../types';

export const PROMOTIONS: Promotion[] = [
  {
    id: 'promo_welcome',
    code: 'VNAWELCOME',
    title: 'Ưu đãi đặt vé trực tuyến giảm 5%',
    discountType: 'PERCENT',
    discountValue: 5,
    combinableWithLotuSociety: false,
    validFrom: '2026-01-01',
    validTo: '2027-12-31',
    description: 'Giảm 5% giá vé cơ bản khi đặt trực tiếp trên website. Không cộng dồn với LotuSociety / Người cao tuổi.',
  },
  {
    id: 'promo_lotus2026',
    code: 'LOTUS2026',
    title: 'Chào mùa lễ hội - Giảm 8% giá vé',
    discountType: 'PERCENT',
    discountValue: 8,
    combinableWithLotuSociety: false,
    validFrom: '2026-01-01',
    validTo: '2027-12-31',
    description: 'Áp dụng cho toàn mạng bay nội địa, hạng Phổ thông Tiêu chuẩn & Tiết kiệm.',
  },
  {
    id: 'promo_bsv2027',
    code: 'BSV2027',
    title: 'Ưu đãi Hội viên Bông Sen Vàng - Giảm 5%',
    discountType: 'PERCENT',
    discountValue: 5,
    combinableWithLotuSociety: false,
    validFrom: '2026-01-01',
    validTo: '2027-12-31',
    description: 'Chính sách 2027: áp dụng cho hội viên hạng Bạc trở lên và hạng Đăng ký đã gia nhập tối thiểu 02 tháng.',
  },
];

export const HERO_SLIDES = [
  {
    id: 'slide-1',
    badge: 'LOTUSOCIETY • ĐẶC QUYỀN HỌC SINH SINH VIÊN',
    title: 'LotuStudents — Bay xa cùng tri thức',
    subtitle:
      'Giảm đến 10% giá vé, tặng thêm 01 kiện hành lý ký gửi 23kg miễn phí & miễn phí đổi vé lần đầu cho học sinh, sinh viên 15–31 tuổi.',
    ctaLabel: 'Khám phá LotuStudents',
    ctaPath: '/lotusociety/lotustudents',
    gradient: 'from-[#003240] via-[#005c76] to-[#007c9e]',
    imageUrl:
      'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=1600&q=80',
  },
  {
    id: 'slide-2',
    badge: 'LOTUSYOUTH • THẾ HỆ TRẺ 12–25 TUỔI',
    title: 'Chinh phục chân trời mới với LotusYouth',
    subtitle:
      'Ưu đãi giảm 10% giá vé nội địa và quốc tế dành riêng cho bạn trẻ từ 12 đến 25 tuổi. Xác thực độ tuổi nhanh chóng chỉ trong 1 phút.',
    ctaLabel: 'Tìm hiểu LotusYouth',
    ctaPath: '/lotusociety/lotusyouth',
    gradient: 'from-[#004457] via-[#006885] to-[#0e7490]',
    imageUrl:
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1600&q=80',
  },
  {
    id: 'slide-3',
    badge: 'CHÍNH SÁCH ĐẶC BIỆT • NGƯỜI CAO TUỔI 60+',
    title: 'Trọn vẹn an tâm — Giảm 15% cho Khách từ 60 tuổi',
    subtitle:
      'Chọn trực tiếp loại hành khách Người cao tuổi ngay tại thanh tìm kiếm để hưởng ưu đãi 15% giá vé nội địa và dịch vụ hỗ trợ tận tâm.',
    ctaLabel: 'Xem chính sách Người cao tuổi',
    ctaPath: '/special-offers/senior',
    gradient: 'from-[#003848] via-[#005066] to-[#7c5809]',
    imageUrl:
      'https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=1600&q=80',
  },
  {
    id: 'slide-4',
    badge: 'LOTUSOCIATES • ĐỐI TÁC DOANH NGHIỆP',
    title: 'Đặc quyền bay cho Doanh nghiệp & Người thân',
    subtitle:
      'Giảm đến 10% giá vé với hạn mức 10 vé/năm, xác thực tức thì qua email công ty và đặt cùng lúc tới 9 hành khách.',
    ctaLabel: 'Đăng ký LotuSociates',
    ctaPath: '/lotusociety/lotusociates',
    gradient: 'from-[#003240] via-[#004f66] to-[#1e3a5f]',
    imageUrl:
      'https://images.unsplash.com/photo-1540339832862-474599807836?auto=format&fit=crop&w=1600&q=80',
  },
  {
    id: 'slide-5',
    badge: 'MẠNG BAY QUỐC TẾ • 4 SAO SKYTRAX',
    title: 'Sải cánh vươn cao — Kết nối Tokyo, Seoul, Sydney',
    subtitle:
      'Trải nghiệm đội bay thân rộng Boeing 787-9 & Airbus A350 với ẩm thực đậm bản sắc Việt trên từng độ cao.',
    ctaLabel: 'Đặt vé ngay',
    ctaPath: '/booking/flights',
    gradient: 'from-[#003240] via-[#005c76] to-[#134e4a]',
    imageUrl:
      'https://images.unsplash.com/photo-1464037866556-6812c9d1c72e?auto=format&fit=crop&w=1600&q=80',
  },
];

export const FLASH_NEWS = [
  {
    id: 'news-1',
    date: '2026-12-10',
    title: 'Vietnam Airlines cập nhật chính sách ưu đãi LotuStudents & LotusYouth giai đoạn 2026–2027',
  },
  {
    id: 'news-2',
    date: '2026-11-28',
    title: 'Thông báo chuyển nhà ga khai thác tại một số sân bay quốc tế từ đầu năm 2027',
  },
  {
    id: 'news-3',
    date: '2026-11-15',
    title: 'Lưu ý hành khách từ 60 tuổi làm thủ tục tại quầy sân bay khi mua vé ưu đãi nội địa',
  },
];

export const POPULAR_ROUTES = [
  {
    origin: 'HAN',
    destination: 'SGN',
    routeName: 'Hà Nội → TP. Hồ Chí Minh',
    tag: 'Đường bay vàng',
    fromPrice: 1450000,
    imageUrl:
      'https://images.unsplash.com/photo-1583417319070-4a69db38a482?auto=format&fit=crop&w=800&q=80',
  },
  {
    origin: 'SGN',
    destination: 'DAD',
    routeName: 'TP. Hồ Chí Minh → Đà Nẵng',
    tag: 'Du lịch biển',
    fromPrice: 1120000,
    imageUrl:
      'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?auto=format&fit=crop&w=800&q=80',
  },
  {
    origin: 'HAN',
    destination: 'PQC',
    routeName: 'Hà Nội → Phú Quốc',
    tag: 'Nghỉ dưỡng',
    fromPrice: 1680000,
    imageUrl:
      'https://images.unsplash.com/photo-1540202404-a2f29016b523?auto=format&fit=crop&w=800&q=80',
  },
  {
    origin: 'HAN',
    destination: 'NRT',
    routeName: 'Hà Nội → Tokyo (Narita)',
    tag: 'Du học & Khám phá',
    fromPrice: 6850000,
    imageUrl:
      'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=800&q=80',
  },
];
