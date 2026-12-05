/** Dược lâm sàng (core /dls/*) + chỉ số kê đơn / sử dụng thuốc tính từ đơn thuốc HIS mới (MedicationRequest) — TT 21/2013/TT-BYT. */
import type { MedplumClient } from '@medplum/core';
import type { Encounter, MedicationRequest } from '@medplum/fhirtypes';
import { coreReq } from './core-api';
import type { DmThuoc } from './danh-muc';
import type { ActiveSite } from './site';

const qs = (o: Record<string, string | number | undefined>): string =>
  new URLSearchParams(Object.entries(o).filter(([, v]) => v != null && v !== '').map(([k, v]) => [k, String(v)])).toString();

export type DlsType = 'abc' | 'ven' | 'abc-ven' | 'atc' | 'nhom-n' | 'noi-ngoai' | 'chung-loai';
export type UsageRow = {
  code: string; name: string; active_ingredient: string | null; content: string | null; unit: string | null; ven: 'V' | 'E' | 'N' | null;
  atc_code: string | null; group_code: string | null; country: string | null; qty: number; value: number; pct: number; cum_pct: number;
  abc: 'A' | 'B' | 'C'; domestic: boolean; matrix?: string;
};
export type GroupRow = { group: string; items: number; qty: number; value: number; item_pct: number; value_pct: number; name?: string };
export type NoiNgoaiRow = { group: string; items: number; noi_items: number; ngoai_items: number; noi_item_pct: number; noi_value: number; ngoai_value: number; noi_value_pct: number };
export type PhanTich = {
  from: string; to: string; type: DlsType; total: number; item_count: number; rows: UsageRow[];
  summary: (GroupRow | NoiNgoaiRow)[]; cells?: GroupRow[]; unclassified?: number; antibiotic_items?: number; n_total?: number;
  noi_item_pct?: number; noi_value_pct?: number;
};
export const phanTich = (c: string, type: DlsType, from: string, to: string, o: { warehouse?: string; level?: number } = {}): Promise<PhanTich> =>
  coreReq('GET', `/dls/phan-tich?${qs({ cskcbCode: c, type, from, to, ...o })}`);

export type SoSanh = {
  t1: { from: string; to: string }; t2: { from: string; to: string }; total_t1: number; total_t2: number; total_change_pct: number | null;
  by_value: { group: string; t1: number; t2: number; change_pct: number | null }[]; by_items: { group: string; t1: number; t2: number }[];
  tang_bac: { items: number; value_t1: number; value_t2: number }; giam_bac: { items: number; value_t1: number; value_t2: number };
  transitions: { change: string; items: number }[];
  rows: { code: string; name: string; ven: string | null; abc_t1: string | null; abc_t2: string | null; value_t1: number; value_t2: number; move: string; change: string }[];
};
export const soSanh = (c: string, t1from: string, t1to: string, t2from: string, t2to: string): Promise<SoSanh> =>
  coreReq('GET', `/dls/so-sanh?${qs({ cskcbCode: c, t1from, t1to, t2from, t2to })}`);
export const saveVen = (c: string, items: { code: string; ven: string | null; isGeneric?: boolean; inEssentialList?: boolean }[]): Promise<{ updated: number }> =>
  coreReq('POST', '/dls/ven/save', { cskcbCode: c, items });

// ---------- Chốt số liệu kho ----------
export type KhoChot = { id: string; warehouse_code: string; period_start: string | null; period_end: string; status: 'chot' | 'mo'; total_value: string; note: string | null; closed_by: string | null; closed_at: string; reopened_by: string | null; reopened_at: string | null; reopen_reason: string | null; line_count: number };
export type KhoChotLine = { medication_code: string; medication_name: string | null; unit: string | null; lot_number: string; expiry_date: string | null; qty_open: string; qty_in: string; qty_out: string; qty_close: string; unit_cost: string; value_close: string };
export const listChot = (c: string, warehouse?: string): Promise<KhoChot[]> => coreReq('GET', `/dls/chot?${qs({ cskcbCode: c, warehouse })}`);
export const getChot = (c: string, id: string): Promise<KhoChot & { lines: KhoChotLine[] }> => coreReq('GET', `/dls/chot/get?${qs({ cskcbCode: c, id })}`);
export const saveChot = (c: string, warehouseCode: string, periodEnd: string, note?: string): Promise<{ id: string; total_value: number }> =>
  coreReq('POST', '/dls/chot/save', { cskcbCode: c, warehouseCode, periodEnd, note });
export const reopenChot = (c: string, id: string, reason: string): Promise<{ ok: boolean }> => coreReq('POST', '/dls/chot/mo', { cskcbCode: c, id, reason });

