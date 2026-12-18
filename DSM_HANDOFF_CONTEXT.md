# DSM Handoff Context — Bản Demo Vietnam Airlines 1:1 & Tối ưu Luồng LotuSociety

> **Tài liệu lưu toàn bộ ngữ cảnh kỹ thuật, hệ màu chuẩn, định tuyến 1:1 và đề xuất tối ưu cho phòng DSM.**
> Khi mở session mới, chỉ cần yêu cầu AI đọc file này (kèm `graphify-out/GRAPH_REPORT.md` và `docs/`) để khôi phục 100% ngữ cảnh và tiếp tục làm việc ngay.

---

## 1. Tổng quan & Trạng thái Hiện tại (Snapshot 19/12/2026)

- **Workspace**: `C:\Users\HINH\Downloads\demo_lotustudent`
- **Stack**: React 18 + TypeScript + Vite + Tailwind CSS + React Router DOM v6 + Lucide React + `LocalStorage` (`vna_sim_v1_*`). Không backend thật, không gọi API thanh toán/đặt vé thật.
- **Khởi chạy nhanh**: Chạy file `start.bat` (nhấn đúp trên Windows để cài/kiểm tra `node_modules` nếu thiếu, chạy Vite dev server và mở trình duyệt).
- **Trạng thái Kiểm chứng Mới nhất**:
  - `npm run build` (`tsc -b && vite build`) pass exit code `0`.
  - Mapping 1:1 đầy đủ các luồng chính từ website chính thức `vietnamairlines.com` & `lotusociety.vietnamairlines.com`.
  - Hệ thống tài liệu trình bày DSM hoàn chỉnh tại `docs/` đã được kiểm định cấu trúc & công thức bằng `office-automation` (`score: 100/100`, `0` lỗi XML/tràn bảng).
  - Đồ thị tri thức mã nguồn (`graphify-out/`) và Git hook tự động cập nhật sau mỗi `git commit` đã được cài đặt trên nhánh `main`.

---

## 2. Chức năng Chuyển đổi `Bản Cũ / Bản Mới` & 6 Giải pháp Tối ưu DSM

Trong `DemoControlDrawer.tsx` (`DSM Studio` góc dưới-phải) và trên thanh nổi bật ngoài màn hình có **ô tích 1 chạm `[✓] Bản Mới`**:
- **Bỏ tích (`VNA_CURRENT` — Bản Cũ 1:1)**: Hiển thị đúng nguyên trạng website Vietnam Airlines hiện tại để làm mốc đối chiếu.
- **Tích chọn (`DSM_OPTIMIZED_NEW` — Bản Mới)**: Giữ nguyên nhận diện thương hiệu VNA (`#006885`, `#dba410`, `Open Sans`) nhưng kích hoạt trọn bộ 6 giải pháp tối ưu luồng Đăng ký & Mua vé LotuSociety:
  1. **Dải Quyền lợi Chữ to ngay dưới khung Tìm vé (`HomePage.tsx`)**: Hiển thị duy nhất 1 dải gọn `-10% Giá vé | +23kg Ký gửi | 0đ Đổi vé lần 1` kèm nút `Tạo tài khoản giữ suất (30s)` (đã bỏ `lotusociety_spotlight` trùng lặp bên dưới).
  2. **Đăng ký Dự phòng 30 giây chuẩn IATA tại `/vn/vi/lotusmiles/enroll-new` (`RegisterPage.tsx`)**: Đồng bộ tức thì qua `useEffect` khi bật/tắt `[✓] Bản Mới`; rút từ **15 trường** (Bản Cũ) xuống **5 trường cốt lõi chuẩn hàng không IATA** (`Họ` + `Đệm và Tên` xếp 2 ô ngang kèm preview tên in trên thẻ/vé để tránh lỗi họ ghép Việt Nam + `Ngày sinh` tự xét tuổi + `Số điện thoại` + `Email`), cho phép bổ sung ảnh thẻ SV sau khi cần bay.
  3. **Nhắc mở khóa Giá Sinh viên ước tính tại `/booking/flights` (`FlightResultsPage.tsx`)**: Với tài khoản giữ suất 30s chưa xác minh thẻ SV, hiển thị thẻ nhắc số tiền tiết kiệm dự kiến (`~10%` theo giá chuyến bay + tặng `23kg`) và nút mở ngăn xác minh nhanh 1 phút ngay tại chỗ (`FastTrackEnrollDrawer`).
  4. **Giải đáp minh bạch nhóm bạn có điều kiện ngữ cảnh (`FlightSearchWidget.tsx`)**: Thanh `"Đi cùng nhóm bạn? Copy link mời bạn (30s)"` chỉ hiện khi bật `LotuSociety` hoặc chọn `>= 2` hành khách, giúp giải thích rõ điều kiện chính chủ `+23kg` và tạo viral mời bạn cùng đăng ký.
  5. **Chuông Thông báo Tập trung góc trên-phải (`TopUtilityOverlay.tsx` & `VnaLeftSidebar.tsx`)**: Yêu cầu đăng nhập để nhận nhắc giá vé săn sale & thông báo cá nhân hóa (chiến lược đề xuất chạy trực tiếp trên nền tảng `UseInsider` CDP đã tích hợp sẵn tại `vietnamairlines.com` với chi phí Core IT gần như bằng `0`).
  6. **Chống Vòng lặp Hết phiên SSO & Bỏ thông báo sai tổng đài (`FlightResultsPage.tsx` + `DemoControlContext.tsx`)**: Hỗ trợ cờ giả lập `simulatedSessionExpired` trong tab `Cũ / Mới` để chứng minh cách Bản Mới giữ nguyên chặng bay và cung cấp nút `Làm mới phiên ngay (1 chạm)`.

