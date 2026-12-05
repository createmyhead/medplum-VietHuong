/**
 * BHYT giám định (core /bhyt/*) — đợt 4b:
 *  - trạng thái gửi HS GĐ theo MA_LK + nhật ký (p_ReportBHYT_Upd_SendFile_MA_LK, "Kết quả upload File")
 *  - check-in QĐ 4750/3176: CHI_TIEU_TRANG_THAI_KCB (frmBHYT_QD130_DanhSach_CheckIn)
 *  - đọc file XML (GIAMDINHHS / XMLn / check-in) để xem & đối chiếu (frmHis_ImportFileXML)
 * Chỉ hồ sơ lượt khám HIS mới (Encounter Medplum). Ký số / gọi cổng: legacy-gateway.
 */
import { parseGiamDinhHs, type Qd130HoSo, type Qd130Row } from '@viethuong/xml130';
import { coreReq } from './core-api';

const qs = (o: Record<string, string | number | undefined>): string =>
  new URLSearchParams(Object.entries(o).filter(([, v]) => v != null && v !== '').map(([k, v]) => [k, String(v)])).toString();

// ---------------- Trạng thái / nhật ký gửi GĐ ----------------
export type GdAction = 'xuat' | 'ky-so' | 'xuat-hssk' | 'gui-thu' | 'gui-cong' | 'danh-dau';
export type GdHoSoRef = { maLk: string; encounterRef: string; tTongchi?: number; tBhtt?: number };
export type GdTrangThai = {
  ma_lk: string; encounter_ref: string; status: 'chua_gui' | 'da_gui' | 'mo_lai'; so_lan_gui: number; file_name: string | null; ma_giao_dich: string | null;
  t_tongchi: number | null; t_bhtt: number | null; sent_by: string | null; sent_at: string | null; reopened_by: string | null; reopened_at: string | null; reopen_reason: string | null;
};
export type GdLog = { id: number; action: string; file_name: string | null; ma_lk: string[]; so_hs: number; ok: boolean; ma_giao_dich: string | null; content: string | null; created_by: string | null; created_at: string };

export const GD_ACTION_LABEL: Record<string, string> = {
  xuat: 'Xuất XML',
  'ky-so': 'Xuất XML & ký số',
  'xuat-hssk': 'Xuất file từng hồ sơ (QĐ 4750)',
  'gui-thu': 'Gửi HS GĐ (thử)',
  'gui-cong': 'Gửi HS GĐ qua cổng',
  'danh-dau': 'Đánh dấu đã gửi (tải tay)',
  'mo-lai': 'Mở lại hồ sơ',
  'checkin-xuat': 'Xuất XML check-in',
  'checkin-thu': 'Sync check-in (thử)',
  checkin: 'Sync bảng check-in',
};
export const GD_STATUS_LABEL: Record<string, string> = { chua_gui: 'Chưa gửi', da_gui: 'Đã GĐ', mo_lai: 'Mở lại', loi: 'Lỗi' };

export const gdTrangThai = (c: string, maLk: string[] = []): Promise<{ rows: GdTrangThai[] }> =>
  coreReq('GET', `/bhyt/gd/trang-thai?${qs({ cskcbCode: c, maLk: maLk.join(',') })}`);
export const gdKiemTra = (c: string, hoSo: GdHoSoRef[]): Promise<{ ok: boolean; da_gui: string[]; khac_luot: string[] }> =>
  coreReq('POST', '/bhyt/gd/kiem-tra', { cskcbCode: c, hoSo });
export const gdGhiNhan = (
  c: string,
  action: GdAction,
  hoSo: GdHoSoRef[],
  o: { fileName?: string; ok?: boolean; maGiaoDich?: string; content?: string } = {}
): Promise<{ id: number; so_hs: number; da_gui: number }> => coreReq('POST', '/bhyt/gd/ghi-nhan', { cskcbCode: c, action, hoSo, ...o });
export const gdMoLai = (c: string, maLk: string, reason: string): Promise<{ ok: boolean }> => coreReq('POST', '/bhyt/gd/mo-lai', { cskcbCode: c, maLk, reason });
export const gdLog = (c: string, from: string, to: string, o: { maLk?: string; action?: string } = {}): Promise<{ rows: GdLog[] }> =>
  coreReq('GET', `/bhyt/gd/log?${qs({ cskcbCode: c, from, to, ...o })}`);

