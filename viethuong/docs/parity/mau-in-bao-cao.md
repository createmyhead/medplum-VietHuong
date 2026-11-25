# Đặc tả mẫu in và báo cáo WinSoft (trích tự động)

> **Nguồn:** `e.Medical/xml/*.xml` (dataset báo cáo), `e.Medical/Reports/**/*.Designer.cs` và `e.Medical/EditReport/*.repx` (thiết kế mẫu in DevExpress).
> **Quan trọng:** các file `xml/` chứa **dữ liệu bệnh nhân thật**. Tài liệu này **chỉ lấy tên bảng/tên trường**, không lấy giá trị nào. Không chép các file `xml/` vào repo.
> **Dùng để:** mỗi mẫu in/báo cáo trên HIS mới phải có **đủ các trường** và **đủ các nhãn** dưới đây. Đây là tiêu chí "giống 100%" cho phần đầu ra.
> Bản theo dõi: `mau-in-bao-cao.csv`.
> **Lưu ý:** các file REPX được lưu cùng dữ liệu mẫu lúc thiết kế. Những nhãn trông như dữ liệu bệnh nhân đã được loại bỏ. Mẫu `rptHSBA_Toathuoc*` mang thông tin một phòng khám khác (mẫu gốc của nhà cung cấp), cần hỏi xem Việt Hương có đang dùng mẫu này không.

**Tổng:** 178 dataset báo cáo, 29 thiết kế mẫu in.

## 1. Thiết kế mẫu in (nhãn + trường gắn dữ liệu)

### rptCLS_SieuamA4
*Mẫu in REPX (EditReport)* — 9 trường gắn dữ liệu

- **Trường:** `Table2.PatientCode`, `Table2.PatientAddress`, `Table2.PatientMobile`, `Table2.EmployeeNameDoctor`, `Table2.ServiceName`, `Table2.PatientGenderName`, `Table2.DiagnosisCustom`, `Table2.PatientName`, `Table2.PatientBirthyear`
- **Nhãn:** Giới tính: | ĐỀ NGHỊ | PHÒNG KHÁM ĐA KHOA VIỆT HƯƠNG | Họ tên: | Chẩn đoán: | Vùng Siêu âm: | Ngày 09 tháng 07 năm 2026 | Địa chỉ: Số 128 quốc lộ 20, xã Định Quán, thành phố Đồng Nai | PHIẾU KẾT QUẢ SIÊU ÂM | Địa chỉ: | Điện thoại: (025) 136 11116 - DĐ: 0937 111 286 | Điện thoại: | Năm sinh: | HÌNH ẢNH | Bác Sĩ Siêu Âm | lbHoTen | KẾT LUẬN

### rptCLS_SieuamA4Rotate
*Mẫu in REPX (EditReport)* — 4 trường gắn dữ liệu

- **Trường:** `Table2.PatientCode`, `Table2.PatientGenderName`, `Table2.ServiceName`, `Table2.ObjectName`
- **Nhãn:** KẾT LUẬN | Bác Sĩ Siêu Âm | Khám sức khỏe | PHIẾU KẾT QUẢ SIÊU ÂM | Năm sinh: | Chẩn đoán: | Đối tượng: | Ngày 02 tháng 07 năm 2026 | ĐỀ NGHỊ | HÌNH ẢNH | Điện thoại: (025) 136 11116 - DĐ: 0937 111 286 | Vùng Siêu Âm: | Bs. Hoàng Sang | Giới tính: | xã Định Quán, thành phố Đồng Nai | Họ tên: | Địa chỉ: | Địa chỉ: Ấp Tân Phú 9, phường Tân Phú, thành phố Đồng Nai | PHÒNG KHÁM ĐA KHOA VIỆT HƯƠNG - CHI NHÁNH TÂN PHÚ

### rptKB_GiayCV_A4
*Mẫu in REPX (EditReport)* — 37 trường gắn dữ liệu

- **Trường:** `Table1.Reason_CT`, `Table1.NationalityName`, `Table1.hanthe_kxd`, `Table1.NumberSave`, `Table1.TenDonVi`, `Table1.DrugUsed`, `Table1.PatientAddress`, `Table1.LabResult`, `Table1.ToDate`, `Table1.TransferExpediency`, `Table1.Symptoms`, `Table1.yyyymmdd`, `Table1.Reason`, `Table1.Result`, `Table1.yyyy`, `Table1.Ten_CSKCB_DieuTri`, `Table1.Ten_CSKCB_GioiThieu`, `Table1.HospitalTransfer`, `Table1.PatientCode`, `Table1.PatientBirthyear`, `Table1.PatientGender`, `Table1.CareerName`, `Table1.TransferFullName`, `Table1.Treatments`, `Table1.EThnicName`, `Table1.KCBBDCodeFull`, `Table1.Reason_YC`, `Table1.PatientName`, `Table1.NumberTransfer`, `Table1.CompanyInfo`, `Table1.TieuDe_GCT`, `Table1.RadResult`, `Table1.hanthe_hethsd`, `Table1.Serial`, `Table1.DiagnosisCustom`, `Table1.Reason_CSKCB`, `Table1.EmployeeNameDoctor`
- **Nhãn:** a)   Phù hợp với quy định chuyển cấp chuyên môn kỹ thuật: | Quốc tịch: | SỞ Y TẾ ĐỒNG NAI | - Họ và tên người bệnh: | - Nghề nghiệp: | Hết thời hạn: | - Phương tiện vận chuyển: | - Trường hợp chuyển cơ sở khám bệnh, chữa bệnh có giá trị trong 01 năm: | Độc Lập - Tự Do - Hạnh Phúc | - Tình trạng người bệnh lúc chuyển cơ sở khám bệnh, chữa bệnh: | - Chuyển cơ sở khám bệnh, chữa bệnh hồi: | b) Không phù hợp với khả năng đáp ứng của cơ sở khám bệnh, chữa bệnh: | - Dân tộc: | - Chẩn đoán: | - Đã được khám bệnh, điều trị: | Không xác định được thời hạn: | (2) Theo yêu cầu của người bệnh hoặc người đại diện hợp pháp của người bệnh. | / | + Tại: | tháng | Số : | - Tóm tắt dấu hiệu lâm sàng: | - Kỹ thuật, thuốc điều trị chính đã sử dụng: | (1) Đủ điều kiện chuyển cơ sở khám bệnh, chữa bệnh: | - Tóm tắt kết quả xét nghiệm, cận lâm sàng chính có giá trị chẩn đoán, theo dõi đ | - Số thẻ bảo hiểm y tế: | CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM | Nam/Nữ: | năm | - Hướng điều trị : | - Thời hạn sử dụng của thẻ bảo hiểm y tế đến ngày: | 15 giờ 10 phút, ngày 08 tháng 10 năm 2025 | Vào sổ chuyển cs KCB số: | Năm sinh: | TÓM TẮT BỆNH ÁN | - Địa chỉ: | Nơi làm việc: | - Phương pháp, thủ thuật đã thực hiện (nếu có): | - Họ tên, chức danh, trình độ chuyên môn của người hộ tống (nếu có): | PCCSKBCB | Số hồ sơ : | Ngày 08 tháng 10 năm 2025 | ĐẠI DIỆN CƠ SỞ KCB/ BS ĐIỀU TRỊ | (Ký và ghi rõ họ tên)

### rptHSBA_Toathuoc
*Mẫu in Designer.cs (Reports/HSBA)* — 27 trường gắn dữ liệu

- **Trường:** `Table2.CACH_DUNG`, `Table2.SO_LUONG`, `Table2.TEN_THUOC_FULL`, `Table2.DON_VI_TINH`, `Table2.S_Tr_Ch_T`, `Table2.DUONG_DUNG`, `Table1.KB_GHI_CHU`, `Table1.OffDay_From`, `Table1.OffDay_To`, `Table1.MedicalRecordCode`, `Table1.KB_NGAYTK`, `Table1.EmployeeNameDoctor`, `Table1.MADK_KCBBD`, `Table1.PatientAddress`, `Table1.PatientAge`, `Table1.PatientGenderName`, `Table1.PatientName`, `Table1.ICD10Name_Full`, `Table1.SERIAL01`, `Table1.SERIAL02`, `Table1.SERIAL03`, `Table1.SERIAL04`, `Table1.SERIAL05`, `Table1.SERIAL06`, `Table1.ICD10_Full`, `Table1.PatientCode`, `Table1.ObjectName`
- **Nhãn:** Lời dặn | Nghỉ từ ngày : | đến | Đề nghị thông báo với bác sĩ thuốc đang sử dụng để có thể điều chỉnh phối hợp liề | (Khi đi tái khám mang theo toa thuốc cũ) | - Tái khám | Bác sĩ điều trị | Long An, ngày 01 tháng 01 năm 2014 | Nơi ĐK KCB BĐ | Họ và tên | Địa chỉ | Tuổi | Giới tính | Chẩn đoán | Mã số BHYT | Mã ICD | TOA THUỐC | Điện thoại: 0723.911.511 - 0723.911.444 | Địa chỉ: Khu phố 3, Thị trấn Thạnh Hóa, Huyện Thạnh Hóa, Tỉnh Long An | Website: www.ykhoahopnhan.vn - Email: info@ykhoahopnhan.vn | PHÒNG KHÁM ĐA KHOA

### rptHSBA_Toathuoc_MuaNgoai
*Mẫu in Designer.cs (Reports/HSBA)* — 20 trường gắn dữ liệu

- **Trường:** `Table2.CACH_DUNG`, `Table2.SO_LUONG`, `Table2.TEN_THUOC_FULL`, `Table2.DON_VI_TINH`, `Table2.S_Tr_Ch_T`, `Table2.DUONG_DUNG`, `Table1.EmployeeNameDoctor`, `Table1.MADK_KCBBD`, `Table1.PatientAddress`, `Table1.PatientAge`, `Table1.PatientGenderName`, `Table1.PatientName`, `Table1.ICD10Name_Full`, `Table1.SERIAL01`, `Table1.SERIAL02`, `Table1.SERIAL03`, `Table1.SERIAL04`, `Table1.SERIAL05`, `Table1.SERIAL06`, `Table1.ICD10_Full`
- **Nhãn:** Đề nghị thông báo với bác sĩ thuốc đang sử dụng để có thể điều chỉnh phối hợp liề | Bác sĩ điều trị | Long An, ngày 01 tháng 01 năm 2014 | Nơi ĐK KCB BĐ | Họ và tên | Địa chỉ | Tuổi | Giới tính | Chẩn đoán | Mã số BHYT | Mã ICD | TOA MUA NGOÀI | Điện thoại: 0723.911.511 - 0723.911.444 | Địa chỉ: Khu phố 3, Thị trấn Thạnh Hóa, Huyện Thạnh Hóa, Tỉnh Long An | Website: www.ykhoahopnhan.vn - Email: info@ykhoahopnhan.vn | PHÒNG KHÁM ĐA KHOA

### rptDuoc_BBKiemKeHoaChat
*Mẫu in Designer.cs (Reports/Inven)* — 0 trường gắn dữ liệu

- **Trường:** —
- **Nhãn:** BIÊN BẢNG KIỂM KÊ HÓA CHẤT | Ý kiến đề xuất : | Cộng khoản : | -\r\n-\r\n-\r\n- | THÀNH VIÊN | THƯ KÝ | CHỦ TỊCH HỘI ĐÔNG KIỂM KÊ | Bệnh viện điện tử .NET | - Tổ kiểm kê gồm có : | - Kết quả như sau : | - Đã kiểm kê tại............................... từ ...... giờ ..... ngày ..... th | Ghi chú | Hỏng, vỡ | Thực tế | Nước sản xuất | Chức danh | 5. | 4. | 3. | 2. | 1. | Khoa | Số lượng | Sổ sách | năm : | Tháng : | Số kiểm soát | Tên hóa chất, \r\nquy cách đóng gói | Đơn vị | bv | Số: | MS: 12D/BV-01 | STT | byt

### rptDuoc_BBKiemKeThuoc
*Mẫu in Designer.cs (Reports/Inven)* — 0 trường gắn dữ liệu

- **Trường:** —
- **Nhãn:** BIÊN BẢNG KIỂM KÊ THUỐC | Ý kiến đề xuất : | Cộng khoản : | -\r\n-\r\n-\r\n- | THÀNH VIÊN | THƯ KÝ | CHỦ TỊCH HỘI ĐÔNG KIỂM KÊ | Bệnh viện điện tử .NET | - Tổ kiểm kê gồm có : | - Kết quả như sau : | - Đã kiểm kê tại............................... từ ...... giờ ..... ngày ..... th | Ghi chú | Hỏng, vỡ | Thực tế | Nước sản xuất | Chức danh | 5. | 4. | 3. | 2. | 1. | Khoa | Số lượng | Sổ sách | Hạn dùng | năm : | Tháng : | Số kiểm soát | Tên thuốc\r\nNồng độ, hàm lượng | Đơn vị | bv | Số: | MS: 11D/BV-01 | STT | byt

### rptDuoc_BBKiemKeVTYTTH
*Mẫu in Designer.cs (Reports/Inven)* — 0 trường gắn dữ liệu

- **Trường:** —
- **Nhãn:** BIÊN BẢNG KIỂM KÊ VẬT TƯ Y TẾ TIÊU HAO | Ý kiến đề xuất : | Cộng khoản : | -\r\n-\r\n-\r\n- | THÀNH VIÊN | THƯ KÝ | CHỦ TỊCH HỘI ĐÔNG KIỂM KÊ | Bệnh viện điện tử .NET | - Tổ kiểm kê gồm có : | - Kết quả như sau : | - Đã kiểm kê tại............................... từ ...... giờ ..... ngày ..... th | Ghi chú | Hỏng, vỡ | Thực tế | Nước sản xuất | Chức danh | 5. | 4. | 3. | 2. | 1. | Khoa | Số lượng | Sổ sách | năm : | Tháng : | Số kiểm soát | Tên vật tư y tế tiêu hao | Đơn vị | bv | Số: | MS: 13D/BV-01 | STT | byt

### rptDuoc_BBThanhLy
*Mẫu in Designer.cs (Reports/Inven)* — 0 trường gắn dữ liệu

- **Trường:** —
- **Nhãn:** BIÊN BẢN THANH LÝ THUỐC, HÓA CHẤT, VẬT TƯ Y TẾ TIÊU HAO | Cộng khoản : | -\r\n-\r\n-\r\n- | THÀNH VIÊN | THƯ KÝ | CHỦ TỊCH HỘI ĐỒNG | Ngày 01 tháng 01 năm 2014 | Bệnh viện điện tử .NET | - Kết quả như sau : | 1. Chủ tịch Hội đồng | 2. Thư ký | 3. Trưởng khoa Dược | 4. Trưởng phòng Tài chích - Kế toán | 5. Thống kê dược | - Hội đồng thanh lỳ gồm có : | Khoa | Đơn giá | Hạn dùng | Số kiểm soát | Tên thuốc/hóa chất/vật tư y tế tiêu hao | Đơn vị | bv | Số: | MS: 15D/BV-01 | Kết luận,  ghi chú | Nước sản xuất | STT | byt | - Đã tiến hành họp xét thanh lý tại : | ............... từ .... giờ ...., ngày ....../....../.......... | đến .... giờ ...., ngày ....../....../.......... | Số lượng | Xin thanh lý | Thành tiền | Ý kiến đề xuất : | (Ký tên và đóng dấu)

