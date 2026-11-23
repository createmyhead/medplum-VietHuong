import type { MedplumClient } from '@medplum/core';
import type { Practitioner, PractitionerRole } from '@medplum/fhirtypes';
import type { ActiveSite } from './site';

const ROLE_SYSTEM = 'https://viethuong.vn/fhir/CodeSystem/staff-role';

function displayName(p: Practitioner): string {
  return (
    p.name?.[0]?.text ||
    [p.name?.[0]?.given?.join(' '), p.name?.[0]?.family].filter(Boolean).join(' ') ||
    `Practitioner/${p.id}`
  );
}

/**
 * Bác sĩ tại cơ sở (PractitionerRole code bac-si).
 * Lọc theo phòng nếu role.location gắn Location đó.
 */
export async function listSiteDoctors(
  medplum: MedplumClient,
  site: ActiveSite,
  locationId?: string | null
): Promise<{ id: string; label: string; role: PractitionerRole }[]> {
  if (!site.organizationId) return [];

  const roles = await medplum.searchResources('PractitionerRole', {
    organization: `Organization/${site.organizationId}`,
    active: 'true',
    role: `${ROLE_SYSTEM}|bac-si`,
    _count: 50,
  });

  const out: { id: string; label: string; role: PractitionerRole }[] = [];
  for (const role of roles) {
    if (locationId) {
      const locs = role.location || [];
      if (locs.length && !locs.some((l) => l.reference === `Location/${locationId}`)) {
        continue;
      }
    }
    const pracRef = role.practitioner?.reference;
    const pracId = pracRef?.split('/')[1];
    if (!pracId) continue;
    let label = role.practitioner?.display || pracId;
    try {
      const p = await medplum.readResource('Practitioner', pracId);
      label = displayName(p);
    } catch {
      // keep display
    }
    out.push({ id: pracId, label, role });
  }
  return out;
}

export { ROLE_SYSTEM };
