/**
 * Hồ sơ giám định BHYT theo QĐ 130/QĐ 4750 — đúng cấu trúc WinSoft gửi cổng BHXH:
 *
 *   Từng bảng (không có khai báo <?xml?>, như ConvertObjectToXMLString của WinSoft):
 *     XML1  <TONG_HOP>…</TONG_HOP>                                  (1 dòng / hồ sơ)
 *     XML2  <CHITIEU_CHITIET_THUOC><DSACH_CHI_TIET_THUOC><CHI_TIET_THUOC>…   (nhiều dòng)
 *     XML3  <CHITIEU_CHITIET_DVKT_VTYT><DSACH_CHI_TIET_DVKT><CHI_TIET_DVKT>…
 *     XML4  <CHITIEU_CHITIET_DICHVUCANLAMSANG><DSACH_CHI_TIET_CLS><CHI_TIET_CLS>…
 *     XML5  <CHITIEU_CHITIET_DIENBIENLAMSANG><DSACH_CHI_TIET_DIEN_BIEN_BENH><CHI_TIET_DIEN_BIEN_BENH>…
 *     XML6–15 theo QD130_SPEC
 *
 *   Gói gửi cổng:
 *     <GIAMDINHHS>
 *       <THONGTINDONVI><MACSKCB/></THONGTINDONVI>
 *       <THONGTINHOSO><NGAYLAP>yyyyMMdd</NGAYLAP><SOLUONGHOSO/>
 *         <DANHSACHHOSO><HOSO><FILEHOSO><LOAIHOSO>XML1</LOAIHOSO><NOIDUNGFILE>base64</NOIDUNGFILE></FILEHOSO>…</HOSO>…
 *       </THONGTINHOSO>
 *     </GIAMDINHHS>
 *   (Chữ ký số CHUKYDONVI do công cụ ký của cơ sở thêm vào sau.)
 */
import { QD130_SPEC, type Qd130FieldType } from './qd130-spec.ts';

export { QD130_SPEC } from './qd130-spec.ts';
export type { Qd130FieldType, Qd130TableSpec } from './qd130-spec.ts';

export type Qd130Value = string | number | null | undefined;
export type Qd130Row = Record<string, Qd130Value>;

/** Một hồ sơ (1 MA_LK): bảng → các dòng. XML1 luôn đúng 1 dòng. */
export type Qd130HoSo = {
  maLk: string;
  tables: Partial<Record<Qd130Kind, Qd130Row[]>>;
};

export type Qd130Kind =
  | 'XML1'
  | 'XML2'
  | 'XML3'
  | 'XML4'
  | 'XML5'
  | 'XML6'
  | 'XML7'
  | 'XML8'
  | 'XML9'
  | 'XML10'
  | 'XML11'
  | 'XML12'
  | 'XML13'
  | 'XML14'
  | 'XML15';

/** Thứ tự bảng trong 1 HOSO khi gửi (XML12 giám định y khoa gửi riêng, không nằm trong gói KCB). */
export const QD130_KCB_KINDS: Qd130Kind[] = [
  'XML1',
  'XML2',
  'XML3',
  'XML4',
  'XML5',
  'XML6',
  'XML7',
  'XML8',
  'XML9',
  'XML10',
  'XML11',
  'XML13',
  'XML14',
  'XML15',
];

export const QD130_TITLES: Record<Qd130Kind, string> = {
  XML1: 'XML1 - Tổng HS Bệnh Nhân',
  XML2: 'XML2 - Chi Tiết Thuốc',
  XML3: 'XML3 - Chi Tiết DVKT',
  XML4: 'XML4 - Hồ Sơ Cận Lâm Sàng',
  XML5: 'XML5 - Chi Tiết Diễn Biến',
  XML6: 'XML6 - HIV/AIDS',
  XML7: 'XML7 - Giấy ra viện',
  XML8: 'XML8 - Tóm tắt hồ sơ bệnh án',
  XML9: 'XML9 - Giấy chứng sinh',
  XML10: 'XML10 - Giấy chứng nhận nghỉ dưỡng thai',
  XML11: 'XML11 - Giấy nghỉ việc hưởng BHXH',
  XML12: 'XML12 - Giám định y khoa',
  XML13: 'XML13 - Giấy chuyển tuyến BHYT',
  XML14: 'XML14 - Giấy hẹn khám lại',
  XML15: 'XML15 - Điều trị bệnh lao',
};