### rptDuoc_BBXacNhanMHV
*Mẫu in Designer.cs (Reports/Inven)* — 0 trường gắn dữ liệu

- **Trường:** —
- **Nhãn:** BIÊN BẢN XÁC NHẬN THUỐC/HÓA CHẤT/VẬT TƯ Y TẾ MẤT/HỎNG/VỠ | -\r\n-\r\n-\r\n- | (Ký tên và đóng dấu) | THÀNH VIÊN | THƯ KÝ | CHỦ TỊCH HỘI ĐỒNG | Ngày 01 tháng 01 năm 2014 | Bệnh viện điện tử .NET | Số lượng | Hạn dùng | Số kiểm soát | Tên thuốc/hóa chất/vật tư y tế tiêu hao | Đơn vị | bv | Số: | MS: 14D/BV-01 | Kết luận / ghi chú | Nước sản xuất | STT | byt | Khoa | Chức danh | 1. | 2. | 3. | 4. | 5. | - Tổ kiểm kê gồm có : | - Hồi : ..... giờ ...., ngày .... tháng .... năm........ | - Đã tiến hành tại chỗ và xác định tình trạng ............... bị ................ | Cộng khoản :

### rptDuoc_BCSuDungThuoc
*Mẫu in Designer.cs (Reports/Inven)* — 0 trường gắn dữ liệu

- **Trường:** —
- **Nhãn:** BÁO CÁO SỬ DỤNG THUỐC | Cộng khoản : | TRƯỞNG KHOA TCKT | (Ký tên và đóng dấu) | NGƯỜI LẬP BÁO CÁO | TRƯỞNG KHOA DƯỢC | GIÁM ĐỐC | Ngày 01 tháng 01 năm 2014 | Bệnh viện điện tử .NET | thành tiền | Tổng cộng | Số lượng | Hủy | Khác | Ngoại trú | Nội trú | Mã | lbDenngay | lbTungay | đến ngày : | Từ ngày : | Đơn giá | Tên thuốc\r\nNồng độ, hàm lượng | Đơn vị | bv | Số: | MS: 05D/BV-01 | STT | byt | Đơn vị: 1.000đ

### rptDuoc_BCSuDungThuocKhangSinh
*Mẫu in Designer.cs (Reports/Inven)* — 7 trường gắn dữ liệu

- **Trường:** `Table1.PatientName`, `Table1.PatientAddress`, `Table1.ItemName`, `Table1.ActiveName`, `Table1.ItemContent`, `Table1.Quantity`, `Table1.EmployeeNameDoctor`
- **Nhãn:** SỔ THEO DÕI THÔNG TIN CHI TIẾT KHÁCH HÀNG MUA THUỐC KHÁNG SINH | STT | Họ và tên | Địa chỉ | Tên thuốc | Hoạt chất | Hàm lượng | SL | Bác sĩ kê toa | lbDenngay | lbTungay | đến ngày : | Từ ngày : | bv | byt

### rptDuoc_BCSuDungVTYTTH
*Mẫu in Designer.cs (Reports/Inven)* — 0 trường gắn dữ liệu

- **Trường:** —
- **Nhãn:** BÁO CÁO SỬ DỤNG VẬT TƯ Y TẾ TIÊU HAO | Cộng khoản : | TRƯỞNG KHOA TCKT | (Ký tên và đóng dấu) | NGƯỜI LẬP BÁO CÁO | TRƯỞNG KHOA DƯỢC | GIÁM ĐỐC | Ngày 01 tháng 01 năm 2014 | Bệnh viện điện tử .NET | thành tiền | Tổng cộng | Số lượng | Hủy | Khác | Ngoại trú | Nội trú | Mã | lbDenngay | lbTungay | đến ngày : | Từ ngày : | Đơn giá | Tên vật tư y tế tiêu hao | Đơn vị | bv | Số: | MS: 09D/BV-01 | STT | byt | Đơn vị: 1.000đ

### rptDuoc_SuDungHoaChat
*Mẫu in Designer.cs (Reports/Inven)* — 0 trường gắn dữ liệu

- **Trường:** —
- **Nhãn:** BÁO CÁO SỬ DỤNG HÓA CHẤT | Cộng khoản : | TRƯỞNG KHOA TCKT | (Ký tên và đóng dấu) | NGƯỜI LẬP BÁO CÁO | TRƯỞNG KHOA DƯỢC | GIÁM ĐỐC | Ngày 01 tháng 01 năm 2014 | Bệnh viện điện tử .NET | thành tiền | Tổng cộng | Số lượng | Hủy | Khác | Cận lâm sàng | Lâm sàng | Mã | lbDenngay | lbTungay | đến ngày : | Từ ngày : | Đơn giá | Tên hóa chất\r\nnước sản xuất | Đơn vị | bv | Số: | MS: 08D/BV-01 | STT | byt | Đơn vị: 1.000đ

### rptTH_DuTruThuoc
*Mẫu in Designer.cs (Reports/Inven)* — 0 trường gắn dữ liệu

- **Trường:** —
- **Nhãn:** DỰ TRÙ THUỐC | GIÁM ĐỐC | Ngày 01 tháng 01 năm 2014 | Bệnh viện điện tử .NET | Tên thuốc\r\nNồng độ, hàm lượng | Đơn vị | bv | Số: | MS: 06D/BV-01 | Kính gửi : | Ghi chú | Hãng, nước SX | STT | byt | Số lượng | Đơn giá | Thành tiền | TRƯỞNG KHOA DƯỢC | NGƯỜI LẬP BẢNG | (Ký tên và đóng dấu)

### rptTH_PhieuLinhHoaChat
*Mẫu in Designer.cs (Reports/Inven)* — 0 trường gắn dữ liệu

- **Trường:** —
- **Nhãn:** PHIẾU LĨNH HÓA CHẤT | NGƯỜI LĨNH | TRƯỞNG KHOA DƯỢC | NGƯỜI PHÁT | TRƯỞNG KHOA LÂM SÀNG | Bệnh viện điện tử .NET | byt | STT | MS: 02D/BV-01 | Số: | bv | Đơn vị | Tên hóa chất | Yêu cầu | Số lượng | Khoa | Phát | Ghi chú | Mã

### rptTH_PhieuLinhThuoc
*Mẫu in Designer.cs (Reports/Inven)* — 0 trường gắn dữ liệu

- **Trường:** —
- **Nhãn:** PHIẾU LĨNH THUỐC | TRƯỞNG KHOA DƯỢC | NGƯỜI LĨNH | Bệnh viện điện tử .NET | Ghi chú | Phát | Khoa | Số lượng | Yêu cầu | Tên thuốc, hàm lượng | Đơn vị | bv | Số: | MS: 01D/BV-01 | STT | byt | Mã | NGƯỜI PHÁT | TRƯỞNG KHOA LÂM SÀNG

### rptTH_PhieuLinhVTYTTH
*Mẫu in Designer.cs (Reports/Inven)* — 0 trường gắn dữ liệu

- **Trường:** —
- **Nhãn:** PHIẾU LĨNH VẬT TƯ Y TẾ TIÊU HAO | NGƯỜI LĨNH | TRƯỞNG KHOA DƯỢC | NGƯỜI PHÁT | TRƯỞNG KHOA LÂM SÀNG | Bệnh viện điện tử .NET | byt | STT | MS: 03D/BV-01 | Số: | bv | Đơn vị | Tên vật tư y tế tiêu hao | Yêu cầu | Số lượng | Khoa | Phát | Ghi chú | Mã

### rptTH_PhieuTraTHCVTYT
*Mẫu in Designer.cs (Reports/Inven)* — 0 trường gắn dữ liệu

- **Trường:** —
- **Nhãn:** PHIẾU TRẢ LẠI THUỐC, HOÁ CHẤT,  VẬT TƯ Y TẾ TIÊU HAO | Ngày..... tháng .... năm ...... | TRƯỞNG KHOA LÂM SÀNG | TRƯỞNG PHÒNG \r\nTÀI CHÍNH - KẾ TOÁN | TRƯỞNG KHOA DƯỢC | NGƯỜI LẬP PHIẾU | Bệnh viện điện tử .NET | Thành tiền | Đơn giá | Số lượng | Số kiểm soát | Ghi chú | Khoa | Tên Thuốc, Hoá chất,\r\nVật tư y tế tiêu hao\r\n | Đơn vị | bv | Số: | MS: 05D/BV-01 | STT | byt

### rptTH_TheKho
*Mẫu in Designer.cs (Reports/Inven)* — 13 trường gắn dữ liệu

- **Trường:** `Table1.WorkingDate`, `Table1.ImportDate`, `Table1.ExportDate`, `Table1.Content`, `Table1.AmountImport`, `Table1.AmountExport`, `Table1.AmountExists`, `Table1.Note`, `Table1.CountryName`, `Table1.ProducerName`, `Table1.UnitOfMeasureName`, `Table1.ItemCode_PK`, `Table1.ItemName`
- **Nhãn:** THẺ KHO | Người lập biểu | Ngày 01 tháng 01 năm 2014 | Bệnh viện điện tử .NET | Lô sản xuất | Hạn dùng | Xuất | Hàm lượng, nồng độ | bv | Số: | MS: 04D/BV-01 | Nước sản xuất | Hãng sản xuất | Đơn vị tính | Mã số | Tên thuốc | Từ ngày : | đến ngày : | lbTungay | lbDenngay | Số chứng từ | Ghi chú | Diễn giải | Nhập | Ngày, tháng | Số lượng | Tồn | byt

### rptKB_Chidinh
*Mẫu in Designer.cs (Reports/Medi)* — 27 trường gắn dữ liệu

- **Trường:** `Table2.PatientAddress`, `Table2.PatientGenderName`, `Table2.PatientName`, `Table4.KCBBDName`, `Table4.EndDate`, `Table4.StartDate`, `Table2.DiagnosisName`, `Table2.PatientAge`, `Table2.ObjectNameBHYT`, `Table2.DepartmentNameOrder`, `Table2.PatientCode`, `Table2.ServiceName`, `Table2.UnitOfMeasureName`, `Table2.Quantity`, `Table2.STT`, `Table2.ObjectCode`, `Table4.KCBBDCode`, `Table4.Serial01`, `Table4.Serial02`, `Table4.Serial03`, `Table4.Serial04`, `Table4.Serial05`, `Table4.Serial06`, `Table2.DiagnosisCustom`, `Table2.Symptoms`, `Table2.EmployeeNameDoctor`, `Table2.ServiceCategoryName`
- **Nhãn:** Địa chỉ | Giới : | Họ Tên | Nơi KCB ban đầu | đến | Từ | Mã số BHYT | T.T | Chẩn đoán ICD10 | Tuổi : | Phòng khám | txtNo | Long An, ngày 01 tháng 01 năm 2014 | Bác sĩ chỉ định | Bệnh viện điện tử .NET | PHÒNG KHÁM ĐA KHOA VIỆT AN | Điện thoại: 0723.911.511 - 0723.911.444 | Địa chỉ: Khu phố 3, Thị trấn Thạnh Hóa, Huyện Thạnh Hóa, Tỉnh Long An | PHIẾU CHỈ ĐỊNH | Thời hạn sử dụng | STT | NỘI DUNG | ĐVT | SL | Chẩn đoán phụ | Triệu chứng | Giấy CV

### rptKB_ChidinhBV01
*Mẫu in Designer.cs (Reports/Medi)* — 25 trường gắn dữ liệu

- **Trường:** `Table1.PatientAddress`, `Table1.PatientGenderName`, `Table1.PatientName`, `Table1.KCBBDName`, `Table1.EndDate`, `Table1.StartDate`, `Table1.ICD10`, `Table1.PatientAge`, `Table1.DepartmentName`, `Table1.PatientCode`, `Table2.ServiceName`, `Table2.UnitOfMeasureName`, `Table2.Quantity`, `Table1.RateBHYT`, `Table2.ObjectCode`, `Table1.KCBBDCode`, `Table1.Serial01`, `Table1.Serial02`, `Table1.Serial03`, `Table1.Serial04`, `Table1.Serial05`, `Table1.Serial06`, `Table1.DiagnosisCustom`, `Table1.Symptoms`, `Table2.ServiceCategoryName`
- **Nhãn:** Địa chỉ | Giới : | Họ Tên | Nơi KCB ban đầu | đến | Từ | Mã số BHYT | T.T | Chẩn đoán ICD10 | Tuổi : | Phòng khám | txtNo | BÁC SĨ CHỈ ĐỊNH | Hồ sơ bệnh án diện tử .NET | PHIẾU CHỈ ĐỊNH | PHÒNG KHÁM ĐA KHOA KCN TÂN TẠO | ĐT: 08 6269 8289 | 4423 Nguyễn Cửu Phú, KP 4, P.Tân Tạo, Q.Bình Tân | BHYT | % | Thời hạn sử dụng | STT | NỘI DUNG | ĐVT | Số lượng | Chẩn đoán phụ | Triệu chứng | Giấy CV

### rptKB_STTCard
*Mẫu in Designer.cs (Reports/Medi)* — 6 trường gắn dữ liệu

- **Trường:** `Table2.STTCode`, `Table2.DepartmentName`, `Table1.PatientName`, `Table1.PatientCode`, `Table1.STT`, `Table1.DateSetCard`
- **Nhãn:** STT KHÁM BỆNH | Họ tên: | Số ID: | STT GIỮ THẺ BHYT/CMND

### rptKB_STTCard_KL
*Mẫu in Designer.cs (Reports/Medi)* — 5 trường gắn dữ liệu

- **Trường:** `Table2.STTCode`, `Table2.DepartmentName`, `Table1.PatientName`, `Table1.PatientCode`, `Table1.SLWaiting`
- **Nhãn:** STT ĐỌC KẾT QUẢ | Họ tên: | Số ID: | - Số lượng người bệnh đang đợi: | người

### rptKB_Toathuoc
*Mẫu in Designer.cs (Reports/Medi)* — 28 trường gắn dữ liệu

- **Trường:** `Table2.Instruction`, `Table2.Quantity`, `Table2.ItemNameFull`, `Table2.UnitOfMeasureName`, `Table2.S_Tr_Ch_T`, `Table2.UsageName`, `Table1.AdvicesName`, `Table1.OffDay_From`, `Table1.OffDay_To`, `Table1.PatientReceiveClinic`, `Table1.AppointmentDate`, `Table1.EmployeeNameDoctor`, `Table4.KCBBDCode`, `Table1.PatientAddress`, `Table1.PatientAge`, `Table1.PatientGenderName`, `Table1.PatientName`, `Table1.ICD10Name_Full`, `Table4.Serial01`, `Table4.Serial02`, `Table4.Serial03`, `Table4.Serial04`, `Table4.Serial05`, `Table4.Serial06`, `Table1.ICD10_Full`, `Table1.PatientCode`, `Table2.ObjectName`, `Table2.GroupPrinterName`
- **Nhãn:** Lời dặn | Nghỉ từ ngày : | đến | Đề nghị thông báo với bác sĩ thuốc đang sử dụng để có thể điều chỉnh phối hợp liề | (Khi đi tái khám mang theo toa thuốc cũ) | - Tái khám | Bác sĩ điều trị | Long An, ngày 01 tháng 01 năm 2014 | Nơi ĐK KCB BĐ | Họ và tên | Địa chỉ | Tuổi | Giới tính | Chẩn đoán | Mã số BHYT | Mã ICD | Điện thoại: 0723.911.511 - 0723.911.444 | Địa chỉ: Khu phố 3, Thị trấn Thạnh Hóa, Huyện Thạnh Hóa, Tỉnh Long An | Website: www.ykhoahopnhan.vn - Email: info@ykhoahopnhan.vn | PHÒNG KHÁM ĐA KHOA

