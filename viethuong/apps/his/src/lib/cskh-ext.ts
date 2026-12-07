/**
 * Đợt 9g — CSKH mở rộng:
 *   dienMau / chuanHoaSdt / MAU_SMS   mẫu tin nhắn hẹn tái khám có biến {ten} {ngay} {gio} {bac_si} {phong_kham} {hotline} (frmKB_SendSMSContent)
 *   guiSmsHangLoat                    gửi tin cho danh sách lịch hẹn / người bệnh (frmCSKHListSendSMS) — Communication gắn about Appointment/Encounter
 *   guiHoSoEmail / tomTatHoSo          gửi hồ sơ khám qua email (frmHSBA_SendEmail): chẩn đoán, kết luận CLS, toa thuốc
 *   llv*                               lịch làm việc nhân viên (core /llv/*, frmHis_SchedulesForDoctor)
 * Gửi SMS / email vẫn là chạy thử (không gọi nhà mạng / SMTP) cho tới khi khai báo tài khoản; mọi lần gửi được lưu vết.
 */
import type { MedplumClient } from '@medplum/core';
import type { Communication, DiagnosticReport, Encounter, MedicationRequest, Patient, Reference } from '@medplum/fhirtypes';
import { CSKH_SYSTEM } from './cskh';
import { coreReq } from './core-api';
import type { ActiveSite } from './site';
import { siteMeta } from './site-meta';

export const MAU_SMS: { key: string; label: string; text: string }[] = [
  { key: 'nhac-hen', label: 'Nhắc hẹn tái khám', text: '{phong_kham} kinh bao: {ten} co lich tai kham ngay {ngay} luc {gio}. BS {bac_si}. Vui long den dung gio. LH {hotline}' },
  { key: 'xac-nhan', label: 'Xác nhận đăng ký khám', text: '{phong_kham} xac nhan lich kham cua {ten} ngay {ngay} {gio}. Cam on quy khach. LH {hotline}' },
  { key: 'ket-qua', label: 'Báo có kết quả', text: '{phong_kham}: ket qua kham cua {ten} da co. Moi quy khach den nhan hoac lien he {hotline}' },
  { key: 'tuy-chinh', label: 'Tùy chỉnh', text: '' },
];
export const BIEN_SMS = ['{ten}', '{ngay}', '{gio}', '{bac_si}', '{phong_kham}', '{hotline}'];

