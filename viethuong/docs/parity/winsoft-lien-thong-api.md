# Đặc tả API liên thông (trích từ mã nguồn WinSoft)

> Trích tự động từ `eMedicalPortalBHYT`, `eMedicalPortalPharmacy`, `eMedicalPortalHSBASync`, `eMedicalSMS`. **Chỉ có endpoint, tên hàm, tên trường.** Không có tài khoản/mật khẩu (đặt trong cấu hình từng cơ sở).
> Dùng để thay các `stub` trong `packages/lien-thong` và `packages/xml130`. **Bắt buộc kiểm tra lại với tài liệu kỹ thuật chính thức** của BHXH/BYT trước khi chạy thật, vì cổng có thể đã đổi phiên bản.

## `eMedicalPortalBHYT/eMedicalPortalBHYT/FuncPortalBHYT.cs`

| Hằng | Endpoint |
|---|---|
| `httpGetToken` | `https://egw.baohiemxahoi.gov.vn/api/token/take` |
| `httpLichSuKCB` | `https://egw.baohiemxahoi.gov.vn/api/egw/nhanLichSuKCB?token={0}&id_token={1}&username={2}&password={3}` |
| `httpNhanHoSoKCBChiTiet` | `https://egw.baohiemxahoi.gov.vn/api/egw/nhanHoSoKCBChiTiet?token={0}&id_token={1}&username={2}&password={3}&maHoSo={4}` |
| `httpKQNhanLichSuKCB595` | `https://egw.baohiemxahoi.gov.vn/api/egw/KQNhanLichSuKCB595?token={0}&id_token={1}&username={2}&password={3}` |
| `httpKQNhanLichSuKCB2018` | `https://egw.baohiemxahoi.gov.vn/api/egw/NhanLichSuKCB2018?token={0}&id_token={1}&username={2}&password={3}` |
| `httpKQNhanLichSuKCB2019` | `https://egw.baohiemxahoi.gov.vn/api/egw/KQNhanLichSuKCB2019?token={0}&id_token={1}&username={2}&password={3}` |
| `httpKQNhanLichSuKCB2024` | `https://egw.baohiemxahoi.gov.vn/api/egw/KQNhanLichSuKCB2024?token={0}&id_token={1}&username={2}&password={3}` |
| `httpKQNhanLichSuKCB2025` | `https://egw.baohiemxahoi.gov.vn/api/egw/Lskcb2025?token={0}&id_token={1}&username={2}&password={3}` |
| `httpTraCuu_MCCT_2026` | `http://egw.baohiemxahoi.gov.vn/api/TraCuuCCT/TraCuuTienMCCT` |

**Hàm gọi:**

| Hàm | Endpoint dùng | Cách gọi | Kiểu dữ liệu |
|---|---|---|---|
| `GetHistoryExaminationPatient(ModelGDBHYT.QueryParameterHistoryExaminationPatient dataquery, ModelGDBHYT.DataH)` | `httpLichSuKCB` | GetResponse,Method = "POST" |  |
| `GetHistory_KQNhanLichSuKCB595(ModelGDBHYT.QueryParameterHistoryExaminationPatient dataquery, ModelGDBHYT.DataH)` | `httpKQNhanLichSuKCB595` | GetResponse,Method = "POST" |  |
| `GetHistory_KQNhanLichSuKCB2018(ModelGDBHYT.QueryParameterHistoryExaminationPatient dataquery, ModelGDBHYT.DataH)` | `httpKQNhanLichSuKCB2018` | GetResponse,Method = "POST" |  |
| `GetHistory_KQNhanLichSuKCB2019(ModelGDBHYT.QueryParameterHistoryExaminationPatient dataquery, ModelGDBHYT.DataH)` | `httpKQNhanLichSuKCB2019` | GetResponse,Method = "POST" |  |
| `GetHistory_KQNhanLichSuKCB2024(ModelGDBHYT.QueryParameterHistoryExaminationPatient dataquery, ModelGDBHYT.DataH)` | `httpKQNhanLichSuKCB2024` | GetResponse,Method = "POST" |  |
| `GetHistory_KQNhanLichSuKCB2025(string userNameTC, string passWordTC, ModelGDBHYT.DataHistoryPatient_TheBHYT_202)` | `httpKQNhanLichSuKCB2025` | GetResponse,Method = "POST" |  |
| `GetHistory_KQNhanLichSuKCB2025_BK(string userNameTC, string passWordTC, ModelGDBHYT.DataHistoryPatient_TheBHYT_202)` | `httpKQNhanLichSuKCB2025` | GetResponse,Method = "POST" |  |
| `GetHistory_TraCuuTienMCCT_2026(string userNameTC_CSKCB, string passWordTC_CSKCB, ModelGDBHYT.DataHistoryPatient)` | `httpTraCuu_MCCT_2026` | GetResponse,Method = "POST" |  |
| `GetHistory_KQNhanLichSuKCB2025(string access_token, string id_token, ModelGDBHYT.QueryParameterHistoryExaminati)` | `httpKQNhanLichSuKCB2025` | GetResponse,Method = "POST" |  |
| `GetHistoryExaminationPatientDetail(ModelGDBHYT.QueryParameterHistoryExaminationPatientDetail dataquery)` | `httpNhanHoSoKCBChiTiet` | GetResponse,Method = "POST" |  |
| `GetToken(string userName, string passWord)` | `httpGetToken` | GetResponse,Method = "POST" |  |