### rptKB_ToathuocA4
*Mẫu in Designer.cs (Reports/Medi)* — 28 trường gắn dữ liệu

- **Trường:** `Table2.Instruction`, `Table2.Quantity`, `Table2.ItemNameFull`, `Table2.UnitOfMeasureName`, `Table2.Morning`, `Table2.Noon`, `Table2.Afternoon`, `Table2.Evening`, `Table2.UsageName`, `Table1.OffDay_To`, `Table1.PatientReceiveClinic`, `Table1.AppointmentDate`, `Table1.AppointmentNote`, `Table1.OffDay_From`, `Table1.EmployeeNameDoctor`, `Table1.PatientAddress`, `Table1.PatientAge`, `Table1.PatientGenderName`, `Table1.PatientName`, `Table1.ICD10Name_Custom`, `Table4.Serial01`, `Table4.Serial02`, `Table4.Serial03`, `Table4.Serial04`, `Table4.Serial05`, `Table4.Serial06`, `Table1.PatientCode`, `Table2.ObjectName`
- **Nhãn:** Trưa | Sáng | Chiều | Tối | đến | Đề nghị thông báo với bác sĩ thuốc đang sử dụng để có thể điều chỉnh phối hợp liề | Lời dặn | Nghỉ từ ngày : | (Khi đi tái khám mang theo toa thuốc cũ) | - Tái khám | Bác sĩ điều trị | Long An, ngày 01 tháng 01 năm 2014 | Họ và tên | Địa chỉ | Tuổi | Giới tính | Chẩn đoán | Mã số BHYT | TOA THUỐC | Điện thoại: 0723.911.511 - 0723.911.444 | Địa chỉ: Khu phố 3, Thị trấn Thạnh Hóa, Huyện Thạnh Hóa, Tỉnh Long An | Website: www.ykhoahopnhan.vn - Email: info@ykhoahopnhan.vn | PHÒNG KHÁM ĐA KHOA VIỆT AN

### rptKB_ToathuocBlank
*Mẫu in Designer.cs (Reports/Medi)* — 21 trường gắn dữ liệu

- **Trường:** `Table1.ObjectName`, `Table1.PatientCode`, `Table1.ICD10_Full`, `Table4.Serial06`, `Table4.Serial05`, `Table4.Serial04`, `Table4.Serial03`, `Table4.Serial02`, `Table4.Serial01`, `Table1.ICD10Name_Full`, `Table1.PatientName`, `Table1.PatientGenderName`, `Table1.PatientAge`, `Table1.PatientAddress`, `Table1.EmployeeNameDoctor`, `Table1.PatientReceiveClinic`, `Table1.AppointmentDate`, `Table1.OffDay_To`, `Table1.OffDay_From`, `Table1.AdvicesName`, `Table4.KCBBDCode`
- **Nhãn:** Đề nghị thông báo với bác sĩ thuốc đang sử dụng để có thể điều chỉnh phối hợp liề | Website: www.ykhoahopnhan.vn - Email: info@ykhoahopnhan.vn | Địa chỉ: Khu phố 3, Thị trấn Thạnh Hóa, Huyện Thạnh Hóa, Tỉnh Long An | Điện thoại: 0723.911.511 - 0723.911.444 | PHÒNG KHÁM ĐA KHOA VIỆT AN | TOA THUỐC | Mã ICD | Mã số BHYT | Chẩn đoán | Giới tính | Tuổi | Địa chỉ | Họ và tên | Bác sĩ điều trị | Long An, ngày 01 tháng 01 năm 2014 | Lời dặn | - Tái khám | (Khi đi tái khám mang theo toa thuốc cũ) | đến | Nghỉ từ ngày : | Nơi ĐK KCB BĐ

### rptKB_ToathuocBlankA4
*Mẫu in Designer.cs (Reports/Medi)* — 19 trường gắn dữ liệu

- **Trường:** `Table1.OffDay_To`, `Table1.PatientReceiveClinic`, `Table1.AppointmentDate`, `Table1.AppointmentNote`, `Table1.OffDay_From`, `Table1.EmployeeNameDoctor`, `Table1.PatientAddress`, `Table1.PatientAge`, `Table1.PatientGenderName`, `Table1.PatientName`, `Table1.ICD10Name_Custom`, `Table4.Serial01`, `Table4.Serial02`, `Table4.Serial03`, `Table4.Serial04`, `Table4.Serial05`, `Table4.Serial06`, `Table1.PatientCode`, `Table2.ObjectName`
- **Nhãn:** đến | Đề nghị thông báo với bác sĩ thuốc đang sử dụng để có thể điều chỉnh phối hợp liề | Lời dặn | Nghỉ từ ngày : | (Khi đi tái khám mang theo toa thuốc cũ) | - Tái khám | Bác sĩ điều trị | Long An, ngày 01 tháng 01 năm 2014 | Họ và tên | Địa chỉ | Tuổi | Giới tính | Chẩn đoán | Mã số BHYT | TOA THUỐC | Điện thoại: 0723.911.511 - 0723.911.444 | Địa chỉ: Khu phố 3, Thị trấn Thạnh Hóa, Huyện Thạnh Hóa, Tỉnh Long An | Website: www.ykhoahopnhan.vn - Email: info@ykhoahopnhan.vn | PHÒNG KHÁM ĐA KHOA VIỆT AN

### rptKB_Toathuoc_MuaNgoai
*Mẫu in Designer.cs (Reports/Medi)* — 20 trường gắn dữ liệu

- **Trường:** `Table2.Instruction`, `Table2.Quantity`, `Table2.ItemName`, `Table2.UnitOfMeasureName`, `Table2.S_Tr_Ch_T`, `Table2.UsageName`, `Table1.EmployeeNameDoctor`, `Table4.KCBBDCode`, `Table1.PatientAddress`, `Table1.PatientAge`, `Table1.PatientGenderName`, `Table1.PatientName`, `Table1.ICD10Name_Full`, `Table4.Serial01`, `Table4.Serial02`, `Table4.Serial03`, `Table4.Serial04`, `Table4.Serial05`, `Table4.Serial06`, `Table1.ICD10_Full`
- **Nhãn:** Bác sĩ điều trị | Long An, ngày 01 tháng 01 năm 2014 | Đề nghị thông báo với bác sĩ thuốc đang sử dụng để có thể điều chỉnh phối hợp liề | Nơi ĐK KCB BĐ | Họ và tên | Địa chỉ | Tuổi | Giới tính | Chẩn đoán | Mã số BHYT | Mã ICD | TOA MUA NGOÀI | Điện thoại: 0723.911.511 - 0723.911.444 | Địa chỉ: Khu phố 3, Thị trấn Thạnh Hóa, Huyện Thạnh Hóa, Tỉnh Long An | Website: www.ykhoahopnhan.vn - Email: info@ykhoahopnhan.vn | Phong Khám

## 2. Dataset báo cáo (`xml/`)

