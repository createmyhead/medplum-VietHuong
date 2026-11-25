import fs from 'node:fs';

const csvPath = new URL('./winsoft-chuc-nang.csv', import.meta.url);
const text = fs.readFileSync(csvPath, 'utf8');
const lines = text.split(/\r?\n/);

/** A4 BHYT / giám định / XML 130 — Lớp1 (màn HIS tương đương). */
const LOP1 = new Set([
  'BC_BHYT_19_20_21_79_80_TE',
  'BHYT_QD130_DanhSach_CheckIn',
  'BHYT_UploadHSGDBHYT',
  'BHYT_UploadHSGDBHYT_130',
  'ConfirmPatientBV01_KhamBenh_130',
  'ConfirmPatientBV01_VP_130',
  'ConfirmReportBV01_GDBH_130',
  'GDBH_CapNhatHSGuiGD',
  'GDBH_DanhSach',
  'GDBH_UploadALL',
  'GDBH_UploadALL_QD130',
  'GetHistoryPatients',
  'His_ChiPhiBHYTTra',
  'His_KiemTraThongTuyenBHYT',
  'His_ViewHistorySerialBHYT',
  'NhanTraBHYT',
  'BHYT_DSChinhSuaHSBA',
  'ConfirmPatientBV01_KhamBenh_130_DaInBV01',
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
console.log(`A4 BHYT: Updated ${updated} rows to Lớp1 (set size ${LOP1.size})`);
