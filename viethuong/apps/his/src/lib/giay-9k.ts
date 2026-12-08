/**
 * Đợt 9k — giấy chuyển tuyến / giấy nghỉ việc hưởng BHXH (core /gcn/*) và theo dõi sinh tồn (Observation vital-signs).
 * Hàm thuần (số ngày nghỉ, kiểm tra, bảng sinh tồn, mẫu in) để kiểm thử không cần máy chủ.
 */
import type { Observation } from '@medplum/fhirtypes';
import { coreReq } from './core-api';

export type LoaiGiay = 'chuyen-tuyen' | 'nghi-bhxh';
export type GiayData = Record<string, string | number | undefined>;
export type GiayRow = {
  id: string;
  loai: LoaiGiay;
  so: string;
  encounter_ref: string;
  patient_ref: string | null;
  ho_ten: string;
  ngay: string;
  tu_ngay: string | null;
  den_ngay: string | null;
  so_ngay: number | null;
  data: GiayData;
  status: 'hieu-luc' | 'huy';
  ly_do_huy: string | null;
  lan_in: number;
  in_luc: string | null;
  in_boi: string | null;
  gui_cong: string | null;
  created_by: string | null;
  created_at: string;
};
export type GiayIn = { loai: LoaiGiay; id?: string; encounterRef: string; patientRef?: string; hoTen: string; ngay?: string; data: GiayData };

const qs = (o: Record<string, string | undefined>): string =>
  Object.entries(o)
    .filter(([, v]) => v != null && v !== '')
    .map(([k, v]) => `${k}=${encodeURIComponent(v as string)}`)
    .join('&');

export const gcnDs = (c: string, loai: LoaiGiay, from: string, to: string, q?: string, huy?: boolean): Promise<{ rows: GiayRow[] }> =>
  coreReq('GET', `/gcn/ds?${qs({ cskcbCode: c, loai, from, to, q, huy: huy ? '1' : undefined })}`);
export const gcnGet = (c: string, id: string): Promise<GiayRow> => coreReq('GET', `/gcn/get?${qs({ cskcbCode: c, id })}`);
export const gcnSave = (c: string, b: GiayIn): Promise<GiayRow> => coreReq('POST', '/gcn/save', { cskcbCode: c, ...b });
export const gcnIn = (c: string, id: string): Promise<GiayRow> => coreReq('POST', '/gcn/in', { cskcbCode: c, id });
export const gcnHuy = (c: string, id: string, lyDo: string): Promise<{ ok: boolean }> => coreReq('POST', '/gcn/huy', { cskcbCode: c, id, lyDo });
export const gcnGui = (c: string, id: string, ketQua: string): Promise<{ ok: boolean }> => coreReq('POST', '/gcn/gui', { cskcbCode: c, id, ketQua });

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const ms = (d: string): number => Date.parse(`${d}T00:00:00Z`);
/** Số ngày nghỉ (tính cả hai đầu); 0 khi ngày sai. */
export function soNgayNghi(tu?: string, den?: string): number {
  if (!tu || !den || !DAY.test(tu) || !DAY.test(den) || tu > den) return 0;
  return Math.round((ms(den) - ms(tu)) / 86400000) + 1;
}
/** Đến ngày từ từ ngày + số ngày nghỉ. */
export function denNgayTu(tu: string, soNgay: number): string {
  if (!DAY.test(tu) || !(soNgay > 0)) return '';
  return new Date(ms(tu) + (Math.floor(soNgay) - 1) * 86400000).toISOString().slice(0, 10);
}
/** Kiểm tra phía máy trạm (máy chủ kiểm tra lại); trả danh sách lỗi. */
export function kiemTraGiayClient(loai: LoaiGiay, d: GiayData): string[] {
  const loi: string[] = [];
  if (!String(d.chanDoan ?? '').trim()) loi.push('Nhập chẩn đoán');
  if (loai === 'chuyen-tuyen') {
    if (!/^\d{5}$/.test(String(d.noiDen ?? ''))) loi.push('Mã cơ sở KCB chuyển đến gồm 5 số');
    if (!d.lyDo) loi.push('Chọn lý do chuyển');
    if (!d.ngayGio) loi.push('Nhập ngày, giờ chuyển');
  } else {
    const n = soNgayNghi(String(d.tuNgay ?? ''), String(d.denNgay ?? ''));
    if (!n) loi.push('Nhập nghỉ từ ngày / đến ngày hợp lệ');
    else if (n > 30) loi.push('Ngoại trú tối đa 30 ngày mỗi lần');
    if (!String(d.ppDieuTri ?? '').trim()) loi.push('Nhập phương pháp điều trị');
    if (d.soBhxh && !/^\d{10}$/.test(String(d.soBhxh))) loi.push('Số sổ BHXH gồm 10 số');
  }
  return loi;
}

