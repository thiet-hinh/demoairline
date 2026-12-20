# Demo Prototype — Vietnam Airlines UX & LotuSociety Simulation

> **DEMO / UNOFFICIAL PROTOTYPE**: Dự án frontend mô phỏng và nghiên cứu cải tiến trải nghiệm người dùng (UX/UI) cho website đặt vé máy bay và hệ sinh thái ưu đãi theo nhóm khách hàng **LotuSociety** (`LotuStudents`, `LotusYouth`, `LotuSociates`) cùng chính sách **Người cao tuổi (Từ 60 tuổi)**. Không kết nối hệ thống đặt vé thật và không xử lý giao dịch tài chính thật.
>
> **Tài liệu lưu ngữ cảnh kỹ thuật:** Xem [DSM_HANDOFF_CONTEXT.md](./DSM_HANDOFF_CONTEXT.md).

## Công nghệ sử dụng
- **React 18 + TypeScript + Vite 7**
- **Tailwind CSS** (Brand Palette: Mallard Teal `#006885`, Lotus Gold `#dba410`, Font `Open Sans`)
- **React Router DOM v6**
- **Lucide React Icons**
- **LocalStorage Persistence** (Namespace `vna_sim_v1_*`)

> **Cập nhật 20/12/2026 (chuẩn hóa 3 hệ thống mua vé VNA, Form LotuSociates đồng bộ, tài liệu HTML đọc thuần & `start.bat`/`stop.bat`)**
>
> ## Chạy dự án
> - Khởi chạy nhanh trên Windows: bấm **`start.bat`** (tự động kiểm tra `pnpm`/`npm`, khóa cổng `5178` với `--strictPort`) và tắt sạch bằng **`stop.bat`**.
> - Hoặc chạy thủ công:
> ```bash
> pnpm install
> pnpm run dev --port 5178
> ```

## Kịch bản kiểm thử nhanh
1. **Chuyển chế độ & xem tài liệu** qua thanh nổi góc dưới-phải **`Bản Cũ | Bản Mới 1 | Bản Mới 2 | Tùy chỉnh | Tài liệu | Ẩn`** (nút **Tài liệu** mở trực tiếp file HTML đọc thuần duy nhất trong `docs/`; chuyển bản không hiện toast; bảng **Tùy chỉnh** có 3 tab phẳng: `Tick chọn cải tiến` | `Tài khoản` | `Duyệt hồ sơ`):
   - **Tách đúng 3 hệ thống mua vé VNA:** Form Trang chủ & trang Mua vé (`/booking/availability/0`) chỉ phục vụ vé thường và Người cao tuổi 60+; nút **`LotuSociety`** (Bản Mới 1 & 2) chuyển thẳng sang **Cổng đặt vé LotuSociety** (`/lotusociety-portal` → `/booking/flights`) dùng chung Form **LotuSociates** và bảng 3 khoang ngang mới; mục `Dặm bay` tách riêng.
   - **Tài khoản thường chưa đăng ký LotuSociety:** `usr_reg_hinh_01` (`NGUYEN THIET HINH`, 21 tuổi, thẻ `9021052005`), `usr_reg_sv_01` (20 tuổi), `usr_std_01` (28 tuổi, Bạc), `usr_reg_corp_01` (33 tuổi), `usr_reg_parent_01` (48 tuổi, Vàng).
   - **Tài khoản chương trình / trạng thái:**
     - `usr_stu_01` — `LotuStudents` Đã xác thực (`VERIFIED`: mở trang `/lotusociety/lotustudents` hiện hộp đặt vé nhanh ngay đầu trang và vẫn giữ đầy đủ 4 mục chi tiết chương trình).
     - `usr_stu_pending_01` — `LotuStudents` đang chờ duyệt (`PENDING`: thử giữ chỗ PNR 12–24 giờ).
     - `usr_stu_expired_01` — `LotuStudents` hết hạn (`EXPIRED`: cập nhật giấy tờ tại chỗ).
     - `usr_yth_verified_01` — `LotusYouth` Đã xác thực (`VERIFIED`).
     - `usr_yth_01` — `LotusYouth` đang chờ duyệt (`PENDING`).
     - `usr_soc_01` — `LotuSociates` Đã xác thực (`VERIFIED`, đặt tối đa 9 hành khách).
     - `usr_sen_01` — Người cao tuổi 65 tuổi (`SENIOR_60`: giảm 15% nội địa, bắt buộc làm thủ tục tại quầy).
2. **Mã OTP giả lập cho LotuSociates:** `123456` (email đuôi `@fpt.com`, `@viettel.com.vn`, `@vnpt.vn`...).
3. **Mã khuyến mại dùng thử:** `VNAWELCOME` (-5%), `LOTUS2026` (-8%), `BSV2027` (-5%).
4. **Mã đặt chỗ (PNR) có sẵn:**
   - `VN8K2P` (Họ: `NGUYEN`) — Vé `LotuStudents` còn lượt đổi ngày miễn phí lần đầu (`0 đ`).
   - `VN4FPT` (Họ: `LE`) — Vé `LotuSociates` 2 hành khách.
   - `VN60SR` (Họ: `PHAM`) — Vé Người cao tuổi 60+ (kiểm chứng chặn Online Check-in).
