import { LotusProgram, LotusProgramCode } from '../types';

export const LOTUS_PROGRAMS: Record<LotusProgramCode, LotusProgram> = {
  LOTUSTUDENTS: {
    code: 'LOTUSTUDENTS',
    slug: 'lotustudents',
    name: 'LotuStudents',
    tagline: 'Ưu đãi đặc quyền dành riêng cho Học sinh & Sinh viên',
    shortDescription:
      'Giảm đến 10% giá vé, tặng thêm 01 kiện hành lý ký gửi miễn phí và miễn phí đổi vé lần đầu cho học sinh, sinh viên từ 15 đến 31 tuổi.',
    minAge: 15,
    maxAge: 31,
    requiresLotusmiles: true,
    verificationMethod: 'DOCUMENT_OCR',
    acceptedDocuments: [
      { code: 'STUDENT_CARD', label: 'Thẻ học sinh / Thẻ sinh viên còn hiệu lực' },
      { code: 'E_STUDENT_CARD', label: 'Thẻ sinh viên điện tử trên ứng dụng trường' },
      { code: 'ADMISSION_LETTER', label: 'Giấy phép nhập học / Thư báo trúng tuyển' },
      { code: 'STUDENT_VISA', label: 'Visa du học (còn thời hạn)' },
      { code: 'COURSE_CONFIRMATION', label: 'Thư xác nhận đăng ký khóa học chính quy (≥ 3 tháng)' },
    ],
    discountPercent: 10,
    extraCheckedBaggagePieces: 1,
    freeFirstChange: true,
    annualTicketQuota: null,
    maxPassengersPerBooking: 1,
    validMaxMonths: 18,
    eligibleFareFamilies: ['PREMIUM_ECONOMY_CLASSIC', 'ECONOMY_CLASSIC', 'ECONOMY_LITE', 'ECONOMY_LITE_E'],
    highlights: [
      'Giảm 10% toàn bộ giá mùa và giảm thêm 10% trên giá chiến thuật (nội địa & quốc tế mở rộng TQ34/TQ6, gồm cả sinh viên quốc tế nối chuyến)',
      'Tặng thêm 01 kiện hành lý ký gửi miễn phí (23kg) & giảm đến 50% hành lý trả trước, chọn chỗ ngồi',
      'Miễn lệ phí đổi vé lần đầu (gồm đổi ngày & đổi hành trình) và miễn phí hoàn vé khi bị từ chối thị thực',
      'Tặng mã ưu đãi mua lại 20% gắn định danh số thẻ sau khi hoàn thành chuyến bay đủ điều kiện',
    ],
    faq: [
      {
        q: 'LotuStudents có áp dụng trong giai đoạn cao điểm không?',
        a: 'Theo chính sách năm 2027, giai đoạn loại trừ chỉ áp dụng cho Cao điểm Hè và Tết Nguyên đán. Trong giai đoạn cao điểm, giá khách định danh luôn bằng 100% giá web (không bao giờ cao hơn) và vẫn giữ trọn +01 kiện 23kg cùng miễn lệ phí đổi vé lần đầu.',
      },
      {
        q: 'Thời gian xét duyệt hồ sơ mất bao lâu? Có chấp nhận thẻ điện tử không?',
        a: 'Ảnh chụp rõ nét được AI OCR xử lý tự động trong khoảng 1 phút (chấp nhận cả Thẻ sinh viên điện tử của các trường đối tác; riêng công dân Việt Nam có thể dùng ảnh VNeID mức 2 để chứng minh tuổi kèm giấy tờ học tập). Hồ sơ phi chuẩn chuyển nhân viên duyệt trong tối đa 24 giờ.',
      },
      {
        q: 'Phụ huynh có thể tự đăng ký và mua vé du học cho con không?',
        a: 'Có. Phụ huynh tạo tài khoản Bông Sen Vàng bằng đúng Họ tên, Ngày sinh của học sinh/sinh viên (15–31 tuổi) và tự đăng ký trực tuyến hoàn toàn miễn phí — không qua trung gian. Miễn phí hoàn vé nếu học sinh bị từ chối thị thực (trượt visa).',
      },
      {
        q: 'Mã giảm giá mua lại 20% sau chuyến bay hoạt động thế nào?',
        a: 'Sau khi hoàn thành chặng bay đủ điều kiện do Vietnam Airlines khai thác, hệ thống tự động cấp mã giảm giá định danh 20% gắn với tài khoản hội viên đã xác thực để khuyến khích quay lại đặt vé trực tiếp.',
      },
    ],
  },
  LOTUSYOUTH: {
    code: 'LOTUSYOUTH',
    slug: 'lotusyouth',
    name: 'LotusYouth',
    tagline: 'Chắp cánh ước mơ bay xa cho Thế hệ trẻ (12–25 tuổi)',
    shortDescription:
      'Ưu đãi giảm 10% giá vé dành cho thanh thiếu niên từ 12 đến 25 tuổi, chỉ cần xác thực độ tuổi bằng CCCD, Hộ chiếu hoặc Giấy khai sinh.',
    minAge: 12,
    maxAge: 25,
    requiresLotusmiles: true,
    verificationMethod: 'DOCUMENT_OCR',
    acceptedDocuments: [
      { code: 'CITIZEN_ID', label: 'Căn cước công dân (CCCD)' },
      { code: 'VNEID_LEVEL2', label: 'Ảnh chụp VNeID mức 2 (Công dân Việt Nam)' },
      { code: 'PASSPORT', label: 'Hộ chiếu còn hiệu lực' },
      { code: 'BIRTH_CERTIFICATE', label: 'Giấy khai sinh (với hành khách dưới 14 tuổi)' },
    ],
    discountPercent: 10,
    extraCheckedBaggagePieces: 0,
    freeFirstChange: true,
    annualTicketQuota: null,
    maxPassengersPerBooking: 1,
    validMaxMonths: 18,
    eligibleFareFamilies: ['PREMIUM_ECONOMY_CLASSIC', 'ECONOMY_CLASSIC', 'ECONOMY_LITE', 'ECONOMY_LITE_E'],
    highlights: [
      'Đồng bộ mức giá với LotuStudents: giảm 10% toàn bộ giá mùa và thêm 10% giá chiến thuật (nội địa & quốc tế TQ34/TQ6)',
      'Không yêu cầu thẻ học sinh/sinh viên — xác thực tuổi nhanh bằng CCCD, Hộ chiếu hoặc VNeID mức 2',
      'Quyền lợi mới 2027: miễn lệ phí đổi vé lần đầu (ngày & hành trình), miễn phí hoàn vé khi trượt thị thực',
      'Giảm đến 50% hành lý trả trước & chọn chỗ ngồi + tặng mã ưu đãi mua lại 20% sau chuyến bay',
    ],
    faq: [
      {
        q: 'LotusYouth có cần giấy xác nhận sinh viên không?',
        a: 'Không. LotusYouth chỉ căn cứ theo độ tuổi hợp lệ từ 12 đến 25 tuổi thông qua CCCD, Hộ chiếu hoặc Giấy khai sinh.',
      },
      {
        q: 'Nếu tôi 20 tuổi và đang là sinh viên, nên chọn LotusYouth hay LotuStudents?',
        a: 'Bạn nên chọn LotuStudents vì cùng được giảm 10% giá vé như LotusYouth nhưng được tặng thêm 01 kiện hành lý ký gửi 23kg miễn phí và miễn phí đổi vé lần đầu.',
      },
      {
        q: 'Thành viên LotusYouth có được mua vé ưu đãi cho người thân đi cùng không?',
        a: 'Không. Chương trình LotusYouth chỉ áp dụng cho chính chủ tài khoản hội viên đã được xác thực.',
      },
    ],
  },
  LOTUSOCIATES: {
    code: 'LOTUSOCIATES',
    slug: 'lotusociates',
    name: 'LotuSociates',
    tagline: 'Đặc quyền bay dành cho Nhân viên Doanh nghiệp đối tác & Người thân',
    shortDescription:
      'Giảm 10–15% giá vé (và thêm 5% giá chiến thuật) cho cán bộ nhân viên & thân nhân tại doanh nghiệp, hiệp hội, khu công nghiệp và đối tác chuỗi cung ứng (tích hợp Industrial Fare 2027).',
    minAge: 18,
    maxAge: null,
    requiresLotusmiles: true,
    verificationMethod: 'CORPORATE_OTP',
    acceptedDocuments: [],
    discountPercent: 10,
    extraCheckedBaggagePieces: 0,
    freeFirstChange: false,
    annualTicketQuota: 10,
    maxPassengersPerBooking: 9,
    validMaxMonths: 6,
    eligibleFareFamilies: ['ECONOMY_CLASSIC', 'ECONOMY_LITE', 'ECONOMY_LITE_E', 'ECONOMY_FLEX', 'BUSINESS_FLEX'],
    highlights: [
      'Giảm 10% hạng Thương gia/PTĐB/Eco 1–2 và 15% hạng Eco 3–4 (nội địa & quốc tế TQ34/TQ6); thêm 5% giá chiến thuật',
      'Chính sách 2027: bỏ giới hạn 10 vé/năm trên kênh Web, áp dụng cho cả nhân viên & thân nhân',
      'Giảm 20–50% hành lý trả trước & chọn chỗ ngồi; miễn phí hoàn vé khi bị từ chối thị thực',
      'Tích hợp nhóm đối tác chuỗi cung ứng (Industrial Fare) & tặng mã mua lại 20% sau chuyến bay',
    ],
    faq: [
      {
        q: 'Tôi có cần tải lên hợp đồng lao động khi đăng ký LotuSociates không?',
        a: 'Không. Hệ thống xác thực liên kết doanh nghiệp bằng mã OTP gửi về địa chỉ email có tên miền công ty (hoặc email đã được nhân sự đơn vị đăng ký trước).',
      },
      {
        q: 'Điều kiện khi mua vé cho người thân đi cùng là gì?',
        a: 'Mỗi đặt chỗ bắt buộc phải có ít nhất 01 cán bộ, nhân viên đã xác thực tham gia cùng hành trình, tối đa 09 khách/lần và tổng số vé ưu đãi không vượt quá 10 vé/năm.',
      },
      {
        q: 'Bao lâu tôi phải xác thực lại OTP doanh nghiệp?',
        a: 'Bạn chỉ cần xác thực OTP lần đầu và hệ thống sẽ yêu cầu xác thực lại định kỳ 6 tháng/lần để gia hạn quyền lợi.',
      },
    ],
  },
};

