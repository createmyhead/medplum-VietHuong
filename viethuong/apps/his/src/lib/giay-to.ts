/**
 * Đợt 8 — giấy tờ / biên bản lâm sàng của lượt khám (Medplum Composition, theo cơ sở):
 *   ra-vien         frmKB_GiayXinRaVien                    Giấy ra viện
 *   hoi-chan        frmKB_BienBanHoiChan                   Biên bản hội chẩn
 *   tu-vong         frmKB_BienBanTuVong                    Biên bản kiểm điểm / xác nhận tử vong
 *   thuong-tich     frm_KB_GiayChungNhanThuongTichBD       Giấy chứng nhận thương tích
 *   phan-ung-thuoc  frmKB_PhieuPhanUngThuoc                Phiếu thử phản ứng thuốc
 *   cham-soc        frmKB_PhieuChamSoc_AllowDate (+ _YHCT_PHCN)  Phiếu chăm sóc
 *   luong-gia-phcn  frmKB_PhieuLuongGia_PHCN               Phiếu lượng giá PHCN
 *   kham-thai       frmKBSoKhamThai                        Phiếu khám thai (đợt 8h, nguồn của sổ khám thai, BM05)
 *   de              frmKBSoDe / frmKBSode                  Phiếu đẻ (nguồn của sổ đẻ, BM05)
 *   pha-thai        frmKBSoPhaThai                         Phiếu phá thai (nguồn của sổ phá thai, BM05)
 * Dữ liệu từng trường lưu trong extension JSON (đọc lại để sửa) và section (đọc được bằng mắt / trao đổi).
 * Hủy = entered-in-error (giữ vết).
 */
import type { MedplumClient } from '@medplum/core';
import type { Composition, Encounter, Practitioner, Reference } from '@medplum/fhirtypes';
import type { ActiveSite } from './site';
import { siteMeta } from './site-meta';

export const GIAY_TO_SYSTEM = 'https://viethuong.vn/fhir/CodeSystem/giay-to';
export const GIAY_TO_DATA_EXT = 'https://viethuong.vn/fhir/StructureDefinition/giay-to-data';

export type GtField = { k: string; c: string; t?: 'text' | 'area' | 'datetime' | 'date' | 'select' | 'number'; opts?: string[]; req?: boolean };
export type GtDef = { loai: string; title: string; winsoft: string; mauSo?: string; fields: GtField[]; ky: string[] };

