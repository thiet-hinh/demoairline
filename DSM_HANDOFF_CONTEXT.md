# Handoff Context — Demo Vietnam Airlines & Tối ưu Luồng Ưu đãi Nhóm Khách hàng (LotuSociety)

> **Tài liệu lưu toàn bộ ngữ cảnh hiện hành của dự án.** Khi mở phiên làm việc mới, đọc file này (kèm `docs/Tai_Lieu_Mo_Ta_Luong_Va_2_Ban_Toi_Uu_LotuStudents.html`) để nắm đầy đủ trạng thái hiện tại mà không lẫn thông tin cũ.

---

## 1. Tổng quan & Trạng thái Hiện hành (Snapshot 20/12/2026)

- **Workspace:** `C:\Users\HINH\Downloads\demo_lotustudent`
- **Stack:** React 18 + TypeScript + Vite 7 (`"vite": "^7.3.8"`) + Tailwind CSS + React Router DOM v6 + Lucide React + `LocalStorage` (`vna_sim_v1_*`). Không backend thật, không kết nối API đặt vé hay thanh toán thật.
- **Trình quản lý gói & Script vận hành:** `pnpm` (`pnpm-lock.yaml`, `pnpm-workspace.yaml` đã duyệt build script `esbuild`). Khởi chạy bằng `start.bat` (khóa cổng **`http://localhost:5178/`** với `--strictPort`), dừng sạch bằng `stop.bat`.
- **GitHub Remote & Quy tắc xác thực:**
  - Repository: `thiet-hinh/demoairline` — **bắt buộc dùng SSH (`git@github.com:thiet-hinh/demoairline.git`)** vì SSH đã lưu khóa tài khoản **`thiet-hinh`**, còn HTTP/HTTPS Credential Manager (`gh`) đang đăng nhập tài khoản khác (`thiethinh`).
  - Thư mục `graphify-out/` và dữ liệu thô (`raw/`, cache công cụ AI/test) đã bị chặn trong `.gitignore` — **chỉ giữ local, không đẩy lên Git**.
- **Kiến trúc 3 hệ thống mua vé riêng biệt của Vietnam Airlines (đã đồng bộ đầy đủ):**
  1. **Hệ thống 1 — Mua vé thường** (`booking.vietnamairlines.com`, `/booking/availability/0`):
     - `FlightSearchWidget.tsx` (Trang chủ), `BookTicketsPage.tsx` (trang Mua vé), `SeniorOfferPage.tsx` (`60+`).
     - Form chính **không** gắn checkbox ưu đãi nhóm giả; chỉ phục vụ khách lẻ và loại khách `Người cao tuổi (Từ 60 tuổi)` (giảm 15% nội địa, làm thủ tục tại quầy).
     - Liên kết **`LotuSociety`** trên hàng đầu form (ở **Bản Mới 1 & 2**) chuyển thẳng sang **Cổng đặt vé LotuSociety** (`/lotusociety-portal`) kèm giữ nguyên chặng bay/ngày bay đang chọn.
     - Trên `/booking/availability/0`, không hiển thị checkbox LotuSociety; nếu hội viên đã kích hoạt gói LotuSociety thì chỉ hiện gợi ý gọn `Chuyển sang Cổng LotuSociety ›` (cùng gợi ý mã `BSV2027 -5%` khi đủ điều kiện).
  2. **Hệ thống 2 — Đổi vé bằng Dặm bay:** tách riêng từ liên kết `Dặm bay`.
  3. **Hệ thống 3 — Cổng đặt vé định danh `LotuSociety`** (`lotusociety.vietnamairlines.com`, `/lotusociety-portal` → `/booking/flights`):
     - Dùng chung **01 giao diện Form `LotuSociates` chuẩn** (dải `LOGO_LOTUSOCIETY`, radio `Khứ hồi / Một chiều / Nhiều chặng`, icon `PORTAL_SC_*`, `Từ ⇄ Đến`, `Ngày đi - Ngày về | Hành khách`, **`Hạng dịch vụ`**, `Mã khuyến mại`, `Tìm chuyến bay`) tại cả `LotuSocietyPortalPage.tsx` lẫn `ProgramQuickBookingBox.tsx` (nhánh `PROGRAM` trên `ProgramDetailPage` và `MyLotuSocietyPage`).
     - Trên `/booking/flights`, thanh ngữ cảnh chỉ hiển thị 3 chương trình định danh (`LotuStudents`, `LotusYouth`, `LotuSociates`). **Bản Cũ** giữ bố cục 1 cột hạng đơn lẻ + 3 ảnh nặng; **Bản Mới 1 & 2** đồng bộ **bảng 3 khoang ngang mới** (làm nổi bật hạng dịch vụ đã chọn trước từ form).
