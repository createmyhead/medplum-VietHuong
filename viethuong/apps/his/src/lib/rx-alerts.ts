import type { MedplumClient } from '@medplum/core';
import type { AllergyIntolerance, MedicationRequest } from '@medplum/fhirtypes';
import { dmList } from './dm-chung';
import { icdInList } from './icd-match';

export type RxAlert = {
  severity: 'high' | 'medium' | 'low';
  code: 'allergy' | 'duplicate' | 'pediatric' | 'interaction' | 'icd';
  message: string;
};

function norm(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export type TuongTac = { a: string; b: string; mucDo: string; dienGiai: string };
let ttCache: { site: string; at: number; p: Promise<TuongTac[]> } | undefined;
/** Cặp tương tác hoạt chất (frmDuoc_TTHoatChat) theo tên hoạt chất — khai báo dùng chung HIS mới, cache 5 phút. */
export function loadTuongTac(cskcb: string): Promise<TuongTac[]> {
  if (ttCache && ttCache.site === cskcb && Date.now() - ttCache.at < 300000) return ttCache.p;
  const p = Promise.all([dmList(cskcb, 'hoat-chat'), dmList(cskcb, 'tuong-tac-hc')])
    .then(([hc, tt]) => {
      const name = new Map(hc.rows.map((r) => [r.ma, r.ten]));
      return tt.rows
        .map((r) => ({ a: name.get(String(r.ten)) || String(r.ten), b: name.get(String(r.hc2)) || String(r.hc2), mucDo: String(r.muc_do || ''), dienGiai: String(r.dien_giai || '') }))
        .filter((x) => x.a && x.b);
    })
    .catch(() => [] as TuongTac[]);
  ttCache = { site: cskcb, at: Date.now(), p };
  return p;
}
/** Tìm tương tác giữa thuốc mới và các thuốc đã kê (so khớp tên hoạt chất trong tên thuốc, bỏ dấu). */
export function findInteractions(newMed: string, existing: string[], pairs: TuongTac[]): RxAlert[] {
  const m = norm(newMed);
  const out: RxAlert[] = [];
  for (const p of pairs) {
    const a = norm(p.a);
    const b = norm(p.b);
    if (!a || !b) continue;
    for (const e of existing.map(norm)) {
      const hit = (m.includes(a) && e.includes(b)) || (m.includes(b) && e.includes(a));
      if (hit) {
        const lv = parseInt(p.mucDo, 10) || 2;
        out.push({ severity: lv >= 3 ? 'high' : lv === 2 ? 'medium' : 'low', code: 'interaction', message: `Tương tác ${p.a} ↔ ${p.b}${p.mucDo ? ` (${p.mucDo})` : ''}${p.dienGiai ? `: ${p.dienGiai}` : ''}` });
      }
    }
  }
  return out;
}

export type AtcIcd = { hoatChat: string; icd: string; tenIcd: string; cam: boolean };
let aiCache: { site: string; at: number; p: Promise<AtcIcd[]> } | undefined;
/** Hoạt chất - ICD10 (frmDuoc_ATC_ICD10) theo tên hoạt chất — khai báo dùng chung, cache 5 phút. */
export function loadAtcIcd(cskcb: string): Promise<AtcIcd[]> {
  if (aiCache && aiCache.site === cskcb && Date.now() - aiCache.at < 300000) return aiCache.p;
  const p = Promise.all([dmList(cskcb, 'hoat-chat'), dmList(cskcb, 'atc-icd')])
    .then(([hc, ai]) => {
      const name = new Map(hc.rows.map((r) => [r.ma, r.ten]));
      return ai.rows.filter((r) => !r.an).map((r) => ({ hoatChat: name.get(String(r.ten)) || String(r.ten), icd: String(r.icd || ''), tenIcd: String(r.ten_icd || ''), cam: !!r.cam })).filter((x) => x.hoatChat && x.icd);
    })
    .catch(() => [] as AtcIcd[]);
  aiCache = { site: cskcb, at: Date.now(), p };
  return p;
}
/**
 * Đối chiếu thuốc với chẩn đoán của lượt khám theo khai báo hoạt chất - ICD10:
 *  - dòng "cấm kết nối" khớp chẩn đoán → cảnh báo cao (chống chỉ định);
 *  - hoạt chất có khai báo ICD phù hợp nhưng không chẩn đoán nào khớp → cảnh báo vừa (nguy cơ xuất toán BHYT).
 */
export function checkAtcIcd(medName: string, activeIngredient: string, dxCodes: string[], rows: AtcIcd[]): RxAlert[] {
  const hay = `${norm(medName)} ${norm(activeIngredient)}`;
  const mine = rows.filter((r) => {
    const h = norm(r.hoatChat);
    return h.length >= 3 && hay.includes(h);
  });
  if (!mine.length || !dxCodes.length) return [];
  const out: RxAlert[] = [];
  for (const r of mine.filter((x) => x.cam)) {
    const hit = dxCodes.find((d) => icdInList(d, r.icd));
    if (hit) out.push({ severity: 'high', code: 'icd', message: `Chống chỉ định: ${r.hoatChat} với chẩn đoán ${hit}${r.tenIcd ? ` (${r.tenIcd})` : ''}` });
  }
  const phuHop = mine.filter((x) => !x.cam);
  if (phuHop.length && !phuHop.some((r) => dxCodes.some((d) => icdInList(d, r.icd)))) {
    out.push({ severity: 'medium', code: 'icd', message: `${phuHop[0].hoatChat}: chẩn đoán của lượt khám (${dxCodes.join(', ')}) không thuộc ICD phù hợp đã khai báo (${phuHop.map((r) => r.icd).join(', ')})` });
  }
  return out;
}

const allergyIsActive = (a: AllergyIntolerance): boolean => {
  const c = a.clinicalStatus?.coding?.[0]?.code;
  return !c || c === 'active';
};
/** Chất dị ứng (đã bỏ dấu, như tên thuốc) khớp tên thuốc hoặc một hoạt chất của thuốc (hoạt chất phối hợp cách bằng + , ;). */
export function allergyMatches(allergy: string, med: string, activeIngredient = ''): boolean {
  if (!allergy) return false;
  if (med.includes(allergy) || (med.split(' ')[0] && allergy.includes(med.split(' ')[0]))) return true;
  const parts = activeIngredient.split(/\s*(?:\+|,|;|\/| và | va )\s*/i).map(norm).filter((s) => s.length >= 3);
  return parts.some((p) => p.includes(allergy) || allergy.includes(p));
}

/** Cảnh báo kê toa (WinSoft: dị ứng, trùng thuốc, tương tác hoạt chất). */
export async function checkMedicationAlerts(
  medplum: MedplumClient,
  opts: {
    patientRef: string;
    medicationName: string;
    encounterId?: string;
    organizationId?: string;
    birthDate?: string;
    /** có mã cơ sở → kiểm tra tương tác hoạt chất theo khai báo HIS mới */
    cskcbCode?: string;
    /** hoạt chất của thuốc đang kê (danh mục) — đối chiếu dị ứng hoạt chất */
    activeIngredient?: string;
  }
): Promise<RxAlert[]> {
  const alerts: RxAlert[] = [];
  const med = norm(opts.medicationName);
  if (!med) return alerts;

  try {
    const allergies = await medplum.searchResources('AllergyIntolerance', {
      patient: opts.patientRef,
      _count: 50,
    });
    for (const a of (allergies as AllergyIntolerance[]).filter(allergyIsActive)) {
      const text = norm(a.code?.text || a.code?.coding?.[0]?.display || '');
      if (!text) continue;
      if (allergyMatches(text, med, opts.activeIngredient || '')) {
        alerts.push({
          severity: 'high',
          code: 'allergy',
          message: `Dị ứng: hồ sơ ghi «${a.code?.text || text}» — trùng với thuốc đang kê${opts.activeIngredient ? ` (hoạt chất ${opts.activeIngredient})` : ''}`,
        });
      }
      // Penicillin family stub
      if (
        (text.includes('penicillin') || text.includes('betalactam') || text.includes('amoxicillin')) &&
        (med.includes('amoxicillin') || med.includes('ampicillin') || med.includes('penicillin'))
      ) {
        alerts.push({
          severity: 'high',
          code: 'allergy',
          message: 'Nguy cơ dị ứng nhóm beta-lactam / penicillin',
        });
      }
    }
  } catch {
    // AccessPolicy có thể chặn — bỏ qua
  }

  if (opts.encounterId && opts.organizationId) {
    try {
      const existing = await medplum.searchResources('MedicationRequest', {
        encounter: `Encounter/${opts.encounterId}`,
        status: 'active,completed',
        _compartment: `Organization/${opts.organizationId}`,
        _count: 50,
      });
      if (opts.cskcbCode) {
        const names = (existing as MedicationRequest[]).map((mr) => mr.medicationCodeableConcept?.text || '').filter(Boolean);
        if (names.length) alerts.push(...findInteractions(opts.medicationName, names, await loadTuongTac(opts.cskcbCode)));
        const ai = await loadAtcIcd(opts.cskcbCode);
        if (ai.length) {
          const conds = await medplum.searchResources('Condition', { encounter: `Encounter/${opts.encounterId}`, _count: 50 });
          const dx = conds
            .filter((c) => c.verificationStatus?.coding?.[0]?.code !== 'entered-in-error')
            .map((c) => c.code?.coding?.find((x) => x.system === 'http://hl7.org/fhir/sid/icd-10')?.code || '')
            .filter(Boolean);
          alerts.push(...checkAtcIcd(opts.medicationName, opts.activeIngredient || '', dx, ai));
        }
      }
      const dup = (existing as MedicationRequest[]).find((mr) => {
        const t = norm(mr.medicationCodeableConcept?.text || '');
        return t && (t === med || t.includes(med.split(' ')[0] || '') || med.includes(t.split(' ')[0] || ''));
      });
      if (dup) {
        alerts.push({
          severity: 'medium',
          code: 'duplicate',
          message: `Trùng / gần trùng thuốc đã kê: ${dup.medicationCodeableConcept?.text}`,
        });
      }
    } catch {
      // ignore
    }
  }

  if (opts.birthDate) {
    const age =
      (Date.now() - new Date(opts.birthDate).getTime()) / (365.25 * 24 * 3600 * 1000);
    if (age < 6) {
      alerts.push({
        severity: 'low',
        code: 'pediatric',
        message: 'BN dưới 6 tuổi — cần ghi tên cha/mẹ trên toa (stub WinSoft)',
      });
    }
  }

  // dedupe messages
  const seen = new Set<string>();
  return alerts.filter((a) => {
    if (seen.has(a.message)) return false;
    seen.add(a.message);
    return true;
  });
}
