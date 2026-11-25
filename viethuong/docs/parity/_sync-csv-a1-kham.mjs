import fs from 'node:fs';

const csvPath = new URL('./winsoft-chuc-nang.csv', import.meta.url);
const text = fs.readFileSync(csvPath, 'utf8');
const lines = text.split(/\r?\n/);

const LOP1 = new Set([
  'BaoCao_TKeLuotKhamBenh',
  'BaoCao_ThongKeBenhNhan',
  'Config_DauHieuSinhTon',
  'His_ChanDoan',
  'His_HSBA_HoSo',
  'His_HSBA_TraCuu',
  'His_KB_ChuyenPhongThucHien',
  'His_TheoDoiSinhTon',
  'HoSoNgoaiTru_KB',
  'HoSoNgoaiTru_PhieuKham',
  'KB_GhiTomTat_HSBA',
  'KB_ChiDinhDichVu',
  'TheoDoiDauHieuSinhTon',
  'Diagnosis',
  'HSBA_TraCuu',
  'KB_HoSoKhamBenh',
  'SoKhamBenh',
  'TKLuotKhamBenh',
  'TKeDaily',
  'rptThongkeKB',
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
console.log(`A1 kham: Updated ${updated} rows to Lớp1`);