// ---------------------------------------------------------------- định dạng giá trị

const MONEY_FIELD = /^(T_|THANH_TIEN)/;
const PRICE_FIELD = /^DON_GIA/;

function escXml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/** Số: tiền 2 chữ số thập phân, đơn giá 3 chữ số (như decimal(18,2)/(18,3) trong SP WinSoft); còn lại giữ nguyên. */
export function formatQd130Value(field: string, type: Qd130FieldType, v: Qd130Value): string | null {
  if (v == null || v === '') return type === 'string' ? '' : null;
  if (type === 'number') {
    const n = Number(v);
    if (!Number.isFinite(n)) return String(v);
    if (MONEY_FIELD.test(field)) return n.toFixed(2);
    if (PRICE_FIELD.test(field)) return n.toFixed(3);
    return String(Math.round(n * 1000) / 1000);
  }
  if (type === 'int') {
    const n = Number(v);
    return Number.isFinite(n) ? String(Math.trunc(n)) : String(v);
  }
  return String(v);
}

function rowXml(kind: Qd130Kind, row: Qd130Row, indent: string): string {
  const spec = QD130_SPEC[kind];
  const out: string[] = [];
  for (const [name, type] of spec.fields) {
    const val = formatQd130Value(name, type, row[name]);
    if (val == null) {
      // Kiểu số không có giá trị: XmlSerializer vẫn ghi (decimal = 0); int? null thì bỏ
      if (type === 'number') out.push(`${indent}<${name}>0</${name}>`);
      continue;
    }
    out.push(val === '' ? `${indent}<${name} />` : `${indent}<${name}>${escXml(val)}</${name}>`);
  }
  return out.join('\n');
}

/** Nội dung 1 bảng của 1 hồ sơ (không khai báo <?xml?>). */
export function serializeQd130Table(kind: Qd130Kind, rows: Qd130Row[]): string {
  const spec = QD130_SPEC[kind];
  if (!spec) throw new Error(`Bảng không hỗ trợ: ${kind}`);
  if (!spec.list) {
    const r = rows[0] || {};
    return `<${spec.root}>\n${rowXml(kind, r, '  ')}\n</${spec.root}>`;
  }
  const items = rows
    .map((r) => `    <${spec.item}>\n${rowXml(kind, r, '      ')}\n    </${spec.item}>`)
    .join('\n');
  return `<${spec.root}>\n  <${spec.list}>${items ? `\n${items}\n  ` : ''}</${spec.list}>\n</${spec.root}>`;
}

/** Các bảng của 1 hồ sơ sẽ gửi: XML1 luôn có; bảng khác chỉ khi có dòng. */
export function hoSoFiles(hs: Qd130HoSo, kinds: Qd130Kind[] = QD130_KCB_KINDS): { loai: Qd130Kind; xml: string }[] {
  const out: { loai: Qd130Kind; xml: string }[] = [];
  for (const k of kinds) {
    const rows = hs.tables[k] || [];
    if (k !== 'XML1' && rows.length === 0) continue;
    out.push({ loai: k, xml: serializeQd130Table(k, rows) });
  }
  return out;
}

export function utf8Base64(s: string): string {
  const bytes = new TextEncoder().encode(s);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(bin);
}

