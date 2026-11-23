import type { MedplumClient } from '@medplum/core';
import type { Location, Practitioner, PractitionerRole } from '@medplum/fhirtypes';
import type { ActiveSite } from './site';

const PREF_KEY = 'viethuong.preferredLocationId';

export function isClinicRoom(loc: Location): boolean {
  const name = (loc.name || '').toLowerCase();
  const typeText = (loc.type?.[0]?.text || '').toLowerCase();
  const kindCode = loc.type?.[0]?.coding?.find(
    (c) => c.system === 'https://viethuong.vn/fhir/CodeSystem/location-kind'
  )?.code;
  return (
    kindCode === 'clinic' ||
    name.includes('phòng khám') ||
    typeText.includes('phòng khám') ||
    typeText.includes('clinic')
  );
}

/** Chỉ phòng khám (WinSoft: chọn phòng tiếp đón / hàng đợi). */
export function clinicRoomsOnly(locations: Location[]): Location[] {
  const clinics = locations.filter(isClinicRoom);
  return clinics.length ? clinics : locations;
}

/**
 * Locations of the staff member's site only (never cross-site).
 */
export async function loadSiteLocations(
  medplum: MedplumClient,
  site: ActiveSite
): Promise<Location[]> {
  if (!site.organizationId) {
    return [];
  }
  return medplum.searchResources('Location', {
    organization: `Organization/${site.organizationId}`,
    status: 'active',
    _count: 50,
  });
}

/**
 * Prefer: session preference → PractitionerRole.location (nếu đọc được) → "Phòng khám" → first.
 * Không throw: thiếu quyền PractitionerRole không được làm mất Location mặc định.
 */
export async function resolveDefaultLocationId(
  medplum: MedplumClient,
  site: ActiveSite,
  locations: Location[],
  practitionerId?: string
): Promise<string | undefined> {
  if (!locations.length || !site.organizationId) {
    return undefined;
  }

  try {
    const key = site.cskcbCode || site.organizationId;
    const pref = sessionStorage.getItem(`${PREF_KEY}.${key}`);
    if (pref && locations.some((l) => l.id === pref)) {
      return pref;
    }
  } catch {
    // ignore
  }

  if (practitionerId) {
    try {
      const roles = await medplum.searchResources('PractitionerRole', {
        practitioner: `Practitioner/${practitionerId}`,
        organization: `Organization/${site.organizationId}`,
        _count: 10,
      });
      for (const role of roles as PractitionerRole[]) {
        for (const locRef of role.location ?? []) {
          const id = locRef.reference?.split('/')[1];
          if (id && locations.some((l) => l.id === id)) {
            return id;
          }
        }
      }
    } catch {
      // AccessPolicy thường không cho tiep-don đọc PractitionerRole
    }
  }

  if (site.cskcbCode) {
    const preferredCodes = [`${site.cskcbCode}-clinic-1`, `${site.cskcbCode}-clinic`];
    for (const code of preferredCodes) {
      const byCode = locations.find((l) =>
        l.identifier?.some((id) => id.system === 'https://viethuong.vn/fhir/sid/ma-cskcb' && id.value === code)
      );
      if (byCode?.id) return byCode.id;
    }
  }

  const clinic = locations.find(isClinicRoom);
  return clinic?.id || locations[0]?.id;
}

export function rememberPreferredLocation(site: ActiveSite, locationId: string): void {
  const key = site.cskcbCode || site.organizationId;
  if (!key || !locationId) return;
  try {
    sessionStorage.setItem(`${PREF_KEY}.${key}`, locationId);
  } catch {
    // ignore
  }
}

export function locationSelectLabel(loc: Location, site?: ActiveSite): string {
  const name = loc.name || loc.id || '';
  const typeText = loc.type?.[0]?.text;
  // Prefer short room name (e.g. "Phòng khám 1") over "Phòng khám 1 — PKĐK…"
  if (typeText && isClinicRoom(loc)) {
    return typeText;
  }
  if (site?.site?.shortName && name.includes(site.site.shortName) && typeText) {
    return typeText;
  }
  return name;
}

export type { Practitioner };
