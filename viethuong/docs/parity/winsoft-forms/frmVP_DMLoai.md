# `frmVP_DMLoai` — VP \| Loại Viện Phí

- **Tiêu đề gốc trong mã:** Khai báo loại viện phí
- **File nguồn:** `e.Medical/winHIS.Master/frmVP_DMLoai.cs` (loại `XtraForm`)
- **Kích thước form:** 666×358
- **Mở từ menu:** Viện phí › VP - Danh mục › Danh mục › Khai báo loại viện phí
- **Phân hệ kế hoạch:** Viện phí, thu ngân, ưu đãi, hóa đơn · Luồng A · Mục 5.8 · GĐ A3
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** `pro_Del_ServiceCategory`, `pro_Ins_ServiceCategory`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_ServiceCategoryCode | Mã | `ServiceCategoryCode` |
| col_ServiceCategoryName | Tên loại viện phí | `ServiceCategoryName` |
| col_Service_Group_Code | Nhóm viện phí | `ServiceGroupCode` |
| view_ServiceGroupCode | Mã nhóm | `ServiceGroupCode` |
| view_ServiceGroupName | Tên nhóm | `ServiceGroupName` |
| col_ServiceCategorySTT | STT | `STT` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| grMain | GroupControl | Danh mục loại viện phí |  | 0,0 | 666×358 |
| butPrint | SimpleButton | In |  | 612,0 | 51×22 |