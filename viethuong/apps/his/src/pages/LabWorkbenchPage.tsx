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
import type { Device, DiagnosticReport, ServiceRequest, Specimen } from '@medplum/fhirtypes';
import { useMedplum, useMedplumProfile } from '@medplum/react';
import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { useActiveSite } from '../hooks/useActiveSite';
import {
  approveLabFinal,
  collectSpecimen,
  findLabReport,
  findSpecimenForOrder,
  specimenBarcode,
  submitLabPreliminary,
  type LabAnalyteInput,
} from '../lib/cls-lab';
import { listSiteDevices } from '../lib/devices';

const DEFAULT_ANALYTES: LabAnalyteInput[] = [
  { code: 'WBC', display: 'Bạch cầu (WBC)', value: '', unit: '10^9/L', refLow: 4, refHigh: 10 },
  { code: 'RBC', display: 'Hồng cầu (RBC)', value: '', unit: '10^12/L', refLow: 3.8, refHigh: 5.5 },
  { code: 'HGB', display: 'Huyết sắc tố (HGB)', value: '', unit: 'g/L', refLow: 120, refHigh: 160 },
];

export function LabWorkbenchPage(): React.JSX.Element {
  const { serviceRequestId } = useParams<{ serviceRequestId: string }>();
  const medplum = useMedplum();
  const profile = useMedplumProfile();
  const navigate = useNavigate();
  const { site } = useActiveSite();
  const [sr, setSr] = useState<ServiceRequest>();
  const [specimen, setSpecimen] = useState<Specimen>();
  const [report, setReport] = useState<DiagnosticReport>();
  const [analytes, setAnalytes] = useState<LabAnalyteInput[]>(DEFAULT_ANALYTES);
  const [conclusion, setConclusion] = useState('');
  const [devices, setDevices] = useState<Device[]>([]);
  const [deviceId, setDeviceId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!serviceRequestId || !site?.organizationId) return;
    let cancelled = false;
    (async () => {
      try {
        const order = await medplum.readResource('ServiceRequest', serviceRequestId);
        if (cancelled) return;
        setSr(order);
        const [sp, rp, devs] = await Promise.all([
          findSpecimenForOrder(medplum, serviceRequestId, site),
          findLabReport(medplum, serviceRequestId, site),
          listSiteDevices(medplum, site, 'lab'),
        ]);
        if (cancelled) return;
        setSpecimen(sp);
        setReport(rp);
        setDevices(devs);
        if (devs[0]?.id) setDeviceId(devs[0].id);
        if (rp?.conclusion) setConclusion(rp.conclusion);
      } catch (err) {
        showNotification({ color: 'red', message: (err as Error).message });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [medplum, serviceRequestId, site]);

  const onCollect = async (): Promise<void> => {
    if (!sr || !site) return;
    setBusy(true);
    try {
      const collector =
        profile?.resourceType === 'Practitioner'
          ? { reference: `Practitioner/${profile.id}`, display: profile.name?.[0]?.text }
          : undefined;
      const sp = await collectSpecimen(medplum, { site, serviceRequest: sr, collector });
      setSpecimen(sp);
      showNotification({
        color: 'teal',
        title: 'Đã lấy mẫu',
        message: `Barcode ${specimenBarcode(sp)}`,
      });
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    } finally {
      setBusy(false);
    }
  };

  const onPreliminary = async (): Promise<void> => {
    if (!sr || !site) return;
    const filled = analytes.filter((a) => a.value.trim());
    if (!filled.length) {
      showNotification({ color: 'red', message: 'Nhập ít nhất một chỉ số' });
      return;
    }
    setBusy(true);
    try {
      const { report: rp } = await submitLabPreliminary(medplum, {
        site,
        serviceRequest: sr,
        specimen,
        analytes: filled,
        conclusion,
      });
      setReport(rp);
      showNotification({ color: 'teal', message: 'Đã lưu preliminary (R6) — chờ duyệt' });
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    } finally {
      setBusy(false);
    }
  };

  const onApprove = async (): Promise<void> => {
    if (!sr || !site || !report) return;
    setBusy(true);
    try {
      const rp = await approveLabFinal(medplum, { site, serviceRequest: sr, report });
      setReport(rp);
      setSr({ ...sr, status: 'completed' });
      showNotification({ color: 'teal', message: 'Đã duyệt final — BS chỉ định có thể xem' });
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    } finally {
      setBusy(false);
    }
  };

  if (!site?.organizationId) return <Text>Cần đăng nhập theo cơ sở.</Text>;
  if (!sr) return <Text>Đang tải chỉ định XN…</Text>;

  return (
    <Stack gap="md" maw={880}>
      <Group justify="space-between">
        <div>
          <Title order={2}>Xét nghiệm</Title>
          <Text c="dimmed" size="sm">
            {sr.subject?.display} · {sr.code?.text} · CSKCB {site.cskcbCode}
          </Text>
        </div>
        <Button variant="default" onClick={() => navigate('/cls')}>
          Worklist
        </Button>
      </Group>

      <Alert color="blue">
        Trạng thái chỉ định: <Badge>{sr.status}</Badge>
        {report && (
          <>
            {' · '}
            Báo cáo: <Badge color={report.status === 'final' ? 'teal' : 'yellow'}>{report.status}</Badge>
          </>
        )}
      </Alert>

      <Select
        label="Máy XN (Device)"
        placeholder={devices.length ? 'Chọn máy' : 'Chưa seed Device — chạy seed-orgs'}
        data={devices.map((d) => ({
          value: d.id as string,
          label: d.deviceName?.[0]?.name || d.type?.text || d.id || 'Máy',
        }))}
        value={deviceId}
        onChange={setDeviceId}
        clearable
      />

      <Group align="flex-end">
        <div>
          <Text size="sm" fw={600}>
            Mẫu / barcode
          </Text>
          <Text>{specimen ? specimenBarcode(specimen) : 'Chưa lấy mẫu'}</Text>
        </div>
        <Button loading={busy} disabled={!!specimen || sr.status !== 'active'} onClick={() => void onCollect()}>
          Lấy mẫu
        </Button>
        {specimen && (
          <Button
            variant="light"
            onClick={() =>
              navigate(`/cls/connect`, {
                state: { barcode: specimenBarcode(specimen) },
              })
            }
          >
            Connect / nhận từ máy
          </Button>
        )}
      </Group>

      <Table>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>Chỉ số</Table.Th>
            <Table.Th>Giá trị</Table.Th>
            <Table.Th>Đơn vị</Table.Th>
            <Table.Th>Tham chiếu</Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {analytes.map((a, idx) => (
            <Table.Tr key={a.code}>
              <Table.Td>{a.display}</Table.Td>
              <Table.Td>
                <TextInput
                  size="xs"
                  value={a.value}
                  disabled={report?.status === 'final'}
                  onChange={(e) => {
                    const v = e.currentTarget.value;
                    setAnalytes((prev) => prev.map((x, i) => (i === idx ? { ...x, value: v } : x)));
                  }}
                />
              </Table.Td>
              <Table.Td>{a.unit}</Table.Td>
              <Table.Td>
                {a.refLow ?? '—'} – {a.refHigh ?? '—'}
              </Table.Td>
            </Table.Tr>
          ))}
        </Table.Tbody>
      </Table>

      <TextInput
        label="Kết luận"
        value={conclusion}
        disabled={report?.status === 'final'}
        onChange={(e) => setConclusion(e.currentTarget.value)}
      />

      <Group>
        <Button
          loading={busy}
          disabled={report?.status === 'final' || sr.status !== 'active'}
          onClick={() => void onPreliminary()}
        >
          Lưu preliminary
        </Button>
        <Button
          color="teal"
          loading={busy}
          disabled={!report || report.status === 'final'}
          onClick={() => void onApprove()}
        >
          Duyệt final (R6)
        </Button>
      </Group>
    </Stack>
  );
}
