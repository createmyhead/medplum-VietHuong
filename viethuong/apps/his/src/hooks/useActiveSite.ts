import type { Organization, ProjectMembership } from '@medplum/fhirtypes';
import { useMedplum } from '@medplum/react';
import {
  createContext,
  createElement,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactElement,
  type ReactNode,
} from 'react';
import {
  cskcbCodeOf,
  enrichSite,
  findOrganizationByCskcb,
  getActiveSites,
  loadAdminSiteCatalog,
  readLegacyWorkingOrgId,
  readStoredWorkingCskcb,
  storeWorkingCskcb,
  type ActiveSite,
} from '../lib/site';
import { useProjectMembership } from './useProjectMembership';

function membershipIsSystemWide(membership: ProjectMembership | undefined): boolean {
  if (!membership) return false;
  if (membership.admin) return true;
  const sites = getActiveSites(membership);
  return sites.some((s) => s.isSystemWide);
}

export type ActiveSiteContextValue = {
  site: ActiveSite | undefined;
  allSites: ActiveSite[];
  isSystemWide: boolean;
  loading: boolean;
  catalogError?: string;
  setWorkingCskcbCode: (cskcbCode: string) => void;
};

const ActiveSiteContext = createContext<ActiveSiteContextValue | undefined>(undefined);

/**
 * Provider một lần trong AppShell — mọi màn hình / header / SiteSwitcher
 * dùng chung state (tránh “chưa chọn cơ sở” trên header trong khi trang đã có site).
 */
export function ActiveSiteProvider({ children }: { children: ReactNode }): ReactElement {
  const medplum = useMedplum();
  const { membership, loading: membershipLoading } = useProjectMembership();
  const baseSites = useMemo(() => getActiveSites(membership), [membership]);
  const isSystemWide = useMemo(() => membershipIsSystemWide(membership), [membership]);

  const [enriched, setEnriched] = useState<ActiveSite[]>([]);
  const [adminCatalog, setAdminCatalog] = useState<ActiveSite[]>([]);
  const [catalogError, setCatalogError] = useState<string>();
  const [adminWorkingSite, setAdminWorkingSite] = useState<ActiveSite>();
  const [loading, setLoading] = useState(true);
  const [workingCskcb, setWorkingCskcbState] = useState<string>(() => readStoredWorkingCskcb());

  useEffect(() => {
    if (membershipLoading) {
      setLoading(true);
      return;
    }
    let cancelled = false;
    (async () => {
      setLoading(true);
      const next: ActiveSite[] = [];
      for (const s of baseSites) {
        if (s.isSystemWide || !s.organizationId) {
          next.push(s);
          continue;
        }
        try {
          const org = await medplum.readResource('Organization', s.organizationId);
          next.push(enrichSite(s, org as Organization));
        } catch {
          next.push(s);
        }
      }

      let catalog: ActiveSite[] = [];
      let err: string | undefined;
      if (isSystemWide) {
        const loaded = await loadAdminSiteCatalog(medplum);
        catalog = loaded.sites;
        err = loaded.error;
      }

      if (!cancelled && !workingCskcb) {
        const legacyOrgId = readLegacyWorkingOrgId();
        if (legacyOrgId) {
          try {
            const org = await medplum.readResource('Organization', legacyOrgId);
            const code = cskcbCodeOf(org);
            if (code) {
              storeWorkingCskcb(code);
              setWorkingCskcbState(code);
            }
          } catch {
            // ignore
          }
        }
      }

      if (!cancelled) {
        setEnriched(next);
        setAdminCatalog(catalog);
        setCatalogError(err);
        setLoading(false);
      }
    })().catch((e) => {
      if (!cancelled) {
        setEnriched(baseSites);
        setAdminCatalog([]);
        setCatalogError((e as Error).message || 'Lỗi tải cơ sở');
        setLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [medplum, baseSites, membershipLoading, isSystemWide]);

  useEffect(() => {
    if (!isSystemWide || !workingCskcb) {
      setAdminWorkingSite(undefined);
      return;
    }
    let cancelled = false;
    const fromCatalog = adminCatalog.find((s) => s.cskcbCode === workingCskcb && s.organizationId);
    if (fromCatalog) {
      setAdminWorkingSite({ ...fromCatalog, isSystemWide: false });
      return;
    }
    findOrganizationByCskcb(medplum, workingCskcb)
      .then((org) => {
        if (cancelled || !org?.id) {
          setAdminWorkingSite(undefined);
          return;
        }
        setAdminWorkingSite(
          enrichSite(
            {
              organizationId: org.id,
              organizationRef: { reference: `Organization/${org.id}` },
              cskcbCode: workingCskcb,
              isSystemWide: false,
            },
            org
          )
        );
      })
      .catch(() => {
        if (!cancelled) setAdminWorkingSite(undefined);
      });
    return () => {
      cancelled = true;
    };
  }, [medplum, isSystemWide, workingCskcb, adminCatalog]);

  const setWorkingCskcbCode = useCallback((cskcbCode: string): void => {
    storeWorkingCskcb(cskcbCode);
    setWorkingCskcbState(cskcbCode);
  }, []);

  const site = useMemo(() => {
    if (isSystemWide) {
      return adminWorkingSite;
    }
    const concrete = enriched.filter((s) => s.organizationId);
    if (concrete.length === 1) {
      return concrete[0];
    }
    if (workingCskcb) {
      return concrete.find((s) => s.cskcbCode === workingCskcb) ?? concrete[0];
    }
    return concrete[0];
  }, [isSystemWide, adminWorkingSite, enriched, workingCskcb]);

  const allSites = useMemo(
    () => (isSystemWide ? adminCatalog : enriched.filter((s) => s.organizationId)),
    [isSystemWide, adminCatalog, enriched]
  );

  const value = useMemo(
    () => ({ site, allSites, isSystemWide, loading, catalogError, setWorkingCskcbCode }),
    [site, allSites, isSystemWide, loading, catalogError, setWorkingCskcbCode]
  );

  return createElement(ActiveSiteContext.Provider, { value }, children);
}

export function useActiveSite(): ActiveSiteContextValue {
  const ctx = useContext(ActiveSiteContext);
  if (!ctx) {
    throw new Error('useActiveSite must be used within ActiveSiteProvider');
  }
  return ctx;
}
