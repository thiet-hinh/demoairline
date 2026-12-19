# Handoff Context — Demo Vietnam Airlines & Tối ưu Luồng Ưu đãi Nhóm Khách hàng (LotuSociety)

> **Tài liệu lưu toàn bộ ngữ cảnh hiện hành của dự án.** Khi mở phiên làm việc mới, chỉ cần yêu cầu đọc file này (kèm `graphify-out/GRAPH_REPORT.md` và các tài liệu liên quan trong `docs/`) để khôi phục 100% trạng thái mà không bị lẫn thông tin cũ.

---

## 1. Tổng quan & Trạng thái Kiểm chứng Mới nhất (Snapshot 20/12/2026 — 03:02)

- **Workspace:** `C:\Users\HINH\Downloads\demo_lotustudent`
- **Stack:** React 18 + TypeScript + Vite 6/7 + Tailwind CSS + React Router DOM v6 + Lucide React + `LocalStorage` (`vna_sim_v1_*`). Không backend thật, không kết nối API đặt vé hay thanh toán thật.
- **Khởi chạy nhanh:** Chạy `start.bat` hoặc `npm run dev -- --port 5173`.
- **Trạng thái kiểm chứng gần nhất:**
  - `npm run build` (`tsc -b && vite build`): **pass exit code `0`** (`dist/assets/index-D7srkV_o.js` — `759.83 kB`, build trong `3.45s`).
  - Quét icon trang trí kiểu AI trên `src/**/*.tsx`: **0** kết quả (`Sparkles`, `HeartHandshake`, `GraduationCap`, `ShieldAlert`, `ShieldCheck`, `Flame`, `Zap`, `Bug`, `SlidersHorizontal`, `LayoutGrid`, `Award`).
  - Đã xóa sạch thư mục hình sơ đồ cũ `docs/diagrams/` và bản tạm `De_Xuat_Tinh_Gon_Luong_Tim_Dang_Ky_Va_Mua_Nhanh_VNA_v2.docx`, không còn file lock Word (`~$...`) trong `docs/`.
  - `graphify-out/`: Đã rebuild AST mới nhất (`462 nodes, 1815 edges, 17 communities`).
- **Định hướng cốt lõi đã chốt:** Không thiên vị 1 chương trình đơn lẻ (như chỉ treo banner Sinh viên ở Trang chủ hay gắn nhãn `LotuStudents` ở hộp tài khoản góc trái). Toàn bộ trải nghiệm gom về **01 luồng dùng chung dạng tick chọn** qua 3 chặng: **Tìm → Đăng ký giấy tờ → Mua nhanh**.

---

## 2. Ba Chế độ `Bản Cũ | Bản Mới 1 | Bản Mới 2` & Bảng `Tùy chỉnh`

Thanh nổi góc dưới-phải gồm **`Bản Cũ | Bản Mới 1 | Bản Mới 2 | Tùy chỉnh | Ẩn`**. Bảng điều khiển [DemoControlDrawer.tsx](./src/components/layout/DemoControlDrawer.tsx) đã thu gọn còn **3 tab phẳng**: `Tick chọn cải tiến` | `Tài khoản` | `Duyệt hồ sơ` (toàn bộ tùy chọn bố cục phụ & chuyển nhanh màn hình gom trong `<details>`, chỉ giữ icon `X` đóng hộp thoại).

