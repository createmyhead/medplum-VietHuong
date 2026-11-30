# `frmHis_CauHinhHeThong` — His \| Cấu hình hệ thống

- **Tiêu đề gốc trong mã:** frmHis_CauHinhHeThong
- **File nguồn:** `e.Medical/winHIS.Security/frmHis_CauHinhHeThong.cs` (loại `RibbonForm`)
- **Kích thước form:** 1660×894
- **Mở từ menu:** Tiện ích › Tiện ích - Nhóm 03 › Quản trị hệ thống › Cấu hình thông số hệ thống
- **Phân hệ kế hoạch:** Cấu hình hệ thống, sao lưu, mẫu in · Luồng Chung · Mục 9 / 7 · GĐ 0
- **Mở các form:** [`frmConfig_DauHieuSinhTon`](frmConfig_DauHieuSinhTon.md), [`frmHis_DeleteDVKTKhongThucHien`](frmHis_DeleteDVKTKhongThucHien.md), [`frmVP_MapDVThanhToanDot`](frmVP_MapDVThanhToanDot.md)
- **Stored procedure (qua BLL/DAL):** `pro_Ins_BHYTParameters`, `pro_Ins_BanksAccountDetail`, `pro_Ins_BracketPrice`, `pro_Ins_Career`, `pro_Ins_Catalog_ExchangeRate`, `pro_Ins_Catalog_SurgicalCrew`, `pro_Ins_ClinicInformation`, `pro_Ins_Country`, `pro_Ins_DiagnosisAbbreviations`, `pro_Ins_ExportVendor`, `pro_Ins_ExportWarehousing`, `pro_Ins_Introducer`, `pro_Ins_Laboratory`, `pro_Ins_MedicinesForPatients`, `pro_Ins_MedicinesRetail`, `pro_Ins_PatientAppointment`, `pro_Ins_PatientReceiveCocumentImage`, `pro_Ins_Producer`, `pro_Ins_RepositoryCatalog`, `pro_Ins_SampleHeader`, `pro_Ins_SampleLine`, `pro_Ins_Surgeries`, `pro_Ins_SystemParameter`, `pro_Ins_TemplateDescription`, `pro_Ins_UnitOfRaw`, `pro_Ins_UnitValues`, `pro_Ins_Warehousing`

## Cột lưới (theo thứ tự trong mã)

