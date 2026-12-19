# Đặc tả Luồng Đăng ký đến Mua vé LotuStudents & 2 Bản Tối ưu trên Hệ thống Hiện hữu Vietnam Airlines

> **Phạm vi tài liệu:** Đặt trong khuôn khổ **luồng trải nghiệm dùng chung không thiên vị 1 nhóm khách hàng** (áp dụng thống nhất cho `LotuStudents`, `LotusYouth`, `LotuSociates` và `Người cao tuổi 60+`). Tài liệu chọn `LotuStudents` (15–31 tuổi) làm luồng đặc tả chi tiết xuyên suốt vì hội tụ đầy đủ nhất các bài toán nghiệp vụ: xác thực giấy tờ **OCR + Người duyệt thủ công**, quyền lợi **+01 kiện 23kg**, **miễn phí đổi vé lần đầu** và **giữ chỗ PNR tạm thời 12–24 giờ**.
>
> **Ngày cập nhật:** 20/12/2026 | **Chuẩn mã hóa:** UTF-8 | **Đồng bộ cùng:** Mã nguồn demo `demo_lotustudent` và bộ tài liệu trình bày trong `docs/`.

---

## Mục lục

- [0. Tổng quan & Nguyên tắc Thiết kế Dùng chung](#0-tổng-quan--nguyên-tắc-thiết-kế-dùng-chung)
  - [0.1. Bài toán kinh doanh & bối cảnh 2026–2027](#01-bài-toán-kinh-doanh--bối-cảnh-20262027)
  - [0.2. Bản đồ 6 phân hệ hiện hữu được kế thừa](#02-bản-đồ-6-phân-hệ-hiện-hữu-được-kế-thừa)
  - [0.3. Quy tắc nghiệp vụ bất biến & lý do giữ OCR + Người duyệt](#03-quy-tắc-nghiệp-vụ-bất-biến--lý-do-giữ-ocr--người-duyệt)
- [I. Luồng Hiện tại (AS-IS)](#i-luồng-hiện-tại-as-is)
  - [1.1. Đặc tả tuần tự 12 bước (AS-01 đến AS-12)](#11-đặc-tả-tuần-tự-12-bước-as-01-đến-as-12)
  - [1.2. 8 điểm nghẽn hiện trạng & dẫn chứng](#12-8-điểm-nghẽn-hiện-trạng--dẫn-chứng)
  - [1.3. Sơ đồ 1 — Luồng Hiện tại (Mermaid)](#13-sơ-đồ-1--luồng-hiện-tại-mermaid)
- [II. Bản Tối ưu 1 — Tiếp cận Dùng chung, Thích ứng Trạng thái & Xác thực Tại chỗ](#ii-bản-tối-ưu-1--tiếp-cận-dùng-chung-thích-ứng-trạng-thái--xác-thực-tại-chỗ)
  - [2.1. Phạm vi & ranh giới kỹ thuật (5–8 ngày công)](#21-phạm-vi--ranh-giới-kỹ-thuật-58-ngày-công)
  - [2.2. 6 cải tiến trọng tâm & đánh đổi](#22-6-cải-tiến-trọng-tâm--đánh-đổi)
  - [2.3. Đặc tả tuần tự 9 bước (OPT1-01 đến OPT1-09)](#23-đặc-tả-tuần-tự-9-bước-opt1-01-đến-opt1-09)
  - [2.4. Sơ đồ 2 — Bản Tối ưu 1 (Mermaid)](#24-sơ-đồ-2--bản-tối-ưu-1-mermaid)
- [III. Bản Tối ưu 2 — Bảng giá 3 Khoang Kép, Kích hoạt Tại chỗ, OCR Tự điền & Giữ chỗ PNR 12–24h](#iii-bản-tối-ưu-2--bảng-giá-3-khoang-kép-kích-hoạt-tại-chỗ-ocr-tự-điền--giữ-chỗ-pnr-1224h)
  - [3.1. Bài toán Bản 2 giải quyết & nâng cấp mới (20/12/2026)](#31-bài-toán-bản-2-giải-quyết--nâng-cấp-mới-20122026)
  - [3.2. 5 nâng cấp trọng tâm & 4 chốt chặn chống giữ ghế ảo](#32-5-nâng-cấp-trọng-tâm--4-chốt-chặn-chống-giữ-ghế-ảo)
  - [3.3. Đặc tả tuần tự 10 bước (OPT2-01 đến OPT2-10)](#33-đặc-tả-tuần-tự-10-bước-opt2-01-đến-opt2-10)
  - [3.4. Sơ đồ 3 — Bản Tối ưu 2 (Mermaid)](#34-sơ-đồ-3--bản-tối-ưu-2-mermaid)
- [IV. Ma trận Đối chiếu, Kiến trúc Kế thừa & Lộ trình 2 Pha](#iv-ma-trận-đối-chiếu-kiến-trúc-kế-thừa--lộ-trình-2-pha)

---

## 0. Tổng quan & Nguyên tắc Thiết kế Dùng chung

### 0.1. Bài toán kinh doanh & bối cảnh 2026–2027

Theo số liệu triển khai năm 2026 (Công văn 1905/TCTHK-TTBSP), doanh thu `LotuStudents` ước đạt **260 tỷ VNĐ**, trong đó kênh trực tuyến tăng mạnh từ **7 tỷ lên 70 tỷ VNĐ** (hơn 14.000 sinh viên đang hưởng chính sách, khoảng 2.000 hồ sơ mới/tháng tại gần 1.700 trường). Mục tiêu năm 2027 đưa doanh thu trực tuyến `LotuStudents` lên **200 tỷ VNĐ**, `LotuSociates` lên **300 tỷ VNĐ** và `Lotusmiles` lên **250 tỷ VNĐ**.

**Nguyên tắc giao diện thống nhất (cập nhật 20/12/2026):**
- **Không thiên vị 1 chương trình trên giao diện chung:** Không treo dải quảng cáo riêng của Sinh viên cố định dưới khung tìm vé Trang chủ, không ghim thêm mục cấp 1 thứ 8 gây tràn màn hình laptop phổ thông (`1366×768`), và không gắn nhãn chương trình đơn lẻ ở hộp tài khoản góc dưới trái.
- **Một đầu mối điều hướng rõ nghĩa:** Trong `Khám Phá → Ưu đãi` thống nhất 1 mục **Ưu đãi theo nhóm khách hàng (LotuSociety)**; trong mục con `Lotusmiles` đặt nhóm **LotuSociety** với tên ngắn gọn không kèm giải thích thừa (`LotuStudents`, `LotusYouth`, `LotuSociates`).
- **Thích ứng đúng trạng thái hồ sơ:** Hội viên đã xác thực phải được mua vé ngay tại trang chương trình và tài khoản, không bị đẩy ngược vào biểu mẫu đăng ký tĩnh.

### 0.2. Bản đồ 6 phân hệ hiện hữu được kế thừa

| Mã | Phân hệ hiện hữu | Vai trò trong luồng |
| :--- | :--- | :--- |
| **SYS-1** | AEM CMS (`vietnamairlines.com`) | Trang chủ, thanh điều hướng trái, khung tìm vé `#bookingSection`, trang chi tiết chương trình. |
| **SYS-2** | Lotusmiles CRM & SSO | Tạo hội viên hạng `Register`, chuẩn tên IATA (Họ / Đệm & Tên, `<= 25` ký tự in thẻ), cấp phiên SSO. |
| **SYS-3** | LotuSociety Verification & Admin Queue | Xét tuổi, tiếp nhận ảnh giấy tờ, chạy **OCR tầng 1** và đẩy hồ sơ ngoại lệ sang **Người duyệt tầng 2 (`SLA <= 24h`)**. |
| **SYS-4** | LotuSociety Sub-Portal | Cổng giá ưu đãi định danh (CUG) và chính sách hành khách chính chủ. |
| **SYS-5** | Sabre Digital Connect / VNDX | Tìm chuyến bay, tính thuế phí, thanh toán, xuất PNR/vé điện tử `738-...`, có sẵn nghiệp vụ **giữ chỗ trả sau (`TTL Hold`)**. |
| **SYS-6** | UseInsider CDP / MarTech | Đã nhúng sẵn trên website VNA; chạy Chuông thông báo, Web Push và link quay lại đúng chặng bay / thanh toán. |

### 0.3. Quy tắc nghiệp vụ bất biến & lý do giữ OCR + Người duyệt

- **LotuStudents (15–31 tuổi):** Giảm 10% giá mùa và thêm 10% giá chiến thuật (nội địa & quốc tế TQ34/TQ6); tặng **+01 kiện hành lý ký gửi 23kg**; miễn phí đổi vé lần đầu (ngày & chặng); miễn phí hoàn vé khi trượt thị thực; giảm đến 50% hành lý/ghế mua thêm; mã ưu đãi mua lại 20% sau chuyến bay đủ điều kiện. Khóa **01 khách chính chủ/PNR**; hiệu lực tối đa **18 tháng**. Cao điểm Hè/Tết giữ nguyên `+23kg` và `0đ đổi vé lần 1`.
- **Giấy tờ chấp nhận (2027):** Thẻ HS/SV còn hạn, **Thẻ sinh viên điện tử**, Giấy báo nhập học, Visa du học, Thư xác nhận khóa học `>= 3 tháng`, và ảnh **VNeID mức 2** (chứng minh tuổi kèm giấy tờ học tập).
- **Lý do bắt buộc giữ cả OCR + Người duyệt thủ công:** Khác với gói **Người cao tuổi (60+)** chỉ cần nhìn năm sinh trên CCCD tại quầy sân bay (khóa Online Check-in), `LotuStudents` không thể chứng minh tư cách sinh viên bằng CCCD, vẫn mở Online Check-in và hưởng `+23kg` suốt 18 tháng. Việt Nam chưa có API dữ liệu sinh viên quốc gia thống nhất, trong khi giấy tờ tân sinh viên/du học sinh rất đa dạng. Bỏ người duyệt sẽ đánh trượt oan khách thật; bỏ kiểm duyệt trước xuất vé sẽ gây thất thoát doanh thu. Thực tế năm 2026, OCR tự động xử lý gần 80% hồ sơ (~1 phút, mục tiêu 2027 `>= 85%`), phần còn lại do nhân viên kiểm duyệt thủ công và hậu kiểm 10%.

---

## I. Luồng Hiện tại (AS-IS)

### 1.1. Đặc tả tuần tự 12 bước (AS-01 đến AS-12)

| Mã bước | Giai đoạn | Mô tả chi tiết hiện trạng |
| :--- | :--- | :--- |
| `AS-01` | Tiếp cận | Vào Trang chủ `vietnamairlines.com`. Khung `#bookingSection` chỉ có 5 tab đặt vé thường, không có lựa chọn ưu đãi theo nhóm. |
| `AS-02` | Tiếp cận | Khách tự tìm qua 3 tầng menu (`Khám Phá → Ưu đãi → LotuSociety`), mở `/lotustudents-offers` và bấm `Đăng ký`. |
| `AS-03` | Đăng ký BSV | Biểu mẫu `/vn/vi/lotusmiles/enroll-new` bắt buộc **15 mục** (12 ô cá nhân + 3 mục mật khẩu 5 quy tắc & Captcha). |
| `AS-04` | Định danh | Đăng nhập SSO → vào `/account/lotusociety` → chọn `LotuStudents` → mở trang nộp hồ sơ. |
| `AS-05` | Nộp hồ sơ | Tự gõ tay `Tên trường`, `Ngày hết hạn`, tải ảnh mặt trước/sau (không kiểm tra độ mờ sớm trên trình duyệt). |
| `AS-06` | Xác thực | Backend rẽ 3 nhánh: **`OCR-A`** (tự duyệt ~1 phút), **`OCR-B`** (đẩy Người duyệt `<= 24h`, khóa cứng nút `Mua vé`), **`OCR-C`** (báo lỗi ảnh mờ `UPLOAD_UNKNOWN` hoặc từ chối `REJECTED`, phải làm lại từ đầu). |
| `AS-07` | Chuyển cổng | Sau khi duyệt, bấm `Mua vé` chuyển sang `lotusociety.vietnamairlines.com` (dễ dính lỗi hết phiên `ERR-SSO-401` báo sai gọi tổng đài `1900 1100`) và phải nhập lại chặng bay. |
| `AS-08` | Tìm chuyến | Chọn chuyến bay tại `/booking/flights`, hiển thị 1 cột khoang bay kèm 3 ảnh quảng cáo khoang bay nặng nề. |
| `AS-09` | Giỏ hàng | Kiểm tra tổng tiền sau chiết khấu và `+01 kiện 23kg` tại `/booking/cart`. |
| `AS-10` | Hành khách | Tự điền và khóa cứng `01 khách chính chủ` theo tài khoản đã xác minh tại `/booking/passengers`. |
| `AS-11` | Bổ trợ & Rà soát | Xem lại hành lý miễn cước, chọn ghế/dịch vụ bổ trợ tại `/booking/extras` → `/booking/review`. |
| `AS-12` | Thanh toán | Thanh toán thẻ/QR trong 15 phút tại `/booking/payment` → Sabre xuất PNR & vé điện tử. |

### 1.2. 8 điểm nghẽn hiện trạng & dẫn chứng

1. **Lối vào ẩn sâu 3 tầng menu & khó nhân rộng:** Nằm sâu dưới `Khám Phá → Ưu đãi → LotuSociety`; tên gọi khó hiểu với khách mới. Nếu gắn cứng biểu ngữ chỉ cho Sinh viên trên Trang chủ lại gây thiên vị và không mở rộng được cho nhóm đối tác mới.
2. **Trang ưu đãi tĩnh vẫn kêu gọi đăng ký dù hội viên đã xác thực:** Mở `/lotusociety/lotustudents` (hay `lotusyouth`, `lotusociates`) khi đã duyệt `VERIFIED` vẫn thấy nút `Đăng ký / Xác minh`; nút `Mua vé` trên trang tổng quan tài khoản lại dẫn vòng về trang hồ sơ thay vì cho đặt vé ngay.
3. **Biểu mẫu đăng ký BSV dài 15 mục:** Dựa trên benchmark Baymard Institute, biểu mẫu `11–15` trường khiến ~17% người dùng bỏ cuộc (ngưỡng tối ưu là `6–8` trường).
4. **Buộc xác thực xong mới thấy giá ưu đãi:** Chặn khách đang dò lịch bay cùng bạn bè hoặc chưa cầm sẵn thẻ sinh viên.
5. **Gõ tay tên trường, lỗi đảo họ/tên & thiếu lọc ảnh mờ sớm:** Viết tắt tên trường (ví dụ `"ĐHBK"` khác với thẻ `"ĐẠI HỌC BÁCH KHOA"`) và ảnh mờ làm đẩy oan hồ sơ sang duyệt thủ công.
6. **Khóa đặt chỗ suốt lúc chờ duyệt tay (`<= 24h`):** Tân sinh viên có giấy báo nhập học hoặc du học sinh dễ mất vé giá rẻ trong lúc chờ nhân viên duyệt.
7. **Lỗi hết phiên SSO báo sai gọi `1900 1100`:** Tài khoản để lâu dễ gặp vòng lặp tải lại (7 bước xử lý), mất sạch chặng bay đang tìm.
8. **Thiếu hướng dẫn ngữ cảnh cho nhóm bạn đi cùng & phụ huynh:** `LotuStudents` khóa 01 khách/PNR nhưng không giải thích hay hỗ trợ mời bạn khi đi `>= 2` khách.

### 1.3. Sơ đồ 1 — Luồng Hiện tại (Mermaid)

```mermaid
flowchart TD
    AS01["AS-01: Trang chủ (5 tab đặt vé thường)"] --> AS02["AS-02: Mở 3 tầng menu -> /lotustudents-offers"]
    AS02 -->|"Chưa có BSV"| AS03["AS-03: Form /enroll-new (15 mục)"]
    AS03 --> AS04["AS-04: Đăng nhập SSO -> Trang hồ sơ LotuStudents"]
    AS02 -->|"Đã có BSV (Vẫn hiện nút Đăng ký tĩnh)"| AS04
    AS04 --> AS05["AS-05: Gõ tay Tên trường/Hạn + Tải ảnh"]
    AS05 --> AS06{"AS-06: OCR Tầng 1"}
    AS06 -->|"Đạt >= 85%"| OCRA["OCR-A: Tự duyệt ~1 phút (VERIFIED)"]
    AS06 -->|"Phi chuẩn / 50-84%"| OCRB["OCR-B: Duyệt tay <= 24h (Khóa Mua vé)"]
    AS06 -->|"Mờ/lóa"| OCRC["OCR-C: Lỗi/Từ chối -> Làm lại"]
    OCRC --> AS05
    OCRB -->|"Duyệt đạt"| OCRA
    OCRA --> AS07["AS-07: Sang Sub-portal (Rủi ro ERR-SSO-401)"]
    AS07 --> AS08["AS-08: Chọn chuyến (1 cột + ảnh nặng)"]
    AS08 --> AS09["AS-09: Giỏ hàng"] --> AS10["AS-10: Hành khách"] --> AS11["AS-11: Bổ trợ & Review"] --> AS12["AS-12: Thanh toán & PNR"]
```

---

## II. Bản Tối ưu 1 — Tiếp cận Dùng chung, Thích ứng Trạng thái & Xác thực Tại chỗ

### 2.1. Phạm vi & ranh giới kỹ thuật (5–8 ngày công)

Giữ nguyên toàn bộ API Lotusmiles, Backend OCR + Người duyệt thủ công và Core Sabre. Thay đổi tập trung ở tầng giao diện (`AEM/React`), bộ chặn lỗi phiên SSO phía trình duyệt, kiểm tra ảnh HTML5 Canvas `< 0,5 giây`, và cấu hình kịch bản trên `UseInsider CDP` sẵn có.

### 2.2. 6 cải tiến trọng tâm & đánh đổi

| STT | Cải tiến Bản 1 | Cách triển khai trên hệ thống cũ | Cải thiện | Đánh đổi & kiểm soát |
| :---: | :--- | :--- | :--- | :--- |
| 1 | **Điểm vào dùng chung bằng tick chọn** | Mở sẵn ô Ngày bay & Hành khách (nhãn 60+ `-15%`); thêm 01 checkbox **Áp dụng ưu đãi theo nhóm khách hàng** (4 nhóm phẳng, tự ghi chú tên nhóm khi đã xác thực). Gom gọn menu `Khám Phá → Ưu đãi` & tên ngắn trong mục con `Lotusmiles`. | Giữ sạch Trang chủ, không thiên vị 1 nhóm; rút gọn hành trình tìm & áp ưu đãi từ `8 → 3` bước. | Khách mới cần chủ động tick chọn; bù lại khi vào trang chương trình đều có lối mua thẳng. |
| 2 | **Trang chương trình & tài khoản thích ứng 3 trạng thái** | Tự đổi giao diện theo hồ sơ cho cả `LotuStudents`, `LotusYouth`, `LotuSociates` và `Senior 60+`: *(a) Đã xác thực:* ẩn đăng ký, đặt hộp tìm & mua vé dùng chung (`ProgramQuickBookingBox`) ngay đầu trang; *(b) Chờ duyệt / Hết hạn / Từ chối:* nêu lý do và mở cập nhật tại chỗ; *(c) Chưa đăng ký:* hiện quyền lợi & đăng ký nhanh. | Triệt tiêu hoàn toàn tình trạng *"đã đăng ký rồi vẫn không tìm ra chỗ mua"*; thống nhất 1 hộp đặt vé dùng chung. | Cần đọc trạng thái hồ sơ thời gian thực khi tải trang. |
| 3 | **Đăng ký nhanh 5 thông tin chuẩn IATA** | Rút `/enroll-new` từ `15 → 5` mục cốt lõi (`Họ`, `Đệm & Tên` tách 2 ô kèm xem trước tên in thẻ `<= 25` ký tự, `Ngày sinh`, `SĐT`, `Email`). Map mặc định trường phụ vào API cũ. | Giảm `66,7%` số mục nhập; chống đảo họ/tên ghép Việt Nam khi đối chiếu OCR. | Thiếu địa chỉ tỉnh/thành ban đầu; chỉ bổ sung khi cần đổi quà vật lý. |
| 4 | **Ngăn kéo xác thực tại chỗ & lọc ảnh mờ sớm** | Bật `FastTrackEnrollDrawer` ngay trên trang kết quả chuyến bay (không rời luồng). Chèn kiểm tra độ phân giải/tương phản ảnh bằng HTML5 Canvas `< 0,5 giây` (cảnh báo mềm vẫn cho gửi duyệt tay). Nhận thêm **Thẻ SV điện tử** & **VNeID mức 2**. | OCR đạt tự mở giá ngay trên chuyến đang tìm; giảm gửi ảnh rác/mờ lên máy chủ. | Cảnh báo mềm không chặn cứng người dùng điện thoại cũ. |
| 5 | **Chuông thông báo (UseInsider) & khôi phục SSO 1 chạm** | Đặt Chuông gọn bên phải thanh tiện ích trên tài khoản; lưu chặng bay khi hồ sơ `PENDING` để duyệt xong bắn link mở lại đúng chặng. Lưu tạm hành trình trên `sessionStorage` để bấm làm mới SSO 1 chạm khi gặp `ERR-SSO-401`. | Theo dõi hồ sơ `5 → 2` thao tác; sửa lỗi SSO `7 → 1` chạm, không mất chuyến bay. | Chưa khóa ghế trong lúc chờ duyệt tay (được giải quyết ở Bản 2). |
| 6 | **Mời bạn đi cùng & thanh toán trực tiếp qua ví** | Chỉ hiện thanh hướng dẫn + sao chép link mời bạn khi chọn `>= 2` khách ở gói chính chủ. Hiển thị ưu đãi VietQR / ví điện tử trực tiếp ở bước thanh toán và cấp mã mua lại `-20%` sau chuyến bay. | Giữ khách mua trực tiếp thay vì rời sang đại lý; giải đáp rõ quy định chính chủ. | Nhóm bạn đi cùng tách PNR riêng, cần chủ động chọn ghế gần nhau. |

### 2.3. Đặc tả tuần tự 9 bước (OPT1-01 đến OPT1-09)

- `OPT1-01`: Vào Trang chủ (mở sẵn ngày bay & khách, tick chọn **Áp dụng ưu đãi theo nhóm khách hàng**) hoặc vào thẳng `/lotusociety/:slug` (nếu đã `VERIFIED`, mở thẳng `ProgramQuickBookingBox`).
- `OPT1-02`: Nếu chưa có tài khoản BSV, điền nhanh **5 thông tin chuẩn IATA** tại `/enroll-new` (chưa bắt chụp thẻ ngay).
- `OPT1-03`: Tại `/booking/flights`, hiển thị bảng **3 khoang ngang chuẩn VNA** và tối đa 01 thanh ngữ cảnh phẳng; tự bắt và khôi phục lỗi SSO 1 chạm nếu hết phiên.
- `OPT1-04`: Nếu chưa xác thực, bấm mở `FastTrackEnrollDrawer` ngay trên trang chuyến bay; kiểm tra ảnh mờ `< 0,5 giây` phía trình duyệt trước khi gửi.
- `OPT1-05`: Backend OCR + Người duyệt xử lý 3 nhánh (`OCR1-A` tự duyệt ~1p mở giá tại chỗ; `OCR1-B` duyệt tay `<= 24h` lưu chặng bay; `OCR1-C` báo lỗi cụ thể để chụp lại ngay trong ngăn kéo).
- `OPT1-06`: Khi nhân viên duyệt đạt nhánh `OCR1-B`, UseInsider gửi thông báo qua **Chuông + Email/Web Push** dẫn thẳng về lại đúng chặng bay đã tìm.
- `OPT1-07`: Chọn chuyến bay và hạng vé đã áp `-10%` và `+01 kiện 23kg` → `/booking/cart`.
- `OPT1-08`: Nhập/kiểm tra thông tin hành khách khóa chính chủ tại `/booking/passengers`, xem giá giảm đến 50% hành lý/ghế mua thêm tại `/booking/extras` → `/booking/review`.
- `OPT1-09`: Thanh toán VietQR / Ví điện tử trực tiếp / Thẻ → xuất PNR & hiển thị mã ưu đãi mua lại `LOTUS20-<PNR>`.

### 2.4. Sơ đồ 2 — Bản Tối ưu 1 (Mermaid)

```mermaid
flowchart TD
    O1_01["OPT1-01: Trang chủ (Tick chọn nhóm) hoặc /lotusociety/:slug thích ứng 3 trạng thái"]
    O1_02["OPT1-02: /enroll-new 5 mục chuẩn IATA (xem trước <= 25 ký tự)"]
    O1_03["OPT1-03: /booking/flights (3 khoang chuẩn VNA + Khôi phục SSO 1 chạm)"]
    O1_04["OPT1-04: FastTrackEnrollDrawer + Lọc ảnh mờ Canvas (< 0,5s)"]
    O1_05{"OPT1-05: OCR Tầng 1"}
    O1_A["OCR1-A: Tự duyệt ~1p -> Mở giá tại chỗ"]
    O1_B["OCR1-B: Duyệt tay <= 24h -> Lưu chặng bay"]
    O1_C["OCR1-C: Ảnh mờ/Từ chối -> Chụp lại tại chỗ"]
    O1_06["OPT1-06: Duyệt đạt -> Chuông UseInsider dẫn lại đúng chặng"]
    O1_07["OPT1-07: Giỏ hàng (-10% + 23kg)"]
    O1_08["OPT1-08: Hành khách -> Bổ trợ (-50% HL/ghế) -> Review"]
    O1_09["OPT1-09: Thanh toán trực tiếp -> Xuất PNR + Mã -20%"]

    O1_01 -->|"Chưa có BSV"| O1_02 --> O1_03
    O1_01 -->|"Đã VERIFIED (mua ngay)"| O1_03
    O1_03 -->|"Chưa xác thực"| O1_04 --> O1_05
    O1_05 -->|"Đạt"| O1_A --> O1_07
    O1_05 -->|"Duyệt tay"| O1_B --> O1_06 --> O1_07
    O1_05 -->|"Lỗi"| O1_C --> O1_04
    O1_03 -->|"Đã VERIFIED"| O1_07 --> O1_08 --> O1_09
```

---

## III. Bản Tối ưu 2 — Bảng giá 3 Khoang Kép, Kích hoạt Tại chỗ, OCR Tự điền & Giữ chỗ PNR 12–24h

### 3.1. Bài toán Bản 2 giải quyết & nâng cấp mới (20/12/2026)

Bản Tối ưu 1 vẫn còn 2 ma sát cuối cùng: (1) khách chưa xác thực phải mở ngăn kéo xác minh ngay ở bước dò giá trước khi kịp chọn chuyến; (2) khách rơi vào nhánh **Người duyệt thủ công (`<= 24h`)** chưa được khóa ghế nên vẫn có nguy cơ mất vé giá rẻ khi mua sát ngày.

**Bản Tối ưu 2** giải quyết triệt để trên đúng hệ thống hiện hữu (ước tính `15–25 ngày công` tầng điều phối + quản trị), đồng thời được tinh chỉnh sạch gọn: **không đổi layout bảng chuyến bay thành 1 cột nặng nề**, **không rời trang để tạo tài khoản BSV**, **không lộ công cụ kiểm thử giả lập vào giữa form khách hàng**, và **áp dụng đồng đều cho cả `LotuStudents`, `LotusYouth`, `LotuSociates`**.

### 3.2. 5 nâng cấp trọng tâm & 4 chốt chặn chống giữ ghế ảo

1. **Giữ bảng 3 khoang ngang chuẩn VNA & hiển thị trực tiếp giá tham chiếu:** Trên `/booking/flights`, cả Bản 1 và Bản 2 giữ nguyên 3 cột ngang (`PHỔ THÔNG | PHỔ THÔNG ĐẶC BIỆT | THƯƠNG GIA`), loại bỏ 3 ảnh quảng cáo khoang bay nặng nề của cổng phụ cũ. Khi bật ưu đãi nhóm, mỗi khoang hiển thị **giá gốc gạch ngang** kèm nhãn **`Giá ưu đãi`** (đã duyệt) hoặc **`Giá tham chiếu`** (chưa duyệt). Thanh ngữ cảnh đầu trang chỉ còn câu hướng dẫn ngắn gọn (không xung đột nút bấm).
2. **Kích hoạt nhanh thẻ Bông Sen Vàng ngay tại thẻ Hành khách #1 (không rời trang):** Với khách chưa có tài khoản (`!currentUser`), thay vì chặn bắt chuyển sang `/register`, bước `/booking/passengers` tận dụng chính **5 thông tin khách vừa nhập** (`Họ`, `Đệm & Tên`, `Ngày sinh`, `Email`, `SĐT`) với nút chính **`Kích hoạt nhanh thẻ Bông Sen Vàng từ thông tin đã nhập & Xác thực ngay`** để cấp mã thẻ `90xxxxxxxx` và mở thẳng khung tải ảnh OCR / nhập OTP ngay bên dưới (kèm nút phụ **`Đã có tài khoản? Đăng nhập`**). Với hội viên đã đăng nhập, hệ thống tự điền sẵn thông tin Hành khách #1 ngay cả khi chưa xác thực để tránh gõ lệch tên với thẻ.
3. **Tải ảnh trước để OCR tự điền ngược cho cả `LotuStudents` & `LotusYouth`:** Đảo ô tải ảnh lên trước biểu mẫu mà không sửa lõi OCR cũ. Với `LotuStudents`, OCR tự điền `Trường / Cơ sở đào tạo` và `Ngày hết hạn`. Với `LotusYouth`, OCR tự trích xuất `Số CCCD / Hộ chiếu` và đồng bộ ngược vào ô **Số giấy tờ tùy thân** của Hành khách #1. Tách riêng dải tệp mẫu kiểm thử trung tính ở phía trên form, gỡ bỏ hoàn toàn ô chọn kịch bản giả lập khỏi lưới nhập liệu nghiệp vụ thật.
4. **Giữ mã đặt chỗ PNR tạm thời `12–24 giờ` khi chờ duyệt tay (4 chốt chặn):** Tận dụng tính năng `Pay Later / TTL Hold` sẵn có trên Sabre để tạo mã **`HOLD_PENDING_VERIFY`** giữ nguyên ghế và giá nhưng **khóa xuất vé ưu đãi tới khi duyệt đạt**. Bắt buộc thỏa đồng thời 4 điều kiện chống giữ ghế ảo:
   - **(1) Xác thực liên hệ:** Đã có Email và SĐT hợp lệ để nhận thông báo kết quả duyệt.
   - **(2) Hạn mức giữ chỗ:** Tối đa **01 mã `HOLD_PENDING_VERIFY`** đang hoạt động trên mỗi hội viên.
   - **(3) Sàng lọc ảnh hợp lệ:** Ảnh giấy tờ vượt qua kiểm tra độ nét và phân loại tài liệu cơ bản (chặn ảnh mờ/rác ngay trước khi gọi Sabre giữ ghế).
   - **(4) Khoảng cách giờ bay `>= 48 giờ`:** Chỉ mở giữ chỗ chờ duyệt tay cho chuyến bay cách từ 48 giờ trở lên. Chuyến bay gấp `< 48 giờ` thông báo rõ để khách chủ động thanh toán ngay `LotusYouth (-10%)` (nếu là đơn Sinh viên đủ tuổi 12–25) hoặc giá Phổ thông.
5. **Hàng đợi duyệt ưu tiên `P1 / P2` & cứu đơn trên cùng mã PNR:** Thêm cột đánh dấu đơn đang giữ chỗ trên màn hình quản trị cũ để nhân viên duyệt **ưu tiên `P1` trong 1–2 giờ** (hồ sơ chưa gắn PNR nằm ở `P2 <= 24 giờ`). Duyệt **`APPROVE`** mở khóa thanh toán và gửi thông báo qua Chuông/Email. Duyệt **`REJECT`** không hủy ghế ngay mà cho khách **nộp bổ sung 01 lần** hoặc **chuyển cùng mã PNR sang `LotusYouth (-10%)` / Giá phổ thông** để giữ nguyên ghế đã chọn. Giao diện trạng thái giữ chỗ/xác nhận sử dụng thẻ trắng phẳng chuẩn VNA, không dùng nền gradient lòe loẹt.

### 3.3. Đặc tả tuần tự 10 bước (OPT2-01 đến OPT2-10)

- `OPT2-01`: Trang chủ / `/lotusociety/:slug` bật ưu đãi theo nhóm khách hàng (hội viên `VERIFIED` vào thẳng hộp đặt vé nhanh dùng chung).
- `OPT2-02`: `/booking/flights` giữ bảng **3 khoang ngang chuẩn VNA**, hiển thị giá gốc gạch ngang cạnh giá tham chiếu/ưu đãi; tự khôi phục phiên SSO 1 chạm nếu lỗi.
- `OPT2-03`: `/booking/cart` cho phép giữ chuyến đã chọn dù chưa xác thực, hiển thị thông báo trung tính dẫn rõ sang bước Hành khách (phân biệt rõ khách chưa có tài khoản BSV và khách đã đăng nhập).
- `OPT2-04`: `/booking/passengers`: nếu đã `VERIFIED`, tự bỏ qua xác thực (`0 giây`); nếu chưa có tài khoản BSV, dùng 5 thông tin đã điền để kích hoạt nhanh thẻ ngay tại chỗ; nếu đã đăng nhập, tự điền sẵn Hành khách #1 và mở khung xác thực 1 cửa (OCR hoặc OTP).
- `OPT2-05`: Tải ảnh lên trước → lọc ảnh mờ Canvas `< 0,5 giây` → **OCR tự điền ngược** (`Trường & Hạn` cho SV; `Số CCCD/Hộ chiếu & Hạn` đồng bộ lên Hành khách #1 cho Khách trẻ).
- `OPT2-06`: Rẽ nhánh kết quả OCR tầng 1: `OCR2-A` (đạt tự động → `OPT2-08`); `OCR2-C` (ảnh mờ/rác → chặn trước khi giữ chỗ); `OCR2-B` (duyệt tay → kiểm tra `>= 48h` sang `OPT2-07`, nếu `< 48h` gợi ý thanh toán ngay).
- `OPT2-07`: Tại `/booking/review`, xác nhận 4 chốt chặn và tạo mã **`HOLD_PENDING_VERIFY` (12–24h)**, khóa xuất vé ưu đãi và đẩy hồ sơ lên hàng đợi **`P1` (1–2 giờ)**.
- `OPT2-08`: Nhánh đã xác thực / tự duyệt đi thẳng `/booking/extras` (`-50%` hành lý/ghế) → `/booking/payment` → xuất vé điện tử & mã mua lại `-20%`.
- `OPT2-09`: Nhân viên bấm **`APPROVE`** → mở khóa thanh toán trên cùng PNR → bắn thông báo Chuông/Email để thanh toán xuất vé trong 30 giây.
- `OPT2-10`: Nhân viên bấm **`REJECT`** → giữ nguyên ghế để khách nộp bổ sung `01 lần` (quay lại `P1`) hoặc chuyển cùng PNR sang `LotusYouth (-10%)` / Giá phổ thông. Quá hạn TTL không thao tác → tự động giải phóng ghế.

### 3.4. Sơ đồ 3 — Bản Tối ưu 2 (Mermaid)

```mermaid
flowchart TD
    O2_01["OPT2-01: Trang chủ / /lotusociety/:slug (thích ứng trạng thái)"]
    O2_02["OPT2-02: /booking/flights (3 khoang ngang + Giá gốc gạch ngang / tham chiếu)"]
    O2_03["OPT2-03: /booking/cart (Chưa duyệt vẫn chọn chuyến)"]
    O2_04["OPT2-04: /booking/passengers (Kích hoạt nhanh BSV tại chỗ nếu chưa có TK)"]
    O2_05["OPT2-05: Tải ảnh trước -> OCR tự điền ngược (SV & Khách trẻ)"]
    O2_06{"OPT2-06: Đánh giá OCR & 4 chốt chặn"}
    O2_A["OCR2-A: Tự duyệt đạt -> VERIFIED"]
    O2_C["OCR2-C: Ảnh mờ/rác -> Chặn trước khi gọi giữ chỗ"]
    O2_FAST["Bay gấp < 48h -> Gợi ý mua ngay LotusYouth / Phổ thông"]
    O2_07["OPT2-07: Giữ PNR 12-24h + Hàng đợi P1 (1-2h)"]
    O2_DEC{"Nhân viên kiểm duyệt"}
    O2_09["OPT2-09: Duyệt đạt -> Mở thanh toán & Chuông thông báo"]
    O2_10["OPT2-10: Từ chối -> Bổ sung 1 lần HOẶC đổi loại giá cùng PNR"]
    O2_08["OPT2-08: Dịch vụ bổ trợ -> Thanh toán -> Xuất vé điện tử"]

    O2_01 --> O2_02 --> O2_03 --> O2_04
    O2_04 -->|"Đã VERIFIED (0s)"| O2_08
    O2_04 -->|"Chưa xác thực"| O2_05 --> O2_06
    O2_06 -->|"Đạt"| O2_A --> O2_08
    O2_06 -->|"Mờ/rác"| O2_C --> O2_05
    O2_06 -->|"Duyệt tay + >= 48h"| O2_07 --> O2_DEC
    O2_06 -->|"Duyệt tay + < 48h"| O2_FAST --> O2_08
    O2_DEC -->|"APPROVE"| O2_09 --> O2_08
    O2_DEC -->|"REJECT"| O2_10
    O2_10 -->|"Nộp bổ sung"| O2_07
    O2_10 -->|"Đổi loại giá"| O2_08
```

---

## IV. Ma trận Đối chiếu, Kiến trúc Kế thừa & Lộ trình 2 Pha

| STT | Tiêu chí | Hiện tại (`AS-IS`) | Bản Tối ưu 1 | Bản Tối ưu 2 |
| :---: | :--- | :--- | :--- | :--- |
| 1 | Lối vào & menu | Ẩn 3 tầng menu; dễ thiên vị 1 nhóm nếu treo banner cứng | Tick chọn nhóm dùng chung + menu gọn không thiên vị | Tick chọn nhóm dùng chung + nút bật xem giá trực tiếp |
| 2 | Trang chương trình với hội viên đã xác thực | Vẫn hiện nút kêu gọi đăng ký tĩnh | Thích ứng 3 trạng thái: ẩn đăng ký, mở hộp đặt vé ngay | Thích ứng 3 trạng thái: ẩn đăng ký, mở hộp đặt vé ngay |
| 3 | Bảng chuyến bay | Cổng phụ 1 cột + 3 ảnh khoang bay nặng | **3 khoang ngang chuẩn VNA** (sạch gọn) | **3 khoang ngang chuẩn VNA** + giá gốc gạch ngang & nhãn tham chiếu/ưu đãi |
| 4 | Tạo thẻ Bông Sen Vàng | 15 mục tại trang `/enroll-new` riêng | 5 mục chuẩn IATA tại `/enroll-new` | **Kích hoạt nhanh ngay từ 5 thông tin ở Hành khách #1 (không rời trang)** |
| 5 | Tải giấy tờ & OCR tự điền | Gõ tay trước khi tải ảnh; không lọc ảnh mờ | Lọc ảnh mờ `< 0,5s` trong ngăn kéo trượt tại trang vé | **Tải ảnh trước, OCR tự điền ngược cho cả Sinh viên & Khách trẻ** |
| 6 | Tách biệt form nghiệp vụ thật | Dễ lẫn hướng dẫn phức tạp | Đủ trường nghiệp vụ thật, bỏ nhãn rối | Dải tệp mẫu kiểm thử tách riêng, gỡ ô chọn kịch bản giả lập khỏi form |
| 7 | Chờ nhân viên duyệt (`<= 24h`) | Khóa cứng nút mua vé | Chuông `UseInsider` + link quay lại đúng chặng | **Giữ mã PNR 12–24h (4 chốt chặn) + duyệt ưu tiên `P1` (1–2h)** |
| 8 | Xử lý khi bị từ chối | Phải tìm chuyến và làm lại từ đầu | Thông báo lý do, chụp lại tại chỗ | **Giữ nguyên ghế trên cùng PNR**: nộp lại 01 lần hoặc đổi `LotusYouth`/Phổ thông |
| 9 | Lỗi hết phiên SSO | 7 bước / báo sai gọi `1900 1100` | Làm mới phiên 1 chạm giữ nguyên chuyến | Làm mới phiên 1 chạm giữ nguyên chuyến |
| 10 | Khối lượng & lộ trình | Nguyên trạng | **Pha 1 (Q1/2027, 5–8 ngày công)** | **Pha 2 (trước cao điểm Q2–Q3/2027, 15–25 ngày công)** |

**Khuyến nghị triển khai nối tiếp:** Chạy **Pha 1 (Bản Tối ưu 1)** trước trong 30 ngày để thu thập dữ liệu thật về tỷ lệ tạo tài khoản 5 mục, tỷ lệ hồ sơ chuyển duyệt tay và hiệu quả lọc ảnh mờ `< 0,5s`. Khi lưu lượng đủ lớn trước mùa cao điểm nhập học (T5–T8) và Tết, kích hoạt **Pha 2 (Bản Tối ưu 2)** để khóa trọn chuyển đổi nhóm chờ duyệt tay mà vẫn kiểm soát chặt rủi ro giữ ghế ảo bằng 4 chốt chặn.