## `eMedicalPortalBHYT/eMedicalPortalBHYT/FuncPortalBHYT_QD4750.cs`

| Hằng | Endpoint |
|---|---|
| `httpGetToken` | `https://egw.baohiemxahoi.gov.vn/api/token/take` |
| `http_gksk_lx` | `https://egw.baohiemxahoi.gov.vn/api/hssk/gksk` |
| `http_xml0_CheckIn_QD_3176` | `https://egw.baohiemxahoi.gov.vn/api/qd130/checkInKcbQd3176` |
| `http_gui_hsgd_QD_3176` | `https://egw.baohiemxahoi.gov.vn/api/qd130/guiHoSoXmlQD3176` |
| `http_hoso_chungtu_2025` | `https://egw.baohiemxahoi.gov.vn/api/chungtugw/GuiHoSoChungTu2025` |

**Hàm gọi:**

| Hàm | Endpoint dùng | Cách gọi | Kiểu dữ liệu |
|---|---|---|---|
| `GetToken_4750(string userName, string passWord)` | `httpGetToken` | GetResponse,Method = "POST" |  |
| `SendFile_GDBHXH_4750_CheckIn(string userName, string passWord, string matinh, string maCSKCB, string fileHSBa)` | `http_xml0_CheckIn_QD_3176` | GetResponse,Method = "POST" |  |
| `SendFile_GDBHXH_4750(string userName, string passWord, string matinh, string maCSKCB, string fileHSBa)` | `http_gui_hsgd_QD_3176` | GetResponse,Method = "POST" |  |
| `SendFile_GDBHXH_HS_ChungTu(string userName, string passWord, string matinh, string maCSKCB, string fileHSBa)` | `http_hoso_chungtu_2025` | GetResponse,Method = "POST" |  |
| `SendFile_GDBHXH_GKSK_LX(string userName, string passWord, string maCSKCB, object gksk_lk_body, ref strin)` | `http_gksk_lx` | GetResponse,Method = "POST" |  |
| `SendFile_GDBHXH_QD3176_CheckIn(string userName, string passWord, string matinh, string maCSKCB, string fileHSBa)` | `http_xml0_CheckIn_QD_3176` | GetResponse,Method = "POST" |  |
| `SendFile_GDBHXH_QD3176(string userName, string passWord, string matinh, string maCSKCB, string fileHSBa)` | `http_gui_hsgd_QD_3176` | GetResponse,Method = "POST" |  |

## `eMedicalPortalBHYT/portalAPI_DONTHUOCQG/winsoft_DONTHUOCQG_API.cs`

| Hằng | Endpoint |
|---|---|
| `http_api_donthuocquocgia` | `https://api.donthuocquocgia.vn/` |
| `http_api_dangnhap_bacsi` | `https://api.donthuocquocgia.vn/api/auth/dang-nhap-bac-si` |
| `http_api_dangnhap_cs_kcb` | `https://api.donthuocquocgia.vn/api/auth/dang-nhap-co-so-kham-chua-benh` |

**Hàm gọi:**

| Hàm | Endpoint dùng | Cách gọi | Kiểu dữ liệu |
|---|---|---|---|
| `GetToken(string bs_ma_lien_thong, string bs_mat_khau, string cskcb_ma_lien_thong)` | `http_api_dangnhap_bacsi` | GetResponse,Method = "POST" | `API_GetToken`, `ResultGetToken` |
| `GetToken_DangNhap_KCB(string cskcb_ma_lien_thong, string cskcb_mk_lien_thong)` | `http_api_dangnhap_cs_kcb` | GetResponse,Method = "POST" | `API_GetToken_DN_CSKCB`, `ResultGetToken` |
| `DonThuoc_QG_Add_BS(string cskcb_ma_lien_thong, string cskcb_mk_lien_thong, string bs_ma_lien_thong)` | `http_api_donthuocquocgia` | PostAsync | `API_BACSI_ADD_REMOVE`, `Result_API_DonThuoc`, `result_gui_donthuoc_string_error` |
| `DonThuoc_QG_Remove_BS(string cskcb_ma_lien_thong, string cskcb_mk_lien_thong, string bs_ma_lien_thong)` | `http_api_donthuocquocgia` | PostAsync | `API_BACSI_ADD_REMOVE`, `Result_API_DonThuoc`, `result_gui_donthuoc_string_error` |
| `Send_DonThuoc_QG(string bs_ma_lien_thong, string bs_mat_khau, string cskcb_ma_lien_thong, winsoft)` | `http_api_donthuocquocgia` | PostAsync | `Result_API_DonThuoc`, `result_gui_donthuoc_ma_error`, `result_gui_donthuoc_string_error`, `result_gui_donthuoc_success` |
| `Update_DonThuoc_QG(winsoft_DONTHUOCQG.TT_DonThuoc don_thuoc)` | `http_api_donthuocquocgia` | PostAsync | `Result_API_DonThuoc`, `result_gui_donthuoc_ma_error`, `result_gui_donthuoc_string_error`, `result_gui_donthuoc_success` |
| `Get_DonThuoc_QG(string ma_don_thuoc)` | `http_api_donthuocquocgia` | GetAsync | `Result_API_DonThuoc`, `result_gui_donthuoc_ma_error`, `result_gui_donthuoc_string_error`, `result_gui_donthuoc_success` |

