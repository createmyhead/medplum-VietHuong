/**
 * Đợt 8e — báo cáo theo chẩn đoán / hoạt động KCB (Medplum của cơ sở):
 *   benh-theo-icd   frmThongKeTheoCa, frmRpt_KetQuaDieuTri  số lượt / số BN theo ICD bệnh chính
 *   chi-phi-icd     frmBC_BHYT_TKChiPhiKCB_ICD            chi phí KCB (BHYT) theo ICD bệnh chính, theo nhóm
 *   bm03            frm_BM03_YTTN_HDKCB                   hoạt động KCB và CLS (y tế tư nhân)
 *   bm06            frm_BM06_YTTN_BTN                     bệnh truyền nhiễm (ICD A00–B99, J09–J11, U07)
 *   tg-lam-viec     frmKB_TK_ThoiGianLV_BS_KTV            thời gian làm việc BS (từ đầu đến kết thúc lượt khám)
 * Hàm gom là hàm thuần (kiểm thử được); phần tải dữ liệu dùng bc-medplum.
 */
import type { MedplumClient } from '@medplum/core';
import type { Condition, Encounter, Patient } from '@medplum/fhirtypes';
import { fetchAll, NHOM_LABEL, type ChargeLine, type Nhom } from './bc-medplum';
import { icdInList } from './icd-match';

export const ICD10 = 'http://hl7.org/fhir/sid/icd-10';
export const DX_ROLE = 'https://viethuong.vn/fhir/CodeSystem/chan-doan-vai-tro';
type Out = Record<string, unknown> & { _key: string };
export type Dx = { code: string; name: string };
const r0 = (v: number): number => Math.round(v);

/** Chẩn đoán chính của từng lượt khám: Condition vai trò "chinh" (mới nhất), thiếu thì Condition ICD bất kỳ, rồi reasonCode. */
export function mainDx(conds: Condition[], encs: Encounter[]): Map<string, Dx> {
  const by = new Map<string, Condition[]>();
  for (const c of conds) {
    if (c.verificationStatus?.coding?.[0]?.code === 'entered-in-error') continue;
    const e = c.encounter?.reference;
    if (e) by.set(e, [...(by.get(e) || []), c]);
  }
  const out = new Map<string, Dx>();
  for (const e of encs) {
    const ref = `Encounter/${e.id}`;
    const list = (by.get(ref) || []).filter((c) => c.code?.coding?.some((x) => x.system === ICD10));
    const chinh = list.filter((c) => c.category?.some((k) => k.coding?.some((x) => x.system === DX_ROLE && x.code === 'chinh')));
    const pick = (chinh.length ? chinh : list).sort((a, b) => (b.meta?.lastUpdated || '').localeCompare(a.meta?.lastUpdated || ''))[0];
    const cd = pick?.code?.coding?.find((x) => x.system === ICD10);
    if (cd?.code) out.set(ref, { code: cd.code.toUpperCase(), name: cd.display || pick?.code?.text || '' });
    else {
      const rc = e.reasonCode?.[0];
      const m = /^([A-Z]\d{2}(?:\.\d+)?)/i.exec(rc?.coding?.[0]?.code || rc?.text || '');
      out.set(ref, { code: m ? m[1].toUpperCase() : '(chưa chẩn đoán)', name: rc?.text || '' });
    }
  }
  return out;
}

const okEnc = (e: Encounter): boolean => !['cancelled', 'entered-in-error'].includes(e.status);

export function aggregateBenhTheoIcd(encs: Encounter[], dx: Map<string, Dx>, pats: Map<string, Patient>): Out[] {
  const g = new Map<string, { name: string; luot: number; bn: Set<string>; nam: number; nu: number }>();
  for (const e of encs.filter(okEnc)) {
    const d = dx.get(`Encounter/${e.id}`) || { code: '(chưa chẩn đoán)', name: '' };
    const o = g.get(d.code) || { name: d.name, luot: 0, bn: new Set<string>(), nam: 0, nu: 0 };
    o.luot++;
    const pr = e.subject?.reference || '';
    if (pr && !o.bn.has(pr)) {
      o.bn.add(pr);
      const gt = pats.get(pr)?.gender;
      if (gt === 'male') o.nam++;
      else if (gt === 'female') o.nu++;
    }
    if (!o.name && d.name) o.name = d.name;
    g.set(d.code, o);
  }
  return [...g.entries()]
    .map(([icd, o]) => ({ _key: icd, icd, ten_benh: o.name, so_luot: o.luot, so_bn: o.bn.size, nam: o.nam, nu: o.nu }))
    .sort((a, b) => b.so_luot - a.so_luot || a.icd.localeCompare(b.icd));
}