// ---------------- Check-in ----------------
export const CHECKIN_FIELDS = [
  'MA_LK', 'STT', 'MA_BN', 'HO_TEN', 'SO_CCCD', 'NGAY_SINH', 'GIOI_TINH', 'MA_THE_BHYT', 'MA_DKBD', 'GT_THE_TU', 'GT_THE_DEN',
  'MA_DOITUONG_KCB', 'NGAY_VAO', 'NGAY_VAO_NOI_TRU', 'LY_DO_VNT', 'MA_LY_DO_VNT', 'MA_LOAI_KCB', 'MA_CSKCB', 'MA_DICH_VU',
  'TEN_DICH_VU', 'MA_THUOC', 'TEN_THUOC', 'MA_VAT_TU', 'TEN_VAT_TU', 'NGAY_YL', 'DU_PHONG',
] as const;
export type CheckinRow = { ma_lk: string; encounter_ref: string; ngay_vao: string; data: Qd130Row; status: 'chua_gui' | 'da_gui' | 'loi'; result: string | null; ma_giao_dich: string | null; sent_by: string | null; sent_at: string | null };

export const checkinList = (c: string, from: string, to: string, daGui?: '0' | '1'): Promise<{ rows: CheckinRow[] }> =>
  coreReq('GET', `/bhyt/checkin?${qs({ cskcbCode: c, from, to, daGui })}`);
export const checkinSave = (c: string, rows: { maLk: string; encounterRef: string; data: Qd130Row }[]): Promise<{ saved: number; kept: number }> =>
  coreReq('POST', '/bhyt/checkin/save', { cskcbCode: c, rows });
export const checkinKetQua = (
  c: string,
  action: 'checkin-xuat' | 'checkin-thu' | 'checkin',
  items: { maLk: string; ok: boolean; maGiaoDich?: string; result?: string }[],
  fileName?: string
): Promise<{ sent: number; failed: number }> => coreReq('POST', '/bhyt/checkin/ket-qua', { cskcbCode: c, action, items, fileName });

/** TRANG_THAI_KCB từ hồ sơ QĐ 130 (XML1 + dịch vụ / thuốc / vật tư đầu tiên) — như p_130_checkin. */
export function checkinFromHoSo(hs: Qd130HoSo): Qd130Row {
  const x1 = hs.tables.XML1?.[0] || {};
  const x2 = hs.tables.XML2?.[0];
  const x3 = hs.tables.XML3 || [];
  const dv = x3.find((r) => r.MA_DICH_VU);
  const vt = x3.find((r) => r.MA_VAT_TU);
  const out: Qd130Row = { MA_LK: hs.maLk, STT: 1 };
  for (const f of ['MA_BN', 'HO_TEN', 'SO_CCCD', 'NGAY_SINH', 'GIOI_TINH', 'MA_THE_BHYT', 'MA_DKBD', 'GT_THE_TU', 'GT_THE_DEN', 'MA_DOITUONG_KCB', 'NGAY_VAO', 'NGAY_VAO_NOI_TRU', 'LY_DO_VNT', 'MA_LY_DO_VNT', 'MA_LOAI_KCB', 'MA_CSKCB'])
    if (x1[f] != null && x1[f] !== '') out[f] = x1[f];
  if (dv) Object.assign(out, { MA_DICH_VU: dv.MA_DICH_VU, TEN_DICH_VU: dv.TEN_DICH_VU, NGAY_YL: dv.NGAY_YL });
  if (x2) Object.assign(out, { MA_THUOC: x2.MA_THUOC, TEN_THUOC: x2.TEN_THUOC, NGAY_YL: out.NGAY_YL || x2.NGAY_YL });
  if (vt) Object.assign(out, { MA_VAT_TU: vt.MA_VAT_TU, TEN_VAT_TU: vt.TEN_VAT_TU });
  return out;
}

