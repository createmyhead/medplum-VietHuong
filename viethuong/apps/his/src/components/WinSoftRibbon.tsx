import { Button, Group, ScrollArea, Text, UnstyledButton } from '@mantine/core';
import React, { useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { useWinsoftMenu } from '../hooks/useWinsoftMenu';
import {
  ribbonModuleFromPath,
  WINSOFT_RIBBON,
  type RibbonModule,
} from '../lib/winsoft-ribbon';

const ribbonBtn: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  minWidth: 72,
  padding: '6px 10px',
  borderRadius: 4,
  border: '1px solid transparent',
  cursor: 'pointer',
  fontSize: 12,
  lineHeight: 1.2,
  color: '#1a365d',
  background: 'transparent',
};

const ribbonBtnActive: React.CSSProperties = {
  ...ribbonBtn,
  background: 'linear-gradient(180deg, #d6ebff 0%, #b3d4f5 100%)',
  border: '1px solid #7eb0dc',
  fontWeight: 600,
};

/**
 * Ribbon ngang WinSoft e-Medical + thanh submenu theo module đang mở.
 */
export function WinSoftRibbon(): React.JSX.Element {
  const navigate = useNavigate();
  const location = useLocation();
  const active = useMemo(
    () => ribbonModuleFromPath(location.pathname),
    [location.pathname]
  );
  // Như e.Medical: chỉ hiện tab có ít nhất 1 chức năng được phân quyền (MenuSecurity)
  const menu = useWinsoftMenu();
  const visible = WINSOFT_RIBBON.filter((m) => !menu.allowed || menu.allowed.has(m.id));

  return (
    <div style={{ width: '100%' }}>
      <ScrollArea type="hover" offsetScrollbars scrollbarSize={6}>
        <Group gap={2} wrap="nowrap" px="xs" py={4} style={{ minHeight: 56 }}>
          {visible.map((m) => (
            <UnstyledButton
              key={m.id}
              style={active?.id === m.id ? ribbonBtnActive : ribbonBtn}
              onClick={() => navigate(m.path)}
              aria-label={m.label}
              aria-current={active?.id === m.id ? 'page' : undefined}
            >
              <Text size="xs" ta="center" style={{ whiteSpace: 'nowrap' }}>
                {m.label}
              </Text>
            </UnstyledButton>
          ))}
          {menu.empty ? (
            <Text size="xs" c="red" ml="md">
              Tài khoản WinSoft chưa được phân quyền chức năng nào — liên hệ quản trị.
            </Text>
          ) : null}
        </Group>
      </ScrollArea>
      {active?.children && active.children.length > 0 && (
        <Group
          gap={4}
          wrap="wrap"
          px="xs"
          py={4}
          style={{
            borderTop: '1px solid #c5d8ea',
            background: 'linear-gradient(180deg, #f0f6fc 0%, #e4eef8 100%)',
            minHeight: 36,
          }}
        >
          {active.children.map((c) => {
            const on =
              location.pathname === c.path ||
              (c.path !== active.path && location.pathname.startsWith(c.path + '/'));
            return (
              <Button
                key={c.path + c.label}
                size="compact-xs"
                variant={on ? 'filled' : 'subtle'}
                color="blue"
                onClick={() => navigate(c.path)}
              >
                {c.label}
              </Button>
            );
          })}
        </Group>
      )}
    </div>
  );
}

export function ribbonNeedsWorkStation(pathname: string): RibbonModule | null {
  const m = ribbonModuleFromPath(pathname);
  return m?.needsWorkStation ? m : null;
}