export const GIAY_TO: GtDef[] = [
  {
    loai: 'ra-vien',
    title: 'GIẤY RA VIỆN',
    winsoft: 'frmKB_GiayXinRaVien',
    mauSo: 'MS: 01/BV',
    fields: [
      { k: 'ngay_vao', c: 'Vào viện lúc', t: 'datetime', req: true },
      { k: 'ngay_ra', c: 'Ra viện lúc', t: 'datetime', req: true },
      { k: 'chan_doan', c: 'Chẩn đoán', t: 'area', req: true },
      { k: 'phuong_phap', c: 'Phương pháp điều trị', t: 'area' },
      { k: 'ghi_chu', c: 'Ghi chú / lời dặn', t: 'area' },
    ],
    ky: ['Người bệnh / thân nhân', 'Trưởng khoa', 'Giám đốc'],
  },
  {
    loai: 'hoi-chan',
    title: 'BIÊN BẢN HỘI CHẨN',
    winsoft: 'frmKB_BienBanHoiChan',
    mauSo: 'MS: 19/BV',
    fields: [
      { k: 'thoi_gian', c: 'Hội chẩn lúc', t: 'datetime', req: true },
      { k: 'hinh_thuc', c: 'Hình thức', t: 'select', opts: ['Hội chẩn khoa', 'Hội chẩn liên khoa', 'Hội chẩn toàn viện', 'Hội chẩn từ xa'] },
      { k: 'chu_tri', c: 'Chủ tọa', req: true },
      { k: 'thu_ky', c: 'Thư ký' },
      { k: 'thanh_vien', c: 'Thành viên tham gia', t: 'area' },
      { k: 'tom_tat', c: 'Tóm tắt quá trình diễn biến bệnh', t: 'area', req: true },
      { k: 'ket_luan', c: 'Kết luận (chẩn đoán)', t: 'area', req: true },
      { k: 'huong_dieu_tri', c: 'Hướng điều trị', t: 'area' },
    ],
    ky: ['Thư ký', 'Chủ tọa'],
  },
  {
    loai: 'tu-vong',
    title: 'BIÊN BẢN XÁC NHẬN TỬ VONG',
    winsoft: 'frmKB_BienBanTuVong',
    fields: [
      { k: 'thoi_gian', c: 'Tử vong lúc', t: 'datetime', req: true },
      { k: 'noi_tu_vong', c: 'Nơi tử vong', t: 'select', opts: ['Tại cơ sở', 'Trên đường đến cơ sở', 'Tại nhà', 'Khác'] },
      { k: 'chan_doan', c: 'Chẩn đoán', t: 'area', req: true },
      { k: 'nguyen_nhan', c: 'Nguyên nhân tử vong', t: 'area', req: true },
      { k: 'dien_bien', c: 'Tóm tắt diễn biến', t: 'area' },
      { k: 'thanh_phan', c: 'Thành phần xác nhận', t: 'area' },
    ],
    ky: ['Đại diện gia đình', 'Bác sĩ điều trị', 'Thủ trưởng đơn vị'],
  },
  {
    loai: 'thuong-tich',
    title: 'GIẤY CHỨNG NHẬN THƯƠNG TÍCH',
    winsoft: 'frm_KB_GiayChungNhanThuongTichBD',
    fields: [
      { k: 'thoi_gian_tn', c: 'Bị thương lúc', t: 'datetime', req: true },
      { k: 'noi_xay_ra', c: 'Nơi xảy ra' },
      { k: 'nguyen_nhan', c: 'Lý do / nguyên nhân', req: true },
      { k: 'thoi_gian_vao', c: 'Vào cơ sở lúc', t: 'datetime' },
      { k: 'tinh_trang_vao', c: 'Tình trạng thương tích lúc vào', t: 'area', req: true },
      { k: 'chan_doan', c: 'Chẩn đoán', t: 'area', req: true },
      { k: 'dieu_tri', c: 'Quá trình điều trị', t: 'area' },
      { k: 'tinh_trang_ra', c: 'Tình trạng lúc ra', t: 'area' },
    ],
    ky: ['Bác sĩ điều trị', 'Giám đốc'],
  },
  {
    loai: 'phan-ung-thuoc',
    title: 'PHIẾU THỬ PHẢN ỨNG THUỐC',
    winsoft: 'frmKB_PhieuPhanUngThuoc',
    mauSo: 'MS: 06/BV',
    fields: [
      { k: 'thuoc', c: 'Tên thuốc thử', req: true },
      { k: 'phuong_phap', c: 'Phương pháp thử', t: 'select', opts: ['Lẩy da (prick test)', 'Nội bì', 'Áp bì', 'Khác'] },
      { k: 'thoi_gian', c: 'Thử lúc', t: 'datetime', req: true },
      { k: 'ket_qua', c: 'Kết quả', t: 'select', opts: ['Âm tính (-)', 'Dương tính (+)', 'Dương tính mạnh (++)', 'Nghi ngờ'], req: true },
      { k: 'nguoi_thu', c: 'Người thử' },
      { k: 'bs_doc', c: 'Bác sĩ đọc kết quả' },
    ],
    ky: ['Người thử', 'Bác sĩ đọc kết quả'],
  },
  {
    loai: 'cham-soc',
    title: 'PHIẾU CHĂM SÓC',
    winsoft: 'frmKB_PhieuChamSoc_AllowDate',
    mauSo: 'MS: 09/BV',
    fields: [
      { k: 'thoi_gian', c: 'Ngày giờ', t: 'datetime', req: true },
      { k: 'theo_doi', c: 'Theo dõi diễn biến', t: 'area', req: true },
      { k: 'thuc_hien', c: 'Thực hiện y lệnh / chăm sóc', t: 'area', req: true },
      { k: 'dieu_duong', c: 'Điều dưỡng' },
    ],
    ky: ['Điều dưỡng'],
  },
  {
    loai: 'luong-gia-phcn',
    title: 'PHIẾU LƯỢNG GIÁ HOẠT ĐỘNG CHỨC NĂNG',
    winsoft: 'frmKB_PhieuLuongGia_PHCN',
    fields: [
      { k: 'thoi_gian', c: 'Lượng giá lúc', t: 'datetime', req: true },
      { k: 'lan', c: 'Lần lượng giá', t: 'select', opts: ['Lần đầu', 'Giữa đợt', 'Cuối đợt'] },
      { k: 'chuc_nang', c: 'Chức năng / cấu trúc cơ thể', t: 'area', req: true },
      { k: 'hoat_dong', c: 'Hoạt động và sự tham gia', t: 'area' },
      { k: 'yeu_to', c: 'Yếu tố môi trường / cá nhân', t: 'area' },
      { k: 'muc_tieu', c: 'Mục tiêu PHCN', t: 'area' },
      { k: 'ke_hoach', c: 'Kế hoạch can thiệp', t: 'area' },
    ],
    ky: ['Người lượng giá'],
  },
  {
    loai: 'kham-thai',
    title: 'PHIẾU KHÁM THAI',
    winsoft: 'frmKBSoKhamThai',
    fields: [
      { k: 'thoi_gian', c: 'Ngày khám thai', t: 'datetime', req: true },
      { k: 'nghe_nghiep', c: 'Nghề nghiệp' },
      { k: 'tien_su', c: 'Tiền sử sức khỏe và sinh đẻ', t: 'area' },
      { k: 'kinh_cuoi', c: 'Ngày kinh cuối cùng', t: 'date' },
      { k: 'tuan_thai', c: 'Tuần thai', t: 'number', req: true },
      { k: 'du_kien_sinh', c: 'Dự kiến ngày sinh', t: 'date' },
      { k: 'lan_co_thai', c: 'Lần có thai thứ mấy', t: 'number' },
      { k: 'can_nang', c: 'Trọng lượng mẹ (kg)', t: 'number' },
      { k: 'chieu_cao', c: 'Chiều cao mẹ (cm)', t: 'number' },
      { k: 'huyet_ap', c: 'Huyết áp' },
      { k: 'chieu_cao_tc', c: 'Chiều cao tử cung (cm)', t: 'number' },
      { k: 'vong_bung', c: 'Vòng bụng (cm)', t: 'number' },
      { k: 'khung_chau', c: 'Khung chậu' },
      { k: 'thieu_mau', c: 'Thiếu máu', t: 'select', opts: ['Có', 'Không'] },
      { k: 'protein_nieu', c: 'Protein niệu', t: 'select', opts: ['Âm tính', 'Dương tính', 'Không làm'] },
      { k: 'xn_hiv', c: 'Xét nghiệm HIV', t: 'select', opts: ['Âm tính', 'Dương tính', 'Không làm'] },
      { k: 'xn_khac', c: 'Xét nghiệm khác' },
      { k: 'tien_luong', c: 'Tiên lượng đẻ', t: 'select', opts: ['Đẻ thường', 'Có nguy cơ', 'Chuyển tuyến'] },
      { k: 'mui_uv', c: 'Số mũi UV đã tiêm', t: 'number' },
      { k: 'sat_folic', c: 'Uống viên sắt / folic', t: 'select', opts: ['Có', 'Không'] },
      { k: 'tim_thai', c: 'Tim thai (lần/phút)' },
      { k: 'ngoi_thai', c: 'Ngôi thai', t: 'select', opts: ['Đầu', 'Mông', 'Ngang', 'Chưa xác định'] },
      { k: 'ghi_chu', c: 'Ghi chú', t: 'area' },
    ],
    ky: ['Người khám'],
  },
  {
    loai: 'de',
    title: 'PHIẾU THEO DÕI ĐẺ',
    winsoft: 'frmKBSoDe',
    fields: [
      { k: 'thoi_gian', c: 'Ngày giờ đẻ', t: 'datetime', req: true },
      { k: 'nghe_nghiep', c: 'Nghề nghiệp' },
      { k: 'quan_ly_thai', c: 'Được quản lý thai', t: 'select', opts: ['Có', 'Không'] },
      { k: 'so_lan_kham_thai', c: 'Số lần khám thai trong 3 kỳ', t: 'number' },
      { k: 'tiem_uv', c: 'Tiêm UV đầy đủ', t: 'select', opts: ['Có', 'Không'] },
      { k: 'xn_hiv', c: 'Xét nghiệm HIV', t: 'select', opts: ['Trước và trong mang thai', 'Trong chuyển dạ', 'Không làm'] },
      { k: 'de_du_thang', c: 'Số lần đẻ đủ tháng', t: 'number' },
      { k: 'de_non', c: 'Số lần đẻ non', t: 'number' },
      { k: 'say_pha', c: 'Số lần sảy / phá thai', t: 'number' },
      { k: 'con_hien_co', c: 'Số con hiện có', t: 'number' },
      { k: 'cach_de', c: 'Cách thức đẻ', t: 'select', opts: ['Đẻ thường', 'Forceps / giác hút', 'Mổ đẻ', 'Khác'], req: true },
      { k: 'tai_bien', c: 'Tai biến (mắc)' },
      { k: 'me_tu_vong', c: 'Mẹ tử vong', t: 'select', opts: ['Không', 'Có'] },
      { k: 'gioi_con', c: 'Giới tính con', t: 'select', opts: ['Nam', 'Nữ', 'Sinh đôi / nhiều'], req: true },
      { k: 'can_nang_con', c: 'Cân nặng con (gram)', t: 'number', req: true },
      { k: 'tinh_trang_con', c: 'Tình trạng con', t: 'select', opts: ['Sống khỏe', 'Ngạt', 'Dị tật', 'Tử vong'] },
      { k: 'tu_vong_thai', c: 'Tử vong thai nhi từ 22 tuần đến khi đẻ', t: 'select', opts: ['Không', 'Có'] },
      { k: 'nguoi_do', c: 'Người đỡ đẻ' },
      { k: 'bu_dau_gio', c: 'Bú sữa mẹ giờ đầu', t: 'select', opts: ['Có', 'Không'] },
      { k: 'vitamin_k1', c: 'Tiêm vitamin K1 cho trẻ', t: 'select', opts: ['Có', 'Không'] },
      { k: 'vgb', c: 'Tiêm vắc xin viêm gan B', t: 'select', opts: ['Trong 24 giờ', 'Sau 24 giờ', 'Không'] },
      { k: 'kham_tuan_dau', c: 'Khám tuần đầu sau đẻ', t: 'select', opts: ['Có', 'Không'] },
      { k: 'kham_7_12', c: 'Khám từ 7 đến 12 ngày sau đẻ', t: 'select', opts: ['Có', 'Không'] },
      { k: 'ghi_chu', c: 'Ghi chú', t: 'area' },
    ],
    ky: ['Người đỡ đẻ'],
  },
  {
    loai: 'pha-thai',
    title: 'PHIẾU PHÁ THAI',
    winsoft: 'frmKBSoPhaThai',
    fields: [
      { k: 'thoi_gian', c: 'Ngày thực hiện', t: 'datetime', req: true },
      { k: 'nghe_nghiep', c: 'Nghề nghiệp' },
      { k: 'hon_nhan', c: 'Tình trạng hôn nhân', t: 'select', opts: ['Có chồng', 'Chưa có chồng', 'Khác'] },
      { k: 'con_hien_co', c: 'Số con hiện có', t: 'number' },
      { k: 'kinh_cuoi', c: 'Ngày kinh cuối cùng', t: 'date' },
      { k: 'tuan_thai', c: 'Tuổi thai (tuần)', t: 'number', req: true },
      { k: 'chan_doan_thai', c: 'Chẩn đoán thai', t: 'area' },
      { k: 'phuong_phap', c: 'Phương pháp phá thai', t: 'select', opts: ['Bằng thuốc', 'Hút chân không', 'Nong và gắp', 'Khác'], req: true },
      { k: 'soi_mo', c: 'Kết quả soi mô' },
      { k: 'tai_bien', c: 'Tai biến (mắc)' },
      { k: 'tu_vong', c: 'Tử vong', t: 'select', opts: ['Không', 'Có'] },
      { k: 'nguoi_th', c: 'Người thực hiện' },
      { k: 'kham_lai', c: 'Khám lại sau 2 tuần', t: 'select', opts: ['Có', 'Không'] },
      { k: 'ghi_chu', c: 'Ghi chú', t: 'area' },
    ],
    ky: ['Người thực hiện'],
  },
  benhAn('ba-nt', 'BỆNH ÁN NGOẠI TRÚ', 'frmHoSoNgoaiTru_DieuChinh_KB', 'MS: 01/BV2', []),
  benhAn('ba-mat', 'BỆNH ÁN NGOẠI TRÚ — MẮT', 'frmHoSoNgoaiTru_DieuChinh_MAT', 'MS: 15/BV2', [
    { k: 'thi_luc_kk_mp', c: 'Thị lực không kính — MP' },
    { k: 'thi_luc_kk_mt', c: 'Thị lực không kính — MT' },
    { k: 'thi_luc_ck_mp', c: 'Thị lực có kính — MP' },
    { k: 'thi_luc_ck_mt', c: 'Thị lực có kính — MT' },
    { k: 'nhan_ap_mp', c: 'Nhãn áp MP (mmHg)' },
    { k: 'nhan_ap_mt', c: 'Nhãn áp MT (mmHg)' },
    { k: 'thi_truong', c: 'Thị trường' },
    { k: 'mi_mat', c: 'Mi mắt / lệ đạo / hố mắt' },
    { k: 'ket_mac', c: 'Kết mạc / củng mạc' },
    { k: 'giac_mac', c: 'Giác mạc' },
    { k: 'tien_phong', c: 'Tiền phòng / mống mắt / đồng tử' },
    { k: 'thuy_tinh_the', c: 'Thủy tinh thể / thủy tinh dịch' },
    { k: 'day_mat', c: 'Đáy mắt / võng mạc', t: 'area' },
    { k: 'thi_luc_ra_mp', c: 'Thị lực ra viện — MP' },
    { k: 'thi_luc_ra_mt', c: 'Thị lực ra viện — MT' },
    { k: 'nhan_ap_ra', c: 'Nhãn áp ra viện (MP / MT)' },
  ]),
  benhAn('ba-rhm', 'BỆNH ÁN NGOẠI TRÚ — RĂNG HÀM MẶT', 'frmHoSoNgoaiTru_DieuChinh_RHM', 'MS: 16/BV2', [
    { k: 'ton_thuong', c: 'Hình vẽ / mô tả tổn thương khi vào viện', t: 'area' },
    { k: 'so_do_rang', c: 'Sơ đồ răng (răng tổn thương theo ký hiệu 11–48 / 51–85)', t: 'area' },
    { k: 'tom_tat_hsba', c: 'Tóm tắt khám lâm sàng', t: 'area' },
    { k: 'xu_tri_tuyen_duoi', c: 'Xử trí của tuyến dưới', t: 'area' },
    { k: 'ke_hoach', c: 'Kế hoạch điều trị', t: 'area' },
    { k: 'loi_dan', c: 'Lời dặn', t: 'area' },
  ]),
  benhAn('ba-tmh', 'BỆNH ÁN NGOẠI TRÚ — TAI MŨI HỌNG', 'frmHoSoNgoaiTru_DieuChinh_TMH', 'MS: 17/BV2', [
    { k: 'mang_nhi_phai', c: 'Màng nhĩ phải' },
    { k: 'mang_nhi_trai', c: 'Màng nhĩ trái' },
    { k: 'mui_truoc', c: 'Mũi trước' },
    { k: 'mui_sau', c: 'Mũi sau' },
    { k: 'hong', c: 'Họng' },
    { k: 'thanh_quan', c: 'Thanh quản' },
    { k: 'co_phai', c: 'Cổ nghiêng phải' },
    { k: 'co_trai', c: 'Cổ nghiêng trái' },
  ]),
  benhAn('ba-yhct', 'BỆNH ÁN NGOẠI TRÚ — Y HỌC CỔ TRUYỀN', 'frmHoSoNgoaiTru_YHCT', 'MS: 22/BV2', [
    { k: 'vong_chan', c: 'Vọng chẩn', t: 'area' },
    { k: 'van_chan_nghe', c: 'Văn chẩn', t: 'area' },
    { k: 'van_chan_hoi', c: 'Vấn chẩn', t: 'area' },
    { k: 'xuc_chan', c: 'Thiết chẩn — xúc chẩn', t: 'area' },
    { k: 'mach_phai', c: 'Mạch tay phải' },
    { k: 'mach_trai', c: 'Mạch tay trái' },
    { k: 'tom_tat_tu_chan', c: 'Tóm tắt tứ chẩn', t: 'area' },
    { k: 'bien_chung', c: 'Biện chứng luận trị', t: 'area' },
    { k: 'benh_danh', c: 'Bệnh danh (YHCT)', req: true },
    { k: 'bat_cuong', c: 'Bát cương' },
    { k: 'tang_phu', c: 'Tạng phủ' },
    { k: 'kinh_mach', c: 'Kinh mạch' },
    { k: 'nguyen_nhan', c: 'Nguyên nhân' },
    { k: 'icd_yhct', c: 'Mã bệnh YHCT' },
    { k: 'phap_dieu_tri', c: 'Pháp điều trị' },
    { k: 'phuong_duoc', c: 'Phương dược', t: 'area' },
    { k: 'khong_dung_thuoc', c: 'Phương pháp điều trị không dùng thuốc (châm cứu, xoa bóp…)', t: 'area' },
  ]),
];

