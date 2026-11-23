import {
  Badge,
  Button,
  Code,
  Group,
  Stack,
  Table,
  Text,
  Textarea,
  TextInput,
  Title,
} from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import type { MachineConnectProfile } from '@viethuong/connect';
import { buildSampleOru } from '@viethuong/connect';
import { useMedplum } from '@medplum/react';
import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { useActiveSite } from '../hooks/useActiveSite';
import { applyOruToOrder } from '../lib/connect-inbound';
import { listConnectEndpoints, listConnectProfiles } from '../lib/connect-profiles';

/** WinSoft Lab_MapMachine / MachineCatalog — cấu hình kết nối máy CLS. */
export function ClsConnectPage(): React.JSX.Element {
  const medplum = useMedplum();
  const navigate = useNavigate();
  const location = useLocation();
  const { site } = useActiveSite();
  const [profiles, setProfiles] = useState<MachineConnectProfile[]>([]);
  const [endpoints, setEndpoints] = useState<{ name?: string; address?: string }[]>([]);
  const [selected, setSelected] = useState<MachineConnectProfile>();
  const navBarcode = (location.state as { barcode?: string } | null)?.barcode;
  const [barcode, setBarcode] = useState(navBarcode || '');
  const [oru, setOru] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (navBarcode) setBarcode(navBarcode);
  }, [navBarcode]);

  useEffect(() => {
    if (!site?.organizationId) return;
    let cancelled = false;
    (async () => {
      const [p, ep] = await Promise.all([
        listConnectProfiles(medplum, site),
        listConnectEndpoints(medplum, site),
      ]);
      if (cancelled) return;
      setProfiles(p);
      setEndpoints(ep.map((e) => ({ name: e.name, address: e.address })));
      setSelected(p.find((x) => x.kind === 'lab' && x.protocol === 'hl7-mllp') || p[0]);
    })();
    return () => {
      cancelled = true;
    };
  }, [medplum, site]);

  const fillSample = (): void => {
    if (!selected) return;
    const sample = buildSampleOru({
      barcode: barcode.trim() || 'DEMO-BARCODE',
      patientName: 'Nguyen Van Demo',
      sendingApp: selected.sendingApp,
      results: selected.parameterMap.slice(0, 4).map((r, i) => ({
        machineCode: r.machineCode,
        value: String([7.2, 4.5, 135, 220][i] ?? 1),
        unit: r.unit,
        flag: 'N',
      })),
    });
    setOru(sample.replace(/\r/g, '\n'));
  };

  const inject = async (): Promise<void> => {
    if (!site || !selected) return;
    if (!oru.trim()) {
      showNotification({ color: 'red', message: 'Dán ORU hoặc bấm Sinh ORU mẫu' });
      return;
    }
    setBusy(true);
    try {
      const { report, observations, parsed } = await applyOruToOrder(medplum, {
        site,
        profile: selected,
        rawOru: oru.replace(/\n/g, '\r'),
        barcode: barcode.trim() || undefined,
      });
      showNotification({
        color: 'teal',
        title: 'Đã nhận từ máy (Connect)',
        message: `${observations.length} chỉ số · DR ${report.status} · barcode ${parsed.barcode || barcode}`,
      });
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    } finally {
      setBusy(false);
    }
  };

  if (!site?.organizationId) {
    return <Text>Cần đăng nhập theo cơ sở.</Text>;
  }

  return (
    <Stack gap="md" maw={960}>
      <Group justify="space-between">
        <div>
          <Title order={2}>Connect máy CLS</Title>
          <Text c="dimmed" size="sm">
            WinSoft MachineCatalog / Lab_MapMachine · CSKCB {site.cskcbCode}
          </Text>
        </div>
        <Button variant="default" onClick={() => navigate('/cls')}>
          Worklist
        </Button>
      </Group>

      <Text size="sm">
        Agent thật: Endpoint MLLP/DICOM → Bot ORU. Dev: simulator bên dưới (không cần máy).
      </Text>

      <Table striped>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>Máy</Table.Th>
            <Table.Th>Loại</Table.Th>
            <Table.Th>Protocol</Table.Th>
            <Table.Th>Listen</Table.Th>
            <Table.Th>Map</Table.Th>
            <Table.Th />
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {profiles.map((p) => (
            <Table.Tr key={p.id} bg={selected?.id === p.id ? 'var(--mantine-color-blue-0)' : undefined}>
              <Table.Td>
                {p.name}
                {!p.active && (
                  <Badge ml="xs" color="gray" size="xs">
                    off
                  </Badge>
                )}
              </Table.Td>
              <Table.Td>{p.kind}</Table.Td>
              <Table.Td>
                <Code>{p.protocol}</Code>
              </Table.Td>
              <Table.Td>
                <Text size="xs">{p.listenAddress || '—'}</Text>
              </Table.Td>
              <Table.Td>{p.parameterMap.length}</Table.Td>
              <Table.Td>
                <Button size="xs" variant="light" onClick={() => setSelected(p)}>
                  Chọn
                </Button>
              </Table.Td>
            </Table.Tr>
          ))}
        </Table.Tbody>
      </Table>

      {endpoints.length > 0 && (
        <Text size="sm" c="dimmed">
          Endpoint FHIR: {endpoints.map((e) => `${e.name} (${e.address})`).join(' · ')}
        </Text>
      )}

      {selected && (
        <Stack gap="sm">
          <Title order={4}>Simulator ORU — {selected.name}</Title>
          <TextInput
            label="Barcode mẫu (Specimen)"
            description="Lấy mẫu trên workbench XN trước, copy barcode vào đây"
            value={barcode}
            onChange={(e) => setBarcode(e.currentTarget.value)}
            placeholder="75440-20261122-…"
          />
          <Group>
            <Button variant="light" onClick={fillSample}>
              Sinh ORU mẫu
            </Button>
            <Button loading={busy} disabled={selected.kind !== 'lab'} onClick={() => void inject()}>
              Giả lập máy gửi kết quả
            </Button>
          </Group>
          <Textarea
            label="HL7 ORU^R01"
            minRows={8}
            value={oru}
            onChange={(e) => setOru(e.currentTarget.value)}
            styles={{ input: { fontFamily: 'monospace', fontSize: 12 } }}
          />
          {selected.parameterMap.length > 0 && (
            <Table>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Mã máy</Table.Th>
                  <Table.Th>Mã HIS</Table.Th>
                  <Table.Th>Tên</Table.Th>
                  <Table.Th>Đơn vị</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {selected.parameterMap.map((r) => (
                  <Table.Tr key={r.machineCode}>
                    <Table.Td>{r.machineCode}</Table.Td>
                    <Table.Td>{r.hisCode}</Table.Td>
                    <Table.Td>{r.display}</Table.Td>
                    <Table.Td>{r.unit || '—'}</Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          )}
        </Stack>
      )}
    </Stack>
  );
}
