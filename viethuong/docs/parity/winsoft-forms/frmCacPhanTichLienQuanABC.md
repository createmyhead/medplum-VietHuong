# `frmCacPhanTichLienQuanABC` —  Phân tích ABC

- **Tiêu đề gốc trong mã:** Các phân tích liên quan ABC
- **File nguồn:** `e.Medical/winHIS.VenABC/frmCacPhanTichLienQuanABC.cs` (loại `XtraForm`)
- **Kích thước form:** 1111×516
- **Mở từ menu:** Dược › Dược nhà thuốc › P.Tích VEN/ABC › Phân Tích ABC/VEN
- **Phân hệ kế hoạch:** Dược lâm sàng: ADR, sai sót thuốc, ATC, ABC/VEN · Luồng A · Mục 5.16 · GĐ A6
- **Mở các form:** [`frmDelPhieu`](frmDelPhieu.md), [`frmPTABCVENbyChungLoai`](frmPTABCVENbyChungLoai.md), [`frmPTABCVENbyValue`](frmPTABCVENbyValue.md), [`frmPTABCbyChungLoai`](frmPTABCbyChungLoai.md), [`frmPTABCbyValue`](frmPTABCbyValue.md), [`frmPhanTich`](frmPhanTich.md), [`frmPhanTichABC`](frmPhanTichABC.md), [`frmPhanTichATC`](frmPhanTichATC.md), [`frmPhanTichMaTranABCVEN`](frmPhanTichMaTranABCVEN.md), [`frmPhanTichNABC`](frmPhanTichNABC.md), [`frmPhanTichTyLeSuDungThuocNoiVaNgoai`](frmPhanTichTyLeSuDungThuocNoiVaNgoai.md), [`frmPhanTichTyLeSuDungThuocNoiVaNgoaiByValue`](frmPhanTichTyLeSuDungThuocNoiVaNgoaiByValue.md), [`frmPhanTichVENbyChungLoai`](frmPhanTichVENbyChungLoai.md), [`frmPhanTichVenByTime`](frmPhanTichVenByTime.md), [`frmPhanTichVenbyValue`](frmPhanTichVenbyValue.md)
- **Stored procedure (qua BLL/DAL):** `sp_ThongKeABCTheoATC_NotABC`, `sp_ThongKeABCVEN`, `sp_ThongKeABCVENTheoThoiGian_NotABC`, `sp_ThongKeABCVENTheoThoiGian_NotABC_2Time`, `sp_ThongKeABCVENTheoThuocNoiNgoai`, `sp_ThongKeABCVEN_2Time`, `sp_ThongKeABCVEN_2Time_ThayDoiBac`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| col_rs_ItemName | Sản phẩm | `ItemName` |
| col_rs_Active | Hoạt chất | `Active` |
| col_rs_BietDuoc1 | Biệt dược | `BietDuoc` |
| col_rs_Generic | Generic | `Generic` |
| col_rs_VEN | VEN | `VENCode` |
| col_rs_CountryName | Nước SX | `CountryName` |
| col_rs_ATCCode | Mã ATC | `ATCCode` |
| col_rs_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| col_rs_Quantity | Số lượng | `Quantity` |
| col_rs_UnitPriceVAT | Đ.Giá VAT | `UnitPriceVAT` |
| colDanhSach_Id | Id | `Id` |
| colDanhSach_ItemName | Sản phẩm | `ItemName` |
| colDanhSach_Active | Hoạt chất | `Active` |
| colDanhSach_BietDuoc1 | Biệt dược | `BietDuoc1` |
| colDanhSach_Generic | Generic | `Generic` |
| colDanhSach_VEN | VEN | `VEN` |
| colDanhSach_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| colDanhSach_Quantity | Số lượng | `Quantity` |
| colDanhSach_UnitPriceVAT | Đ.Giá VAT | `UnitPriceVAT` |
| colDanhSach_Amount | Thành tiền | `Amount` |
| colDanhSach_Total | Tổng | `Total` |
| colDanhSach_TiLe | Tỉ lệ | `TiLe` |
| colDanhSach_TiLeTL | Tỉ lệ TL | `TiLeTL` |
| colDanhSach_ABC | ABC | `ABC` |
| colABC_NoiNgoai_ItemName | Sản phẩm | `ItemName` |
| colABC_NoiNgoai_Active | Hoạt chất | `Active` |
| colABC_NoiNgoai_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| colABC_NoiNgoai_CountryName | Nước SX | `CountryName` |
| colABC_NoiNgoai_Quantity | Số lượng | `Quantity` |
| colABC_NoiNgoai_UnitPriceVAT | Đ.Giá VAT | `UnitPriceVAT` |
| colABC_NoiNgoai_Amount | Thành tiền | `Amount` |
| colABC_NoiNgoai_Total | Tổng | `Total` |
| colABC_NoiNgoai_TiLe | Tỉ lệ | `TiLe` |
| colABC_NoiNgoai_TiLeTL | Tỉ lệ TL | `TiLeTL` |
| colABC_NoiNgoai_ABC | ABC | `ABC` |
| colATC_ItemName | Sản phẩm | `ItemName` |
| colATC_Active | Hoạt chất | `Active` |
| colATC_ATCCode | Mã ATC | `ATCCode` |
| colATC_UnitOfMeasureName | ĐVT | `UnitOfMeasureName` |
| colATC_Quantity | Số lượng | `Quantity` |
| colATC_UnitPriceVAT | Đ.Giá VAT | `UnitPriceVAT` |
| colATC_Amount | Thành tiền | `Amount` |
| colATC_Total | Tổng | `Total` |
| colABCby2Time_iTime | Thời gian | `iTime` |
| colABCby2Time_TenSP | Sản phẩm | `TenSP` |
| colABCby2Time_TenHC | Hoạt chất | `TenHC` |
| colABCby2Time_VEN | VEN | `VEN` |
| colABCby2Time_DVT | ĐVT | `DVT` |
| colABCby2Time_SoLuong | Số lượng | `SoLuong` |
| colABCby2Time_DonGiaVAT | Đ.Giá VAT | `DonGiaVAT` |
| colABCby2Time_ThanhTien | Thành tiền | `ThanhTien` |
| colABCby2Time_Tong | Tổng | `Tong` |
| colABCby2Time_TiLe | Tỉ lệ | `TiLe` |
| colABCby2Time_TiLeTL | Tỉ lệ TL | `TiLeTL` |
| colABCby2Time_ABC | ABC | `ABC` |
| colVEN_TenSP | Sản phẩm | `TenSP` |
| colVEN_TenHC | Hoạt chất | `TenHC` |
| colVEN_VEN | VEN | `VEN` |
| colVEN_DVT | ĐVT | `DVT` |
| colVEN_SoLuong | Số lượng | `SoLuong` |
| colVEN_DonGiaVAT | Đ.Giá VAT | `DonGiaVAT` |
| colVEN_ThanhTien | Thành tiền | `ThanhTien` |
| colVEN_Tong | Tổng | `Tong` |
| colVenBy2Time_iTime | Thời gian | `iTime` |
| colVenBy2Time_TenSP | Sản phẩm | `TenSP` |
| colVenBy2Time_TenHC | Hoạt chất | `TenHC` |
| colVenBy2Time_VEN | VEN | `VEN` |
| colVenBy2Time_DVT | ĐVT | `DVT` |
| colVenBy2Time_SoLuong | Số lượng | `SoLuong` |
| colVenBy2Time_DonGiaVAT | Đ.Giá VAT | `DonGiaVAT` |
| colVenBy2Time_ThanhTien | Thành tiền | `ThanhTien` |
| colVenBy2Time_Tong | Tổng | `Tong` |
| gridColumn46 | Sản phẩm | `TenSP` |
| gridColumn47 | Hoạt chất | `TenHC` |
| gridColumn48 | ĐVT | `DVT` |
| gridColumn49 | Đ.Giá VAT | `DonGiaVAT` |
| SL1 | Số lương T1 | `SL1` |
| SL2 | Số lượng T2 | `SL2` |
| TT1 | Thành tiền T1 | `TT1` |
| TT2 | Thành tiền T2 | `TT2` |
| ChenhLech | Chênh lệch | `ChenhLech` |
| ABC1 | ABC T1 | `ABC1` |
| ABC2 | ABC T2 | `ABC2` |
| gridColumn50 | VEN | `VEN` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| tabPage01 | XtraTabPage | Chọn dữ liệu |  |  | 942×510 |
| groupControl1 | GroupControl | Lọc dữ liệu |  | 2,2 | 938×90 |
| btnDelPhieu | SimpleButton | Xóa phiếu |  | 771,26 | 93×21 |
| btnSave | SimpleButton | Lưu |  | 700,26 | 66×21 |
| btnPathExcel | SimpleButton | ... |  | 442,50 | 25×20 |
| labelControl1 | LabelControl | Đường dẫn : |  | 120,53 | 61×13 |
| rdImpFileExcel | RadioButton | Import file excel |  | 13,51 | 102×17 |
| rdRepository | RadioButton | Dữ liệu từ kho |  | 13,28 | 92×17 |
| label1 | Label | Số Phiếu : |  | 490,30 | 55×13 |
| label5 | Label | Kho : |  | 149,30 | 32×13 |
| label7 | Label | Từ ngày : |  | 127,6 | 54×13 |
| label8 | Label | Đến ngày : |  | 303,6 | 61×13 |
| tabPage02 | XtraTabPage | Phân tích ABC  |  |  | 942×510 |
| groupFilter | GroupControl | Lọc dữ liệu |  | 2,2 | 938×64 |
| label3 | Label | Phiếu : |  | 26,30 | 40×13 |
| label2 | Label | Phóm VEN : |  | 4,7 | 62×13 |
| btnDMABCVEN | SimpleButton | In danh mục ABC/VEN |  | 674,30 | 141×23 |
| btnMaTran | SimpleButton | % Ma trân ABC/VEN |  | 674,6 | 141×23 |
| btnDMNABC | SimpleButton | In danh mục N/ABC |  | 527,30 | 141×23 |
| btnDMABC | SimpleButton | In danh mục ABC |  | 380,30 | 141×23 |
| btnPTNABC | SimpleButton | Phân tích N/ABC VEN |  | 527,6 | 141×23 |
| btnXem | SimpleButton | Xem |  | 307,6 | 67×47 |
| btnPTAABC | SimpleButton | Phân tích A/ABC VEN |  | 380,6 | 141×23 |
| tabPage03 | XtraTabPage | Phân tích ABC nội ngoại |  |  | 942×510 |
| groupControl2 | GroupControl | Lọc dữ liệu |  | 2,2 | 938×50 |
| btnPTTheoGiaTri__NoiNgoai | SimpleButton | Phân tích theo\r\ngiá trị |  | 480,7 | 117×35 |
| btnPTTheoChungLoai_NoiNgoai | SimpleButton | Phân tích theo\r\nchủng loại |  | 366,7 | 110×35 |
| label4 | Label | Phiếu : |  | 22,17 | 40×13 |
| btnView_NoiNgoai | SimpleButton | Xem |  | 295,7 | 67×35 |
| tabPage04 | XtraTabPage | Phân tích ATC |  |  | 942×510 |
| groupControl3 | GroupControl | Lọc dữ liệu |  | 2,2 | 938×44 |
| btnPTATC | SimpleButton | Phân tích ATC |  | 472,6 | 108×30 |
| btnInDMATC | SimpleButton | In danh mục |  | 370,6 | 100×30 |
| btnView_ATC | SimpleButton | Xem |  | 299,6 | 69×30 |
| label10 | Label | Phiếu : |  | 19,14 | 40×13 |
| tabPage05 | XtraTabPage | Phân tích ABC giữa 2 phiếu |  |  | 942×510 |
| groupControl5 | GroupControl | Lọc dữ liệu |  | 2,2 | 938×57 |
| btnPTABCVENByValue | SimpleButton | Phân tích ABC/VEN\r\ntheo giá trị |  | 741,8 | 128×42 |
| btnPTABCVENbyChungLoai | SimpleButton | Phân tích ABC/VEN\r\ntheo chủng loại |  | 604,8 | 133×42 |
| btnPTABCByValue | SimpleButton | Phân tích ABC\r\ntheo giá trị |  | 491,8 | 110×42 |
| btnPTABCbyChungLoai | SimpleButton | Phân tích ABC\r\ntheo chủng loại |  | 372,8 | 116×42 |
| label6 | Label | Phiếu 2: |  | 11,31 | 46×13 |
| label9 | Label | Phiếu 1: |  | 11,9 | 46×13 |
| btnView_ABCby2Time | SimpleButton | Xem |  | 302,8 | 67×42 |
| tabPage06 | XtraTabPage | Phân tích VEN |  |  | 942×510 |
| groupControl4 | GroupControl | Lọc dữ liệu |  | 2,2 | 938×47 |
| btnPTVEN | SimpleButton | Phân tích VEN |  | 475,8 | 102×30 |
| btnInDM_VEN | SimpleButton | In danh mục |  | 369,8 | 103×30 |
| btnView_VEN | SimpleButton | Xem |  | 299,8 | 67×30 |
| label11 | Label | Phiếu : |  | 15,16 | 40×13 |
| tabPage07 | XtraTabPage | Phân tích VEN giữa 2 phiếu |  |  | 942×510 |
| groupControl6 | GroupControl | Lọc dữ liệu |  | 0,0 | 942×43 |
| btnPTVENByValue | SimpleButton | P.Tích VEN Theo G.Trị |  | 709,8 | 139×25 |
| btnPTVENbyChungLoai | SimpleButton | P.Tích VEN Theo Chủng Loại |  | 544,8 | 163×25 |
| label12 | Label | Phiếu 2 : |  | 195,14 | 49×13 |
| label13 | Label | Phiếu 1 : |  | 5,14 | 49×13 |
| btnView_VenBy2Time | SimpleButton | Xem |  | 474,8 | 67×25 |
| tabPage08 | XtraTabPage | Chỉ số hiệu quả |  |  | 942×510 |
| groupControl7 | GroupControl | Lọc dữ liệu |  | 2,2 | 938×39 |
| btnPhantich_ChiSoHQ | SimpleButton | Phân tích |  | 464,6 | 89×25 |
| label14 | Label | Phiếu 2 : |  | 203,13 | 49×13 |
| label15 | Label | Phiếu 1 : |  | 13,14 | 49×13 |
| btnView_ChiSoHQ | SimpleButton | Xem |  | 394,6 | 67×25 |