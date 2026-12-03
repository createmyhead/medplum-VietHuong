import { Alert, Loader, Text } from '@mantine/core';
import React from 'react';
import { useLocation } from 'react-router';
import { useStaffModules } from '../hooks/useStaffModules';
import { useStaffRole } from '../hooks/useStaffRole';
import { useWinsoftMenu } from '../hooks/useWinsoftMenu';
import { canAccessModule, HIS_MODULES, pathToModuleCode } from '../lib/modules';
import { ribbonModuleFromPath } from '../lib/winsoft-ribbon';

function Denied({ what, why }: { what: string; why: string }): React.JSX.Element {
  return (
    <Alert color="orange" title="Không có quyền vào chức năng này" m="md">
      <Text size="sm">
        <b>{what}</b> — {why}
      </Text>
    </Alert>
  );
}

/** Chặn vào route nếu user không có module tương ứng (His_MenuHIS). */
export function RequireModule({ children }: { children: React.ReactNode }): React.JSX.Element {
  const location = useLocation();
  const { role, loading: roleLoading } = useStaffRole();
  const { modules, loading: modulesLoading } = useStaffModules();
  const menu = useWinsoftMenu();
  const code = pathToModuleCode(location.pathname);
  const rib = ribbonModuleFromPath(location.pathname);

  if (menu.loading) return <Loader size="sm" />;
  // Tài khoản WinSoft: theo phân quyền menu WinSoft (MenuSecurity), như e.Medical
  if (menu.allowed) {
    if (rib && !menu.allowed.has(rib.id)) {
      return <Denied what={rib.label} why="tài khoản WinSoft của bạn chưa được phân quyền tab này (WinSoft › Tiện ích › Phân quyền)." />;
    }
    return <>{children}</>;
  }
  // Chờ role — nếu dùng role=unknown sớm sẽ chặn nhầm
  if (roleLoading || modulesLoading || role === 'unknown') {
    return <Loader size="sm" />;
  }
  if (!canAccessModule(modules, role, code)) {
    const m = HIS_MODULES.find((x) => x.code === code);
    return <Denied what={m?.label || location.pathname} why={`vai trò "${role}" chưa được cấp quyền mục này (Tiện ích › Phân quyền).`} />;
  }
  return <>{children}</>;
}
