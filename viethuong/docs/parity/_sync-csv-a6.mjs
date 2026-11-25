import fs from 'node:fs';

const csvPath = new URL('./winsoft-chuc-nang.csv', import.meta.url);
const text = fs.readFileSync(csvPath, 'utf8');
const lines = text.split(/\r?\n/);

/** A6 PTTT/VLTL/hẹn/CSKH/tiêm/ADR — Lớp1. */
const LOP1 = new Set([
  // PTTT / VLTL / YHCT
  'PTTT_ThucHien',
  'PTTT_EkipPTTT',
  'PTTT_TuongTrinh',
  'PTTT_ThuThuat',
  'PTTT_MauTuongTrinhPTTT',
  'ThuThuat',
  'SoThuThuat',
  'KBSo_PhauThuat',
  'VLTL_PTTT',
  'VLTL_ThucHien',
  'VLTL',
  'YHCT_ThucHien',
  'YHCT_PTTT',
  'YHCT',
  'YHCT_VLTL_ThucHien_Orthers',
  'HoSoNgoaiTru_YHCT',
  'YHCT_View_PhacDoHuyet',
  // Tiêm chủng
  'TiemChung_ThucHien',
  'TC_TiemChung',
  'TC_LichTC',
  'KB_TimVaccin',
  'ImmMenuTimes',
  // Hẹn khám
  'App_LichHenKB',
  'App_ChiTietHenKB',
  'Hen_QLyLichHen',
  'His_ChonBacSiLichLamViec',
  'His_View_DSHenKhamBenhOnline',
  'LichKhamBS',
  'KH_DSDangKyKham',
  // CSKH
  'CSKHListSendSMS',
  'KB_SendSMSContent',
  'KH_SendSMS',
  'EntryEmail',
  'HSBA_SendEmail',
  'KH_SendMail',
  'His_NguoiGioiThieu',
  'KB_RelationPatient',
  'MenuRelationPatient',
  'CSKH_DSBenhNhanTiepNhan',
  // ADR / ABC-VEN (cơ bản)
  'PatientsADR',
  'PhanTichADR',
  'PTADR',
  'SaiSotThuoc',
  'PhanTichABC',
  'PTABCbyValue',
  'PTABCVENbyValue',
  'PhanTichMaTranABCVEN',
  'PhanTichVenbyValue',
  'PTVenABC_PTABC',
  'PTVenABC_PTVenABC',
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
console.log(`A6: Updated ${updated} rows to Lớp1 (set size ${LOP1.size})`);
