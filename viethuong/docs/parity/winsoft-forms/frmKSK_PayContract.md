# `frmKSK_PayContract` — Chi tiết các đợt thanh toán

- **Tiêu đề gốc trong mã:** Chi tiết các đợt thanh toán
- **File nguồn:** `e.Medical/iHealth/frmKSK_PayContract.cs` (loại `XtraForm`)
- **Kích thước form:** 1063×583
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** Khám sức khỏe · Luồng B · Mục 5B · GĐ B1–B2
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** —

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_th_Serial | Đợt TT | `Serial` |
| col_th_Payer | Người trả | `Payer` |
| col_th_Payee | Người nhận | `Payee` |
| col_th_Amount | Số tiền đã thanh toán | `Amount` |
| col_th_HasPay | Đã thanh toán | `HasPay` |
| col_th_PayCode | PayCode | `PayCode` |
| col_th_Pay | Số tiền còn lại | `Pay` |
| col_th_DatePay | Ngày TT | `DatePay` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| labelControl1 | LabelControl | Số hợp đồng |  | 10,10 | 60×13 |
| labelControl2 | LabelControl | Tiêu đề hợp đồng: |  | 261,10 | 87×13 |
| labelControl3 | LabelControl | Người T.Toán: |  | 10,419 | 80×14 |
| labelControl4 | LabelControl | Người nhận T.Toán: |  | 442,419 | 111×14 |
| labelControl5 | LabelControl | Đợt T.Toán: |  | 833,419 | 68×14 |
| labelControl6 | LabelControl | Số tiền T.Toán: |  | 466,442 | 87×14 |
| labelControl7 | LabelControl | Ngày T.Toán: |  | 24,442 | 66×13 |
| labelControl8 | LabelControl | Số hóa đơn: |  | 229,442 | 67×14 |
| labelControl9 | LabelControl | Phương thức T.Toán: |  | 780,442 | 121×14 |
| labelControl10 | LabelControl | Nội dung: |  | 37,466 | 53×14 |
| btnAddNew | SimpleButton | F1 - Thêm mới |  | 288,552 | 109×24 |
| labelControl11 | LabelControl | Tiền cần T.Toán: |  | 806,396 | 95×14 |
| btnSave | SimpleButton | F2 - Cập nhật |  | 398,552 | 106×24 |
| btnDel | SimpleButton | Xóa |  | 586,552 | 80×24 |
| btnExit | SimpleButton | Thoát |  | 667,552 | 80×24 |
| btnIgnore | SimpleButton | Bỏ qua |  | 505,552 | 80×24 |
| labelControl12 | LabelControl | Giá trị HĐ: |  | 227,396 | 55×14 |
| labelControl13 | LabelControl | Đã T.Toán: |  | 498,397 | 55×13 |