import {
  Alert,
  Button,
  Checkbox,
  Divider,
  Group,
  Paper,
  PasswordInput,
  ScrollArea,
  Select,
  SimpleGrid,
  Stack,
  Switch,
  Table,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import { useMedplum } from '@medplum/react';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useActiveSite } from '../hooks/useActiveSite';
import { useProjectMembership } from '../hooks/useProjectMembership';
import { useSiteLocations } from '../hooks/useSiteLocations';
import { useStaffRole } from '../hooks/useStaffRole';
import {
  defaultModulesForRole,
  moduleGroups,
  type ModuleCode,
} from '../lib/modules';
import {
  ASSIGNABLE_ROLES,
  executeStaffAdmin,
  listStaffForSite,
  type StaffRow,
} from '../lib/staff-admin';

export function StaffAdminPage(): React.JSX.Element {
  const medplum = useMedplum();
  const { site, isSystemWide } = useActiveSite();
  const { role } = useStaffRole();
  const { membership } = useProjectMembership();
  const isProjectAdmin = !!membership?.admin || role === 'quan-tri-he-thong';
  const { locations } = useSiteLocations(site);

  const [rows, setRows] = useState<StaffRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [password, setPassword] = useState('VietHuong123!');
  const [roleCode, setRoleCode] = useState<string | null>('tiep-don');
  const [inviteRooms, setInviteRooms] = useState<string[]>([]);
  const [inviteModules, setInviteModules] = useState<ModuleCode[]>(
    () => defaultModulesForRole('tiep-don')
  );

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editRole, setEditRole] = useState<string | null>(null);
  const [editRooms, setEditRooms] = useState<string[]>([]);
  const [editModules, setEditModules] = useState<ModuleCode[]>([]);
  const [resetPassword, setResetPassword] = useState('');
  const [saving, setSaving] = useState(false);

  const roleOptions = useMemo(
    () =>
      ASSIGNABLE_ROLES.filter((r) => !r.systemOnly || isProjectAdmin).map((r) => ({
        value: r.value,
        label: r.label,
      })),
    [isProjectAdmin]
  );

  const roomOptions = useMemo(
    () =>
      locations.map((l) => ({
        value: l.id || '',
        label: l.name || l.id || '',
      })),
    [locations]
  );

  const groups = useMemo(() => moduleGroups(), []);
  const selected = rows.find((r) => r.membershipId === selectedId);

  const reload = useCallback(async () => {
    if (!site?.organizationId) {
      setRows([]);
      return;
    }
    setLoading(true);
    try {
      setRows(await listStaffForSite(medplum, site, isProjectAdmin));
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [medplum, site, isProjectAdmin]);

  useEffect(() => {
    void reload();
  }, [reload]);

  useEffect(() => {
    if (!selectedId) return;
    const row = rows.find((r) => r.membershipId === selectedId);
    if (!row) return;
    setEditRole(row.roleCode || 'tiep-don');
    setEditRooms(row.locationIds || []);
    setEditModules(
      (row.moduleCodes?.length
        ? row.moduleCodes
        : defaultModulesForRole(row.roleCode)) as ModuleCode[]
    );
    setResetPassword('');
  }, [selectedId, rows]);

  useEffect(() => {
    if (roleCode) setInviteModules(defaultModulesForRole(roleCode));
  }, [roleCode]);

  const toggleModule = (
    list: ModuleCode[],
    setList: (v: ModuleCode[]) => void,
    code: ModuleCode,
    checked: boolean
  ): void => {
    if (checked) setList([...new Set([...list, code])]);
    else setList(list.filter((c) => c !== code));
  };

  const invite = async (): Promise<void> => {
    if (!site || !roleCode || !email.trim() || !firstName.trim()) {
      showNotification({ color: 'red', message: 'Nhập email, tên và vai trò' });
      return;
    }
    try {
      await executeStaffAdmin(
        medplum,
        site,
        {
          action: 'invite',
          email: email.trim(),
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          password: password || 'VietHuong123!',
          roleCode,
          locationIds: inviteRooms,
          moduleCodes: inviteModules,
        },
        { isProjectAdmin }
      );
      showNotification({ color: 'teal', message: `Đã tạo / cập nhật ${email.trim()}` });
      setEmail('');
      setFirstName('');
      setLastName('');
      setInviteRooms([]);
      void reload();
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    }
  };

  const saveSelected = async (): Promise<void> => {
    if (!site || !selectedId || !editRole) return;
    setSaving(true);
    try {
      await executeStaffAdmin(
        medplum,
        site,
        {
          action: 'setRole',
          membershipId: selectedId,
          roleCode: editRole,
          moduleCodes: editModules,
        },
        { isProjectAdmin }
      );
      await executeStaffAdmin(
        medplum,
        site,
        { action: 'setRooms', membershipId: selectedId, locationIds: editRooms },
        { isProjectAdmin }
      );
      await executeStaffAdmin(
        medplum,
        site,
        { action: 'setModules', membershipId: selectedId, moduleCodes: editModules },
        { isProjectAdmin }
      );
      if (resetPassword.trim()) {
        await executeStaffAdmin(
          medplum,
          site,
          {
            action: 'setPassword',
            membershipId: selectedId,
            password: resetPassword.trim(),
          },
          { isProjectAdmin }
        );
      }
      showNotification({
        color: 'teal',
        message: 'Đã lưu vai trò / phòng / module' + (resetPassword ? ' / mật khẩu' : ''),
      });
      setResetPassword('');
      void reload();
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (row: StaffRow): Promise<void> => {
    if (!site || !row.membershipId) return;
    try {
      await executeStaffAdmin(
        medplum,
        site,
        {
          action: 'deactivate',
          membershipId: row.membershipId,
          active: !row.active,
        },
        { isProjectAdmin }
      );
      showNotification({
        color: 'teal',
        message: row.active ? 'Đã tắt tài khoản' : 'Đã bật tài khoản',
      });
      void reload();
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    }
  };

  if (!site?.organizationId) {
    return (
      <Alert color="orange">
        {isSystemWide
          ? 'QT hệ thống: chọn CSKCB trên header trước khi phân quyền.'
          : 'Cần đăng nhập theo cơ sở.'}
      </Alert>
    );
  }

  if (role !== 'quan-tri-coso' && role !== 'quan-tri-he-thong' && !membership?.admin) {
    return <Alert color="red">Chỉ Quản trị cơ sở / Quản trị hệ thống được phân quyền.</Alert>;
  }

  const moduleChecklist = (
    list: ModuleCode[],
    setList: (v: ModuleCode[]) => void,
    roleForDefault?: string | null
  ): React.JSX.Element => (
    <Stack gap="sm">
      <Group gap="xs">
        <Button
          size="xs"
          variant="light"
          onClick={() => setList(defaultModulesForRole(roleForDefault || undefined))}
        >
          Áp dụng mặc định theo vai trò
        </Button>
        <Button size="xs" variant="subtle" onClick={() => setList([])}>
          Bỏ chọn hết
        </Button>
        <Button
          size="xs"
          variant="subtle"
          onClick={() =>
            setList(groups.flatMap((g) => g.modules.map((m) => m.code)) as ModuleCode[])
          }
        >
          Chọn tất cả
        </Button>
      </Group>
      {groups.map(({ group, modules }) => (
        <div key={group}>
          <Text size="sm" fw={600} mb={4}>
            {group}
          </Text>
          <SimpleGrid cols={{ base: 1, sm: 2 }} spacing={4}>
            {modules.map((m) => (
              <Checkbox
                key={m.code}
                size="xs"
                label={
                  <Text size="xs">
                    {m.label}
                    {m.winsoft ? (
                      <Text span c="dimmed">
                        {' '}
                        · {m.winsoft}
                      </Text>
                    ) : null}
                  </Text>
                }
                checked={list.includes(m.code)}
                onChange={(e) => toggleModule(list, setList, m.code, e.currentTarget.checked)}
              />
            ))}
          </SimpleGrid>
        </div>
      ))}
    </Stack>
  );

  return (
    <Stack gap="md">
      <div>
        <Title order={2}>Phân quyền nhân viên</Title>
        <Text c="dimmed" size="sm">
          WinSoft His_PhanQuyen · His_GioiHanPhong_Module · His_MenuHIS ·{' '}
          {site.organizationRef.display} ({site.cskcbCode || '—'})
          {isSystemWide ? ' · QT hệ thống' : ' · QT cơ sở'}
        </Text>
      </div>

      <Alert color="gray">
        Chọn user → gán <b>vai trò</b> (AccessPolicy), <b>phòng</b> (Location), <b>module/menu</b>{' '}
        (checkbox). User đổi quyền cần đăng nhập lại để thấy menu mới.
      </Alert>

      <Paper withBorder p="md">
        <Title order={4} mb="sm">
          Tạo / mời user
        </Title>
        <Group align="flex-end" grow mb="sm">
          <TextInput label="Email" value={email} onChange={(e) => setEmail(e.currentTarget.value)} />
          <TextInput
            label="Tên"
            value={firstName}
            onChange={(e) => setFirstName(e.currentTarget.value)}
          />
          <TextInput
            label="Họ"
            value={lastName}
            onChange={(e) => setLastName(e.currentTarget.value)}
          />
          <TextInput
            label="Mật khẩu ban đầu"
            value={password}
            onChange={(e) => setPassword(e.currentTarget.value)}
          />
          <Select label="Vai trò" data={roleOptions} value={roleCode} onChange={setRoleCode} />
        </Group>
        <Text size="sm" fw={600} mb={4}>
          Phòng (His_GioiHanPhong)
        </Text>
        <SimpleGrid cols={{ base: 2, sm: 3, md: 4 }} mb="sm">
          {roomOptions.map((r) => (
            <Checkbox
              key={r.value}
              size="xs"
              label={r.label}
              checked={inviteRooms.includes(r.value)}
              onChange={(e) => {
                if (e.currentTarget.checked) setInviteRooms([...inviteRooms, r.value]);
                else setInviteRooms(inviteRooms.filter((id) => id !== r.value));
              }}
            />
          ))}
          {roomOptions.length === 0 && (
            <Text size="xs" c="dimmed">
              Chưa có Location — chạy seed:orgs
            </Text>
          )}
        </SimpleGrid>
        <Text size="sm" fw={600} mb={4}>
          Module / menu (His_MenuHIS)
        </Text>
        {moduleChecklist(inviteModules, setInviteModules, roleCode)}
        <Button mt="md" onClick={() => void invite()}>
          Lưu user mới
        </Button>
      </Paper>

      <Group align="flex-start" gap="md" wrap="nowrap" style={{ alignItems: 'stretch' }}>
        <Paper withBorder p="sm" style={{ flex: '0 0 340px', maxWidth: '100%' }}>
          <Group justify="space-between" mb="xs">
            <Title order={5}>User cơ sở</Title>
            <Button variant="light" size="xs" loading={loading} onClick={() => void reload()}>
              Làm mới
            </Button>
          </Group>
          <ScrollArea h={480}>
            <Table highlightOnHover>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Họ tên</Table.Th>
                  <Table.Th>Vai trò</Table.Th>
                  <Table.Th>TT</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {rows.map((row) => (
                  <Table.Tr
                    key={row.membershipId}
                    style={{
                      cursor: 'pointer',
                      background:
                        selectedId === row.membershipId
                          ? 'var(--mantine-color-blue-0)'
                          : undefined,
                    }}
                    onClick={() => setSelectedId(row.membershipId || null)}
                  >
                    <Table.Td>
                      <Text size="sm">{row.display}</Text>
                      <Text size="xs" c="dimmed">
                        {row.email || '—'}
                      </Text>
                    </Table.Td>
                    <Table.Td>
                      <Text size="xs">{row.roleCode || '—'}</Text>
                      <Text size="xs" c="dimmed">
                        {(row.moduleCodes || []).length} module · {(row.locationIds || []).length}{' '}
                        phòng
                      </Text>
                    </Table.Td>
                    <Table.Td onClick={(e) => e.stopPropagation()}>
                      <Switch
                        checked={row.active}
                        onChange={() => void toggleActive(row)}
                        size="xs"
                      />
                    </Table.Td>
                  </Table.Tr>
                ))}
                {rows.length === 0 && (
                  <Table.Tr>
                    <Table.Td colSpan={3}>
                      <Text c="dimmed" size="sm">
                        {loading ? 'Đang tải…' : 'Chưa có user (hoặc Bot chưa seed).'}
                      </Text>
                    </Table.Td>
                  </Table.Tr>
                )}
              </Table.Tbody>
            </Table>
          </ScrollArea>
        </Paper>

        <Paper withBorder p="md" style={{ flex: 1, minWidth: 0 }}>
          {!selected ? (
            <Text c="dimmed">Chọn một user bên trái để sửa quyền (His_GioiHanPhong_Module).</Text>
          ) : (
            <Stack gap="md">
              <div>
                <Title order={4}>{selected.display}</Title>
                <Text size="sm" c="dimmed">
                  {selected.email || '—'}
                </Text>
              </div>
              <Select
                label="Vai trò (His_PhanQuyen / AccessPolicy)"
                data={roleOptions}
                value={editRole}
                onChange={(v) => {
                  setEditRole(v);
                  if (v) setEditModules(defaultModulesForRole(v));
                }}
              />
              <Divider label="Phòng được làm việc" labelPosition="left" />
              <SimpleGrid cols={{ base: 2, sm: 3 }}>
                {roomOptions.map((r) => (
                  <Checkbox
                    key={r.value}
                    size="xs"
                    label={r.label}
                    checked={editRooms.includes(r.value)}
                    onChange={(e) => {
                      if (e.currentTarget.checked) setEditRooms([...editRooms, r.value]);
                      else setEditRooms(editRooms.filter((id) => id !== r.value));
                    }}
                  />
                ))}
              </SimpleGrid>
              <Divider label="Module / menu" labelPosition="left" />
              {moduleChecklist(editModules, setEditModules, editRole)}
              <Divider label="Đặt lại mật khẩu (ChangePass)" labelPosition="left" />
              <PasswordInput
                label="Mật khẩu mới (để trống nếu không đổi)"
                value={resetPassword}
                onChange={(e) => setResetPassword(e.currentTarget.value)}
              />
              <Group>
                <Button loading={saving} onClick={() => void saveSelected()}>
                  Lưu quyền
                </Button>
                <Button variant="default" onClick={() => setSelectedId(null)}>
                  Đóng
                </Button>
              </Group>
            </Stack>
          )}
        </Paper>
      </Group>
    </Stack>
  );
}