- **Trạng thái UX & Tài liệu mới nhất:**
  - **Sạch giao diện người dùng thật:** Đã gỡ toàn bộ tệp mẫu kiểm thử, mã giả (`SVUC2027`...), nút điền nhanh OTP `123456`, nút QA duyệt/từ chối trên trang vé khách, và thuật ngữ nội bộ (`OCR`, `duyệt tay`, `TQ34/TQ6`, `LocalStorage`, `DSM Studio`).
  - **Đúng trạng thái & giữ chi tiết chương trình:** `/lotusociety/:slug` chưa đăng ký / hết hạn / cần cập nhật **không hiện form mua vé** (`Bản Mới 2` chỉ có link phụ `Tham khảo lịch bay & giá dự kiến ›` sang Cổng); đăng ký xong vẫn giữ đủ 4 mục chi tiết (`#chi-tiet`) và header `TopUtilityOverlay variant="inline"` không đè chữ Hero.
  - **Đơn nhiệm & liên thông mạch đăng ký:** `FastTrackEnrollDrawer` và khung xác thực tại `PassengerInfoPage` ẩn 3 tab chuyển nhóm khi mở từ 1 chương trình cụ thể; `LoginModal`/`RegisterPage` giữ `returnUrl` (`?enroll=1`); kiểm soát chặt độ tuổi & `01 khách chính chủ`; chống nháy trạng thái `autoVerifying`.
  - **Đồng bộ Chuông thông báo & Giỏ hàng toàn cục (`UtilityActionCluster.tsx`):** Dùng chung trên Desktop, Mobile (`VnaLeftSidebar`), `BookingLayout` (ẩn thanh giỏ nháp rỗng trên `ConfirmationPage`) và `LotuSocietyPortalPage`; lưu bền vững trạng thái đã đọc (`vna_sim_v1_read_notifs`).
  - **Tài liệu duy nhất & Khung xem đọc thuần:** `docs/` chỉ còn duy nhất [Tai_Lieu_Mo_Ta_Luong_Va_2_Ban_Toi_Uu_LotuStudents.html](./docs/Tai_Lieu_Mo_Ta_Luong_Va_2_Ban_Toi_Uu_LotuStudents.html) (bố cục 1 cột đọc thuần, không thẻ `<a>`, không `<button>`, không `<script>`, không Mermaid, sơ đồ thực thể vẽ sẵn + **flow tuyến tính đối chiếu 3 luồng 6 chặng**), mở trực tiếp qua nút **`Tài liệu`** nằm ngay sau nút **`Tùy chỉnh`** trong `<iframe srcDoc={...} sandbox="" />` (chống lồng web trong web). Đã bỏ thông báo đẩy khi chuyển giữa `Bản Cũ | Bản Mới 1 | Bản Mới 2`.

---

## 2. Ba Chế độ `Bản Cũ | Bản Mới 1 | Bản Mới 2` & Bảng `Tùy chỉnh`

Thanh nổi góc dưới-phải gồm **`Bản Cũ | Bản Mới 1 | Bản Mới 2 | Tùy chỉnh | Tài liệu | Ẩn`** (chuyển bản không bắn toast). Bảng [DemoControlDrawer.tsx](./src/components/layout/DemoControlDrawer.tsx) gồm **3 tab phẳng**: `Tick chọn cải tiến` | `Tài khoản` | `Duyệt hồ sơ` (kèm nút **`Tài liệu luồng`** ở header).

