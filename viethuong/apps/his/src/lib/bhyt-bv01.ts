/**
 * Đợt 9h — tiện ích kiểm duyệt BV01:
 *   bv01Log / bv01NhatKy / logChargeEdits   nhật ký chỉnh sửa hồ sơ ở core /bv01 (frmGDBH_DSChinhSuaHSBADaGuiBV01, tách toa frmGDBH_DanhSachBenhNhanTachToaThuoc)
 *   themDvktBv01                             chỉ định thêm DVKT ngay khi duyệt (frmBC_BHYT_BangKeDVThem_BV01) — ChargeItem gắn tag dv-them
 *   kiemTraNgayVaoRa / capNhatNgayVaoRa      cập nhật ngày vào - ra, tháng quyết toán BV01 (frmConfirmReportBV01_CapNhat_NgayVaoRa)
 *   trungGioDvkt                             DS BN có ngày giờ thực hiện DVKT trùng (cùng người thực hiện) (frmConfirmPatientBV01_TrungGio_DVKT)
 *   tongThuocDuyet / doiChieuThuocDuyet      thuốc BHYT trên hồ sơ đã duyệt BV01 so với xuất kho (frmGDBH_CapNhat_ThuocDuyetBv01)
 * Hàm kiểm tra / tổng hợp là hàm thuần.
 */
import type { MedplumClient } from '@medplum/core';
import type { ChargeItem, Encounter } from '@medplum/fhirtypes';
import { chargeSnapshotExtension, readChargeSnapshot, type BhytCatalogItem } from './bhyt-catalog';
import { chargeEditRow, type ChargeEdit } from './bhyt-edit';
import { coreReq } from './core-api';
import type { ActiveSite } from './site';
import { siteMeta } from './site-meta';

export const BV01_SYSTEM = 'https://viethuong.vn/fhir/CodeSystem/bv01-duyet';
export const THANG_QT_EXT = 'https://viethuong.vn/fhir/StructureDefinition/thang-quyet-toan';
export type LoaiNhatKy = 'sua-cp' | 'them-dv' | 'tach-toa' | 'ngay-vao-ra' | 'thuoc-duyet';
export const LOAI_NK_LABEL: Record<LoaiNhatKy, string> = { 'sua-cp': 'Sửa chi phí', 'them-dv': 'Thêm DVKT', 'tach-toa': 'Tách thuốc khỏi BHYT', 'ngay-vao-ra': 'Ngày vào / ra', 'thuoc-duyet': 'Chốt thuốc duyệt' };
export type NhatKyIn = { maLk: string; encounterRef: string; patient?: string; loai: LoaiNhatKy; trangThaiHs?: string; doiTuong?: string; noiDung: string; truoc?: unknown; sau?: unknown; lyDo?: string };
export type NhatKyRow = { id: number; ma_lk: string; encounter_ref: string; patient: string | null; loai: LoaiNhatKy; trang_thai_hs: string | null; doi_tuong: string | null; noi_dung: string; truoc: Record<string, unknown> | null; sau: Record<string, unknown> | null; ly_do: string | null; created_by: string | null; created_at: string };

const qs = (o: Record<string, string | undefined>): string => new URLSearchParams(Object.entries(o).filter(([, v]) => v) as [string, string][]).toString();
export const bv01Log = (c: string, rows: NhatKyIn[]): Promise<{ ids: number[] }> => coreReq('POST', '/bv01/nhat-ky', { cskcbCode: c, rows });
export const bv01NhatKy = (c: string, from: string, to: string, o: { loai?: LoaiNhatKy; daGui?: boolean; maLk?: string } = {}): Promise<{ rows: NhatKyRow[]; so_hs: number }> =>
  coreReq('GET', `/bv01/nhat-ky?${qs({ cskcbCode: c, from, to, loai: o.loai, daGui: o.daGui ? '1' : undefined, maLk: o.maLk })}`);

const FIELD_LABEL: Record<keyof ChargeEdit, string> = { soLuong: 'SL', donGiaVp: 'Đơn giá VP', priceBhyt: 'Giá BH', tyLeTt: 'Tỷ lệ TT', maNhom: 'Nhóm', maBhyt: 'Mã BHYT', tenBhyt: 'Tên BHYT', nonBhyt: 'Ngoài BHYT' };

