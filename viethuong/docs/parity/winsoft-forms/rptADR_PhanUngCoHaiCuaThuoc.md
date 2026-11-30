# `rptADR_PhanUngCoHaiCuaThuoc` — (không tiêu đề)

- **Tiêu đề gốc trong mã:** —
- **File nguồn:** `e.Medical/winHIS.Reports/rptADR_PhanUngCoHaiCuaThuoc.cs` (loại `XtraReport`)
- **Kích thước form:** —
- **Mở từ menu:** — (mở từ form khác)
- **Phân hệ kế hoạch:** Dược, kho, nhà thuốc · Luồng A · Mục 5.7 · GĐ A3
- **Mở các form:** —
- **Stored procedure (qua BLL/DAL):** —

## Nhãn, nút, tab, nhóm (bố cục)

| Điều khiển | Loại | Chữ hiển thị | Nằm trong | Vị trí (x,y) | Kích thước |
|---|---|---|---|---|---|
| xrTableCell12 | XRTableCell | xrTableCell12 |  |  |  |
| xrLabel1 | XRLabel | BÁO CÁO PHẢN ỨNG CÓ HẠI CỦA THUỐC |  |  |  |
| xrLabel2 | XRLabel | THÔNG TIN VỀ NGƯỜI BÁO CÁO, BỆNH NHÂN VÀ ĐƠN VỊ BÁO CÁO SẼ ĐƯỢC BẢO MẬT |  |  |  |
| xrLabel42 | XRLabel | Xin anh/chị hãy báo cáo kể cả khi không chắc chắn về sản phẩm đã gây ra phản ứng và/hoặc không có đầy đủ các thông tin |  |  |  |
| xrLabel4 | XRLabel |  Nơi báo cáo:  |  |  |  |
| lblTenDonVi | XRLabel | Bệnh viện |  |  |  |
| xrLabel5 | XRLabel | Mã số báo cáo của đơn vị |  |  |  |
| lblMaSoBaoCaoCuaDonVi | XRLabel | 01 |  |  |  |
| xrLabel6 | XRLabel |  Mã số báo cáo (do trung tâm quốc gia quản lý): |  |  |  |
| lblMaSoBaoCao | XRLabel | 23 |  |  |  |
| xrTableCell11 | XRTableCell | Bắt đầu |  |  |  |
| xrTableCell33 | XRTableCell | Kết thúc |  |  |  |
| xrTableCell9 | XRTableCell | Ngày điều trị (Ngày/tháng/năm) |  |  |  |
| xrTableCell30 | XRTableCell | ` |  |  |  |
| xrLabel34 | XRLabel | 12. Kết quả sau khi xử trí phản ứng: |  |  |  |
| check_KQ_HoiPhucKoDiChung | XRCheckBox | Hồi phục không có di chứng |  |  |  |
| check_KQ_DangHoiPhuc | XRCheckBox | Đang hồi phục |  |  |  |
| check_KQ_ChuaHoiPhuc | XRCheckBox | Chưa hồi phục |  |  |  |
| check_KQ_TuVongADR | XRCheckBox | Tử vong do ADR |  |  |  |
| check_KQ_HoiPhucCoDiChung | XRCheckBox | Hồi phục có di chứng |  |  |  |
| check_KQ_TuVongKLQ | XRCheckBox | Tử vong không liên quan đến thuốc |  |  |  |
| check_KQ_KhongRo | XRCheckBox | Không rõ |  |  |  |
| check_MD_TuVong | XRCheckBox | Tử vong |  |  |  |
| xrLabel33 | XRLabel | 11. Mức độ nghiêm trọng của phản ứng: |  |  |  |
| check_MD_DeDoaTinhMang | XRCheckBox | Đe dọa tính mạng |  |  |  |
| check_MD_TanTat | XRCheckBox | Tàn tật vĩnh viễn/nặng nề |  |  |  |
| check_MD_NhapVien | XRCheckBox | Nhập viện/Kéo dài thời gian nhập viện |  |  |  |
| check_MD_DiTat | XRCheckBox | Dị tật thai nhi |  |  |  |
| check_MD_KhongNghiemTrong | XRCheckBox | Không nghiêm trọng |  |  |  |
| xrTableCell27 | XRTableCell | xrTableCell27 |  |  |  |
| lblMoTa | XRLabel | ABBBBBBBBBBBBBBBB |  |  |  |
| xrLabel24 | XRLabel | 7. Mô tả biểu hiện ADR: |  |  |  |
| xrLabel26 | XRLabel | 8. Các xét nghiệm liên quan đến phản ứng:  |  |  |  |
| lblXetNghiemLienQuan | XRLabel | 123214312412444444444444444444 |  |  |  |
| xrLabel28 | XRLabel | 9. Tiền sử (dị ứng, thai nghén, nghiện thuốc lá, nghiện rượu, bệnh gan, bệnh thận, ...) |  |  |  |
| lblTienXu | XRLabel | 21312312eádá đá ád á đá á dá d |  |  |  |
| xrLabel31 | XRLabel | 10. Cách xử trí: |  |  |  |
| lblCachXuTri | XRLabel | 21312312eádá đá ád á đá á dá d |  |  |  |
| xrLabel20 | XRLabel | 5. Ngày xuất hiện phản ứng: |  |  |  |
| lblNgayXuatHien | XRLabel | 21/11/1995 |  |  |  |
| xrLabel22 | XRLabel | 6. Phản ứng xuất hiện sau bao lâu (tính từ lần dùng cuối cùng của thuốc |  |  |  |
| xrLabel7 | XRLabel | nghi ngờ): |  |  |  |
| lblPhanUngSau | XRLabel | ..... |  |  |  |
| lblNgaySinh | XRLabel | 21/11/1995 |  |  |  |
| xrLabel13 | XRLabel | 2. Ngày sinh:  |  |  |  |
| lblHoTen | XRLabel | Nguyễn Đình Minh Tuấn |  |  |  |
| xrLabel11 | XRLabel | 1. Họ và tên:  |  |  |  |
| xrLabel15 | XRLabel | 3. Giới tính:  |  |  |  |
| xrLabel17 | XRLabel | 4. Cân nặng:  |  |  |  |
| lblGioiTinh | XRLabel | Nam |  |  |  |
| lblCanNang | XRLabel | 60kg |  |  |  |
| xrLabel35 | XRLabel | C. THÔNG TIN VỀ THUỐC NGHI NGỜ GÂY ADR: |  |  |  |
| xrTableCell1 | XRTableCell | STT |  |  |  |
| xrTableCell2 | XRTableCell | 13. Thuốc(tên gốc và tên thương mại) |  |  |  |
| xrTableCell3 | XRTableCell | Dạng bào chế, hàm lượng |  |  |  |
| xrTableCell4 | XRTableCell | Nhà sản xuất |  |  |  |
| xrTableCell5 | XRTableCell | Số lô |  |  |  |
| xrTableCell6 | XRTableCell | Liều dùng một lần |  |  |  |
| xrTableCell8 | XRTableCell | Số lần dùng trong ngày/ tuần/ tháng |  |  |  |
| xrTableCell31 | XRTableCell | Đường dùng |  |  |  |
| xrLabel19 | XRLabel | B. THÔNG TIN VỀ PHẢN ỨNG CÓ HẠI (ADR): |  |  |  |
| xrLabel10 | XRLabel | A. THÔNG TIN NGƯỜI BỆNH:  |  |  |  |
| xrTableCell10 | XRTableCell | Lý do dùng thuốc |  |  |  |
| xrTableCell170 | XRTableCell | STT\r\n(Tương ứng 13.) |  |  |  |
| xrTableCell139 | XRTableCell |   1. Gửi xác nhận tới đơn vị báo cáo |  |  |  |
| xrTableCell140 | XRTableCell | xrTableCell140 |  |  |  |
| xrTableCell157 | XRTableCell |   3. Phản ứng đã có trong y văn/ SPC/ CSDL\r\n |  |  |  |
| xrCheckBox49 | XRCheckBox | Thuốc cũ |  |  |  |
| xrCheckBox50 | XRCheckBox | Không nghiêm trọng |  |  |  |
| xrCheckBox48 | XRCheckBox | Nghiêm trọng |  |  |  |
| xrCheckBox47 | XRCheckBox | Thuốc mới |  |  |  |
| xrLabel65 | XRLabel | 2. Phân loại phản ứng |  |  |  |
| xrTableCell146 | XRTableCell | xrTableCell146 |  |  |  |
| xrLabel67 | XRLabel | 5. Nhập dữ liệu vào phần mềm Vigiflow |  |  |  |
| xrLabel66 | XRLabel | 4. Nhập dữ liệu vào hệ cơ sở dữ liệu quốc gia  |  |  |  |
| xrCheckBox57 | XRCheckBox | Liên quan tới lạm dụng/ phụ thuộc thuốc |  |  |  |
| xrCheckBox56 | XRCheckBox | Gây dị tật/ tàn tật  |  |  |  |
| xrCheckBox55 | XRCheckBox | Nhập viện/ kéo dài thời gian nằm viện |  |  |  |
| xrCheckBox54 | XRCheckBox | Đe dọa tính mạng/ gây tử vong  |  |  |  |
| xrLabel68 | XRLabel | 6. Mức độ nghiêm trọng của phản ứng |  |  |  |
| xrLabel69 | XRLabel | 7. Gửi báo cáo tới hội đồng thẩm định |  |  |  |
| xrTableCell143 | XRTableCell |      Ngày gửi\r\n.….../.…../.......... |  |  |  |
| xrTableCell144 | XRTableCell | 8. Gửi báo cáo cho UMC |  |  |  |
| xrTableCell153 | XRTableCell |      Ngày gửi\r\n.….../.…../.......... |  |  |  |
| xrLabel73 | XRLabel | ....................................................... |  |  |  |
| xrLabel71 | XRLabel | ....................................................... |  |  |  |
| xrLabel72 | XRLabel | ....................................................... |  |  |  |
| xrCheckBox66 | XRCheckBox | Khác : |  |  |  |
| xrCheckBox63 | XRCheckBox | Không chắc chắn |  |  |  |
| xrCheckBox64 | XRCheckBox | Chưa phân loại |  |  |  |
| xrCheckBox65 | XRCheckBox | Không thể phân loại |  |  |  |
| xrCheckBox62 | XRCheckBox | Có thể |  |  |  |
| xrCheckBox60 | XRCheckBox | Chắc chắn  |  |  |  |
| xrCheckBox61 | XRCheckBox | Có khả năng  |  |  |  |
| xrLabel70 | XRLabel | 9. Kết quả thẩm định |  |  |  |
| xrTableCell148 | XRTableCell | xrTableCell148 |  |  |  |
| xrLabel75 | XRLabel | .......................................................................... |  |  |  |
| xrLabel74 | XRLabel | 10. Người quản lý báo cáo |  |  |  |
| xrTableCell149 | XRTableCell | 11. Ngày:  .….../.…../.......... |  |  |  |
| xrTableCell150 | XRTableCell |   12. Chữ ký :  |  |  |  |
| xrLabel58 | XRLabel | • Bác sĩ\r\n• Dược sĩ\r\n• Nha sĩ\r\n• Y tá/ điều dưỡng/nữ hộ sinh\r\n• Các nhà cung cấp dịch vụ chăm sóc sức khỏe khác.\r\n |  |  |  |
| xrLabel57 | XRLabel | Người báo cáo có thể là: |  |  |  |
| xrLabel53 | XRLabel | • Thuốc và các chế phẩm sinh học\r\n• Vắc xin\r\n• Các thuốc cổ truyền hoặc thuốc có nguồn gốc dược liệu\r\n• Thực phẩm chức năng.\r\n |  |  |  |
| xrLabel52 | XRLabel | Mẫu báo cáo này được áp dụng cho các phản ứng gây ra bởi: |  |  |  |
| xrLabel44 | XRLabel | Xin hãy báo cáo tất cả các phản ứng có hại mà anh/chị nghi ngờ, đặc biệt khi: |  |  |  |
| xrLabel3 | XRLabel | Email: |  |  |  |
| xrLabel61 | XRLabel | http://canhgiacduoc.org.vn |  |  |  |
| xrLabel62 | XRLabel | di.pvcenter@vnn.vn |  |  |  |
| xrLabel59 | XRLabel | di.pvcenter@vnn.vn |  |  |  |
| xrLabel56 | XRLabel | http://canhgiacduoc.org.vn |  |  |  |
| xrLabel55 | XRLabel | Website:  |  |  |  |
| xrLabel54 | XRLabel | Điện thoại: 04.3.9335618 |  |  |  |
| xrLabel51 | XRLabel | Fax: 04.3.9335642 |  |  |  |
| xrLabel50 | XRLabel |  Trường Đại học Dược Hà Nội\r\n 13-15 Lê Thánh Tông, Quận Hoàn Kiếm, Hà Nội\r\n |  |  |  |
| xrLabel49 | XRLabel | Thư : |  |  |  |
| xrLabel48 | XRLabel | Trung tâm Quốc gia về Thông tin thuốc và Theo dõi phản ứng có hại của thuốc |  |  |  |
| xrLabel46 | XRLabel | Cách báo cáo: |  |  |  |
| xrTableCell132 | XRTableCell | Xin chân thành cảm ơn! |  |  |  |
| xrLabel40 | XRLabel | 21. Chữ ký : |  |  |  |
| checkBCBS | XRCheckBox | Bổ sung |  |  |  |
| xrLabel38 | XRLabel | 22. Dạng báo cáo : |  |  |  |
| checkBaoCaoLD | XRCheckBox | Lần đầu |  |  |  |
| xrLabel41 | XRLabel | / |  |  |  |
| lblNBC_Ngay | XRLabel | 23/11/2021 |  |  |  |
| xrLabel39 | XRLabel | 23. Ngày báo cáo : |  |  |  |
| lblNBC_NgheNghiep | XRLabel | Nha Khoa |  |  |  |
| lblNBC_SDT | XRLabel | Nguyễn Văn AAA |  |  |  |
| lblNBC_Name | XRLabel | Nguyễn Văn AAA |  |  |  |
| xrLabel37 | XRLabel | Email : |  |  |  |
| xrLabel36 | XRLabel | Nghề nghiệp/Chức vụ : |  |  |  |
| xrLabel30 | XRLabel | 20. Họ và tên : |  |  |  |
| xrLabel29 | XRLabel | Điện thoại liên lạc : |  |  |  |
| xrLabel25 | XRLabel | E. THÔNG TIN VỀ NGƯỜI BÁO CÁO |  |  |  |
| xrLabel27 | XRLabel | 19. Phần bình luận của cán bộ y tế (nếu có) |  |  |  |
| xrLabel23 | XRLabel | ....................................................... |  |  |  |
| xrCheckBox42 | XRCheckBox | Thang khác : |  |  |  |
| xrCheckBox41 | XRCheckBox | Thang Naranjo |  |  |  |
| xrCheckBox40 | XRCheckBox | Thang WHO  |  |  |  |
| xrLabel21 | XRLabel | 18. Đơn vị thẩm định ADR theo thang nào? |  |  |  |
| xrLabel18 | XRLabel | ....................................................... |  |  |  |
| xrLabel16 | XRLabel | ....................................................... |  |  |  |
| xrLabel14 | XRLabel | ....................................................... |  |  |  |
| xrCheckBox39 | XRCheckBox | Khác : |  |  |  |
| xrCheckBox36 | XRCheckBox | Không thể phân loại |  |  |  |
| xrCheckBox37 | XRCheckBox | Không chắc chắn |  |  |  |
| xrCheckBox38 | XRCheckBox | Chưa phân loại  |  |  |  |
| xrCheckBox35 | XRCheckBox | Chắc chắn  |  |  |  |
| xrCheckBox34 | XRCheckBox | Có khả năng |  |  |  |
| xrCheckBox33 | XRCheckBox | Chắc chắn  |  |  |  |
| xrLabel12 | XRLabel | 17. Đánh giá mối liên quan giữa thuốc và ADR |  |  |  |
| xrTableCell51 | XRTableCell | xrTableCell51 |  |  |  |
| xrTableCell88 | XRTableCell | Bắt đầu |  |  |  |
| xrTableCell89 | XRTableCell | Kết thúc |  |  |  |
| xrTableCell86 | XRTableCell | Bắt đầu |  |  |  |
| xrTableCell87 | XRTableCell | Kết thúc |  |  |  |
| xrTableCell85 | XRTableCell | Ngày điều trị (ngày/tháng/năm) |  |  |  |
| xrTableCell83 | XRTableCell | Tên thuốc |  |  |  |
| xrTableCell84 | XRTableCell | Dạng bào chế, hàm lượng |  |  |  |
| xrTableCell82 | XRTableCell | Ngày điều trị (ngày/tháng/năm) |  |  |  |
| xrTableCell62 | XRTableCell | Tên thuốc |  |  |  |
| xrTableCell72 | XRTableCell | Dạng bào chế, hàm lượng |  |  |  |
| xrLabel9 | XRLabel | 16. Các thuốc dùng đồng thời (Ngoại trừ các thuốc dùng điều trị/ khắc phục hậu quả của ADR) |  |  |  |
| xrTableCell52 | XRTableCell | i |  |  |  |
| xrTableCell73 | XRTableCell | ii |  |  |  |
| xrTableCell63 | XRTableCell | iii |  |  |  |
| xrTableCell53 | XRTableCell | iv |  |  |  |
| xrTableCell35 | XRTableCell | Có |  |  |  |
| xrTableCell36 | XRTableCell | Không |  |  |  |
| xrTableCell37 | XRTableCell | Không ngừng/giảm liều |  |  |  |
| xrTableCell38 | XRTableCell | Không có thông tin |  |  |  |
| xrTableCell39 | XRTableCell | Có |  |  |  |
| xrTableCell40 | XRTableCell | Không |  |  |  |
| xrTableCell41 | XRTableCell | Không tái sử dụng |  |  |  |
| xrTableCell42 | XRTableCell | Không có thông tin |  |  |  |
| xrTableCell20 | XRTableCell | 14. Sau khi ngừng/giảm liều của thuốc bị nghi ngờ, phản ứng có được cải thiện không? |  |  |  |
| xrTableCell34 | XRTableCell | 15. Tái sử dụng thuốc bị nghi ngờ có xuất hiện lại phản ứng không?\r\n |  |  |  |
| xrLabel8 | XRLabel | D. PHẦN THẨM ĐỊNH ADR CỦA ĐƠN VỊ |  |  |  |
| xrLabel43 | XRLabel | HƯỚNG DẪN LÀM BÁO CÁO |  |  |  |
| xrLabel63 | XRLabel |     Phần dành cho Trung tâm DI & ADR Quốc gia |  |  |  |
| xrLabel32 | XRLabel | 20. Họ và tên : |  |  |  |