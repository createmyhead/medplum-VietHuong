import type { MedplumClient } from '@medplum/core';
import type { Encounter, Location, Patient, Reference, Task } from '@medplum/fhirtypes';
import { STT_CODE, STT_CODE_SYSTEM, type ActiveSite } from './site';

const CORE_URL = import.meta.env.VIETHUONG_CORE_URL || 'http://localhost:4100';

/** STT trong ngày thường 1…9999; bỏ qua giá trị rác (timestamp % …). */
function parseSttValue(raw?: string): number | undefined {
  if (!raw || !/^\d{1,4}$/.test(raw)) return undefined;
  const n = Number(raw);
  return n >= 1 ? n : undefined;
}

function parseCoreDocNumber(docNumber: string): number | undefined {
  // e.g. STT-2026-11-18-75440-2026-000007 → 7
  const tail = docNumber.split('-').pop() || '';
  const n = Number(tail);
  return Number.isFinite(n) && n >= 1 ? n : undefined;
}

function todayUtc(): string {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Số thứ tự trong ngày theo cơ sở (mã CSKCB).
 * Ưu tiên viethuong-core (sequence theo ngày); fallback = max(STT hôm nay) + 1.
 */
export async function nextSttNumber(
  medplum: MedplumClient,
  site: ActiveSite,
  _locationId: string
): Promise<string> {
  const day = todayUtc();
  const cskcb = site.cskcbCode;

  if (cskcb) {
    try {
      const res = await fetch(`${CORE_URL}/doc-numbers`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ cskcbCode: cskcb, docType: `STT-${day}` }),
      });
      if (res.ok) {
        const body = (await res.json()) as { docNumber: string };
        const n = parseCoreDocNumber(body.docNumber);
        if (n != null) return String(n);
      }
    } catch {
      // fall through
    }
  }

  if (!site.organizationId) {
    return '1';
  }

  const list = await medplum.searchResources('Task', {
    code: `${STT_CODE_SYSTEM}|${STT_CODE}`,
    'authored-on': `ge${day}`,
    _compartment: `Organization/${site.organizationId}`,
    _count: 200,
  });

  let max = 0;
  for (const task of list) {
    const raw = task.identifier?.find((id) => id.system === `${STT_CODE_SYSTEM}/number`)?.value;
    const n = parseSttValue(raw);
    if (n != null && n > max) max = n;
  }
  return String(max + 1);
}

export async function createSttTask(
  medplum: MedplumClient,
  opts: {
    site: ActiveSite;
    patient: Reference<Patient>;
    encounterRef: Reference<Encounter>;
    location: Location;
    stt: string;
    /** e.g. KSK tags copied from Encounter for queue filtering */
    tags?: { system?: string; code?: string; display?: string }[];
    kind?: 'KCB' | 'KSK';
  }
): Promise<Task> {
  const { site, patient, encounterRef, location, stt, tags, kind } = opts;
  const day = todayUtc();
  return medplum.createResource<Task>({
    resourceType: 'Task',
    status: 'ready',
    intent: 'order',
    code: {
      coding: [{ system: STT_CODE_SYSTEM, code: STT_CODE, display: 'Cấp STT' }],
      text: `STT ${stt}`,
    },
    description: `STT ${stt} — ${location.name}${kind === 'KSK' ? ' · KSK' : ''}`,
    authoredOn: new Date().toISOString(),
    for: patient,
    encounter: encounterRef,
    location: { reference: `Location/${location.id}`, display: location.name },
    meta: {
      accounts: [site.organizationRef],
      tag: [
        { system: STT_CODE_SYSTEM, code: kind || 'KCB', display: kind || 'KCB' },
        ...(tags || []),
      ],
    },
    identifier: [
      {
        system: `${STT_CODE_SYSTEM}/number`,
        value: stt,
      },
      {
        // khóa nghiệp vụ: mã CSKCB + ngày + STT
        system: `${STT_CODE_SYSTEM}/daily`,
        value: `${site.cskcbCode || site.organizationId}|${day}|${stt}`,
      },
    ],
  });
}

/** Sắp xếp hàng đợi theo STT tăng dần (số), rồi thời gian. */
export function compareSttTasks(a: Task, b: Task): number {
  const na =
    parseSttValue(a.identifier?.find((id) => id.system === `${STT_CODE_SYSTEM}/number`)?.value) ??
    Number.MAX_SAFE_INTEGER;
  const nb =
    parseSttValue(b.identifier?.find((id) => id.system === `${STT_CODE_SYSTEM}/number`)?.value) ??
    Number.MAX_SAFE_INTEGER;
  if (na !== nb) return na - nb;
  return (a.authoredOn || '').localeCompare(b.authoredOn || '');
}