const esc = (s: unknown): string => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** File check-in như WinSoft (XmlSerializer CHI_TIEU_TRANG_THAI_KCB, trường rỗng bỏ qua, <CHUKYDONVI /> để ký). */
export function buildCheckinXml(rows: Qd130Row[]): string {
  const items = rows
    .map(
      (r) =>
        `    <TRANG_THAI_KCB>\n${CHECKIN_FIELDS.filter((f) => r[f] != null && r[f] !== '')
          .map((f) => `      <${f}>${esc(r[f])}</${f}>`)
          .join('\n')}\n    </TRANG_THAI_KCB>`
    )
    .join('\n');
  return `<?xml version="1.0" encoding="utf-8"?>\n<CHI_TIEU_TRANG_THAI_KCB>\n  <DSACH_TRANG_THAI_KCB>\n${items}\n  </DSACH_TRANG_THAI_KCB>\n  <CHUKYDONVI />\n</CHI_TIEU_TRANG_THAI_KCB>`;
}

/** checkin_{MA_LK}_{MA_BN}_{ddMMyyyy}.xml — như WinSoft (gateway tách MA_LK / mã BN từ tên file). */
export function checkinFileName(maLk: string, maBn: string, d = new Date()): string {
  const p = (x: number): string => String(x).padStart(2, '0');
  return `checkin_${maLk}_${maBn || 'BN'}_${p(d.getDate())}${p(d.getMonth() + 1)}${d.getFullYear()}.xml`;
}

// ---------------- Đọc file XML ----------------
type XNode = { name: string; children: XNode[]; text: string };

const ENT: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
const decode = (s: string): string =>
  s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos);/gi, (_m, e: string) =>
      e[0] === '#' ? String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10)) : ENT[e.toLowerCase()]
    );

/** Trình đọc XML tối giản (không phụ thuộc DOMParser — chạy được cả trên Node để kiểm thử). */
export function parseXmlTree(xml: string): XNode {
  const root: XNode = { name: '#root', children: [], text: '' };
  const stack: XNode[] = [root];
  const re = /<!\[CDATA\[[\s\S]*?\]\]>|<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<!DOCTYPE[^>]*>|<\/?([A-Za-z_][\w.:-]*)([^>]*?)(\/?)>|[^<]+/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(xml))) {
    const tok = m[0];
    const top = stack[stack.length - 1];
    if (tok.startsWith('<![CDATA[')) top.text += decode(tok);
    else if (tok.startsWith('<!--') || tok.startsWith('<?') || tok.startsWith('<!')) continue;
    else if (tok.startsWith('</')) {
      if (stack.length > 1 && top.name === m[1]) stack.pop();
      else throw new Error(`File XML sai cấu trúc: thẻ đóng </${m[1]}> không khớp <${top.name}>`);
    } else if (tok.startsWith('<')) {
      const node: XNode = { name: m[1], children: [], text: '' };
      top.children.push(node);
      if (!m[3]) stack.push(node);
    } else top.text += decode(tok);
  }
  if (stack.length > 1) throw new Error(`File XML sai cấu trúc: thiếu thẻ đóng </${stack[stack.length - 1].name}>`);
  if (!root.children.length) throw new Error('File không có nội dung XML');
  return root.children[0];
}

const isLeaf = (n: XNode): boolean => n.children.length === 0;
/** Các "dòng": phần tử mà mọi con đều là lá (như DataSet.ReadXml InferSchema của WinSoft). */
export function xmlRows(node: XNode): { table: string; rows: Qd130Row[] }[] {
  const out = new Map<string, Qd130Row[]>();
  const walk = (n: XNode): void => {
    if (n.name === 'CHUKYDONVI' || n.name === 'Signature' || /:Signature$/.test(n.name)) return; // chữ ký số
    if (n.children.length && n.children.every(isLeaf)) {
      const r: Qd130Row = {};
      for (const c of n.children) r[c.name] = c.text.trim();
      out.set(n.name, [...(out.get(n.name) || []), r]);
      return;
    }
    n.children.forEach(walk);
  };
  walk(node);
  return [...out.entries()].map(([table, rows]) => ({ table, rows }));
}