/** Bệnh án ngoại trú (mẫu BYT): phần chung + phần chuyên khoa chèn sau "Khám các bộ phận". */
function benhAn(loai: string, title: string, winsoft: string, mauSo: string, chuyenKhoa: GtField[]): GtDef {
  return {
    loai,
    title,
    winsoft,
    mauSo,
    fields: [
      { k: 'noi_gioi_thieu', c: 'Nơi giới thiệu', t: 'select', opts: ['Tự đến', 'Y tế', 'Khác'] },
      { k: 'cd_noi_gioi_thieu', c: 'Chẩn đoán nơi giới thiệu' },
      { k: 'ly_do', c: 'II. Lý do vào viện', t: 'area', req: true },
      { k: 'qua_trinh_benh_ly', c: 'III. Quá trình bệnh lý', t: 'area' },
      { k: 'tien_su_ban_than', c: 'Tiền sử bản thân', t: 'area' },
      { k: 'tien_su_gia_dinh', c: 'Tiền sử gia đình', t: 'area' },
      { k: 'toan_than', c: 'IV. Khám toàn thân', t: 'area' },
      { k: 'mach', c: 'Mạch (lần/phút)', t: 'number' },
      { k: 'nhiet_do', c: 'Nhiệt độ (°C)', t: 'number' },
      { k: 'huyet_ap', c: 'Huyết áp (mmHg)' },
      { k: 'nhip_tho', c: 'Nhịp thở (lần/phút)', t: 'number' },
      { k: 'can_nang', c: 'Cân nặng (kg)', t: 'number' },
      { k: 'chieu_cao', c: 'Chiều cao (cm)', t: 'number' },
      { k: 'cac_bo_phan', c: 'Khám các bộ phận', t: 'area' },
      ...chuyenKhoa,
      { k: 'tom_tat_cls', c: 'Tóm tắt kết quả cận lâm sàng', t: 'area' },
      { k: 'chan_doan_ban_dau', c: 'Chẩn đoán ban đầu', t: 'area', req: true },
      { k: 'icd', c: 'Mã ICD10' },
      { k: 'da_xu_ly', c: 'Đã xử lý (thuốc, chăm sóc)', t: 'area' },
      { k: 'xu_tri', c: 'Xử trí', t: 'select', opts: ['Điều trị ngoại trú', 'Cấp toa cho về', 'Nhập viện', 'Chuyển tuyến', 'Khác'] },
      { k: 'dien_bien', c: 'TỔNG KẾT — Quá trình bệnh lý và diễn biến lâm sàng', t: 'area' },
      { k: 'tom_tat_cls_gt', c: 'Tóm tắt kết quả CLS có giá trị chẩn đoán', t: 'area' },
      { k: 'phuong_phap', c: 'Phương pháp điều trị', t: 'area' },
      { k: 'ngay_ra', c: 'Ngày ra', t: 'datetime' },
      { k: 'chan_doan_ra', c: 'Chẩn đoán ra viện', t: 'area' },
      { k: 'icd_ra', c: 'ICD10 bệnh chính' },
      { k: 'icd_kt', c: 'ICD10 bệnh kèm theo' },
      { k: 'ket_qua', c: 'Kết quả điều trị', t: 'select', opts: ['Khỏi', 'Đỡ, giảm', 'Không thay đổi', 'Nặng hơn', 'Tử vong', 'Chưa đánh giá'] },
      { k: 'tinh_trang_ra', c: 'Tình trạng người bệnh ra viện', t: 'area' },
      { k: 'huong_dieu_tri', c: 'Hướng điều trị và các chế độ tiếp theo', t: 'area' },
    ],
    ky: ['Bác sĩ khám bệnh', 'Bác sĩ điều trị'],
  };
}
export const GIAY_TO_BY = new Map(GIAY_TO.map((d) => [d.loai, d]));

