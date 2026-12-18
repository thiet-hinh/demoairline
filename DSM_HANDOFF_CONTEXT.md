# DSM Handoff Context — Bản Demo Vietnam Airlines 1:1 & Hệ sinh thái LotuSociety

> **Tài liệu lưu toàn bộ ngữ cảnh kỹ thuật, hệ màu chuẩn và quy trình dịch chuyển bố cục.**
> Khi bắt đầu phiên làm việc tiếp theo (ngày mai hoặc mở session mới), chỉ cần yêu cầu AI đọc file này để khôi phục 100% ngữ cảnh và tiếp tục chỉnh sửa ngay.

---

## 1. Tổng quan & Trạng thái hiện tại (Snapshot 18/12/2026)

- **Workspace**: `C:\Users\HINH\Downloads\demo_lotustudent`
- **Stack**: React 18 + TypeScript + Vite + Tailwind CSS + React Router DOM v6 + Lucide React + `LocalStorage` (namespace `vna_sim_v1_*`). Không phụ thuộc backend, không gọi API thanh toán/đặt vé thật.
- **Trạng thái đã kiểm chứng**:
  - Đã đối chiếu DOM thật (`getComputedStyle`) và ảnh chụp toàn trang với website chính thức `https://www.vietnamairlines.com/vn/vi`.
  - `npm run build` (`tsc -b && vite build`) pass exit code `0`.
  - Kiểm thử trình duyệt ở chế độ mặc định `VNA_CURRENT`: `52/52` ảnh chính thức tải thành công (`brokenCount: 0`), `0` console error/warning, 6/6 menu flyout của Sidebar mở đúng kích thước/nội dung, dải 5 icon Dịch vụ bổ trợ hiển thị sắc nét và mở thanh sub-bar `#006885`.
- **Mục tiêu phiên tiếp theo (ngày mai)**:
  - Thiết kế thêm các phương án bố cục mới bằng cách **dịch chuyển một số chức năng chính từ bên trong Sidebar trái ra bên ngoài** (Header/Hero/Khung mua vé/Dock nổi...) để trình diễn cho phòng ban Digital Sales & Marketing (DSM).

---

## 2. Hệ thống Màu sắc, Typography & Quy tắc Hiển thị 1:1 VNA

- **Font chữ**: `'Open Sans', Helvetica, Arial, sans-serif` (cấu hình trong `src/index.css`).
- **Khung nội dung chuẩn (Content Grid)**: `max-w-[1340px] mx-auto px-4 sm:px-8 lg:px-12` (căn lề `48px` hai bên trên desktop, đồng nhất xuyên suốt từ `TopUtilityOverlay`, `#bookingSection`, các section trang chủ đến `Footer`).
- **Bảng mã màu chuẩn đã đo từ DOM thật của `vietnamairlines.com`**:
  - `#006885` (`rgb(0, 104, 133)`): Màu chủ đạo Sidebar trái (`w-[200px]` / thu gọn `w-[68px]`), nút CTA chính, tiêu đề cột Footer, 2 thanh header *Trọn vẹn trải nghiệm*, thanh sub-bar Dịch vụ bổ trợ, pill `vi` & nút giỏ hàng.
  - `#33869d` (`rgb(51, 134, 157)`): Nền hộp `LOTUSMILES` cuối Sidebar, nút thu gọn Sidebar (`28×28`, `rounded-[8px]`), đường kẻ ngang phân tách `#33869d` ở Footer.
  - `#005c76` (`rgb(0, 92, 118)`): Nút `Chat với NEO` (kèm hiệu ứng `shadow-[inset_0_0_12px_0_rgba(255,255,255,0.5)]`), viền pill tên thành phố (`Hà Nội, Việt Nam`).
  - `#cce1e7` (`rgb(204, 225, 231)`): Nền panel Flyout submenu (`w-[392px]`, `rounded-[12px]`), trạng thái active của item Sidebar, pill `Khứ hồi` active, nhãn `Tin nhanh`, dropdown `Phổ Thông`.
  - `#66a4b6` (`rgb(102, 164, 182)`): Đường gạch chân tiêu đề nhóm trong Flyout submenu.
  - `#f2f7f9` (`rgb(242, 247, 249)`): Nền 4 cột Footer & khu Giải thưởng, nền pill tên thành phố, tab đang chọn trong Login Popover.
  - `#014650` (`rgb(1, 70, 80)`): Chữ *Giải thưởng của Vietnam Airlines*.
  - `#c3820b` (`rgb(195, 130, 11)`): Chữ vàng trầm *bản sắc Việt* & viền khung câu chuyện `rounded-[45px]`.
  - `#dba410`: Nút vàng *Đăng ký* trên trang LotuSociety & điểm nhấn badge DSM.
  - `#292929` (chữ chính), `#525252` & `#656565` (chữ phụ / tab chưa chọn), `#d3d9da` (placeholder *Chọn điểm đến*), `#dcdcdc` (gạch chân ô sân bay/ngày/khách), `#bdbdbd` (viền input *Tìm kiếm* & E-Newsletter), `#a62c2a` (dấu `*` bắt buộc).

