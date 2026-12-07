/**
 * Đợt 9e — thực hiện YHCT / VLTL-PHCN (frmYHCT_ThucHien, frmVLTL_ThucHien_Old, frmYHCT_VLTL_ThucHien_Orthers,
 * frmVLTL_PTTT, frmYHCT_PTTT, frmKB_VLTL_XemThongSoKyThuat, frmKB_ChiDinhDichVu_Truoc):
 *   loaiYv            phân loại chỉ định thủ thuật → yhct / vltl theo mã / tên dịch vụ
 *   thucHienYv        ghi buổi thực hiện = Procedure (basedOn chỉ định; KTV, BS, máy, phòng, nội dung,
 *                     phác đồ huyệt, thông số kỹ thuật kéo …) rồi chỉ định → completed; có thể kèm ghi sổ PTTT
 *   huyThucHienYv     hủy buổi đã thực hiện (bắt buộc lý do): Procedure → entered-in-error, chỉ định → active
 *   ngayTiepTheo / chiDinhTiepTheo   chỉ định lại dịch vụ đã chọn cho N ngày kế tiếp của liệu trình
 *   tongHopYv         DS / thống kê đã thực hiện theo BS / KTV / máy / dịch vụ
 * Hàm phân loại / tính ngày / tổng hợp / thông số là hàm thuần (kiểm thử được).
 */
import type { MedplumClient } from '@medplum/core';
import type { Encounter, Extension, Patient, Practitioner, Procedure, Reference, ServiceRequest } from '@medplum/fhirtypes';
import { createServiceOrder } from './orders';
import { createPtttProcedure, type PtttEkipMember } from './pttt';
import type { ActiveSite } from './site';
import { siteMeta } from './site-meta';
import { VLTL_SYSTEM } from './vltl';

export type LoaiYv = 'yhct' | 'vltl';
export const YV_TH_TAG = 'thuc-hien';
export const THONG_SO_EXT = 'https://viethuong.vn/fhir/StructureDefinition/vltl-thong-so';
export const MAY_EXT = 'https://viethuong.vn/fhir/StructureDefinition/may-thuc-hien';

const RE_YHCT = /châm|cham cuu|điện châm|dien cham|thủy châm|thuy cham|cấy chỉ|cay chi|xoa bóp|xoa bop|bấm huyệt|bam huyet|giác hơi|giac hoi|\bcứu\b|ngải cứu|xông|xong thuoc|yhct|y học cổ truyền|y hoc co truyen|ôn châm|laser châm|day ấn/i;
const RE_VLTL = /vật lý trị liệu|vat ly tri lieu|vltl|phcn|phục hồi chức năng|kéo giãn|keo gian|kéo cột sống|keo cot song|sóng ngắn|song ngan|hồng ngoại|hong ngoai|siêu âm điều trị|sieu am dieu tri|điện xung|dien xung|điện phân|tens|laser|parafin|paraffin|từ trường|tu truong|tập vận động|tap van dong|chiếu đèn|chieu den|sóng xung kích|song xung kich|bó nến|tia hồng ngoại|nhiệt trị liệu/i;

const srText = (sr: Pick<ServiceRequest, 'code'>): string => [sr.code?.text, ...(sr.code?.coding || []).flatMap((c) => [c.code, c.display])].filter(Boolean).join(' ');

/** Loại YHCT / VLTL của chỉ định thủ thuật; undefined = không thuộc YHCT-VLTL. YHCT được ưu tiên (vd "laser châm"). */
export function loaiYv(sr: Pick<ServiceRequest, 'code' | 'category'>): LoaiYv | undefined {
  const cat = sr.category?.[0]?.text;
  if (cat && cat !== 'thu-thuat') return undefined;
  const s = srText(sr);
  if (RE_YHCT.test(s)) return 'yhct';
  if (RE_VLTL.test(s)) return 'vltl';
  return undefined;
}

export type ThongSo = {
  vung?: string;
  trongLuong?: number;
  kgKeo?: number;
  tgKeo?: number;
  kgNghi?: number;
  tgNghi?: number;
  viTri?: string;
  ben?: string;
  cuongDo?: string;
  thoiGian?: number;
  thuoc?: string;
  ghiChu?: string;
};
const TS_LABEL: [keyof ThongSo, string, string?][] = [
  ['vung', 'Vùng điều trị'],
  ['trongLuong', 'Trọng lượng cơ thể', 'kg'],
  ['kgKeo', 'Khối lượng kéo', 'kg'],
  ['tgKeo', 'Thời gian kéo', 'giây'],
  ['kgNghi', 'Khối lượng nghỉ', 'kg'],
  ['tgNghi', 'Thời gian nghỉ', 'giây'],
  ['viTri', 'Vị trí'],
  ['ben', 'Bên'],
  ['cuongDo', 'Cường độ'],
  ['thoiGian', 'Thời gian điều trị', 'phút'],
  ['thuoc', 'Thuốc'],
  ['ghiChu', 'Ghi chú'],
];