export const SENIOR_POLICY = {
  code: 'SENIOR_60' as const,
  name: 'Chính sách Giá vé Người cao tuổi (Từ 60 tuổi)',
  minAge: 60,
  discountPercent: 15,
  routeScope: 'DOMESTIC' as const,
  eligibleFareFamilies: ['ECONOMY_FLEX', 'ECONOMY_CLASSIC', 'ECONOMY_LITE'] as const, // Ngoại trừ hạng E và Siêu tiết kiệm
  excludedBookingClassRBD: 'E',
  rules: [
    'Áp dụng cho hành khách từ đủ 60 tuổi trở lên tính đến ngày khởi hành chặng bay đầu tiên.',
    'Giảm 15% giá vé cơ bản trên các hành trình NỘI ĐỊA Việt Nam do Vietnam Airlines Group khai thác.',
    'Áp dụng cho Phổ thông Linh hoạt (B, M), Phổ thông Tiêu chuẩn (S, H, K, L) và Phổ thông Tiết kiệm (Q, N, R, T — ngoại trừ hạng E và Phổ thông Siêu tiết kiệm).',
    'Không cần đăng ký tài khoản LotuSociety trước: chọn trực tiếp loại hành khách "Người cao tuổi (Từ 60 tuổi)" ngay khi tìm chuyến bay.',
    'Đối với hành trình nội địa, hành khách BẮT BUỘC làm thủ tục tại quầy sân bay và xuất trình CCCD/Hộ chiếu/VNeID mức 2 để đối chiếu độ tuổi.',
    'Không áp dụng đồng thời với các chương trình khuyến mại khác.',
  ],
  lotusmilesBonusRule:
    'Hội viên Bông Sen Vàng từ 60 tuổi trở lên được giảm 20% số dặm xét hạng hoặc chặng bay xét hạng khi xét duy trì/nâng hạng thẻ Titan, Vàng, Bạch Kim.',
};

