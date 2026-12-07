import {
  Alert,
  Badge,
  Button,
  Group,
  NumberInput,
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
import { LichSuXnModal } from '../components/CaptureTools';
import {
  approveLabFinal,
  collectSpecimen,
  findLabReport,
  findSpecimenForOrder,
  specimenBarcode,
  submitLabPreliminary,
  type LabAnalyteInput,
} from '../lib/cls-lab';
import { LAB_BO_XN, ONG_MAU_OPTIONS } from '../lib/cls-templates';
import { adjustStock, listStock } from '../lib/core-api';
import { listSiteDevices } from '../lib/devices';

const DEFAULT_ANALYTES: LabAnalyteInput[] = LAB_BO_XN[0].analytes.map((a) => ({
  ...a,
  value: '',
}));

export function LabWorkbenchPage(): React.JSX.Element {
  const { serviceRequestId } = useParams<{ serviceRequestId: string }>();
  const medplum = useMedplum();
  const profile = useMedplumProfile();
  const navigate = useNavigate();
  const { site } = useActiveSite();
  const [sr, setSr] = useState<ServiceRequest>();
  const [lsXn, setLsXn] = useState(false);
  const [specimen, setSpecimen] = useState<Specimen>();
  const [report, setReport] = useState<DiagnosticReport>();
  const [analytes, setAnalytes] = useState<LabAnalyteInput[]>(DEFAULT_ANALYTES);
  const [conclusion, setConclusion] = useState('');
  const [devices, setDevices] = useState<Device[]>([]);
  const [deviceId, setDeviceId] = useState<string | null>(null);
  const [tubeType, setTubeType] = useState<string | null>('edta');
  const [henTra, setHenTra] = useState('');
  const [busy, setBusy] = useState(false);
  const [boXn, setBoXn] = useState<string | null>('HUYET-HOC');
  const [vtthCode, setVtthCode] = useState('ONG-EDTA');
  const [vtthLot, setVtthLot] = useState('VTTH-DEMO');
  const [vtthQty, setVtthQty] = useState<number | string>(1);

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
      const tubeLabel =
        ONG_MAU_OPTIONS.find((o) => o.value === tubeType)?.label || tubeType || undefined;
      const sp = await collectSpecimen(medplum, {
        site,
        serviceRequest: sr,
        collector,
        tubeType: tubeLabel,
        promisedResultAt: henTra ? new Date(henTra).toISOString() : undefined,
      });
      setSpecimen(sp);
      showNotification({
        color: 'teal',
        title: 'Đã lấy mẫu (Lab_LayMau_KetQua_New)',
        message: `Barcode ${specimenBarcode(sp)}${tubeLabel ? ` · ${tubeLabel}` : ''}`,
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
          <Title order={2}>Lấy mẫu / kết quả XN</Title>
          <Text c="dimmed" size="sm">
            WinSoft Lab_LayMau_KetQua_New · NhapKQXN · {sr.subject?.display} · {sr.code?.text} ·
            CSKCB {site.cskcbCode}
          </Text>
        </div>
        <Group>
          <Button variant="light" onClick={() => setLsXn(true)}>
            Lịch sử KQ
          </Button>
          <LichSuXnModal opened={lsXn} site={site} patientRef={sr.subject?.reference} title={`Lịch sử kết quả XN — ${sr.subject?.display || ''}`} onClose={() => setLsXn(false)} />
          <Button variant="light" onClick={() => navigate('/cls/so/xn')}>
            Sổ XN
          </Button>
          <Button variant="default" onClick={() => navigate('/cls')}>
            Worklist
          </Button>
        </Group>
      </Group>

      <Alert color="blue">
        Trạng thái chỉ định: <Badge>{sr.status}</Badge>
        {report && (
          <>
            {' · '}
            Báo cáo: <Badge color={report.status === 'final' ? 'teal' : 'yellow'}>{report.status}</Badge>
          </>
        )}
        {specimen?.type?.text && (
          <>
            {' · '}
            Ống: {specimen.type.text}
          </>
        )}
      </Alert>

      <Select
        label="Máy XN (Lab_MapMachine / Device)"
        placeholder={devices.length ? 'Chọn máy' : 'Chưa seed Device — chạy seed-orgs'}
        data={devices.map((d) => ({
          value: d.id as string,
          label: d.deviceName?.[0]?.name || d.type?.text || d.id || 'Máy',
        }))}
        value={deviceId}
        onChange={setDeviceId}
        clearable
      />

      <Group grow align="flex-end">
        <Select
          label="Ống chứa mẫu (Lab_DMOngChuaMau)"
          data={[...ONG_MAU_OPTIONS]}
          value={tubeType}
          onChange={setTubeType}
          disabled={!!specimen}
        />
        <TextInput
          label="Hẹn trả KQ (Lab_HenTraKetQua)"
          type="datetime-local"
          value={henTra}
          onChange={(e) => setHenTra(e.currentTarget.value)}
          disabled={!!specimen}
        />
      </Group>

      <Group align="flex-end">
        <div>
          <Text size="sm" fw={600}>
            Mẫu / barcode (XN_LayMau)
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

      <Select
        label="Bộ XN / mẫu KQ (Lab_BoXetNghiem · LabPatternAttach)"
        data={LAB_BO_XN.map((b) => ({ value: b.code, label: b.label }))}
        value={boXn}
        onChange={(v) => {
          setBoXn(v);
          const hit = LAB_BO_XN.find((b) => b.code === v);
          if (hit) {
            setAnalytes(hit.analytes.map((a) => ({ ...a, value: '' })));
            if (hit.vtth?.[0]) {
              setVtthCode(hit.vtth[0].code);
              setVtthQty(hit.vtth[0].qty);
            }
          }
        }}
        w={360}
      />

      <Title order={5}>Xuất VTTH / hóa chất tủ trực (Lab_XuatVTTH_HoaChat)</Title>
      <Group grow align="flex-end">
        <TextInput label="Mã VTTH" value={vtthCode} onChange={(e) => setVtthCode(e.currentTarget.value)} />
        <TextInput label="Lô" value={vtthLot} onChange={(e) => setVtthLot(e.currentTarget.value)} />
        <NumberInput label="SL" value={vtthQty} onChange={setVtthQty} min={1} />
        <Button
          variant="light"
          loading={busy}
          disabled={!site?.cskcbCode || !vtthCode}
          onClick={async () => {
            if (!site?.cskcbCode) return;
            setBusy(true);
            try {
              const rows = await listStock(site.cskcbCode, 'tutruc');
              const lot =
                rows.find((r) => r.medication_code === vtthCode && r.lot_number === vtthLot) ||
                rows.find((r) => r.medication_code === vtthCode);
              if (!lot) {
                showNotification({
                  color: 'orange',
                  message: 'Chưa có lô tủ trực — nhập kho tutruc trước',
                });
                return;
              }
              const next = Math.max(0, Number(lot.qty_on_hand) - Number(vtthQty));
              const r = await adjustStock({
                cskcbCode: site.cskcbCode,
                warehouseCode: 'tutruc',
                medicationCode: lot.medication_code,
                lotNumber: lot.lot_number,
                qtyOnHand: next,
                reason: 'VTTH_CLS',
              });
              showNotification({
                color: 'teal',
                title: `Xuất VTTH ${r.docNumber}`,
                message: `${lot.medication_code}: ${r.prev} → ${r.next}`,
              });
            } catch (err) {
              showNotification({ color: 'red', message: (err as Error).message });
            } finally {
              setBusy(false);
            }
          }}
        >
          Xuất tủ trực
        </Button>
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
