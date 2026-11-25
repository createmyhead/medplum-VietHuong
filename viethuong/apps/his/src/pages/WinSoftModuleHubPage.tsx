import { Alert, Badge, Button, Group, Paper, Stack, Text, Title } from '@mantine/core';
import React, { useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { useActiveSite } from '../hooks/useActiveSite';
import { ribbonModuleFromPath, WINSOFT_RIBBON } from '../lib/winsoft-ribbon';

/**
 * Hub Lớp1 cho module WinSoft chưa có màn S3 đầy đủ — submenu + ghi chú parity.
 */
export function WinSoftModuleHubPage(props: {
  ribbonId: string;
  title?: string;
  note?: string;
}): React.JSX.Element {
  const navigate = useNavigate();
  const location = useLocation();
  const { site } = useActiveSite();
  const mod =
    WINSOFT_RIBBON.find((m) => m.id === props.ribbonId) ||
    ribbonModuleFromPath(location.pathname);

  const children = useMemo(() => mod?.children || [], [mod]);

  return (
    <Stack gap="md">
      <Group justify="space-between" align="flex-start">
        <div>
          <Title order={3}>{props.title || mod?.label || 'Module WinSoft'}</Title>
          <Text size="sm" c="dimmed">
            {site?.site?.shortName || site?.organizationRef.display || '—'} · Lớp1 UI parity
            {mod?.id ? ` · ribbon «${mod.label}»` : ''}
          </Text>
        </div>
        <Badge variant="light">WinSoft</Badge>
      </Group>

      {props.note && (
        <Alert color="blue" title="Theo S3 WinSoft">
          {props.note}
        </Alert>
      )}

      <Paper withBorder p="md" radius="sm">
        <Text fw={600} size="sm" mb="sm">
          Chức năng trong module
        </Text>
        <Group gap="xs">
          {children.map((c) => (
            <Button
              key={c.path + c.label}
              variant={location.pathname === c.path ? 'filled' : 'light'}
              size="sm"
              onClick={() => navigate(c.path)}
            >
              {c.label}
            </Button>
          ))}
          {children.length === 0 && (
            <Text size="sm" c="dimmed">
              Chưa có submenu — bổ sung theo ảnh WinSoft.
            </Text>
          )}
        </Group>
      </Paper>

      <Text size="xs" c="dimmed">
        Form WinSoft: {children.map((c) => c.winsoft).filter(Boolean).join(' · ') || '—'}
      </Text>
    </Stack>
  );
}
