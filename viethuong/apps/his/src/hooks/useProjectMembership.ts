import type { ProjectMembership } from '@medplum/fhirtypes';
import { useMedplum } from '@medplum/react';
import { useEffect, useState } from 'react';

/**
 * Login profile membership thường thiếu `access[]`. Đọc lại resource đầy đủ
 * để lấy AccessPolicy + parameter organization.
 */
export function useProjectMembership(): {
  membership: ProjectMembership | undefined;
  loading: boolean;
} {
  const medplum = useMedplum();
  const session = medplum.getProjectMembership();
  const [membership, setMembership] = useState<ProjectMembership | undefined>(session);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!session?.id) {
        if (!cancelled) {
          setMembership(undefined);
          setLoading(false);
        }
        return;
      }
      setLoading(true);
      try {
        // Prefer session membership (đã đủ access[] từ auth/me). Đọc lại FHIR
        // có thể Forbidden với một số AccessPolicy → giữ session.
        const full = await medplum.readResource('ProjectMembership', session.id);
        if (!cancelled) {
          setMembership({
            ...session,
            ...full,
            access: full.access?.length ? full.access : session.access,
            admin: full.admin ?? session.admin,
          });
        }
      } catch {
        if (!cancelled) setMembership(session);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [medplum, session?.id]);

  return { membership, loading };
}