| Chế độ (`DsmPresetId`) | Cờ `DsmPlacements` nổi bật | Hành vi thực tế trên Web |
| :--- | :--- | :--- |
| **`Bản Cũ` (`VNA_CURRENT`)** | Tắt toàn bộ cờ cải tiến; `sidebarPlacementMode: 'HIDDEN_L3'` | Giữ hiện trạng đối chiếu: ẩn tầng 3 menu, form đăng ký 15 mục, trang ưu đãi tĩnh luôn kêu gọi đăng ký, bảng chuyến bay 1 cột + 3 ảnh khoang bay ở luồng LotuSociety. |
| **`Bản Mới 1` (`DSM_OPTIMIZED_NEW`)** | `sidebarPlacementMode: 'LOTUSMILES_SUBMENU'`, `lotuSocietyInlineToggle: true`, `bookingAlwaysExpanded: true`, `showHeroValueBanner: false`, `enableQuickReserveRegister: true`, `showNotificationCenter: true`, `enableSmartSessionRecovery: true`, `enableClientImageCheck: true` | Mở sẵn Ngày bay & Hành khách (nhãn 60+ `-15%`); thêm ô checkbox **"Áp dụng ưu đãi theo nhóm khách hàng"** (4 nhóm phẳng, tự ghi chú nhóm đã kích hoạt khi đăng nhập). Trang chương trình thích ứng 3 trạng thái. Đăng ký nhanh 5 mục chuẩn IATA tại `/enroll-new`. Ngăn kéo `FastTrackEnrollDrawer` xác thực tại chỗ + lọc ảnh mờ HTML5 Canvas (`< 0,5s`). Bảng **3 khoang ngang chuẩn VNA**, tối đa 01 thanh ngữ cảnh, khôi phục phiên SSO 1 chạm, Chuông thông báo, link mời bạn (`>= 2` khách), giảm 50% hành lý/ghế & mã mua lại `-20%`. |
| **`Bản Mới 2` (`DSM_OPTIMIZED_V2`)** | Kế thừa toàn bộ `Bản Mới 1` và bật thêm: `enableUnifiedDualPrice: true`, `enableInlinePassengerVerify: true`, `enableConditionalPnrHold: true` | **Đã tối ưu sạch ngày 20/12/2026:** (1) Giữ nguyên **bảng 3 khoang ngang chuẩn VNA** (`PHỔ THÔNG` \| `PHỔ THÔNG ĐẶC BIỆT` \| `THƯƠNG GIA`), hiện giá gốc gạch ngang cạnh nhãn `Giá ưu đãi` / `Giá tham chiếu` ngay trên từng khoang (bỏ layout 1 cột & 3 ảnh quảng cáo khoang bay); thanh ngữ cảnh bỏ nút đặc `Xác thực ngay` xung đột, dùng link mảnh `Xác thực sớm`. (2) `ShoppingCartPage` dùng thẻ phẳng trung tính phân biệt khách chưa đăng nhập vs đã đăng nhập. (3) **`PassengerInfoPage`:** tự điền Hành khách #1 khi đã đăng nhập; khách chưa có tài khoản (`!currentUser`) được **kích hoạt nhanh thẻ Bông Sen Vàng ngay từ 5 thông tin đã nhập tại Hành khách #1** (không rời trang, báo rõ nếu trùng email và mở hộp đăng nhập). (4) **`DocumentUploadVerifier`:** tải ảnh trước để **OCR tự điền ngược** cho cả `LOTUSTUDENTS` (`Trường / Cơ sở đào tạo` + `Ngày hết hạn`) và `LOTUSYOUTH` (`Số CCCD / Hộ chiếu` + `Ngày hết hạn`, đồng bộ ngược qua `onOcrExtracted`); tách riêng dải tệp mẫu kiểm thử trung tính ở đầu form, gỡ `<select>` *"Kịch bản kết quả xác thực OCR"* khỏi lưới nhập liệu. (5) **`ReviewBookingPage` / `PaymentSimPage` / `ConfirmationPage`:** thẻ trắng phẳng `#005f6e` (gỡ nền gradient & chữ vàng chói); giữ chỗ PNR `12–24 giờ` (`HOLD_PENDING_VERIFY`) kèm 4 chốt chặn `[Đạt]`/`[Chưa đạt]` (Email/SĐT hợp lệ, tối đa 01 mã giữ chờ duyệt/hội viên, ảnh đạt định dạng, bay cách `>= 48h`); duyệt ưu tiên `P1` (`1–2h`); từ chối vẫn giữ ghế để nộp lại `01 lần` hoặc đổi cùng PNR sang `LotusYouth (-10%)` / Giá phổ thông (sửa nhãn động, chỉ hiện ô tên trường cho `LOTUSTUDENTS`). |

---

## 3. Kiến trúc Trang Thích ứng 3 Trạng thái, Component Dùng chung & 11 Tài khoản Kiểm thử