// ---------- ADR ----------
export const ADR_SEVERITY: Record<string, string> = { tu_vong: 'Tử vong', de_doa: 'Đe dọa tính mạng', nhap_vien: 'Nhập viện / kéo dài thời gian nằm viện', tan_tat: 'Tàn tật vĩnh viễn / nặng nề', di_tat: 'Dị tật thai nhi', khong_nt: 'Không nghiêm trọng' };
export const ADR_OUTCOME: Record<string, string> = { tu_vong_adr: 'Tử vong do ADR', tu_vong_khac: 'Tử vong không liên quan đến thuốc', chua_hoi_phuc: 'Chưa hồi phục', dang_hoi_phuc: 'Đang hồi phục', hoi_phuc_di_chung: 'Hồi phục có di chứng', hoi_phuc: 'Hồi phục không có di chứng', khong_ro: 'Không rõ' };
export const ADR_CAUSALITY: Record<string, string> = { chac_chan: 'Chắc chắn', co_kha_nang: 'Có khả năng', co_the: 'Có thể', khong_chac_chan: 'Không chắc chắn', chua_phan_loai: 'Chưa phân loại', khong_the: 'Không thể phân loại' };
export type AdrDrug = { code?: string; name: string; content?: string; route?: string; dose?: string; lot?: string; maker?: string; startDate?: string; endDate?: string; reason?: string; improvedOnStop?: string; recurredOnRechallenge?: string; atc?: string };
export type AdrReport = {
  id: string; report_code: string; report_date: string; report_kind: string; status: 'nhap' | 'da_gui'; patient_ref: string | null; patient_name: string;
  birth_date: string | null; age: number | null; gender: string | null; weight_kg: string | null; occupation: string | null; onset_date: string; onset_after: string | null;
  description: string; related_tests: string | null; history: string | null; handling: string | null; severity: string; outcome: string; causality: string | null;
  drugs: AdrDrug[]; reporter: string | null; reporter_title: string | null; reporter_phone: string | null;
};
export const listAdr = (c: string, from?: string, to?: string): Promise<AdrReport[]> => coreReq('GET', `/dls/adr?${qs({ cskcbCode: c, from, to })}`);
export const saveAdr = (c: string, report: Record<string, unknown>): Promise<{ id: string; report_code?: string }> => coreReq('POST', '/dls/adr/save', { cskcbCode: c, report });
export const deleteAdr = (c: string, id: string): Promise<{ deleted: number }> => coreReq('POST', '/dls/adr/xoa', { cskcbCode: c, id });
export const sendAdr = (c: string, id: string): Promise<{ ok: boolean }> => coreReq('POST', '/dls/adr/gui', { cskcbCode: c, id });
export type CountRow = { group: string; count: number; pct: number };
export type AdrTongKet = { from: string; to: string; total: number; by_month: CountRow[]; by_age: CountRow[]; by_gender: CountRow[]; by_route: CountRow[]; by_atc: CountRow[]; by_severity: CountRow[]; top_drugs: CountRow[] };
export const tongKetAdr = (c: string, from: string, to: string): Promise<AdrTongKet> => coreReq('GET', `/dls/adr/tong-ket?${qs({ cskcbCode: c, from, to })}`);

// ---------- Chỉ số kê đơn / sử dụng thuốc (Phụ lục 6 TT21) ----------
export type ChiSo = {
  luot: number; luotKhongThuoc: number; soDon: number; tongThuoc: number; thuocGeneric: number; thuocBietDuoc: number;
  donKhangSinh: number; donTiem: number; donVitamin: number; donTT45: number; tongKhangSinh: number; tongTiem: number;
  giaTri: number; giaTriKhangSinh: number; giaTriTiem: number; giaTriVitamin: number; ngayNamVien: number; luotNoiTru: number;
};

const isAntibiotic = (d?: DmThuoc, name = ''): boolean => /^J01/i.test(d?.atc_code || '') || (!d?.atc_code && /cillin|cef|mycin|floxacin|cycline|sulfamethoxazol|metronidazol/i.test(name));
const isVitamin = (d?: DmThuoc, name = ''): boolean => /^A11/i.test(d?.atc_code || '') || /vitamin/i.test(`${name} ${d?.active_ingredient || ''}`);
const isInjection = (d?: DmThuoc, name = ''): boolean => /tiêm|tiem|truyền|inj|tĩnh mạch|bắp/i.test(`${d?.route_code || ''} ${d?.dosage_form || ''} ${name}`);

