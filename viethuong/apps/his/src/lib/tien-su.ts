/**
 * frmKB_RelationPatient — tiền sử bệnh bản thân và gia đình (Medplum):
 *   bản thân  → Condition (category problem-list-item + loại bệnh), onsetString = năm phát hiện
 *   gia đình  → FamilyMemberHistory (quan hệ theo khai báo dùng chung `quan-he-gd` = frmMenuRelationPatient)
 * Xóa = đánh dấu entered-in-error (giữ vết), như WinSoft xóa dòng.
 */
import type { MedplumClient } from '@medplum/core';
import type { Condition, FamilyMemberHistory, Patient, Reference } from '@medplum/fhirtypes';
import type { ActiveSite } from './site';
import { siteMeta } from './site-meta';

export const TIEN_SU_LOAI_SYSTEM = 'https://viethuong.vn/fhir/CodeSystem/tien-su-loai';
export const QUAN_HE_GD_SYSTEM = 'https://viethuong.vn/fhir/CodeSystem/quan-he-gd';
export const NGHE_NGHIEP_EXT = 'https://viethuong.vn/fhir/StructureDefinition/nghe-nghiep';
export const LOAI_BENH = ['Bệnh mạn tính', 'Bệnh truyền nhiễm', 'Phẫu thuật / thủ thuật', 'Dị ứng', 'Thói quen (rượu, thuốc lá…)', 'Khác'];
const CAT = 'http://terminology.hl7.org/CodeSystem/condition-category';

export type TsBanThan = { id?: string; tenBenh: string; namPhatHien?: string; loai?: string; ghiChu?: string };
export type TsGiaDinh = { id?: string; quanHeMa: string; quanHeTen: string; noiDung?: string; tuoi?: number | null; ngheNghiep?: string; tienSuBenh?: string };

export function validateBanThan(r: TsBanThan, now = new Date()): string | null {
  if (!r.tenBenh.trim()) return 'Nhập tên bệnh';
  if (r.namPhatHien) {
    const y = Number(r.namPhatHien);
    if (!/^\d{4}$/.test(r.namPhatHien) || y < 1900 || y > now.getFullYear()) return `Năm phát hiện phải từ 1900 đến ${now.getFullYear()}`;
  }
  return null;
}
export function validateGiaDinh(r: TsGiaDinh): string | null {
  if (!r.quanHeMa) return 'Chọn quan hệ gia đình';
  if (!r.tienSuBenh?.trim() && !r.noiDung?.trim()) return 'Nhập tiền sử bệnh hoặc nội dung';
  if (r.tuoi != null && (!Number.isInteger(r.tuoi) || r.tuoi < 0 || r.tuoi > 130)) return 'Tuổi không hợp lệ (0–130)';
  return null;
}

export function banThanToCondition(r: TsBanThan, patient: Reference<Patient>, site: ActiveSite): Condition {
  return {
    resourceType: 'Condition',
    clinicalStatus: { coding: [{ system: 'http://terminology.hl7.org/CodeSystem/condition-clinical', code: 'active' }] },
    verificationStatus: { coding: [{ system: 'http://terminology.hl7.org/CodeSystem/condition-ver-status', code: 'confirmed' }] },
    category: [
      { coding: [{ system: CAT, code: 'problem-list-item', display: 'Tiền sử' }] },
      ...(r.loai ? [{ coding: [{ system: TIEN_SU_LOAI_SYSTEM, code: r.loai, display: r.loai }], text: r.loai }] : []),
    ],
    code: { text: r.tenBenh.trim() },
    subject: patient,
    onsetString: r.namPhatHien || undefined,
    recordedDate: new Date().toISOString(),
    note: r.ghiChu?.trim() ? [{ text: r.ghiChu.trim() }] : undefined,
    meta: siteMeta(site),
  };
}
export function conditionToBanThan(c: Condition): TsBanThan {
  return {
    id: c.id,
    tenBenh: c.code?.text || c.code?.coding?.[0]?.display || '',
    namPhatHien: c.onsetString || '',
    loai: c.category?.flatMap((x) => x.coding || []).find((x) => x.system === TIEN_SU_LOAI_SYSTEM)?.code || '',
    ghiChu: c.note?.map((n) => n.text).join('; ') || '',
  };
}

