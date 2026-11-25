import {
  Alert,
  Badge,
  Button,
  Group,
  Select,
  Stack,
  Table,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import { useMedplum } from '@medplum/react';
import React, { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { useActiveSite } from '../hooks/useActiveSite';
import { PARITY_REMAIN_CATALOG, type ParityRemainItem } from '../lib/parity-remain-catalog';
import { siteMeta } from '../lib/site-meta';

const BASIC_SYSTEM = 'https://viethuong.vn/fhir/CodeSystem/basic-type';
const STUB_CODE = 'winsoft-lop1-stub';

/**
 * Hub Lớp1 cho mọi form/menu WinSoft còn lại — mỗi mục có màn + ghi Basic stub theo CSKCB.
 * Không đánh Giống 100% (thiếu S2/S3).
 */
export function ParityRemainPage(): React.JSX.Element {
  const medplum = useMedplum();
  const { site } = useActiveSite();
  const [q, setQ] = useState('');
  const [giai, setGiai] = useState<string | null>('all');
  const [busy, setBusy] = useState(false);
  const [activated, setActivated] = useState<Record<string, true>>({});

  const giaiDoans = useMemo(() => {
    const s = new Set(PARITY_REMAIN_CATALOG.map((i) => i.giaiDoan));
    return ['all', ...[...s].sort()];
  }, []);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return PARITY_REMAIN_CATALOG.filter((i) => {
      if (giai && giai !== 'all' && i.giaiDoan !== giai) return false;
      if (!term) return true;
      return (
        i.name.toLowerCase().includes(term) ||
        i.nhom.toLowerCase().includes(term) ||
        i.route.toLowerCase().includes(term)
      );
    });
  }, [q, giai]);

  const activateOne = async (item: ParityRemainItem): Promise<void> => {
    if (!site?.organizationId) throw new Error('Chọn CSKCB');
    await medplum.createResource({
      resourceType: 'Basic',
      code: {
        coding: [{ system: BASIC_SYSTEM, code: STUB_CODE, display: 'WinSoft Lớp1 stub' }],
        text: item.name,
      },
      identifier: [
        {
          system: 'https://viethuong.vn/fhir/sid/winsoft-form',
          value: item.name,
        },
      ],
      extension: [
        {
          url: 'https://viethuong.vn/fhir/StructureDefinition/winsoft-route',
          valueString: item.route,
        },
        {
          url: 'https://viethuong.vn/fhir/StructureDefinition/winsoft-giai-doan',
          valueString: item.giaiDoan,
        },
      ],
      meta: siteMeta(site),
    });
    setActivated((prev) => ({ ...prev, [item.name]: true }));
  };

  const activateVisible = async (): Promise<void> => {
    if (!site) return;
    setBusy(true);
    let ok = 0;
    let fail = 0;
    try {
      for (const item of filtered) {
        if (activated[item.name]) {
          ok += 1;
          continue;
        }
        try {
          await activateOne(item);
          ok += 1;
        } catch {
          fail += 1;
        }
      }
      showNotification({
        color: fail ? 'yellow' : 'teal',
        title: 'Kích hoạt Lớp1 stub',
        message: `${ok} OK · ${fail} lỗi · ${filtered.length} mục lọc`,
      });
    } finally {
      setBusy(false);
    }
  };

  if (!site?.organizationId) {
    return <Alert color="orange">Chọn CSKCB trước.</Alert>;
  }

  return (
    <Stack gap="md">
      <Group justify="space-between">
        <div>
          <Title order={2}>Parity còn lại (Lớp1 hub)</Title>
          <Text c="dimmed" size="sm">
            {PARITY_REMAIN_CATALOG.length} form/menu WinSoft · màn + Basic stub · không = Giống 100%
            · {site.organizationRef.display}
          </Text>
        </div>
        <Button component={Link} to="/" variant="default">
          Trang chủ
        </Button>
      </Group>

      <Alert color="gray">
        Mỗi dòng là entry WinSoft còn thiếu màn chuyên sâu. Nút «Stub» ghi Basic theo CSKCB; «Mở»
        nhảy sang màn gần nhất đã có. Backup/mẫu in → cấu hình hệ thống.
      </Alert>

      <Group align="flex-end">
        <TextInput
          label="Lọc tên / nhóm"
          value={q}
          onChange={(e) => setQ(e.currentTarget.value)}
          style={{ flex: 1 }}
          placeholder="VD: Pacs_ · Duoc_ · VP_"
        />
        <Select
          label="Giai đoạn"
          data={giaiDoans.map((g) => ({ value: g, label: g === 'all' ? 'Tất cả' : g }))}
          value={giai}
          onChange={setGiai}
          w={140}
        />
        <Button loading={busy} onClick={() => void activateVisible()}>
          Stub tất cả đang lọc ({filtered.length})
        </Button>
      </Group>

      <Text size="sm">
        Hiển thị <b>{filtered.length}</b> / {PARITY_REMAIN_CATALOG.length}
      </Text>

      <Table striped withTableBorder stickyHeader>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>WinSoft</Table.Th>
            <Table.Th>Loại</Table.Th>
            <Table.Th>GĐ</Table.Th>
            <Table.Th>Nhóm</Table.Th>
            <Table.Th>Màn gần</Table.Th>
            <Table.Th />
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {filtered.map((item) => (
            <Table.Tr key={item.name}>
              <Table.Td>
                <Text size="sm" ff="monospace">
                  {item.name}
                </Text>
                {activated[item.name] && (
                  <Badge size="xs" color="teal" ml={4}>
                    stub
                  </Badge>
                )}
              </Table.Td>
              <Table.Td>{item.kind}</Table.Td>
              <Table.Td>{item.giaiDoan}</Table.Td>
              <Table.Td>
                <Text size="xs" lineClamp={1} maw={220}>
                  {item.nhom}
                </Text>
              </Table.Td>
              <Table.Td>
                <Text size="xs" c="dimmed">
                  {item.route}
                </Text>
              </Table.Td>
              <Table.Td>
                <Group gap={4}>
                  <Button
                    size="compact-xs"
                    variant="light"
                    loading={busy}
                    onClick={async () => {
                      setBusy(true);
                      try {
                        await activateOne(item);
                        showNotification({ color: 'teal', message: `Stub ${item.name}` });
                      } catch (err) {
                        showNotification({ color: 'red', message: (err as Error).message });
                      } finally {
                        setBusy(false);
                      }
                    }}
                  >
                    Stub
                  </Button>
                  <Button size="compact-xs" variant="default" component={Link} to={item.route}>
                    Mở
                  </Button>
                </Group>
              </Table.Td>
            </Table.Tr>
          ))}
          {filtered.length === 0 && (
            <Table.Tr>
              <Table.Td colSpan={6}>
                <Text c="dimmed">Không khớp lọc.</Text>
              </Table.Td>
            </Table.Tr>
          )}
        </Table.Tbody>
      </Table>
    </Stack>
  );
}
