import {
  Alert,
  Badge,
  Button,
  FileButton,
  Group,
  Image,
  Select,
  SimpleGrid,
  Stack,
  Text,
  Textarea,
  Title,
} from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import type { Device, DiagnosticReport, Media, ServiceRequest } from '@medplum/fhirtypes';
import { useMedplum } from '@medplum/react';
import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { useActiveSite } from '../hooks/useActiveSite';
import { findImagingReport, saveImagingReport, uploadImagingMedia } from '../lib/cls-imaging';
import { listSiteDevices } from '../lib/devices';

export function ImagingWorkbenchPage(): React.JSX.Element {
  const { serviceRequestId } = useParams<{ serviceRequestId: string }>();
  const medplum = useMedplum();
  const navigate = useNavigate();
  const { site } = useActiveSite();
  const [sr, setSr] = useState<ServiceRequest>();
  const [report, setReport] = useState<DiagnosticReport>();
  const [media, setMedia] = useState<Media[]>([]);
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
        const [rp, devs] = await Promise.all([
          findImagingReport(medplum, serviceRequestId, site),
          listSiteDevices(medplum, site, 'imaging'),
        ]);
        if (cancelled) return;
        setReport(rp);
        setDevices(devs);
        if (devs[0]?.id) setDeviceId(devs[0].id);
        if (rp?.conclusion) setConclusion(rp.conclusion);
        const loaded: Media[] = [];
        for (const m of rp?.media || []) {
          const id = m.link?.reference?.split('/')[1];
          if (!id) continue;
          try {
            loaded.push(await medplum.readResource('Media', id));
          } catch {
            // ignore
          }
        }
        if (!cancelled) setMedia(loaded);
      } catch (err) {
        showNotification({ color: 'red', message: (err as Error).message });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [medplum, serviceRequestId, site]);

  const onUpload = async (file: File | null): Promise<void> => {
    if (!file || !sr || !site) return;
    setBusy(true);
    try {
      const m = await uploadImagingMedia(medplum, { site, serviceRequest: sr, file });
      setMedia((prev) => [...prev, m]);
      showNotification({ color: 'teal', message: `Đã tải ${file.name}` });
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    } finally {
      setBusy(false);
    }
  };

  /** WinSoft CapTure: card capture hiện như webcam → getUserMedia + canvas. */
  const onCapture = async (): Promise<void> => {
    if (!sr || !site) return;
    setBusy(true);
    let stream: MediaStream | undefined;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      const video = document.createElement('video');
      video.srcObject = stream;
      video.playsInline = true;
      await video.play();
      await new Promise((r) => setTimeout(r, 400));
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas không khả dụng');
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, 'image/jpeg', 0.92)
      );
      if (!blob) throw new Error('Không tạo được ảnh');
      const file = new File([blob], `capture-${Date.now()}.jpg`, { type: 'image/jpeg' });
      const m = await uploadImagingMedia(medplum, { site, serviceRequest: sr, file });
      setMedia((prev) => [...prev, m]);
      showNotification({ color: 'teal', message: 'Đã capture từ camera/USB' });
    } catch (err) {
      showNotification({
        color: 'red',
        message: (err as Error).message || 'Không mở được camera — cấp quyền hoặc dùng Tải ảnh',
      });
    } finally {
      stream?.getTracks().forEach((t) => t.stop());
      setBusy(false);
    }
  };

  const save = async (status: 'preliminary' | 'final'): Promise<void> => {
    if (!sr || !site) return;
    if (!conclusion.trim() && status === 'final') {
      showNotification({ color: 'red', message: 'Nhập kết luận trước khi duyệt' });
      return;
    }
    setBusy(true);
    try {
      const rp = await saveImagingReport(medplum, {
        site,
        serviceRequest: sr,
        conclusion,
        media,
        existing: report,
        status,
      });
      setReport(rp);
      if (status === 'final') setSr({ ...sr, status: 'completed' });
      showNotification({
        color: 'teal',
        message: status === 'final' ? 'Đã duyệt final CĐHA' : 'Đã lưu preliminary',
      });
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    } finally {
      setBusy(false);
    }
  };

  if (!site?.organizationId) return <Text>Cần đăng nhập theo cơ sở.</Text>;
  if (!sr) return <Text>Đang tải chỉ định CĐHA…</Text>;

  return (
    <Stack gap="md" maw={880}>
      <Group justify="space-between">
        <div>
          <Title order={2}>Chẩn đoán hình ảnh</Title>
          <Text c="dimmed" size="sm">
            {sr.subject?.display} · {sr.code?.text} · CSKCB {site.cskcbCode}
          </Text>
        </div>
        <Button variant="default" onClick={() => navigate('/cls')}>
          Worklist
        </Button>
      </Group>

      <Alert color="grape">
        Connect CĐHA: upload file hoặc capture USB (getUserMedia — WinSoft CapTure). DICOM/OHIF qua Agent.
        {' · '}
        <Badge>{sr.status}</Badge>
        {report && (
          <>
            {' · '}
            <Badge color={report.status === 'final' ? 'teal' : 'yellow'}>{report.status}</Badge>
          </>
        )}
      </Alert>

      <Select
        label="Máy CĐHA (Device)"
        placeholder={devices.length ? 'Chọn máy' : 'Chưa seed Device — chạy seed-orgs'}
        data={devices.map((d) => ({
          value: d.id as string,
          label: d.deviceName?.[0]?.name || d.type?.text || d.id || 'Máy',
        }))}
        value={deviceId}
        onChange={setDeviceId}
        clearable
      />

      <Textarea
        label="Mô tả / kết luận"
        minRows={4}
        value={conclusion}
        disabled={report?.status === 'final'}
        onChange={(e) => setConclusion(e.currentTarget.value)}
      />

      <Group>
        <FileButton onChange={(f) => void onUpload(f)} accept="image/png,image/jpeg">
          {(props) => (
            <Button {...props} loading={busy} disabled={report?.status === 'final' || sr.status !== 'active'}>
              Tải ảnh
            </Button>
          )}
        </FileButton>
        <Button
          variant="light"
          loading={busy}
          disabled={report?.status === 'final' || sr.status !== 'active'}
          onClick={() => void onCapture()}
        >
          Capture USB (WinSoft)
        </Button>
        <Button variant="default" onClick={() => navigate('/cls/connect')}>
          Connect máy
        </Button>
        <Text size="sm" c="dimmed">
          {media.length} ảnh
        </Text>
      </Group>

      <SimpleGrid cols={3}>
        {media.map((m) => {
          const url = m.content?.url;
          return url ? (
            <Image key={m.id} src={url} alt={m.content?.title || 'Ảnh'} radius="sm" />
          ) : (
            <Text key={m.id} size="xs">
              Media/{m.id}
            </Text>
          );
        })}
      </SimpleGrid>

      <Group>
        <Button
          loading={busy}
          disabled={report?.status === 'final' || sr.status !== 'active'}
          onClick={() => void save('preliminary')}
        >
          Lưu preliminary
        </Button>
        <Button
          color="teal"
          loading={busy}
          disabled={report?.status === 'final' || (!report && !conclusion.trim())}
          onClick={() => void save('final')}
        >
          Duyệt final
        </Button>
      </Group>
    </Stack>
  );
}
