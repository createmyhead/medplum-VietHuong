/**
 * Đánh dấu Lớp1 cho các mục WinSoft đã có màn/API trên HIS.
 * Không đánh Giống 100% (thiếu S2/S3).
 */
import fs from 'node:fs';

const csvPath = new URL('./winsoft-chuc-nang.csv', import.meta.url);
const text = fs.readFileSync(csvPath, 'utf8');
const lines = text.split(/\r?\n/);

/** Tên WinSoft → trạng thái mới */
const LOP1 = new Set([
  'ChangePass',
  'His_GioiHanPhong_Module',
  'His_Login',
  'His_MenuHIS',
  'His_PhanQuyen',
  'His_Staff',
  'His_ViTriNhanVien',
  'PhanQuyen',
  // config + DM (màn mới trong đợt này)
  'His_ThongTinPK',
  'ThongTinPK',
  'His_Config',
  'His_CauHinhHeThong',
  'ThongSoHeThong',
  'His_DMKhoaphong',
]);

const SKIP = new Set([
  // thành phần UI / test — giữ hoặc Không làm sau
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
console.log(`Updated ${updated} rows to Lớp1`);