---

## 3. Các Bản đồ Đường dẫn 1:1 VNA Trọng tâm (`src/constants/routes.ts`)

- **Trang chủ 1:1**: `/` (`HomePage.tsx`) — Hero 5 slide, `#bookingSection` với Spotlight Backdrop `z-30`, popovers trắng `AirportPopover`, `DualPriceCalendar`, `PassengerModal` (`lg:absolute` trên desktop, bottom-sheet/modal trên mobile/tablet), dải 5 icon Dịch vụ bổ trợ, section **Các Chuyến Bay Được Ưa Thích Nhất**.
- **Đăng ký Hội viên Lotusmiles 1:1 (`enroll-new`)**: `/vn/vi/lotusmiles/enroll-new` (cùng alias `/auth/register`, `/register` -> `RegisterPage.tsx`) — Bản Cũ tái hiện đầy đủ 15 trường theo `enroll_new.model.json` (*Thông tin cá nhân*, *Khởi tạo mật khẩu* kèm 5 quy tắc mật khẩu & Captcha mô phỏng); Bản Mới chuyển thành 5 trường chuẩn IATA 30 giây.
- **Đăng nhập sạch 1:1 VNA**: `/auth/login` (`LoginPage.tsx`), `LoginModal.tsx`, và Login Popover trong `VnaLeftSidebar.tsx` — Đã gỡ bỏ hoàn toàn phần `"Đăng nhập nhanh Tài khoản mẫu (Demo):"` khỏi cả 3 khung đăng nhập; việc chuyển đổi tài khoản mẫu chỉ thực hiện trong tab `Tài khoản` của `DSM Studio`.
- **Ưu đãi Người cao tuổi 1:1**: `/special-offers/senior` (cùng alias `/vn/vi/plan-book/flight-package/special-deals/special-deals-detail/vietnam/cac-loai-gia-ve-dac-biet/gia-ve-cho-nguoi-cao-tuoi` -> `SeniorOfferPage.tsx`) — Dựng lại 1:1 cấu trúc nội dung AEM, 8 hình ảnh DAM chính thức VNA (`HTTP 200 OK`), chính sách giảm **15% nội địa** (từ 60 tuổi, trừ hạng E), bắt buộc check-in tại quầy sân bay & đối chiếu CCCD/VNeID.
- **Luồng Mua vé thường & LotuSociety 1:1**:
  - Trang mua vé VNA: `/vn/vi/buy-tickets-other-products/booking-and-manage-bookings/book-tickets` (`BookTicketsPage.tsx`)
  - Portal LotuSociety: `/lotusociety-portal` (`LotuSocietyPortalPage.tsx`)
  - Kết quả chuyến bay: `/booking/availability/0` (Mua thường) & `/booking/flights` (LotuStudent), sau đó `/booking/cart` -> `/booking/passengers` -> `/booking/extras` -> `/booking/review` -> `/booking/payment` -> `/booking/confirmation/:pnr`.
