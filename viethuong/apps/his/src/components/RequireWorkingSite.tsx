import { Center, Loader } from '@mantine/core';
import React from 'react';
import { Navigate } from 'react-router';
import { useActiveSite } from '../hooks/useActiveSite';

/**
 * Quản trị hệ thống phải chọn CSKCB trước khi vào màn nghiệp vụ.
 * Dữ liệu đọc/ghi gắn meta.accounts / cskcb_code của cơ sở đã chọn.
 */
export function RequireWorkingSite({ children }: { children: React.ReactNode }): React.JSX.Element {
  const { isSystemWide, site, loading } = useActiveSite();

  if (!isSystemWide) {
    return <>{children}</>;
  }

  if (loading) {
    return (
      <Center mih={200}>
        <Loader size="sm" />
      </Center>
    );
  }

  if (!site?.organizationId || !site.cskcbCode) {
    return <Navigate to="/" replace state={{ needSite: true }} />;
  }

  return <>{children}</>;
}
