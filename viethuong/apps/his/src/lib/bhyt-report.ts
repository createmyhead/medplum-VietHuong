/**
 * Hiển thị / in / xuất báo cáo BHYT 19, 20, 21, 79a, 80a từ kết quả SP WinSoft (cột động).
 */
export type ReportRow = Record<string, unknown>;

/** Tiêu đề cột theo tên trường SP WinSoft (rptBM19/20_3360/21_3360/79a/79a_TH/80a). */
export const REPORT_CAPTIONS: Record<string, string> = {
  STT: 'STT',
  STTBCBHYT: 'Mã hoạt chất / STT',
  ItemName: 'Tên thuốc / VTYT',
  ItemName_XML: 'Tên theo BYT',
  ActiceName: 'Hoạt chất',
  UsageName: 'Đường dùng',
  Hamluong: 'Hàm lượng',
  UnitOfMeasureName: 'ĐVT',
  Quantity: 'Số lượng',
  ServicePrice: 'Đơn giá',
  ServicePrice_BV: 'Đơn giá BV',
  UnitPrice: 'Giá BHYT',
  Amount: 'Thành tiền',
  TotalAmount: 'Thành tiền',
  Amount_BHYTPay: 'BHYT thanh toán',
  Rate_BHYT: 'Tỷ lệ TT',
  NhomTCKT: 'Nhóm TCKT',
  SODKGP: 'Số ĐK / GP',
  MaDauThau: 'Mã đấu thầu',
  TenDonViThau: 'Đơn vị trúng thầu',
  NgayHieuLuc: 'Ngày hiệu lực',
  DangBaoChe: 'Dạng bào chế',
  DangTrinhBay: 'Quy cách',
  ProducerName: 'Hãng SX',
  CountryName: 'Nước SX',
  KCBBDName: 'Nơi ĐK KCB BĐ',
  nhom_thuoc: 'Nhóm thuốc',
  ServiceGroupName: 'Nhóm dịch vụ',
  Ma_TT37: 'Mã TT37',
  Ten_TT37: 'Tên TT37',
  MaTT43_50: 'Mã TT43/50',
  TenTT43_50: 'Tên TT43/50',
  mabn: 'Mã BN',
  hoten: 'Họ tên',
  namsinh: 'Năm sinh',
  namsinhnam: 'NS nam',
  namsinhnu: 'NS nữ',
  gioitinh: 'Giới',
  mathebhyt: 'Mã thẻ BHYT',
  madkbd: 'Mã ĐKBĐ',
  icd10: 'Mã bệnh',
  cdbd: 'Chẩn đoán',
  icd10_name: 'Tên bệnh',
  icd10_kt: 'Bệnh kèm',
  ten_icd10_kt: 'Tên bệnh kèm',
  diachi: 'Địa chỉ',
  tungay: 'Thẻ từ',
  dengay: 'Thẻ đến',
  ngay_vao: 'Ngày vào',
  ngay_ra: 'Ngày ra',
  songaydieutri: 'Số ngày ĐT',
  ma_ly_do: 'Lý do vv',
  soluong: 'Số lượt',
  tongtien: 'Tổng cộng',
  xn: 'Xét nghiệm',
  cdha: 'CĐHA - TDCN',
  thuoc: 'Thuốc',
  mau: 'Máu',
  tt_pt: 'Thủ thuật - PT',
  vtyt: 'VTYT',
  dvktc_tile: 'DVKT tỷ lệ',
  thuoc_tile: 'Thuốc tỷ lệ',
  vtyt_tile: 'VTYT tỷ lệ',
  kcb: 'Tiền khám',
  vc: 'Vận chuyển',
  bncct: 'BN cùng chi trả',
  bhyt_tt: 'BHYT thanh toán',
  cpngoai: 'Ngoài quỹ',
  syt_tt: 'Nguồn khác (SYT)',
  nhom: 'Nhóm',
  DungTuyen: 'Đúng tuyến',
  namqt: 'Năm QT',
  thangqt: 'Tháng QT',
  makhoa: 'Mã khoa',
  maloaikcb: 'Loại KCB',
  macskcb: 'Mã CSKCB',
  makv: 'Khu vực',
  Ma_QuyenLoi: 'Mã quyền lợi',
};

export const caption = (c: string): string => REPORT_CAPTIONS[c] || c;

