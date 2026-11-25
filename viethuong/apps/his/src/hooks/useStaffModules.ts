import { useMedplum } from '@medplum/react';
import { useEffect, useState } from 'react';
import { useActiveSite } from './useActiveSite';
import { useStaffRole } from './useStaffRole';
import {
  defaultModulesForRole,
  moduleCodesFromRole,
  type ModuleCode,
} from '../lib/modules';

/**
 * His_MenuHIS — module codes của user hiện tại tại cơ sở đang chọn.
 * Không có extension → fallback mặc định theo vai trò.
 */
export function useStaffModules(): {
  modules: ModuleCode[];
  loading: boolean;
  hasExplicitMatrix: boolean;
} {
  const medplum = useMedplum();
  const { site } = useActiveSite();
  const { role } = useStaffRole();
  const [modules, setModules] = useState<ModuleCode[]>(() => defaultModulesForRole(role));
  const [hasExplicitMatrix, setHasExplicitMatrix] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        if (role === 'quan-tri-he-thong') {
          if (!cancelled) {
            setModules(defaultModulesForRole('quan-tri-he-thong'));
            setHasExplicitMatrix(false);
          }
          return;
        }
        const profile = medplum.getProfile();
        const pid = profile?.id;
        if (!pid || profile?.resourceType !== 'Practitioner' || !site?.organizationId) {
          if (!cancelled) {
            setModules(defaultModulesForRole(role));
            setHasExplicitMatrix(false);
          }
          return;
        }
        const roles = await medplum.searchResources('PractitionerRole', {
          practitioner: `Practitioner/${pid}`,
          organization: `Organization/${site.organizationId}`,
          _count: 5,
        });
        const stored = moduleCodesFromRole(roles[0]);
        if (!cancelled) {
          if (stored?.length) {
            setModules(stored);
            setHasExplicitMatrix(true);
          } else {
            setModules(defaultModulesForRole(role));
            setHasExplicitMatrix(false);
          }
        }
      } catch {
        if (!cancelled) {
          setModules(defaultModulesForRole(role));
          setHasExplicitMatrix(false);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [medplum, site?.organizationId, role]);

  return { modules, loading, hasExplicitMatrix };
}
