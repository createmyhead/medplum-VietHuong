import { Alert, Badge, Button, Card, Group, Loader, Stack, Text, Title } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import React, { useMemo } from 'react';
import { Link, useLocation } from 'react-router';
import { useActiveSite } from '../hooks/useActiveSite';
import { useStaffModules } from '../hooks/useStaffModules';
import { useStaffRole } from '../hooks/useStaffRole';
import { canSeeNav, NAV_ITEMS } from '../lib/roles';
import { SITES } from '../sites';

export function HomePage(): React.JSX.Element {
  const location = useLocation();
  const { site, allSites, isSystemWide, setWorkingCskcbCode, loading, catalogError } =
    useActiveSite();
  const { role } = useStaffRole();
  const { modules } = useStaffModules();
  const needSite = Boolean((location.state as { needSite?: boolean } | null)?.needSite);

  const shortcuts = useMemo(
    () => NAV_ITEMS.filter((i) => i.path !== '/' && canSeeNav(role, i, modules)),
    [role, modules]
  );

  const canWork = Boolean(site?.organizationId && site?.cskcbCode);

  /** Cards luôn theo SITES; gắn Organization nếu catalog đã resolve. */
  const cards = useMemo(() => {
    if (!isSystemWide) return [];
    return SITES.map((def) => {
      const resolved = allSites.find((s) => s.cskcbCode === def.code);
      return {
        code: def.code,
        shortName: def.shortName,
        name: def.name,
        organizationId: resolved?.organizationId || '',
        display: resolved?.organizationRef.display || def.name,
      };
    });
  }, [isSystemWide, allSites]);

  const pickSite = (code: string, organizationId: string): void => {
    if (!organizationId) {
      showNotification({
        color: 'red',
        title: 'Chưa có Organization',
        message: `CSKCB ${code} chưa có trên Medplum. Chạy: npm run seed:orgs`,
      });
      return;
    }
    setWorkingCskcbCode(code);
  };

  return (
    <Stack gap="md">
      <div>
        <Title order={2}>HIS Việt Hương</Title>
        <Text c="dimmed">
          {canWork
            ? `Đang làm việc tại CSKCB ${site!.cskcbCode} — ${site!.organizationRef.display || site!.site?.name || ''}`
            : isSystemWide
              ? 'Chọn cơ sở để xem và chỉnh sửa toàn bộ dữ liệu cơ sở đó'
              : 'Chọn cơ sở làm việc (theo mã CSKCB)'}
          {role !== 'unknown' ? ` · vai trò ${role}` : ''}
        </Text>
      </div>

      {isSystemWide && (
        <Alert color="blue" title="Quản trị hệ thống">
          Tài khoản này truy cập mọi cơ sở. Chọn một CSKCB bên dưới hoặc trên thanh tiêu đề — sau đó
          dùng đủ menu để xem/sửa dữ liệu cơ sở đó.
        </Alert>
      )}

      {isSystemWide && needSite && !canWork && (
        <Alert color="yellow">Hãy chọn cơ sở trước khi vào chức năng nghiệp vụ.</Alert>
      )}

      {catalogError && (
        <Alert color="red" title="Không tải được danh sách cơ sở">
          {catalogError}
        </Alert>
      )}

      {loading && (
        <Group gap="xs">
          <Loader size="sm" />
          <Text size="sm" c="dimmed">
            Đang tải Organization…
          </Text>
        </Group>
      )}

      {canWork && (
        <Group>
          {shortcuts.map((item) => (
            <Button
              key={item.path}
              component={Link}
              to={item.path}
              variant={item.path === '/tiep-don' ? 'filled' : 'light'}
            >
              {item.label}
            </Button>
          ))}
        </Group>
      )}

      {!isSystemWide && site?.cskcbCode && (
        <Card withBorder padding="md" maw={420}>
          <Group justify="space-between">
            <Text fw={600}>{site.site?.shortName || site.organizationRef.display}</Text>
            <Badge color="teal" size="lg">
              {site.cskcbCode}
            </Badge>
          </Group>
          <Text size="sm" mt="xs" c="dimmed">
            Mã cơ sở KCB (định danh) — chỉ dữ liệu cơ sở này
          </Text>
        </Card>
      )}

      {isSystemWide && (
        <>
          <Text size="sm" fw={600}>
            Chọn cơ sở làm việc
          </Text>
          <Group align="stretch">
            {cards.map((s) => {
              const active = site?.cskcbCode === s.code;
              const ready = Boolean(s.organizationId);
              return (
                <Card key={s.code} withBorder padding="md" style={{ flex: 1, minWidth: 180 }}>
                  <Group justify="space-between" mb="xs">
                    <Text fw={600}>{s.shortName}</Text>
                    <Badge color={active ? 'teal' : ready ? 'gray' : 'red'} size="lg">
                      {s.code}
                    </Badge>
                  </Group>
                  <Text size="sm">{s.name}</Text>
                  {!ready && (
                    <Text size="xs" c="red" mt={4}>
                      Chưa có Org trên server
                    </Text>
                  )}
                  <Button
                    mt="sm"
                    size="xs"
                    variant={active ? 'filled' : 'light'}
                    disabled={loading}
                    onClick={() => pickSite(s.code, s.organizationId)}
                  >
                    {active ? 'Đang chọn' : ready ? 'Làm việc tại đây' : 'Thử chọn / seed Org'}
                  </Button>
                </Card>
              );
            })}
          </Group>
        </>
      )}
    </Stack>
  );
}