## `eMedicalPortalPharmacy/eMedicalPortalPharmacy/FuncPortalDuoc.cs`

| Hằng | Endpoint |
|---|---|
| `http_duocquocgia` | `https://duocquocgia.com.vn/` |
| `httpGetToken` | `https://duocquocgia.com.vn/api/tai_khoan/dang_nhap` |

**Hàm gọi:**

| Hàm | Endpoint dùng | Cách gọi | Kiểu dữ liệu |
|---|---|---|---|
| `GetToken(string userName, string passWord)` | `httpGetToken` | GetResponse,Method = "POST" |  |
| `Send_DuocQG_DonThuoc_KCB(string userName, string passWord, Model_LienKetDuocQuocGia_DonThuoc_KCB.DON_THUO)` | `http_duocquocgia` | PostAsync |  |
| `Delete_DuocQG_DonThuoc_KCB(string userName, string passWord, string ma_co_so, string ma_don_thuoc)` | `http_duocquocgia` |  |  |
| `Send_DuocQG_ToaThuocBanLe(string userName, string passWord, Model_LienKetDuocQuocGia_ToaThuocBanLe.HOA_DON)` | `http_duocquocgia` | PostAsync |  |
| `Delete_DuocQG_ToaThuocBanLe(string userName, string passWord, string ma_co_so, string ma_hoa_don_co_so)` | `http_duocquocgia` |  |  |
| `Send_DuocQG_PhieuNhap(string userName, string passWord, Model_LienKetDuocQuocGia_PhieuNhap.PHIEU_NHAP )` | `http_duocquocgia` | PostAsync |  |
| `Delete_DuocQG_PhieuNhap(string userName, string passWord, string ma_co_so, string ma_phieu)` | `http_duocquocgia` |  |  |
| `Send_DuocQG_PhieuXuat(string userName, string passWord, Model_LienKetDuocQuocGia_PhieuXuat.PHIEU_XUAT )` | `http_duocquocgia` | PostAsync |  |
| `Delete_DuocQG_PhieuXuat(string userName, string passWord, string ma_co_so, string ma_phieu)` | `http_duocquocgia` |  |  |

## `eMedicalPortalHSBASync/eMedicalPortalHSBASync/FuncPortal_API_HSBASync.cs`

| Hằng | Endpoint |
|---|---|
| `http_api_hsba` | `http://103.98.160.21:8090/` |

**Hàm gọi:**

| Hàm | Endpoint dùng | Cách gọi | Kiểu dữ liệu |
|---|---|---|---|
| `Sync_HSBA_File_PDF(string clinicCode, decimal suggestedID, decimal patientReceiveID, string patient)` | `http_api_hsba` | PostAsync |  |
| `Sync_Data_Table_ToCloud(string jsonData, string header_data)` | `http_api_hsba` | PostAsync |  |

## Cấu trúc dữ liệu (model)

### `API_BACSI_ADD_REMOVE`  
*eMedicalPortalBHYT/portalAPI_DONTHUOCQG/API_BACSI_ADD_REMOVE.cs* — 1 trường

`ma_lien_thong_bac_si`: string

### `API_GetToken`  
*eMedicalPortalBHYT/portalAPI_DONTHUOCQG/API_GetToken.cs* — 3 trường

`ma_lien_thong_bac_si`: string, `ma_lien_thong_co_so_kham_chua_benh`: string, `password`: string

### `API_GetToken_DN_CSKCB`  
*eMedicalPortalBHYT/portalAPI_DONTHUOCQG/API_GetToken_DN_CSKCB.cs* — 2 trường

`ma_lien_thong_co_so_kham_chua_benh`: string, `password`: string

### `ModelGDBHYT`  
*eMedicalPortalBHYT/eMedicalPortalBHYT/ModelGDBHYT.cs* — 153 trường

