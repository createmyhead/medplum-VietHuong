# `frmKSK_DuyetChiTietGoiDVNhanVien` — Khai Báo Chi Tiết Gói Nhân Viên

- **Tiêu đề gốc trong mã:** Khai Báo Chi Tiết Gói Nhân Viên
- **File nguồn:** `e.Medical/iHealth/frmKSK_DuyetChiTietGoiDVNhanVien.cs` (loại `XtraForm`)
- **Kích thước form:** 1491×779
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** Khám sức khỏe · Luồng B · Mục 5B · GĐ B1–B2
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** `View_SearchService`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_StaffCode | Mã NV | `StaffCode` |
| col_StaffName | Tên NV | `StaffName` |
| col_Sex | G.Tính | `Sex` |
| col_BirthDay | Ngày Sinh | `BirthDay` |
| col_PositionCode | PositionCode | `PositionCode` |
| col_MaGoi | Mã gói | `MaGoi` |
| col_TenGoi | Tên gói | `TenGoi` |
| col_DepartmentCode | DepartmentCode | `DepartmentCode` |
| col_isCheck_Service | isCheck_Service | `isCheck_Service` |
| col_ContractServiceID | ContractServiceID | `ContractServiceID` |
| col_IDate | Ngày Duyệt | `IDate` |
| col_CTGoi_ServicePackageCode | Mã gói | `ServicePackageCode` |
| col_CTGoi_ServicePackageName | Tên gói | `ServicePackageName` |
| col_CTGoi_ServiceCode | Mã dịch vụ | `ServiceCode` |
| col_CTGoi_ServiceName | Tên dịch vụ | `ServiceName` |
| col_CTGoi_ServicePrice | Giá dịch vụ | `ServicePrice` |
| col_CTGoi_Chon | Chọn | `Chon` |
| col_CTGoi_TypePaidCode | Hình thức TT | `TypePaidCode` |
| col_CTGoi_DepartmentCode | DepartmentCode | `DepartmentCode` |
| col_CTGoi_MaGoi_MaDV | MaGoi_MaDV | `MaGoi_MaDV` |
| col_CTGoi_Status_Name | Tình trạng | `Status_Name` |
| col_add_ServiceCode | Mã dịch vụ | `ServiceCode` |
| col_add_ServiceName | Tên dịch vụ | `ServiceName` |
| col_add_ServicePrice | Giá dịch vụ | `ServicePrice` |
| col_add_TypePaidCode | Hình thức TT | `TypePaidCode` |
| col_add_RowID | RowID | `RowID` |
| col_add_Status_ | T.Trạng | `Status_` |
| col_search_RowID | RowID | `RowID` |
| col_search_ServiceCode | Mã DV | `ServiceCode` |
| col_search_ServiceName | Dịch vụ | `ServiceName` |
| col_search_ServicePrice | Đơn giá | `ServicePrice` |
| col_search_TypePaidCode | TypePaidCode | `TypePaidCode` |
| col_search_DepartmentCode | DepartmentCode | `DepartmentCode` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| lbTTien | LabelControl | 0 |  | 343,6 | 63×17 |
| lbSoDV | LabelControl | 0 |  | 102,6 | 103×17 |
| lbTongTienChiDinhThem | LabelControl | 0 |  | 657,6 | 63×17 |
| Panel1 |  | Panel1 |  |  |  |
| Panel2 |  | Panel2 |  |  |  |
| splitContainerControl1 | SplitContainerControl | splitContainerControl1 |  | 2,2 | 1487×775 |
| rdDaChon | RadioButton | Đã chọn dịch vụ |  | 228,53 | 113×18 |
| rdChuaChon | RadioButton | Chưa chọn dịch vụ |  | 84,53 | 127×18 |
| labelControl8 | LabelControl | Tìm N.Viên : |  | 12,7 | 68×14 |
| labelControl14 | LabelControl | Giới tính : |  | 28,29 | 52×14 |
| groupControl_GoiKSK | GroupControl | Dịch vụ chỉ định theo gói của công ty |  | 2,2 | 1008×363 |
| groupControl1 | GroupControl | Dịch vụ chỉ định thêm |  | 2,366 | 1008×270 |
| col_add_Delete | GridColumn | Xóa |  |  |  |
| labelControl9 | LabelControl | Dịch vụ: |  | 382,5 | 44×14 |
| lbTongTienChiDinhThem | LabelControl | Tổng tiền: |  | 657,6 | 63×17 |
| labelControl15 | LabelControl | Tổng tiền CĐ thêm: |  | 527,6 | 122×17 |
| labelControl13 | LabelControl | Tổng dịch vụ: |  | 10,6 | 86×17 |
| lbTTien | LabelControl | Tổng tiền: |  | 343,6 | 63×17 |
| lbSoDV | LabelControl | Giá trị hợp đồng: |  | 102,6 | 103×17 |
| lbTongTien | LabelControl | Tổng tiền: |  | 274,6 | 63×17 |
| btnPrintCD | SimpleButton | In CĐ |  | 734,75 | 78×26 |
| btn_Huy | SimpleButton | Hủy |  | 948,75 | 62×26 |
| btnTiep | SimpleButton | Tiếp |  | 567,75 | 68×26 |
| butCapNhatNgayDuyet | SimpleButton | C.Nhật Ngày Duyệt |  | 813,75 | 134×26 |
| butSave | SimpleButton | Lưu CT Gói |  | 636,75 | 97×26 |
| labelControl16 | LabelControl | Ngày duyệt: |  | 364,76 | 67×14 |
| labelControl7 | LabelControl | Đợt T.Toán: |  | 565,53 | 68×14 |
| labelControl12 | LabelControl | Người ph.Trách: |  | 9,76 | 89×14 |
| labelControl11 | LabelControl | Ngày kết thúc: |  | 795,30 | 82×14 |
| labelControl10 | LabelControl | Công ty: |  | 17,8 | 47×14 |
| labelControl6 | LabelControl | Giá trị hợp đồng: |  | 785,53 | 92×14 |
| labelControl5 | LabelControl | Ngày BĐ: |  | 583,30 | 50×14 |
| labelControl4 | LabelControl | Ký ngày: |  | 830,8 | 47×14 |
| labelControl3 | LabelControl | Số HĐ: |  | 595,8 | 38×14 |
| labelControl2 | LabelControl | Người ký: |  | 12,53 | 52×14 |
| labelControl1 | LabelControl | Tiêu đề: |  | 18,30 | 46×14 |