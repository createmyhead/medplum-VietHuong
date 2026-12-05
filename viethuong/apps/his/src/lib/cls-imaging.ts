import type { MedplumClient } from '@medplum/core';
import { createReference } from '@medplum/core';
import type { DiagnosticReport, Media, ServiceRequest } from '@medplum/fhirtypes';
import { assertPaymentCleared } from './payment-gate';
import type { ActiveSite } from './site';
import { siteMeta } from './site-meta';

export async function findImagingReport(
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

/** Upload ảnh (JPEG/PNG) qua createMedia — đúng binary-data rules. */
export async function uploadImagingMedia(
  medplum: MedplumClient,
  opts: {
    site: ActiveSite;
    serviceRequest: ServiceRequest;
    file: File;
  }
): Promise<Media> {
  const { site, serviceRequest, file } = opts;
  if (!serviceRequest.subject?.reference) throw new Error('Thiếu Patient');
  await assertPaymentCleared(medplum, serviceRequest);

  return medplum.createMedia({
    data: file,
    contentType: file.type || 'image/jpeg',
    filename: file.name,
    securityContext: serviceRequest.subject,
    additionalFields: {
      type: { text: 'Ảnh CĐHA' },
      subject: serviceRequest.subject,
      encounter: serviceRequest.encounter,
      basedOn: [{ reference: `ServiceRequest/${serviceRequest.id}` }],
      meta: siteMeta(site),
    },
  });
}

export async function saveImagingReport(
  medplum: MedplumClient,
  opts: {
    site: ActiveSite;
    serviceRequest: ServiceRequest;
    conclusion: string;
    media: Media[];
    existing?: DiagnosticReport;
    status: 'preliminary' | 'final';
    /** Ảnh được chọn in kết quả (UscThumbnailImage chkImg) — lưu ở media[].comment = 'in' */
    printIds?: Set<string>;
  }
): Promise<DiagnosticReport> {
  const { site, serviceRequest, conclusion, media, existing, status, printIds } = opts;
  if (!serviceRequest.subject) throw new Error('Thiếu Patient');

  const body: DiagnosticReport = {
    resourceType: 'DiagnosticReport',
    id: existing?.id,
    status,
    category: [{ text: 'cdha' }],
    code: serviceRequest.code || { text: 'Kết quả CĐHA' },
    subject: serviceRequest.subject,
    encounter: serviceRequest.encounter,
    effectiveDateTime: new Date().toISOString(),
    issued: new Date().toISOString(),
    basedOn: [{ reference: `ServiceRequest/${serviceRequest.id}` }],
    conclusion: conclusion.trim() || undefined,
    media: media
      .filter((m) => m.id)
      .map((m) => ({
        comment: printIds ? (printIds.has(m.id as string) ? 'in' : undefined) : m.type?.text,
        link: createReference(m),
      })),
    meta: siteMeta(site),
  };

  const report = existing?.id
    ? await medplum.updateResource(body)
    : await medplum.createResource(body);

  if (status === 'final' && serviceRequest.status === 'active') {
    await medplum.updateResource<ServiceRequest>({
      ...serviceRequest,
      status: 'completed',
      meta: {
        ...serviceRequest.meta,
        accounts: serviceRequest.meta?.accounts,
      },
    });
  }

  return report;
}