export function utf8FromBase64(b64: string): string {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

/** Gói GIAMDINHHS gửi cổng (chưa ký số — <CHUKYDONVI /> rỗng, gateway ký). ngayLap: yyyyMMdd. */
export function buildGiamDinhHs(params: { maCskcb: string; ngayLap: string; hoSo: Qd130HoSo[] }): string {
  const hs = params.hoSo
    .map(
      (h) =>
        `      <HOSO>\n${hoSoFiles(h)
          .map(
            (f) =>
              `        <FILEHOSO>\n          <LOAIHOSO>${f.loai}</LOAIHOSO>\n          <NOIDUNGFILE>${utf8Base64(f.xml)}</NOIDUNGFILE>\n        </FILEHOSO>`
          )
          .join('\n')}\n      </HOSO>`
    )
    .join('\n');
  return `<?xml version="1.0" encoding="utf-8"?>
<GIAMDINHHS>
  <THONGTINDONVI>
    <MACSKCB>${escXml(params.maCskcb)}</MACSKCB>
  </THONGTINDONVI>
  <THONGTINHOSO>
    <NGAYLAP>${escXml(params.ngayLap)}</NGAYLAP>
    <SOLUONGHOSO>${params.hoSo.length}</SOLUONGHOSO>
    <DANHSACHHOSO>
${hs}
    </DANHSACHHOSO>
  </THONGTINHOSO>
  <CHUKYDONVI />
</GIAMDINHHS>`;
}

/** Tên file như WinSoft: KCB{maCSKCB}_{yyyyMMdd}.xml hoặc KCB{maCSKCB}_{MA_LK}_{yyyyMMdd}.xml (1 hồ sơ). */
export function giamDinhFileName(maCskcb: string, ngayLap: string, maLk?: string): string {
  return maLk ? `KCB${maCskcb}_${maLk}_${ngayLap}.xml` : `KCB${maCskcb}_${ngayLap}.xml`;
}

/** Đọc lại gói GIAMDINHHS (kiểm tra / xem trước): trả về từng hồ sơ → bảng → XML đã giải mã. */
export function parseGiamDinhHs(xml: string): { maCskcb: string; ngayLap: string; hoSo: { loai: string; xml: string }[][] } {
  const pick = (s: string, tag: string): string => new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`).exec(s)?.[1]?.trim() ?? '';
  const hoSo = [...xml.matchAll(/<HOSO>([\s\S]*?)<\/HOSO>/g)].map((m) =>
    [...m[1].matchAll(/<FILEHOSO>([\s\S]*?)<\/FILEHOSO>/g)].map((f) => ({
      loai: pick(f[1], 'LOAIHOSO'),
      xml: utf8FromBase64(pick(f[1], 'NOIDUNGFILE')),
    }))
  );
  return { maCskcb: pick(xml, 'MACSKCB'), ngayLap: pick(xml, 'NGAYLAP'), hoSo };
}

// ---------------------------------------------------------------- kiểm tra

export type Qd130Issue = { level: 'error' | 'warn'; maLk: string; table: Qd130Kind; row?: number; field?: string; message: string };

const round2 = (n: number): number => Math.round(n * 100) / 100;
const num = (v: Qd130Value): number => (v == null || v === '' ? 0 : Number(v) || 0);
const s = (v: Qd130Value): string => (v == null ? '' : String(v));

/** Nhóm chi phí thuốc / VTYT như WinSoft TotalTienThuoc_XML2 / TotalTienVTYT_XML3. */
export const MA_NHOM_THUOC = ['4', '5', '6', '7'];
export const MA_NHOM_VTYT = ['10', '11'];

/**
 * Kiểm tra trước khi xuất (tương đương nút "Kiểm tra XML"): định dạng ngày, trường bắt buộc,
 * tổng tiền XML1 khớp chi tiết XML2 + XML3.
 */
export function validateQd130HoSo(hs: Qd130HoSo): Qd130Issue[] {
  const out: Qd130Issue[] = [];
  const add = (level: Qd130Issue['level'], table: Qd130Kind, message: string, field?: string, row?: number): void => {
    out.push({ level, maLk: hs.maLk, table, field, row, message });
  };
  const x1 = hs.tables.XML1?.[0];
  if (!x1) {
    add('error', 'XML1', 'Thiếu XML1 (tổng hợp)');
    return out;
  }
  for (const f of ['MA_LK', 'MA_BN', 'HO_TEN', 'NGAY_SINH', 'GIOI_TINH', 'NGAY_VAO', 'NGAY_RA', 'MA_LOAI_KCB', 'MA_CSKCB', 'MA_BENH_CHINH']) {
    if (!s(x1[f]).trim()) add('error', 'XML1', `Thiếu ${f}`, f);
  }
  if (s(x1.MA_THE_BHYT) && s(x1.MA_THE_BHYT).length !== 15) add('error', 'XML1', 'MA_THE_BHYT phải 15 ký tự', 'MA_THE_BHYT');
  if (s(x1.MA_THE_BHYT) && !/^\d{8}$/.test(s(x1.GT_THE_TU))) add('error', 'XML1', 'GT_THE_TU phải dạng yyyyMMdd', 'GT_THE_TU');
  if (s(x1.MA_THE_BHYT) && !/^\d{8}$/.test(s(x1.GT_THE_DEN))) add('error', 'XML1', 'GT_THE_DEN phải dạng yyyyMMdd', 'GT_THE_DEN');
  if (!/^\d{12}$/.test(s(x1.NGAY_SINH))) add('error', 'XML1', 'NGAY_SINH phải 12 số (yyyyMMddHHmm)', 'NGAY_SINH');
  for (const f of ['NGAY_VAO', 'NGAY_RA', 'NGAY_TTOAN']) {
    if (s(x1[f]) && !/^\d{12}$/.test(s(x1[f]))) add('error', 'XML1', `${f} phải 12 số (yyyyMMddHHmm)`, f);
  }
  if (s(x1.NGAY_VAO) && s(x1.NGAY_RA) && s(x1.NGAY_RA) < s(x1.NGAY_VAO)) add('error', 'XML1', 'NGAY_RA trước NGAY_VAO', 'NGAY_RA');
  if (s(x1.MA_LK) !== hs.maLk) add('error', 'XML1', 'MA_LK không khớp hồ sơ', 'MA_LK');

  const x2 = hs.tables.XML2 || [];
  const x3 = hs.tables.XML3 || [];
  for (const [kind, rows] of [
    ['XML2', x2],
    ['XML3', x3],
  ] as [Qd130Kind, Qd130Row[]][]) {
    rows.forEach((r, i) => {
      if (s(r.MA_LK) !== hs.maLk) add('error', kind, 'MA_LK khác XML1', 'MA_LK', i + 1);
      if (!s(r.MA_NHOM)) add('error', kind, 'Thiếu MA_NHOM', 'MA_NHOM', i + 1);
      if (!s(r.NGAY_YL) || !/^\d{12}$/.test(s(r.NGAY_YL))) add('error', kind, 'NGAY_YL phải 12 số', 'NGAY_YL', i + 1);
      const tt = round2(num(r.SO_LUONG) * num(kind === 'XML2' ? r.DON_GIA : r.DON_GIA_BV));
      if (Math.abs(tt - num(r.THANH_TIEN_BV)) > 1) add('warn', kind, `THANH_TIEN_BV ${num(r.THANH_TIEN_BV)} ≠ SL × đơn giá ${tt}`, 'THANH_TIEN_BV', i + 1);
      if (Number(r.STT) !== i + 1) add('warn', kind, 'STT không liên tục', 'STT', i + 1);
    });
  }
  const sum = (rows: Qd130Row[], f: string, pred?: (r: Qd130Row) => boolean): number =>
    round2(rows.filter((r) => !pred || pred(r)).reduce((a, r) => a + num(r[f]), 0));
  const tongBv = round2(sum(x2, 'THANH_TIEN_BV') + sum(x3, 'THANH_TIEN_BV'));
  const tongBh = round2(sum(x2, 'THANH_TIEN_BH') + sum(x3, 'THANH_TIEN_BH'));
  const check = (f: string, expect: number): void => {
    if (Math.abs(num(x1[f]) - expect) > 1) add('error', 'XML1', `${f} = ${num(x1[f])} nhưng chi tiết = ${expect}`, f);
  };
  check('T_TONGCHI_BV', tongBv);
  check('T_TONGCHI_BH', tongBh);
  check('T_THUOC', sum(x2, 'THANH_TIEN_BV', (r) => MA_NHOM_THUOC.includes(s(r.MA_NHOM))));
  check('T_VTYT', sum(x3, 'THANH_TIEN_BV', (r) => MA_NHOM_VTYT.includes(s(r.MA_NHOM))));
  check('T_BHTT', round2(sum(x2, 'T_BHTT') + sum(x3, 'T_BHTT')));
  check('T_BNCCT', round2(sum(x2, 'T_BNCCT') + sum(x3, 'T_BNCCT')));
  check('T_BNTT', round2(sum(x2, 'T_BNTT') + sum(x3, 'T_BNTT')));
  return out;
}
