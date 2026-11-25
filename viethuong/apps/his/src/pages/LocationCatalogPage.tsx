import {
  Alert,
  Button,
  Group,
  Select,
  Stack,
  Switch,
  Table,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import type { Location } from '@medplum/fhirtypes';
import { useMedplum } from '@medplum/react';
import React, { useCallback, useEffect, useState } from 'react';
import { useActiveSite } from '../hooks/useActiveSite';
import { useStaffRole } from '../hooks/useStaffRole';
import { MA_CSKCB_SYSTEM } from '../sites';
import { LOCATION_KIND_OPTIONS, LOCATION_KIND_SYSTEM } from '../lib/site-config';
import { siteMeta } from '../lib/site-meta';

/** WinSoft His_DMKhoaphong */
export function LocationCatalogPage(): React.JSX.Element {
  const medplum = useMedplum();
  const { site } = useActiveSite();
  const { role } = useStaffRole();
  const [rows, setRows] = useState<Location[]>([]);
  const [name, setName] = useState('');
  const [kind, setKind] = useState<string | null>('clinic');
  const [editId, setEditId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const canEdit = role === 'quan-tri-coso' || role === 'quan-tri-he-thong';

  const reload = useCallback(async () => {
    if (!site?.organizationId) {
      setRows([]);
      return;
    }
    const locs = await medplum.searchResources('Location', {
      organization: `Organization/${site.organizationId}`,
      _count: 100,
    });
    setRows(locs);
  }, [medplum, site?.organizationId]);

  useEffect(() => {
    void reload().catch((err) =>
      showNotification({ color: 'red', message: (err as Error).message })
    );
  }, [reload]);

  const kindOf = (loc: Location): string =>
    loc.type?.[0]?.coding?.find((c) => c.system === LOCATION_KIND_SYSTEM)?.code ||
    loc.type?.[0]?.text ||
    '—';

  const save = async (): Promise<void> => {
    if (!site?.organizationId || !canEdit || !name.trim() || !kind) {
      showNotification({ color: 'red', message: 'Nhập tên và loại phòng' });
      return;
    }
    setBusy(true);
    try {
      const kindLabel = LOCATION_KIND_OPTIONS.find((k) => k.value === kind)?.label || kind;
      if (editId) {
        const existing = await medplum.readResource('Location', editId);
        await medplum.updateResource<Location>({
          ...existing,
          name: name.trim(),
          type: [
            {
              coding: [{ system: LOCATION_KIND_SYSTEM, code: kind, display: kindLabel }],
              text: kindLabel,
            },
          ],
        });
      } else {
        const slug = name
          .trim()
          .toLowerCase()
          .replace(/\s+/g, '-')
          .replace(/[^a-z0-9\-]/g, '')
          .slice(0, 24);
        const value = `${site.cskcbCode || site.organizationId.slice(0, 8)}-${slug || 'room'}-${Date.now().toString(36)}`;
        const body: Location = {
          resourceType: 'Location',
          status: 'active',
          name: name.trim(),
          identifier: [{ system: MA_CSKCB_SYSTEM, value }],
          type: [
            {
              coding: [{ system: LOCATION_KIND_SYSTEM, code: kind, display: kindLabel }],
              text: kindLabel,
            },
          ],
          managingOrganization: {
            reference: `Organization/${site.organizationId}`,
            display: site.organizationRef.display,
          },
          meta: siteMeta(site),
        };
        await medplum.createResource(body);
      }
      setName('');
      setKind('clinic');
      setEditId(null);
      showNotification({ color: 'teal', message: editId ? 'Đã cập nhật phòng' : 'Đã thêm phòng' });
      await reload();
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    } finally {
      setBusy(false);
    }
  };

  const toggleActive = async (loc: Location): Promise<void> => {
    if (!canEdit || !loc.id) return;
    try {
      await medplum.updateResource<Location>({
        ...loc,
        status: loc.status === 'active' ? 'inactive' : 'active',
      });
      await reload();
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    }
  };

  if (!site?.organizationId) {
    return <Alert color="orange">Chọn CSKCB trước.</Alert>;
  }

  return (
    <Stack gap="md" maw={900}>
      <div>
        <Title order={2}>Danh mục khoa phòng</Title>
        <Text c="dimmed" size="sm">
          WinSoft His_DMKhoaphong · {site.organizationRef.display}
        </Text>
      </div>

      {canEdit && (
        <Group align="flex-end" grow>
          <TextInput
            label="Tên phòng"
            value={name}
            onChange={(e) => setName(e.currentTarget.value)}
          />
          <Select
            label="Loại"
            data={[...LOCATION_KIND_OPTIONS]}
            value={kind}
            onChange={setKind}
          />
          <Button loading={busy} onClick={() => void save()}>
            {editId ? 'Cập nhật' : 'Thêm phòng'}
          </Button>
          {editId && (
            <Button
              variant="default"
              onClick={() => {
                setEditId(null);
                setName('');
                setKind('clinic');
              }}
            >
              Hủy
            </Button>
          )}
        </Group>
      )}

      <Table striped>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>Tên</Table.Th>
            <Table.Th>Loại</Table.Th>
            <Table.Th>TT</Table.Th>
            <Table.Th />
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {rows.map((loc) => (
            <Table.Tr key={loc.id}>
              <Table.Td>{loc.name}</Table.Td>
              <Table.Td>{kindOf(loc)}</Table.Td>
              <Table.Td>
                <Switch
                  size="xs"
                  checked={loc.status === 'active'}
                  disabled={!canEdit}
                  onChange={() => void toggleActive(loc)}
                />
              </Table.Td>
              <Table.Td>
                {canEdit && (
                  <Button
                    size="xs"
                    variant="light"
                    onClick={() => {
                      setEditId(loc.id || null);
                      setName(loc.name || '');
                      setKind(kindOf(loc) === '—' ? 'clinic' : kindOf(loc));
                    }}
                  >
                    Sửa
                  </Button>
                )}
              </Table.Td>
            </Table.Tr>
          ))}
          {rows.length === 0 && (
            <Table.Tr>
              <Table.Td colSpan={4}>
                <Text c="dimmed" size="sm">
                  Chưa có Location — chạy seed:orgs hoặc thêm mới.
                </Text>
              </Table.Td>
            </Table.Tr>
          )}
        </Table.Tbody>
      </Table>
    </Stack>
  );
}
