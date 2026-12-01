/**
 * Mẫu in 01/KBCB — Bảng kê chi phí khám bệnh, chữa bệnh (WinSoft rptMauBV01Confirm_A4_New_QD697_BYT).
 * Dữ liệu lấy từ hồ sơ QĐ 130 (XML1 + XML2 + XML3) để bảng kê in ra khớp hồ sơ gửi giám định.
 */
import type { Qd130HoSo, Qd130Row } from '@viethuong/xml130';

/** Nhóm chi phí trên bảng kê ← MA_NHOM QĐ 130 */
export const BV01_GROUPS: { title: string; nhom: string[] }[] = [
  { title: '1. Khám bệnh', nhom: ['13'] },
  { title: '2. Ngày giường', nhom: ['14', '15', '16'] },
  { title: '3. Xét nghiệm', nhom: ['1'] },
  { title: '4. Chẩn đoán hình ảnh', nhom: ['2'] },
  { title: '5. Thăm dò chức năng', nhom: ['3'] },
  { title: '6. Thủ thuật, phẫu thuật', nhom: ['8', '18'] },
  { title: '7. Dịch vụ kỹ thuật thanh toán theo tỷ lệ', nhom: ['9'] },
  { title: '8. Máu, chế phẩm máu, vận chuyển máu', nhom: ['7', '17'] },
  { title: '9. Thuốc, dịch truyền', nhom: ['4', '5', '6'] },
  { title: '10. Vật tư y tế', nhom: ['10', '11'] },
  { title: '11. Vận chuyển người bệnh', nhom: ['12'] },
];

const DIGITS = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín'];

function readTriple(n: number, full: boolean): string {
  const tr = Math.floor(n / 100);
  const ch = Math.floor((n % 100) / 10);
  const dv = n % 10;
  const out: string[] = [];
  if (full || tr > 0) out.push(`${DIGITS[tr]} trăm`);
  if (ch > 1) out.push(`${DIGITS[ch]} mươi`);
  else if (ch === 1) out.push('mười');
  else if ((full || tr > 0) && dv > 0) out.push('linh');
  if (dv > 0) {
    if (dv === 1 && ch > 1) out.push('mốt');
    else if (dv === 5 && ch > 0) out.push('lăm');
    else if (dv === 4 && ch > 1) out.push('tư');
    else out.push(DIGITS[dv]);
  }
  return out.join(' ');
}

/** Đọc số tiền bằng chữ: 1250000 → "Một triệu hai trăm năm mươi nghìn đồng" */
export function soTienBangChu(amount: number): string {
  let n = Math.round(Math.abs(amount));
  if (n === 0) return 'Không đồng';
  const units = ['', ' nghìn', ' triệu', ' tỷ', ' nghìn tỷ', ' triệu tỷ'];
  const groups: number[] = [];
  while (n > 0) {
    groups.push(n % 1000);
    n = Math.floor(n / 1000);
  }
  const parts: string[] = [];
  for (let i = groups.length - 1; i >= 0; i--) {
    const g = groups[i];
    if (g === 0) continue;
    parts.push(readTriple(g, i < groups.length - 1) + units[i]);
  }
  const s = parts.join(' ').replace(/\s+/g, ' ').trim();
  return `${amount < 0 ? 'Âm ' : ''}${s.charAt(0).toUpperCase()}${s.slice(1)} đồng`;
}

const esc = (s: unknown): string =>
  String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const num = (v: unknown): number => (v == null || v === '' ? 0 : Number(v) || 0);
const vnd = (v: unknown): string => Math.round(num(v)).toLocaleString('vi-VN');
const sl = (v: unknown): string => {
  const n = num(v);
  return Number.isInteger(n) ? String(n) : n.toLocaleString('vi-VN', { maximumFractionDigits: 3 });
};

/** yyyyMMddHHmm → { gio, phut, ngay } */
function parts12(s: unknown): { gio: string; phut: string; ngay: string } {
  const v = String(s ?? '');
  if (v.length < 8) return { gio: '..', phut: '..', ngay: '../../....' };
  return { gio: v.slice(8, 10) || '..', phut: v.slice(10, 12) || '..', ngay: `${v.slice(6, 8)}/${v.slice(4, 6)}/${v.slice(0, 4)}` };
}
const d8 = (s: unknown): string => {
  const v = String(s ?? '');
  return v.length >= 8 ? `${v.slice(6, 8)}/${v.slice(4, 6)}/${v.slice(0, 4)}` : '';
};