/** Tính chỉ số từ đơn thuốc (MedicationRequest gom theo lượt khám) và lượt khám (Encounter) trong kỳ. */
export async function chiSoKeDon(medplum: MedplumClient, site: ActiveSite, from: string, to: string, dm: DmThuoc[]): Promise<ChiSo> {
  const comp = site.organizationId ? { _compartment: `Organization/${site.organizationId}` } : {};
  const [mrs, encs] = await Promise.all([
    medplum.searchResources('MedicationRequest', { ...comp, authoredon: [`ge${from}`, `le${to}T23:59:59`], _count: 1000 } as never) as Promise<MedicationRequest[]>,
    medplum.searchResources('Encounter', { ...comp, date: [`ge${from}`, `le${to}T23:59:59`], _count: 1000 } as never) as Promise<Encounter[]>,
  ]);
  const byCode = new Map(dm.map((d) => [d.code, d]));
  const byName = new Map(dm.map((d) => [d.name.toLowerCase(), d]));
  const don = new Map<string, MedicationRequest[]>();
  for (const m of mrs) {
    if (m.status === 'cancelled' || m.status === 'entered-in-error') continue;
    const k = m.encounter?.reference || `MR/${m.id}`;
    don.set(k, [...(don.get(k) || []), m]);
  }
  const cs: ChiSo = { luot: encs.length, luotKhongThuoc: 0, soDon: don.size, tongThuoc: 0, thuocGeneric: 0, thuocBietDuoc: 0, donKhangSinh: 0, donTiem: 0, donVitamin: 0, donTT45: 0, tongKhangSinh: 0, tongTiem: 0, giaTri: 0, giaTriKhangSinh: 0, giaTriTiem: 0, giaTriVitamin: 0, ngayNamVien: 0, luotNoiTru: 0 };
  for (const lines of don.values()) {
    let ks = false;
    let tiem = false;
    let vit = false;
    let tt45 = false;
    for (const m of lines) {
      const code = m.medicationCodeableConcept?.coding?.[0]?.code || '';
      const name = m.medicationCodeableConcept?.text || '';
      const d = byCode.get(code) || byName.get(name.toLowerCase());
      const qty = Number(m.dispenseRequest?.quantity?.value) || 0;
      const val = qty * Number(d?.sell_price || 0);
      cs.tongThuoc++;
      if (d?.is_generic === false) cs.thuocBietDuoc++;
      else cs.thuocGeneric++;
      cs.giaTri += val;
      if (isAntibiotic(d, name)) {
        ks = true;
        cs.tongKhangSinh++;
        cs.giaTriKhangSinh += val;
      }
      if (isInjection(d, name)) {
        tiem = true;
        cs.tongTiem++;
        cs.giaTriTiem += val;
      }
      if (isVitamin(d, name)) {
        vit = true;
        cs.giaTriVitamin += val;
      }
      if (d?.in_essential_list) tt45 = true;
    }
    if (ks) cs.donKhangSinh++;
    if (tiem) cs.donTiem++;
    if (vit) cs.donVitamin++;
    if (tt45) cs.donTT45++;
  }
  const withRx = new Set([...don.keys()]);
  cs.luotKhongThuoc = encs.filter((e) => !withRx.has(`Encounter/${e.id}`)).length;
  for (const e of encs) {
    if (e.class?.code !== 'IMP') continue;
    cs.luotNoiTru++;
    const s = e.period?.start ? Date.parse(e.period.start) : NaN;
    const f = e.period?.end ? Date.parse(e.period.end) : Date.now();
    if (Number.isFinite(s)) cs.ngayNamVien += Math.max(1, Math.round((f - s) / 864e5));
  }
  return cs;
}

export const pct = (a: number, b: number): string => (b ? `${((a / b) * 100).toFixed(2)}%` : '—');
export const avg = (a: number, b: number): string => (b ? (a / b).toFixed(2) : '—');

// ---------- Thống kê ----------
export type NhapHangRow = { doc_number: string; doc_date: string; invoice_no: string | null; warehouse_code: string; supplier: string | null; medication_code: string; medication_name: string | null; unit: string | null; lot_number: string | null; expiry_date: string | null; qty: number; unit_cost: number; vat_pct: number; amount: number };
export const nhapHang = (c: string, from: string, to: string, o: { supplier?: string; warehouse?: string } = {}): Promise<{ total: number; rows: NhapHangRow[]; by_supplier: { supplier: string; amount: number }[] }> =>
  coreReq('GET', `/dls/nhap-hang?${qs({ cskcbCode: c, from, to, ...o })}`);
export type XuatVtthRow = { doc_number: string; doc_date: string; warehouse_code: string; department_code: string | null; reason: string | null; medication_code: string; medication_name: string | null; unit: string | null; qty: number; amount: number };
export const xuatVtth = (c: string, from: string, to: string, department?: string): Promise<{ total: number; rows: XuatVtthRow[] }> =>
  coreReq('GET', `/dls/xuat-vtth?${qs({ cskcbCode: c, from, to, department })}`);
