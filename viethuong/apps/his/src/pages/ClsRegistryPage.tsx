import { Alert, Badge, Group, Stack, Table, Text, Title, Button } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import type { DiagnosticReport } from '@medplum/fhirtypes';
import { useMedplum } from '@medplum/react';
import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { useActiveSite } from '../hooks/useActiveSite';

/**
 * WinSoft KBSoXetNghiem / KBSoCDHA / SoXN / SoCDHA — sổ kết quả trong ngày.
 * kind: xn | cdha
 */
export function ClsRegistryPage(): React.JSX.Element {
  const { kind } = useParams<{ kind: string }>();
  const isCdha = kind === 'cdha';
  const medplum = useMedplum();
  const navigate = useNavigate();
  const { site } = useActiveSite();
  const [rows, setRows] = useState<DiagnosticReport[]>([]);
  const [loading, setLoading] = useState(false);

  const reload = useCallback(async () => {
    if (!site?.organizationId) {
      setRows([]);
      return;
    }
    setLoading(true);
    try {
      const start = new Date();
      start.setHours(0, 0, 0, 0);
      const list = await medplum.searchResources('DiagnosticReport', {
        date: `ge${start.toISOString()}`,
        _compartment: `Organization/${site.organizationId}`,
        _sort: '-issued',
        _count: 100,
      });
      const filtered = list.filter((r) => {
        const cat = (r.category?.[0]?.text || r.category?.[0]?.coding?.[0]?.code || '').toLowerCase();
        const code = (r.code?.text || '').toLowerCase();
        if (isCdha) {
          return (
            cat.includes('imaging') ||
            cat.includes('cdha') ||
            code.includes('siêu âm') ||
            code.includes('x-quang') ||
            code.includes('xq') ||
            !!r.media?.length
          );
        }
        return !r.media?.length || cat.includes('lab') || cat.includes('xn');
      });
      setRows(filtered);
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    } finally {
      setLoading(false);
    }
  }, [medplum, site?.organizationId, isCdha]);

  useEffect(() => {
    void reload();
  }, [reload]);

  if (!site?.organizationId) {
    return <Alert color="orange">Chọn CSKCB trước.</Alert>;
  }

  return (
    <Stack gap="md">
      <Group justify="space-between">
        <div>
          <Title order={2}>{isCdha ? 'Sổ CĐHA' : 'Sổ xét nghiệm'}</Title>
          <Text c="dimmed" size="sm">
            WinSoft {isCdha ? 'KBSoCDHA / SoCDHA' : 'KBSoXetNghiem / SoXN'} · hôm nay ·{' '}
            {site.organizationRef.display}
          </Text>
        </div>
        <Group>
          <Button variant="light" loading={loading} onClick={() => void reload()}>
            Làm mới
          </Button>
          <Button variant="default" onClick={() => navigate('/cls')}>
            Worklist
          </Button>
        </Group>
      </Group>

      <Table striped>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>Giờ</Table.Th>
            <Table.Th>BN</Table.Th>
            <Table.Th>Dịch vụ / mã</Table.Th>
            <Table.Th>TT</Table.Th>
            <Table.Th />
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {rows.map((r) => {
            const basedOn = r.basedOn?.[0]?.reference;
            const srId = basedOn?.startsWith('ServiceRequest/')
              ? basedOn.split('/')[1]
              : undefined;
            return (
              <Table.Tr key={r.id}>
                <Table.Td>
                  {r.issued ? new Date(r.issued).toLocaleTimeString('vi-VN') : '—'}
                </Table.Td>
                <Table.Td>{r.subject?.display || r.subject?.reference || '—'}</Table.Td>
                <Table.Td>{r.code?.text || r.code?.coding?.[0]?.display || '—'}</Table.Td>
                <Table.Td>
                  <Badge color={r.status === 'final' ? 'teal' : 'yellow'}>{r.status}</Badge>
                </Table.Td>
                <Table.Td>
                  {srId && (
                    <Button
                      size="xs"
                      variant="light"
                      onClick={() =>
                        navigate(isCdha ? `/cls/cdha/${srId}` : `/cls/xn/${srId}`)
                      }
                    >
                      Mở
                    </Button>
                  )}
                </Table.Td>
              </Table.Tr>
            );
          })}
          {rows.length === 0 && (
            <Table.Tr>
              <Table.Td colSpan={5}>
                <Text c="dimmed" size="sm">
                  Chưa có báo cáo hôm nay.
                </Text>
              </Table.Td>
            </Table.Tr>
          )}
        </Table.Tbody>
      </Table>
    </Stack>
  );
}