export type GiayTo = { id?: string; loai: string; data: Record<string, string>; date?: string; author?: string; status?: string; encounter?: string; patient?: string; patientName?: string };

export function validateGiayTo(def: GtDef, data: Record<string, string>): string | null {
  const thieu = def.fields.filter((f) => f.req && !String(data[f.k] ?? '').trim()).map((f) => f.c);
  if (thieu.length) return `Chưa nhập: ${thieu.join(', ')}`;
  for (const f of def.fields) {
    const v = String(data[f.k] ?? '').trim();
    if (v && f.t === 'select' && f.opts && !f.opts.includes(v)) return `${f.c}: giá trị không hợp lệ`;
    if (v && (f.t === 'datetime' || f.t === 'date') && Number.isNaN(Date.parse(v))) return `${f.c}: ngày giờ không hợp lệ`;
  }
  if (def.loai === 'ra-vien' && data.ngay_vao && data.ngay_ra && Date.parse(data.ngay_ra) < Date.parse(data.ngay_vao)) return 'Ngày ra phải sau ngày vào';
  return null;
}

const esc = (s: unknown): string => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] as string);
export const fmtGt = (f: GtField, v?: string): string => {
  if (!v) return '';
  if (f.t === 'datetime') {
    const d = new Date(v);
    return Number.isNaN(d.getTime()) ? v : `${d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })} ngày ${d.toLocaleDateString('vi-VN')}`;
  }
  if (f.t === 'date') return v.slice(0, 10).split('-').reverse().join('/');
  return v;
};

