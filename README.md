# Demo Prototype — Vietnam Airlines UX & LotuSociety Simulation

> **DEMO / UNOFFICIAL PROTOTYPE**: Dự án frontend mô phỏng và nghiên cứu cải tiến trải nghiệm người dùng (UX/UI) cho website đặt vé máy bay và hệ sinh thái đặc quyền **LotuSociety** (`LotuStudents`, `LotusYouth`, `LotuSociates`) cùng chính sách **Người cao tuổi (60+)**. Không kết nối hệ thống đặt vé thật và không xử lý giao dịch tài chính thật.
>
> 📌 **Tài liệu lưu ngữ cảnh kỹ thuật & hướng dẫn dịch chuyển bố cục cho DSM:** Xem [DSM_HANDOFF_CONTEXT.md](./DSM_HANDOFF_CONTEXT.md).

## Công nghệ sử dụng
- **React 18 + TypeScript + Vite 6**
- **Tailwind CSS** (Brand Palette: Mallard Teal `#006885`, Lotus Gold `#dba410`, Font `Open Sans`)
- **React Router DOM v6**
- **Lucide React Icons**
- **LocalStorage Persistence** (Namespace `vna_sim_v1_*`)

## Chạy dự án
```bash
npm install
npm run dev
```

## Kịch bản kiểm thử nhanh
1. **Chuyển đổi bố cục & tài khoản mẫu** thông qua nút nổi **DSM Studio** ở góc dưới bên phải màn hình (chọn 3 preset `1:1 VNA`, `PA-A`, `PA-B`, bật/tắt & sắp xếp lại thứ tự khu vực Trang chủ) hoặc hộp **LOTUSMILES → Đăng nhập** ở góc dưới bên trái:
   - `NGUYEN MINH KHOA` (21 tuổi — `LotuStudents` Đã xác minh: giảm 10% + 1 kiện 23kg miễn phí + miễn phí đổi vé lần 1).
   - `TRAN KHANH LINH` (19 tuổi — `LotusYouth` đang chờ duyệt `PENDING`, có thể duyệt nhanh qua Bảng Demo).
   - `LE HOANG NAM` (34 tuổi — `LotuSociates FPT`, còn 8/10 vé năm, đặt được tới 9 hành khách).
   - `PHAM DUC THO` (65 tuổi — kiểm chứng chính sách Người cao tuổi 60+ giảm 15% nội địa, khóa Online Check-in).
   - `NGUYEN VAN BAO` (28 tuổi — chưa đăng ký `LotuSociety`, dùng để test luồng đăng ký mới).
2. **Mã OTP giả lập cho LotuSociates:** `123456` (email đuôi `@fpt.com`, `@viettel.com.vn`, `@vnpt.vn`...).
3. **Mã khuyến mại dùng thử:** `VNAWELCOME` (-5%), `LOTUS2026` (-8%).
4. **Mã đặt chỗ (PNR) có sẵn:**
   - `VN8K2P` (Họ: `NGUYEN`) — Vé `LotuStudents` còn lượt đổi ngày miễn phí lần đầu (`0 ₫`).
   - `VN4FPT` (Họ: `LE`) — Vé `LotuSociates` 2 hành khách.
   - `VN60SR` (Họ: `PHAM`) — Vé Người cao tuổi 60+ (kiểm chứng chặn Online Check-in).