/** Thay biến {x} trong mẫu; biến không có giá trị để trống, gộp khoảng trắng thừa. */
export function dienMau(mau: string, v: Record<string, string | undefined>): string {
  return mau
    .replace(/\{([a-z_]+)\}/g, (_, k: string) => v[k] ?? '')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

/** Số di động VN chuẩn 10 số bắt đầu 0 (nhận +84 / 84 / có dấu cách, chấm, gạch); undefined nếu không hợp lệ. */
export function chuanHoaSdt(s?: string): string | undefined {
  if (!s) return undefined;
  let d = s.replace(/[\s.\-()]/g, '');
  if (d.startsWith('+84')) d = `0${d.slice(3)}`;
  else if (/^84\d{9}$/.test(d)) d = `0${d.slice(2)}`;
  return /^0[35789]\d{8}$/.test(d) ? d : undefined;
}

/** Số tin SMS (160 ký tự không dấu / 70 ký tự có dấu mỗi tin; ghép tin 153 / 67). */
export function soTinSms(text: string): number {
  if (!text) return 0;
  const unicode = /[^\x00-\x7F]/.test(text);
  const one = unicode ? 70 : 160;
  const part = unicode ? 67 : 153;
  return text.length <= one ? 1 : Math.ceil(text.length / part);
}

export type NguoiNhan = { key: string; patient?: string; ten: string; sdt?: string; about?: string; vars: Record<string, string | undefined> };

export async function guiSmsHangLoat(
  medplum: MedplumClient,
  site: ActiveSite,
  list: NguoiNhan[],
  mau: string,
  loai: string
): Promise<{ ok: number; loi: { key: string; ten: string; ly_do: string }[] }> {
  if (!mau.trim()) throw new Error('Nhập nội dung tin nhắn');
  const loi: { key: string; ten: string; ly_do: string }[] = [];
  let ok = 0;
  for (const n of list) {
    const sdt = chuanHoaSdt(n.sdt);
    if (!sdt) {
      loi.push({ key: n.key, ten: n.ten, ly_do: `Số điện thoại không hợp lệ: ${n.sdt || '(trống)'}` });
      continue;
    }
    const text = dienMau(mau, n.vars);
    try {
      await medplum.createResource<Communication>({
        resourceType: 'Communication',
        status: 'completed',
        category: [{ coding: [{ system: CSKH_SYSTEM, code: 'sms-stub', display: 'SMS/Zalo stub' }], text: 'SMS stub' }],
        medium: [{ coding: [{ code: 'sms', display: 'SMS' }], text: 'SMS' }],
        subject: n.patient ? ({ reference: n.patient, display: n.ten } as Reference<Patient>) : undefined,
        recipient: [n.patient ? { reference: n.patient, display: n.ten } : { display: sdt }],
        about: n.about ? [{ reference: n.about }] : undefined,
        sent: new Date().toISOString(),
        payload: [{ contentString: text }],
        note: [{ text: `SĐT: ${sdt}` }],
        meta: { ...siteMeta(site), tag: [{ system: CSKH_SYSTEM, code: loai }, { system: CSKH_SYSTEM, code: 'sent-stub', display: 'Đã gửi stub' }] },
      });
      ok++;
    } catch (e) {
      loi.push({ key: n.key, ten: n.ten, ly_do: (e as Error).message });
    }
  }
  return { ok, loi };
}

/** Đếm tin đã gửi theo đối tượng (about) — đánh dấu "đã gửi" trên danh sách. */
export function demDaGui(comms: Communication[]): Map<string, number> {
  const m = new Map<string, number>();
  for (const c of comms) for (const a of c.about || []) if (a.reference) m.set(a.reference, (m.get(a.reference) || 0) + 1);
  return m;
}

export const emailOf = (p?: Patient): string | undefined => p?.telecom?.find((t) => t.system === 'email' && t.value)?.value;
export const phoneOf = (p?: Patient): string | undefined => p?.telecom?.find((t) => (t.system === 'phone' || t.system === 'sms') && t.value)?.value;
export const hopLeEmail = (s?: string): boolean => !!s && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s.trim());

/** Nội dung email hồ sơ khám: thông tin lượt khám, chẩn đoán, kết luận CLS, toa thuốc. */
export function tomTatHoSo(o: { phongKham: string; ten: string; enc: Encounter; reports: DiagnosticReport[]; meds: MedicationRequest[]; loiNhan?: string }): string {
  const ngay = (o.enc.period?.start || '').slice(0, 10).split('-').reverse().join('/');
  const cd = o.enc.reasonCode?.map((r) => r.text || r.coding?.[0]?.display).filter(Boolean).join('; ') || '';
  const cls = o.reports.filter((r) => r.status === 'final' || r.status === 'amended').map((r) => `- ${r.code?.text || r.code?.coding?.[0]?.display || 'Kết quả'}: ${r.conclusion || '(xem phiếu kết quả)'}`);
  const toa = o.meds.filter((m) => m.status === 'active' || m.status === 'completed').map((m) => `- ${m.medicationCodeableConcept?.text || ''}${m.dispenseRequest?.quantity?.value ? ` × ${m.dispenseRequest.quantity.value}` : ''}${m.dosageInstruction?.[0]?.text ? `: ${m.dosageInstruction[0].text}` : ''}`);
  return [
    `Kính gửi ${o.ten},`,
    o.loiNhan?.trim() || `${o.phongKham} gửi quý khách hồ sơ khám ngày ${ngay}.`,
    '',
    cd && `Chẩn đoán: ${cd}`,
    cls.length ? `Kết quả cận lâm sàng:\n${cls.join('\n')}` : '',
    toa.length ? `Đơn thuốc:\n${toa.join('\n')}` : '',
    '',
    `Trân trọng,\n${o.phongKham}`,
  ]
    .filter((x) => typeof x === 'string')
    .join('\n')
    .replace(/\n{3,}/g, '\n\n');
}