export function toComposition(def: GtDef, data: Record<string, string>, ctx: { site: ActiveSite; encounter: Encounter; author?: Reference<Practitioner> }): Composition {
  return {
    resourceType: 'Composition',
    status: 'final',
    type: { coding: [{ system: GIAY_TO_SYSTEM, code: def.loai, display: def.title }], text: def.title },
    subject: ctx.encounter.subject,
    encounter: { reference: `Encounter/${ctx.encounter.id}` },
    date: new Date().toISOString(),
    title: def.title,
    author: ctx.author ? [ctx.author] : [{ display: 'HIS' }],
    section: def.fields
      .filter((f) => String(data[f.k] ?? '').trim())
      .map((f) => ({ title: f.c, code: { text: f.k }, text: { status: 'generated' as const, div: `<div xmlns="http://www.w3.org/1999/xhtml">${esc(fmtGt(f, data[f.k]))}</div>` } })),
    extension: [{ url: GIAY_TO_DATA_EXT, valueString: JSON.stringify(data) }],
    meta: siteMeta(ctx.site),
  };
}

export function fromComposition(c: Composition): GiayTo {
  let data: Record<string, string> = {};
  try {
    data = JSON.parse(c.extension?.find((e) => e.url === GIAY_TO_DATA_EXT)?.valueString || '{}');
  } catch {
    data = {};
  }
  return {
    id: c.id,
    loai: c.type?.coding?.find((x) => x.system === GIAY_TO_SYSTEM)?.code || '',
    data,
    date: c.date,
    author: c.author?.[0]?.display,
    status: c.status,
    encounter: c.encounter?.reference,
    patient: c.subject?.reference,
    patientName: c.subject?.display,
  };
}

