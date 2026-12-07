/**
 * Đợt 9f — danh sách liên thông Đơn thuốc QG / Dược QG theo kỳ, kèm trạng thái gửi (core /ltqg/*):
 *   Đơn thuốc QG (frmDonThuocQG_LTDonThuocPK, _KeDon)  toa trên Medplum gom theo lượt khám; gửi = submitDonThuocQgForEncounter
 *   Dược QG (frmDuocQG_LTDuocQG_DonThuocPK, _PhieuNhap, _PhieuXuat, _ToaThuocBanLe)  chứng từ kho core; gửi = submitDuocQgPhieu
 * Gửi vẫn là chạy thử (stub) cho tới khi cấu hình cổng thật; mỗi lần gửi ghi sync_queue → trạng thái đọc lại từ core.
 */
import type { MedplumClient } from '@medplum/core';
import type { MedicationRequest } from '@medplum/fhirtypes';
import { coreReq } from './core-api';
import { submitDonThuocQgForEncounter, submitDuocQgPhieu } from './lien-thong';
import type { ActiveSite } from './site';

export type TrangThaiLt = 'chua-gui' | 'da-gui' | 'loi';
export const TT_LABEL: Record<TrangThaiLt, string> = { 'chua-gui': 'Chưa gửi', 'da-gui': 'Đã gửi', loi: 'Lỗi' };
export type SyncInfo = { id: number; status: string; remote_id: string | null; message: string | null; attempts: number; updated_at: string } | null;
export type LtLine = { ma: string; ten: string | null; dvt: string | null; lo: string | null; han_dung: string | null; sl: number; don_gia: number; thanh_tien: number };
export type LoaiPhieuQg = 'nhap' | 'xuat' | 'ban-le' | 'don-thuoc';
export type LtPhieu = {
  id?: string;
  so_phieu: string;
  loai_phieu: string;
  ngay: string;
  kho: string;
  ncc?: string | null;
  ma_ncc?: string | null;
  so_hd?: string | null;
  ly_do?: string | null;
  refs?: string[];
  lines: LtLine[];
  so_dong: number;
  tong: number;
  trang_thai: TrangThaiLt;
  sync: SyncInfo;
};

const qs = (o: Record<string, string | undefined>): string => new URLSearchParams(Object.entries(o).filter(([, v]) => v) as [string, string][]).toString();
export const ltPhieu = (c: string, loai: LoaiPhieuQg, from: string, to: string, tt?: TrangThaiLt): Promise<{ rows: LtPhieu[]; dem: { chua_gui: number; da_gui: number; loi: number } }> =>
  coreReq('GET', `/ltqg/phieu?${qs({ cskcbCode: c, loai, from, to, tt })}`);
export const ltTrangThai = (c: string, channel: 'don-thuoc-qg' | 'duoc-qg', refIds: string[]): Promise<{ rows: { ref_id: string; trang_thai: TrangThaiLt; sync: SyncInfo }[] }> =>
  coreReq('GET', `/ltqg/trang-thai?${qs({ cskcbCode: c, channel, refIds: refIds.join(',') })}`);

export type DonTheoLuot = { encounter: string; patient: string; patientDisplay: string; bacSi: string; ngay: string; soThuoc: number; thuoc: string[]; maDonQg?: string };
const DON_QG_SID = 'https://viethuong.vn/fhir/sid/don-thuoc-qg';
/** Gom toa (MedicationRequest còn hiệu lực / đã cấp) theo lượt khám; bỏ toa hủy / không gắn lượt khám. */
export function gomDonTheoLuot(meds: MedicationRequest[]): DonTheoLuot[] {
  const g = new Map<string, DonTheoLuot>();
  for (const m of meds) {
    if (m.status !== 'active' && m.status !== 'completed') continue;
    const e = m.encounter?.reference;
    if (!e) continue;
    const o = g.get(e) || { encounter: e, patient: m.subject?.reference || '', patientDisplay: m.subject?.display || '', bacSi: m.requester?.display || '', ngay: m.authoredOn || '', soThuoc: 0, thuoc: [] };
    o.soThuoc++;
    o.thuoc.push(m.medicationCodeableConcept?.text || m.medicationCodeableConcept?.coding?.[0]?.display || '');
    if (!o.bacSi && m.requester?.display) o.bacSi = m.requester.display;
    if (m.authoredOn && m.authoredOn < o.ngay) o.ngay = m.authoredOn;
    const qg = m.identifier?.find((i) => i.system === DON_QG_SID)?.value;
    if (qg) o.maDonQg = qg;
    g.set(e, o);
  }
  return [...g.values()].sort((a, b) => a.ngay.localeCompare(b.ngay));
}

export type KetQuaGui = { ok: number; loi: number; chiTiet: { ma: string; ok: boolean; message: string }[] };

export async function guiDonThuocQg(medplum: MedplumClient, site: ActiveSite, encounterRefs: string[]): Promise<KetQuaGui> {
  const out: KetQuaGui = { ok: 0, loi: 0, chiTiet: [] };
  for (const ref of encounterRefs) {
    try {
      const r = await submitDonThuocQgForEncounter(medplum, site, ref.replace(/^Encounter\//, ''));
      if (r.ok) out.ok++;
      else out.loi++;
      out.chiTiet.push({ ma: ref, ok: r.ok, message: r.message });
    } catch (e) {
      out.loi++;
      out.chiTiet.push({ ma: ref, ok: false, message: (e as Error).message });
    }
  }
  return out;
}

export async function guiPhieuDuocQg(site: ActiveSite, loai: LoaiPhieuQg, docs: LtPhieu[]): Promise<KetQuaGui> {
  const out: KetQuaGui = { ok: 0, loi: 0, chiTiet: [] };
  for (const d of docs) {
    try {
      const r = await submitDuocQgPhieu(site, {
        loai,
        soPhieu: d.so_phieu,
        ngay: d.ngay,
        lines: d.lines.map((l) => ({ medicationCode: l.ma, medicationName: l.ten || undefined, lotNumber: l.lo || undefined, expiryDate: l.han_dung || undefined, qty: l.sl, donGia: l.don_gia })),
      });
      if (r.ok) out.ok++;
      else out.loi++;
      out.chiTiet.push({ ma: d.so_phieu, ok: r.ok, message: r.message });
    } catch (e) {
      out.loi++;
      out.chiTiet.push({ ma: d.so_phieu, ok: false, message: (e as Error).message });
    }
  }
  return out;
}
