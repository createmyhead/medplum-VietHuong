/**
 * Đợt 6b — báo cáo doanh thu / kê toa trên dữ liệu Medplum của cơ sở (thay phần xem số liệu WinSoft):
 *   frmVP_DoanhSoKhoaPhong      doanh số theo khoa – phòng (phòng khám của lượt khám, phòng thực hiện CLS)
 *   frmVP_DoanhThuBSThucHien    số ca / doanh thu theo bác sĩ thực hiện (BS khám; BS thực hiện CLS nếu có)
 *   frmVP_DoanhThuTheoDV        doanh thu theo dịch vụ
 *   frmXN_BC_ThongKeDoanhThu    doanh thu xét nghiệm (theo dịch vụ XN)
 *   frmThongKeToaBS             thống kê cấp toa theo bác sĩ
 *   frmThongKeDuyetToaBS        thống kê duyệt (cấp phát) toa theo bác sĩ
 * Hàm gom nhóm thuần (aggregate*) tách khỏi phần tải để kiểm thử được.
 */
import type { MedplumClient } from '@medplum/core';
import type { ChargeItem, Encounter, MedicationRequest, Resource, ServiceRequest } from '@medplum/fhirtypes';
import { chargeAmountVnd } from './bhyt-share';
import { readChargeSnapshot } from './bhyt-catalog';

export async function fetchAll<T extends Resource>(medplum: MedplumClient, type: T['resourceType'], params: Record<string, string | string[]>, max = 5000): Promise<T[]> {
  const out: T[] = [];
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) for (const x of Array.isArray(v) ? v : [v]) q.append(k, x);
  if (!q.has('_count')) q.set('_count', '500');
  for await (const page of medplum.searchResourcePages(type as never, q)) {
    out.push(...(page as unknown as T[]));
    if (out.length >= max) break;
  }
  return out;
}

export async function byIds<T extends Resource>(medplum: MedplumClient, type: T['resourceType'], refs: (string | undefined)[]): Promise<Map<string, T>> {
  const ids = [...new Set(refs.filter((r): r is string => !!r && r.startsWith(`${type}/`)).map((r) => r.split('/')[1]))];
  const m = new Map<string, T>();
  for (let i = 0; i < ids.length; i += 100) {
    const list = await fetchAll<T>(medplum, type, { _id: ids.slice(i, i + 100).join(',') });
    list.forEach((x) => m.set(`${type}/${x.id}`, x));
  }
  return m;
}

export const dateRange = (from: string, to: string): string[] => [`ge${from}T00:00:00+07:00`, `le${to}T23:59:59+07:00`];

export type Nhom = 'kham' | 'xn' | 'cdha' | 'tt' | 'thuoc' | 'khac';
export const NHOM_LABEL: Record<Nhom, string> = { kham: 'Khám bệnh', xn: 'Xét nghiệm', cdha: 'CĐHA - TDCN', tt: 'Thủ thuật - PT', thuoc: 'Thuốc - VTYT', khac: 'Khác' };

/** 1 dòng chi phí đã chuẩn hóa (ChargeItem + lượt khám + chỉ định liên kết). */
export type ChargeLine = {
  id: string;
  encounter: string;
  patient: string;
  date: string;
  code: string;
  name: string;
  nhom: Nhom;
  qty: number;
  amount: number;
  paid: boolean;
  /** Phòng khám / phòng thực hiện */
  phong: string;
  /** Bác sĩ thực hiện (CLS) hoặc bác sĩ khám */
  bac_si: string;
  /** Bác sĩ chỉ định (người yêu cầu ServiceRequest; khám = bác sĩ khám) */
  bac_si_cd?: string;
};

function nhomOf(c: ChargeItem, sr?: ServiceRequest): Nhom {
  const ref = c.supportingInformation?.[0]?.reference || '';
  if (ref.startsWith('MedicationRequest/')) return 'thuoc';
  const cat = sr?.category?.[0]?.text || '';
  if (cat === 'xn') return 'xn';
  if (cat === 'cdha') return 'cdha';
  if (cat === 'thu-thuat') return 'tt';
  const snap = readChargeSnapshot(c.extension);
  if (snap?.kind === 'kham' || /khám/i.test(c.code?.text || '')) return 'kham';
  if (snap?.kind === 'thuoc' || snap?.kind === 'vtyt') return 'thuoc';
  return ref ? 'khac' : 'kham';
}