| Báo cáo | Bảng | Số trường | Trường |
|---|---|---|---|
| `CaptureConfig` | pathvideo | 0 |  |
| `CaptureConfig` | pathimage | 0 |  |
| `CaptureConfig` | positionCardCapture | 0 |  |
| `CaptureConfig` | video_framesize | 0 |  |
| `ClinicInfo` | soyte | 0 |  |
| `ClinicInfo` | image | 0 |  |
| `ClinicInfo` | names | 0 |  |
| `ClinicInfo` | names_vt | 0 |  |
| `ClinicInfo` | address | 0 |  |
| `ClinicInfo` | phone | 0 |  |
| `ClinicInfo` | email | 0 |  |
| `ClinicInfo` | ckhoa | 0 |  |
| `ClinicInfo` | others | 0 |  |
| `ClinicInfo` | imgcopyright | 0 |  |
| `ClinicInfo` | ma_cskcb | 0 |  |
| `ClinicInfo` | donvi | 0 |  |
| `ClinicInfo` | giamdoc | 0 |  |
| `LabTypeResult` | Parameter | 2 | Title, Value |
| `MachineCatalog` | Parameter | 4 | Value, STT, Module, MachineName |
| `MachineParameter` | Parameter | 3 | Value, STT, Module |
| `PathUpdateModule` | path | 6 | srcPath, destPath, currentPath, version, auto, module |
| `XNKetquaTemplate` | {http://www.w3.org/2001/XMLSchema}element | 1 | {http://www.w3.org/2001/XMLSchema}complexType |
| `bh_config_file_vneid` | path_file_base | 0 |  |
| `cls_dientim_tdcn_config` | pathvideo | 0 |  |
| `cls_dientim_tdcn_config` | pathimage | 0 |  |
| `cls_dientim_tdcn_config` | pathimage_server | 0 |  |
| `cls_dientim_tdcn_config` | positionCardCapture | 0 |  |
| `cls_dientim_tdcn_config` | video_framesize | 0 |  |
| `cls_dientim_tdcn_config` | setframesize | 0 |  |
| `cls_sa_ns_config` | pathvideo | 0 |  |
| `cls_sa_ns_config` | pathimage | 0 |  |
| `cls_sa_ns_config` | pathimage_server | 0 |  |
| `cls_sa_ns_config` | positionCardCapture | 0 |  |
| `cls_sa_ns_config` | video_framesize | 0 |  |
| `cls_sa_ns_config` | setframesize | 0 |  |
| `cls_xquang_config` | pathimage_server | 0 |  |
| `configAppointmentClas` | token | 0 |  |
| `configGeneral` | servername | 0 |  |
| `configGeneral` | username | 0 |  |
| `configGeneral` | password | 0 |  |
| `configGeneral` | database | 0 |  |
| `configWinSoftBase` | servername | 0 |  |
| `configWinSoftBase` | username | 0 |  |
| `configWinSoftBase` | password | 0 |  |
| `configWinSoftBase` | database | 0 |  |
| `configiHIS` | encrypt | 0 |  |
| `configiHIS` | servername | 0 |  |
| `configiHIS` | username | 0 |  |
| `configiHIS` | password | 0 |  |
| `configiHIS` | database | 0 |  |
| `configiLAB` | costatus | 0 |  |
| `configiLAB` | servername | 0 |  |
| `configiLAB` | username | 0 |  |
| `configiLAB` | password | 0 |  |
| `configiLAB` | database | 0 |  |
| `his_ConfigOption` | ProcessNumber | 0 |  |
| `kb_CardSTT` | Table1 | 14 | PatientReceiveID, PatientCode, PatientName, CMND, IsSetCard, IsGetCard, DateSetCard, Note, STT, WorkDate, EmployeeCodeSet, EmployeeCodeGet, CardBHYT_CMND, PatientBirthYear |
| `kb_CardSTT` | Table2 | 20 | PatientReceiveID, PatientCode, PatientName, PatientBirthDay, PatientBirthyear, PatientGenderName, OrderNumber, PatientAddress, CareerName, PatientMobile, IntroName, DepartmentName, STT, ObjectName, WorkDate, ServiceName, EmployeeName, Amount, STTCode, MedicalHistory |
| `kb_CardSTT` | Table3 | 21 | RowID, Serial, PatientCode, KCBBDCode, StartDate, EndDate, Hide, EmployeeCode, PatientReceiveID, TraiTuyen, Serial01, Serial02, KCBBDName, ReferralPaper, KCBBDCodeFull, Capcuu, Rate, Rate_SYT, Benefit_Code, Benefit_RowID, MAKV |
| `kb_CardSTT` | Table4 | 15 | RowID, PatientCode, Pulse, Temperature, BloodPressure, Weight, CreateDate, EmployeeCode, RefID, ReferenceCode, BloodPressure1, Hight, Breath, BMI, VongNguc |
| `kb_CardSTT_KL` | Table1 | 8 | PatientReceiveID, PatientCode, PatientName, DepartmentName, STT, STTCode, SLWaiting, TimeWaiting |
| `kb_ConfigLocationTextLCDWaiting` | WaitingX | 0 |  |
| `kb_ConfigLocationTextLCDWaiting` | WaitingY | 0 |  |
| `kb_ConfigLocationTextLCDWaiting` | DoingX | 0 |  |
| `kb_ConfigLocationTextLCDWaiting` | DoingY | 0 |  |
| `kb_ConfigLocationTextLCDWaiting` | DepartmentX | 0 |  |
| `kb_ConfigLocationTextLCDWaiting` | DepartmentY | 0 |  |
| `kb_ConfigLocationTextLCDWaiting` | MorningX | 0 |  |
| `kb_ConfigLocationTextLCDWaiting` | MorningY | 0 |  |
| `kb_ConfigLocationTextLCDWaiting` | AfternoongX | 0 |  |
| `kb_ConfigLocationTextLCDWaiting` | AfternoongY | 0 |  |
| `kb_ConfigLocationTextLCDWaiting` | NightX | 0 |  |
| `kb_ConfigLocationTextLCDWaiting` | NightY | 0 |  |
| `kb_ConfigLocationTextLCDWaiting2DaySo` | BackgroundImage | 0 |  |
| `kb_ConfigLocationTextLCDWaiting2DaySo` | KB_TitleX | 0 |  |
| `kb_ConfigLocationTextLCDWaiting2DaySo` | KB_TitleY | 0 |  |
| `kb_ConfigLocationTextLCDWaiting2DaySo` | KB_TitleSize | 0 |  |
| `kb_ConfigLocationTextLCDWaiting2DaySo` | KB_Title_Enabled | 0 |  |
| `kb_ConfigLocationTextLCDWaiting2DaySo` | KB_STTX | 0 |  |
| `kb_ConfigLocationTextLCDWaiting2DaySo` | KB_STTY | 0 |  |
| `kb_ConfigLocationTextLCDWaiting2DaySo` | KB_STTSize | 0 |  |
| `kb_ConfigLocationTextLCDWaiting2DaySo` | KB_STT_Enabled | 0 |  |
| `kb_ConfigLocationTextLCDWaiting2DaySo` | KQ_TitleX | 0 |  |
| `kb_ConfigLocationTextLCDWaiting2DaySo` | KQ_TitleY | 0 |  |
| `kb_ConfigLocationTextLCDWaiting2DaySo` | KQ_TitleSize | 0 |  |
| `kb_ConfigLocationTextLCDWaiting2DaySo` | KQ_Title_Enabled | 0 |  |
| `kb_ConfigLocationTextLCDWaiting2DaySo` | KQ_STTX | 0 |  |
| `kb_ConfigLocationTextLCDWaiting2DaySo` | KQ_STTY | 0 |  |
| `kb_ConfigLocationTextLCDWaiting2DaySo` | KQ_STTSize | 0 |  |
| `kb_ConfigLocationTextLCDWaiting2DaySo` | KQ_STT_Enabled | 0 |  |
| `kb_ConfigLocationTextLCDWaiting2DaySo` | NoteX | 0 |  |
| `kb_ConfigLocationTextLCDWaiting2DaySo` | NoteY | 0 |  |
| `kb_ConfigLocationTextLCDWaiting2DaySo` | NoteSize | 0 |  |
| `kb_ConfigLocationTextLCDWaiting2DaySo` | Note | 0 |  |
| `kb_ConfigLocationTextLCDWaiting2DaySo` | Note_Enabled | 0 |  |
| `kb_ConfigLocationTextLCDWaiting2DaySo` | PhongKhamX | 0 |  |
| `kb_ConfigLocationTextLCDWaiting2DaySo` | PhongKhamY | 0 |  |
| `kb_ConfigLocationTextLCDWaiting2DaySo` | PhongKhamSize | 0 |  |
| `kb_ConfigLocationTextLCDWaiting2DaySo` | PhongKham_Enabled | 0 |  |
| `kb_DanhmucTang` | Floor | 2 | Title, Value |
| `kb_Path_CapSTT` | path | 0 |  |
| `kb_STT_ShowLCD` | stt_kb | 0 |  |
| `kb_STT_ShowLCD` | stt_kl | 0 |  |
| `kb_bienbanhoichan` | Table1 | 60 | RowID, PatientCode, PatientReceiveID, ReferenceCode, EmployeeCodeDoctor, Reason_HC, Ngay_HC, Day_HC, Month_HC, Year_HC, Gio_HC, Hour_HC, Minute_HC, DiaDiem_HC, ChuToa_HoTen, ChuToa_ChucDanh, ChuToa_ChucVu, ThuKy_HoTen, ThuKy_ChucDanh, ThuKy_ChucVu, SoHoChieu, NgayCap_HoChieu, NoiCap_HoChieu, NgayVaoVien, Day_VV, Month_VV, Year_VV, GioVaoVien, Hour_VV, Minute_VV, DepartmentName, YeuCau_HC, TienSuBenh, TinhTrangVaoVien, ChanDoan_DieuTri, DienBienBenh_DieuTri, ChanDoan_HC, PhuongPhapDieuTri_HC, ChamSoc_HC, KetLuan_HC, EmployeeCode, WorkDate, PatientName, PatientAge, PatientGenderName, EThnicName, NationalityName, CareerName, CompanyInfo, PatientReceiveClinic, PatientAddress, Serial01, Serial02, Serial03, Serial04, Serial05, Serial06, StartDate, EndDate, EmployeeNameDoctor |
| `kb_bienbanhoichan` | Table2 | 5 | RowID, RowID_BBHC, HoTen, ChucDanh, ChucVu |
| `kb_bienbantuvong` | Table1 | 42 | RowID, PatientReceiveID, PatientCode, ReferenceCode, Date_Death, Time_Death, Day_Death, Month_Death, Year_Death, Hour_Death, Minute_Death, Causal, Relatives, FullName_Brought_To, Birthyear_Brought_To, Gender_Brought_To, Address_Brought_To, CMND, Relation, Means_Of_Transport, Means_Of_Transport_BienSo, Reason, ICD10, ICD10_Name, Handled_Emergency, Idea_Relatives, IsMoney, Money_Content, IsJewelry, Jewelry_Content, Idea_Police, DepartmentCode, NurseCode, EmployeeCode, EmployeeCodeDoctor, WorkDate, PatientName, PatientAddress, PatientBirthyear, PatientGenderName, EmployeeNameDoctor, EmployeeNameNurse |
| `kb_giaynghihuongbhxh` | Table1 | 30 | PatientReceiveID, MedicalRecordCode, PatientCode, PostingDate, DepartmentCode, DepartmentName, EmployeeCodeDoctor, EmployeeNameDoctor, DiagnosisCustom, PatientName, PatientGenderName, PatientBirthyear, PatientType, ObjectName, FullName_Father, FullName_Mother, Serial_BHXH, CompanyInfo, PatientBirthday, PatientGender, NumberSave, DateFrom, DateTo, Serial, Type_BHXH, Days_Quantity, Serial_BHXH_KCB, Serial_BHXH_Provice, Serial_BHXH_KCBBD, Serial_SoXoBHXH |
| `kb_giayxinravien` | Table1 | 27 | RowID, PatientReceiveID, PatientCode, ReferenceCode, PatientName, FullName, PatientGenderName, PatientBirthyear, Address, EThnicID, NationalityID, CareerCode, CompanyInfo, isNguoiBenh, isNguoiDaiDien, Status, ICD10, ICD10_Name, HospitalInfo, Reason, No_HSBA, PostingDate, Status_ICD10, PatientAge, EThnicName, NationalityName, CareerName |
| `kb_phieusangloctiemchung` | Table1 | 38 | RowID, PatientCode, PatientName, PatientGender, PatientBirthday, PatientBirthyear, PatientAge, PatientAddressFull, PatientMobile, PatientEmail, CodeArise, MedicalHistory, Allergy, PatientGenderName, EThnicID, CareerCode, NationalityID, ProvincialCode, DistrictCode, WardCode, IDTypeReceive, PatientMonth, CMND, CareerName, EThnicName, NationalityName, ObjectName, Reason, PatientType, CMND_NgayCap, CMND_NoiCap, HoKhau_TT, HoTen_NCS, Mobile_ChaMeNCS_DD, ChaMeNCS_Loai, ChaMeNCS_Ten, HoTen_NCS_Full, WorkDate |
| `kb_phieusangloctiemchung` | Table2 | 15 | RowID, PatientCode, Pulse, Temperature, BloodPressure, Weight, CreateDate, EmployeeCode, RefID, ReferenceCode, BloodPressure1, Hight, Breath, BMI, VongNguc |
| `kb_sobaocaonghihuongbhxh` | Table1 | 14 | PatientCode, PatientName, PatientBirthday, Serial, CompanyInfo, DiagnosisCustom, Days_Quantity, DateFrom, DateTo, EmployeeName, PostingDate, FullName_Father, FullName_Mother, Serial_BHXH |
| `kb_sobaocaonghihuongbhxh_cautrucfile` | Table1 | 22 | MA_CT, SO_KCB, MA_BV, MA_BS, MA_SOBHXH, MA_THE, HO_TEN, NGAY_SINH, GIOI_TINH, PP_DIEUTRI, MA_DVI, TEN_DVI, TU_NGAY, DEN_NGAY, SO_NGAY, HO_TEN_CHA, HO_TEN_ME, NGAY_CT, NGUOI_DAI_DIEN, TEN_BSY, SERI, MAU_SO |
| `lab_danhsachguimau_xn` | {http://www.w3.org/2001/XMLSchema}element | 1 | {http://www.w3.org/2001/XMLSchema}complexType |
| `rptADR_InfoPatient` | tableTuoi | 4 | STT, Tuoi, SoLuong, TyLe |
| `rptADR_InfoPatient` | tableGioiTinh | 4 | STT, GioiTinh, SoLuong, TyLe |
| `rptADR_NghiNgoThuoc` | tableDuongDung | 4 | STT, DuongDung, SoLuong, TyLe |
| `rptADR_NghiNgoThuoc` | tableATC | 5 | STT, PhanLoai, NhomThuoc, SoLuong, TyLe |
| `rptADR_NghiNgoThuoc` | tableNghiNgo | 4 | STT, TenThuoc, SoLuong, TyLe |
| `rptADR_PhanUngCoHaiCuaThuoc` |  |  | (rỗng) |
| `rptBC_TT29_SoKB` | {http://www.w3.org/2001/XMLSchema}element | 1 | {http://www.w3.org/2001/XMLSchema}complexType |
| `rptBM19` |  |  | (rỗng) |
| `rptBM20` | Table1 | 11 | ItemName, Active, UsageName, ItemContent, SODKGP, UnitOfMeasureName, ngoai, noi, SalesPrice, tien, ItemCategoryName |
| `rptBM20_3360` | Table1 | 27 | STTBCBHYT, ItemName, ActiceName, UsageName, Hamluong, UnitOfMeasureName, Quantity, ServicePrice, Amount, NhomTCKT, SODKGP, MaDauThau, TenDonViThau, NgayHieuLuc, DangBaoChe, DangTrinhBay, ProducerName, CountryName, UnitPrice, ItemCode_PK, UsageCode_BYT, KCBBDName, nhom_thuoc, SO_CVGUI_BHXH, ServicePrice_BV, Rate_BHYT, Amount_BHYTPay |
| `rptBM20_3360_FileXML` | Table1 | 13 | stt, ma_thuoc, ten_hoatchat, ten_thuoc, duong_dung, ham_luong, so_dky, don_vi, sl_noitru, sl_ngoaitru, don_gia, thanh_tien, SO_CVGUI_BHXH |
| `rptBM21` | Table1 | 8 | ServiceCode_Custom, DMBHYT, ServiceGroupName, ServiceName, KhoaNgoai, KhoaNoi, ServicePrice, TotalAmount |
| `rptBM21_3360` | Table1 | 10 | STT, Quantity, TotalAmount, ServicePrice, KCBBDName, ServiceGroupName, Ma_TT37, Ten_TT37, MaTT43_50, TenTT43_50 |
| `rptBM21_CV_285_2019` | Table1 | 13 | STT, Quantity, TotalAmount, ServicePrice, KCBBDName, ServiceGroupName, ServiceCode, ServiceCode_Custom, ServiceName_9324, RateBHYT, ServiceCode_BHYT, ServicePrice_BHYT, TotalAmount_BHYTPay |
| `rptBM21_CV_285_2019_filexml` | Table1 | 7 | stt, ma_dvkt, ten_dvkt, sl_noitru, sl_ngoaitru, don_gia, thanh_tien |
| `rptBM79a` | Table1 | 42 | mabn, hoten, namsinhnam, namsinhnu, mathebhyt, madkbd, icd10, cdbd, icd10_name, diachi, tungay, dengay, ngay_vao, ngay_ra, ma_ly_do, tongtien, xn, cdha, thuoc, mau, tt_pt, vtyt, dvktc_tile, thuoc_tile, vtyt_tile, kcb, vc, bncct, bhyt_tt, cpngoai, syt_tt, nhom, icd10_kt, ten_icd10_kt, KCBBDName, namqt, thangqt, makhoa, maloaikcb, macskcb, makv, Ma_QuyenLoi |
| `rptBM79a_3360` | Table1 | 41 | MA_BN, HO_TEN, NGAY_SINH, GIOI_TINH, DIA_CHI, MA_THE, MA_DKBD, GT_THE_TU, GT_THE_DEN, MA_BENH, MA_BENHKHAC, MA_LYDOVAOVIEN, MA_NOI_CHUYEN, NGAY_VAO, NGAY_RA, SO_NGAY_DTRI, KET_QUA_DTRI, TINH_TRANG_RV, T_TONGCHI, T_XN, T_CDHA, T_THUOC, T_MAU, T_PTTT, T_VTYT, T_DVKT_TYLE, T_THUOC_TYLE, T_VTYT_TYLE, T_KHAM, T_GIUONG, T_VCHUYEN, T_BNTT, T_BHTT, T_SYT, T_NGOAIDS, MA_KHOA, NAM_QT, THANG_QT, MA_KHUVUC, MA_LOAIKCB, MA_CSKCB |
| `rptBM79a_TH` | Table1 | 19 | soluong, tongtien, xn, cdha, thuoc, mau, tt_pt, vtyt, dvktc_tile, thuoc_tile, vtyt_tile, kcb, vc, bncct, bhyt_tt, cpngoai, syt_tt, nhom, DungTuyen |
| `rptBM79a_TH_TT102_2018` | Table1 | 51 | STT, mabn, hoten, namsinh, gioitinh, songaydieutri, mathebhyt, madkbd, icd10, cdbd, icd10_name, diachi, tungay, dengay, ngay_vao, ngay_ra, tongtien, xn, cdha, thuoc, mau, tt_pt, vtyt, dvktc_tile, thuoc_tile, vtyt_tile, kcb, vc, bncct, bhyt_tt, cpngoai, syt_tt, nhom, icd10_kt, ten_icd10_kt, KCBBDName, namqt, thangqt, makhoa, macskcb, makv, doituong_ND, tquybhyt_tinhtp, tquybhyt_trunguong, tquybhyt_nd70, tnguonkhac_nsdp, tnguonkhac_hotrotaitro, chiphingoai_bhyt, tngaygiuong, ttutra, maloaikcb |
| `rptBM80a` |  |  | (rỗng) |
| `rptBMTE` |  |  | (rỗng) |
| `rptBarCode` | Table1 | 21 | RowID, PatientCode, PatientName, PatientGender, PatientBirthday, PatientBirthyear, PatientAge, PatientAddress, PatientMobile, PatientEmail, CodeArise, MedicalHistory, Allergy, PatientGenderName, EThnicID, CareerCode, NationalityID, ProvincialCode, DistrictCode, WardCode, PatientBirthday_TheBHYT |
| `rptChidinh` | {http://www.w3.org/2001/XMLSchema}element | 1 | {http://www.w3.org/2001/XMLSchema}complexType |
| `rptChidinhBV01` | {http://www.w3.org/2001/XMLSchema}element | 1 | {http://www.w3.org/2001/XMLSchema}complexType |
| `rptChidinh_Hen` | {http://www.w3.org/2001/XMLSchema}element | 1 | {http://www.w3.org/2001/XMLSchema}complexType |
| `rptChidinh_truoc` | {http://www.w3.org/2001/XMLSchema}element | 1 | {http://www.w3.org/2001/XMLSchema}complexType |
| `rptChiphidieutri` | {http://www.w3.org/2001/XMLSchema}element | 1 | {http://www.w3.org/2001/XMLSchema}complexType |
| `rptChiphidieutriCC` | Table1 | 16 | ClinicCode, ClinicName, ClinicAddress, Province, Phone, Mobile, Doctor, WorkingDateLine01, WorkingDateLine02, WorkingDateLine03, KCBBDCode, PK247Code, UserName_BV, PassWord_BV, UserName_TC, PassWord_TC |
| `rptChiphidieutriCC` | Table2 | 33 | PatientReceiveID, PatientCode, PatientName, PatientGendername, PatientBirthday, PatientBirthyear, PatientAge, PatientMobile, PatientEmail, MedicalHistory, Allergy, Serial, KCBBDName, StartDate, EndDate, TraiTuyen, PatientAddress, PatientGender, ObjectCode, KCBBDCode, DepartmentName, DateOn, TimeOn, DateOut, DateOut1, ICD10Namevv, ICD10vv, ICD10KTvv, ICD10Namerv, ICD10rv, ICD10KTrv, capcuu, chuyenvien |
| `rptChiphidieutriCC` | Table3 | 24 | ReferenceCode, PatientCode, BHYTPayTotal, PatientPayTotal, Exemptions, TotalAmount, ObjectName, ServicePrice, DisparityPrice, Quantity, ObjectCode, ServiceCode, ServiceName, ServiceCategoryName, ServiceModuleCode, RateBHYT, DVT, Amount, BHYTPay, PatientPay, GroupName, ModuleName, WorkDate, ListBHYT |
| `rptDMKhoaPhong` | Table1 | 9 | RowID, DepartmentCode, DepartmentName, ServiceGroupCode, Hide, IdBv, KBHYT, Floor_, Serial |
| `rptDMThuoc` | Table1 | 10 | ItemCode, ItemName, Active, UnitOfMeasureName, ItemCategoryName, GroupName, UsageName, ListBHYT, ListService, SalesPrice |
| `rptDanhSachTiepNhan` | Table1 | 13 | PatientCode, PatientName, PatientReceiveID, CreateDate, PatientBirthday, PatientAge, PatientGenderName, Address, WardName, DistrictName, ProvincialName, PatientMobile, ObjectName |
| `rptDauSinhTon` | Table1 | 11 | ClinicCode, ClinicName, ClinicAddress, Province, Phone, Mobile, Doctor, WorkingDateLine01, WorkingDateLine02, WorkingDateLine03, KCBBDCode |
| `rptDauSinhTon` | Table2 | 18 | PatientReceiveID, PatientCode, PatientName, PatientGendername, PatientBirthday, PatientBirthyear, PatientAge, PatientMobile, PatientEmail, MedicalHistory, Allergy, PatientAddress, PatientGender, ObjectCode, HHvv, MIvv, Datevv, DepartmentName |
| `rptDuoc_BC_TKChiTietThuocTheoBN` | Table1 | 13 | PatientCode, PostingDate, PatientName, ObjectName, ItemCode_PK, ItemName, UnitOfMeasureName, Quantity, UnitPrice, Amount, Status, RepositoryName, NguonXuat |
| `rptDuoc_DuTruKhoCapTheoNgay` | Table1 | 10 | RowID, WorkDate, Note, STT, Vote_No, FromDate, ToDate, RepositoryName_Exp, RepositoryName_Imp, EmployeeName |
| `rptDuoc_DuTruKhoCapTheoNgay` | Table2 | 18 | ItemCode, ItemCode_PK, ItemName, ItemContent, UnitOfMeasureName, UsageName, ItemCategoryName, GroupName, CountryName, ProducerName, AmountEnd_Imp, Amount_Exp, AmountEnd_Exp, Amount_Requets, Amount_Duyet, CountryCode, ProducerCode, VendorCode |
| `rptDuoc_DuTruKhoCapTheoNgayDuyet` | Table1 | 11 | RowID, WorkDate, Note, STT, Vote_No, FromDate, ToDate, RepositoryName_Exp, RepositoryName_Imp, EmployeeName, EmployeeName_Duyet |
| `rptDuoc_DuTruKhoCapTheoNgayDuyet` | Table2 | 19 | ItemCode, ItemCode_PK, ItemName, ItemContent, UnitOfMeasureName, UsageName, ItemCategoryName, GroupName, CountryName, ProducerName, AmountEnd_Imp, Amount_Exp, AmountEnd_Exp, Amount_Requets, Amount_Duyet, CountryCode, ProducerCode, VendorCode, Active_Name |
| `rptGiayCV` | {http://www.w3.org/2001/XMLSchema}element | 1 | {http://www.w3.org/2001/XMLSchema}complexType |
| `rptHSBA_Toathuoc` | {http://www.w3.org/2001/XMLSchema}element | 1 | {http://www.w3.org/2001/XMLSchema}complexType |
| `rptHis_OptionTextCap_STT` | T_STT_X | 0 |  |
| `rptHis_OptionTextCap_STT` | T_STT_Y | 0 |  |
| `rptHis_OptionTextCap_STT` | T_STT_H | 0 |  |
| `rptHis_OptionTextCap_STT` | T_STT_W | 0 |  |
| `rptHis_OptionTextCap_STT` | B_STT_X | 0 |  |
| `rptHis_OptionTextCap_STT` | B_STT_Y | 0 |  |
| `rptHis_OptionTextCap_STT` | B_STT_H | 0 |  |
| `rptHis_OptionTextCap_STT` | B_STT_W | 0 |  |
| `rptHis_OptionTextCap_STT` | BarcodeX | 0 |  |
| `rptHis_OptionTextCap_STT` | BarcodeY | 0 |  |
| `rptHis_OptionTextCap_STT` | Barcode_H | 0 |  |
| `rptHis_OptionTextCap_STT` | Barcode_W | 0 |  |
| `rptHis_OptionTextLCDtWaiting` | WaitingX | 0 |  |
| `rptHis_OptionTextLCDtWaiting` | WaitingY | 0 |  |
| `rptHis_OptionTextLCDtWaiting` | DoingX | 0 |  |
| `rptHis_OptionTextLCDtWaiting` | DoingY | 0 |  |
| `rptHis_OptionTextLCDtWaiting` | DepartmentX | 0 |  |
| `rptHis_OptionTextLCDtWaiting` | DepartmentY | 0 |  |
| `rptHis_OptionTextLCDtWaiting` | MorningX | 0 |  |
| `rptHis_OptionTextLCDtWaiting` | MorningY | 0 |  |
| `rptHis_OptionTextLCDtWaiting` | AfternoongX | 0 |  |
| `rptHis_OptionTextLCDtWaiting` | AfternoongY | 0 |  |
| `rptHis_OptionTextLCDtWaiting` | NightX | 0 |  |
| `rptHis_OptionTextLCDtWaiting` | NightY | 0 |  |
| `rptHoSoKhamBenh` | {http://www.w3.org/2001/XMLSchema}element | 1 | {http://www.w3.org/2001/XMLSchema}complexType |
| `rptHoSoNgoaiTru_KB` | Table1 | 62 | RowID, PatientReceiveID, PatientCode, DepartmentCode, EmployeeCode, MedicalRecordCode, ObjectCode, MobileFamily, DateIn, Reason, Pathological_Process, DateOut, HourOut, isYTe, isTuDen, HourIn, MinuteIn, PatientName, PatientAddress, PatientBirthday, PatientAge, PatientGender, CareerName, WardName, DepartmentName, EmployeeNurseName, EmployeeDoctorName, EThnicName, EThnicID, DT_01, DT_02, BHYT_EndDate, Serial, TTRaVien, KQDieuTri, DiagnosisCustom, ICD10_Custom, ICD10Name_Custom, DistrictName, Tinh_01, Tinh_02, ProvincialName, NationalityName, No_HSBA, KhoaKhamBenh, SoVaoVien, SoLuuTru, MaYT, CareerCode_BHYT, CareerName_BHYT, WardCode_BHYT, MaNuoc_BHYT, MaQT_01, MaQT_02, MaQT_03, PostingDate, EmployeeNameDoctor_GD, CMND, MAKP_BH, rv_dd, rv_mm, rv_yyyy |
| `rptHoSoNgoaiTru_KB` | Table2 | 2 | ICD10KT, Ten_ICD10KT |
| `rptHoSoNgoaiTru_KB` | Table3 | 15 | RowID, PatientCode, Pulse, Temperature, BloodPressure, Weight, CreateDate, EmployeeCode, RefID, ReferenceCode, BloodPressure1, Hight, Breath, BMI, VongNguc |
| `rptHoSoNgoaiTru_MAT` | Table1 | 107 | RowID, PatientReceiveID, PatientCode, DepartmentCode, ShiftWork, EmployeeCode, MedicalRecordCode, ObjectCode, FullNameFamily, MobileFamily, DateIn, DiagnosisIntroduce, Reason, Pathological_Process, Anamnesis_Personal, Anamnesis_Family, KB_Totality, KB_ThiLuc_KKinh_MP, KB_ThiLuc_KKinh_MT, KB_NhanAp_MP, KB_NhanAp_MT, KB_ThiLuc_CoKinh_MP, KB_ThiLuc_CoKinh_MT, KB_ThiTruong_CoKinh_MP, KB_ThiTruong_CoKinh_MT, KB_LeDao_MP, KB_LeDao_MT, KB_MiMat_MP, KB_MiMat_MT, KB_KetMac_MP, KB_KetMac_MT, KB_MatHot_MP, KB_MatHot_MT, KB_GiacMac_MP, KB_GiacMac_MT, KB_CungMac_MP, KB_CungMac_MT, KB_TienPhong_MP, KB_TienPhong_MT, KB_MongMat_MP, KB_MongMat_MT, KB_DongTuPXa_MP, KB_DongTuPXa_MT, KB_TTThe_MP, KB_TTThe_MT, KB_TTDich_MP, KB_TTDich_MT, KB_SoiAnhDongTu_MP, KB_SoiAnhDongTu_MT, KB_NhanCau_MP, KB_NhanCau_MT, KB_HoMat_MP, KB_HoMat_MT, KB_DayMat_MP, KB_DayMat_MT, KQ_Process_BenhLi_LamSang, KQ_PhuongPhapDieuTri, KQ_PhauThuat, KQ_ThuThuat, KQ_ThiLuc_KKinh_MP, KQ_ThiLuc_KKinh_MT, KQ_ThiLuc_CoKinh_MP, KQ_ThiLuc_CoKinh_MT, KQ_NhanAp_MP, KQ_NhanAp_MT, KQ_TTRV, KQ_HuongDieuTriTiepTheo, DateOut, HourOut, Employee_SendFile, Employee_ReceiveFile, isYTe, isTuDen, CompanyInfo, HourIn, MinuteIn, PatientName, PatientAddress, PatientBirthday, PatientAge, PatientGender, CareerName, WardName, DepartmentName, EmployeeNurseName, EmployeeDoctorName, EThnicName, EThnicID, BHYT_EndDate, Serial01, Serial02, Serial03, Serial04, Serial05, Serial06, TTRaVien, KQDieuTri, DiagnosisCustom, ICD10_Custom, ICD10Name_Custom, DistrictCode, DistrictName, ProvincialCode, ProvincialName, NationalityCode, NationalityName, No_HSBA |
| `rptHoSoNgoaiTru_MAT` | Table2 | 2 | ICD10KT, Ten_ICD10KT |
| `rptHoSoNgoaiTru_MAT` | Table3 | 13 | RowID, PatientCode, Pulse, Temperature, BloodPressure, Weight, CreateDate, EmployeeCode, RefID, ReferenceCode, BloodPressure1, Hight, Breath |
| `rptHoSoNgoaiTru_RHM` | Table1 | 65 | RowID, PatientReceiveID, PatientCode, DepartmentCode, ShiftWork, EmployeeCode, MedicalRecordCode, ObjectCode, FullNameFamily, MobileFamily, DateIn, DiagnosisIntroduce, Reason, Pathological_Process, Anamnesis_Personal, Anamnesis_Family, KB_Totality, KB_LamSang, KB_Summary_CLS, KB_XutriTuyenDuoi, KB_KeHoachDieuTri, KQ_Process_BenhLi_LamSang, KQ_Summary_CLS_CDoan, KQ_PhuongPhapDieuTri, KQ_HuongDieuTriTiepTheo, DateOut, HourOut, Employee_SendFile, Employee_ReceiveFile, isYTe, isTuDen, CompanyInfo, HourIn, MinuteIn, PatientName, PatientAddress, PatientBirthday, PatientAge, PatientGender, CareerName, WardName, DepartmentName, EmployeeNurseName, EmployeeDoctorName, EThnicName, EThnicID, BHYT_EndDate, Serial01, Serial02, Serial03, Serial04, Serial05, Serial06, TTRaVien, KQDieuTri, DiagnosisCustom, ICD10_Custom, ICD10Name_Custom, DistrictCode, DistrictName, ProvincialCode, ProvincialName, NationalityCode, NationalityName, No_HSBA |
| `rptHoSoNgoaiTru_RHM` | Table2 | 2 | ICD10KT, Ten_ICD10KT |
| `rptHoSoNgoaiTru_RHM` | Table3 | 13 | RowID, PatientCode, Pulse, Temperature, BloodPressure, Weight, CreateDate, EmployeeCode, RefID, ReferenceCode, BloodPressure1, Hight, Breath |
| `rptHoSoNgoaiTru_TMH` | Table1 | 68 | RowID, PatientReceiveID, PatientCode, DepartmentCode, ShiftWork, EmployeeCode, MedicalRecordCode, ObjectCode, FullNameFamily, MobileFamily, DateIn, DiagnosisIntroduce, Reason, Pathological_Process, Anamnesis_Personal, Anamnesis_Family, KB_Totality, KB_CK_MangNhiPhai, KB_CK_MangNhiTrai, KB_CK_MuiTruoc, KB_CK_MuiSau, KB_CK_ThanhQuan, KB_CK_Hong, KB_CK_CoNghiengPhai, KB_CK_CoNghiengTrai, Drug_Process, KQ_TTToanThan, KQ_TaiCho, KQ_TienLuongBenh, KQ_DieuTriTiepTuc, DateOut, HourOut, Employee_SendFile, Employee_ReceiveFile, isYTe, isTuDen, CompanyInfo, HourIn, MinuteIn, PatientName, PatientAddress, PatientBirthday, PatientAge, PatientGender, CareerName, WardName, DepartmentName, EmployeeNurseName, EmployeeDoctorName, EThnicName, EThnicID, BHYT_EndDate, Serial01, Serial02, Serial03, Serial04, Serial05, Serial06, DiagnosisCustom, ICD10_Custom, ICD10Name_Custom, DistrictCode, DistrictName, ProvincialCode, ProvincialName, NationalityCode, NationalityName, No_HSBA |
| `rptHoSoNgoaiTru_TMH` | Table2 | 2 | ICD10KT, Ten_ICD10KT |
| `rptHoSoNgoaiTru_TMH` | Table3 | 13 | RowID, PatientCode, Pulse, Temperature, BloodPressure, Weight, CreateDate, EmployeeCode, RefID, ReferenceCode, BloodPressure1, Hight, Breath |
| `rptHoSoNgoaiTru_YHCT` | Table1 | 122 | RowID, PatientReceiveID, PatientCode, DepartmentCode, EmployeeCode, MedicalRecordCode, ObjectCode, FullNameFamily, MobileFamily, DateIn, DiagnosisIntroduce, Reason, Pathological_Process, Anamnesis_Personal, Anamnesis_Family, KB_Totality, KB_Parts, KB_Summary_CLS, KQ_ChanDoanPhanBiet, YHCT_VongChan, YHCT_VanChan, YHCT_VanChan_1, YHCT_XucChan, YHCT_MachTayTrai, YHCT_MachTayPhai, YHCT_TomTatTuChan, YHCT_CD_BenhDanh, YHCT_CD_BatCuong, YHCT_CD_TangPhu, YHCT_CD_KinhLac, YHCT_CD_NguyenNhan, YHCT_IsDieuTriYHCT, YHCT_PhapDieuTri, YHCT_PhuongThuoc, YHCT_PhuongHuyet, YHCT_IsDieuTriYHHD, YHCT_CheDoDinhDuongTaiNha, YHCT_CheDoHoLyTaiNha, YHCT_TienLuong, KQ_MaICD10_YHCT, KQ_TenICD10_YHCT, KQ_Process_BenhLi_LamSang, KQ_Summary_CLS_CDoan, KQ_PhuongPhapDieuTri, KQ_HuongDieuTriTiepTheo, DateOut, HourOut, MinuteOut, Employee_SendFile, Employee_ReceiveFile, isYTe, isTuDen, VV_MaICD10, VV_TenICD10, VV_MaICD10_YHCT, VV_TenICD10_YHCT, HourIn, MinuteIn, PatientName, PatientAddress, PatientBirthday, PatientAge, PatientGender, CareerName, WardName, DepartmentName, EmployeeNurseName, EmployeeDoctorName, EThnicName, EThnicID, DT_01, DT_02, BHYT_EndDate, BHYT_StartDate, Serial, TTRaVien, TTRaVien_Ma, KQ_DieuTri_Name, KQ_DieuTri, DiagnosisCustom, ICD10_Custom, ICD10Name_Custom, DistrictName, Tinh_01, Tinh_02, ProvincialName, NationalityName, No_HSBA, KhoaKhamBenh, KBHYT, isKhac, YHCT_BienChungLuanTri, YHCT_CD_DinhViBenh, isYHCT_BienChung, isYHCT_TaiBien, isYHCT_ThuThuat, isYHHD_BienChung, isYHHD_TaiBien, isYHHD_ThuThuat, HH_VaoKhoa, Mi_VaoKhoa, Date_VaoKhoa, CV_TuyenTren, CV_TuyenDuoi, CV_ChuyenKhoa, SoVaoVien, SoLuuTru, MaYT, CareerCode_BHYT, CareerName_BHYT, WardCode_BHYT, DistrictCode_BHYT, MaNuoc_BHYT, MaQT_01, MaQT_02, MaQT_03, PostingDate, EmployeeNameDoctor_KL, EmployeeNameDoctor_TruongKhoa, EmployeeNameDoctor_GD, CMND, MAKP_BH |
| `rptHoSoNgoaiTru_YHCT` | Table2 | 15 | RowID, PatientCode, Pulse, Temperature, BloodPressure, Weight, CreateDate, EmployeeCode, RefID, ReferenceCode, BloodPressure1, Hight, Breath, BMI, VongNguc |
| `rptHoantraNCC` | Table1 | 6 | ExportVendorCode, ExportDate, RepositoryNameOut, VendorName, Note, EmployeeName |
| `rptHoantraNCC` | Table2 | 13 | ExportVendorCode, ItemCode, ItemName, AmountImport, DateEnd, SalesPrice, UnitPrice, Shipment, BHYTPrice, WorkDate, AmountRealExport, UnitOfMeasureName, TotalAmount |
| `rptKB_HSSK_BenhLyTamSoat` | benhly | 2 | id, noidung |
| `rptKB_HSSK_KQNhanDinhSoBo` | ketqua | 2 | id, noidung |
| `rptKB_HSSK_TomTatHoSoSucKhoe` | {http://www.w3.org/2001/XMLSchema}element | 1 | {http://www.w3.org/2001/XMLSchema}complexType |
| `rptKB_PhieuChamSoc` | Table1 | 19 | MedicalRecordCode, PatientReceiveID, DepartmentName, PatientCode, PatientName, PatientAge, PatientBirthyear, PatientGenderName, PatientAddress, ObjectName, EmployeeName, EmployeeNameDoctor, DiagnosisCustom, PatientReceiveClinic, Serial_BHYT, ICD10, Symptoms, SoVaoVien, SoLuuTru |
| `rptKB_PhieuDieuTri` | Table1 | 19 | MedicalRecordCode, PatientReceiveID, DepartmentName, PatientCode, PatientName, PatientAge, PatientBirthyear, PatientGenderName, PatientAddress, ObjectName, EmployeeName, EmployeeNameDoctor, DiagnosisCustom, PatientReceiveClinic, Serial_BHYT, ICD10, Symptoms, SoVaoVien, SoLuuTru |
| `rptKB_PhieuPhanUngThuoc` | Table1 | 18 | RowID, PatientCode, PatientReceiveID, ReferenceCode, ReferenceCode_Order, DepartmentCode, Room, Palletbed, DiagnosisCustom, OrderNumber, EmployeeCode, WorkDate, PatientName, PatientAge, PatientBirthyear, PatientGenderName, PatientAddress, DepartmentName |
| `rptKB_PhieuPhanUngThuoc` | Table2 | 8 | WorkDate, WorkHour, ItemName, Test, EmployeeName_Pointed, EmployeeName_Doctor, EmployeeName_Doing, Result |
| `rptKB_PhieuTheoDoiTruyenDich` | Table1 | 17 | RowID, PatientCode, PatientReceiveID, ReferenceCode, DepartmentCode, Room, Palletbed, DiagnosisCustom, EmployeeCode, WorkDate, PatientName, PatientAge, PatientBirthyear, PatientGenderName, PatientAddress, DepartmentName, PatientReceiveClinic |
| `rptKB_PhieuTheoDoiTruyenDich` | Table2 | 13 | RowID_TruyenDich, WorkDate, ItemCode, ItemName, ItemContent, Quantity, Shipment, Speed, Time_Begin, Time_End, EmployeeNameDoctor_Pointed, EmployeeNameNurse, Note |
| `rptKB_congkhaisudung_dvkt` | {http://www.w3.org/2001/XMLSchema}element | 1 | {http://www.w3.org/2001/XMLSchema}complexType |
| `rptKB_congkhaisudungthuoc` | {http://www.w3.org/2001/XMLSchema}element | 1 | {http://www.w3.org/2001/XMLSchema}complexType |
| `rptKB_theodoichucnangsong` | {http://www.w3.org/2001/XMLSchema}element | 1 | {http://www.w3.org/2001/XMLSchema}complexType |
| `rptKetQuaDieuTri` | Table1 | 13 | PatientCode, CreateDate, PatientName, PatientBirthyear, PatientAge, PatientGenderName, DiagnosisCode, ObjectName, ResultsName, PatientAddress, AdvicesOut, Chon, PatientReceiveID |
| `rptKetquaCTScanner` | Table1 | 11 | ClinicCode, ClinicName, ClinicAddress, Province, Phone, Mobile, Doctor, WorkingDateLine01, WorkingDateLine02, WorkingDateLine03, KCBBDCode |
| `rptKetquaCTScanner` | Table2 | 22 | ReceiptID, DepartmentCode, ServiceCode, ServicePrice, DisparityPrice, Status, Paid, PatientCode, ObjectCode, WorkDate, PatientName, PatientAddress, PatientAge, ObjectName, DepartmentName, PatientGenderName, PatientBirthyear, ServiceName, Contents, Conclusion, Proposal, EmployeeName |
| `rptKetquaDientim` | Table2 | 47 | ReceiptID, DepartmentCode, ServiceCode, ServicePrice, DisparityPrice, Status, Paid, PatientCode, ObjectCode, WorkDateReceive, PatientName, PatientBirthday, PatientAddress, PatientAge, ObjectName, DepartmentName, TraiTuyen, StartDate, EndDate, Serial, KCBBDCode, KCBBDName, PatientGenderName, PatientBirthyear, ServiceName, Contents, Conclusion, Proposal, Symptoms, DiagnosisCode, EmployeeNameHand, EmployeeNameDoctor, DiagnosisCustom, Note, PostingDate, LabPathologicalName, WorkDateHand, PatientMobile, ChanDoanSoBo_SauPTTT, LoaiPTTT, EmployeeNameDoing, ServiceGroupCode, ServiceMenuID, PrintPaper, EmployeeCodeDoctor, WorkDateDone_BD, DepartmentName_CD |
| `rptKetquaHuyetHoc` | Table1 | 11 | ClinicCode, ClinicName, ClinicAddress, Province, Phone, Mobile, Doctor, WorkingDateLine01, WorkingDateLine02, WorkingDateLine03, KCBBDCode |
| `rptKetquaHuyetHoc` | Table2 | 25 | RowID, PatientCode, ReferenceCode, Conclusion, Proposal, PostingDate, PatientReceiveID, ServiceCategoryCode, STT, Status, EmployeeCode, ObjectCode, PatientName, PatientGenderName, PatientBirthday, PatientBirthyear, PatientAge, PatientAddress, PatientMobile, PatientEmail, MedicalHistory, Allergy, ServiceCategoryName, EmployeeName, ObjectName |
| `rptKetquaHuyetHoc` | Table3 | 14 | ServiceCode, UnitValues, ValuesEntry, ValuedFemale, ValuedMale, ValuedNormal, MinValuedFemale, MaxValuedFemale, MinValuedMale, MaxValuedMale, Normal, NormalID, LaboratoryName, ServiceName |
| `rptKetquaMRI` | Table1 | 11 | ClinicCode, ClinicName, ClinicAddress, Province, Phone, Mobile, Doctor, WorkingDateLine01, WorkingDateLine02, WorkingDateLine03, KCBBDCode |
| `rptKetquaMRI` | Table2 | 22 | ReceiptID, DepartmentCode, ServiceCode, ServicePrice, DisparityPrice, Status, Paid, PatientCode, ObjectCode, WorkDate, PatientName, PatientAddress, PatientAge, ObjectName, DepartmentName, PatientGenderName, PatientBirthyear, ServiceName, Contents, Conclusion, Proposal, EmployeeName |
| `rptKetquaMatDoXuong` | Table1 | 16 | ClinicCode, ClinicName, ClinicAddress, Province, Phone, Mobile, Doctor, WorkingDateLine01, WorkingDateLine02, WorkingDateLine03, KCBBDCode, PK247Code, UserName_BV, PassWord_BV, UserName_TC, PassWord_TC |
| `rptKetquaMatDoXuong` | Table2 | 35 | ReceiptID, DepartmentCode, ServiceCode, ServicePrice, DisparityPrice, Status, Paid, PatientCode, ObjectCode, WorkDateReceive, PatientName, PatientAddress, PatientAge, ObjectName, DepartmentName, TraiTuyen, StartDate, EndDate, Serial, KCBBDCode, KCBBDName, PatientGenderName, PatientBirthyear, ServiceName, Contents, Conclusion, Proposal, Symptoms, DiagnosisCode, EmployeeNameHand, EmployeeNameDoctor, DiagnosisCustom, Note, PostingDate, WorkDateHand |
| `rptKetquaNoisoi` | Table2 | 47 | ReceiptID, DepartmentCode, ServiceCode, ServicePrice, DisparityPrice, Status, Paid, PatientCode, ObjectCode, WorkDateReceive, PatientName, PatientBirthday, PatientAddress, PatientAge, ObjectName, DepartmentName, TraiTuyen, StartDate, EndDate, Serial, KCBBDCode, KCBBDName, PatientGenderName, PatientBirthyear, ServiceName, Contents, Conclusion, Proposal, Symptoms, DiagnosisCode, EmployeeNameHand, EmployeeNameDoctor, DiagnosisCustom, Note, PostingDate, LabPathologicalName, WorkDateHand, PatientMobile, ChanDoanSoBo_SauPTTT, LoaiPTTT, EmployeeNameDoing, ServiceGroupCode, ServiceMenuID, PrintPaper, EmployeeCodeDoctor, WorkDateDone_BD, DepartmentName_CD |
| `rptKetquaSieuam` | Table2 | 40 | ReceiptID, DepartmentCode, ServiceCode, ServicePrice, DisparityPrice, Status, Paid, PatientCode, ObjectCode, WorkDateReceive, PatientName, PatientBirthday, PatientAddress, PatientAge, ObjectName, DepartmentName, PatientGenderName, PatientBirthyear, ServiceName, Contents, Conclusion, Proposal, Symptoms, DiagnosisCode, EmployeeNameHand, EmployeeNameDoctor, DiagnosisCustom, Note, PostingDate, LabPathologicalName, WorkDateHand, PatientMobile, ChanDoanSoBo_SauPTTT, LoaiPTTT, EmployeeNameDoing, ServiceGroupCode, ServiceMenuID, EmployeeCodeDoctor, WorkDateDone_BD, DepartmentName_CD |
| `rptKetquaSinhHoa` | Table1 | 11 | ClinicCode, ClinicName, ClinicAddress, Province, Phone, Mobile, Doctor, WorkingDateLine01, WorkingDateLine02, WorkingDateLine03, KCBBDCode |
| `rptKetquaSinhHoa` | Table2 | 24 | PatientCode, ReferenceCode, Conclusion, Proposal, PostingDate, PatientReceiveID, ServiceCategoryCode, STT, Status, EmployeeCode, ObjectCode, PatientName, PatientGenderName, PatientBirthday, PatientBirthyear, PatientAge, PatientAddress, PatientMobile, PatientEmail, MedicalHistory, Allergy, ServiceCategoryName, EmployeeName, ObjectName |
| `rptKetquaSinhHoa` | Table3 | 12 | ServiceCode, UnitValues, ValuesEntry, ValuedFemale, ValuedMale, MinValuedFemale, MaxValuedFemale, MinValuedMale, MaxValuedMale, Normal, LaboratoryName, ServiceName |
| `rptKetquaTruyenDich` | Table1 | 16 | ClinicCode, ClinicName, ClinicAddress, Province, Phone, Mobile, Doctor, WorkingDateLine01, WorkingDateLine02, WorkingDateLine03, KCBBDCode, PK247Code, UserName_BV, PassWord_BV, UserName_TC, PassWord_TC |
| `rptKetquaTruyenDich` | Table2 | 34 | ReceiptID, DepartmentCode, ServiceCode, ServicePrice, DisparityPrice, Status, Paid, PatientCode, ObjectCode, WorkDateReceive, PatientName, PatientAddress, PatientAge, ObjectName, DepartmentName, TraiTuyen, StartDate, EndDate, Serial, KCBBDCode, KCBBDName, PatientGenderName, PatientBirthyear, ServiceName, Contents, Conclusion, Proposal, Symptoms, DiagnosisCode, EmployeeNameHand, DiagnosisCustom, Note, PostingDate, WorkDateHand |
| `rptKetquaVLTL_PhieuXacNhanThucHien_CT` | Table1 | 19 | PatientCode, PatientName, PatientAddress, PatientAge, ObjectName, Serial, PatientGenderName, PatientBirthyear, DiagnosisCustom, ICD10_Custom, ICD10Name_Custom, Pulse, Temperature, BloodPressure, BloodPressure1, Weight, Hight, Breath, BMI |
| `rptKetquaVLTL_PhieuXacNhanThucHien_CT_QD3730` | Table1 | 19 | MedicalRecordCode, PatientReceiveID, DepartmentName, PatientCode, PatientName, PatientAge, PatientBirthyear, PatientGenderName, PatientAddress, ObjectName, EmployeeName, EmployeeNameDoctor, DiagnosisCustom, PatientReceiveClinic, Serial_BHYT, ICD10, Symptoms, SoVaoVien, SoLuuTru |
| `rptKetquaVLTL_PhieuXacNhanThucHien_CT_QD3730` | CT_KYTHUAT | 5 | NGAY, DIENBIENBENH, TENDV, KTV, BS_CD |
| `rptKetquaVatLyTriLieu` | Table1 | 35 | ReceiptID, DepartmentCode, ServiceCode, ServicePrice, DisparityPrice, Status, Paid, PatientCode, ObjectCode, WorkDateReceive, PatientName, PatientAddress, PatientAge, ObjectName, DepartmentName, TraiTuyen, StartDate, EndDate, Serial, KCBBDCode, KCBBDName, PatientGenderName, PatientBirthyear, ServiceName, Contents, Conclusion, Proposal, Symptoms, DiagnosisCode, EmployeeNameHand, EmployeeNameDoctor, DiagnosisCustom, Note, PostingDate, WorkDateHand |
| `rptKetquaVatLyTriLieu` | Table2 | 14 | RowID, RowID_RadiologyEntry, TenVungViTri, TenVungBen, CuongDo, DonViDo, ItemName, Note, STT, TLCoThe, KhoiLuong_Keo, ThoiGian_Keo, KhoiLuong_Nghi, ThoiGian_Nghi |
| `rptKetquaVisinh` | Table1 | 11 | ClinicCode, ClinicName, ClinicAddress, Province, Phone, Mobile, Doctor, WorkingDateLine01, WorkingDateLine02, WorkingDateLine03, KCBBDCode |
| `rptKetquaVisinh` | Table2 | 24 | PatientCode, ReferenceCode, Conclusion, Proposal, PostingDate, PatientReceiveID, ServiceCategoryCode, STT, Status, EmployeeCode, ObjectCode, PatientName, PatientGenderName, PatientBirthday, PatientBirthyear, PatientAge, PatientAddress, PatientMobile, PatientEmail, MedicalHistory, Allergy, ServiceCategoryName, EmployeeName, ObjectName |
| `rptKetquaVisinh` | Table3 | 12 | ServiceCode, UnitValues, ValuesEntry, ValuedFemale, ValuedMale, MinValuedFemale, MaxValuedFemale, MinValuedMale, MaxValuedMale, Normal, LaboratoryName, ServiceName |
| `rptKetquaXNKhac` | Table1 | 11 | ClinicCode, ClinicName, ClinicAddress, Province, Phone, Mobile, Doctor, WorkingDateLine01, WorkingDateLine02, WorkingDateLine03, KCBBDCode |
| `rptKetquaXNKhac` | Table2 | 24 | PatientCode, ReferenceCode, Conclusion, Proposal, PostingDate, PatientReceiveID, ServiceCategoryCode, STT, Status, EmployeeCode, ObjectCode, PatientName, PatientGenderName, PatientBirthday, PatientBirthyear, PatientAge, PatientAddress, PatientMobile, PatientEmail, MedicalHistory, Allergy, ServiceCategoryName, EmployeeName, ObjectName |
| `rptKetquaXNKhac` | Table3 | 12 | ServiceCode, UnitValues, ValuesEntry, ValuedFemale, ValuedMale, MinValuedFemale, MaxValuedFemale, MinValuedMale, MaxValuedMale, Normal, LaboratoryName, ServiceName |
| `rptKetquaXQuang` | Table2 | 47 | ReceiptID, DepartmentCode, ServiceCode, ServicePrice, DisparityPrice, Status, Paid, PatientCode, ObjectCode, WorkDateReceive, PatientName, PatientBirthday, PatientAddress, PatientAge, ObjectName, DepartmentName, TraiTuyen, StartDate, EndDate, Serial, KCBBDCode, KCBBDName, PatientGenderName, PatientBirthyear, ServiceName, Contents, Conclusion, Proposal, Symptoms, DiagnosisCode, EmployeeNameHand, EmployeeNameDoctor, DiagnosisCustom, Note, PostingDate, LabPathologicalName, WorkDateHand, PatientMobile, ChanDoanSoBo_SauPTTT, LoaiPTTT, EmployeeNameDoing, ServiceGroupCode, ServiceMenuID, PrintPaper, EmployeeCodeDoctor, WorkDateDone_BD, DepartmentName_CD |
| `rptKetquaYHCT_PhieuTheoDoi_DieuTri_CT` | Table1 | 22 | PatientCode, PatientName, PatientAddress, PatientAge, ObjectName, Serial, PatientGenderName, PatientBirthyear, DiagnosisCustom, ICD10_Custom, ICD10Name_Custom, Pulse, Temperature, BloodPressure, BloodPressure1, Weight, Hight, Breath, BMI, PatientGender, PostingDate_Into, ObjectCode |
| `rptMauBV01` | {http://www.w3.org/2001/XMLSchema}element | 1 | {http://www.w3.org/2001/XMLSchema}complexType |
| `rptMauBV01Confirm` | {http://www.w3.org/2001/XMLSchema}element | 1 | {http://www.w3.org/2001/XMLSchema}complexType |
| `rptMauBV01_DichVu` | {http://www.w3.org/2001/XMLSchema}element | 1 | {http://www.w3.org/2001/XMLSchema}complexType |
| `rptMiendich` | Table1 | 11 | ClinicCode, ClinicName, ClinicAddress, Province, Phone, Mobile, Doctor, WorkingDateLine01, WorkingDateLine02, WorkingDateLine03, KCBBDCode |
| `rptMiendich` | Table2 | 24 | PatientCode, ReferenceCode, Conclusion, Proposal, PostingDate, PatientReceiveID, ServiceCategoryCode, STT, Status, EmployeeCode, ObjectCode, PatientName, PatientGenderName, PatientBirthday, PatientBirthyear, PatientAge, PatientAddress, PatientMobile, PatientEmail, MedicalHistory, Allergy, ServiceCategoryName, EmployeeName, ObjectName |
| `rptMiendich` | Table3 | 12 | ServiceCode, UnitValues, ValuesEntry, ValuedFemale, ValuedMale, MinValuedFemale, MaxValuedFemale, MinValuedMale, MaxValuedMale, Normal, LaboratoryName, ServiceName |
| `rptNuoctieu` | Table1 | 11 | ClinicCode, ClinicName, ClinicAddress, Province, Phone, Mobile, Doctor, WorkingDateLine01, WorkingDateLine02, WorkingDateLine03, KCBBDCode |
| `rptNuoctieu` | Table2 | 24 | PatientCode, ReferenceCode, Conclusion, Proposal, PostingDate, PatientReceiveID, ServiceCategoryCode, STT, Status, EmployeeCode, ObjectCode, PatientName, PatientGenderName, PatientBirthday, PatientBirthyear, PatientAge, PatientAddress, PatientMobile, PatientEmail, MedicalHistory, Allergy, ServiceCategoryName, EmployeeName, ObjectName |
| `rptNuoctieu` | Table3 | 12 | ServiceCode, UnitValues, ValuesEntry, ValuedFemale, ValuedMale, MinValuedFemale, MaxValuedFemale, MinValuedMale, MaxValuedMale, Normal, LaboratoryName, ServiceName |
| `rptPTT_VLTL_ThucHien` | {http://www.w3.org/2001/XMLSchema}element | 1 | {http://www.w3.org/2001/XMLSchema}complexType |
| `rptPhanTichATC` | Table1 | 8 | ItemName, Active, ATCCode, UnitOfMeasureName, Quantity, UnitPriceVAT, Amount, Total |
| `rptPhauThuThuat` | {http://www.w3.org/2001/XMLSchema}element | 1 | {http://www.w3.org/2001/XMLSchema}complexType |
| `rptPhauThuThuatVTTH` | Table1 | 32 | SurgeriesCode, PatientCode, DateOn, TimeOn, DateOut, TimeOut, ICD10On, ICD10Out, PhuongPhap, TinhHinh, TaiBien, Content, Note, ObjectName, ServiceName, PatientName, PatientGenderName, PatientBirthyear, PatientAge, PatientAddress, MedicalHistory, Allergy, DepartmentName, DepartmentName1, EmployeeNameUpd, ListEmployeeSurgical, DiagnosisCustomOn, DiagnosisCustomOut, LoaiPTTT, PatientGenderFeMale, PatientGenderMale, PatientGenderOther |
| `rptPhauThuThuatVTTH` | Table3 | 12 | RowID, PatientCode, Pulse, Temperature, BloodPressure, Weight, CreateDate, EmployeeCode, RefID, ReferenceCode, BloodPressure1, Hight |
| `rptPhauThuThuatVTTH` | Table4 | 24 | RowID, Serial, PatientCode, KCBBDCode, StartDate, EndDate, Hide, EmployeeCode, PatientReceiveID, TraiTuyen, Serial01, Serial02, Serial03, Serial04, Serial05, Serial06, KCBBDName, ReferralPaper, KCBBDCodeFull, Capcuu, Rate, Rate_SYT, Benefit_Code, Benefit_RowID |
| `rptPhieuHenKhamBenh` | {http://www.w3.org/2001/XMLSchema}element | 1 | {http://www.w3.org/2001/XMLSchema}complexType |
| `rptTKeThuocXuatTuTrucTH` | Table1 | 22 | ItemCode, ItemName, TotalQuantity, Bùi_x0020_Mạnh_x0020_Kiên_145, Lê_x0020_Thị_x0020_Ngởi_146, Chế_x0020_Quang_x0020_Phiếm_147, Nguyễn_x0020_Xuân_x0020_Viên_148, Nguyễn_x0020_Đình_x0020_Lục_149, Nguyễn_x0020_Đình_x0020_Lục_150, Dương_x0020_Phúc_x0020_Điểu_151, Trần_x0020_Thanh_x0020_Long_152, Nguyễn_x0020_Văn_x0020_Điểm_153, Trần_x0020_Văn_x0020_Lai_154, Trần_x0020_Thị_x0020_Lũy_155, Võ_x0020_Hồng_x0020_Y_156, Ca_x0020_Văn_x0020_Quang_157, Đinh_x0020_Quốc_x0020_Toàn_158, Trần_x0020_Thị_x0020_Trăm_159, Đoàn_x0020_Thị_x0020_Tâm_160, Nguyễn_x0020_Thị_x0020_Xuân_161, Trần_x0020_Trung_x0020_Trực_162, Nguyễn_x0020_Thiện_x0020_Tứ_163 |
| `rptTag` | {http://www.w3.org/2001/XMLSchema}element | 1 | {http://www.w3.org/2001/XMLSchema}complexType |
| `rptThongKeABC` | Table1 | 13 | ItemName, Active, BietDuoc1, Generic, VEN, UnitOfMeasureName, Quantity, UnitPriceVAT, Amount, Total, TiLe, TiLeTL, ABC |
| `rptThongKeMaTran` | Table1 | 13 | ItemName, Active, BietDuoc1, Generic, VEN, UnitOfMeasureName, Quantity, UnitPriceVAT, Amount, Total, TiLe, TiLeTL, ABC |
| `rptThongKeNABC` | Table1 | 13 | ItemName, Active, BietDuoc1, Generic, VEN, UnitOfMeasureName, Quantity, UnitPriceVAT, Amount, Total, TiLe, TiLeTL, ABC |
| `rptThongKeVEN` | Table1 | 8 | TenSP, TenHC, VEN, DVT, SoLuong, DonGiaVAT, ThanhTien, Tong |
| `rptThuocTuTruc` | {http://www.w3.org/2001/XMLSchema}element | 1 | {http://www.w3.org/2001/XMLSchema}complexType |
| `rptTiemChung` | {http://www.w3.org/2001/XMLSchema}element | 1 | {http://www.w3.org/2001/XMLSchema}complexType |
| `rptToaThuocBanLe` | {http://www.w3.org/2001/XMLSchema}element | 1 | {http://www.w3.org/2001/XMLSchema}complexType |
| `rptToaThuocBanLeVAT` | {http://www.w3.org/2001/XMLSchema}element | 1 | {http://www.w3.org/2001/XMLSchema}complexType |
| `rptToaThuocMuaNgoai` | {http://www.w3.org/2001/XMLSchema}element | 1 | {http://www.w3.org/2001/XMLSchema}complexType |
| `rptToaThuocMuaNgoaiCC` | Table1 | 11 | ClinicCode, ClinicName, ClinicAddress, Province, Phone, Mobile, Doctor, WorkingDateLine01, WorkingDateLine02, WorkingDateLine03, KCBBDCode |
| `rptToaThuocMuaNgoaiCC` | Table2 | 16 | MedicalRecordCode, DiagnosisCode, DiagnosisName, PatientName, PatientAge, PatientBirthyear, PatientGenderName, PatientAddress, ObjectCode, ObjectName, AdvicesName, EmployeeName, TackleName, DepartmentName, ICD10KT, AppointmentDate |
| `rptToaThuocMuaNgoaiCC` | Table3 | 19 | MedicalRecordCode, ItemCode, ItemName, DateOfIssues, Morning, Noon, Afternoon, Evening, Quantity, Instruction, UnitPrice, SalesPrice, RateBHYT, Amount, UnitOfMeasureName, BHYTPrice, Status, RepositoryCode, RepositoryName |
| `rptToathuoc` | {http://www.w3.org/2001/XMLSchema}element | 1 | {http://www.w3.org/2001/XMLSchema}complexType |
| `rptToathuocBV01` | {http://www.w3.org/2001/XMLSchema}element | 1 | {http://www.w3.org/2001/XMLSchema}complexType |
| `rptToathuoc_capphat` | {http://www.w3.org/2001/XMLSchema}element | 1 | {http://www.w3.org/2001/XMLSchema}complexType |
| `rptToathuoc_khongkedon` | {http://www.w3.org/2001/XMLSchema}element | 1 | {http://www.w3.org/2001/XMLSchema}complexType |
| `rptToathuoc_muangoai` | {http://www.w3.org/2001/XMLSchema}element | 1 | {http://www.w3.org/2001/XMLSchema}complexType |
| `rptTongKetADR` | dtTuoi | 4 | STT, Tuoi, SoLuong, TyLe |
| `rptTongKetSST` |  |  | (rỗng) |
| `rptVP_BCThuTamUng` | Table1 | 12 | PatientCode, PatientName, PatientGenderName, PatientBirthyear, ReceiptNumber, NoteBookName, EmployeeName, AmountReal, WorkingDate, AmountRepaidReal, WorkingDateRePaid, EmployeeNameRepaid |
| `rptVP_DM_GiaVienPhiNhom` | {http://www.w3.org/2001/XMLSchema}element | 1 | {http://www.w3.org/2001/XMLSchema}complexType |
| `rptVP_DanhMucGoi` | Table1 | 7 | ServiceName, servicecode, ServiceCategoryName, ServicePackageCode, ServicePackageName, ServicePrice, UnitOfMeasureName |
| `rptVP_Invoice` | Table1 | 24 | ReferenceCode, PatientCode, PatientName, PatientGendername, PatientBirthday, PatientBirthyear, PatientAge, PatientMobile, PatientEmail, PatientAddress, TotalAmount, TotalReal, Exemptions, TotalSurcharge, PostingDate, Invoice_MauSo, Invoice_KyHieu, Invoice_HoTenKH, Invoice_DiaChi, Invoice_MaSoThue, Invoice_DienThoai, Invoice_HTThanhToan, Invoice_VAT, Invoice_DonVi |
| `rptVP_Invoice` | Table2 | 18 | PatientCode, BHYTPay, PatientPay, TotalAmount, TotalReal, PostingDate, ServiceName, ServiceModuleCode, ServicePrice, DisparityPrice, Quantity, Amount, Exemptions, TotalSurcharge, ServiceModuleName, DVT, STT, NoInvoice |
| `rptVP_InvoiceA5` | Table1 | 6 | NameService, PatientPay, PatientName, PatientAddress, PostingDate, PatientCode |
| `rptVP_InvoiceGeneral` | Table1 | 14 | ReferenceCode, PatientCode, PatientName, PatientGendername, PatientBirthday, PatientBirthyear, PatientAge, PatientMobile, PatientEmail, PatientAddress, TotalAmount, TotalReal, Exemptions, TotalSurcharge |
| `rptVP_InvoiceGeneral` | Table2 | 14 | PatientCode, BHYTPay, PatientPay, TotalAmount, TotalReal, PostingDate, ServiceModuleCode, DisparityPrice, Amount, Exemptions, TotalSurcharge, ServiceModuleName, STT, EmployeeName |
| `rptVP_TK_SoCaChiDinh_TheoBacSy` | Table1 | 22 | PatientCode, WorkDate, ServicePrice, DisparityPrice, ServiceName, ServiceCategoryName, ServiceGroupName, DepartmentName, DepartmentNameOrder, ObjectName, BanksAccountCode, PatientName, PatientAddress, PatientAge, PatientBirthyear, PatientGenderName, DateIn, DateOut, EmployeeNameOrder, Quantity, Amount, Amount_DisparityPrice |
| `rptVP_TK_SoCaThucHien_TheoBacSy` | Table1 | 17 | PatientCode, PatientName, PatientGenderName, PatientBirthyear, ServiceName, ServiceCategoryName, ServicePrice, DisparityPrice, WorkDate, EmployeeNameDoctor, ServiceGroupName, DepartmentName, ObjectName, BanksAccountCode, PatientAge, Quantity, Amount |
| `rptVP_ThuTamUng` | {http://www.w3.org/2001/XMLSchema}element | 1 | {http://www.w3.org/2001/XMLSchema}complexType |
| `rptVienPhi_PhieuThuTien_GTGT` | {http://www.w3.org/2001/XMLSchema}element | 1 | {http://www.w3.org/2001/XMLSchema}complexType |
| `rptVienPhi_ThuTien` | Table2 | 33 | BanksAccountCode, ReferenceCode, PatientCode, BHYTPay, PatientPay, PatientName, PatientGendername, PatientBirthday, PatientBirthyear, PatientAge, PatientMobile, PatientEmail, CodeArise, MedicalHistory, Allergy, Serial, KCBBDName, StartDate, EndDate, TraiTuyen, PatientAddress, TotalAmount, TotalReal, Exemptions, TotalSurcharge, SerialNumber, PatientReceiveClinic, EmployeeName, CashierName, RateBHYT, Postingdate, TotalAmount_TamUng, TotalPromotions |
| `rptVienPhi_ThuTien` | Table3 | 30 | PatientCode, TotalAmount, TotalReal, PostingDate, ServiceName, ServiceModuleCode, ServicePrice, DisparityPrice, ServicePrice_Disparity, Quantity, Amount, Exemptions, TotalSurcharge, ServiceModuleName, DVT, STT, ObjectName, STTKham, ServicePriceSalesOff, TotalBHYTPay, TotalPatientPay, GroupName, BN_DongChiTra, ThuPhi, PThu_ThuPhi, TongTien, TongMien, GroupPrint, ServicePrice_BHYT, EmployeeNameOrder |
| `rptVienPhi_ThuTien` | Table5 | 5 | DepartmentName, Floor_, Serial, STT, WorkDate |
| `rptVienPhi_Thuoc` |  |  | (không đọc được: ParseError) |
| `rptViewHSBA_HSNgoaiTru_KB` | Table1 | 71 | RowID, PatientReceiveID, PatientCode, DepartmentCode, ShiftWork, EmployeeCode, MedicalRecordCode, ObjectCode, FullNameFamily, MobileFamily, DateIn, DiagnosisIntroduce, Reason, Pathological_Process, Anamnesis_Personal, Anamnesis_Family, KB_Totality, KB_Parts, KB_Summary_CLS, Drug_Process, KQ_Process_BenhLi_LamSang, KQ_Summary_CLS_CDoan, KQ_PhuongPhapDieuTri, KQ_HuongDieuTriTiepTheo, DateOut, HourOut, Employee_SendFile, Employee_ReceiveFile, isYTe, isTuDen, CompanyInfo, HourIn, MinuteIn, PatientName, PatientAddress, PatientBirthday, PatientAge, PatientGender, CareerName, WardName, DepartmentName, EmployeeNurseName, EmployeeDoctorName, EThnicName, EThnicID, BHYT_EndDate, Serial01, Serial02, Serial03, Serial04, Serial05, Serial06, TTRaVien, KQDieuTri, DiagnosisCustom, ICD10_Custom, ICD10Name_Custom, DistrictCode, ProvincialCode, NationalityCode, NationalityName, No_HSBA, ICD10_KT, ICD10Name_KT, Pulse, Temperature, BloodPressure, BloodPressure1, Weight, Hight, Breath |
| `rptXNHenTraKQ` | {http://www.w3.org/2001/XMLSchema}element | 1 | {http://www.w3.org/2001/XMLSchema}complexType |
| `rptXQuang` | Table1 | 11 | ClinicCode, ClinicName, ClinicAddress, Province, Phone, Mobile, Doctor, WorkingDateLine01, WorkingDateLine02, WorkingDateLine03, KCBBDCode |
| `rptXuatKho` | Table1 | 9 | ExpWarehousingCode, ExportDate, RepositoryNameOut, RepositoryNameIn, Note, EmployeeName, AmountTotal, EmployeeNameReceive, NumberOrder |
| `rptXuatKho` | Table2 | 14 | ExpWarehousingCode, ItemCode, ItemName, AmountImport, DateEnd, SalesPrice, UnitPrice, Shipment, BHYTPrice, WorkDate, AmountRealExport, UnitOfMeasureName, TotalAmount, ItemCode_PK |
| `rpt_KB_BangKeToaThuocBacSi` | {http://www.w3.org/2001/XMLSchema}element | 1 | {http://www.w3.org/2001/XMLSchema}complexType |
| `rpt_KB_BangKeToaThuocBacSiGroupDoctor` | {http://www.w3.org/2001/XMLSchema}element | 1 | {http://www.w3.org/2001/XMLSchema}complexType |
| `rpt_NhapXuatTonCT` | Table1 | 51 | ItemCode, ItemName, UnitOfMeasureName, ItemCategoryName, TotalQtyBegin, TotalAmountBegin, QtyImport, AmountImport, QtyImpTransfer, AmountImportTransfer, QtyExport, AmountExport, QtyRepaid, AmountRepaid, QtyRepaidVen, AmountRepaidVen, QtyTransfer, AmountTransfer, TotalQuantity, TotalAmount, TotalQuantityEnd, TotalAmountEnd, TotalQuantityImport, TotalAmountImport, TotalQuantityExport, TotalAmountExport, TotalQuantity_HPKP, TotalAmount_HPKP, GroupName, SafelyQuantity, DateEnd, UnitPrice, Shipment, QtyOfMeasure, Packed, Note, ItemCode_PK, UnitPriceNoVAT, SalesPrice, Active, ItemContent, TotalAmountImport1, DoanhThu, LoiNhuan, TongXuat, AmountTongXuat, XuatBanBN, AmountXuatBanBN, XuatTuTruc, AmountXuatTuTruc, TongNhan |
| `rpt_NhapXuatTonCT_XuatCacKho` | {http://www.w3.org/2001/XMLSchema}element | 1 | {http://www.w3.org/2001/XMLSchema}complexType |
| `rpt_NhapXuatTonTH` | {http://www.w3.org/2001/XMLSchema}element | 1 | {http://www.w3.org/2001/XMLSchema}complexType |
| `rpt_Thuoc_BCLaiSuat` | {http://www.w3.org/2001/XMLSchema}element | 1 | {http://www.w3.org/2001/XMLSchema}complexType |
| `rpt_Thuoc_BCLaiSuatNhaThuoc` | {http://www.w3.org/2001/XMLSchema}element | 1 | {http://www.w3.org/2001/XMLSchema}complexType |
| `rpt_VP_TKeDoanhThuCT` | {http://www.w3.org/2001/XMLSchema}element | 1 | {http://www.w3.org/2001/XMLSchema}complexType |
| `rpt_VP_TKeDoanhThuTH` | {http://www.w3.org/2001/XMLSchema}element | 1 | {http://www.w3.org/2001/XMLSchema}complexType |
| `rpt_VP_ThongKeDoanhThuNgay` | Table1 | 23 | PostingDate, KCB, CDHA, XN, PTTT, NHA, TC, GIUONG, VC, AmountKCB, AmountCDHA, AmountXN, AmountThuoc, AmountPTTT, AmountNha, AmountTC, AmountTotal, AmountVC, AmountGIUONG, KHAC, AmountKHAC, AmountDisparity, AmountSalesOff |
| `rpt_VP_ThongKeDoanhThuNgayDetail` | Table1 | 23 | PostingDate, AmountKCB, AmountCDHA, AmountXN, AmountThuoc, AmountPTTT, AmountNha, AmountTC, AmountGIUONG, AmountVC, AmountKHAC, AmountTDCN, AmountMAU, AmountKTC, AmountDisparity, AmountTotal, AmountSalesOff, BHYTPay, SYTTPay, PatientPay, AmountRetail, TotalReal, AmountTamUng |
| `rpt_XN_General` | {http://www.w3.org/2001/XMLSchema}element | 1 | {http://www.w3.org/2001/XMLSchema}complexType |
| `rpt_cls_sobaocao_cdha` | {http://www.w3.org/2001/XMLSchema}element | 1 | {http://www.w3.org/2001/XMLSchema}complexType |
| `rpt_cls_soxetcdha` | {http://www.w3.org/2001/XMLSchema}element | 1 | {http://www.w3.org/2001/XMLSchema}complexType |
| `rpt_kb_capgiaynghihuongbhxh` | {http://www.w3.org/2001/XMLSchema}element | 1 | {http://www.w3.org/2001/XMLSchema}complexType |
| `rpt_pttt_sobaocao_tt` | {http://www.w3.org/2001/XMLSchema}element | 1 | {http://www.w3.org/2001/XMLSchema}complexType |
| `rpt_xn_danhsach_bn_guimau` | {http://www.w3.org/2001/XMLSchema}element | 1 | {http://www.w3.org/2001/XMLSchema}complexType |
| `rpt_xn_soxetnghiem` | {http://www.w3.org/2001/XMLSchema}element | 1 | {http://www.w3.org/2001/XMLSchema}complexType |
| `rptyhct_phieuthuchien_dvkt_mau` | Table1 | 122 | RowID, PatientReceiveID, PatientCode, DepartmentCode, EmployeeCode, MedicalRecordCode, ObjectCode, FullNameFamily, MobileFamily, DateIn, DiagnosisIntroduce, Reason, Pathological_Process, Anamnesis_Personal, Anamnesis_Family, KB_Totality, KB_Parts, KB_Summary_CLS, KQ_ChanDoanPhanBiet, YHCT_VongChan, YHCT_VanChan, YHCT_VanChan_1, YHCT_XucChan, YHCT_MachTayTrai, YHCT_MachTayPhai, YHCT_TomTatTuChan, YHCT_CD_BenhDanh, YHCT_CD_BatCuong, YHCT_CD_TangPhu, YHCT_CD_KinhLac, YHCT_CD_NguyenNhan, YHCT_IsDieuTriYHCT, YHCT_PhapDieuTri, YHCT_PhuongThuoc, YHCT_PhuongHuyet, YHCT_IsDieuTriYHHD, YHCT_CheDoDinhDuongTaiNha, YHCT_CheDoHoLyTaiNha, YHCT_TienLuong, KQ_MaICD10_YHCT, KQ_TenICD10_YHCT, KQ_Process_BenhLi_LamSang, KQ_Summary_CLS_CDoan, KQ_PhuongPhapDieuTri, KQ_HuongDieuTriTiepTheo, DateOut, HourOut, MinuteOut, Employee_SendFile, Employee_ReceiveFile, isYTe, isTuDen, VV_MaICD10, VV_TenICD10, VV_MaICD10_YHCT, VV_TenICD10_YHCT, HourIn, MinuteIn, PatientName, PatientAddress, PatientBirthday, PatientAge, PatientGender, CareerName, WardName, DepartmentName, EmployeeNurseName, EmployeeDoctorName, EThnicName, EThnicID, DT_01, DT_02, BHYT_EndDate, BHYT_StartDate, Serial, TTRaVien, TTRaVien_Ma, KQ_DieuTri_Name, KQ_DieuTri, DiagnosisCustom, ICD10_Custom, ICD10Name_Custom, DistrictName, Tinh_01, Tinh_02, ProvincialName, NationalityName, No_HSBA, KhoaKhamBenh, KBHYT, isKhac, YHCT_BienChungLuanTri, YHCT_CD_DinhViBenh, isYHCT_BienChung, isYHCT_TaiBien, isYHCT_ThuThuat, isYHHD_BienChung, isYHHD_TaiBien, isYHHD_ThuThuat, HH_VaoKhoa, Mi_VaoKhoa, Date_VaoKhoa, CV_TuyenTren, CV_TuyenDuoi, CV_ChuyenKhoa, SoVaoVien, SoLuuTru, MaYT, CareerCode_BHYT, CareerName_BHYT, WardCode_BHYT, DistrictCode_BHYT, MaNuoc_BHYT, MaQT_01, MaQT_02, MaQT_03, PostingDate, EmployeeNameDoctor_KL, EmployeeNameDoctor_TruongKhoa, EmployeeNameDoctor_GD, CMND, MAKP_BH |
| `rptyhct_phieuthuchien_dvkt_mau` | Table2 | 4 | ServiceCode, ServiceName, ServiceGroupCode, ServiceModuleCode |
| `rptyhct_tuongtrinhpttt_dvkt` | Table1 | 22 | PatientCode, PatientName, PatientAddress, PatientAge, ObjectName, Serial, PatientGenderName, PatientBirthyear, DiagnosisCustom, ICD10_Custom, ICD10Name_Custom, Pulse, Temperature, BloodPressure, BloodPressure1, Weight, Hight, Breath, BMI, PatientGender, PostingDate_Into, ObjectCode |
| `rptyhct_tuongtrinhpttt_dvkt` | Table2 | 46 | ReceiptID, DepartmentCode, ServiceCode, ServicePrice, DisparityPrice, Status, Paid, PatientCode, ObjectCode, WorkDateReceive, PatientName, PatientBirthday, PatientAddress, PatientAge, ObjectName, DepartmentName, TraiTuyen, StartDate, EndDate, Serial, KCBBDCode, KCBBDName, PatientGenderName, PatientBirthyear, ServiceName, Contents, Conclusion, Proposal, Symptoms, DiagnosisCode, EmployeeNameHand, EmployeeNameDoctor, DiagnosisCustom, Note, PostingDate, LabPathologicalName, WorkDateHand, PatientMobile, ChanDoanSoBo_SauPTTT, LoaiPTTT, EmployeeNameDoing, ServiceGroupCode, ServiceMenuID, EmployeeCodeDoctor, WorkDateDone_BD, DepartmentName_CD |
| `titleInfo` | title1 | 0 |  |
| `titleInfo` | title2 | 0 |  |
| `titleInfo` | title3 | 0 |  |
| `titleInfo` | title4 | 0 |  |
| `titleInfo` | title5 | 0 |  |
| `titleInfo` | title6 | 0 |  |
| `viewKB_ListMedical` | {http://www.w3.org/2001/XMLSchema}element | 1 | {http://www.w3.org/2001/XMLSchema}complexType |
| `viewKB_ListServiceLaboratory` | {http://www.w3.org/2001/XMLSchema}element | 1 | {http://www.w3.org/2001/XMLSchema}complexType |
| `viewKB_ListServiceSurgeriesEntry` | {http://www.w3.org/2001/XMLSchema}element | 1 | {http://www.w3.org/2001/XMLSchema}complexType |
| `viewVP_InvoiceForDate` | {http://www.w3.org/2001/XMLSchema}element | 1 | {http://www.w3.org/2001/XMLSchema}complexType |
| `view_BacSiChiDinh` | {http://www.w3.org/2001/XMLSchema}element | 1 | {http://www.w3.org/2001/XMLSchema}complexType |
| `view_KB_ListPatientReceiveDetail` | {http://www.w3.org/2001/XMLSchema}element | 1 | {http://www.w3.org/2001/XMLSchema}complexType |
| `xmlDuoc_BCThuocKhangSinh` | Table1 | 7 | PatientName, PatientAddress, ItemName, ItemContent, ActiveName, Quantity, EmployeeNameDoctor |
| `xmlTH_BangKeNhapThuoc` | {http://www.w3.org/2001/XMLSchema}element | 1 | {http://www.w3.org/2001/XMLSchema}complexType |
| `xmlTiemChungDuyetCap` | {http://www.w3.org/2001/XMLSchema}element | 1 | {http://www.w3.org/2001/XMLSchema}complexType |
| `xmlVviewTH_BangKeXuatBanThuoc` | {http://www.w3.org/2001/XMLSchema}element | 1 | {http://www.w3.org/2001/XMLSchema}complexType |