/** Tên bảng QĐ 130 theo phần tử gốc. */
const ROOT_KIND: Record<string, string> = {
  TONG_HOP: 'XML1', CHITIEU_CHITIET_THUOC: 'XML2', CHITIEU_CHITIET_DVKT_VTYT: 'XML3', CHITIEU_CHITIET_DICHVUCANLAMSANG: 'XML4',
  CHITIEU_CHITIET_DIENBIENLAMSANG: 'XML5', CHI_TIEU_HO_SO_BENH_AN_CHAM_SOC_VA_DIEU_TRI_HIV_AIDS: 'XML6', CHI_TIEU_DU_LIEU_GIAY_RA_VIEN: 'XML7',
  CHI_TIEU_DU_LIEU_TOM_TAT_HO_SO_BENH_AN: 'XML8', CHI_TIEU_DU_LIEU_GIAY_CHUNG_SINH: 'XML9', CHI_TIEU_DU_LIEU_GIAY_NGHI_DUONG_THAI: 'XML10',
  CHI_TIEU_DU_LIEU_GIAY_CHUNG_NHAN_NGHI_VIEC_HUONG_BAO_HIEM_XA_HOI: 'XML11', CHI_TIEU_GIAMDINH_YKHOA: 'XML12', CHI_TIEU_GIAYCHUYENTUYEN: 'XML13',
  CHI_TIEU_GIAYHEN_KHAMLAI: 'XML14', CHI_TIEU_DIEUTRI_BENHLAO: 'XML15', CHI_TIEU_TRANG_THAI_KCB: 'CHECKIN',
};

export type ImportedHoSo = {
  maLk: string; maBn?: string; hoTen?: string; maThe?: string; ngayVao?: string; ngayRa?: string;
  tTongchi: number; tBhtt: number; tBntt: number; tables: Record<string, Qd130Row[]>;
};
export type ImportedFile = { loai: 'GIAMDINHHS' | 'XML' | 'CHECKIN'; maCskcb?: string; ngayLap?: string; hoSo: ImportedHoSo[]; tableNames: string[] };

const num = (v: unknown): number => {
  const x = Number(String(v ?? '').replace(',', '.'));
  return Number.isFinite(x) ? x : 0;
};
const s = (v: unknown): string | undefined => (v == null || v === '' ? undefined : String(v));

function hoSoOf(maLk: string, tables: Record<string, Qd130Row[]>): ImportedHoSo {
  const x1 = tables.XML1?.[0] || tables.CHECKIN?.[0] || Object.values(tables)[0]?.[0] || {};
  return {
    maLk,
    maBn: s(x1.MA_BN),
    hoTen: s(x1.HO_TEN),
    maThe: s(x1.MA_THE_BHYT ?? x1.MA_THE),
    ngayVao: s(x1.NGAY_VAO),
    ngayRa: s(x1.NGAY_RA),
    tTongchi: num(x1.T_TONGCHI_BV ?? x1.T_TONGCHI),
    tBhtt: num(x1.T_BHTT),
    tBntt: num(x1.T_BNTT),
    tables,
  };
}

