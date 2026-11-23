import { Badge, Button, Group, Stack, Table, Text, Title } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import type { MedicationRequest } from '@medplum/fhirtypes';
import { useMedplum } from '@medplum/react';
import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { useActiveSite } from '../hooks/useActiveSite';
import { isWorklistReady } from '../lib/payment-gate';
import { dispenseMedication } from '../lib/workflow';

export function PharmacyQueuePage(): React.JSX.Element {
  const medplum = useMedplum();
  const navigate = useNavigate();
  const { site } = useActiveSite();
  const [rows, setRows] = useState<MedicationRequest[]>([]);
  const [loading, setLoading] = useState(false);

  const reload = useCallback(async () => {
    if (!site?.organizationId) {
      setRows([]);
      return;
    }
    setLoading(true);
    try {
      const list = await medplum.searchResources('MedicationRequest', {
        status: 'active',
        _compartment: `Organization/${site.organizationId}`,
        _sort: '-authoredon',
        _count: 100,
      });
      setRows(list.filter((mr) => isWorklistReady(mr)));
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    } finally {
      setLoading(false);
    }
  }, [medplum, site?.organizationId]);

  useEffect(() => {
    void reload();
    const t = window.setInterval(() => void reload(), 10000);
    return () => window.clearInterval(t);
  }, [reload]);

  const dispense = async (mr: MedicationRequest): Promise<void> => {
    if (!site) return;
    try {
      const result = await dispenseMedication(medplum, mr, site);
      const lots = result.allocations?.map((a) => `${a.lotNumber}×${a.qty}`).join(', ');
      showNotification({
        color: 'teal',
        title: 'Đã cấp thuốc (FEFO)',
        message: lots ? `${result.docNumber}: ${lots}` : 'OK',
      });
      void reload();
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    }
  };

  if (!site?.organizationId) {
    return <Text>Cần đăng nhập theo cơ sở.</Text>;
  }

  return (
    <Stack gap="md">
      <Group justify="space-between">
        <div>
          <Title order={2}>Cấp thuốc</Title>
          <Text c="dimmed" size="sm">
            {site.organizationRef.display} · FEFO qua viethuong-core · R3 thanh toán
          </Text>
        </div>
        <Group>
          <Button variant="default" onClick={() => navigate('/duoc/kho')}>
            Kho
          </Button>
          <Button variant="light" loading={loading} onClick={() => void reload()}>
            Làm mới
          </Button>
        </Group>
      </Group>

      <Table striped>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>BN</Table.Th>
            <Table.Th>Thuốc</Table.Th>
            <Table.Th>Cách dùng</Table.Th>
            <Table.Th>SL</Table.Th>
            <Table.Th>TT</Table.Th>
            <Table.Th />
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {rows.map((mr) => (
            <Table.Tr key={mr.id}>
              <Table.Td>{mr.subject?.display || mr.subject?.reference}</Table.Td>
              <Table.Td>{mr.medicationCodeableConcept?.text}</Table.Td>
              <Table.Td>{mr.dosageInstruction?.[0]?.text || '—'}</Table.Td>
              <Table.Td>{mr.dispenseRequest?.quantity?.value ?? '—'}</Table.Td>
              <Table.Td>
                <Badge color="yellow">{mr.status}</Badge>
              </Table.Td>
              <Table.Td>
                <Button size="xs" onClick={() => void dispense(mr)}>
                  Cấp phát
                </Button>
              </Table.Td>
            </Table.Tr>
          ))}
          {rows.length === 0 && (
            <Table.Tr>
              <Table.Td colSpan={6}>
                <Text c="dimmed">Không có toa chờ cấp.</Text>
              </Table.Td>
            </Table.Tr>
          )}
        </Table.Tbody>
      </Table>
    </Stack>
  );
}