export function aggregateChiPhiIcd(lines: ChargeLine[], dx: Map<string, Dx>): Out[] {
  const g = new Map<string, { name: string; enc: Set<string>; by: Record<Nhom, number> }>();
  for (const l of lines) {
    const d = dx.get(l.encounter) || { code: '(chưa chẩn đoán)', name: '' };
    const o = g.get(d.code) || { name: d.name, enc: new Set<string>(), by: { kham: 0, xn: 0, cdha: 0, tt: 0, thuoc: 0, khac: 0 } };
    if (l.encounter) o.enc.add(l.encounter);
    o.by[l.nhom] += l.amount;
    g.set(d.code, o);
  }
  return [...g.entries()]
    .map(([icd, o]) => {
      const tong = Object.values(o.by).reduce((a, b) => a + b, 0);
      return { _key: icd, icd, ten_benh: o.name, so_luot: o.enc.size, kham: r0(o.by.kham), xn: r0(o.by.xn), cdha: r0(o.by.cdha), tt: r0(o.by.tt), thuoc: r0(o.by.thuoc), khac: r0(o.by.khac), tong: r0(tong), binh_quan: o.enc.size ? r0(tong / o.enc.size) : 0 };
    })
    .sort((a, b) => b.tong - a.tong);
}

/** Bệnh truyền nhiễm: ICD chương I (A00–B99), cúm J09–J11, COVID U07. */
export const isTruyenNhiem = (icd: string): boolean => /^[AB]\d{2}/.test(icd) || /^J(09|10|11)/.test(icd) || /^U07/.test(icd);

/** BM06. Có khai báo /dmc/icd-btn (frmBC_DMDC_BenhTruyenNhiem) → gom theo bệnh đã khai báo; không có → ICD chương I / cúm / COVID theo 3 ký tự. */
export function aggregateBm06(encs: Encounter[], dx: Map<string, Dx>, pats: Map<string, Patient>, at: Date, nhom: { ma: string; ten: string; icd: string }[] = []): Out[] {
  const g = new Map<string, { name: string; mac: number; tre: number; bn: Set<string> }>();
  for (const e of encs.filter(okEnc)) {
    const d = dx.get(`Encounter/${e.id}`);
    if (!d) continue;
    const grp = nhom.length ? nhom.find((x) => icdInList(d.code, x.icd)) : undefined;
    if (nhom.length ? !grp : !isTruyenNhiem(d.code)) continue;
    const k = grp ? grp.icd : d.code.slice(0, 3);
    const o = g.get(k) || { name: grp ? grp.ten : d.name, mac: 0, tre: 0, bn: new Set<string>() };
    const pr = e.subject?.reference || '';
    if (pr && o.bn.has(pr)) continue;
    o.bn.add(pr);
    o.mac++;
    const bd = pats.get(pr)?.birthDate;
    if (bd && at.getFullYear() - Number(bd.slice(0, 4)) < 15) o.tre++;
    g.set(k, o);
  }
  return [...g.entries()].map(([icd, o]) => ({ _key: icd, icd, ten_benh: o.name, so_mac: o.mac, tre_duoi_15: o.tre, tu_vong: 0 })).sort((a, b) => a.icd.localeCompare(b.icd));
}