// ------------------------------ Sinh tồn ------------------------------
export type SinhTonRow = { key: string; thoiGian: string; mach?: number; nhietDo?: number; huyetAp?: string; tamThu?: number; tamTruong?: number; nhipTho?: number; cao?: number; nang?: number; vongNguc?: number; spo2?: number; bmi?: number; nguoiDo?: string };
const CODE: Record<string, keyof SinhTonRow> = { '8867-4': 'mach', '8310-5': 'nhietDo', '9279-1': 'nhipTho', '8302-2': 'cao', '29463-7': 'nang', '8280-0': 'vongNguc', '2708-6': 'spo2' };
export const LOINC_VONG_NGUC = '8280-0';

/** Gom Observation sinh hiệu theo thời điểm đo (cùng phút) thành dòng bảng theo dõi, mới nhất trước. */
export function bangSinhTon(obs: Observation[]): SinhTonRow[] {
  const m = new Map<string, SinhTonRow>();
  for (const o of obs) {
    if (o.status === 'entered-in-error') continue;
    const t = o.effectiveDateTime || o.issued || '';
    if (!t) continue;
    const key = t.slice(0, 16);
    const r = m.get(key) || { key, thoiGian: t };
    const code = o.code?.coding?.find((c) => c.system === 'http://loinc.org')?.code || '';
    if (code === '85354-9') {
      const comp = (c: string): number | undefined => o.component?.find((x) => x.code?.coding?.some((y) => y.code === c))?.valueQuantity?.value;
      r.tamThu = comp('8480-6');
      r.tamTruong = comp('8462-4');
      if (r.tamThu != null && r.tamTruong != null) r.huyetAp = `${r.tamThu}/${r.tamTruong}`;
    } else if (CODE[code] && o.valueQuantity?.value != null) {
      (r as Record<string, unknown>)[CODE[code]] = o.valueQuantity.value;
    }
    const nd = o.performer?.[0]?.display;
    if (nd && !r.nguoiDo) r.nguoiDo = nd;
    m.set(key, r);
  }
  const rows = [...m.values()].sort((a, b) => (a.key < b.key ? 1 : -1));
  for (const r of rows) if (r.cao && r.nang) r.bmi = Math.round((r.nang / (r.cao / 100) ** 2) * 10) / 10;
  return rows;
}

/** Cảnh báo ngoài ngưỡng người lớn (gợi ý, không chặn). */
export function canhBaoSinhTon(r: SinhTonRow): string[] {
  const w: string[] = [];
  if (r.mach != null && (r.mach < 50 || r.mach > 120)) w.push('Mạch');
  if (r.nhietDo != null && (r.nhietDo < 35 || r.nhietDo >= 38.5)) w.push('Nhiệt độ');
  if (r.tamThu != null && (r.tamThu < 90 || r.tamThu >= 160)) w.push('Huyết áp');
  if (r.nhipTho != null && (r.nhipTho < 10 || r.nhipTho > 30)) w.push('Nhịp thở');
  if (r.spo2 != null && r.spo2 < 92) w.push('SpO2');
  return w;
}