### 2 Quy tắc kỹ thuật bắt buộc khi dùng asset từ VNA
1. **Chống lỗi chặn hotlink**: Mọi thẻ `<img>` trỏ tới `https://www.vietnamairlines.com/...` **bắt buộc** phải có `referrerPolicy="no-referrer"`.
2. **Xử lý 5 icon Dịch vụ bổ trợ**: Các icon (`bag-2.svg`, `Seat%20Upgrade.svg`, `shopping-bag.svg`, `heart-tick.png`, `menu.png`) là icon nét trắng gốc của VNA → khi hiển thị trên nền trắng/sáng **bắt buộc** thêm class `invert` (`filter: invert(1)`); nếu đặt lên nền tối `#006885` thì bỏ `invert`.

---

## 3. Bản đồ Kiến trúc File Trọng tâm

| File | Vai trò chính |
|---|---|
| `src/config/vnaSidebarMenu.ts` | Cây dữ liệu thuần `VNA_SIDEBAR_MENU_TREE` gồm 7 mục gốc (`explore`, `buy`, `ancillary`, `journey`, `experience`, `lotusmiles`, `help`) và đầy đủ các mục con thật của VNA kèm `id` cố định. |
| `src/config/dsmLayoutConfig.ts` | Tập trung `VNA_ASSETS`, `VNA_HERO_SLIDES`, `DsmPlacements`, `HomepageSectionId`, `DsmLayoutState` và 3 preset `DSM_PRESETS` (`VNA_CURRENT`, `DSM_PROPOSAL_A`, `DSM_PROPOSAL_B`). |
| `src/contexts/DemoControlContext.tsx` | Quản lý state `dsmLayout` (`applyDsmPreset`, `updatePlacement`, `moveHomepageSection`, `toggleHomepageSection`, `toggleSidebarCollapsed`), lưu tự động vào `localStorage` key `vna_sim_v1_dsm_layout`. |
| `src/components/layout/DemoControlDrawer.tsx` | Nút nổi `DSM Studio` góc dưới-phải (có nút thu nhỏ hình con mắt) + Drawer 3 tab: `Bố cục & Vị trí`, `Tài khoản mẫu`, `Duyệt hồ sơ`. |
| `src/components/layout/VnaLeftSidebar.tsx` | Sidebar dọc `#006885`, Flyout `#cce1e7`, NEO Chatbot modal, hộp `LOTUSMILES` & Login Popover. |
| `src/components/layout/TopUtilityOverlay.tsx` | Thanh tiện ích trên-phải (`Tìm kiếm`, `vi`, Giỏ hàng). |
| `src/pages/Home/HomePage.tsx` | Hero banner 5 slide, `#bookingSection` nổi (`z-30` vượt backdrop spotlight), dải 5 icon + sub-bar `#006885`, section 1:1 **Các Chuyến Bay Được Ưa Thích Nhất** (12 đường bay + bộ lọc tuyến đường/ngân sách + nút `Mua ngay`), render động thứ tự block theo `dsmLayout.homepageSections`. |
| `src/components/search/FlightSearchWidget.tsx` | Khung tìm chuyến bay 5 tab chính (`Mua vé` với Focus Backdrop Spotlight, Progressive Disclosure 3 tầng, `Tìm kiếm gần đây`, nút `Tìm chuyến bay` gọn phải; `Quản lý đặt chỗ` 5 quick links; `Làm thủ tục` 3 chế độ radio; `Trạng thái chuyến bay`; `Tra cứu lịch bay`) + popovers trắng `AirportPopover`, `DualPriceCalendar`, `PassengerModal` 1:1 VNA. |
| `src/pages/Booking/AncillariesPage.tsx`, `ReviewBookingPage.tsx`, `PaymentSimPage.tsx`, `ConfirmationPage.tsx` | Đồng bộ trọn luồng checkout thường sau `/booking/availability/0` -> `/booking/cart` -> `/booking/passengers` -> `/booking/extras` -> `/booking/review` -> `/booking/payment` -> `/booking/confirmation/:pnr` dùng `BookingLayout` `#005f6e` / `#dbe6ea` / `#e6b441` 1:1 Sabre VNDX + banner chân trời động theo sân bay đến (`getVnaDestinationImageUrl`) & badge `"Có 11 người đang xem hành trình này."`. |
| `src/components/layout/Footer.tsx` | Footer 3 tầng 1:1 (`#f2f7f9` & `#33869d`); khi `activePreset === 'VNA_CURRENT'` chỉ hiện đúng 7 link gốc ở cột *Hỗ Trợ*. |
| `src/constants/routes.ts` | Toàn bộ hằng số đường dẫn `ROUTES`, hỗ trợ cả route rút gọn lẫn URL chính thức của VNA: `/vn/vi/buy-tickets-other-products/booking-and-manage-bookings/book-tickets`, `/booking/availability/0`, `/booking/flights`, `/lotusociety-portal`, `/booking/cart`, `/vn/vi/lotusmiles/my-account`, `/vn/vi/lotusmiles/lotusociety`. |
| `src/pages/Booking/BookTicketsPage.tsx` | 1:1 `book-tickets`: Breadcrumb `Mua vé & Quản lý đặt chỗ`, khung tìm vé mở rộng có `Tiền | Tiền và dặm | LotuSociety | Dặm bay`, 5 thẻ ảnh `Tìm hiểu thêm`. |
| `src/layouts/AccountLayout.tsx` | Shell 1:1 cho `lotusmiles/*` (ẩn greeting & 5-tab bar trên `/lotusociety` hub; hiện đầy đủ trên `my-account`, `my-profile`, `lotusociety-request`), Sidebar trái accordion `#006885`/`#cce1e7` + `LM_NAV_BANNER`. |
| `src/pages/Account/AccountOverviewPage.tsx` | 1:1 `lotusmiles/my-account`: Nền sóng xanh `CARD_R_BG` + thẻ `CARD_REGISTER` sen hồng + 6 hạng thẻ + `#dba410` `Lấy thưởng ngay` + SVG gauge `Dặm xét hạng` + `Dấu ấn của tôi` + `Ưu đãi của tôi` (card ngang nút `#006885`). |
| `src/pages/Account/ProfilePage.tsx` | 1:1 `lotusmiles/my-profile`: `Thông Tin Cá Nhân` với 4 card viền chuẩn (`Thông tin cá nhân` khóa xám, `Giấy tờ tùy thân`, `Địa chỉ thư tín`, `Thông tin liên hệ`). |
| `src/pages/Account/MyLotuSocietyPage.tsx` | 1:1 `lotusmiles/lotusociety` (grid 3 cột, nút `#d1a500` `text-[#333333]`) & `lotusociety-request?applicationCode=...` (`#e6eff2`, bảng `#cce1e7` `Thông tin hội viên`, `Ưu đãi khả dụng`, `[QUAY LẠI]`/`[MUA VÉ]` `#006885`). |
| `src/pages/LotuSociety/LotuSocietyPortalPage.tsx` | 1:1 `https://lotusociety.vietnamairlines.com/` (`/lotusociety-portal`): AppBar 53px + nền hoàng hôn + 3 tab `Mua vé | Quản lý đặt chỗ | Làm thủ tục` + chip `Tìm kiếm gần đây` + nút `Tìm chuyến bay` (`#b3b3b3` → `#006885`). |
| `src/layouts/BookingLayout.tsx` | Shell 1:1 Sabre VNDX (không sidebar trái): Tách bạch **Luồng mua thường** (logo `vn-logo.svg`, avatar đen, banner thành phố `SGN/small.jpg`) và **Luồng LotuStudent** (logo portal, avatar `#166987`, banner `default_bg.jpg`). |
| `src/pages/Booking/FlightResultsPage.tsx` | Tái hiện 1:1 **cả 2 luồng**: Luồng thường (3 cột giá `#005f6e` `PHỔ THÔNG`, `#cde4e1` `PHỔ THÔNG ĐẶC BIỆT`, `#e6b441` `THƯƠNG GIA` + badge `ghế còn lại`, `HIỂN THỊ BỘ LỌC`, `Ẩn ngày` giữa trên, thẻ giá dọc `rounded-[18px]`) và Luồng LotuStudent (cột `#005f6e`, 3 ảnh cabin + gạch giá gốc + `. LotuStudent: Tặng thêm 1 kiện.`). |
| `src/pages/Booking/ShoppingCartPage.tsx` | 1:1 `shopping_cart` (`/booking/cart`): `Lựa chọn của Quý khách`, `Tổng số tiền`, `ĐIỀN THÔNG TIN CHI TIẾT VỀ KHÁCH HÀNG`. |
| `src/pages/Booking/PassengerInfoPage.tsx` | 1:1 `passenger`: Form `Thông tin Hành khách` với khóa `Lock` cho chính chủ LotuSociety, `Thông tin bổ sung`, `Thông tin liên lạc` + nút vàng thêm email/SĐT, `XÁC NHẬN`. |
| `src/contexts/BookingContext.tsx` | Quản lý giỏ đặt vé, mặc định `tripType: 'ROUND_TRIP'` (*Khứ hồi*). |

