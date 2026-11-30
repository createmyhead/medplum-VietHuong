# `frmKSK_DuyetHS_KSK_NhanVien` — DUYỆT CHI TIẾT GÓI KHÁM SỨC KHỎE CÔNG TY

- **Tiêu đề gốc trong mã:** DUYỆT CHI TIẾT GÓI KHÁM SỨC KHỎE CÔNG TY
- **File nguồn:** `e.Medical/winHIS.Entry/frmKSK_DuyetHS_KSK_NhanVien.cs` (loại `XtraForm`)
- **Kích thước form:** 1201×675
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** Khám sức khỏe · Luồng B · Mục 5B · GĐ B1–B2
- **Mở các form:** [`frmReportEditGeneral`](frmReportEditGeneral.md)
- **Stored procedure (qua BLL/DAL):** `pro_Del_PatientReceive`, `pro_GetPatientCode`, `pro_Ins_PatientReceive`, `pro_Ins_Patients`, `pro_Ins_SuggestedServiceReceipt`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_ServiceCode | ServiceCode | `ServiceCode` |
| col_ServiceName | Dịch vụ kỹ thuật | `ServiceName` |
| col_ServicePrice | Đơn giá | `ServicePrice` |
| col_DepartmentCode | Ph. Thực hiện | `DepartmentCode` |
| colPhong_DepartmentCode | DepartmentCode | `DepartmentCode` |
| colPhong_DepartmentName | Phòng thực hiện | `DepartmentName` |
| col_isChiDinhThem | isChiDinhThem | `isChiDinhThem` |
| col_ServiceGroupCode | ServiceGroupCode | `ServiceGroupCode` |
| col_Check | In | `Check` |
| col_ReceiptID | ReceiptID | `ReceiptID` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| lbWarning_ThuPhi | LabelControl | Bệnh Nhân Phát Sinh Thêm Chi Phí, Cần Thanh Toán Trước Khi Thực Hiện. |  | 293,8 | 602×19 |
| lbWarning_ThuPhi | LabelControl | Bệnh Nhân Phát Sinh Thêm Chi Phí, Cần Thanh Toán Trước Khi Thực Hiện. |  | 293,8 | 602×19 |
| butPrint_KQXetNghiem | SimpleButton | In KQ XN |  | 594,5 | 81×28 |
| butPrint | SimpleButton | F6 - In CĐ |  | 512,5 | 81×28 |
| butExit | SimpleButton | Thoát |  | 676,5 | 75×28 |
| butDuyet | SimpleButton | Duyệt |  | 434,5 | 77×28 |