/** Kiểm tra thông số kéo giãn: khối lượng kéo không vượt trọng lượng cơ thể, nghỉ < kéo, số không âm. */
export function kiemTraThongSo(t: ThongSo): string[] {
  const loi: string[] = [];
  for (const k of ['trongLuong', 'kgKeo', 'tgKeo', 'kgNghi', 'tgNghi', 'thoiGian'] as const) {
    const v = t[k];
    if (v !== undefined && (!Number.isFinite(v) || v < 0)) loi.push(`${TS_LABEL.find((x) => x[0] === k)?.[1]} không hợp lệ`);
  }
  if (t.kgKeo && t.trongLuong && t.kgKeo > t.trongLuong) loi.push('Khối lượng kéo lớn hơn trọng lượng cơ thể');
  if (t.kgNghi !== undefined && t.kgKeo !== undefined && t.kgNghi > t.kgKeo) loi.push('Khối lượng nghỉ phải nhỏ hơn khối lượng kéo');
  return loi;
}

export const formatThongSo = (t?: ThongSo): string =>
  !t
    ? ''
    : TS_LABEL.filter(([k]) => t[k] !== undefined && t[k] !== '')
        .map(([k, l, u]) => `${l}: ${t[k]}${u ? ` ${u}` : ''}`)
        .join('; ');

export const thongSoOf = (p?: Procedure): ThongSo | undefined => {
  const s = p?.extension?.find((e) => e.url === THONG_SO_EXT)?.valueString;
  if (!s) return undefined;
  try {
    return JSON.parse(s) as ThongSo;
  } catch {
    return undefined;
  }
};
export const mayOf = (p?: Procedure): string => p?.extension?.find((e) => e.url === MAY_EXT)?.valueString || '';
export const isYvThucHien = (p: Procedure): boolean => !!p.meta?.tag?.some((t) => t.system === VLTL_SYSTEM && t.code === YV_TH_TAG);
export const performerBy = (p: Procedure | undefined, role: string): string => p?.performer?.find((x) => x.function?.text === role)?.actor?.display || '';

export type ThucHienInput = {
  site: ActiveSite;
  sr: ServiceRequest;
  batDau: string;
  ketThuc?: string;
  bsTh?: { id?: string; display: string };
  ktv?: { id?: string; display: string };
  may?: string;
  phong?: { id?: string; display: string };
  noiDung?: string;
  phacDoHuyet?: string;
  thongSo?: ThongSo;
  cdTruoc?: string;
  cdSau?: string;
  taiBien?: string;
  /** Ghi thêm sổ PTTT (frmVLTL_PTTT / frmYHCT_PTTT) */
  pttt?: { loai: string; phuongPhapVoCam?: string; tuongTrinh?: string; ekip: PtttEkipMember[] };
};

const actor = (x?: { id?: string; display: string }): Reference<Practitioner> => (x?.id ? { reference: `Practitioner/${x.id}`, display: x.display } : { display: x?.display || '' });

/** Buổi thứ mấy của cùng dịch vụ cho người bệnh (theo các buổi đã thực hiện, không tính buổi đã hủy). */
export function lanThu(history: Procedure[], maDv: string, patientRef: string): number {
  return history.filter((p) => p.status === 'completed' && p.subject?.reference === patientRef && isYvThucHien(p) && (p.code?.coding?.[0]?.code || p.code?.text) === maDv).length + 1;
}