| Điều khiển | Tiêu đề cột | Trường dữ liệu |
|---|---|---|
| colPrinter_PrintCode | PrintCode | `PrintCode` |
| colPrinter_PrintName | Giấy in | `PrintName` |
| col_RepositoryCode | RepositoryCode | `RepositoryCode` |
| col_RepositoryName | Kho | `RepositoryName` |
| colBS_TH_EmployeeCode | EmployeeCode | `EmployeeCode` |
| colBS_TH_EmployeeName | Bác sỹ | `EmployeeName` |
| col_search_ServiceCode | Mã DV | `ServiceCode` |
| col_search_ServiceName | Dịch vụ | `ServiceName` |

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| tabpage01 | XtraTabPage | Thông số KB |  |  | 1654×862 |
| Properties |  | 95 T.Nhận \| Mặc định đối tượng BH or DV khi click mới |  |  |  |
| Properties |  | 94 KB \| Cảnh báo ICD10 khuyến khích không làm ICD KL |  |  |  |
| Properties |  | 93 KB \| Cảnh báo mã ICD không được làm ICD KL, mã ICD có 3 ký tự không được sử dụng khi có mã 4 hoặc 5 ký tự cụ thể hơn |  |  |  |
| Properties |  | 92 KB \| Cảnh báo mã ICD10 KL yêu cầu lập HSBA |  |  |  |
| Properties |  | 91 T.Nhận \| Load thông tin bệnh nhân theo CCCD |  |  |  |
| Properties |  | 89 T.Nhận \| Bắt buộc nhập cân nặng |  |  |  |
| Properties |  | 88 T.Nhận  \| PK Lê Thành: Xử lý phụ thu BHYT theo tuổi  |  |  |  |
| Properties |  | 87 KB \| Mở chức năng liên thông ĐTQG trong kê đơn và khám bệnh |  |  |  |
| Properties |  | 86 \| GNO - Mặc định in 02 Liên trên trang A4 ngang |  |  |  |
| Properties |  | 85 KB \| Ngày cấp kê đơn thuốc không thay đổi hàng loạt sau khi có điều chỉnh tăng ngày cấp 01 thuốc |  |  |  |
| Properties |  | 84 KB \| Bắt buộc nhập CCCD khi tiếp nhận bệnh |  |  |  |
| Properties |  | 81 KB \| Quản lý VTTH đính kèm thèo dịch vụ, xuất tủ trực tự động |  |  |  |
| Properties |  | 80 KB \| Tiếp nhận in STT giấy in A5 |  |  |  |
| Properties |  | 83 KB \| Cho phép sửa HS khám bệnh khi hồ sơ ở trạng thái đóng HS |  |  |  |
| Properties |  | 82 KB \| Bắt buộc lập phiếu tai nạn thương tích khi BN khám khoa ngoại |  |  |  |
| Properties |  | 79 KB \| Cảnh báo nhập PP điều trị trong khám bệnh |  |  |  |
| Properties |  | 77 KB \| Cảnh báo bắt buộc check thông tuyến trước khi lưu thông tin KCB |  |  |  |
| Properties |  | 76 KB \| Cảnh báo phải thực hiện CLS, XN, ... trước khi kê Đơn Thuốc |  |  |  |
| Properties |  | 78 KB \| Ẩn chức năng cấp giấy nghỉ ốm trong mà hình KCB |  |  |  |
| Properties |  | 75 KB \| Phiếu công khai sử dụng thuốc lấy dữ liệu BV01 cho đối tượng BHYT |  |  |  |
| labelControl67 | LabelControl | - |  | 319,611 | 4×13 |
| Properties |  | 70 \| Thời gian auto sync file CheckIn |  |  |  |
| Properties |  | 67 BV \| Kiểm tra mã bác sĩ theo lịch làm việc khoa phòng KB, CLS, XN, PTTT |  |  |  |
| Properties |  | 64 BV \| Mã CCHN Bác sĩ theo DM Khoa Phòng or Lịch làm việc của BS |  |  |  |
| Properties |  | His \| Bắt buộc nhập số ĐT khi nhận bệnh |  |  |  |
| Properties |  | 62 BV \| Kiểm tra ngày vào - ngày ra có số phút nhỏ hơn |  |  |  |
| Properties |  | 61 BV \| Mặc định CCHN bác sĩ theo khoa khám bệnh |  |  |  |
| Properties |  | 60 BV \| Tính random ngày kết quả trong BV01 từ ngày khám bệnh |  |  |  |
| Properties |  | 59 BV \| Bắt buộc có kết quả CLS, XN, Diễn biến bệnh mới được phép lưu hồ sơ BV01 |  |  |  |
| Properties |  | 58 BV \| Kiểm tra ràng buộc nhập cân nặng khi lưu BV01 - Đ.Tượng BHYT |  |  |  |
| Properties |  | 57 \| Kiểm tra khách hàng VIP khi tiếp nhận |  |  |  |
| Properties |  | 56 BV \| Cảnh báo số lượng BS khám quá |  |  |  |
| Properties |  | 55 \| Mặc định lấy thông tin tiền sử, triệu chứng, chẩn đoán, ... lần KCB trước vào KCB hiện tại |  |  |  |
| Properties |  | 54 \| Áp dụng Quản lý gói khám sửc khỏe CTy |  |  |  |
| Properties |  | 53 \| Cho phép chọn chương trình khuyến mãi từ tiếp nhận |  |  |  |
| Properties |  | 52 \| Tự động xoá log table qua ngày |  |  |  |
| Properties |  | 51 \| Cho phép chỉnh sửa ngày_YL, TH_YL, KQ_KCB |  |  |  |
| Properties |  | 50 \| Cho phép chỉnh sửa ngày vào viện trong khám bệnh |  |  |  |
| Properties |  | 49 BV \| Không xuất file xml4, xml5 khi gửi cổng giám định |  |  |  |
| Properties |  | 48 \| Không thể hiện tên Bác sĩ trên toa thuốc và phiếu chỉ định |  |  |  |
| Properties |  | 72 \| Mở màn hình KCB theo mẫu HSBA |  |  |  |
| Properties |  | 47 \| Cho phép bác sĩ khám được nhiều phòng khám cùng lúc |  |  |  |
| Properties |  | 46 \| GNO - Mặc định in Liên 02 |  |  |  |
| Properties |  | 45 BV \| Mặc định ngày y_lenh, ngay_kq = ngày KB và ngày ra viện |  |  |  |
| Properties |  | 44 BV \| Kiểm tra dữ liệu quá trình bệnh lý và PP Điều trị trong khám bệnh |  |  |  |
| Properties |  | 43 BV \| Kiểm tra chỉnh sửa HSBA sau khi in BV01 |  |  |  |
| Properties |  | 74 KB \| Cho phép kê thêm thuốc sau khi duyệt trong khám bệnh  |  |  |  |
| Properties |  | 90 KB \| Bắt buộc nhập chỉ số: Cân nặng, Nh. Thở trong KB (BHYT), để ý option 73 |  |  |  |
| Properties |  | 73 KB \| Bắt buộc nhập chỉ số sinh tồn trong KB (M, N.Độ, HA) |  |  |  |
| Properties |  | 71 BV \| Thể hiện thời gian điều trị ngoại trú trên BV01 cho loại HS KB |  |  |  |
| Properties |  | 68 BV \| Cập nhật ngày_YLenh, ngày_KQ từ BV01 vào KB |  |  |  |
| Properties |  | 66 BV \| Cập nhật NGAY_VV từ BV01 sang e-Med |  |  |  |
| Properties |  | 69 BV \| Thêm KQ CLS, XN, ... từ đọc trả KQ sang BV01 (vì BV01 lưu trước) |  |  |  |
| Properties |  | 65 \| Quản lý lịch làm việc của BS khám bệnh, thực hiện CLS, XN, ... |  |  |  |
| Properties |  | 42 \| Cho phép kê toa dùng tại chỗ trong khám bệnh |  |  |  |
| Properties |  | 41 \| Bắt buộc nhập chẩn đoán bệnh trước khi chi định |  |  |  |
| Properties |  | 40 - Đối tượng BHYT được phép chỉ định DVKT từ tiếp nhận |  |  |  |
| Properties |  | Q.Lý miễn phụ thu công khám (áp dụng BN đóng HSBA qua ngày đọc trả KQ) |  |  |  |
| Properties |  | Quản lý STT khám bệnh, cận lâm sàng giữ thẻ BHYT, CMND, ... |  |  |  |
| Properties |  | Phiếu chỉ định in group theo nhóm in |  |  |  |
| Properties |  | Quản lý tách phơi (toa thuốc, cls) trong BV01 |  |  |  |
| Properties |  | Kiểm tra nhập lý do chuyển tuyến trước khi lưu hồ sơ |  |  |  |
| Properties |  | Cho phép sửa tên bệnh ICD10 trong khám bệnh |  |  |  |
| Properties |  | Xử trí chuyển phòng khám được phép chuyển cùng chuyên khoa |  |  |  |
| btnBrowser_19 | SimpleButton | ... |  | 403,457 | 31×20 |
| Properties |  | Mặc định các dấu hiệu sinh tồn trong khám bệnh |  |  |  |
| Properties |  | Phiếu in chỉ định tách theo đối tượng DVKT |  |  |  |
| Properties |  | Mặc định in phiếu tổng hợp dịch vụ BHYT khi chi định |  |  |  |
| Properties |  | Mặc định giữ thẻ BHYT, CMND, ... khi nhận bệnh |  |  |  |
| Properties |  | Kiểm tra ngày nghỉ của phòng khám khi hẹn tái khám |  |  |  |
| Properties |  | Tự động load danh sách chờ quá thời gian : |  |  |  |
| Properties |  | Tự động đóng HSBA khám bệnh |  |  |  |
| Properties |  | Số chương trình kích hoạt cho phép |  |  |  |
| Properties |  | Cảnh báo DVKT chi định đồng thời |  |  |  |
| Properties |  | Cảnh báo thời gian CĐ DVKT trước thời gian theo quy định |  |  |  |
| Properties |  | Tự động đăng xuất khi ngày làm việc khác ngày hệ thống |  |  |  |
| Properties |  | In STT khám bệnh khi tiếp nhận bệnh |  |  |  |
| Properties |  | Hiện thị STT lên LCD |  |  |  |
| Properties |  | Đường dẫn xuất file cấp STT khám bệnh |  |  |  |
| Properties |  | Mặc định ngày thực hiện khám bệnh theo ngày làm việc |  |  |  |
| Properties |  | In chỉ định CLS group theo đợt điều trị |  |  |  |
| Properties |  | Cho phép chọn bác sỹ khi chỉ định CLS |  |  |  |
| Properties |  | Kiểm tra tương tác thuốc |  |  |  |
| Properties |  | In cận lâm sàng trên toa thuốc BHYT |  |  |  |
| Properties |  | 14 \| Lấy lịch sử KCB thông tuyến GĐ BHXH |  |  |  |
| Properties |  | 13 \| Kiểm tra thông tuyến thẻ BHYT |  |  |  |
| Properties |  | Cho phép chỉ định hoặc kê toa thuốc khác ngày làm việc |  |  |  |
| Properties |  | Gửi SMS chăm sóc khách hàng |  |  |  |
| Properties |  | Cho phép khám bệnh khác bác sỹ khám |  |  |  |
| Properties |  | 08 \| Hiển thị thời gian trên toa thuốc |  |  |  |
| Properties |  | 07 \| Hiển thị thời gian trên phiếu chỉ định |  |  |  |
| labelControl3 | LabelControl | phút |  | 776,136 | 22×13 |
| labelControl4 | LabelControl | Số ngày được phép miễn trong vòng |  | 472,457 | 203×14 |
| labelControl5 | LabelControl | ngày |  | 785,460 | 24×13 |
| labelControl7 | LabelControl | / ngày |  | 1233,361 | 35×14 |
| labelControl6 | LabelControl | ngày |  | 327,59 | 24×13 |
| labelControl1 | LabelControl | ngày |  | 327,85 | 24×13 |
| Properties |  | 06 \| Bệnh nhân trái tuyến vào cấp cứu vẫn đúng tuyến |  |  |  |
| Properties |  | Đường dẫn cập nhật chương trình |  |  |  |
| Properties |  | Số ngày kết thúc điều trị bệnh án lưu |  |  |  |
| butSave01_KB | SimpleButton | Cập nhật |  | 1564,3 | 88×25 |
| Properties |  | Cảnh báo thẻ BHYT hết hạn sử dụng trước  |  |  |  |
| Properties |  | Cho phép chọn ngày chỉ định |  |  |  |
| Properties |  | Khám được bệnh nhân ngày cũ |  |  |  |
| tabpage02 | XtraTabPage | Thông số Dược - NT |  |  | 1654×862 |
| Properties |  | 246 \| Nhà thuốc bán lẻ quản lý T.Toán CK qua máy quét MPOS |  |  |  |
| Properties |  | 245 \| Thông báo loại thuốc kiểm soát đặc biệt khi kê đơn |  |  |  |
| Properties |  | 244 \| Ràng buộc không cho phép kê đơn khi BN TK sớm còn thuốc bổ sung Option 220 |  |  |  |
| Properties |  | 243 \| Mặc đối tượng DV cho thuốc khi kê đơn dùng tại chỗ |  |  |  |
| Properties |  | 242 \| Quản lý tủ trực: Thêm dòng tính phụ thu |  |  |  |
| Properties |  | 241 \| Thể hiện thuốc DV và BHYT cùng lúc kê đơn trong màn hình khám bệnh |  |  |  |
| Properties |  | 240 \| Q.Lý thuốc kho BHYT và Nhà Thuốc cùng chung 1 kho |  |  |  |
| Properties |  | 239 \| Quản lý xem bảng kê Nhà Thuốc Bán Lẻ theo User (Admin xem tất cả) |  |  |  |
| Properties |  | 238 \| Kiểm tra tồn kho trước khi Duyệt Thuốc && Xuất Bán |  |  |  |
| Properties |  | 236 \| Mặc định số trang in đơn thuốc BH |  |  |  |
| Properties |  | 235 \| Cảnh báo số lượng tổng của thuốc > số lượng s,tr,ch,tối * ngày cấp |  |  |  |
| Properties |  | 234 \| Cho phép chỉnh sửa số lượng khi duyệt toa thuốc dịch vụ |  |  |  |
| labelControl21 | LabelControl | Giấy in: |  | 871,286 | 39×14 |
| Properties |  | 233 \| Máy in phiếu thu tiền thuốc |  |  |  |
| Properties |  | 232 \| Duyệt && cấp toa thuốc khác ngày hiện tại |  |  |  |
| lb_223 | LabelControl | số thập phân |  | 953,37 | 63×13 |
| lb_222 | LabelControl | số thập phân |  | 953,13 | 63×13 |
| labelControl2 | LabelControl | ngày |  | 557,389 | 24×13 |
| Properties |  | 224 \| Thuốc trong nhóm kho xuất bán, kê toa chuyển đối tượng thu phí |  |  |  |
| Properties |  | 223 \| T.Tiền xuất thuốc BHYT làm tròn đến  |  |  |  |
| Properties |  | 222 \| Đơn giá xuất thuốc BHYT làm tròn đến  |  |  |  |
| Properties |  | 221 \| Cảnh báo nhập trùng hóa đơn trong phiếu nhập kho |  |  |  |
| Properties |  | 220 \| Cảnh báo tái khám sớm trước hẹn và trừ thuốc còn kê đơn trước |  |  |  |
| Properties |  | 219 \| Cảnh báo kết nối ATC - ICD10 |  |  |  |
| Properties |  | 218 \| Cảnh báo quá làm lượng, liều độc khi kê toa |  |  |  |
| Properties |  | 217 \| Quản lý tồn ảo - Reset lại tồn ảo qua ngày kho: |  |  |  |
| Properties |  | 216 \| Cảnh báo HSD thẻ BH khi kê đơn và số ngày được phép KĐ từ ngày HSD thẻ |  |  |  |
| Properties |  | 215 \| Đối tượng duyệt nhóm kho xuất bán |  |  |  |
| Properties |  | 212 \| Đối tượng duyệt nhóm kho cấp phát |  |  |  |
| Properties |  | 213 \| Cho phép chọn giá bán sỉ trong xuất bán lẻ nhà thuốc |  |  |  |
| Properties |  | 228 \| Cho phép kê toa mua ngoài khi toa thuốc bác sỹ không phát sinh |  |  |  |
| Properties |  | 227 \| Kiểm tra cách dùng rỗng khi kê toa |  |  |  |
| Properties |  | 226 \| Quản lý danh mục hoạt chất (ATC) theo danh mục riêng |  |  |  |
| Properties |  | 225 \| Xuất thuốc BHYT theo giá BHYT trong danh mục thuốc && vật tư y tế khi TT viện phí |  |  |  |
| Properties |  | 214 \| Xuất giá thuốc BHYT theo giá danh mục thầu BHYT khi TT viện phí |  |  |  |
| Properties |  | 211 \| Xuất thuốc dịch vụ theo giá danh mục |  |  |  |
| Properties |  | 210 \| Cập nhật giá thuốc theo phiếu nhập |  |  |  |
| Properties |  | 209 \| Hiển thị Thuốc - VTTH ẩn trong danh mục |  |  |  |
| Properties |  | 208 \| BC Dựa vào ngày tính nhập xuất tồn trong kho |  |  |  |
| Properties |  | 207 \| Cảnh báo trùng hoạt chất khi cấp toa |  |  |  |
| Properties |  | 206 \| Cho phép chọn ngày khi cấp toa |  |  |  |
| butSave02_Duoc | SimpleButton | Cập nhật |  | 1564,3 | 88×25 |
| Properties |  | 205 \| Tính lãi suất theo khung giá khi nhập kho |  |  |  |
| Properties |  | 204 \| Duyệt toa ngày cũ |  |  |  |
| Properties |  | 203 \| Cho phép nhập kho (phiếu nhập) trực tiếp vào các kho |  |  |  |
| Properties |  | Quản lý theo hạn dùng |  |  |  |
| Properties |  | Quản lý theo lô |  |  |  |
| Properties |  | Nhập trước xuất trước |  |  |  |
| Properties |  | 231 \| Cảnh báo giá bán 0đ khi xuất bán lẻ |  |  |  |
| Properties |  | 230 \| Kiểm duyệt BV01 giá thuốc BHYT lấy theo DM thầu BHYT |  |  |  |
| Properties |  | 229 \| Kho theo dõi XNT thuốc kiểm duyệt BV01 |  |  |  |
| tabpage03 | XtraTabPage | Thông số CLS |  |  | 1654×862 |
| Properties |  | 323 \| Không thể hiện tên Bác sĩ (Chỉ định/ điều trị) trên phiếu trả kết quả CLS |  |  |  |
| Properties |  | 322 \| Tối ưu hóa 85% chất lượng ảnh khi chụp; Áp dụng cho Siêu Âm, Nội Soi |  |  |  |
| Properties |  | 321 \| Kiểm tra cảnh báo khoản thời gian NGAY_TH_YLENH và NGAY_KQ thực hiện CLS áp dụng cho BHYT |  |  |  |
| Properties |  | 320 \| Kiểm tra cảnh báo NGAY_YLENH trùng NGAY_TH_YLENH khi thực hiện CLS áp dụng cho BHYT |  |  |  |
| Properties |  | 319 \| Kiểm tra trùng giờ thực hiện CLS |  |  |  |
| Properties |  | 318 - Cho phép chỉnh sửa BS chỉ định trong đọc trả kq CLS: SA, NS, XQuang, Điện Tim, ... |  |  |  |
| Properties |  | 317 - Show chức năng lấy hình từ máy Siêu Âm |  |  |  |
| Properties |  | 369 BV \| Cập nhật BS_CĐ, BS_TH từ BV01 vào Trả KQ CLS |  |  |  |
| Properties |  | Chuyển đổi file quay video sang đuôi .mp4 |  |  |  |
| Properties |  | 308 \| Không thể hiện tên Bác Sĩ đọc trả KQ trên phiếu trả kết quả CLS |  |  |  |
| Properties |  | Lưu đường dẫn hình ảnh Điện Tim - TDCN |  |  |  |
| Properties |  | Lưu đường dẫn hình ảnh Nội Soi |  |  |  |
| Properties |  | Lưu đường dẫn hình ảnh X - Quang |  |  |  |
| Properties |  | 368 BV \| Cập nhật ngày_YLenh, ngày_KQ từ BV01 vào Trả KQ CLS |  |  |  |
| Properties |  | 316 - Quản lý số ca thực hiện Đo Loãng Xương theo máy cho đối tượng BHYT |  |  |  |
| Properties |  | 315 - Quản lý số ca thực hiện Điện Tim (Tâm Đồ) theo máy cho đối tượng BHYT |  |  |  |
| Properties |  | 314 - Quản lý số ca thực hiện MRI theo máy cho đối tượng BHYT |  |  |  |
| Properties |  | 313 - Quản lý số ca thực hiện CT theo máy cho đối tượng BHYT |  |  |  |
| Properties |  | 312 - Quản lý số ca thực hiện X-Quang theo máy cho đối tượng BHYT |  |  |  |
| Properties |  | 311 - Quản lý số ca thực hiện Nội Soi theo máy cho đối tượng BHYT |  |  |  |
| Properties |  | 310 - Quản lý số ca thực hiện Siêu Âm theo máy cho đối tượng BHYT |  |  |  |
| Properties |  | Lưu đường dẫn hình ảnh Siêu Âm |  |  |  |
| Properties |  | Lưu ngày thực hiện CLS theo ngày làm việc |  |  |  |
| Properties |  | Lưu lại tất cả hình Siêu Âm đã chụp (sẽ tốn dung lượng lưu trữ) |  |  |  |
| Properties |  | Cho phép đọc kết quả khác bác sỹ |  |  |  |
| Properties |  | Cho phép lấy kết quả cũ |  |  |  |
| butSave03_CDHA | SimpleButton | Cập nhật |  | 1564,3 | 88×25 |
| tabpage04 | XtraTabPage | Thông số xét nghiệm |  |  | 1654×862 |
| Properties |  | 412 \| Mở form trả kết quả theo phân nhóm, loại XN |  |  |  |
| Properties |  | 469 BV \| Cập nhật BS_CĐ, BS_TH từ BV01 vào Trả KQ CLS |  |  |  |
| Properties |  | 468 BV \| Cập nhật ngày_YLenh, ngày_KQ từ BV01 vào Trả KQ XN |  |  |  |
| Properties |  | 411 \| Mặc định lấy các chẩn đoán ICD10 trong phòng khám |  |  |  |
| Properties |  | 410 \| Mặc định in ngày giờ lấy mẫu, KQ xét nghiệm khi in |  |  |  |
| Properties |  | 409 \| Quản lý STT lấy mẫu theo barcode mẫu |  |  |  |
| Properties |  | Không thể hiện tên Bác Sĩ trên phiếu trả kết quả XN |  |  |  |
| Properties |  | Mặc định bác sĩ đọc trả KQ |  |  |  |
| Properties |  | In kết quả xét nghiệm group theo loại xét nghiệm |  |  |  |
| Properties |  | Lấy mẫu xét nghiệm cùng lúc cho các loại xét nghiệm |  |  |  |
| Properties |  | Lấy kết quả tiền sử xét nghiệm khi trả kết quả |  |  |  |
| Properties |  | Lưu ngày lấy mẫu - trả kết quả  theo ngày làm việc |  |  |  |
| Properties |  | Cho phép đọc kết quả khác bác sỹ |  |  |  |
| Properties |  | Lấy kết quả từ máy XN |  |  |  |
| btnFolder | SimpleButton | ... |  | 423,3 | 33×20 |
| Properties |  | Đường dẫn trả kết quả XN |  |  |  |
| butSave04_XN | SimpleButton | Cập nhật |  | 1564,3 | 88×25 |
| tabpage05 | XtraTabPage | Viện phí |  |  | 1654×862 |
| Properties |  | 542 \| Quản lý T.Toán CK qua máy quét MPOS |  |  |  |
| Properties |  | 541 \| Đồng bộ hóa đơn điện tử - Loại HĐ kết nối: |  |  |  |
| Properties |  | 540 \| Mặc định miễn giảm đồng chi trả |  |  |  |
| Properties |  | Ẩn tab danh sách đã thu tiền trong VP - Trừ TK nhóm admin |  |  |  |
| Properties |  | Mặc định loại HS khám chữa bệnh |  |  |  |
| Properties |  | Liên thông báo cáo doanh thu qua AppMobile |  |  |  |
| Properties |  | 539 \| Mặc định in phiếu thu TH theo nhóm |  |  |  |
| Properties |  | 538 BV01 \| Lấy thông tin thuốc không qua duyệt đơn khi lưu BV01 |  |  |  |
| Properties |  | Hiển thị nút in bảng kê chi phí và nhà thuốc bán lẻ trong bảng kê VP |  |  |  |
| Properties |  | Kiểm tra ràng buộc DVKT đã thực hiện trước khi hoàn phiếu thu |  |  |  |
| Properties |  | Kiểm tra ràng buộc DVKT đã thanh toán trước khi thu tiền |  |  |  |
| Properties |  | Cho phép chọn thu sổ khám bệnh từ tiếp nhận |  |  |  |
| Properties |  | Quản lý xem bảng kê viện phí theo User trong form Viện Phí (Admin xem tất cả) |  |  |  |
| Properties |  | 530 \| Kiểm tra trùng ngày giờ vào, ngày giờ ra KB khi kiểm duyệt BV01 |  |  |  |
| Properties |  | Thêm DVKT (trừ công khám) từ màn hình kiểm duyệt BV01 vào table Chỉ định |  |  |  |
| Properties |  | Chỉ cho phép user sau gửi được hồ sơ KCB lên cổng giám định |  |  |  |
| Properties |  | Quản lý phụ thu và phụ thu ngoài giờ bệnh nhân BHYT  |  |  |  |
| Properties |  | Chỉ những user sau được sửa, hủy BV01 sau khi gửi cổng giám định |  |  |  |
| Properties |  | Cho phép hoàn trả phiếu thu khi bệnh nhân đã in BV01 |  |  |  |
| Properties |  | BV01 \| Kiểm duyệt BV01 lấy tất DVKT và toa thuốc chưa thanh toán |  |  |  |
| Properties |  | Lưu và in phiếu thu trong màn hình thu viện phí |  |  |  |
| Properties |  | Gửi hồ sơ lên cổng giám định khi in BV01 |  |  |  |
| Properties |  | Thu DVKT đơn giá 0 đồng |  |  |  |
| Properties |  | Cho phép user hoàn phiếu thu viện phí (Viện Phí và Phiếu thu nhà thuốc) |  |  |  |
| Properties |  | Thể hiện tên kế toán viện phí trên BV01 |  |  |  |
| Properties |  | In STT khám bệnh, CLS, ... trên phiếu thu |  |  |  |
| Properties |  | 514 \| Cập nhật và tính tổng chi phí KCB của bệnh nhân khi lưu BV01 |  |  |  |
| Properties |  | Cho phép nhập miễn giảm chi phí KCB |  |  |  |
| Properties |  | Tự động xóa các dịch vụ CLS qua ngày chưa thực hiện |  |  |  |
| Properties |  | Các dịch vụ thanh toán theo đợt điều trị |  |  |  |
| Properties |  | Chi phí BN thanh toán theo ngày vào viện (trừ thanh toán theo đợt) |  |  |  |
| Properties |  | Khổ giấy in BV01 |  |  |  |
| Properties |  | Máy in phiếu thu tiền |  |  |  |
| Properties |  | Hiển thị dịch vụ ẩn trong danh mục |  |  |  |
| butSave05_VP | SimpleButton | Cập nhật |  | 1564,2 | 88×25 |
| Properties |  | Bệnh nhân thu phí đóng tiền trước khi truyền dịch |  |  |  |
| Properties |  | Bệnh nhân thu phí đóng tiền trước khi thực hiện VLTL |  |  |  |
| Properties |  | Bệnh nhân thu phí đóng tiền trước khi thực hiện PT-TT |  |  |  |
| Properties |  | Bệnh nhân thu phí đóng tiền trước khi thực hiện tiêm chủng |  |  |  |
| Properties |  | Bệnh nhân thu phí đóng tiền trước khi thực hiện XN |  |  |  |
| Properties |  | Bệnh nhân thu phí đóng tiền trước khi thực hiện CLS |  |  |  |
| Properties |  | Bệnh nhân thu phí đóng tiền trước khi thực hiện khám bệnh |  |  |  |
| tabpage06 | XtraTabPage | PT-TT |  |  | 1654×862 |
| Properties |  | 604 \| Bắt buộc chọn máy thực hiện PTTT |  |  |  |
| Properties |  | 669 BV \| Cập nhật BS_CĐ, BS_TH từ BV01 vào Trả KQ CLS |  |  |  |
| Properties |  | 603 \| Quản lý số ca thực hiện PTTT theo máy cho đối tượng BHYT |  |  |  |
| Properties |  | 668 BV \| Cập nhật ngày_YLenh, ngày_KQ từ BV01 vào Trả KQ PT - TT |  |  |  |
| Properties |  | 602 \| Mặc định đối tượng hao phí khi xuất thuốc && Vật tư |  |  |  |
| Properties |  | 601 \| Ê kíp thực hiện gồm: |  |  |  |
| butSave06_PTTT | SimpleButton | Cập nhật |  | 1564,2 | 88×25 |
| Properties |  | 600 \| Lưu ngày thực hiện PT-TT theo ngày làm việc |  |  |  |
| tabpage07 | XtraTabPage | YHCT - VLTL |  |  | 1654×862 |
| Properties |  | 708 \| Kiểm tra trùng thời gian TH của KTV thực hiện trong tập YHCT - VLTL, đi kèm option 701 |  |  |  |
| Properties |  | 707 \| Kiểm tra trùng thời gian TH của BS thực hiện trong tập YHCT - VLTL, đi kèm option 701 |  |  |  |
| Properties |  | 706 \| Kiểm tra cảnh báo lịch làm việc KTV thực hiện trong tập YHCT - VLTL, đi kèm option 65 Tab KB |  |  |  |
| Properties |  | 705 \| Kiểm tra cảnh báo lịch làm việc BS thực hiện trong tập YHCT - VLTL, đi kèm option 65 Tab KB |  |  |  |
| Properties |  | 704 \| Áp dụng Th.Gian thực hiện kỹ thuật tăng dần theo kỹ thuật đã lưu gần nhất trong ngày trước đó |  |  |  |
| Properties |  | 769 BV \| Cập nhật BS_CĐ, BS_TH từ BV01 vào Trả KQ CLS |  |  |  |
| Properties |  | 768 BV \| Cập nhật ngày_YLenh, ngày_KQ từ BV01 vào Trả KQ YHCT - VLTL |  |  |  |
| Properties |  | 703 \| Cập nhật BS Chỉ định từ phòng TH vào chỉ định CLS |  |  |  |
| Properties |  | 702 \| Bắt buộc chọn máy thực hiện tập YHCT - VLTL |  |  |  |
| Properties |  | 701 \| Kiểm tra trùng giờ thực hiện YHCT - VLTL: Theo máy, người TH, ... |  |  |  |
| butSave07_VLTL | SimpleButton | Cập nhật |  | 1564,2 | 88×25 |
| Properties |  | 700 \| Lưu ngày tập VLTL theo ngày làm việc |  |  |  |
| tabpage08 | XtraTabPage | BV01 - GĐBH |  |  | 1654×862 |
| Properties |  | 822 BV \| Quản Lý kết thúc HSBA mới lưu BV01, đồng thời lấy NGAY_RV trong HSBA làm NGAY_KQ công KCB trong lưu BV01 |  |  |  |
| Properties |  | 821 BV \| Thể hiện mặc định: mã khoa, tên khoa theo K01 \| Khoa khám bệnh khi in mẫu BV01/KBCB  |  |  |  |
| Properties |  | 820 BV \| Không thể hiện tên người lập bảng kê trên mẫu in BV01 |  |  |  |
| Properties |  | 819 BV \| Kiểm tra mã bác sĩ theo lịch làm việc, khi duyệt lưu BV01 |  |  |  |
| Properties |  | 818 BV \| Áp dụng mẫu bảng kê chi phí KCB theo QĐ 697 BYT 2026 |  |  |  |
| Properties |  | 817 GNO \| Mở chức năng liên thông giấy nghỉ từ HIS |  |  |  |
| Properties |  | 816 BV \| Kiểm tra cảnh báo NGAY_YLENH kê đơn thuốc nhỏ hơn NGAY_KQ CLS |  |  |  |
| Properties |  | 815 BV \| Kiểm tra cảnh báo khoản thời gian NGAY_TH_YLENH và NGAY_KQ thực hiện CLS áp dụng cho BHYT |  |  |  |
| Properties |  | 814 BV \| Kiểm tra cảnh báo NGAY_YLENH trùng NGAY_TH_YLENH khi thực hiện CLS áp dụng cho BHYT |  |  |  |
| Properties |  | 813 BV \| Mặc định NGAY_KQ công khám = NGAY_RV: Khi phòng khám không kê đơn thuốc |  |  |  |
| Properties |  | 811 BV \| NGAY_TH_YL: DS chờ lưu BV01 lấy theo NGAY_TH_YL thực tế từ phòng CLS trừ VLTL, YHCT (lấy theo ngày TH thực tế) |  |  |  |
| Properties |  | 812 BV \| Kiểm tra trùng ngày_TH_YL, ngày KQ theo người TH lưu BV01. |  |  |  |
| Properties |  | 810 BV \| Tiếp nhận: Ràng buộc công khám không được phép chỉ định 2 chuyên khoa |  |  |  |
| Properties |  | 809 BV \| Tiếp nhận: Ràng buộc công khám BHYT không được CĐ quá |  |  |  |
| labelControl8 | LabelControl | lượt/ ngày |  | 487,232 | 57×14 |
| Properties |  | 808 BV \|Thể hiện XML4 BS đọc KQ (XQuang) theo cột BS thực hiện CLS, XML3 cột NGUOI_TH là KTV TH CLS |  |  |  |
| Properties |  | 807 BV \| Lưu chi tiết KQ XN cùng lúc nhiều Rows |  |  |  |
| Properties |  | 806 BV \| Check In, Công khám: NGAY_YL = NGAY_TH_YL, NGAY_TH_YL = NGAY_KB trong Kh.Bệnh, NGAY_KQ = NGAY_YL đơn thuốc or NGAY_KQ_CLS gần nhất or NGAY_TT |  |  |  |
| Properties |  | 805 BV \| Cho phép sửa MA_LK trong danh sách kiểm duyệt BV01 |  |  |  |
| Properties |  | 804 BV \| Mặc định ký số HS GĐ BHXH  |  |  |  |
| Properties |  | 803 BV \| XML3: NGAY_TH_YL cận lâm sàng lấy = NGAY_YL trừ VLTL, YHCT (lấy theo ngày TH thực tế) |  |  |  |
| Properties |  | 802 BV \| Show cột NGAY_TH_YL trong kiểm duyệt BV01. Lưu ý tới option 803, 811 |  |  |  |
| butSave08_BV01 | SimpleButton | Cập nhật |  | 1564,2 | 88×25 |
| Properties |  | 801 BV \| Thể hiện đơn giá BV, giá Phụ Thu BH trên BV01 |  |  |  |
| Properties |  | 800 BV \| XML3: Thông tin mã máy lấy theo máy thực hiện ở phòng CLS, XN, PTTT, ... |  |  |  |
| labelControl9 | LabelControl | đơn DV: |  | 934,362 | 38×13 |