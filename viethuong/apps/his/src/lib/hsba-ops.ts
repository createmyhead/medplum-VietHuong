import type { MedplumClient } from '@medplum/core';
import type { ChargeItem, Condition, Encounter, MedicationRequest, Patient, ServiceRequest } from '@medplum/fhirtypes';
import { chargeAmountVnd } from './bhyt-share';
import type { ActiveSite } from './site';
import { siteMeta } from './site-meta';

/** WinSoft KB_Huy_DongHS_DKKham — mở lại Encounter finished → in-progress. */
export async function reopenEncounter(
  medplum: MedplumClient,
  site: ActiveSite,
  encounter: Encounter
): Promise<Encounter> {
  if (encounter.status !== 'finished' && encounter.status !== 'cancelled') {
    throw new Error('Chỉ mở lại hồ sơ finished/cancelled');
  }
  return medplum.updateResource({
    ...encounter,
    status: 'in-progress',
    meta: {
      ...encounter.meta,
      ...siteMeta(site),
      tag: [
        ...(encounter.meta?.tag || []).filter(
          (t) => t.system !== 'https://viethuong.vn/fhir/CodeSystem/hsba-op'
        ),
        {
          system: 'https://viethuong.vn/fhir/CodeSystem/hsba-op',
          code: 'reopened',
          display: 'Hủy đóng HS (KB_Huy_DongHS_DKKham)',
        },
      ],
    },
  });
}

/** Một dòng bảng kê khi hủy hồ sơ ĐKKB (frmPopupCancelServiceDetail). */
export type HuyDkkbDong = {
  ref: string;
  loai: 'dich-vu' | 'thuoc' | 'phi';
  ten: string;
  sl: number;
  tien: number;
  trangThai: string;
  daThu: boolean;
  /** Lý do không hủy được dòng này (đã thu tiền / đã có kết quả / đã cấp phát) */
  chan?: string;
};

const DONE_SR = new Set(['revoked', 'entered-in-error']);
const DONE_MR = new Set(['cancelled', 'entered-in-error', 'stopped']);

/** Dựng bảng kê hủy từ dữ liệu lượt khám — thuần, kiểm thử được. */
export function bangKeHuyDkkb(charges: ChargeItem[], srs: ServiceRequest[], mrs: MedicationRequest[]): HuyDkkbDong[] {
  const out: HuyDkkbDong[] = [];
  const liveCharges = charges.filter((c) => c.status !== 'entered-in-error');
  const chargeOf = (ref: string): ChargeItem[] => liveCharges.filter((c) => c.supportingInformation?.[0]?.reference === ref);
  const seen = new Set<string>();
  for (const sr of srs) {
    if (!sr.id || DONE_SR.has(sr.status)) continue;
    const ref = `ServiceRequest/${sr.id}`;
    const cs = chargeOf(ref);
    cs.forEach((c) => seen.add(c.id || ''));
    const daThu = cs.some((c) => c.status === 'billed');
    out.push({
      ref,
      loai: 'dich-vu',
      ten: sr.code?.text || sr.code?.coding?.[0]?.display || 'Dịch vụ',
      sl: cs[0]?.quantity?.value || 1,
      tien: cs.reduce((s, c) => s + chargeAmountVnd(c), 0),
      trangThai: sr.status,
      daThu,
      chan: daThu ? 'Đã thu tiền — hoàn tiền trước' : sr.status === 'completed' ? 'Đã có kết quả' : undefined,
    });
  }
  for (const mr of mrs) {
    if (!mr.id || DONE_MR.has(mr.status)) continue;
    const ref = `MedicationRequest/${mr.id}`;
    const cs = chargeOf(ref);
    cs.forEach((c) => seen.add(c.id || ''));
    const daThu = cs.some((c) => c.status === 'billed');
    out.push({
      ref,
      loai: 'thuoc',
      ten: mr.medicationCodeableConcept?.text || mr.medicationCodeableConcept?.coding?.[0]?.display || 'Thuốc',
      sl: mr.dispenseRequest?.quantity?.value || 0,
      tien: cs.reduce((s, c) => s + chargeAmountVnd(c), 0),
      trangThai: mr.status,
      daThu,
      chan: daThu ? 'Đã thu tiền — hoàn tiền trước' : mr.status === 'completed' ? 'Đã cấp phát — hoàn thuốc trước' : undefined,
    });
  }
  for (const c of liveCharges) {
    if (seen.has(c.id || '')) continue;
    out.push({
      ref: `ChargeItem/${c.id}`,
      loai: 'phi',
      ten: c.code?.text || c.code?.coding?.[0]?.display || 'Phí',
      sl: c.quantity?.value || 1,
      tien: chargeAmountVnd(c),
      trangThai: c.status,
      daThu: c.status === 'billed',
      chan: c.status === 'billed' ? 'Đã thu tiền — hoàn tiền trước' : undefined,
    });
  }
  return out;
}