`maKetQua`: string, `APIKey`: APIKey, `maKetQua`: string, `ketQua`: string, `noiDungThe`: string, `diaChi_GiaTriThe`: string, `gtTheTu`: string, `gtTheDen`: string, `noiDungCapTheMoi`: string, `ghiChu`: string, `maDKBD`: string, `maTheMoi`: string, `gtTheMoiTu`: string, `gtTheMoiDen`: string, `access_token`: string, `id_token`: string, `token_type`: string, `username`: string, `expires_in`: string, `username`: string, `password`: string, `fileHS`: byte[], `loaiHoSo`: string, `maCSKCB`: string, `userName`: string, `passWord`: string, `fileHS`: byte[], `maKetQua`: string, `maGiaoDich`: string, `userName`: string, `passWord`: string, `maThe`: string, `hoTen`: string, `ngaySinh`: string, `gioiTinh`: int, `ngayBD`: string, `ngayKT`: string, `maCSKCB`: string, `maThe`: string, `hoTen`: string, `ngaySinh`: string, `maThe`: string, `hoTen`: string, `ngaySinh`: string, `hoTenCb`: string, `cccdCb`: string, `maKetQua`: string, `hoTen`: string, `gioiTinh`: string, `diaChi`: string, `maDKBD`: string, `cqBHXH`: string, `gtTheTu`: string, `gtTheDen`: string, `maKV`: string, `ngayDu5Nam`: string, `dsLichSuKCB`: IList<HistoryExaminationPatient>, `maHoSo`: string, `maCSKCB`: string, `tuNgay`: string, `denNgay`: string, `tenBenh`: string, `tinhTrang`: string, `kqDieuTri`: string, `maHoSo`: string, `userName`: string, `passWord`: string, `maKetQua`: string, `hoSoKCB`: Model_History.HistoryExaminationPatientDetail, `maKetQua`: string, `ghiChu`: string, `maThe`: string, `hoTen`: string, `ngaySinh`: string, `gioiTinh`: string, `diaChi`: string, `maDKBD`: string, `cqBHXH`: string, `gtTheTu`: string, `gtTheDen`: string, `maKV`: string, `ngayDu5Nam`: string, `maSoBHXH`: string, `maTheCu`: string, `maTheMoi`: string, `gtTheTuMoi`: string, `gtTheDenMoi`: string, `maDKBDMoi`: string, `tenDKBDMoi`: string, `so_cccd`: string, `dsLichSuKCB2018`: IList<dsLichSuKCB2018_ChiTiet>, `dsLichSuKT2018`: IList<dsLichSuKT2018_ChiTiet>, `maKetQua`: string, `dsLichSuKCB2025`: IList<dsLichSuKCB2018_ChiTiet>, `maHoSo`: string, `maCSKCB`: string, `ngayVao`: string, `ngayRa`: string, `tenBenh`: string, `tinhTrang`: string, `kqDieuTri`: string, `lyDoVV`: string, `TEMP1`: string, `TEMP2`: string, `TEMP3`: string, `TEMP4`: string, `TEMP5`: string, `maThe`: string, `hoTen`: string, `STT`: int, `userKT`: string, `thoiGianKT`: string, `thongBao`: string, `maLoi`: string, `THONGTINDONVI`: THONGTINDONVI, `THONGTINHOSO`: THONGTINHOSO, `MACSKCB`: string, `NGAYLAP`: string, `SOLUONGHOSO`: int, `DANHSACHHOSO`: List<HOSO>, `LOAIHOSO`: string, `NOIDUNGFILE`: string, `maKetQua`: string, `maGiaoDich`: string, `MaKetQua`: string, `GhiChu`: string, `DataCCT`: List<DataCCT>, `ThongTinSoThe`: ThongTinSoThe, `Id`: long, `ngayTraCuu`: string, `maThe`: string, `maCskcb`: string, `ngayVao`: string, `ngayRa`: string, `maDoiTuongKCB`: string, `tBNCCTMCCT`: string, `tBNCCTLuyKe`: string, `ngayNhanCong`: string, `ngayNhan`: string, `duPhong1`: string, `duPhong2`: string, `duPhong3`: string, `duPhong4`: string, `duPhong5`: string, `hoTen`: string, `ngaySinh`: string, `ngayKetThuc`: string, `maBhxh`: string, `duPhong1`: string, `duPhong2`: string, `duPhong3`: string, `duPhong4`: string, `duPhong5`: string

### `Model_API_HSBASync`  
*eMedicalPortalHSBASync/eMedicalPortalHSBASync/Model_API_HSBASync.cs* — 3 trường

`code`: int, `message`: string, `Err`: string

### `Model_CV4210`  
*eMedicalPortalBHYT/eMedicalPortalBHYT/Model_CV4210.cs* — 112 trường

