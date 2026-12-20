import { LotusProgram, LotusProgramCode } from '../types';

export const LOTUS_PROGRAMS: Record<LotusProgramCode, LotusProgram> = {
  LOTUSTUDENTS: {
    code: 'LOTUSTUDENTS',
    slug: 'lotustudents',
    name: 'LotuStudents',
    tagline: 'Ưu đãi đặc quyền dành riêng cho Học sinh & Sinh viên',
    shortDescription:
      'Giảm 10% giá vé, tặng thêm 01 kiện hành lý ký gửi miễn phí (23kg) và miễn phí đổi vé lần đầu cho học sinh, sinh viên từ 15 đến 31 tuổi.',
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
      'Giảm 10% giá vé trên các hành trình nội địa và quốc tế đủ điều kiện do Vietnam Airlines khai thác',
      'Tặng thêm 01 kiện hành lý ký gửi miễn phí (23kg) và giảm đến 50% khi mua trước hành lý, chỗ ngồi',
      'Miễn phí đổi vé lần đầu (ngày bay hoặc hành trình) và miễn phí hoàn vé nếu bị từ chối thị thực du học',
      'Tặng mã giảm giá 20% cho chuyến bay tiếp theo sau khi hoàn thành hành trình',
    ],
    faq: [
      {
        q: 'LotuStudents có áp dụng trong giai đoạn cao điểm không?',
        a: 'Trong giai đoạn cao điểm Hè và Tết Nguyên đán, mức giảm giá vé tạm ngưng áp dụng (giá vé luôn bằng đúng mức giá công bố trên website). Hội viên LotuStudents vẫn được giữ trọn quyền lợi tặng thêm 01 kiện hành lý 23kg và miễn phí đổi vé lần đầu.',
      },
      {
        q: 'Thời gian xét duyệt hồ sơ mất bao lâu? Có chấp nhận thẻ điện tử không?',
        a: 'Ảnh chụp rõ nét, đủ 4 góc sẽ được hệ thống xác thực tự động trong vài phút (chấp nhận cả Thẻ sinh viên điện tử của trường; công dân Việt Nam có thể bổ sung ảnh VNeID mức 2). Các hồ sơ cần kiểm tra thêm như giấy báo nhập học hoặc visa sẽ được xử lý trong tối đa 24 giờ.',
      },
      {
        q: 'Phụ huynh có thể đăng ký và mua vé du học cho con không?',
        a: 'Có. Phụ huynh tạo tài khoản Bông Sen Vàng bằng đúng Họ tên, Ngày sinh của học sinh/sinh viên (15–31 tuổi) và đăng ký trực tuyến hoàn toàn miễn phí. Vé được miễn phí hoàn nếu học sinh bị từ chối thị thực (trượt visa).',
      },
      {
        q: 'Mã giảm giá 20% sau chuyến bay được sử dụng như thế nào?',
        a: 'Sau khi hoàn thành chuyến bay đủ điều kiện do Vietnam Airlines khai thác, hệ thống sẽ tự động gửi mã giảm giá 20% vào tài khoản Bông Sen Vàng của bạn để áp dụng cho lần đặt vé tiếp theo trên website.',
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
      'Giảm 10% giá vé trên các hành trình nội địa và quốc tế đủ điều kiện do Vietnam Airlines khai thác',
      'Không yêu cầu thẻ học sinh/sinh viên — xác thực độ tuổi nhanh bằng CCCD, Hộ chiếu hoặc VNeID mức 2',
      'Miễn phí đổi vé lần đầu (ngày bay hoặc hành trình) và miễn phí hoàn vé nếu bị từ chối thị thực',
      'Giảm đến 50% khi mua trước hành lý, chọn chỗ ngồi và tặng mã giảm giá 20% sau chuyến bay',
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
      'Giảm 10–15% giá vé cho cán bộ, nhân viên và thân nhân tại các doanh nghiệp, hiệp hội, khu công nghiệp và đơn vị đối tác của Vietnam Airlines.',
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
      'Giảm từ 10% đến 15% giá vé trên các hành trình nội địa và quốc tế đủ điều kiện tùy hạng chỗ',
      'Không giới hạn số lượt đặt vé ưu đãi trên website, áp dụng cho nhân viên và người thân đi cùng (tối đa 9 khách/lần đặt)',
      'Giảm 20–50% khi mua trước hành lý, chọn chỗ ngồi và miễn phí hoàn vé nếu bị từ chối thị thực',
      'Xác thực nhanh qua email doanh nghiệp và tặng mã giảm giá 20% sau khi hoàn thành chuyến bay',
    ],
    faq: [
      {
        q: 'Tôi có cần tải lên hợp đồng lao động khi đăng ký LotuSociates không?',
        a: 'Không. Hệ thống xác thực liên kết doanh nghiệp bằng mã xác thực gửi về địa chỉ email công ty (hoặc email đã được đơn vị đăng ký trước).',
      },
      {
        q: 'Điều kiện khi mua vé cho người thân đi cùng là gì?',
        a: 'Mỗi đặt chỗ cần có ít nhất 01 cán bộ, nhân viên đã xác thực tham gia cùng hành trình, tối đa 09 hành khách trên cùng một mã đặt chỗ.',
      },
      {
        q: 'Bao lâu tôi phải xác thực lại email doanh nghiệp?',
        a: 'Bạn chỉ cần xác thực lần đầu và hệ thống sẽ nhắc xác thực lại định kỳ 6 tháng/lần để gia hạn quyền lợi.',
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
