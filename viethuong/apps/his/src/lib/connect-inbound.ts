import type { MedplumClient } from '@medplum/core';
import { createReference } from '@medplum/core';
import type { DiagnosticReport, Observation, ServiceRequest, Specimen } from '@medplum/fhirtypes';
import {
  mapMachineCode,
  parseOruR01,
  type MachineConnectProfile,
  type ParsedOru,
} from '@viethuong/connect';
import type { ActiveSite } from './site';
import { siteMeta } from './site-meta';

const BARCODE_SYSTEM = 'https://viethuong.vn/fhir/sid/specimen-barcode';

export async function findSpecimenByBarcode(
  medplum: MedplumClient,
  site: ActiveSite,
  barcode: string
): Promise<Specimen | undefined> {
  if (!site.organizationId || !barcode) return undefined;
  const list = await medplum.searchResources('Specimen', {
    identifier: `${BARCODE_SYSTEM}|${barcode}`,
    _compartment: `Organization/${site.organizationId}`,
    _count: 5,
  });
  return list[0];
}

export async function findServiceRequestForSpecimen(
  medplum: MedplumClient,
  specimen: Specimen
): Promise<ServiceRequest | undefined> {
  const ref = specimen.request?.[0]?.reference;
  const id = ref?.split('/')[1];
  if (!id) return undefined;
  return medplum.readResource('ServiceRequest', id);
}

/**
 * Áp ORU từ máy (Agent/Bot/simulator) → Observation + DiagnosticReport preliminary.
 * Giống WinSoft nhận kết quả máy rồi KTV duyệt.
 */
export async function applyOruToOrder(
  medplum: MedplumClient,
  opts: {
    site: ActiveSite;
    profile: MachineConnectProfile;
    rawOru: string;
    /** Override nếu ORU thiếu barcode */
    barcode?: string;
    serviceRequest?: ServiceRequest;
    specimen?: Specimen;
  }
): Promise<{ report: DiagnosticReport; observations: Observation[]; parsed: ParsedOru }> {
  const parsed = parseOruR01(opts.rawOru);
  const barcode = opts.barcode || parsed.barcode;
  if (!barcode && !opts.serviceRequest) {
    throw new Error('ORU thiếu barcode / OBR-3');
  }

  let specimen = opts.specimen;
  let serviceRequest = opts.serviceRequest;

  if (!specimen && barcode) {
    specimen = await findSpecimenByBarcode(medplum, opts.site, barcode);
  }
  if (!serviceRequest && specimen) {
    serviceRequest = await findServiceRequestForSpecimen(medplum, specimen);
  }
  if (!serviceRequest) {
    throw new Error(`Không tìm thấy chỉ định cho barcode ${barcode || '—'}`);
  }
  if (!serviceRequest.subject?.reference) {
    throw new Error('ServiceRequest thiếu Patient');
  }

  const observations: Observation[] = [];
  for (const obx of parsed.observations) {
    const mapped = mapMachineCode(opts.profile, obx.machineCode);
    const code = mapped?.hisCode || obx.machineCode;
    const display = mapped?.display || obx.machineCode;
    const num = Number(String(obx.value).replace(',', '.'));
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
        coding: [{ code, display }],
        text: display,
      },
      subject: serviceRequest.subject,
      encounter: serviceRequest.encounter,
      effectiveDateTime: new Date().toISOString(),
      valueQuantity: Number.isFinite(num)
        ? { value: num, unit: obx.unit || mapped?.unit }
        : undefined,
      valueString: Number.isFinite(num) ? undefined : obx.value,
      referenceRange:
        mapped?.refLow != null || mapped?.refHigh != null
          ? [
              {
                low: mapped.refLow != null ? { value: mapped.refLow } : undefined,
                high: mapped.refHigh != null ? { value: mapped.refHigh } : undefined,
              },
            ]
          : undefined,
      specimen: specimen ? createReference(specimen) : undefined,
      basedOn: [{ reference: `ServiceRequest/${serviceRequest.id}` }],
      note: [{ text: `Connect: ${opts.profile.name}` }],
      meta: {
        ...siteMeta(opts.site),
        tag: [
          {
            system: 'https://viethuong.vn/fhir/CodeSystem/connect',
            code: 'from-machine',
            display: opts.profile.id,
          },
        ],
      },
    });
    observations.push(obs);
  }

  if (!observations.length) {
    throw new Error('ORU không có OBX hợp lệ');
  }

  const report = await medplum.createResource<DiagnosticReport>({
    resourceType: 'DiagnosticReport',
    status: 'preliminary',
    category: [{ text: 'xn' }],
    code: serviceRequest.code || { text: 'Kết quả từ máy' },
    subject: serviceRequest.subject,
    encounter: serviceRequest.encounter,
    effectiveDateTime: new Date().toISOString(),
    issued: new Date().toISOString(),
    basedOn: [{ reference: `ServiceRequest/${serviceRequest.id}` }],
    specimen: specimen ? [createReference(specimen)] : undefined,
    result: observations.map((o) => createReference(o)),
    conclusion: `Nhận từ máy ${opts.profile.name} (Connect)`,
    meta: siteMeta(opts.site),
  });

  return { report, observations, parsed };
}