| Chế độ (`DsmPresetId`) | Cờ `DsmPlacements` nổi bật | Hành vi thực tế trên Web |
| :--- | :--- | :--- |
| **`Bản Cũ` (`VNA_CURRENT`)** | Tắt toàn bộ cờ cải tiến; `sidebarPlacementMode: 'HIDDEN_L3'` | Ẩn tầng 3 menu; nút `LotuSociety` đẩy vòng về trang hồ sơ; form đăng ký 15 mục; trang chương trình tĩnh; Cổng LotuSociety chặn mua nếu chưa xác thực và hiển thị bảng chuyến bay 1 cột + 3 ảnh khoang bay. |
| **`Bản Mới 1` (`DSM_OPTIMIZED_NEW`)** | `sidebarPlacementMode: 'LOTUSMILES_SUBMENU'`, `lotuSocietyInlineToggle: true`, `bookingAlwaysExpanded: true`, `enableQuickReserveRegister: true`, `showNotificationCenter: true`, `enableSmartSessionRecovery: true`, `enableClientImageCheck: true` | Nút `LotuSociety` trên form chính sang thẳng Cổng (giữ chặng bay); đồng bộ Form `LotuSociates`; trang chương trình thích ứng 3 trạng thái; đăng ký nhanh 5 mục quay lại đúng nơi; ngăn kéo xác thực đơn nhiệm + kiểm tra độ nét ảnh sớm; bảng 3 khoang ngang mới trên Cổng; Chuông & Giỏ đồng bộ toàn cục. |
| **`Bản Mới 2` (`DSM_OPTIMIZED_V2`)** | Kế thừa `Bản Mới 1` + bật `enableUnifiedDualPrice: true`, `enableInlinePassengerVerify: true`, `enableConditionalPnrHold: true` | Khách chưa đăng ký vẫn sang Cổng xem lịch bay & giá ưu đãi dự kiến (gạch ngang giá gốc trên bảng 3 khoang); kích hoạt nhanh thẻ từ Hành khách #1 + tải ảnh trước tự điền; giữ mã đặt chỗ 24 giờ khi hồ sơ chờ duyệt (4 điều kiện kiểm soát) và gom mã giữ chỗ vào Giỏ hàng. |

---

## 3. Component Trọng tâm & Dữ liệu Kiểm thử

### 3.1. File trọng tâm
- `src/components/booking/ProgramQuickBookingBox.tsx`: nhánh `PROGRAM` dùng Form `LotuSociates` chuẩn (có `Hạng dịch vụ`, khóa `01 khách chính chủ` cho `LOTUSTUDENTS`/`LOTUSYOUTH`); nhánh `SENIOR_60` giữ form mua vé thường.
- `src/pages/LotuSociety/LotuSocietyPortalPage.tsx`: Cổng đặt vé LotuSociety đồng bộ cả 3 bản (`Bản Cũ`, `Bản Mới 1`, `Bản Mới 2`), giữ chặng bay khi chuyển từ Trang chủ, nhúng `FastTrackEnrollDrawer` đơn nhiệm.
- `src/pages/LotuSociety/ProgramDetailPage.tsx`: `TopUtilityOverlay variant="inline"`, thích ứng đúng trạng thái, luôn giữ `#chi-tiet`, link phụ `Tham khảo lịch bay & giá dự kiến ›` (Bản 2) đi qua Cổng.
- `src/layouts/BookingLayout.tsx` & `src/pages/Booking/FlightResultsPage.tsx`: phân tách rạch ròi Hệ thống 1 (`/booking/availability/0`) và Hệ thống 3 (`/booking/flights`), tự redirect về `/lotusociety-portal` nếu vào `/booking/flights` khi chưa đủ điều kiện ở Bản Cũ / Bản Mới 1.
- `src/components/layout/UtilityActionCluster.tsx`: cụm Chuông thông báo & Giỏ hàng đồng bộ toàn cục (`vna_sim_v1_read_notifs`).
- `src/components/layout/DemoControlDrawer.tsx`: thanh nổi có nút **`Tài liệu`** ngay sau **`Tùy chỉnh`**, modal đọc thuần `<iframe sandbox="">`, bỏ toast chuyển chế độ.
- `src/config/vnaSidebarMenu.ts` & `src/pages/Home/HomePage.tsx`: điều hướng đường bay thường về `/booking/availability/0` / `/book-tickets`, bỏ text demo/OTP nội bộ ở mục `Trợ giúp`.
- `src/vite-env.d.ts`: khai báo `/// <reference types="vite/client" />` hỗ trợ import HTML `?raw`.