### 3.1. Component & trang trọng tâm đã đồng bộ
- **`src/components/booking/ProgramQuickBookingBox.tsx`:** Hộp tìm & mua vé ưu đãi dùng chung cho `target: { type: 'PROGRAM', programCode } | { type: 'SENIOR_60' }` và `statusMode: 'VERIFIED' | 'PREVIEW'`. Tái sử dụng SVG gốc `VNA_ASSETS` + `AirportPopover` + `DualPriceCalendar` + `PassengerModal` (khóa `01 Hành khách (Chính chủ)` kèm copy link mời bạn cho `LOTUSTUDENTS`/`LOTUSYOUTH`; mở chọn nhiều khách cho `LOTUSOCIATES`/`SENIOR_60`).
- **`src/pages/LotuSociety/ProgramDetailPage.tsx` (`/lotusociety/:slug`):** Ở Bản Mới 1 & 2 tự đổi theo 3 trạng thái cho cả 3 chương trình (chuẩn hóa dải 4 thẻ quyền lợi): **`VERIFIED`** ẩn nút & hướng dẫn đăng ký 4 bước, đặt `ProgramQuickBookingBox` ngay đầu thân trang kèm hạn hiệu lực & link quản lý; **`PENDING`** hiện trạng thái + hộp xem trước/giữ chỗ 12–24h (khi bật giá kép); **`REJECTED`/`UPLOAD_UNKNOWN`/`EXPIRED`** nêu lý do + mở `FastTrackEnrollDrawer` cập nhật tại chỗ; **Chưa đăng ký** hiện quyền lợi + xem trước giá tham chiếu.
- **`src/pages/LotuSociety/SeniorOfferPage.tsx`:** Nhúng thẳng `ProgramQuickBookingBox` (`SENIOR_60`) ngay dưới phần mở đầu ở Bản Mới 1 & 2 (không ép chặng mặc định `HAN → SGN`).
- **`src/pages/LotuSociety/LotuSocietyHubPage.tsx`:** Thêm banner nhận diện nhanh hội viên đã kích hoạt; thẻ đã duyệt có nút `Mua vé ngay` trỏ thẳng `/lotusociety/:slug` và `Quản lý hồ sơ` tới `/account/lotusociety/:slug`; thẻ chưa duyệt mở `FastTrackEnrollDrawer` tại chỗ.
- **`src/pages/Account/MyLotuSocietyPage.tsx`:** Mode A sửa nút `Mua vé` nhảy thẳng `/lotusociety/:slug`; Mode B thêm nút `Mua vé ưu đãi ngay` trên dải trạng thái, nhúng `ProgramQuickBookingBox` khi `VERIFIED`, và mở khóa nút đáy thành `TÌM CHUYẾN & GIỮ CHỖ 24H` khi `PENDING` (nếu bật giữ chỗ).
- **`src/components/search/FlightSearchWidget.tsx` & `src/pages/Booking/BookTicketsPage.tsx`:** Tự nối `(Đã kích hoạt <Tên chương trình>)` cạnh ô checkbox `"Áp dụng ưu đãi theo nhóm khách hàng"` khi hội viên đã xác thực đăng nhập.
- **`src/components/layout/TopUtilityOverlay.tsx` & `src/layouts/AccountLayout.tsx`:** `variant="embedded"` căn thẳng cụm `[Tìm kiếm] [Chuông] [vi] [Giỏ hàng]` với thanh tab & lời chào hội viên; hộp **Thông báo** neo mép phải, mũi nhọn căn giữa Chuông, giao diện sáng gọn, tự đóng khi click ngoài hoặc nhấn `Esc`.
- **`src/components/layout/VnaLeftSidebar.tsx` & `src/config/vnaSidebarMenu.ts`:** Đã **gỡ hoàn toàn tag chương trình đơn lẻ** khỏi hộp tài khoản góc dưới-trái; mục `Khám Phá → Ưu đãi` thống nhất `"Ưu đãi theo nhóm khách hàng (LotuSociety)"`; nhóm con `LotuSociety` trong `Lotusmiles` (và `Header.tsx`) chỉ ghi tên gọn không giải thích thừa: `LotuStudents`, `LotusYouth`, `LotuSociates`. Thay chuỗi `"DSM Studio"` hiển thị cho người dùng thành `"Tùy chỉnh"`.
- **`src/services/flightPricingEngine.ts` & `src/contexts/BookingContext.tsx`:** Hỗ trợ `previewProgramCode` đa nhóm; giữ nguyên `selectedProgramCode` khi chưa xác thực (dùng `prevAccountIdRef`); tổng quát hóa giữ chỗ/duyệt tay/nộp lại cho cả `LOTUSTUDENTS` & `LOTUSYOUTH`.

