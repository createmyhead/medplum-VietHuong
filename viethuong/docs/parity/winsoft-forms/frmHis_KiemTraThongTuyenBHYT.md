# `frmHis_KiemTraThongTuyenBHYT` — KIỂM TRA THÔNG TUYẾN THẺ BHYT

- **Tiêu đề gốc trong mã:** KIỂM TRA THÔNG TUYẾN THẺ BHYT
- **File nguồn:** `e.Medical/winHIS.Entry/frmHis_KiemTraThongTuyenBHYT.cs` (loại `XtraForm`)
- **Kích thước form:** 1284×719
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** BHYT, giám định, XML 130 · Luồng A · Mục 5.9 · GĐ A4
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** `p_BHYT_Log_CheckOnline_IU`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_List_cb_EmployeeCode | EmployeeCode | `EmployeeCode` |
| col_List_cb_EmployeeName | Họ và tên NV | `EmployeeName` |
| col_List_cb_IDCard | CCCD | `IDCard` |
| col_List_cb_TC_TT_Names | Họ tên cb Tra cứu | `TC_TT_Names` |
| col_List_cb_TC_TT_TK | TK | `TC_TT_TK` |
| col_List_cb_TC_TT_MK | MK | `TC_TT_MK` |
| colhis_MaThe | Mã thẻ BHYT | `maThe` |
| colhis_HoTen | Họ và Tên | `hoTen` |
| colhis_NgayVaoVien | Ngày_VV | `ngayVao` |
| colhis_NgayRaVien | Ngày_RV | `ngayRa` |
| colhis_CosokcbId | Cơ sở KCB | `maCSKCB` |
| colDKBD_KCBBDName | Nơi đăng ký KCB BĐ | `KCBBDName` |
| colDKBD_Ma_BV | Mã ĐKBD | `Ma_BV` |
| colhis_KetQuaDieuTri | KQ điều trị | `kqDieuTri` |
| colhis_TinhTrangRaVien | TT Ra viện | `tinhTrang` |
| colhis_STT | STT | `STT` |
| colhis_lyDoVV | Mã Lý do vv | `lyDoVV` |
| colhis_TEMP1 | TEMP1_ Mã ĐV | `TEMP1` |
| colhis_TEMP2 | TEMP2_ Tên ĐV | `TEMP2` |
| colKP_MaKhoa | Mã | `MaKhoa` |
| colKP_TenKhoa | Khoa Phòng | `TenKhoa` |
| colLydovv_ID | ID | `Ma` |
| colLydovv_Names | Lý do vv | `DienGiai` |
| colCard_UserKT | User Kiểm tra | `userKT` |
| colCard_TenCSKCB | Tên cơ sở KCB | `userKT` |
| colCard_ThoiGianKT | Thời gian KT | `thoiGianKT` |
| colCard_NoiDung | Nội dung thông báo | `thongBao` |
| col_tt_mcct_Id | Id | `Id` |
| col_tt_mcct_ngayTraCuu | Ngày Tra Cứu | `ngayTraCuu` |
| col_tt_mcct_maThe | Mã thẻ | `maThe` |
| col_tt_mcct_maCskcb | Mã CS KCB | `maCskcb` |
| col_tt_mcct_ngayVao | Ngày vào | `ngayVao` |
| col_tt_mcct_ngayRa | Ngày ra | `ngayRa` |
| col_tt_mcct_maDoiTuongKCB | Mã đối tượng đến KCB | `maDoiTuongKCB` |
| col_tt_mcct_tBNCCTMCCT | T_BNCCT | `tBNCCTMCCT` |
| col_tt_mcct_tBNCCTLuyKe | T_BNCCT lũy kế | `tBNCCTLuyKe` |
| col_tt_mcct_ngayNhanCong | Ngày gửi lên CTN | `ngayNhanCong` |
| col_tt_mcct_ngayNhan | Ngày gửi PMGĐ | `ngayNhan` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| lbCanhBaoTheHetHan | LabelControl | Thẻ còn  |  | 31,0 | 1226×25 |
| lbl_ghichu |  | <color=DarkCyan> |  |  |  |
| btnTC_NhapLai | SimpleButton | Nhập lại |  | 1085,30 | 99×30 |
| btnTC_TraCuu | SimpleButton | Tra Cứu |  | 984,30 | 99×30 |
| lbCanhBaoTheHetHan | LabelControl | ... |  | 31,0 | 1226×25 |
| labelControl10 | LabelControl | Mã thẻ/CCCD: |  | 233,37 | 83×16 |
| labelControl12 | LabelControl | Ngày sinh: |  | 831,37 | 58×15 |
| labelControl9 | LabelControl | Họ tên: |  | 492,37 | 40×16 |
| labelControl13 | LabelControl | Cb Tra cứu: |  | 4,63 | 69×16 |
| labelControl5 | LabelControl | Mã QR: |  | 32,38 | 41×15 |
| btnXacNhanTheMoi | SimpleButton | Xác nhận thẻ mới |  | 681,37 | 122×30 |
| xtraTabPage_LS_KCB | XtraTabPage | LỊCH SỬ KCB |  |  | 1274×327 |
| xtraTabPage_LS_KTThe | XtraTabPage | LỊCH SỬ KIỂM TRA THẺ |  |  | 1274×327 |
| xtraTabPage_LS_TIEN_MCCT | XtraTabPage | THÔNG TIN CÙNG CHI TRẢ |  |  | 1274×327 |
| groupBox_MCCT_ThongTinCCT | GroupBox | THÔNG TIN CÙNG CHI TRẢ |  | 0,74 | 1274×253 |
| groupBox_MCCT_GhiChu | GroupBox | GHI CHÚ |  | 0,0 | 1274×74 |
| lb_mcct_ghichu | LabelControl | ... |  | 12,23 | 15×22 |
| groupBox_TheMoi | GroupBox | THÔNG TIN THẺ MỚI |  | 2,202 | 1280×74 |
| labelControl1 | LabelControl | đến ngày |  | 448,26 | 52×16 |
| labelControl2 | LabelControl | Từ ngày: |  | 286,26 | 52×16 |
| labelControl3 | LabelControl | Số thẻ: |  | 29,26 | 42×16 |
| labelControl4 | LabelControl | Mã KCB BĐ: |  | 3,51 | 68×16 |
| groupBox_TheBH_HienTai | GroupBox | THÔNG TIN HÀNH CHÍNH |  | 2,90 | 1280×112 |
| labelControl18 | LabelControl | T_BNCCT Lũy Kế: |  | 1019,18 | 110×17 |
| labelControl14 | LabelControl | SX BHXH: |  | 1078,65 | 52×14 |
| labelControl72 | LabelControl | K.Vực: |  | 979,65 | 37×14 |
| labelControl17 | LabelControl | Số CCCD: |  | 585,20 | 56×16 |
| labelControl16 | LabelControl | CCCD ngày cấp: |  | 797,20 | 92×16 |
| labelControl8 | LabelControl | Ngày sinh: |  | 309,20 | 60×16 |
| labelControl25 | LabelControl | Mã KCB BĐ: |  | 3,89 | 68×16 |
| labelControl7 | LabelControl | G.Tính: |  | 456,20 | 42×16 |
| labelControl11 | LabelControl | Địa chỉ: |  | 27,43 | 44×16 |
| labelControl73 | LabelControl | Ngày miễn: |  | 807,65 | 65×16 |
| labelControl6 | LabelControl | Họ và tên: |  | 12,20 | 59×16 |
| labelControl24 | LabelControl | Số thẻ: |  | 29,65 | 42×16 |
| labelControl26 | LabelControl | Từ ngày: |  | 286,65 | 52×16 |
| labelControl15 | LabelControl | CQ BHXH: |  | 815,89 | 57×16 |
| labelControl74 | LabelControl | Ngày đủ 5 năm: |  | 613,65 | 91×16 |
| labelControl27 | LabelControl | đến ngày |  | 448,65 | 52×16 |