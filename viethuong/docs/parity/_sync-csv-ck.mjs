import fs from 'node:fs';

const csvPath = new URL('./winsoft-chuc-nang.csv', import.meta.url);
const text = fs.readFileSync(csvPath, 'utf8');
const lines = text.split(/\r?\n/);

const LOP1 = new Set([
  // Chuyên khoa
  'HoSoNgoaiTru_MAT',
  'HoSoNgoaiTru_RHM',
  'HoSoNgoaiTru_TMH',
  'HoSoNgoaiTru_DieuChinh_MAT',
  'HoSoNgoaiTru_DieuChinh_RHM',
  'HoSoNgoaiTru_DieuChinh_TMH',
  'HoSoNgoaiTru_DieuChinh_KB',
  'His_KB_ChuyenKhoaKB',
  // Chỉ định / hủy
  'His_DeleteDVKTKhongThucHien',
  'PopupCancelServiceDetail',
  // Toa
  'KB_KeToaThuoc_DongY',
  'KB_KeToaThuoc_MuaNgoai',
  // VP DM
  'VP_DMDichVu',
  'VP_DMGia',
  'VP_DMLoai',
  'VP_DMNhom',
  'DMLoaiVP',
  'NhomVP',
  'Khaibaogia',
  'Duoc_DMThuoc_VTTH',
  'DMThuoc',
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
console.log(`CK/A3 vét: Updated ${updated} rows to Lớp1 (set ${LOP1.size})`);