/** Đọc file XML: gói GIAMDINHHS (nhiều hồ sơ, nội dung base64), file 1 bảng XMLn, hoặc file check-in. */
export function parseImportedXml(text: string, fileName = ''): ImportedFile {
  const clean = text.replace(/^﻿/, '');
  const tree = parseXmlTree(clean);
  if (tree.name === 'GIAMDINHHS') {
    const pkg = parseGiamDinhHs(clean);
    if (!pkg.hoSo.length) throw new Error('Gói GIAMDINHHS không có hồ sơ');
    const names = new Set<string>();
    const hoSo = pkg.hoSo.map((files, i) => {
      const tables: Record<string, Qd130Row[]> = {};
      for (const f of files) {
        const kind = f.loai || ROOT_KIND[parseXmlTree(f.xml).name] || 'XML';
        const tabs = xmlRows(parseXmlTree(f.xml));
        const rows = (tabs.find((t) => t.rows.some((r) => r.MA_LK != null)) || tabs[0])?.rows || [];
        tables[kind] = [...(tables[kind] || []), ...rows];
        names.add(kind);
      }
      return hoSoOf(String(tables.XML1?.[0]?.MA_LK || `HS${i + 1}`), tables);
    });
    return { loai: 'GIAMDINHHS', maCskcb: pkg.maCskcb || undefined, ngayLap: pkg.ngayLap || undefined, hoSo, tableNames: sortKinds([...names]) };
  }
  const kind = ROOT_KIND[tree.name] || /XML\d{1,2}/i.exec(fileName)?.[0].toUpperCase() || tree.name;
  const tabs = xmlRows(tree);
  const main = tabs.find((t) => t.rows.some((r) => r.MA_LK != null)) || [...tabs].sort((a, b) => b.rows.length - a.rows.length)[0];
  const rows = main?.rows || [];
  if (!rows.length) throw new Error('Không đọc được dòng dữ liệu nào trong file');
  const byLk = new Map<string, Qd130Row[]>();
  rows.forEach((r, i) => {
    const k = String(r.MA_LK || `HS${i + 1}`);
    byLk.set(k, [...(byLk.get(k) || []), r]);
  });
  const hoSo = [...byLk.entries()].map(([k, rs]) => hoSoOf(k, { [kind]: rs }));
  const maCskcb = s(rows.find((r) => r.MA_CSKCB)?.MA_CSKCB);
  return { loai: kind === 'CHECKIN' ? 'CHECKIN' : 'XML', maCskcb, hoSo, tableNames: [kind] };
}

const sortKinds = (k: string[]): string[] => k.sort((a, b) => (parseInt(a.slice(3), 10) || 99) - (parseInt(b.slice(3), 10) || 99));

export type ImportRow = { id: string; file_name: string; loai: string; ma_cskcb: string | null; ngay_lap: string | null; so_hs: number; t_tongchi: number; t_bhtt: number; note: string | null; created_by: string | null; created_at: string };
export type DoiChieuRow = { stt: number; ma_lk: string; ho_ten: string; ma_the: string; xml_tongchi: number; xml_bhtt: number; his_status: string | null; encounter_ref: string | null; his_tongchi: number | null; his_bhtt: number | null; sent_at: string | null; ket_qua: string };

export const nhapXmlList = (c: string, from?: string, to?: string): Promise<{ rows: ImportRow[] }> => coreReq('GET', `/bhyt/nhap-xml?${qs({ cskcbCode: c, from, to })}`);
export const nhapXmlGet = (c: string, id: string): Promise<ImportRow & { hoSo: (Omit<DoiChieuRow, 'xml_tongchi'> & { t_tongchi: number; t_bhtt: number; t_bntt: number; tables: Record<string, Qd130Row[]>; ngay_vao: string; ngay_ra: string; ma_bn: string })[] }> =>
  coreReq('GET', `/bhyt/nhap-xml/get?${qs({ cskcbCode: c, id })}`);
export const nhapXmlDoiChieu = (c: string, id: string): Promise<{ rows: DoiChieuRow[]; khop: number; lech: number; khong_co: number }> =>
  coreReq('GET', `/bhyt/nhap-xml/doi-chieu?${qs({ cskcbCode: c, id })}`);
export const nhapXmlSave = (c: string, fileName: string, f: ImportedFile, note?: string): Promise<{ id: string; so_hs: number; t_tongchi: number; t_bhtt: number }> =>
  coreReq('POST', '/bhyt/nhap-xml/save', { cskcbCode: c, fileName, loai: f.loai, maCskcb: f.maCskcb, ngayLap: f.ngayLap, hoSo: f.hoSo, note });
export const nhapXmlXoa = (c: string, id: string): Promise<{ ok: boolean }> => coreReq('POST', '/bhyt/nhap-xml/xoa', { cskcbCode: c, id });