/** Biểu đồ sinh hiệu (SVG): mạch (đỏ, 40–160) và nhiệt độ (xanh, 35–41) theo thời gian, cũ → mới. */
export function svgBieuDoSinhHieu(rows: SinhTonRow[], w = 720, h = 260): string {
  const pts = [...rows].reverse().filter((r) => r.mach != null || r.nhietDo != null);
  const L = 40;
  const R = 40;
  const T = 16;
  const B = 40;
  const iw = w - L - R;
  const ih = h - T - B;
  const x = (i: number): number => L + (pts.length <= 1 ? iw / 2 : (i * iw) / (pts.length - 1));
  const yM = (v: number): number => T + ih - ((Math.min(160, Math.max(40, v)) - 40) / 120) * ih;
  const yT = (v: number): number => T + ih - ((Math.min(41, Math.max(35, v)) - 35) / 6) * ih;
  const line = (f: (r: SinhTonRow) => number | undefined, y: (v: number) => number, color: string): string => {
    const p = pts.map((r, i) => [i, f(r)] as const).filter(([, v]) => v != null) as [number, number][];
    if (!p.length) return '';
    return `<polyline fill="none" stroke="${color}" stroke-width="1.5" points="${p.map(([i, v]) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ')}"/>${p.map(([i, v]) => `<circle cx="${x(i).toFixed(1)}" cy="${y(v).toFixed(1)}" r="2.5" fill="${color}"><title>${v}</title></circle>`).join('')}`;
  };
  let grid = '';
  for (let k = 0; k <= 6; k++) {
    const yy = T + (k * ih) / 6;
    grid += `<line x1="${L}" x2="${w - R}" y1="${yy}" y2="${yy}" stroke="#ddd"/><text x="${L - 4}" y="${yy + 3}" font-size="9" text-anchor="end" fill="#c00">${160 - k * 20}</text><text x="${w - R + 4}" y="${yy + 3}" font-size="9" fill="#06c">${41 - k}</text>`;
  }
  const lbl = pts.map((r, i) => `<text x="${x(i).toFixed(1)}" y="${h - B + 14}" font-size="8" text-anchor="middle">${r.thoiGian.slice(8, 10)}/${r.thoiGian.slice(5, 7)} ${r.thoiGian.slice(11, 16)}</text>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" font-family="Arial">${grid}${line((r) => r.mach, yM, '#c00')}${line((r) => r.nhietDo, yT, '#06c')}${lbl}<text x="${L}" y="${h - 6}" font-size="10" fill="#c00">— Mạch (l/p)</text><text x="${L + 90}" y="${h - 6}" font-size="10" fill="#06c">— Nhiệt độ (°C)</text></svg>`;
}

// ------------------------------ Mẫu in ------------------------------
const esc = (s: unknown): string => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] as string);
const dmy = (s?: string | null): string => (s ? s.slice(0, 10).split('-').reverse().join('/') : '');
const ngayChu = (s: string): string => `ngày ${s.slice(8, 10)} tháng ${s.slice(5, 7)} năm ${s.slice(0, 4)}`;
export type DonVi = { tenBv: string; maBv: string; diaChi?: string; soYTe?: string; thuTruong?: string };
const css = `<style>body{font-family:'Times New Roman';font-size:13pt;margin:16px 28px}td{vertical-align:top}.c{text-align:center}.b{font-weight:bold}.i{font-style:italic}p{margin:3px 0}</style>`;
const head = (dv: DonVi, so: string, mau: string): string =>
  `<table width="100%"><tr><td class="c" width="45%">${esc(dv.soYTe || 'SỞ Y TẾ')}<br/><b>${esc(dv.tenBv)}</b><br/>Mã CSKCB: ${esc(dv.maBv)}<br/>Số: ${esc(so)}</td><td class="c"><b>CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</b><br/><u>Độc lập - Tự do - Hạnh phúc</u><br/><span class="i">${esc(mau)}</span></td></tr></table>`;

