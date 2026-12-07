/**
 * Đợt 9c — CĐHA theo loại máy (frmPacs_CTScanner, frmPacs_DoMatDoXuong, đọc trả KQ siêu âm / X-quang / nội soi / điện tim),
 * chuyển phòng thực hiện / đọc kết quả (frmHis_KB_ChuyenPhongDocTraKQ), STT kết luận khám (frm_KB_CapSTT_KL, frmHis_CapSTTKL_Kham).
 * Hàm phân loại / trạng thái là hàm thuần.
 */
import type { MedplumClient } from '@medplum/core';
import type { DiagnosticReport, Encounter, Location, ServiceRequest, Task } from '@medplum/fhirtypes';
import { postDocNumber } from './core-api';
import { STT_CODE_SYSTEM, type ActiveSite } from './site';
import { siteMeta } from './site-meta';

export type ModKey = 'ct' | 'dmdx' | 'sieu-am' | 'x-quang' | 'noi-soi' | 'dien-tim' | 'mri' | 'khac';
export const MODALITY: { key: ModKey; label: string; re: RegExp; winsoft: string }[] = [
  { key: 'ct', label: 'CT Scanner', re: /\bCT\b|cắt lớp|cat lop|ct ?scan|msct/i, winsoft: 'Pacs_CTScanner' },
  { key: 'mri', label: 'Cộng hưởng từ (MRI)', re: /\bMRI\b|cộng hưởng từ|cong huong tu/i, winsoft: 'Pacs_MRI' },
  { key: 'dmdx', label: 'Đo mật độ xương', re: /mật độ xương|mat do xuong|loãng xương|loang xuong|dexa|\bBMD\b/i, winsoft: 'Pacs_DoMatDoXuong' },
  { key: 'sieu-am', label: 'Siêu âm', re: /siêu âm|sieu am|doppler|\bSA[- ]/i, winsoft: 'Pacs_SieuAm' },
  { key: 'x-quang', label: 'X-Quang', re: /x[- ]?quang|xquang|x[- ]?ray|chụp phim/i, winsoft: 'Pacs_XQuang' },
  { key: 'noi-soi', label: 'Nội soi', re: /nội soi|noi soi/i, winsoft: 'Pacs_NoiSoi' },
  { key: 'dien-tim', label: 'Điện tim - TDCN', re: /điện tim|dien tim|\bECG\b|\bEKG\b|điện não|lưu huyết|holter|hô hấp ký/i, winsoft: 'Pacs_DienTim' },
];

/** Loại máy của chỉ định CĐHA — theo mã / tên dịch vụ (thứ tự khai báo: CT, MRI trước siêu âm / X-quang). */
export function modalityOf(sr: Pick<ServiceRequest, 'code'>): ModKey {
  const s = [sr.code?.text, ...(sr.code?.coding || []).flatMap((c) => [c.code, c.display])].filter(Boolean).join(' ');
  return MODALITY.find((m) => m.re.test(s))?.key || 'khac';
}

export type TrangThaiCls = 'khong-cd' | 'cho-kq' | 'du-kq';
/** Trạng thái CLS của lượt khám: không chỉ định / còn chờ kết quả / đã đủ kết quả (cho cấp STT kết luận). */
export function trangThaiCls(srs: ServiceRequest[], reports: DiagnosticReport[]): { tt: TrangThaiCls; tong: number; xong: number } {
  const cls = srs.filter((s) => ['xn', 'cdha', 'thu-thuat'].includes(s.category?.[0]?.text || '') && s.status !== 'revoked' && s.status !== 'entered-in-error');
  const done = new Set(reports.filter((r) => r.status === 'final' || r.status === 'amended').flatMap((r) => (r.basedOn || []).map((b) => b.reference)));
  const xong = cls.filter((s) => s.status === 'completed' || done.has(`ServiceRequest/${s.id}`)).length;
  return { tt: !cls.length ? 'khong-cd' : xong >= cls.length ? 'du-kq' : 'cho-kq', tong: cls.length, xong };
}

/** Chuyển phòng thực hiện / đọc trả kết quả cho chỉ định (chưa có kết quả). */
export async function chuyenPhongSr(medplum: MedplumClient, srId: string, loc: Location): Promise<ServiceRequest> {
  const sr = await medplum.readResource('ServiceRequest', srId);
  if (sr.status !== 'active') throw new Error('Chỉ định đã có kết quả / đã hủy — không chuyển phòng');
  return medplum.updateResource<ServiceRequest>({ ...sr, locationReference: [{ reference: `Location/${loc.id}`, display: loc.name }] });
}

/** Chuyển phòng khám của lượt khám đang mở (hồ sơ đã đóng thì chặn — như WinSoft). */
export async function chuyenPhongKham(medplum: MedplumClient, encId: string, loc: Location): Promise<Encounter> {
  const e = await medplum.readResource('Encounter', encId);
  if (e.status === 'finished' || e.status === 'cancelled' || e.status === 'entered-in-error') throw new Error('Hồ sơ đã đóng — không chuyển phòng');
  const old = (e.location || []).map((l) => ({ ...l, status: 'completed' as const }));
  return medplum.updateResource<Encounter>({ ...e, location: [...old, { location: { reference: `Location/${loc.id}`, display: loc.name }, status: 'active' }] });
}

export const STT_KL_CODE = 'cap-stt-kl';
export const sttKlOf = (tasks: Task[], encRef: string): string | undefined =>
  tasks.find((t) => t.encounter?.reference === encRef && t.code?.coding?.some((c) => c.code === STT_KL_CODE) && t.status !== 'cancelled')?.code?.text?.replace(/^STT KL /, '');

export async function capSttKl(medplum: MedplumClient, site: ActiveSite, enc: Encounter, room?: string): Promise<string> {
  if (!site.cskcbCode) throw new Error('Thiếu mã cơ sở');
  const day = new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);
  const doc = (await postDocNumber(site.cskcbCode, `STTKL-${day}`)).docNumber;
  const stt = String(Number(doc.split('-').pop()));
  await medplum.createResource<Task>({
    resourceType: 'Task',
    status: 'ready',
    intent: 'order',
    code: { coding: [{ system: STT_CODE_SYSTEM, code: STT_KL_CODE, display: 'STT kết luận khám' }], text: `STT KL ${stt}` },
    description: `STT kết luận ${stt}${room ? ` — ${room}` : ''}`,
    authoredOn: new Date().toISOString(),
    for: enc.subject as Task['for'],
    encounter: { reference: `Encounter/${enc.id}` },
    location: enc.location?.find((l) => l.status === 'active')?.location || enc.location?.[0]?.location,
    meta: siteMeta(site),
  });
  return stt;
}
