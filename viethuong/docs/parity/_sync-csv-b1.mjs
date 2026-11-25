import fs from 'node:fs';

const csvPath = new URL('./winsoft-chuc-nang.csv', import.meta.url);
const text = fs.readFileSync(csvPath, 'utf8');
const lines = text.split(/\r?\n/);

/** B1–B2 KSK — Lớp1 (WinSoft P-2; TT25 flag sau parity). */
const LOP1 = new Set([
  'HoSoNgoaiTru_KSK_CTy',
  'StartupMedical_CongTy',
  'KSK_Company',
  'KSK_HopDong',
  'KSK_DanhSachHopDong',
  'KSK_KhaiBaoHD',
  'KSK_DMGoiKSK',
  'KSK_ThemMoiNhanVien_FileExcel',
  'KSK_DuyetHS_KSK_NhanVien',
  'KSK_InHoSoTraKetQua',
  'KSK_InHoSoKetQua',
  'KSK_BC_DanhSachKSKTQ',
  'KSK_BC_DSNV_KSKTongQuat',
  'KB_ChiDinhDichVu_KSK_CDThem',
  'KSK_Lab_LayMau',
  'KSK_Lab_KetQuaNew_Result',
  'KSK_XN_LayMau',
  'KSK_XN_TraKQ',
  'KB_KSK_TienSuBenh',
  'KSK_NhapTienSuBenhChiTiet',
  'KSK_DanhSachKSK_TienSuBenh',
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
console.log(`B1 KSK: Updated ${updated} rows to Lớp1 (set size ${LOP1.size})`);