export function htmlGiayChuyenTuyen(g: Pick<GiayRow, 'so' | 'ho_ten' | 'ngay' | 'data'>, dv: DonVi): string {
  const d = g.data;
  const p = (k: string, v: unknown): string => `<p>${k}: ${esc(v)}</p>`;
  return `<html><head><meta charset="utf-8"/>${css}</head><body>${head(dv, g.so, 'Mẫu số 06 — Phụ lục XIII TT 14/2024/TT-BYT')}
<h3 class="c">GIẤY CHUYỂN CƠ SỞ KHÁM BỆNH, CHỮA BỆNH BẢO HIỂM Y TẾ</h3>
<p>Kính gửi: <b>${esc(d.tenNoiDen || '')}</b> (mã ${esc(d.noiDen)})</p>
<p>Cơ sở KCB ${esc(dv.tenBv)} trân trọng giới thiệu:</p>
${p('Họ và tên người bệnh', g.ho_ten)}${p('Ngày sinh', dmy(String(d.ngaySinh || '')) || d.namSinh || '')}${p('Giới tính', d.gioiTinh || '')}
${p('Địa chỉ', d.diaChi || '')}${p('Số thẻ BHYT', d.theBhyt || '')}${p('Hạn sử dụng', d.hanThe || '')}
${p('Đã được khám bệnh, điều trị tại', `${dv.tenBv} từ ${dmy(String(d.tuNgay || g.ngay))} đến ${dmy(String(d.ngayGio || '').slice(0, 10))}`)}
<p class="b">TÓM TẮT BỆNH ÁN</p>
${p('Dấu hiệu lâm sàng', d.dauHieuLs || '')}${p('Kết quả xét nghiệm, cận lâm sàng', d.ketQuaCls || '')}
${p('Chẩn đoán', `${d.chanDoan || ''}${d.icd ? ` (${d.icd})` : ''}`)}${p('Phương pháp, thủ thuật, kỹ thuật, thuốc đã sử dụng', d.ppDaDung || '')}
${p('Tình trạng người bệnh lúc chuyển tuyến', d.tinhTrang || '')}
<p>Lí do chuyển tuyến: ${d.lyDo === 'du-dieu-kien' ? '☒' : '☐'} 1. Đủ điều kiện chuyển tuyến &nbsp; ${d.lyDo === 'theo-yeu-cau' ? '☒' : '☐'} 2. Theo yêu cầu của người bệnh hoặc người đại diện hợp pháp</p>
${p('Hướng điều trị', d.huongDieuTri || '')}${p('Chuyển tuyến hồi', `${String(d.ngayGio || '').slice(11, 16)} ${dmy(String(d.ngayGio || '').slice(0, 10))}`)}
${p('Phương tiện vận chuyển', d.phuongTien || '')}${p('Họ tên, chức danh, trình độ chuyên môn của người hộ tống', d.hoTong || '')}
<table width="100%" style="margin-top:12px"><tr><td class="c" width="50%"><b>Y, BÁC SĨ KHÁM, ĐIỀU TRỊ</b><br/><span class="i">(Ký và ghi rõ họ tên)</span><br/><br/><br/><br/>${esc(d.bacSi || '')}</td><td class="c"><span class="i">${ngayChu(g.ngay)}</span><br/><b>NGƯỜI CÓ THẨM QUYỀN CHUYỂN TUYẾN</b><br/><span class="i">(Ký tên, đóng dấu)</span><br/><br/><br/><br/>${esc(d.thuTruong || dv.thuTruong || '')}</td></tr></table>
</body></html>`;
}

