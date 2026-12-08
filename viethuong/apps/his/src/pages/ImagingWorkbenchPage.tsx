import {
  Alert,
  Badge,
  Button,
  FileButton,
  Group,
  NumberInput,
  Select,
  Stack,
  Text,
  Textarea,
  Title,
} from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import type { Device, DiagnosticReport, Media, Patient, ServiceRequest } from '@medplum/fhirtypes';
import { openPrintHtml } from '@viethuong/print-templates';
import { useMedplum } from '@medplum/react';
import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { useActiveSite } from '../hooks/useActiveSite';
import { findImagingReport, saveImagingReport, uploadImagingMedia } from '../lib/cls-imaging';
import { MAU_MOTA_CDHA } from '../lib/cls-templates';
import { listSiteDevices } from '../lib/devices';
import {
  CaptureModal,
  EditImageModal,
  ImageDetailModal,
  ImageThumbnails,
  mediaDataUrl,
  OpenFileModal,
  ViewImageModal,
} from '../components/ClsImageTools';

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
  const [modality, setModality] = useState<string | null>('us');
  const [filmCount, setFilmCount] = useState<number | string>(1);
  const [patient, setPatient] = useState<Patient>();
  const [printIds, setPrintIds] = useState<Set<string>>(new Set());
  const [dlg, setDlg] = useState<'capture' | 'open' | null>(null);
  const [viewing, setViewing] = useState<Media>();
  const [editing, setEditing] = useState<Media>();
  const [detail, setDetail] = useState<Media>();

  useEffect(() => {
    if (!serviceRequestId || !site?.organizationId) return;
    let cancelled = false;
    (async () => {
      try {
        const order = await medplum.readResource('ServiceRequest', serviceRequestId);
        if (cancelled) return;
        setSr(order);
        const pid = order.subject?.reference?.split('/')[1];
        if (pid) medplum.readResource('Patient', pid).then(setPatient).catch(() => undefined);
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
        if (!cancelled) {
          setMedia(loaded);
          setPrintIds(new Set((rp?.media || []).filter((x) => x.comment === 'in').map((x) => x.link?.reference?.split('/')[1] || '')));
        }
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
        printIds,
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

  const uploadFiles = async (files: File[]): Promise<void> => {
    if (!sr || !site) return;
    setBusy(true);
    try {
      for (const file of files) {
        const m = await uploadImagingMedia(medplum, { site, serviceRequest: sr, file });
        setMedia((prev) => [...prev, m]);
        if (!file.type.startsWith('video/')) setPrintIds((s) => new Set(s).add(m.id as string));
      }
      showNotification({ color: 'teal', message: `Đã lưu ${files.length} hình ảnh/video — bấm Lưu để cập nhật kết quả` });
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    } finally {
      setBusy(false);
    }
  };

  /** frmViewImage: xóa ảnh (chỉ khi kết quả chưa duyệt — p_ServiceRadiologyDetail_del_allow). */
  const removeMedia = async (m: Media): Promise<void> => {
    if (report?.status === 'final') {
      showNotification({ color: 'red', message: 'Kết quả đã duyệt — không xóa được hình ảnh' });
      return;
    }
    try {
      const rest = media.filter((x) => x.id !== m.id);
      if (report?.id && sr && site) {
        setReport(await saveImagingReport(medplum, { site, serviceRequest: sr, conclusion, media: rest, existing: report, status: 'preliminary', printIds }));
      }
      await medplum.deleteResource('Media', m.id as string);
      setMedia(rest);
      setViewing(undefined);
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    }
  };

  const printResult = async (): Promise<void> => {
    if (!sr) return;
    const chosen = media.filter((m) => printIds.has(m.id as string)).slice(0, 6);
    try {
      const imgs = await Promise.all(chosen.map((m) => mediaDataUrl(medplum, m)));
      const esc = (s: unknown): string => String(s ?? '').replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c] as string);
      const pName = patient?.name?.[0]?.text || sr.subject?.display || '';
      openPrintHtml(
        `<html><head><meta charset="utf-8"><title>Kết quả CĐHA</title><style>body{font:13px 'Times New Roman',serif}h3{text-align:center}.g{display:flex;flex-wrap:wrap;gap:6px;justify-content:center}.g img{width:${imgs.length > 2 ? 31 : 45}%;border:1px solid #888}</style></head><body>` +
          `<b>${esc(site?.organizationRef.display)}</b><h3>PHIẾU KẾT QUẢ ${esc((sr.code?.text || 'CHẨN ĐOÁN HÌNH ẢNH').toUpperCase())}</h3>` +
          `<p>Họ tên: <b>${esc(pName)}</b> · Năm sinh: ${esc(patient?.birthDate?.slice(0, 4))} · Giới: ${patient?.gender === 'male' ? 'Nam' : patient?.gender === 'female' ? 'Nữ' : ''}</p>` +
          `<div class="g">${imgs.map((u) => `<img src="${u}"/>`).join('')}</div>` +
          `<p><b>Mô tả / kết luận:</b></p><div style="white-space:pre-wrap">${esc(conclusion)}</div>` +
          `<p style="text-align:right;margin-top:20px">Ngày ${new Date().toLocaleDateString('vi-VN')}<br/><b>BÁC SĨ THỰC HIỆN</b></p></body></html>`
      );
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    }
  };

  /** rptCLS_SieuAm_Hinh_GiayNhiet — in ảnh siêu âm khổ giấy nhiệt (≈ 92 × 165 mm, mỗi ảnh một khung), tên BN + ngày. */
  const printThermal = async (): Promise<void> => {
    if (!sr) return;
    const chosen = media.filter((m) => printIds.has(m.id as string));
    if (!chosen.length) return void showNotification({ color: 'yellow', message: 'Chọn ảnh cần in' });
    try {
      const imgs = await Promise.all(chosen.map((m) => mediaDataUrl(medplum, m)));
      const esc = (x: unknown): string => String(x ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] as string);
      const pName = patient?.name?.[0]?.text || sr.subject?.display || '';
      openPrintHtml(
        `<html><head><meta charset="utf-8"><title>Ảnh siêu âm — giấy nhiệt</title><style>@page{size:92mm 165mm;margin:4mm 6mm}body{margin:0;font:9pt Arial}.f{page-break-inside:avoid;margin-bottom:3mm}.f img{width:72mm;display:block;margin:0 auto;filter:grayscale(1)}.c{text-align:center;font-size:8pt}</style></head><body>` +
          imgs.map((u, i) => `<div class="f"><img src="${u}"/><div class="c">${esc(pName)} · ${new Date().toLocaleDateString('vi-VN')} · ${i + 1}/${imgs.length}</div></div>`).join('') +
          `</body></html>`
      );
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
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
            WinSoft Pacs_* / CapTure / His_MauMoTa · {sr.subject?.display} · {sr.code?.text} · CSKCB{' '}
            {site.cskcbCode}
          </Text>
        </div>
        <Group>
          <Button variant="light" onClick={() => navigate('/cls/so/cdha')}>
            Sổ CĐHA
          </Button>
          <Button variant="default" onClick={() => navigate('/cls')}>
            Worklist
          </Button>
        </Group>
      </Group>

      <Alert color="grape">
        Upload / Capture USB (CapTure). DICOM/OHIF đầy đủ ẩn đến sau parity (feature ohif_full).
        {' · '}
        <Badge>{sr.status}</Badge>
        {report && (
          <>
            {' · '}
            <Badge color={report.status === 'final' ? 'teal' : 'yellow'}>{report.status}</Badge>
          </>
        )}
      </Alert>

      <Group grow>
        <Select
          label="Loại máy / modality (Pacs_CT · MRI · XQuang · …)"
          data={[
            { value: 'us', label: 'Siêu âm' },
            { value: 'xr', label: 'X-quang' },
            { value: 'ct', label: 'CT Scanner' },
            { value: 'mri', label: 'MRI' },
            { value: 'ecg', label: 'Điện tim / TDCN' },
            { value: 'endo', label: 'Nội soi' },
            { value: 'bmd', label: 'Đo mật độ xương' },
          ]}
          value={modality}
          onChange={(v) => {
            setModality(v);
            const mau = MAU_MOTA_CDHA.find((m) => m.modality === v);
            if (mau && !conclusion.trim()) setConclusion(mau.text);
          }}
        />
        <NumberInput
          label="Số film (Pacs_KhaiBaoSoLuongFilm)"
          value={filmCount}
          onChange={setFilmCount}
          min={0}
        />
      </Group>

      <Select
        label="Máy / phòng thực hiện (Pacs_DanhMucMay · ChonPhong_MayThucHien)"
        placeholder={devices.length ? 'Chọn máy' : 'Chưa seed Device — chạy seed-orgs'}
        data={devices.map((d) => ({
          value: d.id as string,
          label: d.deviceName?.[0]?.name || d.type?.text || d.id || 'Máy',
        }))}
        value={deviceId}
        onChange={setDeviceId}
        clearable
      />

      <Select
        label="Mẫu mô tả (His_MauMoTa / MauMoTa)"
        placeholder="Chèn mẫu…"
        clearable
        data={MAU_MOTA_CDHA.map((m) => ({ value: m.modality, label: m.label }))}
        disabled={report?.status === 'final'}
        onChange={(v) => {
          const hit = MAU_MOTA_CDHA.find((m) => m.modality === v);
          if (hit) setConclusion(hit.text);
        }}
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
        <Button variant="light" disabled={report?.status === 'final' || sr.status !== 'active'} onClick={() => setDlg('open')}>
          Mở file ảnh
        </Button>
        <Button variant="light" disabled={report?.status === 'final' || sr.status !== 'active'} onClick={() => setDlg('capture')}>
          Chụp hình / quay
        </Button>
        <Button variant="default" disabled={!media.length} onClick={() => void printResult()}>
          In kết quả ({printIds.size} ảnh)
        </Button>
        <Button variant="default" disabled={!media.length} onClick={() => void printThermal()}>
          In giấy nhiệt
        </Button>
        <Button variant="default" onClick={() => navigate('/cls/connect')}>
          Connect máy
        </Button>
        <Text size="sm" c="dimmed">
          {media.length} ảnh
        </Text>
      </Group>

      <ImageThumbnails
        media={media}
        printIds={printIds}
        onTogglePrint={(id, on) =>
          setPrintIds((s) => {
            const n = new Set(s);
            if (on) n.add(id);
            else n.delete(id);
            return n;
          })
        }
        onOpen={setViewing}
        onDetail={setDetail}
      />
      <CaptureModal opened={dlg === 'capture'} onClose={() => setDlg(null)} onAccept={uploadFiles} />
      <OpenFileModal opened={dlg === 'open'} onClose={() => setDlg(null)} onAccept={uploadFiles} />
      <ViewImageModal
        media={media}
        current={viewing}
        onClose={() => setViewing(undefined)}
        onNavigate={setViewing}
        onDelete={report?.status === 'final' ? undefined : removeMedia}
        onEdit={report?.status === 'final' ? undefined : (m) => (setViewing(undefined), setEditing(m))}
      />
      <EditImageModal media={editing} onClose={() => setEditing(undefined)} onSave={(f) => uploadFiles([f])} />
      <ImageDetailModal media={detail} patient={patient} service={sr.code?.text} conclusion={conclusion} onClose={() => setDetail(undefined)} />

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
