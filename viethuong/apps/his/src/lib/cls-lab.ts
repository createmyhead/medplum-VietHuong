import type { MedplumClient } from '@medplum/core';
import { createReference } from '@medplum/core';
import type {
  DiagnosticReport,
  Observation,
  Practitioner,
  Reference,
  ServiceRequest,
  Specimen,
} from '@medplum/fhirtypes';
import { assertPaymentCleared } from './payment-gate';
import type { ActiveSite } from './site';
import { siteMeta } from './site-meta';

const BARCODE_SYSTEM = 'https://viethuong.vn/fhir/sid/specimen-barcode';

export type LabAnalyteInput = {
  code: string;
  display: string;
  value: string;
  unit?: string;
  /** low/high numeric for stub flag */
  refLow?: number;
  refHigh?: number;
};

function parseNum(s: string): number | undefined {
  const n = Number(String(s).replace(',', '.'));
  return Number.isFinite(n) ? n : undefined;
}

function interpretation(
  value: string,
  refLow?: number,
  refHigh?: number
): Observation['interpretation'] | undefined {
  const n = parseNum(value);
  if (n == null || (refLow == null && refHigh == null)) return undefined;
  let code = 'N';
  let display = 'Normal';
  if (refHigh != null && n > refHigh) {
    code = 'H';
    display = 'High';
  } else if (refLow != null && n < refLow) {
    code = 'L';
    display = 'Low';
  }
  return [
    {
      coding: [
        {
          system: 'http://terminology.hl7.org/CodeSystem/v3-ObservationInterpretation',
          code,
          display,
        },
      ],
      text: display,
    },
  ];
}

export async function collectSpecimen(
  medplum: MedplumClient,
  opts: {
    site: ActiveSite;
    serviceRequest: ServiceRequest;
    collector?: Reference<Practitioner>;
    /** Lab_DMOngChuaMau / Lab_MapDichVu_OngMau */
    tubeType?: string;
    /** Lab_HenTraKetQua — ISO datetime */
    promisedResultAt?: string;
  }
): Promise<Specimen> {
  const { site, serviceRequest, collector, tubeType, promisedResultAt } = opts;
  await assertPaymentCleared(medplum, serviceRequest);
  if (!serviceRequest.id || !serviceRequest.subject) {
    throw new Error('ServiceRequest thiếu id/subject');
  }
  const day = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const barcode = `${site.cskcbCode || 'CSKCB'}-${day}-${serviceRequest.id.slice(0, 6).toUpperCase()}`;

  const specimen = await medplum.createResource<Specimen>({
    resourceType: 'Specimen',
    status: 'available',
    type: { text: tubeType || 'Mẫu xét nghiệm' },
    subject: serviceRequest.subject,
    request: [{ reference: `ServiceRequest/${serviceRequest.id}` }],
    collection: {
      collector,
      collectedDateTime: new Date().toISOString(),
    },
    identifier: [{ system: BARCODE_SYSTEM, value: barcode }],
    meta: siteMeta(site),
  });

  if (promisedResultAt) {
    try {
      await medplum.updateResource<ServiceRequest>({
        ...serviceRequest,
        occurrenceDateTime: promisedResultAt,
        note: [
          ...(serviceRequest.note || []),
          { text: `Hẹn trả KQ: ${promisedResultAt}`, time: new Date().toISOString() },
        ],
        meta: { ...serviceRequest.meta, accounts: serviceRequest.meta?.accounts },
      });
    } catch {
      /* best-effort */
    }
  }

  return specimen;
}

export async function findSpecimenForOrder(
  medplum: MedplumClient,
  serviceRequestId: string,
  site: ActiveSite
): Promise<Specimen | undefined> {
  if (!site.organizationId) return undefined;
  const list = await medplum.searchResources('Specimen', {
    _compartment: `Organization/${site.organizationId}`,
    _count: 20,
  });
  return list.find((s) =>
    s.request?.some((r) => r.reference === `ServiceRequest/${serviceRequestId}`)
  );
}

