/**
 * Sinh catalog stub HIS từ mọi dòng CSV còn Chưa làm.
 * Chạy: node _gen-remain-stub.mjs
 */
import fs from 'node:fs';

const csvPath = new URL('./winsoft-chuc-nang.csv', import.meta.url);
const outTs = new URL('../../apps/his/src/lib/parity-remain-catalog.ts', import.meta.url);

function parse(line) {
  const p = [];
  let c = '',
    q = false;
  for (const ch of line) {
    if (ch === '"') {
      q = !q;
      continue;
    }
    if (ch === ',' && !q) {
      p.push(c);
      c = '';
      continue;
    }
    c += ch;
  }
  p.push(c);
  return p;
}

function routeHint(name, giaiDoan, nhom) {
  const n = name + ' ' + (nhom || '');
  if (/Backup|ReportEdit|TemplateBM|CategoryAttach|MenuUnit/i.test(n)) return '/cau-hinh/he-thong';
  if (/KSK_/i.test(n)) return '/mo-rong';
  if (/Lab_|XN_|BoXN|CLS_|Pacs_|CDHA|Scanner|XQuang|MRI|OpenFileDicom/i.test(n)) return '/cls';
  if (/Duoc_|NCC|Ton|NXT|HSX|NSX|Thau|HaoPhi|XuatKho|BanThuoc|Toa|DuyetToa/i.test(n))
    return '/duoc/kho';
  if (/VP_|GoiVP|LoaiVP|NhomIn|Amount|Gioihan|NoInvoice|TU_/i.test(n)) return '/thu-ngan';
  if (/GDBH_|BHYT|XML|ImportFileXML|BV01/i.test(n)) return '/giam-dinh';
  if (/LichHen|Online|CSKH|Appointment/i.test(n)) return '/lich-hen';
  if (/TNTT|BTNGD|TT_14|BaoCao|TK_|Rpt_|ThongKe|Pivot/i.test(n)) return '/bao-cao';
  if (/PTTT|VLTL|YHCT|ADR|ABC|Tiem|MAT_|RHM_|TMH_/i.test(n)) return '/mo-rong';
  if (/ChuyenTuyen|NghiBHXH|RaVien|Giay|SKSS|SinhSan/i.test(n)) return '/lien-thong';
  if (/KB_|His_View|HoSo|Phieu|Medical|ICD|Huy_/i.test(n)) return '/hsba';
  if (/DM|DanToc|QuocTich|Import/i.test(n)) return '/danh-muc';
  if ((giaiDoan || '').startsWith('A1')) return '/hsba';
  if ((giaiDoan || '').startsWith('A2')) return '/cls';
  if ((giaiDoan || '').startsWith('A3')) return '/duoc';
  if ((giaiDoan || '').startsWith('A4')) return '/giam-dinh';
  if ((giaiDoan || '').startsWith('A5')) return '/lien-thong';
  if ((giaiDoan || '').startsWith('A6')) return '/mo-rong';
  if ((giaiDoan || '').startsWith('B')) return '/mo-rong';
  return '/parity';
}

const text = fs.readFileSync(csvPath, 'utf8');
const rows = text
  .split(/\r?\n/)
  .filter(Boolean)
  .slice(1)
  .map(parse)
  .filter((r) => (r[9] || '').trim() === 'Chưa làm');

const items = rows.map((r) => ({
  name: r[1],
  kind: r[2] || 'Form',
  giaiDoan: r[6] || '0',
  nhom: r[5] || '',
  route: routeHint(r[1], r[6], r[5]),
}));

const body = `/* Auto-generated from winsoft-chuc-nang.csv Chưa làm — do not edit by hand.
 * Regenerate: node viethuong/docs/parity/_gen-remain-stub.mjs
 */
export type ParityRemainItem = {
  name: string;
  kind: string;
  giaiDoan: string;
  nhom: string;
  route: string;
};

export const PARITY_REMAIN_CATALOG: ParityRemainItem[] = ${JSON.stringify(items, null, 2)};
`;

fs.writeFileSync(outTs, body, 'utf8');
console.log('Wrote', items.length, 'items →', outTs.pathname);
