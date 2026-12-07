# Tiện ích hệ thống (đợt 4c) và khai báo dùng chung HIS mới (đợt 5)

## Bối cảnh
Sau đợt 4b còn 35 form "Chưa làm" và 662 form "Đang làm" (chỉ xem số liệu WinSoft). Ràng buộc giữ nguyên:
chỉ ghi CSDL core hoặc Medplum, WinSoft chỉ SELECT, dữ liệu giới hạn theo cơ sở.

## Quyết định — đợt 4c
- **Core `/ht/*`** (`014_he_thong.sql`): nhật ký quét QR CCCD/BHYT, sao lưu CSDL core ra JSON (chỉ quản trị),
  hàng đợi mail `email_outbox` + client SMTP tối giản (`smtp.mjs`, không thêm thư viện; gửi sau COMMIT),
  doanh thu ngày lên App lấy từ `cash_ledger` (báo lệch khi phát sinh sau khi gửi).
- Không có SMTP_URL → thư nằm "Chờ gửi", gửi lại được; không bao giờ lỗi giao dịch nghiệp vụ.
- **Medplum** cho dữ liệu lâm sàng: phiếu điều trị = `ClinicalImpression` (code `phieu-dieu-tri`), hẹn mũi tiêm =
  extension `hen-mui-tiep` trên `Immunization`, gửi mẫu XN = extension `gui-mau-xn` trên `Specimen`,
  gọi đọc kết quả = `Task.businessStatus = doc-ket-qua` (LCD 2 dãy số).
- 6 báo cáo khám bệnh/CLS/PTTT (`/bao-cao/kb/:kind`) đọc Medplum theo compartment cơ sở, in qua
  `PrintPreviewEditModal` (frmReportEditGeneral: sửa trước khi in, Excel, gửi mail).

## Quyết định — đợt 5
- Khoảng 60 form khai báo WinSoft (nhóm/loại viện phí, ưu đãi, giới hạn chỉ định, đối tượng, ưu tiên, người
  giới thiệu, máy CLS, mẫu mô tả, YHCT/VLTL, ekip PTTT, hoạt chất & tương tác, Dược QG…) dùng **một bảng
  `dm_chung`** (mã duy nhất theo cơ sở + loại, dữ liệu JSONB) và **registry** `services/core/src/dm-chung-registry.mjs`
  mô tả trường, kiểu, bắt buộc, khoảng giá trị, tham chiếu giữa các loại và cột nguồn WinSoft.
  Lý do: các form này cùng một mẫu (lưới + ô nhập), làm một bảng/form riêng cho mỗi loại tốn công mà không thêm giá trị.
- Core kiểm tra lại mọi ràng buộc; không xóa / đổi mã khi đang được loại khác tham chiếu (gợi ý Khóa);
  nhật ký `dm_chung_log` cho mọi thay đổi.
- **Nhập từ WinSoft**: trình duyệt đọc form WinSoft qua `/legacy/report/run` (gateway chỉ chạy SELECT đã duyệt),
  gửi các dòng lên `/dmc/nhap`; core không kết nối WinSoft. Mặc định không ghi đè mã đã có; dòng lỗi được báo lại.
- Dùng ngay khi kê toa: cảnh báo tương tác hoạt chất (`rx-alerts.ts`) đọc `hoat-chat` + `tuong-tac-hc` của cơ sở.

## Quyết định — đợt 6 (báo cáo trên dữ liệu HIS mới, khám bệnh)
- **Báo cáo dược** `/bc/*` (`bao-cao.mjs`, `016_bao_cao.sql`) chỉ đọc CSDL core: tồn khả dụng (tồn treo = `stock_reserve` held),
  tồn tối thiểu (`dm_thuoc.min_qty`), lãi suất (giá bán / giá mua theo lô xuất), NXT tổng hợp kho duyệt BV01, toa không cấp phát.
- Giữ kho theo toa có thêm trạng thái **consumed** khi `/stock/issue` cấp phát đúng toa đó, và **released + lý do** khi hủy toa —
  phân biệt được toa đã cấp phát với toa bị hủy không cấp phát.
- **Doanh thu / kê toa** (`lib/bc-medplum.ts`) gom ChargeItem / MedicationRequest của cơ sở trên Medplum: phòng & BS thực hiện CLS lấy
  từ ServiceRequest, nếu không có thì theo lượt khám; thuốc không tính cho BS thực hiện.