`MA_LK`: string, `STT`: int?, `MA_BN`: string, `HO_TEN`: string, `NGAY_SINH`: string, `GIOI_TINH`: short?, `DIA_CHI`: string, `MA_THE`: string, `MA_DKBD`: string, `GT_THE_TU`: string, `GT_THE_DEN`: string, `MIEN_CUNG_CT`: string, `TEN_BENH`: string, `MA_BENH`: string, `MA_BENHKHAC`: string, `MA_LYDO_VVIEN`: short?, `MA_NOI_CHUYEN`: string, `MA_TAI_NAN`: string, `NGAY_VAO`: string, `NGAY_RA`: string, `SO_NGAY_DTRI`: int?, `KET_QUA_DTRI`: short?, `TINH_TRANG_RV`: short?, `NGAY_TTOAN`: string, `T_THUOC`: decimal?, `T_VTYT`: decimal?, `T_TONGCHI`: decimal?, `T_BNTT`: decimal?, `T_BHTT`: decimal?, `T_BNCCT`: decimal?, `T_NGUONKHAC`: decimal?, `T_NGOAIDS`: decimal?, `NAM_QT`: int?, `THANG_QT`: int?, `MA_LOAI_KCB`: short?, `MA_KHOA`: string, `MA_CSKCB`: string, `MA_KHUVUC`: string, `MA_PTTT_QT`: string, `CAN_NANG`: string, `MA_LK`: string, `STT`: int?, `MA_THUOC`: string, `MA_NHOM`: string, `TEN_THUOC`: string, `DON_VI_TINH`: string, `HAM_LUONG`: string, `DUONG_DUNG`: string, `LIEU_DUNG`: string, `SO_DANG_KY`: string, `TT_THAU`: string, `PHAM_VI`: int?, `SO_LUONG`: decimal?, `DON_GIA`: decimal?, `TYLE_TT`: double?, `THANH_TIEN`: decimal?, `MUC_HUONG`: int?, `T_NGUONKHAC`: decimal?, `T_BNTT`: decimal?, `T_BHTT`: decimal?, `T_BNCCT`: decimal?, `T_NGOAIDS`: decimal?, `MA_KHOA`: string, `MA_BAC_SI`: string, `MA_BENH`: string, `NGAY_YL`: string, `MA_PTTT`: string, `MA_LK`: string, `STT`: int?, `MA_DICH_VU`: string, `MA_VAT_TU`: string, `MA_NHOM`: string, `GOI_VTYT`: string, `TEN_VAT_TU`: string, `TEN_DICH_VU`: string, `DON_VI_TINH`: string, `PHAM_VI`: int?, `SO_LUONG`: decimal, `DON_GIA`: decimal, `TT_THAU`: string, `TYLE_TT`: int?, `THANH_TIEN`: decimal?, `T_TRANTT`: decimal?, `MUC_HUONG`: int?, `T_NGUONKHAC`: decimal?, `T_BNTT`: decimal?, `T_BHTT`: decimal?, `T_BNCCT`: decimal?, `T_NGOAIDS`: decimal?, `MA_KHOA`: string, `MA_GIUONG`: string, `MA_BAC_SI`: string, `MA_BENH`: string, `NGAY_YL`: string, `NGAY_KQ`: string, `MA_PTTT`: string, `MA_LK`: string, `STT`: int?, `MA_DICH_VU`: string, `MA_CHI_SO`: string, `TEN_CHI_SO`: string, `GIA_TRI`: string, `MA_MAY`: string, `MO_TA`: string, `KET_LUAN`: string, `NGAY_KQ`: string, `MA_LK`: string, `STT`: int?, `DIEN_BIEN`: string, `HOI_CHAN`: string, `PHAU_THUAT`: string, `NGAY_YL`: string

### `Model_CV9324`  
*eMedicalPortalBHYT/eMedicalPortalBHYT/Model_CV9324.cs* — 91 trường

`MA_LK`: string, `STT`: int?, `MA_BN`: string, `HO_TEN`: string, `NGAY_SINH`: string, `GIOI_TINH`: short?, `DIA_CHI`: string, `MA_THE`: string, `MA_DKBD`: string, `GT_THE_TU`: string, `GT_THE_DEN`: string, `TEN_BENH`: string, `MA_BENH`: string, `MA_BENHKHAC`: string, `MA_LYDO_VVIEN`: short?, `MA_NOI_CHUYEN`: string, `MA_TAI_NAN`: string, `NGAY_VAO`: string, `NGAY_RA`: string, `SO_NGAY_DTRI`: int?, `KET_QUA_DTRI`: short?, `TINH_TRANG_RV`: short?, `NGAY_TTOAN`: string, `MUC_HUONG`: int?, `T_THUOC`: decimal?, `T_VTYT`: decimal?, `T_TONGCHI`: decimal?, `T_BNTT`: decimal?, `T_BHTT`: decimal?, `T_NGUONKHAC`: decimal?, `T_NGOAIDS`: decimal?, `NAM_QT`: int?, `THANG_QT`: int?, `MA_LOAI_KCB`: short?, `MA_KHOA`: string, `MA_CSKCB`: string, `MA_KHUVUC`: string, `MA_PTTT_QT`: string, `CAN_NANG`: string, `MA_LK`: string, `STT`: int?, `MA_THUOC`: string, `MA_NHOM`: string, `TEN_THUOC`: string, `DON_VI_TINH`: string, `HAM_LUONG`: string, `DUONG_DUNG`: string, `LIEU_DUNG`: string, `SO_DANG_KY`: string, `SO_LUONG`: decimal?, `DON_GIA`: decimal?, `TYLE_TT`: double?, `THANH_TIEN`: decimal?, `MA_KHOA`: string, `MA_BAC_SI`: string, `MA_BENH`: string, `NGAY_YL`: string, `MA_PTTT`: string, `MA_LK`: string, `STT`: int?, `MA_DICH_VU`: string, `MA_VAT_TU`: string, `MA_NHOM`: string, `TEN_DICH_VU`: string, `DON_VI_TINH`: string, `SO_LUONG`: decimal, `DON_GIA`: decimal, `TYLE_TT`: int, `THANH_TIEN`: decimal, `MA_KHOA`: string, `MA_BAC_SI`: string, `MA_BENH`: string, `NGAY_YL`: string, `NGAY_KQ`: string, `MA_PTTT`: string, `MA_LK`: string, `STT`: int?, `MA_DICH_VU`: string, `MA_CHI_SO`: string, `TEN_CHI_SO`: string, `GIA_TRI`: string, `MA_MAY`: string, `MO_TA`: string, `KET_LUAN`: string, `NGAY_KQ`: string, `MA_LK`: string, `STT`: int?, `DIEN_BIEN`: string, `HOI_CHAN`: string, `PHAU_THUAT`: string, `NGAY_YL`: string

