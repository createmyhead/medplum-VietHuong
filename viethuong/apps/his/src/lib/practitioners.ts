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
  return listSiteStaffByRoles(medplum, site, ['bac-si'], locationId);
}

/**
 * Nhân viên theo mã vai trò (bac-si, ktv-xn, ktv-cdha, tiep-don…).
 * Dùng cho modal Chọn phòng & bác sĩ / KTV.
 */
export async function listSiteStaffByRoles(
  medplum: MedplumClient,
  site: ActiveSite,
  roleCodes: string[],
  locationId?: string | null
): Promise<{ id: string; label: string; role: PractitionerRole; roleCode?: string }[]> {
  if (!site.organizationId || !roleCodes.length) return [];

  const seen = new Set<string>();
  const out: { id: string; label: string; role: PractitionerRole; roleCode?: string }[] = [];

  for (const code of roleCodes) {
    let roles: PractitionerRole[] = [];
    try {
      roles = await medplum.searchResources('PractitionerRole', {
        organization: `Organization/${site.organizationId}`,
        active: 'true',
        role: `${ROLE_SYSTEM}|${code}`,
        _count: 50,
      });
    } catch {
      continue;
    }
    for (const role of roles) {
      if (locationId) {
        const locs = role.location || [];
        if (locs.length && !locs.some((l) => l.reference === `Location/${locationId}`)) {
          continue;
        }
      }
      const pracRef = role.practitioner?.reference;
      const pracId = pracRef?.split('/')[1];
      if (!pracId || seen.has(pracId)) continue;
      seen.add(pracId);
      let label = role.practitioner?.display || pracId;
      try {
        const p = await medplum.readResource('Practitioner', pracId);
        label = displayName(p);
      } catch {
        /* keep */
      }
      out.push({ id: pracId, label, role, roleCode: code });
    }
  }
  return out;
}

export { ROLE_SYSTEM };