/** Chuẩn hóa ChargeItem → ChargeLine (thuần). */
export function toChargeLines(charges: ChargeItem[], enc: Map<string, Encounter>, srs: Map<string, ServiceRequest>): ChargeLine[] {
  return charges
    .filter((c) => c.status !== 'entered-in-error' && c.status !== 'not-billable')
    .map((c) => {
      const e = enc.get(c.context?.reference || '');
      const sr = srs.get(c.supportingInformation?.[0]?.reference || '');
      const nhom = nhomOf(c, sr);
      const encPhong = e?.location?.[0]?.location?.display || '';
      const encBs = e?.participant?.find((p) => p.individual?.reference?.startsWith('Practitioner/'))?.individual?.display || '';
      const srPerf = sr?.performer?.find((p) => p.reference?.startsWith('Practitioner/'))?.display || '';
      const srPhong = sr?.locationReference?.[0]?.display || sr?.performer?.find((p) => p.reference?.startsWith('Location/') || p.reference?.startsWith('Organization/'))?.display || '';
      return {
        id: c.id || '',
        encounter: c.context?.reference || '',
        patient: c.subject?.reference || '',
        date: (c.occurrenceDateTime || '').slice(0, 10),
        code: c.code?.coding?.[0]?.code || '',
        name: c.code?.text || c.code?.coding?.[0]?.display || 'Hạng mục',
        nhom,
        qty: c.quantity?.value || 1,
        amount: chargeAmountVnd(c),
        paid: c.status === 'billed',
        phong: (nhom === 'xn' || nhom === 'cdha' || nhom === 'tt' ? srPhong : '') || encPhong || '(không rõ phòng)',
        bac_si: (nhom === 'xn' || nhom === 'cdha' || nhom === 'tt' ? srPerf : '') || encBs || '(không rõ bác sĩ)',
        bac_si_cd: sr?.requester?.display || encBs || '(không rõ bác sĩ)',
      };
    });
}

const r0 = (v: number): number => Math.round(v);
type Out = Record<string, unknown> & { _key: string };

/** Doanh số khoa – phòng: lượt khám, tiền theo nhóm, tổng. */
export function aggregateKhoaPhong(lines: ChargeLine[]): Out[] {
  const g = new Map<string, { enc: Set<string>; by: Record<Nhom, number> }>();
  for (const l of lines) {
    const o = g.get(l.phong) || { enc: new Set<string>(), by: { kham: 0, xn: 0, cdha: 0, tt: 0, thuoc: 0, khac: 0 } };
    if (l.encounter) o.enc.add(l.encounter);
    o.by[l.nhom] += l.amount;
    g.set(l.phong, o);
  }
  return [...g.entries()]
    .map(([phong, o]) => {
      const tong = Object.values(o.by).reduce((a, b) => a + b, 0);
      return { _key: phong, phong, so_luot: o.enc.size, kham: r0(o.by.kham), xn: r0(o.by.xn), cdha: r0(o.by.cdha), tt: r0(o.by.tt), thuoc: r0(o.by.thuoc), khac: r0(o.by.khac), tong: r0(tong) };
    })
    .sort((a, b) => b.tong - a.tong);
}

/** Số ca / doanh thu theo bác sĩ (bỏ thuốc: thuốc không tính cho BS thực hiện). */
export function aggregateBacSi(lines: ChargeLine[]): Out[] {
  const g = new Map<string, { enc: Set<string>; dv: number; tien: number; kham: number; cls: number }>();
  for (const l of lines) {
    if (l.nhom === 'thuoc') continue;
    const o = g.get(l.bac_si) || { enc: new Set<string>(), dv: 0, tien: 0, kham: 0, cls: 0 };
    if (l.encounter) o.enc.add(l.encounter);
    o.dv += l.qty;
    o.tien += l.amount;
    if (l.nhom === 'kham') o.kham += l.qty;
    else o.cls += l.qty;
    g.set(l.bac_si, o);
  }
  return [...g.entries()]
    .map(([bac_si, o]) => ({ _key: bac_si, bac_si, so_ca: o.enc.size, so_kham: o.kham, so_cls: o.cls, so_dv: o.dv, tong: r0(o.tien) }))
    .sort((a, b) => b.tong - a.tong);
}

