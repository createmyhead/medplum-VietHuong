import fs from 'node:fs';

const csvPath = new URL('./winsoft-chuc-nang.csv', import.meta.url);
const text = fs.readFileSync(csvPath, 'utf8');
const lines = text.split(/\r?\n/);

const LOP1 = new Set([
  'Lab_DanhSachLayMau_KQ',
  'Lab_LayMau_KetQua_New',
  'Lab_HenTraKetQua',
  'Lab_DMOngChuaMau',
  'Lab_MapMachine',
  'Lab_PopLabResult',
  'Lab_ThongSoXN',
  'KBSoXetNghiem',
  'NhapKQXN',
  'SoXN',
  'XN_DSLayMau_KQ',
  'XN_KetQua',
  'XN_LayMau',
  'XN_LayMau_KetQua',
  'DMOngChuaMau',
  'Machine',
  'ThongSoXN',
  'CapTure',
  'CaptureDocument',
  'CapturePatient',
  'ChonPhong_MayThucHien',
  'His_MauMoTa',
  'KBSoCDHA',
  'Pacs_DienTim_TDCN',
  'Pacs_NoiSoiGeneral',
  'Pacs_SieuAmGeneral',
  'Pacs_XQuang',
  'ViewImage',
  'CDHA_DienTim',
  'CDHA_NoiSoi',
  'CDHA_SieuAm',
  'CDHA_XQuang',
  'MauMoTa',
  'SoCDHA',
  'Lab_MapDichVu_OngMau',
  'DMMapSample_DV',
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
console.log(`A2 CLS: Updated ${updated} rows to Lớp1`);