export type Bv01PrintInput = {
  hoSo: Qd130HoSo;
  cskcbName: string;
  soYTe?: string;
  khoa?: string;
  tenNoiDkbd?: string;
  nguoiLap?: string;
  keToan?: string;
  /** Các khoản người bệnh phải trả khác (phụ thu chênh lệch giá…) */
  phuThu?: number;
  ngayIn?: Date;
};

type Line = {
  ten: string;
  dvt: string;
  sl: unknown;
  dgBv: unknown;
  dgBh: unknown;
  tlDv: unknown;
  ttBv: number;
  tlBh: unknown;
  ttBh: number;
  quy: number;
  khac: number;
  cct: number;
  tuTra: number;
  nhom: string;
};

function lineOf(r: Qd130Row, kind: 'XML2' | 'XML3'): Line {
  return {
    ten: String((kind === 'XML2' ? r.TEN_THUOC : r.TEN_DICH_VU || r.TEN_VAT_TU) ?? ''),
    dvt: String(r.DON_VI_TINH ?? ''),
    sl: r.SO_LUONG,
    dgBv: kind === 'XML2' ? r.DON_GIA : r.DON_GIA_BV,
    dgBh: kind === 'XML2' ? r.DON_GIA : r.DON_GIA_BH,
    tlDv: kind === 'XML2' ? 100 : r.TYLE_TT_DV,
    ttBv: num(r.THANH_TIEN_BV),
    tlBh: r.TYLE_TT_BH,
    ttBh: num(r.THANH_TIEN_BH),
    quy: num(r.T_BHTT),
    khac: num(r.T_NGUONKHAC),
    cct: num(r.T_BNCCT),
    tuTra: num(r.T_BNTT),
    nhom: String(r.MA_NHOM ?? ''),
  };
}