### 3.2. Dữ liệu kiểm thử (`src/mocks/personas.ts`, mật khẩu chung: `Demo@123`)
- **Nhóm 1 — Tài khoản thường chưa ĐK LotuSociety (`REGULAR_TEST`):**
  - `usr_reg_sv_01` — `PHAM MINH TUAN` (20 tuổi, `minhtuan.sv@example.com`) — đủ cả `LotuStudents` & `LotusYouth`.
  - `usr_std_01` — `NGUYEN VAN BAO` (28 tuổi, Bạc, `vanbao.demo@example.com`) — đủ `LotuStudents`, quá tuổi `Youth`, đủ `BSV2027 (-5%)`.
  - `usr_reg_corp_01` — `HOANG THU TRANG` (33 tuổi, Đăng ký > 4 tháng, `trang.hoang@vietcombank.com.vn`) — test OTP `123456` & `BSV2027 (-5%)`.
  - `usr_reg_parent_01` — `DOAN QUOC HUNG` (48 tuổi, Vàng, `quochung.parent@example.com`) — test mua thường / phụ huynh.
- **Nhóm 2 — Tài khoản chương trình & trạng thái (`PROGRAM_TEST`):**
  - `usr_stu_01` — `NGUYEN MINH KHOA` (21 tuổi, `LOTUSTUDENTS: VERIFIED`).
  - `usr_stu_pending_01` — `VU NGOC ANH` (18 tuổi, `LOTUSTUDENTS: PENDING`).
  - `usr_stu_expired_01` — `DANG GIA BAO` (23 tuổi, `LOTUSTUDENTS: EXPIRED`).
  - `usr_yth_verified_01` — `BUI PHUONG THAO` (22 tuổi, `LOTUSYOUTH: VERIFIED`).
  - `usr_yth_01` — `TRAN KHANH LINH` (19 tuổi, `LOTUSYOUTH: PENDING`).
  - `usr_soc_01` — `LE HOANG NAM` (34 tuổi, `LOTUSOCIATES: VERIFIED`, `@fpt.com`, tới 9 khách/lần).
  - `usr_sen_01` — `PHAM DUC THO` (65 tuổi, Titan, `SENIOR_60`: giảm 15% nội địa, bắt buộc check-in tại quầy).
- **Mã mẫu khác:** OTP doanh nghiệp `123456` (`@fpt.com`, `@viettel.com.vn`, `@vietcombank.com.vn`, `@vnpt.vn`...); mã khuyến mại `VNAWELCOME (-5%)`, `LOTUS2026 (-8%)`, `BSV2027 (-5%)`; PNR có sẵn `VN8K2P` (`NGUYEN`), `VN4FPT` (`LE`), `VN60SR` (`PHAM`).

---

## 4. Bộ Tài liệu Hiện hành trong `docs/` (Đã dọn sạch `docs/diagrams/`)

| File | Trạng thái & Mô tả ngắn |
| :--- | :--- |
| **`docs/Tai_Lieu_Mo_Ta_Luong_Va_2_Ban_Toi_Uu_LotuStudents.html`** | **Mới thiết kế lại (20/12/2026, UTF-8):** Phong cách **nền trắng chữ đen tối giản** (không gradient, không badge màu, không AI slop), mục lục trái cố định, bảng & sơ đồ khối đơn sắc dễ đọc, mã Mermaid thu gọn để sao chép, tối ưu in PDF (`Ctrl+P`). |
| **`docs/Tai_Lieu_Mo_Ta_Luong_Va_2_Ban_Toi_Uu_LotuStudents.md`** | **Đồng bộ 100% (20/12/2026, UTF-8)** với bản HTML và code `Bản Mới 1` / `Bản Mới 2` mới nhất. |
| **`docs/De_Xuat_Tinh_Gon_Luong_Tim_Dang_Ky_Va_Mua_Nhanh_VNA.docx`** | **Báo cáo tinh gọn trình bày nhanh (20/12/2026):** `3` trang A4 cân đối, **`0` ảnh nhúng**, `score: 100/100`, `0` lỗi XML, đã render & kiểm tra trực quan qua Word COM. |
| **`docs/Tai_Lieu_Trinh_Bay_Luong_Va_De_Xuat_Cai_Tien_LotuStudents.docx`** | **Báo cáo đầy đủ LotuStudents 2027 (20/12/2026):** `5` trang A4 cân đối, **`0` ảnh nhúng**, `score: 100/100`, `0` lỗi XML, thay toàn bộ ảnh cũ bằng bảng tóm tắt luồng chữ sạch, đã kiểm tra trực quan qua Word COM. |
| `docs/Tai_Lieu_De_Xuat_Cai_Tien_Cac_Chuong_Trinh_Dinh_Danh_Va_Luong_Mua_Ve_VNA_2027.docx` | Bản cũ ngày 20/12/2026 00:22 (còn hình cũ, chưa tạo lại vì lúc trước bị mở khóa trong Word). Hiện đã hết lock — nếu cần cập nhật lại bản này không dùng hình cũ thì thực hiện bằng MCP `office-automation`. |
| `docs/De_Xuat_Toi_Uu_Luong_Dang_Ky_Va_Mua_Ve_LotuSociety_DSM.docx` & `docs/Ma_Tran_So_Sanh_Luong_DSM_BanChot.xlsx` | Bộ tài liệu KPI & ma trận Excel 5 sheet tham chiếu gốc (ngày 19/12/2026). |

