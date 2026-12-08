/**
 * Đợt 10 — sinh status/10-mau-in.json cho các dòng rpt* còn "Đang làm" từ kết quả kiểm tra tự động (mau-in-kiem-tra.json)
 * và trạng thái form WinSoft gọi mẫu (đường dẫn HIS mới của form đó). Dùng: node docs/parity/_sync-csv-mau-in.mjs → rồi _set-status.mjs.
 */
import fs from 'node:fs';

const kt = JSON.parse(fs.readFileSync(new URL('./mau-in-kiem-tra.json', import.meta.url), 'utf8')).layouts;
const raw = fs.readFileSync(new URL('./winsoft-chuc-nang-v2.csv', import.meta.url), 'utf8').replace(/^\uFEFF/, '');
const lines = raw.split(/\r?\n/);
const key = (l) => l.slice(0, l.indexOf(','));
const route = new Map();
for (const l of lines) {
  const m = /Đã làm — HIS mới: (\/[^\s,;"()]+)/.exec(l);
  if (m) route.set(key(l), m[1]);
}
// Ngoại lệ có màn HIS riêng thay cho mẫu tự chuyển
const RIENG = {
  rptCLS_SieuAm_Hinh_GiayNhiet: 'Đã làm — HIS mới: /cls/cdha/:id → nút “In giấy nhiệt” (ảnh siêu âm khổ ≈ 92 × 165 mm, mỗi ảnh một khung, tên BN + ngày); WinSoft dựng ảnh lúc chạy nên bố cục tự chuyển rỗng',
  rptDMChanDoan: 'Không cần (mẫu rỗng trong WinSoft — không có điều khiển / trường; DM chẩn đoán theo phòng in bằng In Grid tại /dmc/cd-theo-bs)',
};
const out = {};
let n = 0;
for (const l of lines) {
  const k = key(l);
  if (!/^rpt/.test(k) || !/Đang làm/.test(l)) continue;
  n++;
  if (RIENG[k]) {
    out[k] = RIENG[k];
    continue;
  }
  const v = kt[k];
  if (!v) {
    out[k] = 'Đang làm (không thấy bố cục trong winsoft-print-layouts.json)';
    continue;
  }
  if (!v.pass) {
    out[k] = `Đang làm (kiểm tra tự động chưa đạt: ${v.err || (v.empty ? 'bố cục rỗng' : `thiếu trường ${v.missing.join(', ')}`)})`;
    continue;
  }
  const r = (v.forms || []).map((f) => route.get(f)).filter(Boolean);
  const noi = r.length ? `in từ ${[...new Set(r)].slice(0, 3).join(', ')} (form ${v.forms.slice(0, 2).join(', ')}${v.forms.length > 2 ? '…' : ''})` : 'không form WinSoft nào gọi trực tiếp (biến thể chọn theo cấu hình khổ / mẫu)';
  out[k] = `Đã làm — HIS mới: /bao-cao/mau-in-winsoft (bố cục ${v.paper} tự chuyển, kiểm tra tự động dựng đủ ${v.fields} trường / ${v.labels} nhãn${v.hidden ? `, ${v.hidden} trường ẩn như WinSoft` : ''}; ${noi}; “In theo mẫu WinSoft” dùng số liệu WinSoft chỉ đọc — đối chiếu bản in giấy khi chạy với DB thật)`;
}
fs.writeFileSync(new URL('./status/10-mau-in.json', import.meta.url), JSON.stringify(out, null, 1));
const c = Object.values(out).reduce((a, s) => ((a[s.split(' ')[0] + (s.startsWith('Đã') ? '' : '')] = (a[s.split(' ')[0]] || 0) + 1), a), {});
console.log(`${n} dòng rpt*`, c);
