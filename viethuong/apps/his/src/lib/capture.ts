/**
 * Đợt 8f — chụp ảnh người bệnh / văn bản và lịch sử kết quả xét nghiệm (dữ liệu Medplum của cơ sở):
 *   frmCapturePatient               ảnh chân dung → Patient.photo (Attachment Binary)
 *   frmCaptureDocument              chụp / chọn file giấy tờ (CCCD, giấy chuyển tuyến, …) → DocumentReference gắn BN + lượt khám
 *   frmLab_DiaglogKetQuaXNHistory   lịch sử kết quả XN của người bệnh: bảng chỉ số × lần làm
 * Hàm dựng bảng là hàm thuần (kiểm thử được).
 */
import type { MedplumClient } from '@medplum/core';
import type { Attachment, DocumentReference, Encounter, Observation, Patient, Practitioner, Reference } from '@medplum/fhirtypes';
import { siteMeta } from './site-meta';
import type { ActiveSite } from './site';

export const LOAI_VAN_BAN_SYSTEM = 'https://viethuong.vn/fhir/CodeSystem/van-ban-chup';
export const LOAI_VAN_BAN: { value: string; label: string }[] = [
  { value: 'cccd', label: 'CCCD / giấy tờ tùy thân' },
  { value: 'the-bhyt', label: 'Thẻ BHYT' },
  { value: 'chuyen-tuyen', label: 'Giấy chuyển tuyến' },
  { value: 'hen-kham', label: 'Giấy hẹn khám lại' },
  { value: 'kq-ngoai', label: 'Kết quả CLS nơi khác' },
  { value: 'cam-ket', label: 'Giấy cam kết / đồng ý' },
  { value: 'khac', label: 'Khác' },
];
const LOAI_LABEL = new Map(LOAI_VAN_BAN.map((x) => [x.value, x.label]));

async function upload(medplum: MedplumClient, file: File | Blob, filename: string): Promise<Attachment> {
  return medplum.createAttachment({ data: file, contentType: file.type || 'application/octet-stream', filename });
}

/** Lưu ảnh chân dung: thay ảnh đầu tiên của Patient.photo (giữ các ảnh cũ phía sau làm lịch sử). */
export async function luuAnhBenhNhan(medplum: MedplumClient, patientId: string, file: File | Blob): Promise<Patient> {
  const p = await medplum.readResource('Patient', patientId);
  const att = await upload(medplum, file, `chan-dung-${patientId.slice(0, 8)}.jpg`);
  att.creation = new Date().toISOString();
  att.title = 'Ảnh chân dung';
  return medplum.updateResource<Patient>({ ...p, photo: [att, ...(p.photo || [])].slice(0, 5) });
}

export async function xoaAnhBenhNhan(medplum: MedplumClient, patientId: string): Promise<Patient> {
  const p = await medplum.readResource('Patient', patientId);
  return medplum.updateResource<Patient>({ ...p, photo: (p.photo || []).slice(1) });
}

export type VanBan = { id: string; loai: string; loaiTen: string; moTa: string; ngay: string; url?: string; contentType?: string; encounter?: string };

export function toVanBan(d: DocumentReference): VanBan {
  const loai = d.type?.coding?.find((c) => c.system === LOAI_VAN_BAN_SYSTEM)?.code || 'khac';
  const a = d.content?.[0]?.attachment;
  return { id: d.id || '', loai, loaiTen: LOAI_LABEL.get(loai) || d.type?.text || loai, moTa: d.description || '', ngay: (d.date || d.meta?.lastUpdated || '').slice(0, 16).replace('T', ' '), url: a?.url, contentType: a?.contentType, encounter: d.context?.encounter?.[0]?.reference };
}

export async function luuVanBan(
  medplum: MedplumClient,
  site: ActiveSite,
  opts: { patient: Reference<Patient>; encounter?: Encounter; loai: string; moTa?: string; files: (File | Blob)[]; author?: Reference<Practitioner> }
): Promise<DocumentReference[]> {
  if (!opts.patient.reference) throw new Error('Thiếu người bệnh');
  if (!opts.files.length) throw new Error('Chưa có ảnh / file');
  const out: DocumentReference[] = [];
  let i = 0;
  for (const f of opts.files) {
    i++;
    const name = f instanceof File ? f.name : `${opts.loai}-${i}.jpg`;
    const att = await upload(medplum, f, name);
    att.title = name;
    out.push(
      await medplum.createResource<DocumentReference>({
        resourceType: 'DocumentReference',
        status: 'current',
        type: { coding: [{ system: LOAI_VAN_BAN_SYSTEM, code: opts.loai, display: LOAI_LABEL.get(opts.loai) }], text: LOAI_LABEL.get(opts.loai) },
        subject: opts.patient,
        date: new Date().toISOString(),
        description: opts.moTa || undefined,
        author: opts.author ? [opts.author] : undefined,
        content: [{ attachment: att }],
        context: opts.encounter?.id ? { encounter: [{ reference: `Encounter/${opts.encounter.id}` }] } : undefined,
        meta: siteMeta(site),
      })
    );
  }
  return out;
}