/** BM03 — chỉ tiêu hoạt động KCB và CLS trong kỳ. */
export function aggregateBm03(encs: Encounter[], lines: ChargeLine[], pats: Map<string, Patient>, isBhyt: (e: Encounter) => boolean, isChuyenTuyen: (e: Encounter) => boolean, at: Date): Out[] {
  const valid = encs.filter(okEnc);
  const age = (e: Encounter): number | null => {
    const bd = pats.get(e.subject?.reference || '')?.birthDate;
    return bd ? at.getFullYear() - Number(bd.slice(0, 4)) : null;
  };
  const cnt = (n: Nhom): number => lines.filter((l) => l.nhom === n).reduce((a, l) => a + l.qty, 0);
  const rows: [string, string, number][] = [
    ['1', 'Tổng số lượt khám bệnh', valid.length],
    ['1.1', 'Trong đó: BHYT', valid.filter(isBhyt).length],
    ['1.2', 'Trẻ em dưới 6 tuổi', valid.filter((e) => (age(e) ?? 99) < 6).length],
    ['1.3', 'Người từ 60 tuổi trở lên', valid.filter((e) => (age(e) ?? 0) >= 60).length],
    ['1.4', 'Số người bệnh (không trùng)', new Set(valid.map((e) => e.subject?.reference)).size],
    ['2', 'Số lượt chuyển tuyến', valid.filter(isChuyenTuyen).length],
    ['3', `Số lần ${NHOM_LABEL.xn.toLowerCase()}`, cnt('xn')],
    ['4', `Số lần ${NHOM_LABEL.cdha.toLowerCase()}`, cnt('cdha')],
    ['5', `Số lần ${NHOM_LABEL.tt.toLowerCase()}`, cnt('tt')],
  ];
  return rows.map(([stt, chi_tieu, so]) => ({ _key: stt, stt, chi_tieu, so_luong: so }));
}

/** Thời gian làm việc theo bác sĩ: tổng phút từ bắt đầu đến kết thúc lượt khám (bỏ lượt chưa kết thúc / > 12 giờ). */
export function aggregateTgLamViec(encs: Encounter[]): Out[] {
  const g = new Map<string, { ca: number; phut: number; ngay: Set<string>; dau?: string; cuoi?: string }>();
  for (const e of encs.filter(okEnc)) {
    const s = e.period?.start;
    const en = e.period?.end;
    if (!s || !en) continue;
    const ph = (Date.parse(en) - Date.parse(s)) / 60000;
    if (!(ph >= 0 && ph <= 720)) continue;
    const bs = e.participant?.find((p) => p.individual?.reference?.startsWith('Practitioner/'))?.individual?.display || '(không rõ bác sĩ)';
    const o = g.get(bs) || { ca: 0, phut: 0, ngay: new Set<string>() };
    o.ca++;
    o.phut += ph;
    o.ngay.add(new Date(Date.parse(s) + 7 * 3600000).toISOString().slice(0, 10));
    if (!o.dau || s < o.dau) o.dau = s;
    if (!o.cuoi || en > o.cuoi) o.cuoi = en;
    g.set(bs, o);
  }
  return [...g.entries()]
    .map(([bac_si, o]) => ({ _key: bac_si, bac_si, so_ngay: o.ngay.size, so_ca: o.ca, tong_phut: r0(o.phut), tb_phut: o.ca ? Math.round((o.phut / o.ca) * 10) / 10 : 0, tong_gio: Math.round((o.phut / 60) * 10) / 10 }))
    .sort((a, b) => b.tong_phut - a.tong_phut);
}

export async function loadEncDx(medplum: MedplumClient, orgId: string, from: string, to: string): Promise<{ encs: Encounter[]; dx: Map<string, Dx> }> {
  const comp = `Organization/${orgId}`;
  const encs = await fetchAll<Encounter>(medplum, 'Encounter', { _compartment: comp, date: [`ge${from}T00:00:00+07:00`, `le${to}T23:59:59+07:00`] }, 20000);
  const conds: Condition[] = [];
  const refs = encs.map((e) => `Encounter/${e.id}`);
  for (let i = 0; i < refs.length; i += 80) conds.push(...(await fetchAll<Condition>(medplum, 'Condition', { _compartment: comp, encounter: refs.slice(i, i + 80).join(',') })));
  return { encs, dx: mainDx(conds, encs) };
}