### 3.2. Tài khoản kiểm thử (`src/mocks/personas.ts`, mật khẩu chung: `Demo@123`)
- **Tài khoản thường chưa ĐK LotuSociety (`REGULAR_TEST`):**
  - `usr_reg_hinh_01` — `NGUYEN THIET HINH` (21 tuổi, thẻ `9021052005`, `thiethinh.nguyen@example.com`, chưa ĐK `LotuStudents`)
  - `usr_reg_sv_01` — `PHAM MINH TUAN` (20 tuổi, `minhtuan.sv@example.com`)
  - `usr_std_01` — `NGUYEN VAN BAO` (28 tuổi, Bạc, `vanbao.demo@example.com`)
  - `usr_reg_corp_01` — `HOANG THU TRANG` (33 tuổi, `trang.hoang@vietcombank.com.vn`)
  - `usr_reg_parent_01` — `DOAN QUOC HUNG` (48 tuổi, Vàng, `quochung.parent@example.com`)
- **Tài khoản chương trình & trạng thái (`PROGRAM_TEST`):**
  - `usr_stu_01` (`LOTUSTUDENTS: VERIFIED`), `usr_stu_pending_01` (`PENDING`), `usr_stu_expired_01` (`EXPIRED`)
  - `usr_yth_verified_01` (`LOTUSYOUTH: VERIFIED`), `usr_yth_01` (`PENDING`)
  - `usr_soc_01` (`LOTUSOCIATES: VERIFIED`, `@fpt.com`, tới 9 khách)
  - `usr_sen_01` (`SENIOR_60`, 65 tuổi, giảm 15% nội địa, check-in tại quầy)
- **Mã mẫu nội bộ khi kiểm thử:** OTP doanh nghiệp `123456`; mã KM `VNAWELCOME (-5%)`, `LOTUS2026 (-8%)`, `BSV2027 (-5%)`; PNR `VN8K2P` (`NGUYEN`), `VN4FPT` (`LE`), `VN60SR` (`PHAM`).

---

## 4. Bộ Tài liệu Hiện hành trong `docs/`

| File | Mô tả |
| :--- | :--- |
| **`docs/Tai_Lieu_Mo_Ta_Luong_Va_2_Ban_Toi_Uu_LotuStudents.html`** | **Tài liệu duy nhất:** nền trắng chữ đen, bố cục 1 cột đọc thuần (không link `<a>`, không `<script>`, không Mermaid), sơ đồ thực thể vẽ sẵn + **flow tuyến tính đối chiếu 3 luồng 6 chặng** phản ánh đúng 3 hệ thống mua vé VNA & Form `LotuSociates` đồng bộ; mở trực tiếp qua nút **`Tài liệu`**. |

---

## 5. Quy tắc Kỹ thuật Bắt buộc

1. **Hotlink ảnh VNA:** Mọi thẻ `<img>` trỏ về domain `vietnamairlines.com` / `booking.vietnamairlines.com` / `lotusociety.vietnamairlines.com` phải có `referrerPolicy="no-referrer"`.
2. **PowerShell 5.1 (Windows):** Không dùng `&&` hoặc `||`, tách lệnh bằng `;`. Luôn ghi file tiếng Việt UTF-8 bằng công cụ ghi file trực tiếp.
3. **Không AI Slop & không lộ thuật ngữ nội bộ:** Không icon trang trí kiểu AI, không emoji, không gradient cầu vồng, không đưa từ khóa dev/QA (`demo`, `DSM Studio`, `React`, `LocalStorage`, `Sabre`, `OCR`, `123456`) ra giao diện khách hàng thật.
4. **LocalStorage:** Khi thay đổi schema `DsmPlacements` trong `src/config/dsmLayoutConfig.ts`, luôn merge object mặc định trong `DemoControlContext.tsx`.
5. **Tài liệu nhúng `iframe[srcDoc]`:** Luôn giữ dạng đọc thuần (không link `<a href="#...">`, kèm `sandbox=""`) để tránh trình duyệt điều hướng về URL ứng dụng gây lồng web trong web.
6. **Git Remote & `.gitignore`:** Push/pull repo này luôn dùng SSH `git@github.com:thiet-hinh/demoairline.git` (tài khoản `thiet-hinh`; không dùng HTTPS vì Credential Manager đang gắn acc `thiethinh`). Không track `graphify-out/` hay dữ liệu thô/cache công cụ AI trên Git.