### `Model_History`  
*eMedicalPortalBHYT/eMedicalPortalBHYT/Model_History.cs* — 185 trường

`MaLk`: string, `NgayVao`: string, `NgayRa`: string, `MaHoSo`: string, `CosokcbId`: string, `MaDkbd`: string, `HoTen`: string, `DiaChi`: string, `NgaySinh`: string, `GioiTinh`: short, `MaBenh`: string, `MaBenhkhac`: string, `MaThe`: string, `GtTheDen`: string, `GtTheTu`: string, `TinhTrangRv`: short, `TenBenh`: string, `KetQuaDtri`: short, `MaKhoa`: string, `dsThuoc`: IList<His_xm2>, `dsDichvu`: IList<His_xm3>, `Id`: decimal, `MaLk`: string, `Stt`: int?, `MaBn`: string, `HoTen`: string, `GioiTinh`: short?, `DiaChi`: string, `MaThe`: string, `MaDkbd`: string, `TenBenh`: string, `MaBenh`: string, `MaBenhkhac`: string, `MaLydoVvien`: short?, `MaNoiChuyen`: string, `MaTaiNan`: string, `SoNgayDtri`: int?, `KetQuaDtri`: short?, `TinhTrangRv`: short?, `NgayTtoan`: string, `MucHuong`: double?, `TThuoc`: decimal?, `TVtyt`: decimal?, `TTongchi`: decimal?, `TBntt`: decimal?, `TBhtt`: decimal?, `TNguonkhac`: decimal?, `TNgoaids`: decimal?, `NamQt`: int?, `ThangQt`: int?, `MaLoaiKcb`: short?, `MaKhoa`: string, `MaCskcb`: string, `MaKhuvuc`: object, `MaPtttQt`: string, `CanNang`: string, `CosokcbId`: string, `TinhthanhId`: string, `Trangthai`: int?, `HosoId`: int?, `Mieuta`: string, `Status`: int?, `NgaySinh`: string, `NgayRa`: string, `NgayVao`: string, `GtTheTu`: string, `GtTheDen`: string, `Xuattoan`: string, `Ngaythanhtoan`: string, `Trongmau`: string, `LoaiBn`: short?, `KXetnghiem`: decimal?, `KCdhatdcn`: decimal?, `KThuoc`: decimal?, `KMau`: decimal?, `KPttt`: decimal?, `KVtyt`: decimal?, `HDvkt`: decimal?, `HVtyt`: decimal?, `Ngaygui`: string, `Userid`: string, `Tinhtranggui`: short?, `Ngaynhap`: string, `Sohosoid`: string, `Sauthangluongcoso`: string, `Tienkham`: decimal?, `Tiengiuong`: decimal?, `Tienvanchuyen`: decimal?, `NgaySinhTemp`: string, `MaGd`: string, `SoPhieu`: string, `MaBacsy`: string, `TenChame`: string, `Du5namlt`: string, `Ngaynhan`: string, `KyQT`: string, `Loidulieu`: short?, `MaLoi`: string, `Loaihoso`: short?, `Id`: decimal, `MaLk`: string, `Stt`: int?, `MaThuoc`: string, `MaNhom`: string, `TenThuoc`: string, `DonViTinh`: string, `HamLuong`: string, `DuongDung`: string, `LieuDung`: string, `SoDangKy`: string, `SoLuong`: decimal?, `DonGia`: decimal?, `TyLe`: double?, `ThanhTien`: decimal?, `MaKhoa`: string, `MaBacSi`: string, `MaBenh`: string, `MaPttt`: string, `CosokcbId`: string, `TinhthanhId`: string, `Trangthai`: int?, `HosoId`: int?, `Mieuta`: string, `Status`: int?, `NgayYl`: string, `ThuocId`: string, `TNguonkhac`: string, `Xml19324Id`: string, `KygiamdinhId`: string, `KyQT`: string, `MaCskcb`: string, `Id`: decimal, `MaLk`: string, `Stt`: int?, `MaDichVu`: string, `MaVatTu`: string, `MaNhom`: string, `TenDichVu`: string, `DonViTinh`: string, `SoLuong`: decimal, `DonGia`: decimal, `TyleTt`: double, `ThanhTien`: decimal, `MaKhoa`: string, `MaBacSi`: string, `MaBenh`: string, `NgayYl`: string, `NgayKq`: string, `MaPttt`: string, `CosokcbId`: string, `TinhthanhId`: string, `Trangthai`: int?, `HosoId`: int?, `Mieuta`: string, `Status`: int?, `TNguonkhac`: string, `Xml19324Id`: string, `KygiamdinhId`: string, `NguoigiamdinhId`: string, `MaGiaDv`: string, `KyQT`: string, `MaCskcb`: string, `Id`: decimal, `MaLk`: string, `Stt`: int?, `MaDichVu`: string, `MaChiSo`: string, `TenChiSo`: string, `GiaTri`: string, `MaMay`: string, `MoTa`: string, `KetLuan`: string, `NgayKq`: string, `Id`: decimal, `MaLk`: string, `Stt`: int?, `DienBien`: string, `HoiChan`: string, `PhauThuat`: string, `NgayYl`: string, `xml1`: His_xml1, `dsXml2`: IList<His_xm2>, `dsXml3`: IList<His_xm3>, `dsXml4`: IList<His_xm4>, `dsXml5`: IList<His_xm5>

