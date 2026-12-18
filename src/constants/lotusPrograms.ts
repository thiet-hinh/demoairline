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
      'Giảm đến 10% giá vé cơ bản (nội địa & quốc tế đến/đi từ Việt Nam)',
      'Tặng thêm 01 kiện hành lý ký gửi miễn phí (23kg, tối đa 3 kiện)',
      'Miễn phí phí đổi vé lần đầu tiên (chỉ thu chênh lệch giá/thuế nếu có)',
      'Không giới hạn số lượng vé ưu đãi trong năm (áp dụng cho chính hội viên)',
    ],
    faq: [
      {
        q: 'LotuStudents có áp dụng trong giai đoạn cao điểm không?',
        a: 'Trong giai đoạn cao điểm, hệ thống tạm ngưng giảm 10% giá vé. Tuy nhiên hội viên VẪN được hưởng trọn vẹn quyền lợi tặng thêm 01 kiện hành lý ký gửi và miễn phí đổi vé lần đầu.',
      },
      {
        q: 'Thời gian xét duyệt hồ sơ mất bao lâu?',
        a: 'Ảnh chụp rõ nét, đủ 4 góc và đúng quy định được hệ thống AI tự động xác thực trong khoảng 1 phút. Hồ sơ cần kiểm tra thủ công sẽ hoàn tất tối đa trong 24 giờ.',
      },
      {
        q: 'Tôi có thể mua vé LotuStudents cho bạn bè hoặc người thân không?',
        a: 'Không. Vé ưu đãi LotuStudents chỉ áp dụng cho chính hội viên đã đăng ký và xác thực thành công (tối đa 01 hành khách mỗi lần đặt).',
      },
      {
        q: 'Thời hạn hiệu lực của ưu đãi LotuStudents là bao lâu?',
        a: 'Ưu đãi có hiệu lực đến khi giấy tờ chứng minh hết hạn hoặc tối đa 18 tháng kể từ ngày đăng ký (tùy điều kiện nào đến trước).',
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
      { code: 'PASSPORT', label: 'Hộ chiếu còn hiệu lực' },
      { code: 'BIRTH_CERTIFICATE', label: 'Giấy khai sinh (với hành khách dưới 14 tuổi)' },
    ],
    discountPercent: 10,
    extraCheckedBaggagePieces: 0,
    freeFirstChange: false,
    annualTicketQuota: null,
    maxPassengersPerBooking: 1,
    validMaxMonths: 18,
    eligibleFareFamilies: ['PREMIUM_ECONOMY_CLASSIC', 'ECONOMY_CLASSIC', 'ECONOMY_LITE', 'ECONOMY_LITE_E'],
    highlights: [
      'Giảm 10% giá vé cơ bản trên hành trình nội địa & đến 10% hành trình quốc tế',
      'Không yêu cầu thẻ học sinh/sinh viên, chỉ cần xác thực độ tuổi 12–25',
      'Không giới hạn số lần mua vé trong thời gian hiệu lực chương trình',
      'Áp dụng cho các chuyến bay do Vietnam Airlines, Pacific Airlines & Vasco khai thác',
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
      'Giảm giá vé đến 10% cho cán bộ, nhân viên các doanh nghiệp hợp tác cùng Vietnam Airlines và người thân đi cùng (tối đa 10 vé/năm).',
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
      'Giảm đến 10% giá vé cơ bản trên hành trình nội địa & quốc tế',
      'Được mua vé ưu đãi cho cả bản thân và người thân/bạn bè đi cùng (tối đa 9 khách/lần đặt)',
      'Hạn mức lên đến 10 vé ưu đãi mỗi năm cho mỗi cán bộ nhân viên',
      'Xác thực nhanh tức thì qua mã OTP gửi về email tên miền doanh nghiệp (gia hạn mỗi 6 tháng)',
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