export function giaDinhToFmh(r: TsGiaDinh, patient: Reference<Patient>, site: ActiveSite): FamilyMemberHistory {
  return {
    resourceType: 'FamilyMemberHistory',
    status: 'completed',
    patient,
    date: new Date().toISOString(),
    relationship: { coding: [{ system: QUAN_HE_GD_SYSTEM, code: r.quanHeMa, display: r.quanHeTen }], text: r.quanHeTen },
    name: r.noiDung?.trim() || undefined,
    ageAge: r.tuoi != null ? { value: r.tuoi, unit: 'năm', system: 'http://unitsofmeasure.org', code: 'a' } : undefined,
    condition: r.tienSuBenh?.trim() ? [{ code: { text: r.tienSuBenh.trim() } }] : undefined,
    extension: r.ngheNghiep?.trim() ? [{ url: NGHE_NGHIEP_EXT, valueString: r.ngheNghiep.trim() }] : undefined,
    meta: siteMeta(site),
  };
}
export function fmhToGiaDinh(f: FamilyMemberHistory): TsGiaDinh {
  const c = f.relationship?.coding?.find((x) => x.system === QUAN_HE_GD_SYSTEM);
  return {
    id: f.id,
    quanHeMa: c?.code || '',
    quanHeTen: c?.display || f.relationship?.text || '',
    noiDung: f.name || '',
    tuoi: f.ageAge?.value ?? null,
    ngheNghiep: f.extension?.find((e) => e.url === NGHE_NGHIEP_EXT)?.valueString || '',
    tienSuBenh: f.condition?.map((x) => x.code?.text).filter(Boolean).join('; ') || '',
  };
}

export async function loadTienSu(medplum: MedplumClient, patientRef: string): Promise<{ banThan: TsBanThan[]; giaDinh: TsGiaDinh[] }> {
  const [conds, fmh] = await Promise.all([
    medplum.searchResources('Condition', { subject: patientRef, category: `${CAT}|problem-list-item`, _count: 200 }),
    medplum.searchResources('FamilyMemberHistory', { patient: patientRef, _count: 200 }),
  ]);
  return {
    banThan: conds.filter((c) => c.verificationStatus?.coding?.[0]?.code !== 'entered-in-error').map(conditionToBanThan),
    giaDinh: fmh.filter((f) => f.status !== 'entered-in-error').map(fmhToGiaDinh),
  };
}

export async function saveBanThan(medplum: MedplumClient, r: TsBanThan, patient: Reference<Patient>, site: ActiveSite): Promise<void> {
  const err = validateBanThan(r);
  if (err) throw new Error(err);
  const res = banThanToCondition(r, patient, site);
  if (r.id) {
    const old = await medplum.readResource('Condition', r.id);
    await medplum.updateResource<Condition>({ ...old, ...res, id: r.id, meta: old.meta, recordedDate: old.recordedDate });
  } else await medplum.createResource(res);
}
export async function saveGiaDinh(medplum: MedplumClient, r: TsGiaDinh, patient: Reference<Patient>, site: ActiveSite): Promise<void> {
  const err = validateGiaDinh(r);
  if (err) throw new Error(err);
  const res = giaDinhToFmh(r, patient, site);
  if (r.id) {
    const old = await medplum.readResource('FamilyMemberHistory', r.id);
    await medplum.updateResource<FamilyMemberHistory>({ ...old, ...res, id: r.id, meta: old.meta, date: old.date });
  } else await medplum.createResource(res);
}
export async function xoaBanThan(medplum: MedplumClient, id: string): Promise<void> {
  const old = await medplum.readResource('Condition', id);
  await medplum.updateResource<Condition>({ ...old, verificationStatus: { coding: [{ system: 'http://terminology.hl7.org/CodeSystem/condition-ver-status', code: 'entered-in-error' }] } });
}
export async function xoaGiaDinh(medplum: MedplumClient, id: string): Promise<void> {
  const old = await medplum.readResource('FamilyMemberHistory', id);
  await medplum.updateResource<FamilyMemberHistory>({ ...old, status: 'entered-in-error' });
}
