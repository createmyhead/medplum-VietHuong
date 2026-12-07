/**
 * Đợt 8h — sổ sức khỏe sinh sản, BM04 / BM05 y tế tư nhân (dữ liệu Medplum của cơ sở):
 *   so-kham-thai / so-de / so-pha-thai   frmKBSoKhamThai, frmKBSoDe (frmKBSode), frmKBSoPhaThai — từ phiếu giấy tờ cùng loại
 *   bm05                                 frm_BM05_YTTN_SKSS — chỉ tiêu theo khai báo /dmc/bm05-yttn (đếm DVKT đã map) + chỉ tiêu tính từ sổ
 *   bm04 / ds-tntt                       frm_BM04_YTTN_TNTT, frmKB_TK_DanhsachTNTT — Condition TNTT, tử vong = có biên bản tử vong cùng lượt khám
 * Hàm gom là hàm thuần (kiểm thử được).
 */
import type { Condition } from '@medplum/fhirtypes';
import type { ChargeLine } from './bc-medplum';
import type { GiayTo } from './giay-to';
import { TNTT_LOAI, TNTT_SYSTEM } from './tntt';

type Out = Record<string, unknown> & { _key: string };
const n = (v?: string): number => {
  const x = Number(String(v ?? '').replace(',', '.'));
  return Number.isFinite(x) ? x : 0;
};

/** Chỉ tiêu tính trực tiếp từ các phiếu khám thai / đẻ / phá thai trong kỳ. */
export function chiTieuTuSo(gt: GiayTo[]): [string, string, number][] {
  const by = (loai: string): GiayTo[] => gt.filter((g) => g.loai === loai);
  const kt = by('kham-thai');
  const de = by('de');
  const pt = by('pha-thai');
  const ktBn = new Set(kt.map((g) => g.patient || g.id));
  const deCo = (k: string, v: string): number => de.filter((g) => g.data[k] === v).length;
  return [
    ['A1', 'Số lượt khám thai', kt.length],
    ['A2', 'Số phụ nữ có thai được khám', ktBn.size],
    ['A3', 'Số lượt khám thai có xét nghiệm HIV', kt.filter((g) => g.data.xn_hiv && g.data.xn_hiv !== 'Không làm').length],
    ['B1', 'Tổng số đẻ', de.length],
    ['B2', 'Trong đó: đẻ thường', deCo('cach_de', 'Đẻ thường')],
    ['B3', 'Đẻ forceps / giác hút', deCo('cach_de', 'Forceps / giác hút')],
    ['B4', 'Mổ đẻ', deCo('cach_de', 'Mổ đẻ')],
    ['B5', 'Số bà mẹ được quản lý thai', deCo('quan_ly_thai', 'Có')],
    ['B6', 'Số bà mẹ khám thai ≥ 4 lần / 3 kỳ', de.filter((g) => n(g.data.so_lan_kham_thai) >= 4).length],
    ['B7', 'Số tai biến sản khoa', de.filter((g) => (g.data.tai_bien || '').trim()).length + pt.filter((g) => (g.data.tai_bien || '').trim()).length],
    ['B8', 'Số mẹ tử vong', deCo('me_tu_vong', 'Có') + pt.filter((g) => g.data.tu_vong === 'Có').length],
    ['C1', 'Trẻ đẻ ra sống', de.filter((g) => g.data.tinh_trang_con !== 'Tử vong').length],
    ['C2', 'Trẻ sơ sinh cân nặng < 2.500 gram', de.filter((g) => n(g.data.can_nang_con) > 0 && n(g.data.can_nang_con) < 2500).length],
    ['C3', 'Tử vong thai nhi từ 22 tuần đến khi đẻ', deCo('tu_vong_thai', 'Có')],
    ['C4', 'Trẻ được tiêm vitamin K1', deCo('vitamin_k1', 'Có')],
    ['C5', 'Trẻ được tiêm VGB trong 24 giờ', deCo('vgb', 'Trong 24 giờ')],
    ['C6', 'Trẻ bú mẹ giờ đầu', deCo('bu_dau_gio', 'Có')],
    ['D1', 'Tổng số phá thai', pt.length],
    ['D2', 'Phá thai bằng thuốc', pt.filter((g) => g.data.phuong_phap === 'Bằng thuốc').length],
    ['D3', 'Phá thai bằng thủ thuật', pt.filter((g) => g.data.phuong_phap && g.data.phuong_phap !== 'Bằng thuốc').length],
    ['D4', 'Phá thai ở người chưa có chồng', pt.filter((g) => g.data.hon_nhan === 'Chưa có chồng').length],
  ];
}

export type Bm05Template = { ma: string; ten: string; stt?: number; muc?: unknown; muc_ct?: unknown; dvkt?: unknown };

/** BM05: chỉ tiêu khai báo (đếm số lượng DVKT đã map trong kỳ) rồi tới chỉ tiêu tính từ sổ. */
export function aggregateBm05(templates: Bm05Template[], lines: ChargeLine[], gt: GiayTo[]): Out[] {
  const qtyBy = new Map<string, number>();
  for (const l of lines) qtyBy.set(l.code, (qtyBy.get(l.code) || 0) + l.qty);
  const out: Out[] = [...templates]
    .sort((a, b) => (a.stt ?? 0) - (b.stt ?? 0) || a.ma.localeCompare(b.ma))
    .map((t) => {
      const codes = String(t.dvkt ?? '').split(/[,;\s]+/).filter(Boolean);
      return { _key: `T-${t.ma}`, muc: [t.muc, t.muc_ct].filter(Boolean).join('.') || t.ma, chi_tieu: t.ten, so_luong: codes.reduce((s, c) => s + (qtyBy.get(c) || 0), 0), nguon: codes.length ? `DVKT: ${codes.join(', ')}` : 'Chưa map DVKT' };
    });
  for (const [muc, chi_tieu, so] of chiTieuTuSo(gt)) out.push({ _key: `S-${muc}`, muc, chi_tieu, so_luong: so, nguon: 'Sổ khám thai / đẻ / phá thai' });
  return out;
}

const tnttLoai = (c: Condition): string => c.code?.coding?.find((x) => x.system === TNTT_SYSTEM)?.code || 'tn-khac';

export function aggregateBm04(conds: Condition[], tuVongEnc: Set<string>): Out[] {
  const valid = conds.filter((c) => c.verificationStatus?.coding?.[0]?.code !== 'entered-in-error');
  return TNTT_LOAI.map((l) => {
    const list = valid.filter((c) => tnttLoai(c) === l.value);
    return { _key: l.value, ma: l.value, ten: l.label, so_mac: list.length, tu_vong: list.filter((c) => c.encounter?.reference && tuVongEnc.has(c.encounter.reference)).length };
  });
}

export function dsTntt(conds: Condition[], tuVongEnc: Set<string>): { _key: string; patient: string; ngay: string; loai: string; mo_ta: string; tu_vong: string }[] {
  return conds
    .filter((c) => c.verificationStatus?.coding?.[0]?.code !== 'entered-in-error')
    .map((c) => ({
      _key: c.id || '',
      patient: c.subject?.reference || '',
      ngay: c.onsetDateTime || c.recordedDate || '',
      loai: TNTT_LOAI.find((l) => l.value === tnttLoai(c))?.label || tnttLoai(c),
      mo_ta: c.code?.text || '',
      tu_vong: c.encounter?.reference && tuVongEnc.has(c.encounter.reference) ? 'Có' : '',
    }))
    .sort((a, b) => a.ngay.localeCompare(b.ngay));
}
