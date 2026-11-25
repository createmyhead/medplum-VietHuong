import fs from 'node:fs';

const csvPath = new URL('./winsoft-chuc-nang.csv', import.meta.url);
const text = fs.readFileSync(csvPath, 'utf8');
const lines = text.split(/\r?\n/);

/** A3 Lớp1 — chỉ mục có màn/API HIS tương đương (kê toa / dược / viện phí). */
const LOP1 = new Set([
  // Kê toa
  'DiUngThuoc',
  'KB_DiUng',
  'His_LoiDan',
  'LoiDan',
  'KB_KeToaThuoc',
  'KB_KeToaThuoc_TrucTiep',
  'PL_KeToaThuoc',
  'ToaBacSiPK',
  'His_XemToaThuocCu',
  // Dược — cấp phát / kho / bán lẻ / NXT
  'ChonKho',
  'DMKho',
  'Duoc_DanhMucKho',
  'Duoc_CapPhatToa',
  'Duoc_DanhSachDuyetThuoc',
  'Duoc_CachDung',
  'DMCachDung',
  'Duoc_NhapKho',
  'NhapKho',
  'Duoc_DieuChinhSoLuongKho',
  'UpdateInventory',
  'Duoc_KiemKeKho_ChuyenTon',
  'Duoc_TheKhoChiTiet',
  'TheKho',
  'BaoCao_NXT_TH',
  'BaoCao_NXT_CT',
  'NXTTongHop',
  'NXTChiTiet',
  'Duoc_XuatBanLe_KeToa',
  'Duoc_XuatBanLe_PhieuThu',
  'Duoc_XuatBanLe_KeToa_PhieuThu',
  'Duoc_CapNhatToaThuocBanLe',
  'KeToaNhaThuoc',
  'NT_KeToa',
  'NT_XuatKho_InPhieu',
  // Viện phí / thu ngân
  'VP_TinhTien',
  'VP_PhieuThuTien',
  'VP_PhieuThu',
  'VP_PhieuThuTien_KT',
  'VP_PhieuThuTienTamUng',
  'VP_PhieuThuTamUng',
  'VP_BangKeTrongNgay',
  'BangKeTrongNgay',
  'BangKeHD',
  'VP_BangKeHDNgay',
  'VP_BangKeHDTamUng',
  'DelPhieu',
  'LyDoHuyPhieuThu',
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
console.log(`A3 Dược/VP: Updated ${updated} rows to Lớp1 (set size ${LOP1.size})`);