/** Giấy chứng nhận nghỉ việc hưởng BHXH (mẫu số 01 kèm TT 18/2022/TT-BYT); Liên 1 lưu, Liên 2 giao người bệnh. */
export function htmlGiayNghiBhxh(g: Pick<GiayRow, 'so' | 'ho_ten' | 'ngay' | 'data' | 'tu_ngay' | 'den_ngay' | 'so_ngay'>, dv: DonVi, lien: 1 | 2 | 'ca-hai' = 'ca-hai'): string {
  const d = g.data;
  const p = (k: string, v: unknown): string => `<p>${k}: ${esc(v)}</p>`;
  const one = (l: 1 | 2): string => `<div style="page-break-after:always">${head(dv, g.so, `Mẫu số 01 — TT 18/2022/TT-BYT · Liên ${l}${l === 1 ? ' (lưu)' : ' (giao người bệnh)'}`)}
<p class="c">Serial: ${esc(d.serial || '')} &nbsp; Số: ${esc(g.so)}</p>
<h3 class="c">GIẤY CHỨNG NHẬN NGHỈ VIỆC HƯỞNG BẢO HIỂM XÃ HỘI</h3>
<p class="c i">Liên số ${l}</p>
${p('I. Thông tin người bệnh — Họ và tên', g.ho_ten)}${p('Ngày sinh', dmy(String(d.ngaySinh || '')))}${p('Mã số BHXH / Số thẻ BHYT', `${d.soBhxh || ''}${d.theBhyt ? ` / ${d.theBhyt}` : ''}`)}
${p('Số CCCD / CMND', `${d.cccd || ''}${d.ngayCap ? ` cấp ngày ${dmy(String(d.ngayCap))}` : ''}${d.noiCap ? ` tại ${d.noiCap}` : ''}`)}
${p('Đơn vị làm việc', `${d.donVi || ''}${d.maDonVi ? ` (mã ${d.maDonVi})` : ''}`)}
${d.tenCha || d.tenMe ? p('Họ tên cha / mẹ (trường hợp trẻ em dưới 7 tuổi)', [d.tenCha, d.tenMe].filter(Boolean).join(' / ')) : ''}
${p('II. Chẩn đoán và phương pháp điều trị', `${d.chanDoan || ''}${d.icd ? ` (${d.icd})` : ''}; ${d.ppDieuTri || ''}`)}
<p>III. Số ngày cho nghỉ: <b>${esc(g.so_ngay)}</b> ngày (từ ngày ${dmy(g.tu_ngay)} đến hết ngày ${dmy(g.den_ngay)})</p>
<table width="100%" style="margin-top:12px"><tr><td class="c" width="50%"><b>XÁC NHẬN CỦA THỦ TRƯỞNG ĐƠN VỊ</b><br/><span class="i">(Ký, ghi rõ họ tên, đóng dấu)</span><br/><br/><br/><br/>${esc(d.thuTruong || dv.thuTruong || '')}</td><td class="c"><span class="i">${ngayChu(g.ngay)}</span><br/><b>Y, BÁC SĨ KHÁM, CHỮA BỆNH</b><br/><span class="i">(Ký, ghi rõ họ tên)</span><br/><br/><br/><br/>${esc(d.bacSi || '')}</td></tr></table></div>`;
  return `<html><head><meta charset="utf-8"/>${css}</head><body>${lien === 'ca-hai' ? one(1) + one(2) : one(lien)}</body></html>`;
}