export async function listGiayTo(medplum: MedplumClient, site: ActiveSite, q: { encounter?: string; loai?: string; from?: string; to?: string }): Promise<GiayTo[]> {
  const params: Record<string, string | string[]> = { _count: '500', _sort: '-date' };
  if (site.organizationId) params._compartment = `Organization/${site.organizationId}`;
  params.type = q.loai ? `${GIAY_TO_SYSTEM}|${q.loai}` : GIAY_TO.map((d) => `${GIAY_TO_SYSTEM}|${d.loai}`).join(',');
  if (q.encounter) params.encounter = q.encounter;
  if (q.from && q.to) params.date = [`ge${q.from}T00:00:00+07:00`, `le${q.to}T23:59:59+07:00`];
  const list = await medplum.searchResources('Composition', params as never);
  return list.filter((c) => c.status !== 'entered-in-error').map(fromComposition);
}

export async function saveGiayTo(medplum: MedplumClient, g: GiayTo, ctx: { site: ActiveSite; encounter: Encounter; author?: Reference<Practitioner> }): Promise<Composition> {
  const def = GIAY_TO_BY.get(g.loai);
  if (!def) throw new Error(`Loại giấy tờ không hợp lệ: ${g.loai}`);
  const err = validateGiayTo(def, g.data);
  if (err) throw new Error(err);
  const res = toComposition(def, g.data, ctx);
  if (g.id) {
    const old = await medplum.readResource('Composition', g.id);
    return medplum.updateResource<Composition>({ ...old, ...res, id: g.id, meta: old.meta, date: old.date, author: old.author });
  }
  return medplum.createResource(res);
}

