import type { MedplumClient } from '@medplum/core';
import type { Device } from '@medplum/fhirtypes';
import type { ActiveSite } from './site';

const DEVICE_KIND_SYSTEM = 'https://viethuong.vn/fhir/CodeSystem/device-kind';

/** Máy CLS active tại cơ sở (managingOrganization). */
export async function listSiteDevices(
  medplum: MedplumClient,
  site: ActiveSite,
  kind?: 'lab' | 'imaging'
): Promise<Device[]> {
  if (!site.organizationId) return [];
  const list = await medplum.searchResources('Device', {
    organization: `Organization/${site.organizationId}`,
    status: 'active',
    _count: 50,
  });
  if (!kind) return list;
  return list.filter((d) =>
    d.type?.coding?.some((c) => c.system === DEVICE_KIND_SYSTEM && c.code === kind)
  );
}

export { DEVICE_KIND_SYSTEM };