export async function loadBangKeHuyDkkb(medplum: MedplumClient, site: ActiveSite, encounter: Encounter): Promise<HuyDkkbDong[]> {
  const ctx = `Encounter/${encounter.id}`;
  const comp = site.organizationId ? { _compartment: `Organization/${site.organizationId}` } : {};
  const [charges, srs, mrs] = await Promise.all([
    medplum.searchResources('ChargeItem', { context: ctx, ...comp, _count: 500 }),
    medplum.searchResources('ServiceRequest', { encounter: ctx, ...comp, _count: 500 }),
    medplum.searchResources('MedicationRequest', { encounter: ctx, ...comp, _count: 500 }),
  ]);
  return bangKeHuyDkkb(charges, srs, mrs);
}

/**
 * WinSoft KB_Huy_HoSoDKKB — hủy đăng ký: chặn khi còn dòng đã thu tiền / đã có KQ / đã cấp phát;
 * ngược lại hủy chỉ định CLS (revoked), hủy toa (nhả tồn treo), hủy phí chưa thu, rồi Encounter → cancelled.
 */
export async function cancelEncounterReg(
  medplum: MedplumClient,
  site: ActiveSite,
  encounter: Encounter,
  reason: string,
  opts: { dangGiuThe?: string[] } = {}
): Promise<Encounter> {
  if (!reason.trim()) throw new Error('Nhập lý do hủy');
  if (opts.dangGiuThe?.length) throw new Error(`Đang giữ ${opts.dangGiuThe.join(', ')} của bệnh nhân — trả thẻ trước khi hủy`);
  const rows = await loadBangKeHuyDkkb(medplum, site, encounter);
  const chan = rows.filter((r) => r.chan);
  if (chan.length) throw new Error(`Không hủy được: ${chan.map((r) => `${r.ten} (${r.chan})`).join('; ')}`);
  const { revokeMedicationOrder, revokeServiceOrder } = await import('./workflow');
  for (const r of rows) {
    const [type, id] = r.ref.split('/');
    if (type === 'ServiceRequest') await revokeServiceOrder(medplum, await medplum.readResource('ServiceRequest', id), site);
    else if (type === 'MedicationRequest') await revokeMedicationOrder(medplum, await medplum.readResource('MedicationRequest', id), site);
    else {
      const c = await medplum.readResource('ChargeItem', id);
      if (c.status !== 'billed') await medplum.updateResource<ChargeItem>({ ...c, status: 'entered-in-error' });
    }
  }
  return medplum.updateResource({
    ...encounter,
    status: 'cancelled',
    reasonCode: [...(encounter.reasonCode || []), { text: `Hủy ĐKKB: ${reason.trim()}` }],
    meta: {
      ...encounter.meta,
      ...siteMeta(site),
      tag: [
        ...(encounter.meta?.tag || []).filter((t) => t.system !== 'https://viethuong.vn/fhir/CodeSystem/hsba-op'),
        { system: 'https://viethuong.vn/fhir/CodeSystem/hsba-op', code: 'cancelled-reg', display: 'Hủy hồ sơ ĐKKB' },
      ],
    },
  });
}

/** WinSoft KB_TomTatHSSKCaNhan — tóm tắt ICD + số đợt khám. */
export async function tomTatHssk(
  medplum: MedplumClient,
  site: ActiveSite,
  patient: Patient
): Promise<{
  encounters: number;
  conditions: { code: string; display: string; date?: string }[];
  patientName: string;
}> {
  if (!patient.id || !site.organizationId) {
    return { encounters: 0, conditions: [], patientName: '' };
  }
  const [encs, conds] = await Promise.all([
    medplum.searchResources('Encounter', {
      subject: `Patient/${patient.id}`,
      _compartment: `Organization/${site.organizationId}`,
      _count: 50,
    }),
    medplum.searchResources('Condition', {
      subject: `Patient/${patient.id}`,
      _compartment: `Organization/${site.organizationId}`,
      _count: 50,
      _sort: '-recorded-date',
    }),
  ]);
  return {
    encounters: encs.length,
    patientName:
      patient.name?.[0]?.text ||
      [patient.name?.[0]?.given?.join(' '), patient.name?.[0]?.family].filter(Boolean).join(' ') ||
      patient.id,
    conditions: (conds as Condition[]).map((c) => ({
      code: c.code?.coding?.[0]?.code || '',
      display: c.code?.coding?.[0]?.display || c.code?.text || '',
      date: (c.recordedDate || '').slice(0, 10),
    })),
  };
}