export async function thucHienYv(medplum: MedplumClient, i: ThucHienInput, history: Procedure[] = []): Promise<{ proc: Procedure; pttt?: Procedure }> {
  const sr = await medplum.readResource('ServiceRequest', i.sr.id as string);
  if (sr.status !== 'active') throw new Error('Chỉ định đã thực hiện / đã hủy');
  if (!sr.subject?.reference) throw new Error('Chỉ định thiếu người bệnh');
  if (!i.ktv?.display && !i.bsTh?.display) throw new Error('Chọn KTV hoặc bác sĩ thực hiện');
  if (i.ketThuc && i.ketThuc < i.batDau) throw new Error('Giờ kết thúc trước giờ bắt đầu');
  const loi = i.thongSo ? kiemTraThongSo(i.thongSo) : [];
  if (loi.length) throw new Error(loi.join('; '));
  const loai = loaiYv(sr) || 'vltl';
  const maDv = sr.code?.coding?.[0]?.code || sr.code?.text || '';
  const lan = lanThu(history, maDv, sr.subject.reference);
  const ext: Extension[] = [];
  if (i.thongSo && formatThongSo(i.thongSo)) ext.push({ url: THONG_SO_EXT, valueString: JSON.stringify(i.thongSo) });
  if (i.may) ext.push({ url: MAY_EXT, valueString: i.may });
  const proc = await medplum.createResource<Procedure>({
    resourceType: 'Procedure',
    status: 'completed',
    basedOn: [{ reference: `ServiceRequest/${sr.id}` }],
    category: { coding: [{ system: VLTL_SYSTEM, code: loai, display: loai === 'yhct' ? 'YHCT' : 'VLTL/PHCN' }], text: loai === 'yhct' ? 'YHCT' : 'VLTL/PHCN' },
    code: { coding: sr.code?.coding, text: sr.code?.text || sr.code?.coding?.[0]?.display },
    subject: sr.subject as Reference<Patient>,
    encounter: sr.encounter,
    performedPeriod: { start: i.batDau, end: i.ketThuc || new Date().toISOString() },
    performer: [
      ...(i.bsTh?.display ? [{ function: { text: 'BS' }, actor: actor(i.bsTh) }] : []),
      ...(i.ktv?.display ? [{ function: { text: 'KTV' }, actor: actor(i.ktv) }] : []),
      ...(sr.requester?.display ? [{ function: { text: 'BS CĐ' }, actor: { reference: sr.requester.reference, display: sr.requester.display } as Reference<Practitioner> }] : []),
    ],
    location: i.phong?.display ? (i.phong.id ? { reference: `Location/${i.phong.id}`, display: i.phong.display } : { display: i.phong.display }) : undefined,
    reasonCode: i.cdTruoc ? [{ text: i.cdTruoc }] : undefined,
    outcome: i.cdSau ? { text: i.cdSau } : undefined,
    complication: i.taiBien ? [{ text: i.taiBien }] : undefined,
    note: [
      { text: `Lần thực hiện: ${lan}` },
      ...(i.noiDung ? [{ text: i.noiDung }] : []),
      ...(i.phacDoHuyet ? [{ text: `Phác đồ huyệt: ${i.phacDoHuyet}` }] : []),
      ...(i.thongSo && formatThongSo(i.thongSo) ? [{ text: `Thông số: ${formatThongSo(i.thongSo)}` }] : []),
    ],
    extension: ext.length ? ext : undefined,
    meta: { ...siteMeta(i.site), tag: [{ system: VLTL_SYSTEM, code: YV_TH_TAG, display: 'Thực hiện YHCT-VLTL' }] },
  });
  try {
    await medplum.updateResource<ServiceRequest>({ ...sr, status: 'completed' });
  } catch (e) {
    await medplum.updateResource<Procedure>({ ...proc, status: 'entered-in-error' }).catch(() => undefined);
    throw new Error(`Không cập nhật được chỉ định: ${(e as Error).message}`);
  }
  let pttt: Procedure | undefined;
  if (i.pttt) {
    const enc = sr.encounter?.reference ? await medplum.readReference(sr.encounter as Reference<Encounter>) : undefined;
    if (!enc) throw new Error('Đã ghi thực hiện nhưng chỉ định không gắn lượt khám — không ghi được sổ PTTT');
    pttt = await createPtttProcedure(medplum, {
      site: i.site,
      encounter: enc,
      tenThuThuat: `${sr.code?.text || maDv}${i.pttt.loai ? ` (${i.pttt.loai})` : ''}`,
      maDichVu: maDv,
      started: i.batDau,
      ended: i.ketThuc,
      phuongPhap: i.pttt.phuongPhapVoCam,
      tuongTrinh: [i.pttt.tuongTrinh, i.cdTruoc && `CĐ trước: ${i.cdTruoc}`, i.cdSau && `CĐ sau: ${i.cdSau}`, i.taiBien && `Tai biến: ${i.taiBien}`].filter(Boolean).join('\n'),
      ekip: i.pttt.ekip,
    });
  }
  return { proc, pttt };
}

