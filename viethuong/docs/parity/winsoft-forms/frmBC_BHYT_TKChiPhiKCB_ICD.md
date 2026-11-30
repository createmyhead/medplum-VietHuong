# `frmBC_BHYT_TKChiPhiKCB_ICD` — BC \| BH TK Chi Phí KCB ICD

- **Tiêu đề gốc trong mã:** Báo cáo BHYT 19, 20, 21, 79, 80, TE
- **File nguồn:** `e.Medical/winHIS.ViewPopup/frmBC_BHYT_TKChiPhiKCB_ICD.cs` (loại `XtraForm`)
- **Kích thước form:** 1156×728
- **Mở từ menu:** Báo cáo › PageGroup_BCao05 › Báo cáo BHYT › Thống kê chi phí KCB theo ICD
- **Phân hệ kế hoạch:** BHYT, giám định, XML 130 · Luồng A · Mục 5.9 · GĐ A4
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** `p_baocao_view_tk_chiphi_kcb_icd`, `p_baocao_view_tk_chiphi_kcb_icd_bv_hang03`

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| printPreviewStaticItem5 | PrintPreviewStaticItem | Nothing |  |  |  |
| printPreviewBarItem99 | PrintPreviewBarItem | Stop |  |  |  |
| printPreviewStaticItem6 | PrintPreviewStaticItem | 100% |  |  |  |
| printPreviewStaticItem9 | PrintPreviewStaticItem | Nothing |  |  |  |
| printPreviewBarItem149 | PrintPreviewBarItem | Stop |  |  |  |
| printPreviewStaticItem10 | PrintPreviewStaticItem | 100% |  |  |  |
| grReport | GroupControl | Chọn thời gian xem báo cáo |  | 0,31 | 1156×106 |
| butView_BC | SimpleButton | Xem BC |  | 519,73 | 87×27 |
| groupControl1 | GroupControl | Kết quả - Báo cáo |  | 0,137 | 1156×565 |
| previewBar_Header_BC | PreviewBar | Toolbar |  |  |  |
| printPreviewBarItem2_network | PrintPreviewBarItem | Document Map |  |  |  |
| printPreviewBarItem3 | PrintPreviewBarItem | Parameters |  |  |  |
| printPreviewBarItem4 | PrintPreviewBarItem | Thumbnails |  |  |  |
| printPreviewBarItem5 | PrintPreviewBarItem | Search |  |  |  |
| printPreviewBarItem6 | PrintPreviewBarItem | Customize |  |  |  |
| printPreviewBarItem7_folder | PrintPreviewBarItem | Open |  |  |  |
| printPreviewBarItem8 | PrintPreviewBarItem | Save |  |  |  |
| printPreviewBarItem9 | PrintPreviewBarItem | &Print... |  |  |  |
| printPreviewBarItem10 | PrintPreviewBarItem | P&rint |  |  |  |
| printPreviewBarItem11 | PrintPreviewBarItem | Page Set&up... |  |  |  |
| printPreviewBarItem12 | PrintPreviewBarItem | Header And Footer |  |  |  |
| printPreviewBarItem13 | PrintPreviewBarItem | Scale |  |  |  |
| printPreviewBarItem14 | PrintPreviewBarItem | Hand Tool |  |  |  |
| printPreviewBarItem15 | PrintPreviewBarItem | Magnifier |  |  |  |
| printPreviewBarItem16 | PrintPreviewBarItem | Zoom Out |  |  |  |
| zoomBarEditItem1 | ZoomBarEditItem | Zoom |  |  |  |
| printPreviewBarItem17 | PrintPreviewBarItem | Zoom In |  |  |  |
| printPreviewBarItem18 | PrintPreviewBarItem | First Page |  |  |  |
| printPreviewBarItem19 | PrintPreviewBarItem | Previous Page |  |  |  |
| printPreviewBarItem20 | PrintPreviewBarItem | Next Page |  |  |  |
| printPreviewBarItem21 | PrintPreviewBarItem | Last Page |  |  |  |
| printPreviewBarItem22 | PrintPreviewBarItem | Multiple Pages |  |  |  |
| printPreviewBarItem23 | PrintPreviewBarItem | &Color... |  |  |  |
| printPreviewBarItem24 | PrintPreviewBarItem | &Watermark... |  |  |  |
| printPreviewBarItem25 | PrintPreviewBarItem | Export Document... |  |  |  |
| printPreviewBarItem26_email | PrintPreviewBarItem | Send via E-Mail... |  |  |  |
| printPreviewBarItem27_exit | PrintPreviewBarItem | E&xit |  |  |  |
| previewBar_Footer_BC | PreviewBar | Status Bar |  |  |  |
| printPreviewStaticItem1 | PrintPreviewStaticItem | Nothing |  |  |  |
| printPreviewBarItem1 | PrintPreviewBarItem | Stop |  |  |  |
| printPreviewStaticItem2 | PrintPreviewStaticItem | 100% |  |  |  |
| printPreviewSubItem1 | PrintPreviewSubItem | &File |  |  |  |
| printPreviewSubItem2 | PrintPreviewSubItem | &View |  |  |  |
| printPreviewSubItem4 | PrintPreviewSubItem | &Page Layout |  |  |  |
| printPreviewBarItem28 | PrintPreviewBarItem | &Facing |  |  |  |
| printPreviewBarItem29 | PrintPreviewBarItem | &Continuous |  |  |  |
| barToolbarsListItem1 | BarToolbarsListItem | Bars |  |  |  |
| printPreviewSubItem3 | PrintPreviewSubItem | &Background |  |  |  |
| printPreviewBarCheckItem1 | PrintPreviewBarCheckItem | PDF File |  |  |  |
| printPreviewBarCheckItem2 | PrintPreviewBarCheckItem | HTML File |  |  |  |
| printPreviewBarCheckItem3 | PrintPreviewBarCheckItem | MHT File |  |  |  |
| printPreviewBarCheckItem4 | PrintPreviewBarCheckItem | RTF File |  |  |  |
| printPreviewBarCheckItem5 | PrintPreviewBarCheckItem | XLS File |  |  |  |
| printPreviewBarCheckItem6 | PrintPreviewBarCheckItem | XLSX File |  |  |  |
| printPreviewBarCheckItem7 | PrintPreviewBarCheckItem | CSV File |  |  |  |
| printPreviewBarCheckItem8 | PrintPreviewBarCheckItem | Text File |  |  |  |
| printPreviewBarCheckItem9 | PrintPreviewBarCheckItem | Image File |  |  |  |
| printPreviewBarCheckItem10 | PrintPreviewBarCheckItem | PDF File |  |  |  |
| printPreviewBarCheckItem11 | PrintPreviewBarCheckItem | MHT File |  |  |  |
| printPreviewBarCheckItem12 | PrintPreviewBarCheckItem | RTF File |  |  |  |
| printPreviewBarCheckItem13 | PrintPreviewBarCheckItem | XLS File |  |  |  |
| printPreviewBarCheckItem14 | PrintPreviewBarCheckItem | XLSX File |  |  |  |
| printPreviewBarCheckItem15 | PrintPreviewBarCheckItem | CSV File |  |  |  |
| printPreviewBarCheckItem16 | PrintPreviewBarCheckItem | Text File |  |  |  |
| printPreviewBarCheckItem17 | PrintPreviewBarCheckItem | Image File |  |  |  |