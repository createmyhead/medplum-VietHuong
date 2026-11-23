import { resolveId } from '@medplum/core';
import type { MedplumClient } from '@medplum/core';
import type { Organization, ProjectMembership, Reference } from '@medplum/fhirtypes';
import { MA_CSKCB_SYSTEM, SITES, type SiteDef } from '../sites';

export type ActiveSite = {
  /** FHIR Organization id (internal). */
  organizationId: string;
  organizationRef: Reference<Organization>;
  /**
   * Mã CSKCB — khóa nghiệp vụ duy nhất định danh cơ sở KCB
   * (BYT/BHXH). Ưu tiên lưu/so sánh theo mã này, không theo UUID.
   */
  cskcbCode?: string;
  site?: SiteDef;
  /** True when membership has no organization parameter (system admin). */
  isSystemWide: boolean;
};

export const WORKING_CSKCB_KEY = 'viethuong.workingCskcbCode';
/** @deprecated migrated → WORKING_CSKCB_KEY */
const LEGACY_WORKING_ORG_KEY = 'viethuong.workingOrgId';

export function getActiveSites(membership: ProjectMembership | undefined): ActiveSite[] {
  if (!membership) {
    return [];
  }
  const sites: ActiveSite[] = [];
  for (const grant of membership.access ?? []) {
    for (const param of grant.parameter ?? []) {
      if (param.name !== 'organization' || !param.valueReference?.reference) {
        continue;
      }
      const organizationId = resolveId(param.valueReference);
      if (!organizationId) {
        continue;
      }
      sites.push({
        organizationId,
        organizationRef: param.valueReference as Reference<Organization>,
        isSystemWide: false,
      });
    }
  }
  if (sites.length === 0) {
    return [
      {
        organizationId: '',
        organizationRef: { reference: '' },
        isSystemWide: true,
      },
    ];
  }
  return sites;
}

export function cskcbCodeOf(org?: Organization): string | undefined {
  return org?.identifier?.find((id) => id.system === MA_CSKCB_SYSTEM)?.value;
}

export function enrichSite(site: ActiveSite, org?: Organization): ActiveSite {
  const code = cskcbCodeOf(org);
  return {
    ...site,
    organizationId: org?.id || site.organizationId,
    cskcbCode: code,
    site: SITES.find((s) => s.code === code),
    organizationRef: {
      reference: `Organization/${org?.id || site.organizationId}`,
      display: org?.name ?? site.organizationRef.display,
    },
  };
}

/** Resolve Organization by mã CSKCB (identifier). */
export async function findOrganizationByCskcb(
  medplum: MedplumClient,
  cskcbCode: string
): Promise<Organization | undefined> {
  if (!cskcbCode.trim()) return undefined;
  const code = cskcbCode.trim();
  try {
    const exact = await medplum.searchOne('Organization', {
      identifier: `${MA_CSKCB_SYSTEM}|${code}`,
    });
    if (exact?.id) return exact;
  } catch {
    // fall through
  }
  try {
    const bundle = await medplum.searchResources('Organization', { _count: 50 });
    return bundle.find((o) => cskcbCodeOf(o) === code);
  } catch {
    return undefined;
  }
}

/**
 * Catalog 4 CSKCB cho quản trị hệ thống.
 * Ưu tiên search từng mã; fallback list Organization rồi match identifier.
 */
export async function loadAdminSiteCatalog(medplum: MedplumClient): Promise<{
  sites: ActiveSite[];
  error?: string;
}> {
  const byCode = new Map<string, Organization>();

  await Promise.all(
    SITES.map(async (def) => {
      const org = await findOrganizationByCskcb(medplum, def.code);
      if (org?.id) byCode.set(def.code, org);
    })
  );

  if (byCode.size === 0) {
    try {
      const all = await medplum.searchResources('Organization', { _count: 50 });
      for (const org of all) {
        const code = cskcbCodeOf(org);
        if (code) byCode.set(code, org);
      }
    } catch (err) {
      return {
        sites: SITES.map((def) => ({
          organizationId: '',
          organizationRef: { reference: '', display: def.name },
          cskcbCode: def.code,
          site: def,
          isSystemWide: true,
        })),
        error: (err as Error).message || 'Không đọc được Organization',
      };
    }
  }

  const sites = SITES.map((def) => {
    const org = byCode.get(def.code);
    if (!org?.id) {
      return {
        organizationId: '',
        organizationRef: { reference: '', display: def.name },
        cskcbCode: def.code,
        site: def,
        isSystemWide: true,
      };
    }
    return enrichSite(
      {
        organizationId: org.id,
        organizationRef: { reference: `Organization/${org.id}`, display: org.name },
        cskcbCode: def.code,
        isSystemWide: true,
      },
      org
    );
  });

  const missing = sites.filter((s) => !s.organizationId).map((s) => s.cskcbCode);
  return {
    sites,
    error:
      missing.length === SITES.length
        ? 'Chưa thấy Organization 4 CSKCB — chạy: npm run seed:orgs'
        : missing.length
          ? `Thiếu Organization: ${missing.join(', ')} — chạy npm run seed:orgs`
          : undefined,
  };
}

export function readStoredWorkingCskcb(): string {
  try {
    const code = sessionStorage.getItem(WORKING_CSKCB_KEY);
    if (code) return code;
    // one-shot migrate from old UUID key (cleared after read by caller)
    return '';
  } catch {
    return '';
  }
}

export function storeWorkingCskcb(cskcbCode: string): void {
  try {
    sessionStorage.setItem(WORKING_CSKCB_KEY, cskcbCode);
    sessionStorage.removeItem(LEGACY_WORKING_ORG_KEY);
  } catch {
    // ignore
  }
}

export function readLegacyWorkingOrgId(): string {
  try {
    return sessionStorage.getItem(LEGACY_WORKING_ORG_KEY) || '';
  } catch {
    return '';
  }
}

export const CCCD_SYSTEM = 'https://viethuong.vn/fhir/sid/cccd';
export const STT_CODE_SYSTEM = 'https://viethuong.vn/fhir/CodeSystem/task-code';
export const STT_CODE = 'cap-stt';
export const DOI_TUONG_SYSTEM = 'https://viethuong.vn/fhir/CodeSystem/doi-tuong';