export async function guiHoSoEmail(medplum: MedplumClient, site: ActiveSite, o: { patient: Patient; email: string; tieuDe: string; noiDung: string; encounterId: string }): Promise<Communication> {
  if (!hopLeEmail(o.email)) throw new Error(`Email không hợp lệ: ${o.email}`);
  if (!o.noiDung.trim()) throw new Error('Nội dung trống');
  const ten = o.patient.name?.[0]?.text || [o.patient.name?.[0]?.family, ...(o.patient.name?.[0]?.given || [])].filter(Boolean).join(' ');
  return medplum.createResource<Communication>({
    resourceType: 'Communication',
    status: 'completed',
    category: [{ coding: [{ system: CSKH_SYSTEM, code: 'email-stub', display: 'Email stub' }], text: 'Email stub' }],
    medium: [{ coding: [{ code: 'email', display: 'Email' }], text: 'Email' }],
    subject: { reference: `Patient/${o.patient.id}`, display: ten },
    recipient: [{ reference: `Patient/${o.patient.id}`, display: ten }],
    about: [{ reference: `Encounter/${o.encounterId}` }],
    encounter: { reference: `Encounter/${o.encounterId}` },
    topic: { text: o.tieuDe },
    sent: new Date().toISOString(),
    payload: [{ contentString: `${o.tieuDe}\n\n${o.noiDung}` }],
    note: [{ text: `Email: ${o.email.trim()}` }],
    meta: { ...siteMeta(site), tag: [{ system: CSKH_SYSTEM, code: 'ho-so-email' }, { system: CSKH_SYSTEM, code: 'sent-stub', display: 'Đã gửi stub' }] },
  });
}

// ---------- Lịch làm việc (core /llv) ----------
export type Ca = 'sang' | 'chieu' | 'toi' | 'ca-ngay';
export const CA_LABEL: Record<Ca, string> = { sang: 'Sáng', chieu: 'Chiều', toi: 'Tối', 'ca-ngay': 'Cả ngày' };
export type LlvRow = { id?: string; ngay: string; ca: Ca; nhan_vien_ref: string; ten: string; vai_tro?: string | null; phong?: string | null; gio_bd?: string | null; gio_kt?: string | null; ghi_chu?: string | null };
const qs = (o: Record<string, string | undefined>): string => new URLSearchParams(Object.entries(o).filter(([, v]) => v) as [string, string][]).toString();
export const llvDs = (c: string, from: string, to: string, nhanVien?: string): Promise<{ rows: LlvRow[] }> => coreReq('GET', `/llv/ds?${qs({ cskcbCode: c, from, to, nhanVien })}`);
export const llvTruc = (c: string, ngay: string, gio?: string): Promise<{ rows: LlvRow[] }> => coreReq('GET', `/llv/truc?${qs({ cskcbCode: c, ngay, gio })}`);
export const llvSave = (c: string, from: string, to: string, rows: LlvRow[]): Promise<{ xoa: number; luu: number }> => coreReq('POST', '/llv/save', { cskcbCode: c, from, to, rows });
export const llvCopy = (c: string, tuNgay: string, denNgay: string, soNgay: number, ghiDe: boolean): Promise<{ chep: number; bo_qua: number; xoa: number }> =>
  coreReq('POST', '/llv/copy', { cskcbCode: c, tuNgay, denNgay, soNgay, ghiDe });

/** 7 ngày (thứ 2 → CN) của tuần chứa ngày d. */
export function tuanCua(d: string): string[] {
  const t = Date.parse(`${d.slice(0, 10)}T12:00:00Z`);
  const dow = (new Date(t).getUTCDay() + 6) % 7;
  return Array.from({ length: 7 }, (_, i) => new Date(t + (i - dow) * 86400000).toISOString().slice(0, 10));
}

/** Bật / tắt 1 ca của 1 người trong ngày; chọn "cả ngày" bỏ sáng / chiều và ngược lại. */
export function toggleCa(rows: LlvRow[], nv: { ref: string; ten: string; vaiTro?: string }, ngay: string, ca: Ca): LlvRow[] {
  const has = rows.some((r) => r.nhan_vien_ref === nv.ref && r.ngay === ngay && r.ca === ca);
  if (has) return rows.filter((r) => !(r.nhan_vien_ref === nv.ref && r.ngay === ngay && r.ca === ca));
  const xung = ca === 'ca-ngay' ? ['sang', 'chieu'] : ca === 'sang' || ca === 'chieu' ? ['ca-ngay'] : [];
  return [...rows.filter((r) => !(r.nhan_vien_ref === nv.ref && r.ngay === ngay && xung.includes(r.ca))), { ngay, ca, nhan_vien_ref: nv.ref, ten: nv.ten, vai_tro: nv.vaiTro || null }];
}