### `Model_LienKetDuocQG_API`  
*eMedicalPortalPharmacy/eMedicalPortalPharmacy/Model_LienKetDuocQG_API.cs* — 21 trường

`code`: int, `message`: string, `data`: DataAPI, `token`: string, `token_type`: string, `usr`: string, `pwd`: string, `code`: int, `mess`: string, `ma_don_thuoc_quoc_gia`: string, `code`: int, `mess`: string, `code`: int, `mess`: string, `ma_hoa_don_quoc_gia`: string, `code`: int, `mess`: string, `ma_phieu_nhap_quoc_gia`: string, `code`: int, `mess`: string, `ma_phieu_xuat_quoc_gia`: string

### `Model_LienKetDuocQuocGia_DonThuoc_KCB`  
*eMedicalPortalPharmacy/eMedicalPortalPharmacy/Model_LienKetDuocQuocGia_DonThuoc_KCB.cs* — 24 trường

`ma_co_so_kcb`: string, `ten_co_so_kcb`: string, `ma_benh_nhan`: string, `ho_ten`: string, `tuoi`: int, `gioi_tinh`: int, `dia_chi`: string, `ma_benh`: string, `ten_benh`: string, `ma_thuoc`: string, `ten_thuoc`: string, `don_vi_tinh`: string, `ham_luong`: string, `duong_dung`: string, `lieu_dung`: string, `so_dang_ky`: string, `so_luong`: int, `ma_don_thuoc_co_so_kcb`: string, `thong_tin_don_vi`: THONG_TIN_DON_VI, `thong_tin_benh_nhan`: THONG_TIN_BENH_NHAN, `thong_tin_benh`: THONG_TIN_BENH, `thong_tin_don_thuoc`: IList<THONG_TIN_DON_THUOC>, `nguoi_ke_don`: string, `ngay_ke_don`: string

### `Model_LienKetDuocQuocGia_PhieuNhap`  
*eMedicalPortalPharmacy/eMedicalPortalPharmacy/Model_LienKetDuocQuocGia_PhieuNhap.cs* — 16 trường

`ma_phieu`: string, `ma_co_so`: string, `ngay_nhap`: string, `loai_phieu_nhap`: int, `ghi_chu`: string, `ten_co_so_cung_cap`: string, `chi_tiet`: IList<CHI_TIET_PHIEU_NHAP>, `ma_thuoc`: string, `ten_thuoc`: string, `so_lo`: string, `ngay_san_xuat`: string, `han_dung`: string, `so_dklh`: string, `so_luong`: int, `don_gia`: int, `don_vi_tinh`: string

### `Model_LienKetDuocQuocGia_PhieuXuat`  
*eMedicalPortalPharmacy/eMedicalPortalPharmacy/Model_LienKetDuocQuocGia_PhieuXuat.cs* — 16 trường

`ma_phieu`: string, `ma_co_so`: string, `ngay_xuat`: string, `loai_phieu_xuat`: int, `ghi_chu`: string, `ten_co_so_nhan`: string, `chi_tiet`: IList<CHI_TIET_PHIEU_XUAT>, `ma_thuoc`: string, `ten_thuoc`: string, `so_lo`: string, `ngay_san_xuat`: string, `han_dung`: string, `so_dklh`: string, `so_luong`: int, `don_gia`: int, `don_vi_tinh`: string

### `Model_LienKetDuocQuocGia_ToaThuocBanLe`  
*eMedicalPortalPharmacy/eMedicalPortalPharmacy/Model_LienKetDuocQuocGia_ToaThuocBanLe.cs* — 21 trường

`ma_hoa_don`: string, `ma_co_so`: string, `ma_don_thuoc_quoc_gia`: string, `ngay_ban`: string, `ho_ten_nguoi_ban`: string, `ho_ten_khach_hang`: string, `hoa_don_chi_tiet`: IList<CHI_TIET_HOA_DON>, `ma_thuoc`: string, `ten_thuoc`: string, `so_lo`: string, `ngay_san_xuat`: string, `han_dung`: string, `don_vi_tinh`: string, `ham_luong`: string, `duong_dung`: string, `lieu_dung`: string, `so_dang_ky`: string, `so_luong`: int, `don_gia`: int, `thanh_tien`: int, `ty_le_quy_doi`: int

### `Model_QD130_Portal`  
*eMedicalPortalBHYT/eMedicalPortalBHYT/Model_QD130_Portal.cs* — 35 trường