- **Khám bệnh**: dị ứng có loại (thuốc / hoạt chất / thức ăn / khác), ngưng có lý do, cảnh báo kê toa đối chiếu cả hoạt chất (chỉ dị ứng
  đang hiệu lực); toa mua ngoài không thu tiền / không giữ kho / không vào hàng chờ cấp phát; tiền sử bản thân (Condition) và gia đình
  (FamilyMemberHistory, quan hệ theo khai báo `quan-he-gd`). Vai trò bác sĩ được thêm quyền `FamilyMemberHistory` (chạy lại `scripts/seed-orgs.mjs`).

## Kiểm thử
`services/core/test/he-thong.test.mjs` (21), `services/core/test/dm-chung.test.mjs` (28), `services/core/test/bao-cao.test.mjs` (22) trên PostgreSQL thật;
các hàm giao diện kiểm bằng bundle esbuild. Còn lại: các form "Đang làm" dạng báo cáo (179) và mẫu in (344).

## Đợt 7 — tiếp đón, hủy ĐKKB, DVKT qua ngày, DHST

- **Giữ / trả thẻ** (frmHis_TraTheBHYT_CMND): bảng core `the_giu` (mỗi lượt khám HIS mới × loại giấy tờ một dòng, UNIQUE). Nhận lại sau khi trả = cập nhật dòng cũ. Chỉ nhận cho `Encounter/…` của Medplum, không cho lượt khám WinSoft.
- **Thông tuyến BHYT** (frmHis_KiemTraThongTuyenBHYT): gateway op `tra-cuu-the` gọi `KQNhanLichSuKCB2024` (đổi đường dẫn bằng `BHYT_TRA_CUU_PATH`). Mặc định chế độ thử; gọi thật chỉ khi `BHXH_CONG_ENABLED=1` và người dùng tích xác nhận. Mỗi lượt tra (kể cả thử) lưu `bhyt_tra_cuu` ở core. Họ tên + CCCD cán bộ tra cứu nhớ trên trình duyệt.
- **Hủy hồ sơ ĐKKB** (frmKB_Huy_HoSoDKKB + frmPopupCancelServiceDetail): trước kia chỉ đổi Encounter → cancelled. Nay hiện bảng kê và chặn khi còn dòng đã thu tiền / đã có KQ / đã cấp phát hoặc đang giữ thẻ; nếu hợp lệ thì hủy chỉ định (revoked), hủy toa (nhả tồn treo, lý do "Hủy toa"), phí chưa thu → entered-in-error.
- **DVKT qua ngày chưa thực hiện** (frmHis_DeleteDVKTKhongThucHien): danh sách mã là khai báo dùng chung `dv-xoa-qua-ngay` (nhập từ WinSoft `Service_Suggested_Delete`). Xóa là thao tác chủ động trên màn /vien-phi/dv-qua-ngay (không chạy ngầm) — chỉ chỉ định ngày trước (giờ VN), còn mở, chưa thu tiền.
- **Theo dõi DHST** (frmTheoDoiDauHieuSinhTon): báo cáo /bao-cao/kb/dhst từ Observation vital-signs, sáng = trước 12h giờ VN. Bỏ lọc khoa phòng (mỗi cơ sở một phòng khám).

## Đợt 8 — rà nhóm "Báo cáo WinSoft", báo cáo dược / viện phí, giấy tờ

