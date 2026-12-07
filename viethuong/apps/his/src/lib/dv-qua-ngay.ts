/**
 * frmHis_DeleteDVKTKhongThucHien — DVKT khai báo "tự xóa khi qua ngày chưa thực hiện" (khai báo dùng chung
 * `dv-xoa-qua-ngay`): tìm chỉ định của các ngày trước còn chưa thực hiện, chưa thu tiền → hủy (revoked) + hủy phí.
 */
import type { MedplumClient } from '@medplum/core';
import type { ChargeItem, ServiceRequest } from '@medplum/fhirtypes';
import { byIds, fetchAll } from './bc-medplum';
import { chargeAmountVnd } from './bhyt-share';
import { dmList } from './dm-chung';
import type { ActiveSite } from './site';

export type DvQuaNgay = { srId: string; ngay: string; ma: string; ten: string; encounter: string; patient: string; hoTen: string; tien: number };

const OPEN = new Set(['draft', 'active', 'on-hold']);
export const vnToday = (now = new Date()): string => new Date(now.getTime() + 7 * 3600000).toISOString().slice(0, 10);
const vnDate = (iso?: string): string => (iso ? vnToday(new Date(iso)) : '');

/** Lọc thuần: chỉ định mở, mã thuộc danh sách, ngày chỉ định < hôm nay, không có phí đã thu. */
export function locDvQuaNgay(srs: ServiceRequest[], charges: ChargeItem[], codes: Set<string>, today: string): DvQuaNgay[] {
  const byRef = new Map<string, ChargeItem[]>();
  for (const c of charges) {
    if (c.status === 'entered-in-error') continue;
    const r = c.supportingInformation?.[0]?.reference || '';
    byRef.set(r, [...(byRef.get(r) || []), c]);
  }
  const out: DvQuaNgay[] = [];
  for (const sr of srs) {
    if (!sr.id || !OPEN.has(sr.status)) continue;
    const ma = sr.code?.coding?.map((c) => c.code || '').find((c) => codes.has(c));
    if (!ma) continue;
    const ngay = vnDate(sr.authoredOn || sr.meta?.lastUpdated);
    if (!ngay || ngay >= today) continue;
    const cs = byRef.get(`ServiceRequest/${sr.id}`) || [];
    if (cs.some((c) => c.status === 'billed')) continue;
    out.push({
      srId: sr.id,
      ngay,
      ma,
      ten: sr.code?.text || sr.code?.coding?.[0]?.display || ma,
      encounter: sr.encounter?.reference || '',
      patient: sr.subject?.reference || '',
      hoTen: sr.subject?.display || '',
      tien: cs.reduce((s, c) => s + chargeAmountVnd(c), 0),
    });
  }
  return out.sort((a, b) => a.ngay.localeCompare(b.ngay));
}

export async function timDvQuaNgay(medplum: MedplumClient, site: ActiveSite, from: string): Promise<{ rows: DvQuaNgay[]; soMa: number }> {
  const codes = new Set((await dmList(site.cskcbCode || '', 'dv-xoa-qua-ngay')).rows.filter((r) => !r.an).map((r) => r.ma));
  if (!codes.size) return { rows: [], soMa: 0 };
  const today = vnToday();
  const comp: Record<string, string> = site.organizationId ? { _compartment: `Organization/${site.organizationId}` } : {};
  const srs = await fetchAll<ServiceRequest>(medplum, 'ServiceRequest', { ...comp, status: 'draft,active,on-hold', authored: [`ge${from}`, `lt${today}`] });
  const cand = srs.filter((s) => s.code?.coding?.some((c) => codes.has(c.code || '')));
  const encs = [...new Set(cand.map((s) => s.encounter?.reference).filter((x): x is string => !!x))];
  const charges: ChargeItem[] = [];
  for (let i = 0; i < encs.length; i += 50) charges.push(...(await fetchAll<ChargeItem>(medplum, 'ChargeItem', { ...comp, context: encs.slice(i, i + 50).join(',') })));
  const rows = locDvQuaNgay(cand, charges, codes, today);
  const pts = await byIds(medplum, 'Patient', rows.map((r) => r.patient));
  for (const r of rows) {
    const p = pts.get(r.patient) as { name?: { text?: string; family?: string; given?: string[] }[] } | undefined;
    if (!r.hoTen && p?.name?.[0]) r.hoTen = p.name[0].text || [p.name[0].family, ...(p.name[0].given || [])].filter(Boolean).join(' ');
  }
  return { rows, soMa: codes.size };
}

/** Hủy các chỉ định đã chọn (kiểm tra lại trạng thái ngay trước khi hủy). */
export async function xoaDvQuaNgay(medplum: MedplumClient, site: ActiveSite, srIds: string[]): Promise<{ xoa: number; boQua: string[] }> {
  const { revokeServiceOrder } = await import('./workflow');
  let xoa = 0;
  const boQua: string[] = [];
  for (const id of srIds) {
    const sr = await medplum.readResource('ServiceRequest', id);
    if (!OPEN.has(sr.status)) {
      boQua.push(`${sr.code?.text || id}: trạng thái ${sr.status}`);
      continue;
    }
    await revokeServiceOrder(medplum, { ...sr, note: [...(sr.note || []), { text: 'Tự xóa: qua ngày chưa thực hiện (frmHis_DeleteDVKTKhongThucHien)' }] }, site);
    xoa++;
  }
  return { xoa, boQua };
}
