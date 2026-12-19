# Graph Report - demo_lotustudent  (2026-12-20)

## Corpus Check
- 84 files · ~117,263 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 2, .css 1, .bat 1)

## Summary
- 462 nodes · 1815 edges · 17 communities (15 shown, 2 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 17 edges (avg confidence: 0.93)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `30c686a9`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- react
- LotuSocietyContext.tsx
- FlightResultsPage.tsx
- useDemoControl
- LotuSociety Ecosystem
- package.json
- compilerOptions
- DemoControlContext.tsx
- Đặc tả Luồng Đăng ký đến Mua vé LotuStudents & 2 Bản Tối ưu trên Hệ thống Hiện hữu Vietnam Airlines
- 2. Cải tiến Toàn diện các Chương trình Định danh Khác (2027)
- Tai_Lieu_Trinh_Bay_Luong_Va_De_Xuat_Cai_Tien_LotuStudents_45bf419e.md
- De_Xuat_Toi_Uu_Luong_Dang_Ky_Va_Mua_Ve_LotuSociety_DSM_60ce505c.md
- De_Xuat_Tinh_Gon_Luong_Tim_Dang_Ky_Va_Mua_Nhanh_VNA_1012558e.md
- Ma_Tran_So_Sanh_Luong_DSM_BanChot_ec2828a9.md
- Kế hoạch triển khai LotuStudents 2027_317cb663.md

## God Nodes (most connected - your core abstractions)
1. `useDemoControl()` - 82 edges
2. `useAuth()` - 59 edges
3. `react` - 56 edges
4. `useBooking()` - 52 edges
5. `lucide-react` - 41 edges
6. `react-router-dom` - 35 edges
7. `useLotuSociety()` - 35 edges
8. `formatDateVN()` - 35 edges
9. `ROUTES` - 34 edges
10. `getTodayISO()` - 30 edges

## Surprising Connections (you probably didn't know these)
- `2.2. 6 cải tiến trọng tâm & đánh đổi` --references--> `FastTrackEnrollDrawer()`  [INFERRED]
  docs/Tai_Lieu_Mo_Ta_Luong_Va_2_Ban_Toi_Uu_LotuStudents.md → src/components/booking/FastTrackEnrollDrawer.tsx
- `2.3. Đặc tả tuần tự 9 bước (OPT1-01 đến OPT1-09)` --references--> `FastTrackEnrollDrawer()`  [INFERRED]
  docs/Tai_Lieu_Mo_Ta_Luong_Va_2_Ban_Toi_Uu_LotuStudents.md → src/components/booking/FastTrackEnrollDrawer.tsx
- `2.2. 6 cải tiến trọng tâm & đánh đổi` --references--> `ProgramQuickBookingBox()`  [INFERRED]
  docs/Tai_Lieu_Mo_Ta_Luong_Va_2_Ban_Toi_Uu_LotuStudents.md → src/components/booking/ProgramQuickBookingBox.tsx
- `2.3. Đặc tả tuần tự 9 bước (OPT1-01 đến OPT1-09)` --references--> `ProgramQuickBookingBox()`  [INFERRED]
  docs/Tai_Lieu_Mo_Ta_Luong_Va_2_Ban_Toi_Uu_LotuStudents.md → src/components/booking/ProgramQuickBookingBox.tsx
- `VerificationStatusCard()` --calls--> `formatDateVN()`  [EXTRACTED]
  src/components/loyalty/VerificationStatusCard.tsx → src/utils/dateUtils.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **DSM Dynamic Layout & Sidebar Extraction Architecture** — dsm_handoff_context_dsm_layout_config, dsm_handoff_context_demo_control_context, dsm_handoff_context_dsm_studio, dsm_handoff_context_vna_left_sidebar, dsm_handoff_context_vna_sidebar_menu [EXTRACTED 1.00]
- **LotuSociety Membership Programs** — dsm_handoff_context_lotusociety, dsm_handoff_context_lotustudents, dsm_handoff_context_lotusyouth, dsm_handoff_context_lotusociates [EXTRACTED 1.00]
- **Sabre VNDX Booking & Checkout Flow** — dsm_handoff_context_flight_search_widget, dsm_handoff_context_booking_context, dsm_handoff_context_booking_layout, dsm_handoff_context_flight_results_page [INFERRED 0.85]

## Communities (17 total, 2 thin omitted)

### Community 0 - "react"
Cohesion: 0.09
Nodes (46): lucide-react, react, react-router-dom, FOOTER_COLUMNS, BrandLogo(), BrandLogoProps, InfoModalContent, InfoPreviewModal() (+38 more)

### Community 2 - "LotuSocietyContext.tsx"
Cohesion: 0.15
Nodes (27): FastTrackEnrollDrawer(), FastTrackEnrollDrawerProps, PROGRAM_TABS, CorporateOtpVerifier(), CorporateOtpVerifierProps, DocumentUploadVerifier(), DocumentUploadVerifierProps, OcrExtractedPayload (+19 more)

### Community 3 - "FlightResultsPage.tsx"
Cohesion: 0.07
Nodes (76): ProgramQuickBookingBox(), ProgramQuickBookingBoxProps, QuickBookingTarget, AirportPopover(), AirportPopoverProps, DualPriceCalendar(), DualPriceCalendarProps, FlightSearchWidget() (+68 more)

### Community 4 - "useDemoControl"
Cohesion: 0.15
Nodes (47): LoginModal(), BookingPortalFooter(), StickyPriceSummary(), ToastContainer(), DemoControlDrawer(), DemoDisclaimerBar(), Header(), TopUtilityOverlay() (+39 more)

### Community 5 - "LotuSociety Ecosystem"
Cohesion: 0.08
Nodes (35): AccountLayout, BookingContext, BookingLayout, DemoControlContext, dsmLayoutConfig, DSM Studio (DemoControlDrawer), FlightResultsPage, FlightSearchWidget (+27 more)

### Community 6 - "package.json"
Cohesion: 0.08
Nodes (29): dependencies, lucide-react@^0.468.0, react@^18.3.1, react-dom@^18.3.1, react-router-dom@^6.28.0, devDependencies, autoprefixer@^10.4.20, postcss@^8.4.49 (+21 more)

### Community 7 - "compilerOptions"
Cohesion: 0.11
Nodes (17): compilerOptions, allowImportingTsExtensions, isolatedModules, jsx, lib, module, moduleDetection, moduleResolution (+9 more)

### Community 10 - "DemoControlContext.tsx"
Cohesion: 0.10
Nodes (32): App(), AuthContext, AuthContextValue, AuthProvider(), mergeSeedById(), RegisterPayload, BAGGAGE_OPTIONS, BookingContext (+24 more)

### Community 11 - "Đặc tả Luồng Đăng ký đến Mua vé LotuStudents & 2 Bản Tối ưu trên Hệ thống Hiện hữu Vietnam Airlines"
Cohesion: 0.09
Nodes (21): 0.1. Bài toán kinh doanh & bối cảnh 2026–2027, 0.2. Bản đồ 6 phân hệ hiện hữu được kế thừa, 0.3. Quy tắc nghiệp vụ bất biến & lý do giữ OCR + Người duyệt, 0. Tổng quan & Nguyên tắc Thiết kế Dùng chung, 1.1. Đặc tả tuần tự 12 bước (AS-01 đến AS-12), 1.2. 8 điểm nghẽn hiện trạng & dẫn chứng, 1.3. Sơ đồ 1 — Luồng Hiện tại (Mermaid), 2.1. Phạm vi & ranh giới kỹ thuật (5–8 ngày công) (+13 more)

### Community 12 - "2. Cải tiến Toàn diện các Chương trình Định danh Khác (2027)"
Cohesion: 0.18
Nodes (10): 1.1. Bức tranh kết quả năm 2026 và mục tiêu trực tuyến năm 2027, 1.2. Đánh giá chuyên sâu: Nên đặt dưới Lotusmiles hay trong mục con của Lotusmiles?, 1. Bối cảnh 2027 và Quyết định Vị trí trên Thanh Điều hướng Trái, 2.1. LotusYouth (Khách trẻ 12–25 tuổi — Doanh thu 2026: ~1 tỷ VNĐ), 2.2. LotuSociates & Tích hợp Industrial Fare (Mục tiêu Online 2027: 6 tỷ → 300 tỷ VNĐ), 2.3. Hội viên Bông Sen Vàng — Lotusmiles (Mục tiêu Online 2027: 95 tỷ → 250 tỷ VNĐ), 2.4. Người cao tuổi (60+) & LotusTIC / Khung Mở rộng Hiệp hội 2027, 2. Cải tiến Toàn diện các Chương trình Định danh Khác (2027) (+2 more)

### Community 13 - "Tai_Lieu_Trinh_Bay_Luong_Va_De_Xuat_Cai_Tien_LotuStudents_45bf419e.md"
Cohesion: 0.25
Nodes (7): 1. Luồng Hiện tại và Lý do Giữ OCR + Nhân viên Duyệt thủ công, 2. Tóm tắt 8 Bất cập Chính Cản trở Mục tiêu 2027, 3.1. Phương án 1 — Tiếp cận dùng chung, thích ứng trạng thái và xác thực tại chỗ (5–8 ngày công), 3.2. Phương án 2 — Bảng giá 3 khoang kép, kích hoạt tại chỗ, OCR tự điền và giữ chỗ PNR 12–24 giờ (15–25 ngày công), 3. Đề xuất 2 Phương án Cải tiến trên Hệ thống Sẵn có, 4. So sánh Tổng hợp và Lộ trình Triển khai 2027, PHÂN TÍCH LUỒNG ĐĂNG KÝ ĐẾN MUA VÉ LOTUSTUDENTS VÀ ĐỀ XUẤT 2 PHƯƠNG ÁN CẢI TIẾN NĂM 2027

### Community 14 - "De_Xuat_Toi_Uu_Luong_Dang_Ky_Va_Mua_Ve_LotuSociety_DSM_60ce505c.md"
Cohesion: 0.22
Nodes (8): 1. Bối cảnh & 5 Phát hiện Thực tế về Hành vi Khách hàng Trẻ, 2.1. Tổng quan 6 Cải tiến Triển khai trên Web Demo 1:1, 2.2. Bảng 1A — KPI Rút gọn Thao tác trên Luồng Giao diện Chuẩn (UI/UX), 2.3. Bảng 1B — KPI Khắc phục Điểm gãy Kỹ thuật & Rào cản Nhóm bạn, 2. Đề xuất Nâng cấp Giao diện theo Nguyên tắc Bảo toàn Nhận diện VNA, 3. Chiến lược Kênh bán Trực tiếp & Truyền thông Gen Z cho DSM, 4. Hướng dẫn Trình diễn So sánh Bản Cũ vs Bản Mới trên Bản Demo, ĐỀ XUẤT TỐI ƯU LUỒNG ĐĂNG KÝ VÀ MUA VÉ LOTUSOCIETY (LOTUSTUDENTS & LOTUSYOUTH)

### Community 15 - "De_Xuat_Tinh_Gon_Luong_Tim_Dang_Ky_Va_Mua_Nhanh_VNA_1012558e.md"
Cohesion: 0.25
Nodes (7): 1. Điểm nghẽn cốt lõi của luồng hiện tại, 2.1. Chặng 1 — TÌM: Lối vào thống nhất, thích ứng trạng thái và thấy giá ngay, 2.2. Chặng 2 — ĐĂNG KÝ GIẤY TỜ: Kích hoạt tại chỗ và xác thực 1 cửa, 2.3. Chặng 3 — TIẾN HÀNH MUA NHANH: Giữ chỗ 12–24h và thanh toán liền mạch, 2. Thiết kế luồng cải tiến dùng chung (3 chặng), 3. Đối chiếu nhanh luồng hiện tại và luồng cải tiến dùng chung, ĐỀ XUẤT TINH GỌN LUỒNG TRẢI NGHIỆM DÙNG CHUNG: TÌM — ĐĂNG KÝ GIẤY TỜ — MUA VÉ NHANH

### Community 16 - "Ma_Tran_So_Sanh_Luong_DSM_BanChot_ec2828a9.md"
Cohesion: 0.33
Nodes (5): Sheet: 1A_KPI_LuongChuan_UI, Sheet: 1B_KPI_DiemGay_KyThuat, Sheet: 2_SoSanh_ChiTiet_Luong, Sheet: 3_KyThuat_UseInsider_SSO, Sheet: 4_KenhBan_Direct_GenZ

### Community 17 - "Kế hoạch triển khai LotuStudents 2027_317cb663.md"
Cohesion: 0.50
Nodes (3): Sheet: Kế hoạch chi tiết, Sheet: Timeline theo quý, Sheet: Tổng quan

## Knowledge Gaps
- **8 isolated node(s):** `AccountLayout`, `BookingContext`, `LotuSocietyPortalPage`, `ROUTES (routes.ts)`, `TopUtilityOverlay` (+3 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 144 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `LotuSocietyContext.tsx`, `FlightResultsPage.tsx`, `useDemoControl`, `package.json`, `DemoControlContext.tsx`?**
  _High betweenness centrality (0.072) - this node is a cross-community bridge._
- **What connects `AccountLayout`, `BookingContext`, `LotuSocietyPortalPage` to the rest of the system?**
  _8 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `react` be split into smaller, more focused modules?**
  _Cohesion score 0.09292412617220801 - nodes in this community are weakly interconnected._
- **Should `LotuSocietyContext.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.14509246088193456 - nodes in this community are weakly interconnected._
- **Should `FlightResultsPage.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.06521739130434782 - nodes in this community are weakly interconnected._
- **Should `useDemoControl` be split into smaller, more focused modules?**
  _Cohesion score 0.14745762711864407 - nodes in this community are weakly interconnected._
- **Should `LotuSociety Ecosystem` be split into smaller, more focused modules?**
  _Cohesion score 0.07539118065433854 - nodes in this community are weakly interconnected._