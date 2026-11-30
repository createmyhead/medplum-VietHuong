# `frm_BM04_YTTN_TNTT` — BM04 \| Tai nạn thương tích

- **Tiêu đề gốc trong mã:** Tiêm vaccin dịch vụ ngoài CT.TCMR quốc gia
- **File nguồn:** `e.Medical/winHIS.Statistics/frm_BM04_YTTN_TNTT.cs` (loại `Form`)
- **Kích thước form:** 843×356
- **Mở từ menu:** Báo cáo › PageGroup_BCao01 › Hoạt động khám bệnh › Vụ điều trị › BM : 4/YTTN - Tai nạn thương tích
- **Phân hệ kế hoạch:** Báo cáo (theo phân hệ nguồn) · Luồng A · Mục 7 · GĐ R
- **Mở các form:** [`frmExcelPathName`](frmExcelPathName.md)
- **Stored procedure (qua BLL/DAL):** `p_View_vudieutri_TNTT`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_TNTTID | TNTTID | `TNTTID` |
| col_TNTTName | Tên tai nạn thương tích | `TNTTName` |
| col_SLMac | Số lượng mắc | `SLMac` |
| col_SLChet | Số lượng tử vong | `SLChet` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| butPrint | SimpleButton | In báo cáo |  | 752,6 | 81×26 |
| butRefesh | SimpleButton | Lấy dữ liệu |  | 649,6 | 102×26 |