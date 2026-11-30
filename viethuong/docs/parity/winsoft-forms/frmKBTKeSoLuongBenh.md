# `frmKBTKeSoLuongBenh` — BC \| Thống kê lượt khám bệnh

- **Tiêu đề gốc trong mã:** Thống kê doanh thu nhà thuốc
- **File nguồn:** `e.Medical/winHIS.Statistics/frmKBTKeSoLuongBenh.cs` (loại `XtraForm`)
- **Kích thước form:** 1051×526
- **Mở từ menu:** Báo cáo › PageGroup_BCao01 › Hoạt động khám bệnh › Thống kê lượt khám bệnh
- **Phân hệ kế hoạch:** Khám bệnh, hồ sơ ngoại trú, thống kê khám · Luồng A · Mục 5.2 · GĐ A1
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** `pro_View_ListReportReceive`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| collist_WorkDate | Ngày | `WorkDate` |
| collist_ObjectName | Đối tượng | `ObjectName` |
| collist_SL_KhamMoi | Lượt khám mới | `SL_KhamMoi` |
| collist_SL_TaiKham | Lượt TK | `SL_TaiKham` |
| collist_SL_KhamMoi_KSKCTy | KSK CTy khám mới | `SL_KhamMoi_KSKCTy` |
| collist_SL_TaiKham_KSKCTy | KSK CTy TK | `SL_TaiKham_KSKCTy` |
| collist_SL_KhamMoi_BHTuNhan | BH Tư nhân Khám mới | `SL_KhamMoi_BHTuNhan` |
| collist_SL_TaiKham_BHTuNhan | BH Tư nhân TK | `SL_TaiKham_BHTuNhan` |
| collist_SL_KhamMoi_KSKCaNhan | KSK Cá nhân Khám mới | `SL_KhamMoi_KSKCaNhan` |
| collist_SL_TaiKham_KSKCaNhan | KSK Cá nhân TK | `SL_TaiKham_KSKCaNhan` |
| collist_TongLuot_KB | Tổng lượt KB | `TongLuot_KB` |
| colCT_PatientReceiveID | PatientReceiveID | `PatientReceiveID` |
| colCT_PatientCode | Mã bệnh nhân | `PatientCode` |
| colCT_PatientName | Họ & tên | `PatientName` |
| colCT_PatientBirthyear | Năm sinh | `PatientBirthyear` |
| colCT_PatientGender | Giới tính | `PatientGender` |
| colCT_DepartmentName | Phòng Thực Hiện | `DepartmentName` |
| colCT_ReceiptID | ReceiptID | `ReceiptID` |
| colCT_StatusName | T.Trạng | `StatusName` |
| colCT_Status | Status | `Status` |
| colCT_PaidName | Đóng tiền | `PaidName` |
| colCT_Paid | Paid | `Paid` |
| colCT_WorkDate | Ngày | `WorkDate` |
| colCT_DepartmentNameOrder | Nơi Chỉ Định | `DepartmentNameOrder` |
| colCT_ServiceName | Dịch vụ kỹ thuật | `ServiceName` |
| colPK_DepartmentName | Phòng khám | `DepartmentName` |
| colPK_ObjectName | Đối tượng | `ObjectName` |
| colPK_SL_KhamMoi | Lượt khám mới | `SL_KhamMoi` |
| colPK_SL_TaiKham | Lượt TK | `SL_TaiKham` |
| colPK_SL_KhamMoi_KSKCTy | KSK CTy khám mới | `SL_KhamMoi_KSKCTy` |
| colPK_SL_TaiKham_KSKCTy | KSK CTy TK | `SL_TaiKham_KSKCTy` |
| colPK_SL_KhamMoi_BHTuNhan | BH Tư nhân Khám mới | `SL_KhamMoi_BHTuNhan` |
| colPK_SL_TaiKham_BHTuNhan | BH Tư nhân TK | `SL_TaiKham_BHTuNhan` |
| colPK_SL_KhamMoi_KSKCaNhan | KSK Cá nhân Khám mới | `SL_KhamMoi_KSKCaNhan` |
| colPK_SL_TaiKham_KSKCaNhan | KSK Cá nhân TK | `SL_TaiKham_KSKCaNhan` |
| colPK_TongLuot_KB | Tổng lượt KB | `TongLuot_KB` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| page01 | XtraTabPage | Thống kê lượt khám tổng hợp |  |  | 1045×455 |
| page02 | XtraTabPage | Danh sách đăng ký khám Chi Tiết |  |  | 1045×455 |
| page03 | XtraTabPage | Thống kê bệnh theo phòng khám |  |  | 1045×455 |
| page04 | XtraTabPage | Lược đồ TK theo ca nhận bệnh |  |  | 1045×455 |
| butPrint | SimpleButton | File BC |  | 957,6 | 73×26 |
| butRefesh | SimpleButton | Lấy dữ liệu |  | 861,6 | 95×26 |
| Properties |  | Thanh Toán |  |  |  |