- **Rà soát:** ~180 form không phải rpt trong nhóm "xem số liệu WinSoft qua Báo cáo WinSoft" thực ra gồm nhiều màn chính đã có trên HIS mới (khám, cấp phát toa, XN, CĐHA, BV01, giám định…). Chỉ ghi "Đã làm" khi đã kiểm tra trong mã có màn hình / chức năng thật tương ứng (status/8a, 8c); liên thông Đơn thuốc QG / Dược QG, SMS, gửi email HSBA vẫn là bản thử (stub) nên giữ "Đang làm".
- **Báo cáo dược mới (core /bc/*):** nxt-chi-tiet (theo lô), han-dung, xuat-thuoc (loai=toa | ban-le | khang-sinh), phieu-kho (theo loại phiếu; XUAT_HAO_PHI gom theo khoa). Bán lẻ nhận biết bằng `ref_fhir = 'RetailSale'`, toa bằng `MedicationRequest/…`. Kháng sinh = ATC J01* hoặc nhóm/loại danh mục chứa "kháng sinh". Nhiều form WinSoft dùng chung một API: `BcKind.api` + `BcKind.fixed`.
- **Báo cáo viện phí mới (Medplum + core):** bs-chi-dinh (theo người chỉ định ServiceRequest.requester, khám tính cho BS khám, không tính thuốc), cp-phat-sinh (BN × ngày, đã thu / chưa thu), tam-ung (phiếu tạm ứng + hoàn ứng; hoàn không ghi loại coi là hoàn tạm ứng như core), hoa-don-ngay.
- **Giấy tờ - biên bản** (lib/giay-to.ts, Composition, mã loại `https://viethuong.vn/fhir/CodeSystem/giay-to`): ra viện, hội chẩn, tử vong, thương tích, thử phản ứng thuốc, phiếu chăm sóc, lượng giá PHCN. Dữ liệu từng trường lưu JSON trong extension để sửa lại; section giữ bản đọc được. Hủy = entered-in-error. Lập từ màn khám, danh sách và in lại ở /bao-cao/kb/giay-to. Sổ nghỉ hưởng BHXH đọc Composition `nghi-huong` đã cấp.
- **Báo cáo theo chẩn đoán (đợt 8e, lib/bc-icd.ts):** chẩn đoán chính của lượt khám = Condition vai trò `chinh` mới nhất, thiếu thì Condition ICD bất kỳ, rồi mã ICD đầu `reasonCode`. Bệnh truyền nhiễm (BM06) = ICD A00–B99, J09–J11, U07, đếm theo người bệnh không trùng; tử vong để 0 (HIS mới chưa ghi nhận). BM03 chuyển tuyến = lượt có chỉ định chuyển viện. Thời gian làm việc BS = period.start → period.end của lượt, bỏ lượt chưa kết thúc hoặc > 12 giờ.

## Đợt 8f — chụp ảnh / văn bản, lịch sử KQ XN, tính tiền, gói dịch vụ

- **Ảnh người bệnh** (frmCapturePatient): lưu `Patient.photo` (Binary Medplum), ảnh mới đứng đầu, giữ 5 ảnh. Dùng lại hộp chụp camera của CĐHA (`CaptureModal`). Người bệnh mới phải lưu đăng ký trước khi chụp.
- **Chụp văn bản** (frmCaptureDocument, frmHoSoNgoaiTru_FileHoSo): mỗi ảnh / file = 1 DocumentReference (loại theo `https://viethuong.vn/fhir/CodeSystem/van-ban-chup`), gắn người bệnh và lượt khám, phạm vi cơ sở; hủy = entered-in-error.
- **Lịch sử KQ XN** (frmLab_DiaglogKetQuaXNHistory): gom Observation laboratory của người bệnh theo lần làm (= ServiceRequest gốc), 12 lần gần nhất; cùng lần có preliminary và final thì lấy final.
- **Tính tiền** (frmVP_TinhTien): chỉ là hộp tính tiền thối khi thu tiền mặt ở /thu-ngan, không lưu số tiền khách đưa.
- **Gói dịch vụ** (frmVP_DMGoi): bảng core `vp_goi`, `vp_goi_ct`, `vp_goi_ap_dung` (sql/018). Gói có thể có giá gói riêng; khi chỉ định theo gói từ màn khám, giá gói phân bổ theo tỷ lệ đơn giá vào từng chỉ định (dòng cuối nhận phần lẻ) nên tổng phí = giá gói. Dịch vụ nhóm "khám" trong gói được bỏ qua khi chỉ định (công khám đã tạo lúc tiếp đón). Gói đã áp dụng thì chỉ được ẩn, không xóa. Thống kê doanh thu gói: /bao-cao/kb/doanh-thu-goi. Kiểm thử `services/core/test/vp-goi.test.mjs` (9).

## Đợt 8g — xét nghiệm KSK, sổ sức khỏe sinh sản, BM04 / BM05

- **XN KSK** (frmKSK_Lab_LayMau, frmKSK_Lab_KetQuaNew_Result): giữ trên core, gắn vào dịch vụ KSK sẵn có (`ksk_member_service`, sql/019 thêm cột lấy mẫu / `lab_values` / thời điểm KQ) thay vì tạo ServiceRequest Medplum — nhân viên KSK chưa chắc có Patient / Encounter. Dịch vụ XN = nhóm chứa "xét nghiệm" hoặc mã bắt đầu "XN". ID mẫu đánh số theo ngày của cơ sở, mọi XN của một nhân viên lấy cùng lúc dùng chung 1 ID. Cờ H/L tính ở server theo khoảng tham chiếu gửi kèm; kết luận để trống thì tự tóm tắt chỉ số bất thường. Lưu KQ = dịch vụ "đã thực hiện". Hồ sơ đã duyệt thì khóa. Kiểm thử `services/core/test/ksk-xn.test.mjs` (12).
- **Tổng hợp KQ CLS bệnh lý KSK**: XN theo cờ H/L từng chỉ số; CĐHA / TDCN coi là bệnh lý khi kết quả mô tả không khớp "bình thường / chưa phát hiện bất thường / âm tính".
- **Sổ khám thai / đẻ / phá thai**: thêm 3 loại giấy tờ (`kham-thai`, `de`, `pha-thai`) với đúng các cột sổ WinSoft; sổ là danh sách phiếu trong kỳ (cột sinh tự động từ định nghĩa phiếu).
- **BM05 SKSS**: chỉ tiêu khai báo ở /dmc/bm05-yttn (đếm số lượng DVKT đã map trong kỳ, từ ChargeItem) + chỉ tiêu tính từ 3 sổ trên.
- **BM04 TNTT / DS TNTT**: từ Condition TNTT (ghi nhận ở /bao-cao); tử vong = lượt khám có biên bản tử vong. `frm_BM04_YTTN` (tình hình tiêm chủng) chưa làm trong đợt này.

## Đợt 8h — danh mục ICD / ATC-ICD

- Thêm khai báo dùng chung `icd-yhhd`, `icd-yhct` (nhập từ WinSoft chỉ đọc), `icd-btn`, `atc-icd` (nhập tay / Excel; WinSoft không có khóa ổn định cho bảng map).
- BM06: nếu cơ sở có khai báo `icd-btn` thì gom theo bệnh đã khai báo (mã đơn, tiền tố, khoảng A00-A09); không có thì giữ quy tắc ICD chương I / cúm / COVID.
- Kê toa: `atc-icd` dòng "cấm kết nối" khớp chẩn đoán lượt khám → cảnh báo cao; hoạt chất có ICD phù hợp đã khai báo mà chẩn đoán không khớp → cảnh báo vừa (nguy cơ xuất toán).

## Đợt 8i — tiêm chủng, chiết khấu, khuyến mãi

- **Thực hiện tiêm (frmTiemChung_ThucHien, frmDuyetCapTiemChung)** — `/tiem-chung/thuc-hien`. Mũi tiêm là `Immunization` Medplum. Vaccine được chọn từ tồn kho core. Khi tiêm, core xuất kho FEFO một liều trước (`/stock/issue`, gắn lượt khám), rồi mới ghi mũi tiêm kèm số lô. Nếu ghi mũi tiêm lỗi sau khi đã xuất kho, màn hình báo số phiếu xuất để người dùng xử lý. Không tự hoàn kho ngầm.
- **Gợi ý mũi tiêm** — Mũi thứ là số mũi cùng vaccine đã tiêm + 1. Tên vaccine được so khớp bỏ dấu, chứa nhau. Ngày hẹn và khoảng cách tối thiểu lấy theo `/dmc/lich-tiem`. Tiêm sớm hoặc vượt phác đồ chỉ cảnh báo và hỏi lại, không chặn: bác sĩ quyết định.
- **Báo cáo** — `tiem-chung` (BM04 YTTN / THTC) và `tiem-vaccin` (nhóm tuổi < 1, 1–5, ≥ 6, tính theo ngày tiêm). Phản ứng sau tiêm ghi vào `Immunization.reaction`.
- **Chiết khấu (frmConfirmDiscount*)** — Dòng dịch vụ lấy từ ChargeItem đã thu. Người hưởng theo loại:
  - BS thực hiện
  - BS chỉ định
  - Người giới thiệu: chọn ở tiếp đón, ghi extension `nguoi-gioi-thieu` trên Encounter
  - Người gửi mẫu: chỉ dòng xét nghiệm
- **Tỷ lệ chiết khấu** — Khai báo ở `/dmc/ck-ty-le`. Khi nhiều dòng khai báo cùng khớp, dòng cụ thể nhất được dùng: người + dịch vụ, rồi người, rồi dịch vụ / nhóm, rồi "tất cả". Gửi mẫu khi chưa khai báo thì dùng "% chiết khấu gửi mẫu" của người giới thiệu.
- **Xác nhận chi** — Ghi vào bảng core `ck_xac_nhan`, chốt % và số tiền tại thời điểm xác nhận. Dòng đã chốt không tính lại và không ghi đè. Muốn bỏ chốt phải nhập lý do; dòng bị bỏ được lưu vào `ck_xac_nhan_huy`. Màn hình cảnh báo dòng đã chốt mà không còn trong dữ liệu thu (hủy thu / hoàn).
- **Khuyến mãi (frm_KB_KhuyenMai)** — Thu ngân ghi mã / tên chương trình ưu đãi và tiền giảm vào phiếu thu core (`cash_ledger.promotion_code`, `promotion_name`, `discount_amount`). Báo cáo `/bao-cao/kb/khuyen-mai` đọc từ đó.
- **Chưa làm** — frmVP_MapChiTietDVKT_KhuyenMai (giá khuyến mãi riêng từng DVKT). Hiện ưu đãi áp % trên tổng phiếu.