export function htmlPhieuSinhTon(hoTen: string, info: string, rows: SinhTonRow[], dv: DonVi): string {
  const tr = rows
    .map((r) => `<tr><td>${dmy(r.thoiGian)} ${r.thoiGian.slice(11, 16)}</td><td>${r.mach ?? ''}</td><td>${r.nhietDo ?? ''}</td><td>${r.huyetAp ?? ''}</td><td>${r.nhipTho ?? ''}</td><td>${r.cao ?? ''}</td><td>${r.nang ?? ''}</td><td>${r.vongNguc ?? ''}</td><td>${r.spo2 ?? ''}</td><td>${r.bmi ?? ''}</td><td>${esc(r.nguoiDo || '')}</td></tr>`)
    .join('');
  return `<html><head><meta charset="utf-8"/><style>body{font-family:'Times New Roman';font-size:12pt;margin:16px}table.g{border-collapse:collapse;width:100%}table.g td,table.g th{border:1px solid #000;padding:2px 4px;text-align:center}</style></head><body>
<p><b>${esc(dv.tenBv)}</b></p><h3 style="text-align:center">PHIẾU THEO DÕI CHỨC NĂNG SỐNG</h3><p>Họ tên: <b>${esc(hoTen)}</b> ${esc(info)}</p>
<div style="text-align:center">${svgBieuDoSinhHieu(rows)}</div>
<table class="g"><tr><th>Ngày giờ</th><th>Mạch</th><th>N.Độ</th><th>H.Áp</th><th>N.Thở</th><th>Cao</th><th>Nặng</th><th>Vòng ngực</th><th>SpO2</th><th>BMI</th><th>Y tá / ĐD</th></tr>${tr}</table></body></html>`;
}

// ------------------------------ Chi tiết điều trị (frmKB_ChiTietDieuTriBN) ------------------------------
export type DvDong = { id: string; ten: string; sl: number; donGia: number; trangThai: string; bsCd: string; bsCdRef?: string; ngayCd: string; bsTh: string; bsThRef?: string; ngayTh: string; daThu: boolean };
const TT_SR: Record<string, string> = { draft: 'Nháp', active: 'Chờ thực hiện', 'on-hold': 'Chờ hẹn', completed: 'Đã thực hiện', revoked: 'Hủy', 'entered-in-error': 'Hủy' };
/** Dòng dịch vụ từ ServiceRequest (+ ChargeItem liên kết). */
export function dongDichVu(sr: import('@medplum/fhirtypes').ServiceRequest, ch?: import('@medplum/fhirtypes').ChargeItem): DvDong {
  const sl = ch?.quantity?.value ?? 1;
  return {
    id: sr.id || '',
    ten: sr.code?.text || sr.code?.coding?.[0]?.display || '',
    sl,
    donGia: ch?.priceOverride?.value ?? 0,
    trangThai: TT_SR[sr.status] || sr.status,
    bsCd: sr.requester?.display || '',
    bsCdRef: sr.requester?.reference,
    ngayCd: sr.authoredOn || '',
    bsTh: sr.performer?.[0]?.display || '',
    bsThRef: sr.performer?.[0]?.reference,
    ngayTh: sr.occurrenceDateTime || '',
    daThu: ch?.status === 'billed',
  };
}
/** Kiểm tra sửa ngày y lệnh / thực hiện: CĐ ≥ ngày vào khám, TH ≥ CĐ, không sau hiện tại. */
export function kiemTraSuaDv(o: { ngayCd?: string; ngayTh?: string }, ngayVao: string | undefined, now: string): string | null {
  const t = (s?: string): number => (s ? Date.parse(s) : NaN);
  if (o.ngayCd && Number.isNaN(t(o.ngayCd))) return 'Ngày y lệnh không hợp lệ';
  if (o.ngayTh && Number.isNaN(t(o.ngayTh))) return 'Ngày thực hiện không hợp lệ';
  if (o.ngayCd && ngayVao && t(o.ngayCd) < t(ngayVao) - 60000) return 'Ngày y lệnh trước ngày vào khám';
  if (o.ngayCd && o.ngayTh && t(o.ngayTh) < t(o.ngayCd)) return 'Ngày thực hiện trước ngày y lệnh';
  if ((o.ngayCd && t(o.ngayCd) > t(now) + 60000) || (o.ngayTh && t(o.ngayTh) > t(now) + 60000)) return 'Ngày sau thời điểm hiện tại';
  return null;
}
/** datetime-local (giờ VN) ↔ ISO. */
export const isoToLocal = (iso?: string): string => (iso ? new Date(Date.parse(iso) + 7 * 3600000).toISOString().slice(0, 16) : '');
export const localToIso = (v?: string): string | undefined => (v ? new Date(`${v}:00+07:00`).toISOString() : undefined);