export const ACCOUNT_TIER_LABELS: Record<
  string,
  { label: string; colorClass: string; badgeBg: string; gradient: string }
> = {
  REGISTER: {
    label: 'Hội viên Đăng ký',
    colorClass: 'text-vna-700',
    badgeBg: 'bg-vna-100 text-vna-800',
    gradient: 'from-[#006885] to-[#003848]',
  },
  SILVER: {
    label: 'Hội viên Bạc (Silver)',
    colorClass: 'text-slate-700',
    badgeBg: 'bg-slate-200 text-slate-800',
    gradient: 'from-[#64748b] via-[#475569] to-[#1e293b]',
  },
  TITANIUM: {
    label: 'Hội viên Titan (Titanium)',
    colorClass: 'text-cyan-800',
    badgeBg: 'bg-cyan-100 text-cyan-900',
    gradient: 'from-[#0e7490] via-[#155e75] to-[#083344]',
  },
  GOLD: {
    label: 'Hội viên Vàng (Gold)',
    colorClass: 'text-amber-900',
    badgeBg: 'bg-gold-200 text-gold-900',
    gradient: 'from-[#dba410] via-[#b47b09] to-[#6d3d16]',
  },
  PLATINUM: {
    label: 'Hội viên Bạch Kim (Platinum)',
    colorClass: 'text-zinc-900',
    badgeBg: 'bg-zinc-800 text-gold-200',
    gradient: 'from-[#27272a] via-[#18181b] to-[#09090b]',
  },
};