/** Bảng kê CP dịch vụ - thuốc + VTYT mẫu kế toán (frmVP_BangKeChiPhiDV_TienKhamKeToan): theo ngày — tiền khám / CLS / thuốc - VTYT / khác. */
export function aggregateKeToanNgay(lines: ChargeLine[]): Out[] {
  const g = new Map<string, { enc: Set<string>; bn: Set<string>; kham: number; cls: number; thuoc: number; khac: number; daThu: number; chuaThu: number }>();
  for (const l of lines) {
    const o = g.get(l.date) || { enc: new Set<string>(), bn: new Set<string>(), kham: 0, cls: 0, thuoc: 0, khac: 0, daThu: 0, chuaThu: 0 };
    if (l.encounter) o.enc.add(l.encounter);
    if (l.patient) o.bn.add(l.patient);
    if (l.nhom === 'kham') o.kham += l.amount;
    else if (l.nhom === 'xn' || l.nhom === 'cdha' || l.nhom === 'tt') o.cls += l.amount;
    else if (l.nhom === 'thuoc') o.thuoc += l.amount;
    else o.khac += l.amount;
    if (l.paid) o.daThu += l.amount;
    else o.chuaThu += l.amount;
    g.set(l.date, o);
  }
  return [...g.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([d, o]) => ({ _key: d, ngay: d, so_luot: o.enc.size, so_bn: o.bn.size, kham: r0(o.kham), cls: r0(o.cls), thuoc: r0(o.thuoc), khac: r0(o.khac), tong: r0(o.kham + o.cls + o.thuoc + o.khac), da_thu: r0(o.daThu), chua_thu: r0(o.chuaThu) }));
}

/** Doanh thu theo dịch vụ (lọc nhóm nếu cần). */
export function aggregateDichVu(lines: ChargeLine[], only?: Nhom): Out[] {
  const g = new Map<string, { code: string; name: string; nhom: Nhom; qty: number; tien: number; bn: Set<string> }>();
  for (const l of lines) {
    if (only && l.nhom !== only) continue;
    const k = `${l.code || l.name}`;
    const o = g.get(k) || { code: l.code, name: l.name, nhom: l.nhom, qty: 0, tien: 0, bn: new Set<string>() };
    o.qty += l.qty;
    o.tien += l.amount;
    if (l.patient) o.bn.add(l.patient);
    g.set(k, o);
  }
  return [...g.entries()]
    .map(([k, o]) => ({ _key: k, nhom: NHOM_LABEL[o.nhom], ma_dv: o.code, ten_dv: o.name, so_luong: o.qty, so_bn: o.bn.size, don_gia: o.qty ? r0(o.tien / o.qty) : 0, tong: r0(o.tien) }))
    .sort((a, b) => a.nhom.localeCompare(b.nhom, 'vi') || b.tong - a.tong);
}

/** Doanh số bác sĩ: khám (BS khám) + chỉ định (BS chỉ định DVKT, không tính thuốc) — frmVP_DoanhThuBSChiDinh / _KhamBenh_ChiDinh. */
export function aggregateBacSiChiDinh(lines: ChargeLine[]): Out[] {
  const g = new Map<string, { enc: Set<string>; soKham: number; tienKham: number; soCd: number; tienCd: number }>();
  for (const l of lines) {
    if (l.nhom === 'thuoc') continue;
    const bs = l.bac_si_cd || l.bac_si;
    const o = g.get(bs) || { enc: new Set<string>(), soKham: 0, tienKham: 0, soCd: 0, tienCd: 0 };
    if (l.encounter) o.enc.add(l.encounter);
    if (l.nhom === 'kham') {
      o.soKham += l.qty;
      o.tienKham += l.amount;
    } else {
      o.soCd += l.qty;
      o.tienCd += l.amount;
    }
    g.set(bs, o);
  }
  return [...g.entries()]
    .map(([bac_si, o]) => ({ _key: bac_si, bac_si, so_ca: o.enc.size, so_kham: o.soKham, tien_kham: r0(o.tienKham), so_cd: o.soCd, tien_cd: r0(o.tienCd), tong: r0(o.tienKham + o.tienCd) }))
    .sort((a, b) => b.tong - a.tong);
}

/** Chi phí phát sinh theo ngày, từng BN: tiền theo nhóm, đã thu / chưa thu — frmVP_BangKeTrongNgay. */
export function aggregatePhatSinhNgay(lines: ChargeLine[]): Out[] {
  const g = new Map<string, { date: string; patient: string; by: Record<Nhom, number>; daThu: number; chuaThu: number }>();
  for (const l of lines) {
    const k = `${l.date}|${l.patient}`;
    const o = g.get(k) || { date: l.date, patient: l.patient, by: { kham: 0, xn: 0, cdha: 0, tt: 0, thuoc: 0, khac: 0 }, daThu: 0, chuaThu: 0 };
    o.by[l.nhom] += l.amount;
    if (l.paid) o.daThu += l.amount;
    else o.chuaThu += l.amount;
    g.set(k, o);
  }
  return [...g.entries()]
    .map(([k, o]) => ({ _key: k, ngay: o.date, patient: o.patient, kham: r0(o.by.kham), xn: r0(o.by.xn), cdha: r0(o.by.cdha), tt: r0(o.by.tt), thuoc: r0(o.by.thuoc), khac: r0(o.by.khac), tong: r0(o.daThu + o.chuaThu), da_thu: r0(o.daThu), chua_thu: r0(o.chuaThu) }))
    .sort((a, b) => a.ngay.localeCompare(b.ngay) || a.patient.localeCompare(b.patient));
}