---

## 4. Danh mục `id` các Chức năng chính trong `VNA_SIDEBAR_MENU_TREE`

Dùng các `id` dưới đây trong `src/config/vnaSidebarMenu.ts` khi muốn tách/nhân bản chức năng ra ngoài Sidebar:

- **Nhóm `explore` (*Khám Phá*)**:
  - `lotusociety` → `/lotusociety` (*Ưu đãi LotuSociety*)
  - `senior-offer` → `/special-offers/senior` (*Ưu đãi cho người cao tuổi*)
  - `monthly-offers` → `/booking/flights` (*Ưu đãi tháng*)
  - `routemap` → `/booking/flights` (*Mạng đường bay*)
- **Nhóm `buy` (*Mua vé*)**:
  - `book-tickets` → `/booking/flights` (*Mua vé*)
  - `manage-booking` → `/manage-booking` (*Quản lý đặt chỗ*)
  - `online-checkin` → `/manage-booking` (*Làm thủ tục*)
  - `voluntary-refund` → `/manage-booking` (*Tự nguyện hoàn & đổi vé*)
  - `involuntary-rebook` → `/manage-booking` (*Tự đổi chuyến bay*)
  - `fare-conditions` (modal thông tin điều kiện giá vé)
- **Nhóm `ancillary` (*Dịch vụ bổ trợ*)**:
  - `prepaid-baggage`, `advance-seat`, `upgrade-vna`, `sky-sofa`, `all-ancillary`
