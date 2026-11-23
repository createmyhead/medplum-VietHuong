import type { MedplumClient } from '@medplum/core';
import type { AllergyIntolerance, MedicationRequest } from '@medplum/fhirtypes';

export type RxAlert = {
  severity: 'high' | 'medium' | 'low';
  code: 'allergy' | 'duplicate' | 'pediatric';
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

/** Cảnh báo kê toa stub (WinSoft: dị ứng, trùng hoạt chất). */
export async function checkMedicationAlerts(
  medplum: MedplumClient,
  opts: {
    patientRef: string;
    medicationName: string;
    encounterId?: string;
    organizationId?: string;
    birthDate?: string;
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
    for (const a of allergies as AllergyIntolerance[]) {
      const text = norm(a.code?.text || a.code?.coding?.[0]?.display || '');
      if (!text) continue;
      if (med.includes(text) || text.includes(med.split(' ')[0] || '')) {
        alerts.push({
          severity: 'high',
          code: 'allergy',
          message: `Dị ứng: hồ sơ ghi «${a.code?.text || text}» — trùng với thuốc đang kê`,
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