export function renderBv01Html(p: Bv01PrintInput): string {
  const x1 = p.hoSo.tables.XML1?.[0] || {};
  const lines = [
    ...(p.hoSo.tables.XML3 || []).map((r) => lineOf(r, 'XML3')),
    ...(p.hoSo.tables.XML2 || []).map((r) => lineOf(r, 'XML2')),
  ];
  const known = new Set(BV01_GROUPS.flatMap((g) => g.nhom));
  const groups = [...BV01_GROUPS, { title: '12. Khác', nhom: [] as string[] }]
    .map((g) => ({ ...g, lines: lines.filter((l) => (g.nhom.length ? g.nhom.includes(l.nhom) : !known.has(l.nhom))) }))
    .filter((g) => g.lines.length);
  const sum = (ls: Line[], k: 'ttBv' | 'ttBh' | 'quy' | 'khac' | 'cct' | 'tuTra'): number => ls.reduce((a, l) => a + l[k], 0);
  const row = (l: Line): string =>
    `<tr><td>${esc(l.ten)}</td><td class="c">${esc(l.dvt)}</td><td class="r">${sl(l.sl)}</td><td class="r">${vnd(l.dgBv)}</td><td class="r">${vnd(l.dgBh)}</td><td class="c">${esc(l.tlDv)}</td><td class="r">${vnd(l.ttBv)}</td><td class="c">${esc(l.tlBh)}</td><td class="r">${vnd(l.ttBh)}</td><td class="r">${vnd(l.quy)}</td><td class="r">${vnd(l.khac)}</td><td class="r">${vnd(l.cct)}</td><td class="r">${vnd(l.tuTra)}</td></tr>`;
  const totalRow = (label: string, ls: Line[], bold = false): string =>
    `<tr class="${bold ? 'b' : 'g'}"><td colspan="6">${esc(label)}</td><td class="r">${vnd(sum(ls, 'ttBv'))}</td><td></td><td class="r">${vnd(sum(ls, 'ttBh'))}</td><td class="r">${vnd(sum(ls, 'quy'))}</td><td class="r">${vnd(sum(ls, 'khac'))}</td><td class="r">${vnd(sum(ls, 'cct'))}</td><td class="r">${vnd(sum(ls, 'tuTra'))}</td></tr>`;
  const body = groups
    .map((g) => `<tr class="h"><td colspan="13">${esc(g.title)}</td></tr>${g.lines.map(row).join('')}${totalRow('Cộng', g.lines)}`)
    .join('');

  const tong = num(x1.T_TONGCHI_BV) || sum(lines, 'ttBv');
  const quy = num(x1.T_BHTT);
  const cct = num(x1.T_BNCCT);
  const tuTra = num(x1.T_BNTT);
  const khac = num(x1.T_NGUONKHAC);
  const phuThu = Math.round(p.phuThu || 0);
  const nbTra = cct + tuTra + phuThu;
  const vao = parts12(x1.NGAY_VAO);
  const ra = parts12(x1.NGAY_RA);
  const gioi = String(x1.GIOI_TINH) === '1' ? 'Nam' : String(x1.GIOI_TINH) === '2' ? 'Nữ' : 'Chưa xác định';
  const ns = String(x1.NGAY_SINH ?? '');
  const ngaySinh = ns.slice(4, 8) === '0000' ? ns.slice(0, 4) : d8(ns);
  const d = p.ngayIn || new Date();
  const muc = (p.hoSo.tables.XML2?.[0] || p.hoSo.tables.XML3?.[0])?.MUC_HUONG;

  return `<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><title>Bảng kê 01/KBCB ${esc(p.hoSo.maLk)}</title>
<style>
@page{size:A4 landscape;margin:8mm}
body{font-family:"Times New Roman",serif;font-size:12px;margin:0}
.top{display:flex;justify-content:space-between}
h1{text-align:center;font-size:16px;margin:6px 0 2px}
.sub{text-align:center;font-style:italic;margin-bottom:6px}
.sec{font-weight:bold;margin:6px 0 2px}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:1px 16px}
table{width:100%;border-collapse:collapse;margin-top:4px}
th,td{border:1px solid #000;padding:2px 3px;vertical-align:top}
th{font-weight:bold;text-align:center;font-size:11px}
td.r{text-align:right;white-space:nowrap} td.c{text-align:center}
tr.h td{font-weight:bold;background:#f2f2f2}
tr.g td{font-style:italic;font-weight:bold}
tr.b td{font-weight:bold}
.sign{display:grid;grid-template-columns:repeat(3,1fr);text-align:center;margin-top:10px}
.sign div{min-height:90px}
@media print{.noprint{display:none}}
</style></head><body>
<div class="top"><div>${esc(p.soYTe || '')}<br><b>${esc(p.cskcbName)}</b><br>Khoa: ${esc(p.khoa || '')} &nbsp; Mã khoa: ${esc(x1.MA_KHOA)}</div>
<div style="text-align:right">Mẫu số: <b>01/KBCB</b><br>Mã số người bệnh: ${esc(x1.MA_BN)}<br>Số khám bệnh: ${esc(p.hoSo.maLk)}</div></div>
<h1>BẢNG KÊ CHI PHÍ KHÁM BỆNH, CHỮA BỆNH</h1>
<div class="sec">I. Phần hành chính:</div>
<div>(1) Họ tên người bệnh: <b>${esc(String(x1.HO_TEN ?? '').toUpperCase())}</b>; Ngày, tháng, năm sinh: ${esc(ngaySinh)} &nbsp; (2) Giới tính: ${gioi}</div>
<div>(3) Địa chỉ hiện tại: ${esc(x1.DIA_CHI)} &nbsp; Mã khu vực (K1/K2/K3): ${esc(x1.MA_KHUVUC)}</div>
<div>(4) Mã thẻ BHYT: <b>${esc(x1.MA_THE_BHYT)}</b> &nbsp; Giá trị từ: ${d8(x1.GT_THE_TU)} đến: ${d8(x1.GT_THE_DEN)}</div>
<div>(5) Nơi đăng ký KBCB BHYT ban đầu: ${esc(p.tenNoiDkbd || '')} &nbsp; (6) Mã: ${esc(x1.MA_DKBD)}</div>
<div>(7) Đến khám: ${vao.gio} giờ ${vao.phut} phút, ngày ${vao.ngay} &nbsp; (8) Điều trị ngoại trú/ nội trú/ điều trị ban ngày từ: ${vao.gio} giờ ${vao.phut} phút, ngày ${vao.ngay}</div>
<div>(9) Kết thúc khám/ điều trị: ${ra.gio} giờ ${ra.phut} phút, ngày ${ra.ngay} &nbsp; Tổng số ngày điều trị: ${esc(x1.SO_NGAY_DTRI)} &nbsp; (10) Tình trạng ra viện: ${esc(x1.KET_QUA_DTRI)}</div>
<div>(11) Mã đối tượng đến KBCB: ${esc(x1.MA_DOITUONG_KCB)} &nbsp; Nơi chuyển người bệnh đến từ: ${esc(x1.MA_NOI_DI)} &nbsp; Chuyển người bệnh đến: ${esc(x1.MA_NOI_DEN)}</div>
<div>(12) Chẩn đoán bệnh chính: ${esc(x1.CHAN_DOAN_RV)} &nbsp; (13) Mã bệnh chính: <b>${esc(x1.MA_BENH_CHINH)}</b></div>
<div>(14) Bệnh kèm theo: &nbsp; (15) Mã bệnh kèm theo: ${esc(x1.MA_BENH_KT)}</div>
<div>(16) Thời điểm đủ 05 năm liên tục từ ngày: ${d8(x1.NAM_NAM_LIEN_TUC)} &nbsp; (17) Miễn cùng chi trả trong năm từ ngày: ${d8(x1.NGAY_MIEN_CCT)} &nbsp; (18) Mức hưởng: <b>${esc(muc ?? '')}%</b></div>
<div class="sec">II. Phần chi phí khám bệnh, chữa bệnh:</div>
<div>Mã thẻ BHYT: ${esc(x1.MA_THE_BHYT)} &nbsp; Giá trị từ ${d8(x1.GT_THE_TU)} đến ${d8(x1.GT_THE_DEN)} &nbsp; Mức hưởng ${esc(muc ?? '')}% (Chi phí khám chữa bệnh từ ngày ${vao.ngay} đến ngày ${ra.ngay})</div>
<table>
<thead>
<tr><th rowspan="2" style="width:22%">Nội dung</th><th rowspan="2">Đơn vị tính</th><th rowspan="2">Số lượng</th><th rowspan="2">Đơn giá BV (đồng)</th><th rowspan="2">Đơn giá BH (đồng)</th><th rowspan="2">Tỷ lệ TT theo DV (%)</th><th rowspan="2">Thành tiền BV (đồng)</th><th rowspan="2">Tỷ lệ TT BHYT (%)</th><th rowspan="2">Thành tiền BH (đồng)</th><th colspan="4">Nguồn thanh toán (đồng)</th></tr>
<tr><th>Quỹ BHYT</th><th>Khác</th><th>Người bệnh cùng chi trả</th><th>Người bệnh tự trả</th></tr>
<tr>${Array.from({ length: 13 }, (_, i) => `<th>(${i + 1})</th>`).join('')}</tr>
</thead>
<tbody>${body}${totalRow('Cộng: 1 + 2 + 3 + ...', lines, true)}</tbody>
</table>
<div style="margin-top:6px">Tổng chi phí lần khám bệnh/cả đợt điều trị (làm tròn đến đơn vị đồng): <b>${vnd(tong)}</b> đồng</div>
<div><i>(Viết bằng chữ: ${esc(soTienBangChu(tong))})</i></div>
<div>Trong đó, số tiền do:</div>
<div>&nbsp;- Quỹ BHYT thanh toán: <b>${vnd(quy)}</b> đồng</div>
<div>&nbsp;- Người bệnh trả, trong đó: <b>${vnd(nbTra)}</b> đồng</div>
<div>&nbsp;&nbsp;&nbsp;+ Cùng trả trong phạm vi BHYT: ${vnd(cct)} đồng</div>
<div>&nbsp;&nbsp;&nbsp;+ Các khoản phải trả khác: ${vnd(tuTra + phuThu)} đồng</div>
<div>&nbsp;- Nguồn khác: ${vnd(khac)} đồng</div>
<div class="sign">
<div><b>NGƯỜI LẬP BẢNG KÊ</b><br><i>(Ký, ghi rõ họ tên)</i><br><br><br><br>${esc(p.nguoiLap || '')}</div>
<div><b>KẾ TOÁN VIỆN PHÍ</b><br><i>(Ký, ghi rõ họ tên)</i><br><br><br><br>${esc(p.keToan || '')}</div>
<div>Ngày ${d.getDate()} tháng ${d.getMonth() + 1} năm ${d.getFullYear()}<br><b>XÁC NHẬN CỦA NGƯỜI BỆNH</b><br><i>(Ký, ghi rõ họ tên)</i><br><i>(Tôi đã nhận ....... phim ....... Xquang/CT/MRI)</i></div>
</div>
</body></html>`;
}
