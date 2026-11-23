import type { MedplumClient } from '@medplum/core';
import type { MedicationRequest } from '@medplum/fhirtypes';
import type { ActiveSite } from './site';

export type VenClass = 'V' | 'E' | 'N';
export type AbcClass = 'A' | 'B' | 'C';

/** Phân loại VEN stub theo tên thuốc (TODO-VERIFY danh mục thật). */
export function classifyVen(drugName: string): VenClass {
  const n = drugName.toLowerCase();
  if (/insulin|adrenaline|morphin|kháng sinh|amoxicillin|ceftriaxone/.test(n)) return 'V';
  if (/paracetamol|ibuprofen|omeprazole|vitamin|cetirizine/.test(n)) return 'E';
  return 'N';
}

export type AbcVenRow = {
  name: string;
  qty: number;
  amount: number;
  ven: VenClass;
  abc: AbcClass;
};

/**
 * ABC theo doanh số kê đơn stub (ChargeItem không bắt buộc — ước từ SL).
 */
export async function buildAbcVenReport(
  medplum: MedplumClient,
  site: ActiveSite
): Promise<{ rows: AbcVenRow[]; byVen: Record<VenClass, number>; byAbc: Record<AbcClass, number> }> {
  if (!site.organizationId) {
    return { rows: [], byVen: { V: 0, E: 0, N: 0 }, byAbc: { A: 0, B: 0, C: 0 } };
  }
  const meds = await medplum.searchResources('MedicationRequest', {
    _compartment: `Organization/${site.organizationId}`,
    _count: 200,
  });

  const agg = new Map<string, { qty: number; amount: number }>();
  for (const m of meds) {
    if (m.status === 'cancelled' || m.status === 'entered-in-error') continue;
    const name = m.medicationCodeableConcept?.text || 'Thuốc';
    const qty = m.dispenseRequest?.quantity?.value || 1;
    const unit = 1500; // stub đơn giá
    const cur = agg.get(name) || { qty: 0, amount: 0 };
    cur.qty += qty;
    cur.amount += qty * unit;
    agg.set(name, cur);
  }

  const sorted = [...agg.entries()]
    .map(([name, v]) => ({ name, ...v }))
    .sort((a, b) => b.amount - a.amount);
  const total = sorted.reduce((s, r) => s + r.amount, 0) || 1;
  let cum = 0;
  const rows: AbcVenRow[] = sorted.map((r) => {
    cum += r.amount;
    const share = cum / total;
    const abc: AbcClass = share <= 0.7 ? 'A' : share <= 0.9 ? 'B' : 'C';
    return { ...r, ven: classifyVen(r.name), abc };
  });

  const byVen: Record<VenClass, number> = { V: 0, E: 0, N: 0 };
  const byAbc: Record<AbcClass, number> = { A: 0, B: 0, C: 0 };
  for (const r of rows) {
    byVen[r.ven] += 1;
    byAbc[r.abc] += 1;
  }
  return { rows, byVen, byAbc };
}

/** Gắn extension VEN lên MedicationRequest (stub). */
export async function tagVenOnRequest(
  medplum: MedplumClient,
  mr: MedicationRequest
): Promise<MedicationRequest> {
  const name = mr.medicationCodeableConcept?.text || '';
  const ven = classifyVen(name);
  return medplum.updateResource<MedicationRequest>({
    ...mr,
    extension: [
      ...(mr.extension || []).filter(
        (e) => e.url !== 'https://viethuong.vn/fhir/StructureDefinition/ven-class'
      ),
      {
        url: 'https://viethuong.vn/fhir/StructureDefinition/ven-class',
        valueCode: ven,
      },
    ],
  });
}