/** Tải chi phí trong kỳ của cơ sở (mặc định chỉ khoản đã thu). */
export async function loadChargeLines(medplum: MedplumClient, orgId: string, from: string, to: string, gomChuaThu: boolean): Promise<ChargeLine[]> {
  const charges = await fetchAll<ChargeItem>(medplum, 'ChargeItem', { _compartment: `Organization/${orgId}`, occurrence: dateRange(from, to) }, 20000);
  const keep = charges.filter((c) => (gomChuaThu ? c.status === 'billed' || c.status === 'billable' : c.status === 'billed'));
  const [enc, srs] = await Promise.all([
    byIds<Encounter>(medplum, 'Encounter', keep.map((c) => c.context?.reference)),
    byIds<ServiceRequest>(medplum, 'ServiceRequest', keep.map((c) => c.supportingInformation?.[0]?.reference)),
  ]);
  return toChargeLines(keep, enc, srs);
}

// ---------------- Kê toa ----------------
export type ToaLine = { id: string; encounter: string; patient: string; bac_si: string; status: string; ten: string; qty: number };

export function toToaLines(mrs: MedicationRequest[], enc: Map<string, Encounter>): ToaLine[] {
  return mrs.map((m) => {
    const e = enc.get(m.encounter?.reference || '');
    return {
      id: m.id || '',
      encounter: m.encounter?.reference || '',
      patient: m.subject?.reference || '',
      bac_si: m.requester?.display || e?.participant?.find((p) => p.individual?.reference?.startsWith('Practitioner/'))?.individual?.display || '(không rõ bác sĩ)',
      status: m.status,
      ten: m.medicationCodeableConcept?.text || m.medicationCodeableConcept?.coding?.[0]?.display || '',
      qty: m.dispenseRequest?.quantity?.value || 0,
    };
  });
}

/** Thống kê cấp toa: số toa (= lượt khám có kê), số BN, số khoản thuốc, bình quân khoản/toa. */
export function aggregateToaBs(lines: ToaLine[]): Out[] {
  const g = new Map<string, { toa: Set<string>; bn: Set<string>; khoan: number; huy: number }>();
  for (const l of lines) {
    const o = g.get(l.bac_si) || { toa: new Set<string>(), bn: new Set<string>(), khoan: 0, huy: 0 };
    if (l.status === 'cancelled' || l.status === 'entered-in-error') {
      o.huy++;
    } else {
      o.toa.add(l.encounter || l.id);
      if (l.patient) o.bn.add(l.patient);
      o.khoan++;
    }
    g.set(l.bac_si, o);
  }
  return [...g.entries()]
    .map(([bac_si, o]) => ({ _key: bac_si, bac_si, so_toa: o.toa.size, so_bn: o.bn.size, so_khoan: o.khoan, binh_quan: o.toa.size ? Math.round((o.khoan / o.toa.size) * 100) / 100 : 0, so_huy: o.huy }))
    .sort((a, b) => b.so_toa - a.so_toa);
}

/** Thống kê duyệt toa: đã cấp phát (completed) / chờ (active, on-hold, draft) / hủy, tỷ lệ cấp phát. */
export function aggregateDuyetToa(lines: ToaLine[]): Out[] {
  const g = new Map<string, { tong: number; cap: number; cho: number; huy: number }>();
  for (const l of lines) {
    const o = g.get(l.bac_si) || { tong: 0, cap: 0, cho: 0, huy: 0 };
    o.tong++;
    if (l.status === 'completed') o.cap++;
    else if (l.status === 'cancelled' || l.status === 'entered-in-error' || l.status === 'stopped') o.huy++;
    else o.cho++;
    g.set(l.bac_si, o);
  }
  return [...g.entries()]
    .map(([bac_si, o]) => ({ _key: bac_si, bac_si, tong: o.tong, da_cap: o.cap, cho_cap: o.cho, huy: o.huy, ty_le: o.tong ? Math.round((o.cap / o.tong) * 1000) / 10 : 0 }))
    .sort((a, b) => b.tong - a.tong);
}

export async function loadToaLines(medplum: MedplumClient, orgId: string, from: string, to: string): Promise<ToaLine[]> {
  const mrs = await fetchAll<MedicationRequest>(medplum, 'MedicationRequest', { _compartment: `Organization/${orgId}`, authoredon: dateRange(from, to) }, 20000);
  const enc = await byIds<Encounter>(medplum, 'Encounter', mrs.map((m) => m.encounter?.reference));
  return toToaLines(mrs, enc);
}
