import type { AccessPolicy } from '@medplum/fhirtypes';
import { useMedplum } from '@medplum/react';
import { useEffect, useState } from 'react';
import { roleFromMembership, type StaffRoleCode } from '../lib/roles';
import { useProjectMembership } from './useProjectMembership';

export function useStaffRole(): { role: StaffRoleCode; loading: boolean } {
  const medplum = useMedplum();
  const { membership, loading: membershipLoading } = useProjectMembership();
  const [role, setRole] = useState<StaffRoleCode>('unknown');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (membershipLoading) {
      setLoading(true);
      return;
    }
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        if (membership?.admin) {
          if (!cancelled) setRole('quan-tri-he-thong');
          return;
        }
        const refs = [
          membership?.accessPolicy?.reference,
          ...(membership?.access || []).map((a) => a.policy?.reference),
        ].filter(Boolean) as string[];
        const policies: AccessPolicy[] = [];
        for (const ref of refs) {
          const id = ref.split('/')[1];
          if (!id) continue;
          try {
            policies.push(await medplum.readResource('AccessPolicy', id));
          } catch {
            // AccessPolicy thường Forbidden với staff — dùng display trên membership
            const display =
              membership?.accessPolicy?.display ||
              membership?.access?.find((a) => a.policy?.reference === ref)?.policy?.display;
            if (display) {
              policies.push({ resourceType: 'AccessPolicy', id, name: display });
            }
          }
        }
        if (!cancelled) setRole(roleFromMembership(membership, policies));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [medplum, membership, membershipLoading]);

  return { role, loading };
}
