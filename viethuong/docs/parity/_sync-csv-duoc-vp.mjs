import fs from 'node:fs';

const csvPath = new URL('./winsoft-chuc-nang.csv', import.meta.url);
const text = fs.readFileSync(csvPath, 'utf8');
const lines = text.split(/\r?\n/);

const LOP1 = new Set([
  // DM dược
  'Duoc_DMDuongDung',
  'DMDuongDung',
  'Duoc_PhanLoaiThuoc',
  'DMPhanLoai',
  'Duoc_PhanNhomThuoc',
  'DMPhanNhom',
  'Duoc_HangSanXuat',
  'HSX',
  'Duoc_NuocSanXuat',
  'NSX',
  'Duoc_NhaCungCap',
  'DDDonViTinh',
  'DMDVT',
  // tồn / xuất
  'BaoCao_TonToiThieu',
  'TonToiThieu',
  'Duoc_XuatHaoPhiKhoaPhong',
  'BaoCaoHaoPhiKP',
  'Duoc_XuatSuDungNoiBo',
  'XuatDuocNoiBo',
  // bán lẻ hoàn
  'Duoc_XuatBanLe_HoanTraThuoc',
  'NT_NhanHoanTraThuoc',
  // toa / duyệt
  'Duoc_ToaMau',
  'DMToaMau',
  'Duoc_CapPhatToaDongY',
  'Duoc_CapPhatToa_TayY_DongY',
  'DuyetToaThuocDongY',
  'ThongKeToaBS',
  'TKToaThuocBS',
  'ThongKeDuyetToaBS',
  'TKDuyetToaThuocBS',
  'ChonKho_Multi',
  'ChonKho_Phong',
  // VP
  'VP_ChonQuyenSo',
  'VP_QuyenSo',
  'VP_KhaiBaoQSo',
  'VP_DMGoi',
  'GoiVP',
  'BaoCao_ThongKeDoanhThu',
  'VP_ThongKeDoanhThuNgay',
  'TKeDoanhThu',
  'TU_BaoCao',
  'His_DSChuongTrinhKM',
  'His_DSChuongTrinhKMChiTiet',
]);

function parseLine(line) {
  const parts = [];
  let cur = '';
  let q = false;
  for (const c of line) {
    if (c === '"') {
      q = !q;
      continue;
    }
    if (c === ',' && !q) {
      parts.push(cur);
      cur = '';
      continue;
    }
    cur += c;
  }
  parts.push(cur);
  return parts;
}

function escapeField(s) {
  if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

const out = [lines[0]];
let updated = 0;
for (const line of lines.slice(1)) {
  if (!line.trim()) continue;
  const p = parseLine(line);
  const name = (p[1] || '').trim();
  if (LOP1.has(name) && (p[9] || '').trim() === 'Chưa làm') {
    p[9] = 'Lớp1';
    updated++;
  }
  out.push(p.map(escapeField).join(','));
}
fs.writeFileSync(csvPath, out.join('\n') + '\n', 'utf8');
console.log(`Duoc/VP: Updated ${updated} rows to Lớp1 (set ${LOP1.size})`);