/** Cột tiền / số lượng được cộng tổng (không cộng đơn giá, năm, mã). */
export function isSumColumn(col: string, rows: ReportRow[]): boolean {
  if (/price|dongia|^rate|^stt|^nam|namsinh|^thang|^ma(?!u$)|code|^ngay|^nhom|tuyen/i.test(col)) return false;
  if (!/amount|tien|^xn$|cdha|thuoc|^mau$|tt_pt|vtyt|_tile$|^kcb$|^vc$|bncct|bhyt_tt|cpngoai|syt_tt|quantity|soluong|tquy|tnguon|chiphi|tngay|ttutra|bhytpay/i.test(col)) return false;
  return rows.some((r) => typeof r[col] === 'number');
}

export function reportTotals(columns: string[], rows: ReportRow[]): Record<string, number> {
  const t: Record<string, number> = {};
  for (const c of columns) {
    if (!isSumColumn(c, rows)) continue;
    t[c] = rows.reduce((a, r) => a + (Number(r[c]) || 0), 0);
  }
  return t;
}

export function fmtCell(v: unknown): string {
  if (v == null) return '';
  if (typeof v === 'number') return Number.isInteger(v) ? v.toLocaleString('vi-VN') : v.toLocaleString('vi-VN', { maximumFractionDigits: 3 });
  if (v instanceof Date) return v.toLocaleDateString('vi-VN');
  const s = String(v);
  // ISO datetime từ mssql → dd/MM/yyyy
  const m = /^(\d{4})-(\d{2})-(\d{2})T/.exec(s);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : s;
}

const esc = (s: string): string => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] as string);

export function renderReportHtml(p: {
  title: string;
  cskcbName: string;
  maCskcb?: string;
  ky: string;
  columns: string[];
  rows: ReportRow[];
}): string {
  const totals = reportTotals(p.columns, p.rows);
  const head = p.columns.map((c) => `<th>${esc(caption(c))}</th>`).join('');
  const body = p.rows
    .map((r) => `<tr>${p.columns.map((c) => `<td class="${typeof r[c] === 'number' ? 'n' : ''}">${esc(fmtCell(r[c]))}</td>`).join('')}</tr>`)
    .join('');
  const foot = Object.keys(totals).length
    ? `<tr class="t">${p.columns.map((c, i) => `<td class="n">${i === 0 ? 'Tổng cộng' : c in totals ? esc(fmtCell(totals[c])) : ''}</td>`).join('')}</tr>`
    : '';
  return `<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><title>${esc(p.title)}</title>
<style>
@page { size: A4 landscape; margin: 10mm; }
body { font-family: 'Times New Roman', serif; font-size: 11pt; }
.h { display: flex; justify-content: space-between; }
h1 { text-align: center; font-size: 14pt; margin: 8px 0 2px; }
.k { text-align: center; margin-bottom: 8px; }
table { border-collapse: collapse; width: 100%; font-size: 9pt; }
th, td { border: 1px solid #000; padding: 2px 3px; vertical-align: top; }
th { background: #eee; }
td.n { text-align: right; white-space: nowrap; }
tr.t td { font-weight: bold; }
.s { display: flex; justify-content: space-around; margin-top: 18px; text-align: center; }
</style></head><body>
<div class="h"><div><b>${esc(p.cskcbName)}</b><br/>Mã CSKCB: ${esc(p.maCskcb || '')}</div><div style="text-align:center"><b>CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</b><br/>Độc lập - Tự do - Hạnh phúc</div></div>
<h1>${esc(p.title.toUpperCase())}</h1>
<div class="k">${esc(p.ky)}</div>
<table><thead><tr>${head}</tr></thead><tbody>${body}${foot}</tbody></table>
<div class="s"><div><b>Người lập biểu</b><br/><i>(Ký, họ tên)</i></div><div><b>Kế toán</b><br/><i>(Ký, họ tên)</i></div><div><b>Thủ trưởng đơn vị</b><br/><i>(Ký, họ tên, đóng dấu)</i></div></div>
<script>window.onload = () => setTimeout(() => window.print(), 300);</script>
</body></html>`;
}

export function reportCsvRows(columns: string[], rows: ReportRow[]): (string | number)[][] {
  return rows.map((r) => columns.map((c) => (typeof r[c] === 'number' ? (r[c] as number) : fmtCell(r[c]))));
}