/** Dòng nhật ký cho các dòng chi phí vừa sửa: thuốc chuyển "ngoài BHYT" = tách toa, còn lại = sửa chi phí. */
export function nhatKyTuSua(ctx: { maLk: string; encounterRef: string; patient?: string; trangThaiHs?: string; lyDo?: string }, charges: ChargeItem[], edits: Record<string, ChargeEdit>): NhatKyIn[] {
  const out: NhatKyIn[] = [];
  for (const c of charges) {
    const e = c.id ? edits[c.id] : undefined;
    if (!e || !Object.keys(e).length) continue;
    const r = chargeEditRow(c);
    const truoc: Record<string, unknown> = {};
    const sau: Record<string, unknown> = {};
    const parts: string[] = [];
    for (const k of Object.keys(e) as (keyof ChargeEdit)[]) {
      const cu = (r as unknown as Record<string, unknown>)[k];
      const moi = e[k];
      if (cu === moi) continue;
      truoc[k] = cu ?? null;
      sau[k] = moi ?? null;
      parts.push(`${FIELD_LABEL[k]}: ${cu ?? '—'} → ${moi ?? '—'}`);
    }
    if (!parts.length) continue;
    const tach = r.isThuoc && e.nonBhyt === true && !r.nonBhyt;
    out.push({ ...ctx, loai: tach ? 'tach-toa' : 'sua-cp', doiTuong: `ChargeItem/${c.id}`, noiDung: `${r.name}: ${parts.join('; ')}`, truoc, sau });
  }
  return out;
}

export async function themDvktBv01(
  medplum: MedplumClient,
  site: ActiveSite,
  enc: Encounter,
  item: BhytCatalogItem,
  o: { soLuong: number; ngayTh: string; bacSi?: string }
): Promise<ChargeItem> {
  if (!enc.id || !enc.subject?.reference) throw new Error('Hồ sơ thiếu lượt khám / người bệnh');
  if (item.kind === 'thuoc') throw new Error('Thêm thuốc qua kê toa — màn này chỉ thêm DVKT / VTYT');
  if (!(o.soLuong > 0)) throw new Error('Số lượng phải > 0');
  const vao = enc.period?.start;
  const ra = enc.period?.end;
  if ((vao && o.ngayTh < vao) || (ra && o.ngayTh > ra)) throw new Error('Ngày thực hiện phải trong khoảng ngày vào – ngày ra của hồ sơ');
  return medplum.createResource<ChargeItem>({
    resourceType: 'ChargeItem',
    status: 'billable',
    code: { coding: [{ code: item.code, display: item.name }], text: item.name },
    extension: chargeSnapshotExtension(item.code),
    subject: enc.subject,
    context: { reference: `Encounter/${enc.id}` },
    occurrenceDateTime: o.ngayTh,
    enteredDate: new Date().toISOString(),
    performer: o.bacSi ? [{ actor: { display: o.bacSi } }] : undefined,
    quantity: { value: o.soLuong },
    priceOverride: { value: item.priceBhyt ?? item.priceVp ?? 0, currency: 'VND' },
    meta: { ...siteMeta(site), tag: [{ system: BV01_SYSTEM, code: 'dv-them', display: 'Chỉ định thêm khi duyệt BV01' }] },
  });
}

export const isDvThem = (c: ChargeItem): boolean => !!c.meta?.tag?.some((t) => t.system === BV01_SYSTEM && t.code === 'dv-them');
export const thangQtOf = (e?: Encounter): string => e?.extension?.find((x) => x.url === THANG_QT_EXT)?.valueString || '';

/** Kiểm tra ngày vào / ra: lỗi chặn lưu + cảnh báo (dịch vụ thực hiện ngoài khoảng mới). */
export function kiemTraNgayVaoRa(vao: string, ra: string, now: string, thangQt: string, dvTimes: { ten: string; at: string }[] = []): { loi: string[]; canhBao: string[] } {
  const loi: string[] = [];
  const canhBao: string[] = [];
  if (!vao) loi.push('Nhập ngày giờ vào');
  if (ra && vao && ra < vao) loi.push('Ngày ra trước ngày vào');
  if (ra && ra > now) loi.push('Ngày ra sau thời điểm hiện tại');
  if (thangQt && !/^\d{4}-(0[1-9]|1[0-2])$/.test(thangQt)) loi.push('Tháng quyết toán dạng YYYY-MM');
  if (thangQt && ra && thangQt < ra.slice(0, 7)) canhBao.push(`Tháng quyết toán ${thangQt} trước tháng ra viện ${ra.slice(0, 7)}`);
  for (const d of dvTimes) if ((vao && d.at < vao) || (ra && d.at > ra)) canhBao.push(`${d.ten} thực hiện lúc ${d.at.slice(0, 16).replace('T', ' ')} ngoài khoảng vào – ra`);
  return { loi, canhBao };
}

