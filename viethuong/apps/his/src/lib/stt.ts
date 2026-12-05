import type { MedplumClient } from '@medplum/core';
import type { Encounter, Location, Patient, Reference, Task } from '@medplum/fhirtypes';
import { STT_CODE, STT_CODE_SYSTEM, type ActiveSite } from './site';
import { siteMeta } from './site-meta';

export { STT_CODE, STT_CODE_SYSTEM };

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
 * Số thứ tự trong ngày theo cơ sở (mã CSKCB) qua viethuong-core (atomic).
 * Không fallback max+1 (tránh trùng số khi 2 quầy song song).
 */
export async function nextSttNumber(
  medplum: MedplumClient,
  site: ActiveSite,
  _locationId: string
): Promise<string> {
  const day = todayUtc();
  const cskcb = site.cskcbCode;
  if (!cskcb) {
    throw new Error('Thiếu mã CSKCB — không cấp STT');
  }

  void medplum; // keep signature; core uses App Bearer provider
  const { postDocNumber } = await import('./core-api');
  const body = await postDocNumber(cskcb, `STT-${day}`);
  const n = parseCoreDocNumber(body.docNumber);
  if (n == null) {
    throw new Error(`STT core trả số không hợp lệ: ${body.docNumber}`);
  }
  return String(n);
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
      ...siteMeta(site),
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

/** LCD 2 dãy số (frmHis_ManHinhSTT_LCD2DaySo): STT gọi vào đọc kết quả — đánh dấu businessStatus trên Task STT của lượt khám. */
export const STT_DOC_KQ = 'doc-ket-qua';
export async function callReadResult(medplum: MedplumClient, encounterId: string): Promise<Task | undefined> {
  const t = await medplum.searchOne('Task', { code: `${STT_CODE_SYSTEM}|${STT_CODE}`, encounter: `Encounter/${encounterId}`, _sort: '-_lastUpdated' });
  if (!t) return undefined;
  return medplum.updateResource<Task>({
    ...t,
    status: 'in-progress',
    businessStatus: { coding: [{ system: STT_CODE_SYSTEM, code: STT_DOC_KQ, display: 'Gọi đọc kết quả' }], text: 'Gọi đọc kết quả' },
    lastModified: new Date().toISOString(),
  });
}