- **Nhóm `journey` (*Hành trình*)**:
  - `baggage-calculator` → `/lotusociety/lotustudents`
  - `checked-baggage` → `/lotusociety/lotustudents`
  - `checkin-online` → `/manage-booking`
  - `checkin-airport` → `/special-offers/senior`
  - `lotus-lounge`, `sky-priority`
- **Nhóm `lotusmiles` (*Lotusmiles*)**:
  - `lm-account` → `/account` (*Đăng ký và quản lý tài khoản*)
  - `lm-promo` → `/lotusociety` (*Tin tức khuyến mại*)
  - `cash-and-miles` → `/booking/flights` (*Mua vé bằng tiền và dặm*)
  - `lotusmall`, `lm-partnership` → `/lotusociety/lotusociates`

---

## 5. Quy trình 4 bước để Tạo Bố cục mới (Dịch chuyển chức năng ra ngoài Sidebar)

1. **Khai báo cờ & Preset (`src/config/dsmLayoutConfig.ts`)**:
   - Thêm thuộc tính mới vào interface `DsmPlacements` (ví dụ cờ bật thanh Quick-Nav ngang, mảng `extractedSidebarItemIds: string[]`, hoặc tạo preset mới như `DSM_PROPOSAL_C`).
   - Giữ nguyên giá trị mặc định trong `DSM_PRESETS.VNA_CURRENT` là `false` / rỗng để không ảnh hưởng bản gốc 1:1.