export async function capNhatNgayVaoRa(medplum: MedplumClient, encId: string, vao: string, ra: string, thangQt: string): Promise<{ truoc: Record<string, string>; sau: Record<string, string>; enc: Encounter }> {
  const e = await medplum.readResource('Encounter', encId);
  const truoc = { vao: e.period?.start || '', ra: e.period?.end || '', thang_qt: thangQtOf(e) };
  const ext = (e.extension || []).filter((x) => x.url !== THANG_QT_EXT);
  if (thangQt) ext.push({ url: THANG_QT_EXT, valueString: thangQt });
  const enc = await medplum.updateResource<Encounter>({ ...e, period: { start: vao, end: ra || undefined }, extension: ext.length ? ext : undefined });
  return { truoc, sau: { vao, ra, thang_qt: thangQt }, enc };
}

export type KhoangTh = { key: string; patient: string; ten: string; dv: string; nguoi: string; bd: string; kt: string };
export type TrungGio = { nguoi: string; a: KhoangTh; b: KhoangTh };
/** Cặp DVKT cùng người thực hiện, khác người bệnh, khoảng thời gian giao nhau (kt > bd của cái kia). */
export function trungGioDvkt(list: KhoangTh[]): TrungGio[] {
  const out: TrungGio[] = [];
  const g = new Map<string, KhoangTh[]>();
  for (const x of list) {
    const k = x.nguoi.trim().toLowerCase();
    if (!k || !x.bd) continue;
    g.set(k, [...(g.get(k) || []), x]);
  }
  for (const arr of g.values()) {
    arr.sort((a, b) => a.bd.localeCompare(b.bd));
    for (let i = 0; i < arr.length; i++)
      for (let j = i + 1; j < arr.length; j++) {
        if (arr[j].bd >= (arr[i].kt || arr[i].bd)) break;
        if (arr[i].patient !== arr[j].patient) out.push({ nguoi: arr[i].nguoi, a: arr[i], b: arr[j] });
      }
  }
  return out;
}

export type ThuocDuyet = { _key: string; ma: string; ten: string; dvt: string; sl_bv01: number; so_hs: number; thanh_tien_bh: number };
/** Tổng thuốc BHYT (không tính dòng ngoài BHYT) trên các hồ sơ đã duyệt. */
export function tongThuocDuyet(charges: ChargeItem[]): ThuocDuyet[] {
  const g = new Map<string, ThuocDuyet & { hs: Set<string> }>();
  for (const c of charges) {
    if (c.status === 'entered-in-error') continue;
    const s = readChargeSnapshot(c.extension);
    const r = chargeEditRow(c);
    if (!r.isThuoc || r.nonBhyt) continue;
    const ma = c.code?.coding?.[0]?.code || s?.code || r.name;
    const o = g.get(ma) || { _key: ma, ma, ten: r.name, dvt: s?.unit || '', sl_bv01: 0, so_hs: 0, thanh_tien_bh: 0, hs: new Set<string>() };
    o.sl_bv01 += r.soLuong;
    o.thanh_tien_bh += r.soLuong * (r.priceBhyt ?? r.donGiaVp) * ((r.tyLeTt ?? 100) / 100);
    o.hs.add(c.context?.reference || '');
    g.set(ma, o);
  }
  return [...g.values()].map(({ hs, ...o }) => ({ ...o, so_hs: hs.size, thanh_tien_bh: Math.round(o.thanh_tien_bh) })).sort((a, b) => a.ten.localeCompare(b.ten, 'vi'));
}

/** Ghép SL duyệt BV01 với SL xuất kho (theo mã thuốc) → chênh lệch. */
export function doiChieuThuocDuyet(duyet: ThuocDuyet[], xuat: { medication_code: string; name?: string; qty: number }[]): (ThuocDuyet & { sl_xuat: number; chenh: number })[] {
  const x = new Map<string, { name?: string; qty: number }>();
  for (const r of xuat) {
    const o = x.get(r.medication_code) || { name: r.name, qty: 0 };
    o.qty += Number(r.qty) || 0;
    x.set(r.medication_code, o);
  }
  const out = duyet.map((d) => ({ ...d, sl_xuat: x.get(d.ma)?.qty || 0, chenh: (x.get(d.ma)?.qty || 0) - d.sl_bv01 }));
  for (const [ma, o] of x) if (!duyet.some((d) => d.ma === ma) && o.qty) out.push({ _key: ma, ma, ten: o.name || ma, dvt: '', sl_bv01: 0, so_hs: 0, thanh_tien_bh: 0, sl_xuat: o.qty, chenh: o.qty });
  return out;
}
