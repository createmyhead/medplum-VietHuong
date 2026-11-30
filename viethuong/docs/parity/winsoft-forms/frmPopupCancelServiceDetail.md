# `frmPopupCancelServiceDetail` — Chi tiết bảng kê thu viện phí

- **Tiêu đề gốc trong mã:** Chi tiết bảng kê thu viện phí
- **File nguồn:** `e.Medical/winHIS.Statistics/frmPopupCancelServiceDetail.cs` (loại `XtraForm`)
- **Kích thước form:** 968×512
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** Chỉ định dịch vụ kỹ thuật · Luồng A · Mục 5.3 · GĐ A1
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_ServiceName | Dịch vụ | `ServiceName` |
| col_ServicePrice | Đơn giá | `ServicePrice` |
| col_DisparityPrice | Phụ thu BHYT | `DisparityPrice` |
| col_Quantity | Số lượng | `Quantity` |
| col_Amount | Thành tiền | `Amount` |
| col_ObjectCode | Đối tượng | `ObjectCode` |
| col_ServiceGroupName | Nhóm  | `ServiceGroupName` |
| col_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| lbGioitinh01 | LabelControl | Nữ |  | 175,56 | 13×13 |
| lbGioitinh01 | LabelControl | Nam |  | 175,56 | 13×13 |
| lbGioitinh01 | LabelControl | Khác |  | 175,56 | 13×13 |
| lbTileBHYT | LabelControl | BHYT  |  | 117,3 | 29×13 |
| lbTileBHYT | LabelControl | BHYT  |  | 117,3 | 29×13 |
| lbTileBHYT | LabelControl | BHYT  |  | 117,3 | 29×13 |
| txtAmountPhuthu | TextEdit | 0 |  | 82,86 | 243×20 |
| groupControl5 | GroupControl | Hành chánh |  | 2,0 | 635×152 |
| Properties |  | Giấy CV |  |  |  |
| lbTileBHYT | LabelControl |  0 %  |  | 117,3 | 29×13 |
| labelControl15 | LabelControl | Ngày vào |  | 362,24 | 46×13 |
| lbSothe | LabelControl | ST |  | 175,90 | 12×13 |
| lbNoiDKKCB | LabelControl | KCB |  | 175,107 | 19×13 |
| lbNgayvao | LabelControl | NV |  | 420,24 | 13×13 |
| lbTungay | LabelControl | TN |  | 420,92 | 13×13 |
| labelControl37 | LabelControl | : |  | 165,73 | 4×13 |
| lbDenngay | LabelControl | DN |  | 420,111 | 14×13 |
| lbNgayra | LabelControl | NR |  | 420,42 | 14×13 |
| Properties |  | Trái tuyến |  |  |  |
| labelControl16 | LabelControl | : |  | 412,24 | 4×13 |
| labelControl31 | LabelControl | : |  | 412,111 | 4×13 |
| labelControl36 | LabelControl | : |  | 165,56 | 4×13 |
| labelControl18 | LabelControl | Ngày ra |  | 370,42 | 38×13 |
| labelControl20 | LabelControl | Số thẻ BHYT |  | 101,90 | 59×13 |
| labelControl34 | LabelControl | : |  | 165,39 | 4×13 |
| labelControl19 | LabelControl | : |  | 165,90 | 4×13 |
| labelControl33 | LabelControl | : |  | 165,22 | 4×13 |
| labelControl26 | LabelControl | : |  | 412,42 | 4×13 |
| labelControl25 | LabelControl | Từ ngày |  | 368,92 | 40×13 |
| lbDiachi | LabelControl | Địa chỉ |  | 101,73 | 32×13 |
| labelControl24 | LabelControl | : |  | 412,92 | 4×13 |
| labelControl29 | LabelControl | : |  | 165,107 | 4×13 |
| lbGioitinh | LabelControl | Giới tính |  | 101,56 | 38×13 |
| labelControl27 | LabelControl | Đến ngày |  | 361,111 | 47×13 |
| labelControl30 | LabelControl | Nơi ĐK KCB |  | 101,107 | 54×13 |
| lbNamsinh | LabelControl | Năm sinh |  | 101,39 | 43×13 |
| lbHoten | LabelControl | Họ và Tên |  | 101,22 | 49×13 |
| lbHoten01 | LabelControl | ... |  | 175,22 | 9×13 |
| lbDiachi01 | LabelControl | DC |  | 175,73 | 14×13 |
| lbNamsinh01 | LabelControl | NS |  | 175,39 | 13×13 |
| lbGioitinh01 | LabelControl | GT |  | 175,56 | 13×13 |
| lbTuoi01 | LabelControl | TU |  | 212,39 | 13×13 |
| groupControl2 | GroupControl | Tổng hợp |  | 636,0 | 330×152 |
| labelControl2 | LabelControl | T.T |  | 170,110 | 16×13 |
| labelControl4 | LabelControl | BHYT Trả : |  | 27,48 | 51×13 |
| labelControl3 | LabelControl | Thực thu : |  | 24,131 | 56×13 |
| labelControl1 | LabelControl | Tổng tiền : |  | 26,27 | 52×13 |
| labelControl35 | LabelControl | Tỉ lệ miễn : |  | 29,108 | 51×13 |
| labelControl44 | LabelControl | Phụ thu : |  | 36,89 | 44×13 |
| labelControl11 | LabelControl | Thu phí : |  | 36,69 | 42×13 |
| labelControl43 | LabelControl | Số tiền |  | 350,114 | 33×13 |
| tabpageDetail | XtraTabPage | Chi tiết phát sinh |  |  | 958×328 |