/** Nhập kết quả tay → Observation + DiagnosticReport preliminary (R6). */
export async function submitLabPreliminary(
  medplum: MedplumClient,
  opts: {
    site: ActiveSite;
    serviceRequest: ServiceRequest;
    specimen?: Specimen;
    analytes: LabAnalyteInput[];
    conclusion?: string;
  }
): Promise<{ report: DiagnosticReport; observations: Observation[] }> {
  const { site, serviceRequest, specimen, analytes, conclusion } = opts;
  if (!serviceRequest.subject?.reference) throw new Error('Thiếu Patient');
  if (!analytes.length) throw new Error('Nhập ít nhất một chỉ số');

  const observations: Observation[] = [];
  for (const a of analytes) {
    const obs = await medplum.createResource<Observation>({
      resourceType: 'Observation',
      status: 'preliminary',
      category: [
        {
          coding: [
            {
              system: 'http://terminology.hl7.org/CodeSystem/observation-category',
              code: 'laboratory',
            },
          ],
        },
      ],
      code: {
        coding: [{ code: a.code, display: a.display }],
        text: a.display,
      },
      subject: serviceRequest.subject,
      encounter: serviceRequest.encounter,
      effectiveDateTime: new Date().toISOString(),
      valueQuantity:
        parseNum(a.value) != null
          ? { value: parseNum(a.value), unit: a.unit || undefined }
          : undefined,
      valueString: parseNum(a.value) == null ? a.value : undefined,
      referenceRange:
        a.refLow != null || a.refHigh != null
          ? [{ low: a.refLow != null ? { value: a.refLow } : undefined, high: a.refHigh != null ? { value: a.refHigh } : undefined }]
          : undefined,
      interpretation: interpretation(a.value, a.refLow, a.refHigh),
      specimen: specimen ? createReference(specimen) : undefined,
      basedOn: [{ reference: `ServiceRequest/${serviceRequest.id}` }],
      meta: siteMeta(site),
    });
    observations.push(obs);
  }

  const report = await medplum.createResource<DiagnosticReport>({
    resourceType: 'DiagnosticReport',
    status: 'preliminary',
    category: [{ text: 'xn' }],
    code: serviceRequest.code || { text: 'Kết quả XN' },
    subject: serviceRequest.subject,
    encounter: serviceRequest.encounter,
    effectiveDateTime: new Date().toISOString(),
    issued: new Date().toISOString(),
    basedOn: [{ reference: `ServiceRequest/${serviceRequest.id}` }],
    specimen: specimen ? [createReference(specimen)] : undefined,
    result: observations.map((o) => createReference(o)),
    conclusion: conclusion?.trim() || undefined,
    meta: siteMeta(site),
  });

  return { report, observations };
}

export async function findLabReport(
  medplum: MedplumClient,
  serviceRequestId: string,
  site: ActiveSite
): Promise<DiagnosticReport | undefined> {
  if (!site.organizationId) return undefined;
  const list = await medplum.searchResources('DiagnosticReport', {
    'based-on': `ServiceRequest/${serviceRequestId}`,
    _compartment: `Organization/${site.organizationId}`,
    _sort: '-issued',
    _count: 5,
  });
  return list[0];
}

/** Duyệt → Observation + DiagnosticReport final; đóng ServiceRequest (R6). */
export async function approveLabFinal(
  medplum: MedplumClient,
  opts: {
    site: ActiveSite;
    serviceRequest: ServiceRequest;
    report: DiagnosticReport;
  }
): Promise<DiagnosticReport> {
  const { site, serviceRequest, report } = opts;
  for (const ref of report.result || []) {
    const id = ref.reference?.split('/')[1];
    if (!id) continue;
    const obs = await medplum.readResource('Observation', id);
    if (obs.status !== 'final') {
      await medplum.updateResource<Observation>({ ...obs, status: 'final' });
    }
  }

  const finalReport = await medplum.updateResource<DiagnosticReport>({
    ...report,
    status: 'final',
    issued: new Date().toISOString(),
  });

  if (serviceRequest.status === 'active') {
    await medplum.updateResource<ServiceRequest>({
      ...serviceRequest,
      status: 'completed',
      meta: {
        ...serviceRequest.meta,
        accounts: serviceRequest.meta?.accounts,
      },
    });
  }

  return finalReport;
}

export function specimenBarcode(spec?: Specimen): string {
  return spec?.identifier?.find((i) => i.system === BARCODE_SYSTEM)?.value || '—';
}