export async function huyGiayTo(medplum: MedplumClient, id: string): Promise<void> {
  const old = await medplum.readResource('Composition', id);
  await medplum.updateResource<Composition>({ ...old, status: 'entered-in-error' });
}

/** HTML in (A4) — tiêu đề, mẫu số, hành chính người bệnh, các trường, khối ký. */
export function renderGiayToHtml(def: GtDef, g: GiayTo, info: { siteName: string; hoTen: string; namSinh?: string; gioiTinh?: string; diaChi?: string; maBn?: string; maThe?: string }): string {
  const rows = def.fields
    .filter((f) => String(g.data[f.k] ?? '').trim())
    .map((f) => `<p><b>${esc(f.c)}:</b> ${esc(fmtGt(f, g.data[f.k])).replace(/\n/g, '<br/>')}</p>`)
    .join('');
  const d = g.date ? new Date(g.date) : new Date();
  const ky = def.ky.map((k) => `<td style="text-align:center;vertical-align:top;width:${Math.floor(100 / def.ky.length)}%"><b>${esc(k)}</b><br/><i>(Ký, ghi rõ họ tên)</i><br/><br/><br/><br/></td>`).join('');
  return `<!DOCTYPE html><html><head><meta charset="utf-8"/><title>${esc(def.title)}</title>
<style>body{font-family:'Times New Roman',serif;font-size:14px;margin:24px}h2{text-align:center;margin:8px 0}p{margin:4px 0}table{width:100%;border-collapse:collapse}</style></head><body>
<table><tr><td>${esc(info.siteName)}</td><td style="text-align:right">${esc(def.mauSo || '')}${info.maBn ? `<br/>Mã BN: ${esc(info.maBn)}` : ''}</td></tr></table>
<h2>${esc(def.title)}</h2>
<p><b>Họ tên người bệnh:</b> ${esc(info.hoTen)} &nbsp; <b>Năm sinh:</b> ${esc(info.namSinh || '')} &nbsp; <b>Giới:</b> ${esc(info.gioiTinh || '')}</p>
${info.diaChi ? `<p><b>Địa chỉ:</b> ${esc(info.diaChi)}</p>` : ''}${info.maThe ? `<p><b>Số thẻ BHYT:</b> ${esc(info.maThe)}</p>` : ''}
${rows}
<p style="text-align:right;margin-top:12px"><i>Ngày ${d.getDate()} tháng ${d.getMonth() + 1} năm ${d.getFullYear()}</i></p>
<table><tr>${ky}</tr></table></body></html>`;
}
