import { Loader } from '@mantine/core';
import React from 'react';
import { Navigate, useLocation } from 'react-router';
import { useStaffModules } from '../hooks/useStaffModules';
import { useStaffRole } from '../hooks/useStaffRole';
import { canAccessModule, pathToModuleCode } from '../lib/modules';

/** Chặn vào route nếu user không có module tương ứng (His_MenuHIS). */
export function RequireModule({ children }: { children: React.ReactNode }): React.JSX.Element {
  const location = useLocation();
  const { role, loading: roleLoading } = useStaffRole();
  const { modules, loading: modulesLoading } = useStaffModules();
  const code = pathToModuleCode(location.pathname);

  // Chờ role — nếu dùng role=unknown sớm sẽ Navigate nhầm về /
  if (roleLoading || modulesLoading || role === 'unknown') {
    return <Loader size="sm" />;
  }
  if (!canAccessModule(modules, role, code)) {
    return <Navigate to="/" replace state={{ deniedModule: code || location.pathname }} />;
  }
  return <>{children}</>;
}
