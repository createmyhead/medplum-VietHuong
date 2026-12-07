/**
 * Đợt 9b — tủ trực (core /tt/*): cơ số, xuất thuốc / VTTH / hóa chất cho người bệnh, hủy, bảng kê.
 * Xuất cho người bệnh tạo ChargeItem (chờ thu) theo tiền từng dòng; hủy phiếu chỉ khi các dòng tiền chưa thu.
 */
import type { MedplumClient } from '@medplum/core';
import type { ChargeItem, Patient, Reference } from '@medplum/fhirtypes';
import { chargeSnapshotExtension } from './bhyt-catalog';
import { coreReq } from './core-api';
import type { ActiveSite } from './site';
import { siteMeta } from './site-meta';

export const TU_TRUC_SYSTEM = 'https://viethuong.vn/fhir/CodeSystem/tu-truc-phieu';
export type TtNguon = 'kham' | 'cls' | 'xn';
export type TtLoai = 'thuoc' | 'vtth' | 'hoa-chat';
export type CoSoRow = { ma: string; ten: string; dvt: string | null; co_so: number; ton: number; can_bu: number; co_khai_bao: boolean };
export type TtLine = { ma: string; ten: string; dvt: string | null; loai: TtLoai; sl: number; tien: number; allocs: { lot: string; han: string | null; sl: number; gia: number }[] };
export type TtPhieu = {
  id: string;
  so_phieu: string;
  kho: string;
  nguon: TtNguon;
  encounter_ref: string | null;
  patient_ref: string | null;
  patient_display: string | null;
  lines: TtLine[];
  tong: number;
  ghi_chu: string | null;
  status: 'xuat' | 'huy';
  created_at: string;
  created_by: string | null;
  ly_do_huy: string | null;
};
export const NGUON_TT: { value: TtNguon; label: string }[] = [
  { value: 'kham', label: 'Phòng khám' },
  { value: 'cls', label: 'Cận lâm sàng' },
  { value: 'xn', label: 'Xét nghiệm' },
];

const qs = (o: Record<string, string | undefined>): string =>
  new URLSearchParams(Object.entries(o).filter(([, v]) => v) as [string, string][]).toString();
export const ttCoSo = (c: string, kho: string): Promise<{ rows: CoSoRow[] }> => coreReq('GET', `/tt/co-so?${qs({ cskcbCode: c, kho })}`);
export const ttSaveCoSo = (c: string, kho: string, rows: { ma: string; ten?: string; dvt?: string | null; co_so: number }[]): Promise<{ so_dong: number }> =>
  coreReq('POST', '/tt/co-so/save', { cskcbCode: c, kho, rows });
export const ttDs = (c: string, q: { from?: string; to?: string; kho?: string; nguon?: string; encounterRef?: string }): Promise<{ rows: TtPhieu[] }> =>
  coreReq('GET', `/tt/xuat?${qs({ cskcbCode: c, ...q })}`);
export const ttBangKe = (c: string, from: string, to: string, kho?: string): Promise<{ rows: Record<string, unknown>[] }> => coreReq('GET', `/tt/bang-ke?${qs({ cskcbCode: c, from, to, kho })}`);

/** Xuất tủ trực cho người bệnh rồi tạo dòng tiền chờ thu. */
export async function ttXuat(
  medplum: MedplumClient,
  site: ActiveSite,
  o: { kho: string; nguon: TtNguon; encounterId?: string; patient: Reference<Patient>; lines: { ma: string; ten: string; sl: number; loai: TtLoai }[]; ghiChu?: string; tinhTien: boolean }
): Promise<{ phieu: { id: string; so_phieu: string; tong: number; lines: TtLine[] }; charges: number }> {
  if (!site.cskcbCode) throw new Error('Thiếu mã cơ sở');
  const phieu = await coreReq<{ id: string; so_phieu: string; tong: number; lines: TtLine[] }>('POST', '/tt/xuat', {
    cskcbCode: site.cskcbCode,
    kho: o.kho,
    nguon: o.nguon,
    encounterRef: o.encounterId ? `Encounter/${o.encounterId}` : undefined,
    patientRef: o.patient.reference,
    patientDisplay: o.patient.display,
    lines: o.lines,
    ghiChu: o.ghiChu,
  });
  let charges = 0;
  if (o.tinhTien && o.encounterId) {
    for (const l of phieu.lines) {
      if (!(l.tien > 0)) continue;
      await medplum.createResource<ChargeItem>({
        resourceType: 'ChargeItem',
        status: 'billable',
        identifier: [{ system: TU_TRUC_SYSTEM, value: `${phieu.id}|${l.ma}` }],
        code: { text: `${l.ten} (tủ trực)` },
        subject: o.patient,
        context: { reference: `Encounter/${o.encounterId}` },
        occurrenceDateTime: new Date().toISOString(),
        quantity: { value: l.sl },
        priceOverride: { value: l.tien, currency: 'VND' },
        extension: chargeSnapshotExtension(l.ma),
        note: [{ text: `Phiếu xuất tủ trực ${phieu.so_phieu}` }],
        meta: siteMeta(site),
      });
      charges++;
    }
  }
  return { phieu, charges };
}

/** Hủy phiếu: chặn nếu tiền đã thu; hủy kho ở core rồi hủy dòng tiền chờ thu. */
export async function ttHuy(medplum: MedplumClient, site: ActiveSite, p: TtPhieu, lyDo: string): Promise<void> {
  if (!site.cskcbCode) throw new Error('Thiếu mã cơ sở');
  const cs = await medplum.searchResources('ChargeItem', { identifier: p.lines.map((l) => `${TU_TRUC_SYSTEM}|${p.id}|${l.ma}`).join(','), _count: 100 });
  const daThu = cs.filter((c) => c.status === 'billed');
  if (daThu.length) throw new Error(`Đã thu tiền ${daThu.length} dòng của phiếu — hoàn tiền ở thu ngân trước khi hủy`);
  await coreReq('POST', '/tt/huy', { cskcbCode: site.cskcbCode, id: p.id, lyDo });
  for (const c of cs) if (c.status === 'billable') await medplum.updateResource<ChargeItem>({ ...c, status: 'entered-in-error', note: [...(c.note || []), { text: `Hủy phiếu tủ trực: ${lyDo}` }] });
}