export async function listVanBan(medplum: MedplumClient, site: ActiveSite, patientRef: string): Promise<VanBan[]> {
  const docs = await medplum.searchResources('DocumentReference', {
    subject: patientRef,
    type: `${LOAI_VAN_BAN_SYSTEM}|`,
    status: 'current',
    _sort: '-date',
    _count: '200',
    ...(site.organizationId ? { _compartment: `Organization/${site.organizationId}` } : {}),
  });
  return docs.map(toVanBan);
}

export async function huyVanBan(medplum: MedplumClient, id: string): Promise<void> {
  const d = await medplum.readResource('DocumentReference', id);
  await medplum.updateResource({ ...d, status: 'entered-in-error' });
}

// ---------------- frmLab_DiaglogKetQuaXNHistory ----------------
export type XnLan = { key: string; ngay: string };
export type XnDong = { _key: string; ma: string; ten: string; donVi: string; csbt: string; giaTri: Record<string, { v: string; bat: boolean }> };

const obsVal = (o: Observation): string =>
  o.valueQuantity?.value != null ? String(o.valueQuantity.value) : o.valueString ?? o.valueCodeableConcept?.text ?? '';
const isAbn = (o: Observation): boolean => !!o.interpretation?.some((i) => i.coding?.some((c) => c.code && c.code !== 'N'));

/** Bảng lịch sử: mỗi dòng 1 chỉ số, mỗi cột 1 lần làm (theo ngày giờ, mới nhất trước), tối đa `maxLan` lần. */
export function bangLichSuXn(obs: Observation[], maxLan = 10): { lan: XnLan[]; rows: XnDong[] } {
  const valid = obs.filter((o) => !['entered-in-error', 'cancelled'].includes(o.status) && (o.code?.coding?.[0]?.code || o.code?.text));
  const lanSet = new Map<string, string>();
  for (const o of valid) {
    const t = o.effectiveDateTime || o.issued || o.meta?.lastUpdated || '';
    const k = o.basedOn?.[0]?.reference || t.slice(0, 16);
    const cur = lanSet.get(k);
    if (!cur || t < cur) lanSet.set(k, t);
  }
  const lan = [...lanSet.entries()]
    .map(([key, t]) => ({ key, ngay: t ? new Date(Date.parse(t) + 7 * 3600000).toISOString().slice(0, 16).replace('T', ' ') : '' }))
    .sort((a, b) => b.ngay.localeCompare(a.ngay))
    .slice(0, maxLan);
  const keep = new Set(lan.map((l) => l.key));
  const rows = new Map<string, XnDong>();
  for (const o of valid) {
    const t = o.effectiveDateTime || o.issued || o.meta?.lastUpdated || '';
    const k = o.basedOn?.[0]?.reference || t.slice(0, 16);
    if (!keep.has(k)) continue;
    const ma = o.code?.coding?.[0]?.code || o.code?.text || '';
    const r = rows.get(ma) || { _key: ma, ma, ten: o.code?.text || o.code?.coding?.[0]?.display || ma, donVi: o.valueQuantity?.unit || '', csbt: '', giaTri: {} };
    const rr = o.referenceRange?.[0];
    if (!r.csbt && rr) r.csbt = [rr.low?.value, rr.high?.value].map((x) => (x == null ? '' : String(x))).join(' - ');
    if (!r.donVi && o.valueQuantity?.unit) r.donVi = o.valueQuantity.unit;
    // Lấy kết quả chính thức (final/amended) nếu cùng lần có cả preliminary
    const prev = r.giaTri[k];
    if (!prev || o.status === 'final' || o.status === 'amended') r.giaTri[k] = { v: obsVal(o), bat: isAbn(o) };
    rows.set(ma, r);
  }
  return { lan, rows: [...rows.values()].sort((a, b) => a.ten.localeCompare(b.ten, 'vi')) };
}

export async function loadLichSuXn(medplum: MedplumClient, site: ActiveSite | undefined, patientRef: string): Promise<Observation[]> {
  return medplum.searchResources('Observation', {
    subject: patientRef,
    category: 'laboratory',
    _sort: '-date',
    _count: '1000',
    ...(site?.organizationId ? { _compartment: `Organization/${site.organizationId}` } : {}),
  });
}
