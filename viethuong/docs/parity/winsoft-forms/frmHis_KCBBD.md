# `frmHis_KCBBD` — His \| Đăng ký KCB BĐ

- **Tiêu đề gốc trong mã:** Danh sách phòng khám
- **File nguồn:** `e.Medical/winHIS.Master/frmHis_KCBBD.cs` (loại `XtraForm`)
- **Kích thước form:** 821×418
- **Mở từ menu:** Tiện ích › Tiện ích - Nhóm 03 › Phòng Khám › Nơi đăng ký KCB ban đầu (BHYT)
- **Phân hệ kế hoạch:** BHYT, giám định, XML 130 · Luồng A · Mục 5.9 · GĐ 0
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** `p_Provincial_View_Code`, `pro_Del_KCBBD`, `pro_Ins_KCBBD`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_RowID | Row | `RowID` |
| col_KCBBDCode | Mã KCB (3 Ký tự cuối nơi ĐK KCBBD) | `KCBBDCode` |
| col_KCBBDName | Tên KCB | `KCBBDName` |
| col_ProvincialIDBHYT | Mã Tỉnh (2 Ký tự đầu nơi ĐK KCB) | `ProvincialIDBHYT` |
| col_ThongTuyenBHYT | Thông tuyến | `TT` |
| col_District_Code | Mã Tỉnh | `District_Code` |
| seachView_ProvincialName | Tỉnh, Thành phố | `ProvincialName` |
| seachView_ProvincialIDBHYT | Mã tỉnh, thành phố | `ProvincialIDBHYT` |
| col_Hospital_Route | Tuyến BV | `Hospital_Route` |
| colTuyenBV_TuyenBV_ID | ID | `TuyenBV_ID` |
| colTuyenBV_TuyenBV_Name | Tuyến BV | `TuyenBV_Name` |
| col_Hospital_Rank | Hạng BV | `Hospital_Rank` |
| col_Hospital_Address | Địa chỉ | `Hospital_Address` |
| col_Note | Ghi chú | `Note` |
| col_CV | C.Tuyến | `CV` |
| col_Ma_BV | Mã BV | `Ma_BV` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| grMain | GroupControl | Danh sách nơi đăng ký KCB BĐ |  | 0,0 | 821×418 |
| btnInGird | SimpleButton | In Gird |  | 756,1 | 64×20 |