- **Cổng Hội viên Lotusmiles 1:1**: `/vn/vi/lotusmiles/my-account` (`/account`), `/vn/vi/lotusmiles/my-profile` (`/account/profile`), `/vn/vi/lotusmiles/lotusociety` (`/account/lotusociety`), `/vn/vi/lotusmiles/lotusociety/lotusociety-request`.

---

## 4. Bộ Tài liệu Trình bày DSM & Quản lý Dự án

- **`docs/De_Xuat_Toi_Uu_Luong_Dang_Ky_Va_Mua_Ve_LotuSociety_DSM.docx`**: Tài liệu đề xuất chi tiết gửi phòng DSM, tách rõ Bảng 1A (KPI Luồng chuẩn UI: giảm `64,3%`, riêng `enroll-new` giảm `66,7%` từ 15 xuống 5 trường IATA) và Bảng 1B (KPI Khắc phục đứt gãy SSO & nhóm bạn: giảm `76,9%`), chiến lược đồng tài trợ thanh toán trực tiếp qua ví điện tử/ngân hàng số tại checkout VNA (bảo vệ tỷ trọng Direct Channel thay vì đẩy sang OTA), và tận dụng nền tảng `UseInsider` sẵn có.
- **`docs/Ma_Tran_So_Sanh_Luong_DSM_BanChot.xlsx`**: Bảng tính Excel 5 sheet (`1A_KPI_LuongChuan_UI`, `1B_KPI_DiemGay_KyThuat`, `2_SoSanh_ChiTiet_Luong`, `3_KyThuat_UseInsider_SSO`, `4_KenhBan_Direct_GenZ`) đã tính lại toàn bộ công thức bằng Excel COM (`0` lỗi).
- **Backup & Knowledge Graph**:
  - Khởi chạy dev server: `start.bat` hoặc `npm run dev -- --port 5173`.
  - Đồ thị mã nguồn Graphify: `graphify-out/GRAPH_REPORT.md` & `graphify-out/graph.json` (tự động cập nhật qua `.git/hooks/post-commit` mỗi khi commit).

---

## 5. Quy tắc Kỹ thuật Quan trọng Khi Chỉnh sửa Tiếp

1. **Hotlink VNA**: Mọi thẻ `<img>` trỏ về `vietnamairlines.com`, `booking.vietnamairlines.com`, `lotusociety.vietnamairlines.com` bắt buộc có `referrerPolicy="no-referrer"`.
2. **Dải 5 icon Dịch vụ bổ trợ**: Dùng SVG nét trắng gốc của VNA nên cần class `invert` khi đặt trên nền trắng; bỏ `invert` trên nền tối `#006885`.
3. **Shell trên máy Windows**: Dùng PowerShell 5.1 — không dùng `&&` hoặc `||`, tách lệnh bằng `;`.
4. **LocalStorage Keys**: Nếu thay đổi schema `DsmPlacements` trong `src/config/dsmLayoutConfig.ts`, luôn merge object mặc định ở `DemoControlContext.tsx` để không lỗi trên trình duyệt đã lưu cache cũ.
5. **Tài khoản Demo & Dữ liệu Test**: Mật khẩu mặc định `Demo@123`; PNR mẫu `VN8K2P` (`NGUYEN`), `VN4FPT` (`LE`), `VN60SR` (`PHAM`); mã ưu đãi `VNAWELCOME` (-5%), `LOTUS2026` (-8%).
