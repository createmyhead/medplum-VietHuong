import { Button, Group, Menu, ScrollArea, Text, Tooltip, UnstyledButton } from '@mantine/core';
import React, { useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { useWinsoftMenu } from '../hooks/useWinsoftMenu';
import { WINSOFT_RIBBON_GROUPS, type RibbonItem } from '../lib/winsoft-ribbon-groups';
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
      {active && <RibbonGroups moduleId={active.id} codes={menu.codes} />}
    </div>
  );
}

export function ribbonNeedsWorkStation(pathname: string): RibbonModule | null {
  const m = ribbonModuleFromPath(pathname);
  return m?.needsWorkStation ? m : null;
}

/** Nút được thấy như CheckMenuHIS: tài khoản WinSoft → chỉ nút có trong MenuSecurity (menu con: khi còn ≥ 1 mục con được phép). */
function visibleItems(items: RibbonItem[], codes: Set<string> | null): RibbonItem[] {
  const out: RibbonItem[] = [];
  for (const it of items) {
    if (it.items) {
      const sub = visibleItems(it.items, codes);
      if (sub.length) out.push({ ...it, items: sub });
    } else if (!codes || !it.code || codes.has(it.code)) out.push(it);
  }
  return out;
}

function MenuItems({ items, go }: { items: RibbonItem[]; go: (p: string) => void }): React.JSX.Element {
  return (
    <>
      {items.map((it, i) => (
        <React.Fragment key={(it.code || it.label) + i}>
          {it.sep && i > 0 && <Menu.Divider />}
          {it.items ? (
            <>
              <Menu.Label>{it.label}</Menu.Label>
              <MenuItems items={it.items} go={go} />
            </>
          ) : (
            <Menu.Item disabled={!it.path} onClick={() => it.path && go(it.path)} title={it.path ? undefined : 'Chưa có trên HIS'}>
              {it.label}
            </Menu.Item>
          )}
        </React.Fragment>
      ))}
    </>
  );
}

/** Hàng nhóm của tab đang mở — RibbonPageGroup như e.Medical (nút + menu con, tên nhóm ở chân). */
function RibbonGroups({ moduleId, codes }: { moduleId: string; codes: Set<string> | null }): React.JSX.Element | null {
  const navigate = useNavigate();
  const location = useLocation();
  const groups = (WINSOFT_RIBBON_GROUPS[moduleId] || [])
    .map((g) => ({ ...g, items: g.his ? g.items : visibleItems(g.items, codes) }))
    .filter((g) => g.items.length);
  if (!groups.length) return null;
  const here = location.pathname + location.search;
  const isOn = (p?: string): boolean => !!p && (here === p || location.pathname === p.split('?')[0]);
  return (
    <ScrollArea type="hover" offsetScrollbars scrollbarSize={6} style={{ borderTop: '1px solid #c5d8ea', background: 'linear-gradient(180deg, #f0f6fc 0%, #e4eef8 100%)' }}>
      <Group gap={0} wrap="nowrap" align="stretch" px={4}>
        {groups.map((g) => (
          <div key={g.label} style={{ display: 'flex', flexDirection: 'column', borderRight: '1px solid #c5d8ea', padding: '4px 6px 2px' }}>
            <Group gap={2} wrap="nowrap" style={{ flex: 1 }}>
              {g.items.map((it, i) => (
                <React.Fragment key={(it.code || it.label) + i}>
                  {it.sep && i > 0 && <div style={{ width: 1, alignSelf: 'stretch', background: '#d3e2f0', margin: '0 2px' }} />}
                  {it.items ? (
                    <Menu position="bottom-start" withinPortal shadow="md">
                      <Menu.Target>
                        <Button size="compact-xs" variant={it.items.some((x) => isOn(x.path)) ? 'light' : 'subtle'} rightSection="▾">
                          {it.label}
                        </Button>
                      </Menu.Target>
                      <Menu.Dropdown mah={480} style={{ overflowY: 'auto' }}>
                        <MenuItems items={it.items} go={(p) => navigate(p)} />
                      </Menu.Dropdown>
                    </Menu>
                  ) : it.path ? (
                    <Button size="compact-xs" variant={isOn(it.path) ? 'filled' : 'subtle'} onClick={() => navigate(it.path as string)}>
                      {it.label}
                    </Button>
                  ) : (
                    <Tooltip label="Chưa có trên HIS">
                      <Button size="compact-xs" variant="subtle" color="gray" disabled>
                        {it.label}
                      </Button>
                    </Tooltip>
                  )}
                </React.Fragment>
              ))}
            </Group>
            <Text size="10px" c="dimmed" ta="center" mt={2} style={{ whiteSpace: 'nowrap' }}>
              {g.label}
            </Text>
          </div>
        ))}
      </Group>
    </ScrollArea>
  );
}
