import fs from 'node:fs';

const csvPath = new URL('./winsoft-chuc-nang.csv', import.meta.url);
const text = fs.readFileSync(csvPath, 'utf8');
const lines = text.split(/\r?\n/);

/** A5 giấy tờ + liên thông QG — Lớp1. */
const LOP1 = new Set([
  'His_ChuyenVien',
  'KB_InGiayChuyenTuyen',
  'KB_ToaGhiThongTinNghiBHXH',
  'BC_KB_SoNghiHuongBHXH',
  'SoNghiHuongBHXH',
  'DonThuocQG_LTDonThuocPK',
  'DonThuocQG_LTDonThuocPK_KeDon',
  'DuocQG_DMThuoc_KetNoiDuocQG',
  'DuocQG_LTDuocQG_DonThuocPK',
  'DuocQG_LTDuocQG_PhieuNhap',
  'DuocQG_LTDuocQG_PhieuXuat',
  'DuocQG_LTDuocQG_ToaThuocBanLe',
  'DuocQG_Map_DMThuoc_DuocQG',
  'DQG_DMThuoc',
  'DQG_LTDonThuoc',
  'DQG_LTHoaDonBanLeGPP',
  'DQG_LTPhieuNhapGPP',
  'DQG_LTPhieuXuatGPP',
  'DQG_MapDanhMucThuocHIS',
  'DuocQG_DonThuoc',
  'DuocQG_MapDanhMucThuocHIS',
  'LKDuLieuQG_LTDonThuoc',
  'LTDuocQG_DMThuoc',
  'LTDuocQG_LienThongPhieuNhapTuCoSoGPP',
  'LTDuocQG_LienThongPhieuXuatTuCoSoGPP',
  'LTDuocQG_ToaThuocBanLe',
  'KB_SKSS',
  'KBSoKhamThai',
  'SoKhamThai',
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
console.log(`A5 LT/giấy tờ: Updated ${updated} rows to Lớp1 (set size ${LOP1.size})`);
