import { Badge, Button, Group, Select, SegmentedControl, Stack, Table, Text, Title } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import type { Task } from '@medplum/fhirtypes';
import { useMedplum } from '@medplum/react';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { useActiveSite } from '../hooks/useActiveSite';
import { useSiteLocations } from '../hooks/useSiteLocations';
import { taskKind } from '../lib/encounter-kind';
import { clinicRoomsOnly, locationSelectLabel } from '../lib/locations';
import { STT_CODE, STT_CODE_SYSTEM } from '../lib/site';
import { compareSttTasks } from '../lib/stt';

export function QueuePage(): React.JSX.Element {
  const medplum = useMedplum();
  const navigate = useNavigate();
  const { site } = useActiveSite();
  const { locations, locationId, setLocationId } = useSiteLocations(site);
  const clinics = useMemo(() => clinicRoomsOnly(locations), [locations]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState<string>('all');
  const [roomFilter, setRoomFilter] = useState<string | null>('mine');

  const reload = useCallback(async () => {
    if (!site?.organizationId) {
      setTasks([]);
      return;
    }
    setLoading(true);
    try {
      const day = new Date().toISOString().slice(0, 10);
      const list = await medplum.searchResources('Task', {
        code: `${STT_CODE_SYSTEM}|${STT_CODE}`,
        'authored-on': `ge${day}`,
        _compartment: `Organization/${site.organizationId}`,
        _sort: 'authored-on',
        _count: 100,
      });
      setTasks([...list].sort(compareSttTasks));
    } catch (err) {
      const msg = (err as Error).message || 'Lỗi tải hàng đợi';
      showNotification({
        color: 'red',
        title: msg === 'Forbidden' ? 'Không có quyền đọc Task' : 'Lỗi',
        message:
          msg === 'Forbidden'
            ? 'AccessPolicy chặn Task — đăng xuất/đăng nhập lại sau khi seed:orgs, hoặc dùng admin@example.com'
            : msg,
      });
    } finally {
      setLoading(false);
    }
  }, [medplum, site?.organizationId]);

  useEffect(() => {
    void reload();
    const t = window.setInterval(() => void reload(), 8000);
    return () => window.clearInterval(t);
  }, [reload]);

  const visible = useMemo(() => {
    let rows = tasks;
    if (filter !== 'all') {
      rows = rows.filter((t) => taskKind(t) === filter);
    }
    if (roomFilter === 'mine' && locationId) {
      rows = rows.filter((t) => t.location?.reference === `Location/${locationId}`);
    } else if (roomFilter && roomFilter !== 'all' && roomFilter !== 'mine') {
      rows = rows.filter((t) => t.location?.reference === `Location/${roomFilter}`);
    }
    return rows;
  }, [tasks, filter, roomFilter, locationId]);

  const callIn = async (task: Task): Promise<void> => {
    const encounterId = task.encounter?.reference?.split('/')[1];
    await medplum.updateResource<Task>({
      ...task,
      status: 'in-progress',
    });
    showNotification({ color: 'teal', message: `Gọi ${task.description || 'STT'}` });
    if (encounterId) {
      navigate(`/kham/${encounterId}`);
    } else {
      void reload();
    }
  };

  const complete = async (task: Task): Promise<void> => {
    await medplum.updateResource<Task>({ ...task, status: 'completed' });
    void reload();
  };

  if (!site?.organizationId) {
    return <Text>Chọn / đăng nhập theo cơ sở để xem hàng đợi.</Text>;
  }

  return (
    <Stack gap="md">
      <Group justify="space-between" align="flex-end">
        <div>
          <Title order={2}>Hàng đợi</Title>
          <Text c="dimmed" size="sm">
            {site.organizationRef.display} · lọc theo phòng (WinSoft)
          </Text>
        </div>
        <Group>
          <Select
            size="sm"
            w={220}
            label="Phòng"
            data={[
              { value: 'mine', label: locationId ? 'Phòng đang chọn' : 'Phòng đang chọn (chưa có)' },
              { value: 'all', label: 'Tất cả phòng' },
              ...clinics.map((l) => ({
                value: l.id as string,
                label: locationSelectLabel(l, site),
              })),
            ]}
            value={roomFilter}
            onChange={setRoomFilter}
          />
          {roomFilter === 'mine' && (
            <Select
              size="sm"
              w={200}
              label="Đổi phòng làm việc"
              data={clinics.map((l) => ({
                value: l.id as string,
                label: locationSelectLabel(l, site),
              }))}
              value={locationId}
              onChange={setLocationId}
            />
          )}
          <SegmentedControl
            value={filter}
            onChange={setFilter}
            data={[
              { label: 'Tất cả', value: 'all' },
              { label: 'KCB', value: 'KCB' },
              { label: 'KSK', value: 'KSK' },
            ]}
          />
          <Button variant="light" loading={loading} onClick={() => void reload()}>
            Làm mới
          </Button>
        </Group>
      </Group>

      <Table striped highlightOnHover>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>STT</Table.Th>
            <Table.Th>Loại</Table.Th>
            <Table.Th>Bệnh nhân</Table.Th>
            <Table.Th>Phòng</Table.Th>
            <Table.Th>Trạng thái</Table.Th>
            <Table.Th />
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {visible.map((task) => {
            const stt =
              task.identifier?.find((id) => id.system?.includes('number'))?.value ||
              task.description?.replace(/^STT\s+/i, '') ||
              '—';
            const kind = taskKind(task);
            return (
              <Table.Tr key={task.id}>
                <Table.Td>
                  <Text fw={700} size="lg">
                    {stt}
                  </Text>
                </Table.Td>
                <Table.Td>
                  <Badge color={kind === 'KSK' ? 'violet' : 'teal'}>{kind}</Badge>
                </Table.Td>
                <Table.Td>{task.for?.display || task.for?.reference}</Table.Td>
                <Table.Td>{task.location?.display || '—'}</Table.Td>
                <Table.Td>
                  <Badge
                    color={
                      task.status === 'ready'
                        ? 'yellow'
                        : task.status === 'in-progress'
                          ? 'blue'
                          : 'gray'
                    }
                  >
                    {task.status}
                  </Badge>
                </Table.Td>
                <Table.Td>
                  <Group gap="xs">
                    {task.status === 'ready' && (
                      <Button size="xs" onClick={() => void callIn(task)}>
                        Gọi khám
                      </Button>
                    )}
                    {task.status === 'in-progress' && (
                      <>
                        <Button
                          size="xs"
                          variant="light"
                          onClick={() => {
                            const id = task.encounter?.reference?.split('/')[1];
                            if (id) navigate(`/kham/${id}`);
                          }}
                        >
                          Mở hồ sơ
                        </Button>
                        <Button size="xs" variant="default" onClick={() => void complete(task)}>
                          Xong
                        </Button>
                      </>
                    )}
                  </Group>
                </Table.Td>
              </Table.Tr>
            );
          })}
          {visible.length === 0 && (
            <Table.Tr>
              <Table.Td colSpan={6}>
                <Text c="dimmed">Không có lượt trong bộ lọc này hôm nay.</Text>
              </Table.Td>
            </Table.Tr>
          )}
        </Table.Tbody>
      </Table>
    </Stack>
  );
}