2. **Ẩn / lọc mục đã rút khỏi Sidebar (`src/components/layout/VnaLeftSidebar.tsx`)**:
   - Dựa trên cờ/danh sách `id` ở Bước 1, lọc các item tương ứng khỏi `VNA_SIDEBAR_MENU_TREE` khi dựng `navItems` (nếu muốn mô phỏng việc dời hẳn thay vì chỉ tạo lối tắt song song).
3. **Render tại vị trí đích mới bên ngoài Sidebar**:
   - Ví dụ: Thanh điều hướng ngang ở phần trên Hero (`TopUtilityOverlay.tsx`), Dock truy cập nhanh ngay phía trên hoặc dưới `#bookingSection` (`HomePage.tsx`), hoặc nhóm Tab/Chip trong `FlightSearchWidget.tsx`.
4. **Gắn nút chuyển đổi vào `DemoControlDrawer.tsx`**:
   - Thêm preset mới hoặc toggle vị trí vào tab `Bố cục & Vị trí` để đội DSM bật/tắt so sánh trực tiếp khi demo.
   - *Lưu ý kỹ thuật*: Khi thêm trường mới vào `DsmPlacements`, trong `DemoControlContext.tsx` nhớ merge object với `DSM_PRESETS.VNA_CURRENT.placements` lúc đọc từ `localStorage` (hoặc bấm nút **Reset Demo**) để tránh `undefined` trên trình duyệt đã lưu cache cũ.

---

## 6. Nghiệp vụ chuẩn VNA & Dữ liệu Test Demo

- **LotuSociety (3 chương trình thành viên)**:
  - **LotuStudents** (15–31 tuổi): Giảm 10%, tặng +01 kiện 23kg miễn phí, miễn phí đổi vé lần 1; áp dụng cho 01 hành khách (chính hội viên).
  - **LotusYouth** (12–25 tuổi): Giảm 10% nội địa & đến 10% quốc tế, chỉ cần CCCD/Hộ chiếu; áp dụng cho 01 hành khách.
  - **LotuSociates** (nhân viên doanh nghiệp): Xác thực OTP `123456`, hạn mức 10 vé/năm, đặt tối đa 9 hành khách.
- **Người cao tuổi (Từ 60 tuổi)**: **Không** nằm trong `LotuSociety`; giảm 15% giá vé nội địa ngay khi chọn loại hành khách *Người cao tuổi* trong khung tìm kiếm và **chặn làm thủ tục trực tuyến (Online Check-in)** — yêu cầu ra quầy sân bay đối chiếu CCCD/VNeID.
- **Dữ liệu mẫu có sẵn**:
  - Mật khẩu tài khoản mẫu: `Demo@123`.
  - Mã đặt chỗ (PNR): `VN8K2P` (`NGUYEN`), `VN4FPT` (`LE`), `VN60SR` (`PHAM`).
  - Mã khuyến mại: `VNAWELCOME` (-5%), `LOTUS2026` (-8%).
- **Lệnh chạy (Windows PowerShell 5.1 — không dùng `&&`, phân tách bằng `;`)**:
  - Dev server: `npm run dev -- --port 5173`
  - Build kiểm tra TypeScript: `npm run build`
