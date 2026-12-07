/**
 * Đợt 8i — tiêm chủng dịch vụ (Medplum Immunization + kho core):
 *   goiYMui            frmTiemChung_ThucHien — mũi kế tiếp theo lịch sử tiêm + lịch tiêm khai báo (/dmc/lich-tiem): ngày hẹn, cảnh báo khoảng cách
 *   thucHienTiem       frmDuyetCapTiemChung — xuất vaccine từ kho (FEFO, ghi lô) rồi ghi mũi tiêm
 *   ghiPhanUng         phản ứng sau tiêm (Immunization.reaction)
 *   tongHopTiem        frm_TiemVaccin — theo vaccine × mũi: trẻ < 1 tuổi, 1–5 tuổi, ≥ 6 tuổi / người lớn, số phản ứng
 * Hàm gợi ý / tổng hợp là hàm thuần (kiểm thử được).
 */
import type { MedplumClient } from '@medplum/core';
import type { Immunization, Patient, Reference } from '@medplum/fhirtypes';
import { issueStockFefo } from './core-api';
import { recordImmunization } from './immunization';
import type { ActiveSite } from './site';

export type LichTiem = { ten: string; mui: number; so_ngay?: number; ngay_mui_tiep?: number; canh_bao?: string };
const fold = (s: string): string => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/\s+/g, ' ').trim();
const sameVac = (a: string, b: string): boolean => {
  const x = fold(a);
  const y = fold(b);
  return !!x && !!y && (x === y || x.includes(y) || y.includes(x));
};
const addDays = (iso: string, d: number): string => new Date(Date.parse(`${iso.slice(0, 10)}T12:00:00Z`) + d * 86400000).toISOString().slice(0, 10);

export type GoiY = { mui: number; henNgay?: string; canhBao: string[]; daTiem: number };

/** Mũi kế tiếp của 1 vaccine cho người bệnh, ngày hẹn mũi sau, cảnh báo tiêm sớm / vượt phác đồ. */
export function goiYMui(history: Immunization[], vaccine: string, lich: LichTiem[], today: string): GoiY {
  const da = history
    .filter((i) => i.status === 'completed' && sameVac(i.vaccineCode?.text || '', vaccine))
    .sort((a, b) => (a.occurrenceDateTime || '').localeCompare(b.occurrenceDateTime || ''));
  const mui = da.length + 1;
  const phacDo = lich.filter((l) => sameVac(l.ten, vaccine)).sort((a, b) => a.mui - b.mui);
  const canhBao: string[] = [];
  const cur = phacDo.find((l) => l.mui === mui);
  if (phacDo.length && !cur) canhBao.push(`Đã tiêm đủ ${phacDo.length} mũi theo lịch tiêm`);
  const last = da[da.length - 1];
  if (last?.occurrenceDateTime) {
    const prev = phacDo.find((l) => l.mui === mui - 1);
    const khoang = prev?.ngay_mui_tiep ?? cur?.so_ngay;
    if (khoang && addDays(last.occurrenceDateTime, khoang) > today) canhBao.push(`Chưa đủ ${khoang} ngày từ mũi ${mui - 1} (${last.occurrenceDateTime.slice(0, 10)}) — sớm nhất ${addDays(last.occurrenceDateTime, khoang)}`);
  }
  if (cur?.canh_bao) canhBao.push(cur.canh_bao);
  const henNgay = cur?.ngay_mui_tiep ? addDays(today, cur.ngay_mui_tiep) : undefined;
  return { mui, henNgay, canhBao, daTiem: da.length };
}

export async function thucHienTiem(
  medplum: MedplumClient,
  site: ActiveSite,
  o: { patient: Reference<Patient>; encounterId?: string; maThuoc: string; tenVaccine: string; kho: string; mui: number; henNgay?: string; viTri?: string; nguoiTiem?: string; ghiChu?: string }
): Promise<{ imm: Immunization; docNumber: string; lo: string }> {
  if (!site.cskcbCode) throw new Error('Thiếu mã cơ sở');
  if (!o.patient.reference) throw new Error('Chọn người bệnh');
  const issued = await issueStockFefo({ cskcbCode: site.cskcbCode, warehouseCode: o.kho, medicationCode: o.maThuoc, qty: 1, refFhir: o.encounterId ? `Encounter/${o.encounterId}` : o.patient.reference });
  const lo = issued.allocations.map((a) => a.lotNumber).join(', ');
  try {
    const imm = await recordImmunization(medplum, {
      site,
      patient: o.patient,
      vaccineName: o.tenVaccine,
      lotNumber: lo || undefined,
      doseNumber: String(o.mui),
      nextDate: o.henNgay || undefined,
      siteBody: o.viTri || undefined,
      performer: o.nguoiTiem || undefined,
      encounterId: o.encounterId,
      note: [o.ghiChu, `Phiếu xuất ${issued.docNumber}`].filter(Boolean).join(' · '),
    });
    return { imm, docNumber: issued.docNumber, lo };
  } catch (e) {
    throw new Error(`Đã xuất kho phiếu ${issued.docNumber} nhưng chưa ghi được mũi tiêm: ${(e as Error).message} — ghi lại mũi tiêm hoặc hoàn kho phiếu này`);
  }
}

export async function ghiPhanUng(medplum: MedplumClient, id: string, moTa: string): Promise<Immunization> {
  const i = await medplum.readResource('Immunization', id);
  return medplum.updateResource<Immunization>({ ...i, reaction: [...(i.reaction || []), { date: new Date().toISOString(), detail: { display: moTa.trim() } }] });
}

type Out = Record<string, unknown> & { _key: string };
export function tongHopTiem(imms: Immunization[], pats: Map<string, Patient>): Out[] {
  const g = new Map<string, { vac: string; mui: string; d1: number; d5: number; lon: number; pu: number; tong: number }>();
  for (const i of imms) {
    if (i.status !== 'completed') continue;
    const vac = i.vaccineCode?.text || '(không rõ)';
    const mui = String(i.protocolApplied?.[0]?.doseNumberString ?? i.protocolApplied?.[0]?.doseNumberPositiveInt ?? '');
    const k = `${vac}|${mui}`;
    const o = g.get(k) || { vac, mui, d1: 0, d5: 0, lon: 0, pu: 0, tong: 0 };
    const bd = pats.get(i.patient?.reference || '')?.birthDate;
    const at = i.occurrenceDateTime ? Date.parse(i.occurrenceDateTime) : Date.now();
    const tuoi = bd ? (at - Date.parse(`${bd.slice(0, 10)}T00:00:00Z`)) / (365.25 * 86400000) : 99;
    if (tuoi < 1) o.d1++;
    else if (tuoi < 6) o.d5++;
    else o.lon++;
    if (i.reaction?.length) o.pu++;
    o.tong++;
    g.set(k, o);
  }
  return [...g.entries()]
    .map(([k, o]) => ({ _key: k, vaccine: o.vac, mui: o.mui, duoi_1: o.d1, tu_1_5: o.d5, tu_6: o.lon, tong: o.tong, phan_ung: o.pu }))
    .sort((a, b) => a.vaccine.localeCompare(b.vaccine, 'vi') || a.mui.localeCompare(b.mui));
}