`maKetQua`: string, `APIKey`: APIKey_130, `access_token`: string, `id_token`: string, `token_type`: string, `username`: string, `expires_in`: string, `username`: string, `password`: string, `username`: string, `loaiHoSo`: int, `maTinh`: string, `maCSKCB`: string, `fileHSBase64`: string, `maKetQua`: string, `maGiaoDich`: string, `thoiGianTiepNhan`: string, `thongDiep`: string, `maCskcb`: string, `token`: string, `id_token`: string, `username`: string, `password`: string, `loaiHs`: int, `fileBase64Str`: string, `MaKetQua`: string, `ThongDiep`: string, `MaGD`: string, `ThoiGianTiepNhan`: string, `MSG_TEXT`: string, `MSG_STATE`: string, `IDBENHVIEN`: string, `SO`: string, `UUID`: string, `BENHVIEN`: string

### `ResultGetToken`  
*eMedicalPortalBHYT/portalAPI_DONTHUOCQG/ResultGetToken.cs* — 3 trường

`code`: int, `token`: string, `mess`: string

### `Result_API_DonThuoc`  
*eMedicalPortalBHYT/portalAPI_DONTHUOCQG/Result_API_DonThuoc.cs* — 2 trường

`code`: int, `mess`: string

### `content_error`  
*eMedicalPortalBHYT/portalAPI_DONTHUOCQG/content_error.cs* — 16 trường

`loai_don_thuoc`: List<string>, `ma_don_thuoc`: List<string>, `ho_ten_benh_nhan`: List<string>, `ma_dinh_danh_y_te`: List<string>, `ma_dinh_danh_cong_dan`: List<string>, `ngay_sinh_benh_nhan`: List<string>, `can_nang`: List<string>, `ma_so_the_bao_hiem_y_te`: List<string>, `thong_tin_nguoi_giam_ho`: List<string>, `dia_chi`: List<string>, `so_dien_thoai_nguoi_kham_benh`: List<string>, `ngay_tai_kham`: List<string>, `ngay_gio_ke_don`: List<string>, `chu_ky_so`: List<string>, `loi_dan`: List<string>, `chan_doan`: List<string>

### `iHISSendSMSPolycare`  
*eMedicalSMS/eMedicalSMS/iHISSendSMSPolycare.cs* — 8 trường

`Result`: bool, `StringResult`: string, `PhoneReceiver`: string, `IDTarget`: string, `ID`: int, `Title`: string, `Content`: string, `Mobile`: string

### `iHISSendSMS_DakLak_SGBM`  
*eMedicalSMS/eMedicalSMS/iHISSendSMS_DakLak_SGBM.cs* — 8 trường

`Result`: bool, `StringResult`: string, `PhoneReceiver`: string, `IDTarget`: string, `ID`: int, `Title`: string, `Content`: string, `Mobile`: string

### `iHISSendSMS_Neo_8008`  
*eMedicalSMS/eMedicalSMS/iHISSendSMS_Neo_8008.cs* — 8 trường

`Result`: bool, `StringResult`: string, `PhoneReceiver`: string, `IDTarget`: string, `ID`: int, `Title`: string, `Content`: string, `Mobile`: string

### `result_gui_donthuoc_ma_error`  
*eMedicalPortalBHYT/portalAPI_DONTHUOCQG/result_gui_donthuoc_ma_error.cs* — 1 trường

`error`: content_error

### `result_gui_donthuoc_string_error`  
*eMedicalPortalBHYT/portalAPI_DONTHUOCQG/result_gui_donthuoc_string_error.cs* — 2 trường

`error`: string, `message`: string

### `result_gui_donthuoc_success`  
*eMedicalPortalBHYT/portalAPI_DONTHUOCQG/result_gui_donthuoc_success.cs* — 2 trường

`success`: string, `checksum`: string

### `winsoft_DONTHUOCQG`  
*eMedicalPortalBHYT/portalAPI_DONTHUOCQG/winsoft_DONTHUOCQG.cs* — 33 trường

`loai_don_thuoc`: string, `ma_don_thuoc`: string, `ho_ten_benh_nhan`: string, `ma_dinh_danh_y_te`: string, `ma_dinh_danh_cong_dan`: string, `ngay_sinh_benh_nhan`: string, `can_nang`: string, `gioi_tinh`: int, `ma_so_the_bao_hiem_y_te`: string, `thong_tin_nguoi_giam_ho`: string, `dia_chi`: string, `chan_doan`: List<CHI_TIET_CHAN_DOAN>, `luu_y`: string, `hinh_thuc_dieu_tri`: int, `dot_dung_thuoc`: List<CHI_TIET_DOT_DUNG_THUOC>, `thong_tin_don_thuoc`: List<CHI_TIET_THONG_TIN_THUOC>, `loi_dan`: string, `so_dien_thoai_nguoi_kham_benh`: string, `ngay_tai_kham`: string, `ngay_gio_ke_don`: string, `chu_ky_so`: string, `ma_chan_doan`: string, `ten_chan_doan`: string, `ket_luan`: string, `dot`: int, `tu_ngay`: string, `den_ngay`: string, `ma_thuoc`: string, `biet_duoc`: string, `ten_thuoc`: string, `don_vi_tinh`: string, `so_luong`: double, `cach_dung`: string