export async function huyThucHienYv(medplum: MedplumClient, procId: string, lyDo: string): Promise<void> {
  if (!lyDo.trim()) throw new Error('Nhập lý do hủy');
  const p = await medplum.readResource('Procedure', procId);
  if (p.status === 'entered-in-error') throw new Error('Buổi thực hiện đã hủy');
  await medplum.updateResource<Procedure>({ ...p, status: 'entered-in-error', note: [...(p.note || []), { text: `Hủy thực hiện: ${lyDo.trim()}`, time: new Date().toISOString() }] });
  const srRef = p.basedOn?.find((b) => b.reference?.startsWith('ServiceRequest/'))?.reference;
  if (srRef) {
    const sr = await medplum.readResource('ServiceRequest', srRef.split('/')[1]);
    if (sr.status === 'completed') await medplum.updateResource<ServiceRequest>({ ...sr, status: 'active' });
  }
}

/** N ngày kế tiếp từ ngày bắt đầu (không gồm ngày bắt đầu), tùy chọn bỏ Chủ nhật. */
export function ngayTiepTheo(tuNgay: string, n: number, boChuNhat = false): string[] {
  if (!(n > 0) || n > 60) throw new Error('Số ngày tiếp theo 1–60');
  const out: string[] = [];
  let t = Date.parse(`${tuNgay.slice(0, 10)}T12:00:00Z`);
  while (out.length < n) {
    t += 86400000;
    const d = new Date(t);
    if (boChuNhat && d.getUTCDay() === 0) continue;
    out.push(d.toISOString().slice(0, 10));
  }
  return out;
}

/** Chỉ định lại các dịch vụ đã chọn cho các ngày kế tiếp (frmKB_ChiDinhDichVu_Truoc). */
export async function chiDinhTiepTheo(
  medplum: MedplumClient,
  site: ActiveSite,
  srs: ServiceRequest[],
  ngays: string[],
  encounter?: Encounter
): Promise<ServiceRequest[]> {
  if (!srs.length) throw new Error('Chọn dịch vụ cần chỉ định tiếp');
  const out: ServiceRequest[] = [];
  for (const ngay of ngays) {
    for (const s of srs) {
      if (!s.subject?.reference || !s.encounter?.reference) throw new Error(`Chỉ định ${s.code?.text || s.id} thiếu người bệnh / lượt khám`);
      const code = s.code?.coding?.[0]?.code || s.code?.text || '';
      const sr = await createServiceOrder(medplum, {
        site,
        patient: s.subject as Reference<Patient>,
        encounter: s.encounter as Reference<Encounter>,
        encounterResource: encounter,
        code,
        display: s.code?.text || s.code?.coding?.[0]?.display || code,
        category: 'thu-thuat',
      });
      out.push(
        await medplum.updateResource<ServiceRequest>({
          ...sr,
          occurrenceDateTime: `${ngay}T07:00:00+07:00`,
          requester: s.requester,
          reasonCode: s.reasonCode,
          note: [...(sr.note || []), { text: `Chỉ định trước cho ngày ${ngay.split('-').reverse().join('/')} (từ chỉ định ${s.id})` }],
        })
      );
    }
  }
  return out;
}

export type TongHopYv = { _key: string; nhom: string; so_buoi: number; so_bn: number; yhct: number; vltl: number; phut: number };
/** Thống kê buổi đã thực hiện theo BS / KTV / máy / dịch vụ (frmYHCT_VLTL_ThucHien_Orthers). */
export function tongHopYv(procs: Procedure[], theo: 'bs' | 'ktv' | 'may' | 'dv'): TongHopYv[] {
  const g = new Map<string, { so_buoi: number; bn: Set<string>; yhct: number; vltl: number; phut: number }>();
  for (const p of procs) {
    if (p.status !== 'completed' || !isYvThucHien(p)) continue;
    const k = (theo === 'bs' ? performerBy(p, 'BS') : theo === 'ktv' ? performerBy(p, 'KTV') : theo === 'may' ? mayOf(p) : p.code?.text || '') || '(không ghi)';
    const o = g.get(k) || { so_buoi: 0, bn: new Set<string>(), yhct: 0, vltl: 0, phut: 0 };
    o.so_buoi++;
    o.bn.add(p.subject?.reference || '');
    if (p.category?.coding?.[0]?.code === 'yhct') o.yhct++;
    else o.vltl++;
    const s = Date.parse(p.performedPeriod?.start || '');
    const e = Date.parse(p.performedPeriod?.end || '');
    if (Number.isFinite(s) && Number.isFinite(e) && e > s) o.phut += Math.round((e - s) / 60000);
    g.set(k, o);
  }
  return [...g.entries()].map(([k, o]) => ({ _key: k, nhom: k, so_buoi: o.so_buoi, so_bn: o.bn.size, yhct: o.yhct, vltl: o.vltl, phut: o.phut })).sort((a, b) => b.so_buoi - a.so_buoi);
}