---

## 5. Quy tắc Kỹ thuật & Biên soạn Tài liệu Bắt buộc

1. **Hotlink ảnh VNA:** Mọi thẻ `<img>` trỏ về domain `vietnamairlines.com` / `booking.vietnamairlines.com` / `lotusociety.vietnamairlines.com` bắt buộc có `referrerPolicy="no-referrer"`.
2. **PowerShell 5.1 (Windows):** Không dùng `&&` hoặc `||`, tách lệnh bằng `;`. Khi tìm text đệ quy dùng `Get-ChildItem -Recurse -Filter "*.tsx" | Select-String ...`.
3. **Chuẩn UTF-8:** Luôn ghi file có tiếng Việt qua công cụ ghi file trực tiếp (không dùng `Out-File` mặc định của PowerShell 5.1).
4. **Không AI Slop (Web & Tài liệu):** Không dùng icon trang trí kiểu AI (`Sparkles`, `Flame`, `Zap`, `ShieldCheck`, ...), không emoji, không nền gradient/badge cầu vồng sặc sỡ, không để lộ thuật ngữ nội bộ (`demo`, `DSM Studio`, `Bản Cũ/Mới`, `React`, `LocalStorage`, `Sabre`) trên giao diện người dùng cuối hoặc trong báo cáo nghiệp vụ.
5. **Quy tắc MCP `office-automation` (Word `.docx`):** Tuyệt đối không viết script `python-docx` rời. Với preset `corporate_a4`, tổng `col_widths_in` của mỗi bảng phải **`<= 6.25 in`** (printable width `6.27 in`). Chỉ dùng `**bold**` (không `*italic*` lẻ). Luôn chạy `docx_analyze_document` (`score: 100`) → `office_validate_file` (`valid: true`) → `office_convert_and_render` (`refresh_source_fields: true`) → kiểm tra trực quan PNG → `office_manage_backups(action="purge")`.
6. **LocalStorage:** Khi thay đổi schema `DsmPlacements` trong `src/config/dsmLayoutConfig.ts`, luôn merge object mặc định trong `DemoControlContext.tsx`.

---

## 6. Tóm tắt Các Mốc Quyết định Chính (Lịch sử Yêu cầu)

1. Lược bỏ báo cáo dài dòng, số liệu doanh thu/ngày công dư thừa và đề xuất thiên vị riêng 1 nhóm; tập trung 1 luồng dùng chung **Tìm → Đăng ký giấy tờ → Mua nhanh**.
2. Chuyển toàn bộ cải tiến trên Web & bảng `Tùy chỉnh` sang dạng **tick chọn (`checkbox`)**, gỡ sạch icon kiểu AI và nhãn nội bộ.
3. Sửa cụm tiện ích & hộp **Thông báo** ở màn hình Tài khoản (`variant="embedded"`, neo mép phải, không bị cắt); bỏ tag chương trình ở hộp tài khoản góc dưới-trái; rút gọn menu `Lotusmiles` thành tên ngắn (`LotuStudents`, `LotusYouth`, `LotuSociates`).
4. Chuyển các trang `/lotusociety/:slug`, `SeniorOfferPage`, `LotuSocietyHubPage`, `MyLotuSocietyPage` sang **thích ứng 3 trạng thái** kèm `ProgramQuickBookingBox` để hội viên đã xác thực mua vé ngay.
5. Tối ưu lại **`Bản Mới 2`** (giữ bảng 3 khoang ngang kèm giá gốc gạch ngang, kích hoạt nhanh BSV tại Hành khách #1, OCR tự điền ngược cho cả Sinh viên & Khách trẻ, giao diện phẳng), thiết kế lại `Tai_Lieu_Mo_Ta_Luong_Va_2_Ban_Toi_Uu_LotuStudents.html` **nền trắng chữ đen (UTF-8)**, xóa toàn bộ hình sơ đồ cũ `docs/diagrams/` và đồng bộ lại 2 báo cáo Word không hình AI slop.
