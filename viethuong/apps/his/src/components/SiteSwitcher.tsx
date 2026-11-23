import { Select } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import { useMedplum } from '@medplum/react';
import React, { useMemo, useState } from 'react';
import { useActiveSite } from '../hooks/useActiveSite';
import { findOrganizationByCskcb } from '../lib/site';
import { SITES } from '../sites';

/** Chọn cơ sở làm việc — quản trị hệ thống (xem/sửa mọi CSKCB). */
export function SiteSwitcher(): React.JSX.Element | null {
  const medplum = useMedplum();
  const { isSystemWide, site, setWorkingCskcbCode, loading } = useActiveSite();
  const [busy, setBusy] = useState(false);

  const data = useMemo(
    () =>
      SITES.map((s) => ({
        value: s.code,
        label: `${s.shortName} (${s.code})`,
      })),
    []
  );

  if (!isSystemWide) return null;

  return (
    <Select
      size="xs"
      w={220}
      searchable
      clearable={false}
      placeholder="Chọn cơ sở…"
      data={data}
      value={site?.cskcbCode || null}
      disabled={loading || busy}
      onChange={(code) => {
        if (!code) return;
        setBusy(true);
        void (async () => {
          try {
            const org = await findOrganizationByCskcb(medplum, code);
            if (!org?.id) {
              showNotification({
                color: 'red',
                title: 'Chưa có Organization',
                message: `CSKCB ${code} — chạy npm run seed:orgs rồi F5`,
              });
              return;
            }
            setWorkingCskcbCode(code);
          } finally {
            setBusy(false);
          }
        })();
      }}
      aria-label="Cơ sở làm việc"
    />
  );
}
